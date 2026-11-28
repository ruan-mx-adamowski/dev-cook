/**
 * pages/login.js — US02: login com mensagem de erro no cliente, sem recarregar a página.
 */
import { entrar, usuarioAtual, destinoSeguro } from "../auth.js";
import { db } from "../api.js";
import { REGEX } from "../validators.js";
import { ligarValidacao, validarTudo, carregando } from "../forms.js";
import { alerta, iniciarUi } from "../ui.js";

const REGRAS = {
  "#loginEmail": { regex: REGEX.email },
  "#loginSenha": {},
};

const destino = () => destinoSeguro(new URLSearchParams(window.location.search).get("next"));

function mensagemDeErro(erro) {
  switch (erro.tipo) {
    case "email-inexistente":
      return ["E-mail não cadastrado", "Não encontramos uma conta com esse e-mail. Que tal criar uma?"];
    case "senha-incorreta":
      return ["Senha incorreta", "Confira a senha e tente de novo."];
    case "crypto":
      return ["Navegador sem suporte", erro.message];
    default:
      return [
        "Não consegui conectar ao servidor",
        'O JSON Server não respondeu. Rode "npm start" no terminal e tente de novo.',
      ];
  }
}

$(() => {
  iniciarUi();
  if (usuarioAtual()) {
    window.location.replace(destino());
    return;
  }

  const $form = $("#formLogin");
  ligarValidacao($form, REGRAS);

  $("#btnDemo").on("click", () => {
    $("#loginEmail").val("chef@devcook.com");
    $("#loginSenha").val("Chef@123");
    $("#loginEmail, #loginSenha").trigger("blur");
  });

  $form.on("submit", async (e) => {
    e.preventDefault();
    $("#avisoLogin").empty();
    if (!validarTudo($form, REGRAS)) return;

    const $botao = $("#btnLogin");
    carregando($botao, true);
    try {
      await entrar($("#loginEmail").val(), $("#loginSenha").val(), $("#lembrar").prop("checked"));
      window.location.href = destino();
    } catch (erro) {
      const [titulo, texto] = mensagemDeErro(erro);
      alerta($("#avisoLogin"), "erro", titulo, texto);
      carregando($botao, false);
    }
  });

  // Recuperar senha (simulado: confere se o e-mail existe)
  $("#formEsqueci").on("submit", async (e) => {
    e.preventDefault();
    const $campo = $("#esqueciEmail");
    if (!validarTudo($("#formEsqueci"), { "#esqueciEmail": { regex: REGEX.email } })) return;
    try {
      const usuario = await db.usuarioPorEmail($campo.val().trim().toLowerCase());
      alerta(
        $("#avisoEsqueci"),
        usuario ? "ok" : "erro",
        usuario ? "Link enviado (simulação)" : "E-mail não cadastrado",
        usuario
          ? "Em um sistema real, você receberia um e-mail com o link de redefinição."
          : "Confira o endereço digitado.",
        false
      );
    } catch (erro) {
      alerta($("#avisoEsqueci"), "erro", "Servidor indisponível", "Rode npm start e tente de novo.", false);
    }
  });
});
