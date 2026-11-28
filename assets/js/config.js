/**
 * config.js — constantes do DevCook (um único lugar para URLs e chaves).
 * Mudou a porta do JSON Server? Altere só aqui (ou defina window.DEVCOOK_API_URL antes dos scripts).
 */
const noServidorJson = window.location.port === "3000";

export const CONFIG = {
  // Se a página foi aberta PELO JSON Server (porta 3000), usa a mesma origem.
  // Se foi aberta por outro servidor (ex.: Live Server na 5500), aponta para o JSON Server local.
  API_URL: window.DEVCOOK_API_URL || (noServidorJson ? window.location.origin : "http://localhost:3000"),
  MEALDB_URL: "https://www.themealdb.com/api/json/v1/1",
  VIACEP_URL: "https://viacep.com.br/ws",
  STORAGE: {
    FAVORITOS: "devcook:favoritos",
    PREFERENCIAS: "devcook:preferencias",
    SESSAO: "devcook:sessao",
  },
  ITENS_POR_PAGINA: 6,
  LIMITE_REMOTO: 12, // quantas receitas da TheMealDB buscamos os detalhes por vez
  MAX_INGREDIENTES: 10,
  PLACEHOLDER: "img/placeholder-recipe.svg",
};
