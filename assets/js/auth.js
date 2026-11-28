/**
 * auth.js — cadastro, login e sessão (US01, US02).
 *
 * ATENÇÃO (honestidade técnica): num projeto só de front-end com JSON Server não existe
 * segurança real. Aqui a senha vai para o db.json como HASH (SHA-256), não em texto puro,
 * e a sessão guarda só id/nome/e-mail. Em produção, isso seria feito por um back-end.
 */
import { CONFIG } from "./config.js";
import { db } from "./api.js";
import { local, sessao } from "./storage.js";

const CHAVE = CONFIG.STORAGE.SESSAO;

export async function hashSenha(email, senha) {
  if (!window.crypto || !window.crypto.subtle) {
    const erro = new Error("Ambiente sem Web Crypto (use localhost ou https).");
    erro.tipo = "crypto";
    throw erro;
  }
  const bytes = new TextEncoder().encode(`${email.trim().toLowerCase()}:${senha}`);
  const resumo = await window.crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(resumo)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function usuarioAtual() {
  return sessao.get(CHAVE) || local.get(CHAVE);
}

function guardarSessao(usuario, lembrar) {
  const dados = { id: usuario.id, nome: usuario.nome, email: usuario.email };
  sessao.remove(CHAVE);
  local.remove(CHAVE);
  // "Lembrar deste dispositivo" -> localStorage (sobrevive ao fechar); senão sessionStorage (só esta aba)
  (lembrar ? local : sessao).set(CHAVE, dados);
  return dados;
}

export async function registrar(dados) {
  const email = dados.email.trim().toLowerCase();
  if (await db.usuarioPorEmail(email)) {
    const erro = new Error("E-mail já cadastrado");
    erro.tipo = "email-duplicado";
    throw erro;
  }
  const usuario = await db.criarUsuario({
    nome: dados.nome.trim(),
    email,
    senha: await hashSenha(email, dados.senha),
    cep: dados.cep,
    logradouro: dados.logradouro,
    bairro: dados.bairro,
    cidade: dados.cidade,
    uf: dados.uf,
  });
  return guardarSessao(usuario, false);
}

export async function entrar(email, senha, lembrar) {
  const usuario = await db.usuarioPorEmail(email.trim().toLowerCase());
  if (!usuario) {
    const erro = new Error("E-mail não cadastrado");
    erro.tipo = "email-inexistente";
    throw erro;
  }
  if (usuario.senha !== (await hashSenha(email, senha))) {
    const erro = new Error("Senha incorreta");
    erro.tipo = "senha-incorreta";
    throw erro;
  }
  return guardarSessao(usuario, lembrar);
}

export function sair() {
  sessao.remove(CHAVE);
  local.remove(CHAVE);
}

/** Protege páginas que exigem login (US07, US08). Volta para a página original após entrar. */
export function exigirLogin() {
  const usuario = usuarioAtual();
  if (usuario) return usuario;
  const destino = window.location.pathname.split("/").pop() || "index.html";
  window.location.replace(`login.html?next=${encodeURIComponent(destino)}`);
  return null;
}

/** Só aceita voltar para páginas do próprio site (evita redirecionamento aberto). */
export function destinoSeguro(parametro) {
  return /^[a-z0-9-]+\.html$/i.test(parametro || "") ? parametro : "index.html";
}
