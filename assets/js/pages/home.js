/**
 * pages/home.js — tela "Explorar" (US03, US04, US05, US06).
 *
 * Fluxo:  despensa (chips) -> carregar catálogo (JSON Server + TheMealDB)
 *         -> filtrar/ordenar/paginar NO NAVEGADOR (sem recarregar a página, com jQuery)
 */
import { CONFIG } from "../config.js";
import { db, buscarPorIngredientes } from "../api.js";
import { local } from "../storage.js";
import { favoritos } from "../favorites.js";
import { normalizarLocal, temTag } from "../recipes.js";
import { alerta, cardHtml, abrirModalReceita, iniciarUi, toast, esc } from "../ui.js";

/* ------------------------------------------------------------ estado da tela */
const PADRAO_FILTROS = { categorias: [], tempoMax: 90, nivel: "", nutricao: [], presets: [] };

const preferencias = local.get(CONFIG.STORAGE.PREFERENCIAS, {});

const estado = {
  despensa: preferencias.despensa || [],
  categorias: [],
  locaisBrutos: [],
  remotos: [],
  filtros: { ...PADRAO_FILTROS, ...(preferencias.filtros || {}) },
  ordem: preferencias.ordem || "relevancia",
  visao: preferencias.visao || "grade",
  pagina: 1,
  avisos: {}, // { servidor, remoto } -> textos de erro
  carregandoRemoto: false,
};

let tokenBusca = 0; // ignora respostas antigas se o usuário mudar a despensa rápido
let temporizador = null;

const PRESETS = {
  massas: (r) => r.categoria === "Massas",
  sobremesas: (r) => r.categoria === "Sobremesas",
  vegano: (r) => temTag(r, "Vegano"),
  lowcarb: (r) => temTag(r, "Low-Carb"),
  rapido: (r) => r.tempo !== null && r.tempo < 20,
  mar: (r) => temTag(r, "Frutos do Mar"),
  aves: (r) => temTag(r, "Aves"),
};

function salvarPreferencias() {
  local.set(CONFIG.STORAGE.PREFERENCIAS, {
    despensa: estado.despensa,
    filtros: estado.filtros,
    ordem: estado.ordem,
    visao: estado.visao,
  });
}

/* ------------------------------------------------------------ despensa (chips) */
function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function chipHtml(item) {
  return `<li class="dc-chip-ing" data-ingrediente="${esc(item)}">${esc(capitalizar(item))}
    <button type="button" data-remover="${esc(item)}" aria-label="Remover ${esc(item)}"><i class="bi bi-x" aria-hidden="true"></i></button></li>`;
}

function pintarDespensa() {
  $("#stackDespensa .dc-chip-ing").remove();
  $("#stackVazio").before(estado.despensa.map(chipHtml).join(""));
  $("#stackVazio").prop("hidden", estado.despensa.length > 0);
  $("#stackLimpar").prop("hidden", estado.despensa.length === 0);
}

function adicionarIngredientes(texto) {
  const termos = texto
    .split(/[,;\n]/)
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t.length > 0 && t.length <= 60);
  let adicionados = 0;
  termos.forEach((termo) => {
    if (estado.despensa.length >= CONFIG.MAX_INGREDIENTES) return;
    if (!estado.despensa.includes(termo)) {
      estado.despensa.push(termo);
      adicionados += 1;
    }
  });
  if (!adicionados) {
    toast(termos.length ? "Esses ingredientes já estão na despensa" : "Digite um ingrediente para adicionar", "erro");
    return;
  }
  pintarDespensa();
  $("#stackDespensa .dc-chip-ing").last().hide().fadeIn(180);
  despensaMudou();
}

function removerIngrediente(item) {
  estado.despensa = estado.despensa.filter((i) => i !== item);
  $(`#stackDespensa [data-ingrediente="${CSS.escape(item)}"]`).fadeOut(150, () => {
    pintarDespensa();
    despensaMudou();
  });
}

function despensaMudou() {
  estado.pagina = 1;
  salvarPreferencias();
  clearTimeout(temporizador);
  temporizador = setTimeout(carregarRemotos, 350); // espera o usuário terminar de digitar
  aplicar();
}

/* ------------------------------------------------------------ carregamento dos dados */
async function carregarLocais() {
  try {
    const [receitas, categorias] = await Promise.all([db.receitas({ _sort: "id", _order: "desc" }), db.categorias()]);
    estado.categorias = categorias;
    estado.locaisBrutos = receitas;
    delete estado.avisos.servidor;
  } catch (erro) {
    estado.avisos.servidor = `Não consegui falar com o JSON Server em ${CONFIG.API_URL}. Rode "npm start" no terminal e atualize a página.`;
  }
}

async function carregarRemotos() {
  const token = ++tokenBusca;
  if (!estado.despensa.length) {
    estado.remotos = [];
    delete estado.avisos.remoto;
    estado.carregandoRemoto = false;
    aplicar();
    return;
  }
  estado.carregandoRemoto = true;
  aplicar();
  try {
    const receitas = await buscarPorIngredientes(estado.despensa);
    if (token !== tokenBusca) return;
    estado.remotos = receitas;
    delete estado.avisos.remoto;
    if (!receitas.length) estado.avisos.remoto = "semResultado";
  } catch (erro) {
    if (token !== tokenBusca) return;
    estado.remotos = [];
    estado.avisos.remoto = "falha";
  }
  estado.carregandoRemoto = false;
  aplicar();
}

/* ------------------------------------------------------------ filtros, ordenação e página */
function todasReceitas() {
  const locais = estado.locaisBrutos
    .map((r) => normalizarLocal(r, estado.categorias, estado.despensa))
    .filter((r) => estado.despensa.length === 0 || r.compat > 0);
  return [...locais, ...estado.remotos];
}

function passaFiltros(r) {
  const f = estado.filtros;
  if (f.categorias.length && !f.categorias.includes(r.categoria)) return false;
  if (f.tempoMax < 90 && !(r.tempo !== null && r.tempo <= f.tempoMax)) return false;
  if (f.nivel && r.nivel !== f.nivel) return false;
  if (f.nutricao.includes("baixa-caloria") && !(r.calorias !== null && r.calorias < 450)) return false;
  if (f.nutricao.includes("sem-gluten") && !temTag(r, "Sem Glúten")) return false;
  if (f.nutricao.includes("alta-proteina") && !temTag(r, "Alta Proteína")) return false;
  return f.presets.every((p) => PRESETS[p](r));
}

const COMPARADORES = {
  relevancia: (a, b) => b.compat - a.compat || (a.fonte === b.fonte ? 0 : a.fonte === "local" ? -1 : 1),
  tempo: (a, b) => (a.tempo ?? 9999) - (b.tempo ?? 9999),
  calorias: (a, b) => (a.calorias ?? 9999) - (b.calorias ?? 9999),
  az: (a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"),
};

function filtrarEOrdenar() {
  const todas = todasReceitas();
  const filtradas = todas.filter(passaFiltros).sort(COMPARADORES[estado.ordem]);
  return { todas, filtradas };
}

function contarCategorias(todas) {
  $("#formFiltros input[name='categoria']").each(function contar() {
    const total = todas.filter((r) => r.categoria === this.value).length;
    $(this).closest("label").find(".dc-count").text(total);
  });
}

/* ------------------------------------------------------------ renderização */
function pintarAvisos(todas) {
  const $a = $("#avisoCatalogo");
  $a.empty();
  if (estado.avisos.servidor) {
    alerta($a, "erro", "Servidor local indisponível", estado.avisos.servidor, false);
    return;
  }
  if (estado.avisos.remoto === "falha") {
    alerta(
      $a,
      "erro",
      "Não consegui consultar a TheMealDB",
      "Verifique sua conexão. Enquanto isso, mostramos só as receitas do DevCook."
    );
  } else if (estado.avisos.remoto === "semResultado") {
    alerta(
      $a,
      "info",
      "Nenhuma receita da TheMealDB com esses ingredientes",
      "Tente outros ingredientes (a busca funciona melhor em inglês ou com itens comuns)."
    );
  }
  const temDadosFiltro =
    estado.filtros.tempoMax < 90 ||
    estado.filtros.nutricao.includes("baixa-caloria") ||
    estado.filtros.nivel ||
    estado.filtros.presets.includes("rapido");
  if (temDadosFiltro && todas.some((r) => r.fonte === "mealdb")) {
    $a.append(
      '<p class="dc-note"><i class="bi bi-info-circle" aria-hidden="true"></i> Receitas da TheMealDB não informam tempo, calorias nem dificuldade, por isso somem quando esses filtros estão ligados.</p>'
    );
  }
}

function pintarPaginacao(total) {
  const porPagina = CONFIG.ITENS_POR_PAGINA;
  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const inicio = total ? (estado.pagina - 1) * porPagina + 1 : 0;
  const fim = Math.min(total, estado.pagina * porPagina);
  $("#textoPaginacao").text(total ? `Mostrando ${inicio}–${fim} de ${total} receitas` : "Nenhuma receita para mostrar");

  let html = `<li><button type="button" data-pagina="${estado.pagina - 1}" aria-label="Página anterior" ${estado.pagina === 1 ? "disabled" : ""}><i class="bi bi-chevron-left" aria-hidden="true"></i></button></li>`;
  for (let p = 1; p <= paginas; p += 1) {
    html += `<li><button type="button" data-pagina="${p}" ${p === estado.pagina ? 'aria-current="page"' : ""}>${p}</button></li>`;
  }
  html += `<li><button type="button" data-pagina="${estado.pagina + 1}" aria-label="Próxima página" ${estado.pagina === paginas ? "disabled" : ""}><i class="bi bi-chevron-right" aria-hidden="true"></i></button></li>`;
  $("#pager").html(html);
  $("#paginacao").prop("hidden", total <= porPagina);
}

function aplicar() {
  const { todas, filtradas } = filtrarEOrdenar();
  const porPagina = CONFIG.ITENS_POR_PAGINA;
  const paginas = Math.max(1, Math.ceil(filtradas.length / porPagina));
  if (estado.pagina > paginas) estado.pagina = paginas;

  contarCategorias(todas);
  pintarAvisos(todas);
  $("#totalEncontrado").text(`${filtradas.length} ${filtradas.length === 1 ? "receita" : "receitas"}`);
  $("#badgeContagem").text(`${filtradas.length} de ${todas.length}`);
  $("#subtituloResultados").text(
    estado.despensa.length
      ? `Compatíveis com: ${estado.despensa.join(", ")}.`
      : "Digite ingredientes para buscar também no catálogo mundial (TheMealDB)."
  );

  const $lista = $("#listaReceitas");
  $lista.toggleClass("dc-grid--list", estado.visao === "lista");

  if (estado.carregandoRemoto && filtradas.length === 0) {
    $lista.html(
      Array.from({ length: 3 }, () => '<li><div class="dc-skeleton" aria-hidden="true"></div></li>').join("")
    );
    pintarPaginacao(0);
    return;
  }

  if (!filtradas.length) {
    $lista.html(`<li class="dc-grid__full"><div class="dc-card dc-empty">
      <i class="bi bi-search" aria-hidden="true"></i>
      <h3>Nenhuma receita encontrada</h3>
      <p>Tente remover alguns filtros ou ingredientes da despensa.</p>
      <button type="button" class="btn btn-dc-outline" id="btnResetarVazio">Resetar filtros</button></div></li>`);
    pintarPaginacao(0);
    return;
  }

  const pagina = filtradas.slice((estado.pagina - 1) * porPagina, estado.pagina * porPagina);
  $lista.html(pagina.map((r) => cardHtml(r, "explorar")).join(""));
  // Animação jQuery: os cards entram um depois do outro
  $lista
    .children()
    .hide()
    .each((i, li) =>
      $(li)
        .delay(i * 50)
        .fadeIn(220)
    );
  pintarPaginacao(filtradas.length);
}

/* ------------------------------------------------------------ leitura dos controles */
function lerFiltros() {
  const $f = $("#formFiltros");
  estado.filtros = {
    categorias: $f
      .find("input[name='categoria']:checked")
      .map((i, el) => el.value)
      .get(),
    tempoMax: Number($f.find("#tempoMax").val()),
    nivel: $f.find("input[name='nivel']:checked").val() || "",
    nutricao: $f
      .find("input[name='nutricao']:checked")
      .map((i, el) => el.value)
      .get(),
    presets: $("#formPresets input[name='preset']:checked")
      .map((i, el) => el.value)
      .get(),
  };
  $("#tempoSaida").text(estado.filtros.tempoMax >= 90 ? "sem limite" : `${estado.filtros.tempoMax} min`);
}

function restaurarControles() {
  const f = estado.filtros;
  $("#formFiltros input[name='categoria']").each((i, el) => $(el).prop("checked", f.categorias.includes(el.value)));
  $("#formFiltros input[name='nutricao']").each((i, el) => $(el).prop("checked", f.nutricao.includes(el.value)));
  $("#formPresets input[name='preset']").each((i, el) => $(el).prop("checked", f.presets.includes(el.value)));
  $("#tempoMax").val(f.tempoMax);
  $(`#formFiltros input[name='nivel'][value='${f.nivel}']`).prop("checked", true);
  $("#ordenar").val(estado.ordem);
  $(`input[name='visao'][value='${estado.visao}']`).prop("checked", true);
  $("#tempoSaida").text(f.tempoMax >= 90 ? "sem limite" : `${f.tempoMax} min`);
}

function resetarFiltros() {
  $("#formFiltros")[0].reset();
  $("#formPresets")[0].reset();
  lerFiltros();
  estado.pagina = 1;
  salvarPreferencias();
  aplicar();
}

function receitaDaLista(elemento) {
  const chave = $(elemento).closest("[data-chave]").data("chave");
  return todasReceitas().find((r) => r.chave === chave);
}

/* ------------------------------------------------------------ eventos */
function ligarEventos() {
  $("#formDespensa").on("submit", (e) => {
    e.preventDefault();
    const $campo = $("#ingrediente");
    adicionarIngredientes($campo.val());
    $campo.val("").trigger("focus");
  });

  // Busca do cabeçalho: aqui na home, adiciona à despensa sem sair da página
  $("#formBuscaTopo").on("submit", (e) => {
    e.preventDefault();
    const $campo = $("#buscaTopo");
    if ($campo.val().trim()) adicionarIngredientes($campo.val());
    $campo.val("");
    document.getElementById("titulo-hero").scrollIntoView({ behavior: "smooth" });
  });

  $("#stackDespensa").on("click", "[data-remover]", function remover() {
    removerIngrediente($(this).data("remover"));
  });

  $("#btnLimpar").on("click", () => {
    estado.despensa = [];
    pintarDespensa();
    despensaMudou();
    toast("Despensa limpa");
  });

  $("#formFiltros, #formPresets").on("change input", () => {
    lerFiltros();
    estado.pagina = 1;
    salvarPreferencias();
    aplicar();
  });

  $("#formFiltros").on("reset", () => setTimeout(() => $("#formFiltros").trigger("change"), 0));

  $("#ordenar").on("change", function ordenar() {
    estado.ordem = this.value;
    estado.pagina = 1;
    salvarPreferencias();
    aplicar();
  });

  $("input[name='visao']").on("change", function visao() {
    estado.visao = this.value;
    salvarPreferencias();
    $("#listaReceitas").toggleClass("dc-grid--list", estado.visao === "lista");
  });

  $("#listaReceitas").on("click", "[data-acao]", function acao() {
    const receita = receitaDaLista(this);
    if (!receita) return;
    if (this.dataset.acao === "ver") abrirModalReceita(receita);
    if (this.dataset.acao === "favoritar") {
      const agora = favoritos.alternar(receita);
      toast(agora ? "Adicionada aos favoritos" : "Removida dos favoritos");
    }
  });

  $("#listaReceitas").on("click", "#btnResetarVazio", resetarFiltros);

  $("#pager").on("click", "button[data-pagina]", function pagina() {
    estado.pagina = Number($(this).data("pagina"));
    aplicar();
    document.getElementById("titulo-destaques").scrollIntoView({ behavior: "smooth" });
  });
}

/* ------------------------------------------------------------ início */
async function iniciar() {
  iniciarUi();

  // Vindo da busca de outra página: index.html?q=alho,tomate
  const q = new URLSearchParams(window.location.search).get("q");
  if (q) {
    window.history.replaceState(null, "", window.location.pathname);
    q.split(/[,;]/).forEach((t) => {
      const termo = t.trim().toLowerCase();
      if (termo && !estado.despensa.includes(termo)) estado.despensa.push(termo);
    });
    salvarPreferencias();
  }

  restaurarControles();
  lerFiltros();
  pintarDespensa();
  ligarEventos();

  estado.carregandoRemoto = estado.despensa.length > 0;
  $("#listaReceitas").html(
    Array.from({ length: 3 }, () => '<li><div class="dc-skeleton" aria-hidden="true"></div></li>').join("")
  );

  await carregarLocais();
  aplicar();
  await carregarRemotos();
}

$(iniciar);
