/**
 * pages/minhas-receitas.js — US08: painel do usuário.
 *  GET    /receitas?usuario_id=ID  -> lista os cards
 *  PATCH  /receitas/:id            -> edita
 *  DELETE /receitas/:id            -> remove (com confirmação e animação jQuery)
 */
import { exigirLogin } from "../auth.js";
import { db } from "../api.js";
import { normalizarLocal } from "../recipes.js";
import { REGEX } from "../validators.js";
import { favoritos } from "../favorites.js";
import { ligarValidacao, validarTudo, limparEstados, carregando } from "../forms.js";
import { alerta, cardHtml, abrirModalReceita, iniciarUi, toast } from "../ui.js";

const REGRAS = {
  "#edTitulo": {},
  "#edDescricao": {},
  "#edTempo": { regex: REGEX.tempo },
  "#edCalorias": { regex: REGEX.calorias },
};

let categorias = [];
let receitasBrutas = []; // dados como vieram do servidor
let alvoId = null; // id da receita sendo editada/excluída

const normalizadas = () => receitasBrutas.map((r) => normalizarLocal(r, categorias));
const brutaPorId = (id) => receitasBrutas.find((r) => String(r.id) === String(id));

function idDoElemento(el) {
  return String($(el).closest("[data-chave]").data("chave")).replace("local:", "");
}

function pintarLista() {
  const lista = normalizadas();
  $("#listaMinhas").html(lista.map((r) => cardHtml(r, "minhas")).join(""));
  $("#listaMinhas")
    .children()
    .hide()
    .each((i, li) =>
      $(li)
        .delay(i * 50)
        .fadeIn(220)
    );
  $("#semReceitas").prop("hidden", lista.length > 0);
  $("#subtituloMinhas").text(
    lista.length
      ? `${lista.length} ${lista.length === 1 ? "receita cadastrada" : "receitas cadastradas"} por você.`
      : "Todas as receitas que você cadastrar aparecem aqui."
  );
}

function preencherEdicao(r) {
  $("#edTitulo").val(r.titulo);
  $("#edDescricao").val(r.descricao);
  $("#edTempo").val(r.tempo_preparo);
  $("#edCalorias").val(r.calorias);
  $("#edNivel").val(r.nivel_dificuldade);
  if ($.fn.mask) {
    $("#edTempo").mask("00:00", { placeholder: "00:00" });
    $("#edCalorias").mask("0000");
  }
}

$(async () => {
  iniciarUi();
  const usuario = exigirLogin();
  if (!usuario) return;

  try {
    [receitasBrutas, categorias] = await Promise.all([
      db.receitas({ usuario_id: usuario.id, _sort: "id", _order: "desc" }),
      db.categorias(),
    ]);
    pintarLista();
  } catch (erro) {
    alerta(
      $("#avisoMinhas"),
      "erro",
      "Não consegui carregar suas receitas",
      'O JSON Server não respondeu. Rode "npm start" no terminal e atualize a página.',
      false
    );
    $("#subtituloMinhas").text("Servidor indisponível.");
  }

  const $form = $("#formEditar");
  ligarValidacao($form, REGRAS);

  // Ações dos cards (delegação de eventos: funciona mesmo com cards criados depois)
  $("#listaMinhas").on("click", "[data-acao]", function acao() {
    const id = idDoElemento(this);
    const bruta = brutaPorId(id);
    if (!bruta) return;
    const receita = normalizarLocal(bruta, categorias);
    alvoId = id;

    if (this.dataset.acao === "ver") abrirModalReceita(receita);
    if (this.dataset.acao === "favoritar") {
      const agora = favoritos.alternar(receita);
      toast(agora ? "Adicionada aos favoritos" : "Removida dos favoritos");
    }
    if (this.dataset.acao === "editar") {
      limparEstados($form);
      $("#avisoEditar").empty();
      preencherEdicao(bruta);
      bootstrap.Modal.getOrCreateInstance("#modal-editar").show();
    }
    if (this.dataset.acao === "excluir") {
      $("#excluirNome").text(bruta.titulo);
      bootstrap.Modal.getOrCreateInstance("#modal-excluir").show();
    }
  });

  // DELETE
  $("#btnConfirmarExcluir").on("click", async function excluir() {
    const $botao = $(this);
    carregando($botao, true);
    try {
      await db.removerReceita(alvoId);
      favoritos.remover(`local:${alvoId}`);
      receitasBrutas = receitasBrutas.filter((r) => String(r.id) !== String(alvoId));
      bootstrap.Modal.getOrCreateInstance("#modal-excluir").hide();
      $(`#listaMinhas [data-chave="local:${alvoId}"]`).fadeOut(300, function remover() {
        $(this).remove();
        pintarLista();
      });
      toast("Receita excluída");
    } catch (erro) {
      toast("Não consegui excluir. O servidor está rodando?", "erro");
    }
    carregando($botao, false, '<i class="bi bi-trash" aria-hidden="true"></i> Excluir');
  });

  // PATCH
  $form.on("submit", async (e) => {
    e.preventDefault();
    if (!validarTudo($form, REGRAS)) return;
    const dados = {
      titulo: $("#edTitulo").val().trim(),
      descricao: $("#edDescricao").val().trim(),
      tempo_preparo: $("#edTempo").val().trim(),
      calorias: Number($("#edCalorias").val()),
      nivel_dificuldade: $("#edNivel").val(),
    };
    const $botao = $("#btnSalvarEdicao");
    carregando($botao, true);
    try {
      const atualizada = await db.atualizarReceita(alvoId, dados);
      receitasBrutas = receitasBrutas.map((r) => (String(r.id) === String(alvoId) ? atualizada : r));
      bootstrap.Modal.getOrCreateInstance("#modal-editar").hide();
      pintarLista();
      toast("Receita atualizada");
    } catch (erro) {
      alerta($("#avisoEditar"), "erro", "Não consegui salvar", "O servidor não respondeu. Tente de novo.");
    }
    carregando($botao, false, "Salvar alterações");
  });
});
