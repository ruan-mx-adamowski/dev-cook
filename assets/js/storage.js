/**
 * storage.js — leitura/escrita segura no Web Storage (localStorage e sessionStorage).
 * Guarda objetos como JSON e nunca "quebra" a página se o navegador bloquear o storage.
 */
function criar(nome) {
  let store = null;
  try {
    store = window[nome];
    store.setItem("__teste__", "1");
    store.removeItem("__teste__");
  } catch (erro) {
    store = null; // modo privado/bloqueado: usamos memória
  }
  const memoria = {};

  return {
    get(chave, padrao = null) {
      try {
        const bruto = store ? store.getItem(chave) : memoria[chave];
        return bruto === null || bruto === undefined ? padrao : JSON.parse(bruto);
      } catch (erro) {
        return padrao;
      }
    },
    set(chave, valor) {
      const texto = JSON.stringify(valor);
      if (store) store.setItem(chave, texto);
      else memoria[chave] = texto;
    },
    remove(chave) {
      if (store) store.removeItem(chave);
      else delete memoria[chave];
    },
  };
}

export const local = criar("localStorage"); // persiste depois de fechar o navegador
export const sessao = criar("sessionStorage"); // some ao fechar a aba
