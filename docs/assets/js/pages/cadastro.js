/**
 * pages/cadastro.js — US01: criar conta.
 *  - todos os campos obrigatórios; senha com REGEX (6+ caracteres e 1 especial)
 *  - máscara de CEP (jQuery Mask Plugin) e preenchimento automático via ViaCEP (evento blur)
 *  - POST no JSON Server
 */
import { registrar, usuarioAtual } from "../auth.js";
import { buscarCep } from "../api.js";
import { REGEX } from "../validators.js";
import { ligarValidacao, validar, validarTudo, marcar, trocarMensagem, carregando } from "../forms.js";
import { alerta, iniciarUi, toast } from "../ui.js";

const REGRAS = {
  "#cadNome": { regex: REGEX.nome },
  "#cadEmail": { regex: REGEX.email },
  "#cadSenha": { regex: REGEX.senha },
  "#cadSenha2": { custom: (v) => v === $("#cadSenha").val() },
  "#cadCep": { regex: REGEX.cep },
  "#cadTermos": {},
};

const $status = () => $("#statusCep");
let ultimoCep = "";
let enderecoOk = false;

function statusCep(classe, texto) {
  $status().removeClass("is-loading is-ok is-error").addClass(classe).text(texto);
}

function limparEndereco() {
  $("#cadRua, #cadBairro, #cadCidade, #cadUf").val("");
  enderecoOk = false;
}

/** Os "chips" de requisitos ficam verdes enquanto a pessoa digita a senha. */
function atualizarRequisitos() {
  const senha = $("#cadSenha").val();
  const igual = senha !== "" && senha === $("#cadSenha2").val();
  const tabela = {
    "#reqTamanho": senha.length >= 6,
    "#reqEspecial": /[^A-Za-z0-9\s]/.test(senha),
    "#reqConfere": igual,
  };
  Object.entries(tabela).forEach(([seletor, ok]) => {
    $(seletor)
      .toggleClass("is-ok", ok)
      .find("i")
      .attr("class", `bi ${ok ? "bi-check-circle-fill" : "bi-circle"}`);
  });
}

async function consultarCep() {
  const $cep = $("#cadCep");
  const valor = $cep.val().trim();
  if (!REGEX.cep.test(valor)) {
    limparEndereco();
    statusCep("", "ViaCEP aguardando CEP");
    return validar($cep, { regex: REGEX.cep });
  }
  if (valor === ultimoCep && enderecoOk) return true;

  statusCep("is-loading", "ViaCEP consultando…");
  try {
    const dados = await buscarCep(valor);
    ultimoCep = valor;
    $("#cadRua").val(dados.logradouro || "(sem logradouro)");
    $("#cadBairro").val(dados.bairro || "(sem bairro)");
    $("#cadCidade").val(dados.localidade);
    $("#cadUf").val(dados.uf);
    enderecoOk = true;
    statusCep("is-ok", "ViaCEP: endereço encontrado");
    marcar($cep, true);
    return true;
  } catch (erro) {
    limparEndereco();
    ultimoCep = "";
    if (erro.tipo === "nao-encontrado") {
      statusCep("is-error", "ViaCEP: CEP não encontrado");
      trocarMensagem($cep, "CEP não encontrado. Confira os números.");
    } else {
      statusCep("is-error", "ViaCEP indisponível");
      trocarMensagem($cep, "Não consegui consultar o ViaCEP. Verifique sua conexão e tente de novo.");
    }
    marcar($cep, false);
    return false;
  }
}

$(() => {
  iniciarUi();
  if (usuarioAtual()) {
    window.location.replace("index.html");
    return;
  }

  const $form = $("#formCadastro");

  // Máscara do CEP (plugin jQuery Mask). Se o CDN falhar, o pattern do HTML continua validando.
  if ($.fn.mask) $("#cadCep").mask("00000-000");

  ligarValidacao($form, REGRAS);
  $("#cadSenha, #cadSenha2").on("input", () => {
    atualizarRequisitos();
    if ($("#cadSenha2").val() !== "") validar($("#cadSenha2"), REGRAS["#cadSenha2"]);
  });

  // ViaCEP: ao sair do campo (blur) ou assim que o CEP fica completo
  $("#cadCep").on("blur", consultarCep);
  $("#cadCep").on("input", function aoDigitar() {
    if (REGEX.cep.test(this.value.trim())) consultarCep();
    else if (enderecoOk) limparEndereco();
  });

  $form.on("submit", async (e) => {
    e.preventDefault();
    $("#avisoCadastro").empty();

    const camposOk = validarTudo($form, REGRAS);
    const cepOk = camposOk ? await consultarCep() : false;
    if (!camposOk || !cepOk) return;

    const $botao = $("#btnCadastro");
    carregando($botao, true);
    try {
      await registrar({
        nome: $("#cadNome").val(),
        email: $("#cadEmail").val(),
        senha: $("#cadSenha").val(),
        cep: $("#cadCep").val(),
        logradouro: $("#cadRua").val(),
        bairro: $("#cadBairro").val(),
        cidade: $("#cadCidade").val(),
        uf: $("#cadUf").val(),
      });
      toast("Conta criada! Bem-vindo ao DevCook");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 700);
    } catch (erro) {
      carregando($botao, false);
      if (erro.tipo === "email-duplicado") {
        trocarMensagem($("#cadEmail"), "Esse e-mail já está cadastrado. Tente entrar.");
        marcar($("#cadEmail"), false);
        $("#cadEmail").trigger("focus");
      } else if (erro.tipo === "crypto") {
        alerta($("#avisoCadastro"), "erro", "Navegador sem suporte", erro.message);
      } else {
        alerta(
          $("#avisoCadastro"),
          "erro",
          "Não consegui salvar sua conta",
          'O JSON Server não respondeu. Rode "npm start" no terminal e tente de novo.'
        );
      }
    }
  });
});
