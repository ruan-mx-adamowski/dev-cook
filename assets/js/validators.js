/**
 * validators.js — expressões regulares (REGEX) e conversões de tempo.
 * Os mesmos padrões aparecem nos atributos `pattern` do HTML (validação nativa).
 */
export const REGEX = {
  // nome@dominio.ext
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  // começa com letra; letras, espaços, apóstrofo, ponto e hífen; mínimo 3 caracteres
  nome: /^\p{L}[\p{L}'. -]{2,}$/u,
  // mínimo 6 caracteres e pelo menos 1 caractere especial (US01)
  senha: /^(?=.*[^A-Za-z0-9\s]).{6,}$/,
  // 00000-000 (hífen opcional)
  cep: /^\d{5}-?\d{3}$/,
  // HH:MM com minutos de 00 a 59
  tempo: /^\d{2}:[0-5]\d$/,
  // endereço http(s) ou imagem embutida (data URL)
  imagem: /^(https?:\/\/\S+|data:image\/[a-z+.-]+;base64,[\w+/=]+)$/i,
  // 1 a 5000 kcal
  calorias: /^([1-9]\d{0,3}|5000)$/,
};

export function somenteDigitos(texto) {
  return String(texto || "").replace(/\D/g, "");
}

/** "01:20" -> 80 (minutos). Devolve null se o formato for inválido. */
export function tempoParaMinutos(texto) {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(texto || "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** 80 -> "01:20" */
export function minutosParaTempo(min) {
  const h = String(Math.floor(min / 60)).padStart(2, "0");
  const m = String(min % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/** 80 -> "1h 20m"; 25 -> "25 min" */
export function formatarMinutos(min) {
  if (min === null || min === undefined) return "";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h}h ${m}m` : `${h}h`;
}

/** 80 -> "PT1H20M" (formato do atributo datetime da tag <time>) */
export function duracaoIso(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `PT${h ? `${h}H` : ""}${m || !h ? `${m}M` : ""}`;
}
