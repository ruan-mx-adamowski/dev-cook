/**
 * ui.js — pedaços de interface compartilhados por todas as páginas:
 * cabeçalho (conta/favoritos), avisos, toasts, card de receita e modal de detalhes.
 */
import { CONFIG } from "./config.js";
import { favoritos } from "./favorites.js";
import { usuarioAtual, sair } from "./auth.js";
import { duracaoIso, formatarMinutos } from "./validators.js";

/* ------------------------------------------------------------ segurança */
const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapa texto antes de entrar num template HTML (evita XSS com dados do db.json/API). */
export function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}

export function urlSegura(url) {
  return /^(https?:\/\/|data:image\/)/i.test(url || "") ? url : CONFIG.PLACEHOLDER;
}

/* ------------------------------------------------------------ imagens (WebP + srcset) */
function unsplash(url, largura, formato) {
  const u = new URL(url);
  u.searchParams.set("auto", "format");
  u.searchParams.set("fit", "crop");
  u.searchParams.set("q", "75");
  u.searchParams.set("w", String(largura));
  u.searchParams.set("fm", formato);
  return u.toString();
}

/**
 * Imagem responsiva do card.
 * Para fotos do Unsplash montamos <picture> com WebP + JPEG e vários tamanhos (srcset).
 * Para as demais (TheMealDB, upload) usamos <img> simples com lazy loading.
 */
export function imagemHtml(receita, tamanhos = "(min-width: 1200px) 25vw, (min-width: 768px) 45vw, 100vw") {
  const alt = esc(receita.titulo);
  const src = urlSegura(receita.imagem);
  if (/^https:\/\/images\.unsplash\.com\//.test(src)) {
    const conjunto = (fm) => [400, 700, 1000].map((w) => `${unsplash(src, w, fm)} ${w}w`).join(", ");
    return `<picture>
      <source type="image/webp" srcset="${esc(conjunto("webp"))}" sizes="${tamanhos}">
      <img src="${esc(unsplash(src, 700, "jpg"))}" srcset="${esc(conjunto("jpg"))}" sizes="${tamanhos}" width="700" height="438" alt="${alt}" loading="lazy">
    </picture>`;
  }
  return `<img src="${esc(src)}" width="700" height="438" alt="${alt}" loading="lazy">`;
}

/* ------------------------------------------------------------ avisos e toasts */
const ICONES = { erro: "bi-exclamation-circle", ok: "bi-check-circle", info: "bi-info-circle" };

/** Monta um alerta (.dc-alert) dentro de um container. tipo: erro | ok | info */
export function alerta($container, tipo, titulo, texto = "", fechavel = true) {
  const classe = tipo === "erro" ? "error" : tipo;
  const fechar = fechavel
    ? '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Fechar"></button>'
    : "";
  $container.html(`<div class="dc-alert dc-alert--${classe} alert fade show" role="${tipo === "erro" ? "alert" : "status"}">
      <i class="bi ${ICONES[tipo]}" aria-hidden="true"></i>
      <div class="dc-alert__body"><strong>${esc(titulo)}</strong>${texto ? esc(texto) : ""}</div>${fechar}
    </div>`);
}

/** Aviso rápido usando o componente Toast do Bootstrap (JS do framework). */
export function toast(mensagem, tipo = "ok") {
  let $caixa = $(".dc-toasts");
  if (!$caixa.length) {
    $caixa = $('<div class="toast-container dc-toasts" aria-live="polite"></div>').appendTo("body");
  }
  const icone = tipo === "erro" ? "bi-exclamation-circle" : "bi-check-circle-fill";
  const $item = $(`<div class="toast dc-toast dc-toast--${tipo}" role="status" aria-atomic="true">
      <div class="toast-body d-flex align-items-center gap-2"><i class="bi ${icone}" aria-hidden="true"></i><span>${esc(mensagem)}</span></div>
    </div>`).appendTo($caixa);
  $item.on("hidden.bs.toast", () => $item.remove());
  new bootstrap.Toast($item[0], { delay: 2800 }).show();
}

/* ------------------------------------------------------------ card de receita */
function metaHtml(r) {
  const itens = [];
  if (r.tempo !== null) {
    itens.push(
      `<li><i class="bi bi-stopwatch" aria-hidden="true"></i><time datetime="${duracaoIso(r.tempo)}">${formatarMinutos(r.tempo)}</time></li>`
    );
  }
  if (r.calorias !== null) itens.push(`<li><i class="bi bi-fire" aria-hidden="true"></i>${r.calorias} kcal</li>`);
  if (r.nivel) itens.push(`<li><i class="bi bi-reception-3" aria-hidden="true"></i>${esc(r.nivel)}</li>`);
  if (r.fonte === "mealdb") itens.push('<li><i class="bi bi-globe2" aria-hidden="true"></i>TheMealDB</li>');
  if (r.compat > 0) {
    itens.push(`<li><i class="bi bi-basket2" aria-hidden="true"></i>${Math.round(r.compat * 100)}% da despensa</li>`);
  }
  return itens.join("");
}

/** modo: "explorar" | "favoritos" | "minhas" */
export function cardHtml(r, modo = "explorar") {
  const fav = favoritos.tem(r.chave);
  const etiquetas = [r.categoria, ...r.tags].filter((v, i, a) => v && a.indexOf(v) === i).slice(0, 2);
  const botoes =
    modo === "minhas"
      ? `<div class="dc-own-actions">
          <button type="button" class="btn btn-dc-soft" data-acao="ver"><i class="bi bi-eye" aria-hidden="true"></i> Ver</button>
          <button type="button" class="btn btn-dc-soft" data-acao="editar"><i class="bi bi-pencil" aria-hidden="true"></i> Editar</button>
          <button type="button" class="btn btn-dc-danger" data-acao="excluir"><i class="bi bi-trash" aria-hidden="true"></i> Excluir</button>
        </div>`
      : `<button type="button" class="btn btn-dc w-100 d-flex align-items-center justify-content-center gap-2" data-acao="ver">Ver modo de preparo <i class="bi bi-arrow-right" aria-hidden="true"></i></button>`;

  return `<li data-chave="${esc(r.chave)}">
    <article class="card dc-recipe">
      <figure class="dc-recipe__media">
        ${imagemHtml(r)}
        <button type="button" class="dc-fav" data-acao="favoritar" aria-pressed="${fav}" aria-label="Favoritar ${esc(r.titulo)}"><i class="bi bi-star" aria-hidden="true"></i><i class="bi bi-star-fill" aria-hidden="true"></i></button>
        <ul class="dc-recipe__tags">${etiquetas.map((t) => `<li class="dc-tagchip">${esc(t)}</li>`).join("")}</ul>
      </figure>
      <div class="card-body dc-recipe__body">
        <header><h3 class="card-title dc-recipe__title">${esc(r.titulo)}</h3></header>
        <p class="dc-recipe__desc">${esc(r.descricao)}</p>
        <ul class="dc-meta" aria-label="Informações da receita">${metaHtml(r)}</ul>
        <footer class="dc-recipe__footer">${botoes}</footer>
      </div>
    </article>
  </li>`;
}

/* ------------------------------------------------------------ modal de detalhes */
let receitaAberta = null;

function pintarBotaoFavoritoModal() {
  if (!receitaAberta) return;
  const fav = favoritos.tem(receitaAberta.chave);
  $("#modalFavoritar")
    .attr("aria-pressed", fav)
    .find("span")
    .text(fav ? "Nos favoritos" : "Favoritar")
    .end()
    .find("i")
    .attr("class", `bi ${fav ? "bi-star-fill text-warning" : "bi-star"}`);
}

export function abrirModalReceita(r) {
  receitaAberta = r;
  $("#modal-receita-t").text(r.titulo);
  $("#modalImagem").attr({ src: urlSegura(r.imagem), alt: r.titulo });
  $("#modalDescricao").text(r.descricao);
  $("#modalMeta").html(metaHtml(r));
  $("#modalTags").html(
    [r.categoria, ...r.tags]
      .filter((v, i, a) => v && a.indexOf(v) === i)
      .map((t) => `<li class="dc-tagchip dc-tagchip--soft">${esc(t)}</li>`)
      .join("")
  );
  $("#modalIngredientes").html(
    r.ingredientes.map((i) => `<li>${esc(i)}</li>`).join("") || "<li>Ingredientes não informados.</li>"
  );
  $("#modalPreparo").html(
    r.preparo.map((p) => `<li><span>${esc(p)}</span></li>`).join("") ||
      "<li><span>Modo de preparo não informado.</span></li>"
  );
  pintarBotaoFavoritoModal();
  bootstrap.Modal.getOrCreateInstance(document.getElementById("modal-receita")).show();
}

/* ------------------------------------------------------------ cabeçalho */
function pintarContadorFavoritos() {
  const total = favoritos.total();
  $("#contadorFavoritos")
    .text(total)
    .prop("hidden", total === 0);
}

function pintarMenuConta() {
  const usuario = usuarioAtual();
  if (!usuario) return;
  $("#menuContaLista").html(`
    <li><h2 class="dropdown-header fs-6 text-truncate">Olá, ${esc(usuario.nome.split(" ")[0])}</h2></li>
    <li><a class="dropdown-item" href="minhas-receitas.html"><i class="bi bi-journal-text me-2" aria-hidden="true"></i>Minhas Receitas</a></li>
    <li><a class="dropdown-item" href="favoritos.html"><i class="bi bi-star me-2" aria-hidden="true"></i>Favoritos</a></li>
    <li><a class="dropdown-item" href="criar-receita.html"><i class="bi bi-plus-circle me-2" aria-hidden="true"></i>Criar receita</a></li>
    <li><hr class="dropdown-divider"></li>
    <li><button type="button" class="dropdown-item" data-acao="sair"><i class="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Sair</button></li>`);
}

/** Atualiza as estrelas visíveis quando um favorito muda (nesta aba ou em outra). */
function sincronizarEstrelas() {
  $("[data-chave]").each(function sincronizar() {
    const fav = favoritos.tem(this.dataset.chave);
    $(this).find('[data-acao="favoritar"]').attr("aria-pressed", fav);
  });
  pintarBotaoFavoritoModal();
  pintarContadorFavoritos();
}

export function iniciarUi() {
  pintarMenuConta();
  pintarContadorFavoritos();

  $(window).on("devcook:favoritos storage", sincronizarEstrelas);

  // Sair da conta
  $(document).on("click", '[data-acao="sair"]', () => {
    sair();
    window.location.href = "index.html";
  });

  // Mostrar/ocultar senha (qualquer botão com data-toggle-password="#idDoInput")
  $(document).on("click", "[data-toggle-password]", function alternarSenha() {
    const $input = $($(this).data("togglePassword"));
    const mostrar = $input.attr("type") === "password";
    $input.attr("type", mostrar ? "text" : "password");
    $(this).attr("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
    $(this)
      .find("i")
      .attr("class", `bi ${mostrar ? "bi-eye-slash" : "bi-eye"}`);
  });

  // Favoritar dentro do modal de detalhes
  $("#modalFavoritar").on("click", () => {
    if (!receitaAberta) return;
    const agora = favoritos.alternar(receitaAberta);
    toast(agora ? "Receita adicionada aos favoritos" : "Receita removida dos favoritos");
  });

  // Se uma imagem falhar, troca pelo placeholder (e remove a <source> WebP, que teria prioridade)
  document.addEventListener(
    "error",
    (evento) => {
      const img = evento.target;
      if (img.tagName !== "IMG" || img.dataset.falhou) return;
      img.dataset.falhou = "1";
      $(img).siblings("source").remove();
      img.removeAttribute("srcset");
      img.src = CONFIG.PLACEHOLDER;
    },
    true
  );
}
