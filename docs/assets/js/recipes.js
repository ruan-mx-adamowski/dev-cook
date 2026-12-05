/**
 * recipes.js — "modelo" de receita usado na tela.
 * Receitas locais (JSON Server) e da TheMealDB têm formatos diferentes; aqui as duas
 * viram o MESMO objeto, e o resto do sistema só conhece esse formato.
 *
 * {
 *   chave, fonte ('local' | 'mealdb'), id, titulo, descricao, imagem,
 *   categoria, tempo (min|null), calorias (kcal|null), nivel, tags[],
 *   ingredientes[], preparo[], compat (0..1)
 * }
 */
import { tempoParaMinutos } from "./validators.js";

/** Tira acentos e deixa minúsculo: "Pimentão" -> "pimentao" */
export function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/** Raiz simples do termo para casar singular/plural: "ovos" -> "ovo" */
function raiz(termo) {
  const t = normalizarTexto(termo);
  return t.length > 3 && t.endsWith("s") ? t.slice(0, -1) : t;
}

export function dividirLinhas(texto) {
  return String(texto || "")
    .split(/\r?\n+/)
    .map((linha) => linha.replace(/^\s*(\d+[.)-]\s*|[-•]\s*)/, "").trim())
    .filter(Boolean);
}

/** Quantos dos ingredientes da despensa aparecem na lista de ingredientes (0 a 1). */
export function calcularCompat(ingredientes, despensa) {
  if (!despensa.length) return 0;
  const alvo = normalizarTexto(ingredientes.join(" | "));
  const achados = despensa.filter((item) => alvo.includes(raiz(item))).length;
  return achados / despensa.length;
}

export function normalizarLocal(r, categorias = [], despensa = []) {
  const categoria = categorias.find((c) => String(c.id) === String(r.categoria_id));
  const ingredientes = dividirLinhas(r.ingredientes);
  return {
    chave: `local:${r.id}`,
    fonte: "local",
    id: r.id,
    usuarioId: r.usuario_id,
    titulo: r.titulo,
    descricao: r.descricao || "",
    imagem: r.url_imagem,
    categoria: categoria ? categoria.nome : "Pratos Principais",
    categoriaId: r.categoria_id,
    tempo: tempoParaMinutos(r.tempo_preparo),
    tempoTexto: r.tempo_preparo,
    calorias: r.calorias ? Number(r.calorias) : null,
    nivel: r.nivel_dificuldade || null,
    tags: String(r.tags_dieteticas || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    ingredientes,
    preparo: dividirLinhas(r.modo_preparo),
    compat: calcularCompat(ingredientes, despensa),
  };
}

// TheMealDB fala inglês: traduzimos as categorias para as nossas.
const CATEGORIA_MEAL = {
  Dessert: "Sobremesas",
  Pasta: "Massas",
  Breakfast: "Panificação",
};

const TAGS_MEAL = {
  Vegan: ["Vegano", "Vegetariano"],
  Vegetarian: ["Vegetariano"],
  Seafood: ["Frutos do Mar"],
  Chicken: ["Aves"],
  Dessert: ["Sobremesa"],
};

export function normalizarMeal(m, compat = 0) {
  const ingredientes = [];
  for (let i = 1; i <= 20; i += 1) {
    const nome = (m[`strIngredient${i}`] || "").trim();
    if (nome) ingredientes.push(`${(m[`strMeasure${i}`] || "").trim()} ${nome}`.trim());
  }
  const passos = dividirLinhas(m.strInstructions).filter((p) => !/^step\s*\d+$/i.test(p));
  const preparo = passos.length === 1 ? passos[0].split(/(?<=[.!?])\s+/).filter(Boolean) : passos;
  return {
    chave: `mealdb:${m.idMeal}`,
    fonte: "mealdb",
    id: m.idMeal,
    titulo: m.strMeal,
    descricao: [m.strCategory, m.strArea && `cozinha ${m.strArea}`].filter(Boolean).join(" · "),
    imagem: m.strMealThumb,
    categoria: CATEGORIA_MEAL[m.strCategory] || "Pratos Principais",
    tempo: null,
    calorias: null,
    nivel: null,
    tags: TAGS_MEAL[m.strCategory] || [],
    ingredientes,
    preparo,
    compat,
  };
}

export function temTag(receita, tag) {
  return receita.tags.some((t) => normalizarTexto(t) === normalizarTexto(tag));
}
