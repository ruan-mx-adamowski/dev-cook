/**
 * pages/favoritos.js — lista as receitas favoritas guardadas no localStorage (US06).
 */
import { favoritos } from "../favorites.js";
import { cardHtml, abrirModalReceita, iniciarUi, toast } from "../ui.js";

function pintar() {
  const lista = favoritos.listar();
  $("#listaFavoritos").html(lista.map((r) => cardHtml(r, "favoritos")).join(""));
  $("#listaFavoritos")
    .children()
    .hide()
    .each((i, li) =>
      $(li)
        .delay(i * 50)
        .fadeIn(220)
    );
  $("#semFavoritos").prop("hidden", lista.length > 0);
}

$(() => {
  iniciarUi();
  pintar();

  $("#listaFavoritos").on("click", "[data-acao]", function acao() {
    const chave = $(this).closest("[data-chave]").data("chave");
    const receita = favoritos.listar().find((r) => r.chave === chave);
    if (!receita) return;

    if (this.dataset.acao === "ver") abrirModalReceita(receita);
    if (this.dataset.acao === "favoritar") {
      const $item = $(this).closest("[data-chave]");
      favoritos.remover(chave);
      toast("Removida dos favoritos");
      $item.fadeOut(250, () => {
        $item.remove();
        $("#semFavoritos").prop("hidden", favoritos.total() > 0);
      });
    }
  });
});
