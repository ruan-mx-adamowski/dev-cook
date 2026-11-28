/**
 * favorites.js — favoritos guardados no localStorage (US06, ID14).
 * Guardamos uma "foto" (snapshot) da receita para a página Favoritos funcionar sem internet.
 */
import { CONFIG } from "./config.js";
import { local } from "./storage.js";

const CHAVE = CONFIG.STORAGE.FAVORITOS;

function avisar() {
  window.dispatchEvent(new CustomEvent("devcook:favoritos"));
}

export const favoritos = {
  listar() {
    return local.get(CHAVE, []);
  },
  tem(chave) {
    return this.listar().some((f) => f.chave === chave);
  },
  total() {
    return this.listar().length;
  },
  /** Liga/desliga o favorito. Devolve true se agora é favorito. */
  alternar(receita) {
    const lista = this.listar();
    const indice = lista.findIndex((f) => f.chave === receita.chave);
    let agoraFavorito;
    if (indice >= 0) {
      lista.splice(indice, 1);
      agoraFavorito = false;
    } else {
      lista.unshift({ ...receita, favoritadoEm: new Date().toISOString() });
      agoraFavorito = true;
    }
    local.set(CHAVE, lista);
    avisar();
    return agoraFavorito;
  },
  remover(chave) {
    local.set(
      CHAVE,
      this.listar().filter((f) => f.chave !== chave)
    );
    avisar();
  },
};
