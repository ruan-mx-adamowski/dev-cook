/**
 * api.js — TODA a comunicação com servidores fica aqui.
 *
 *  1) JSON Server (API fake local)  -> $.ajax   (POST, GET, PATCH, DELETE)   [ID22, ID23]
 *  2) ViaCEP (API pública)          -> fetch    (GET)                        [ID24]
 *  3) TheMealDB (API pública)       -> fetch    (GET, várias em paralelo)    [ID24]
 */
import { CONFIG } from "./config.js";
import { normalizarMeal, normalizarTexto } from "./recipes.js";
import { somenteDigitos } from "./validators.js";

/* ----------------------------------------------------------------- 1) JSON Server */
function ajax(opcoes) {
  return new Promise((resolve, reject) => {
    $.ajax({ dataType: "json", timeout: 8000, ...opcoes })
      .done(resolve)
      .fail((xhr, status) => {
        const erro = new Error(xhr.status ? `HTTP ${xhr.status}` : status);
        erro.tipo = xhr.status ? "http" : status === "timeout" ? "timeout" : "rede";
        erro.status = xhr.status;
        reject(erro);
      });
  });
}

function enviar(tipo, url, corpo) {
  return ajax({ type: tipo, url, contentType: "application/json", data: JSON.stringify(corpo) });
}

const API = CONFIG.API_URL;

export const db = {
  categorias: () => ajax({ url: `${API}/categorias` }),
  receitas: (parametros = {}) => ajax({ url: `${API}/receitas`, data: parametros }),
  criarReceita: (corpo) => enviar("POST", `${API}/receitas`, corpo),
  atualizarReceita: (id, corpo) => enviar("PATCH", `${API}/receitas/${id}`, corpo),
  removerReceita: (id) => ajax({ type: "DELETE", url: `${API}/receitas/${id}` }),
  async usuarioPorEmail(email) {
    const lista = await ajax({ url: `${API}/usuarios`, data: { email } });
    return lista[0] || null;
  },
  criarUsuario: (corpo) => enviar("POST", `${API}/usuarios`, corpo),
};

/* ----------------------------------------------------------------- fetch com tempo limite */
async function pegarJson(url, limiteMs = 8000) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), limiteMs);
  try {
    const resposta = await fetch(url, { signal: controle.signal });
    if (!resposta.ok) {
      const erro = new Error(`HTTP ${resposta.status}`);
      erro.tipo = "http";
      throw erro;
    }
    return await resposta.json();
  } catch (erro) {
    if (!erro.tipo) erro.tipo = erro.name === "AbortError" ? "timeout" : "rede";
    throw erro;
  } finally {
    clearTimeout(timer);
  }
}

/* ----------------------------------------------------------------- 2) ViaCEP */
export async function buscarCep(cep) {
  const digitos = somenteDigitos(cep);
  const dados = await pegarJson(`${CONFIG.VIACEP_URL}/${digitos}/json/`);
  if (dados.erro) {
    const erro = new Error("CEP não encontrado");
    erro.tipo = "nao-encontrado";
    throw erro;
  }
  return dados; // { logradouro, bairro, localidade, uf, ... }
}

/* ----------------------------------------------------------------- 3) TheMealDB */
// A TheMealDB é em inglês: este dicionário traduz os ingredientes mais comuns.
const PT_EN = {
  tomate: "tomato",
  ovo: "egg",
  alho: "garlic",
  cebola: "onions",
  frango: "chicken",
  carne: "beef",
  "carne moida": "minced_beef",
  porco: "pork",
  peixe: "salmon",
  salmao: "salmon",
  atum: "tuna",
  camarao: "prawns",
  arroz: "rice",
  batata: "potatoes",
  "batata doce": "sweet_potato",
  queijo: "cheese",
  parmesao: "parmesan",
  mussarela: "mozzarella",
  leite: "milk",
  manteiga: "butter",
  farinha: "flour",
  acucar: "sugar",
  sal: "salt",
  pimenta: "black_pepper",
  azeite: "olive_oil",
  limao: "lemon",
  cenoura: "carrots",
  cogumelo: "mushrooms",
  macarrao: "spaghetti",
  massa: "pasta",
  feijao: "kidney_beans",
  "grao de bico": "chickpeas",
  abacate: "avocado",
  banana: "banana",
  maca: "apple",
  chocolate: "chocolate",
  "creme de leite": "double_cream",
  bacon: "bacon",
  presunto: "ham",
  linguica: "sausages",
  espinafre: "spinach",
  brocolis: "broccoli",
  abobora: "pumpkin",
  milho: "sweetcorn",
  coentro: "coriander",
  manjericao: "basil",
  mel: "honey",
  iogurte: "yogurt",
  aveia: "oats",
  pao: "bread",
  vinagre: "vinegar",
  gengibre: "ginger",
  coco: "coconut_milk",
  amendoa: "almonds",
  pepino: "cucumber",
  pimentao: "red_pepper",
  morango: "strawberries",
  laranja: "orange",
  cordeiro: "lamb",
};

export function traduzirIngrediente(termo) {
  const limpo = normalizarTexto(termo).replace(/\s+/g, " ");
  const singular = limpo.endsWith("s") && limpo.length > 3 ? limpo.slice(0, -1) : limpo;
  return PT_EN[limpo] || PT_EN[singular] || limpo.replace(/\s+/g, "_");
}

/**
 * Busca por VÁRIOS ingredientes. A API gratuita só filtra por um de cada vez, então:
 *  - uma requisição por ingrediente, todas em paralelo (Promise.all);
 *  - juntamos os resultados e contamos em quantos ingredientes cada prato apareceu;
 *  - quanto mais ingredientes da despensa o prato usa, mais ele sobe na lista.
 */
export async function buscarPorIngredientes(termos) {
  const traduzidos = termos.map(traduzirIngrediente);
  const respostas = await Promise.all(
    traduzidos.map((t) =>
      pegarJson(`${CONFIG.MEALDB_URL}/filter.php?i=${encodeURIComponent(t)}`)
        .then((d) => ({ ok: true, pratos: d.meals || [] }))
        .catch(() => ({ ok: false, pratos: [] }))
    )
  );

  if (respostas.every((r) => !r.ok)) {
    const erro = new Error("TheMealDB indisponível");
    erro.tipo = "rede";
    throw erro;
  }

  const placar = new Map();
  respostas.forEach((r) => {
    r.pratos.forEach((p) => {
      const atual = placar.get(p.idMeal) || { id: p.idMeal, acertos: 0 };
      atual.acertos += 1;
      placar.set(p.idMeal, atual);
    });
  });

  const melhores = [...placar.values()].sort((a, b) => b.acertos - a.acertos).slice(0, CONFIG.LIMITE_REMOTO);

  // Detalhes (ingredientes, modo de preparo) de cada prato, em paralelo.
  const detalhes = await Promise.allSettled(
    melhores.map((p) => pegarJson(`${CONFIG.MEALDB_URL}/lookup.php?i=${p.id}`))
  );

  const receitas = [];
  detalhes.forEach((d, i) => {
    if (d.status === "fulfilled" && d.value.meals) {
      receitas.push(normalizarMeal(d.value.meals[0], melhores[i].acertos / termos.length));
    }
  });
  return receitas;
}
