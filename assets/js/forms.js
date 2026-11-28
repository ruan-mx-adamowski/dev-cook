/**
 * forms.js — validação no cliente com mensagens de erro/sucesso (ID11, ID12).
 *
 * Camadas de validação:
 *   1) HTML nativo   : required, type=email/url, minlength, maxlength, pattern  -> checkValidity()
 *   2) REGEX própria : regra extra por campo (ex.: tempo HH:MM, CEP)
 *   3) Regra custom  : função (ex.: "senha e confirmação precisam ser iguais")
 * O resultado aparece no .dc-field: classe .is-invalid (mensagem vermelha) ou .is-valid.
 */

export function marcar($campo, valido, mostrarSucesso = true) {
  const $field = $campo.closest(".dc-field");
  const preenchido = $campo.is(":checkbox") ? $campo.prop("checked") : String($campo.val()).trim() !== "";
  $field.toggleClass("is-invalid", !valido);
  $field.toggleClass("is-valid", valido && preenchido && mostrarSucesso);
  $campo.attr("aria-invalid", valido ? "false" : "true");
}

export function trocarMensagem($campo, texto) {
  $campo.closest(".dc-field").find(".dc-msg").not(".dc-msg--ok").first().text(texto);
}

/**
 * Valida um campo.
 * regra: { regex?: RegExp, custom?: (valor) => boolean }
 */
export function validar($campo, regra = {}) {
  const el = $campo[0];
  const valor = $campo.is(":checkbox") ? $campo.prop("checked") : String($campo.val()).trim();
  let valido = el.checkValidity();
  if (valido && regra.regex && valor !== "") valido = regra.regex.test(valor);
  if (valido && regra.custom) valido = regra.custom(valor);
  marcar($campo, valido);
  return valido;
}

/**
 * Liga a validação em vários campos de um formulário.
 * regras: { "#id": { regex, custom } }
 * Valida ao sair do campo (blur) e, depois de "tocado", a cada tecla (input).
 */
export function ligarValidacao($form, regras) {
  Object.entries(regras).forEach(([seletor, regra]) => {
    const $campo = $form.find(seletor);
    $campo.on("blur change", () => validar($campo, regra));
    $campo.on("input", () => {
      if ($campo.closest(".dc-field").is(".is-invalid, .is-valid")) validar($campo, regra);
    });
  });
}

/** Valida tudo, foca no primeiro erro e devolve true se o formulário inteiro está ok. */
export function validarTudo($form, regras) {
  let primeiroErro = null;
  Object.entries(regras).forEach(([seletor, regra]) => {
    const $campo = $form.find(seletor);
    if (!validar($campo, regra) && !primeiroErro) primeiroErro = $campo;
  });
  if (primeiroErro) primeiroErro.trigger("focus");
  return !primeiroErro;
}

export function limparEstados($form) {
  $form.find(".dc-field").removeClass("is-invalid is-valid");
  $form.find("[aria-invalid]").removeAttr("aria-invalid");
}

/** Mostra/esconde carregando no botão de envio. */
export function carregando($botao, ativo, textoOriginal) {
  if (ativo) {
    $botao.data("texto", $botao.html());
    $botao
      .prop("disabled", true)
      .html('<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Aguarde…');
  } else {
    $botao.prop("disabled", false).html(textoOriginal || $botao.data("texto"));
  }
}
