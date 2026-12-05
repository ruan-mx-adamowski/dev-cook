/**
 * pages/criar-receita.js — US07: cadastrar receita autoral.
 *  - exige login
 *  - máscaras jQuery Mask (tempo 00:00 e calorias)
 *  - validação nativa + REGEX
 *  - foto por URL OU upload (reduzida e convertida para WebP no navegador)
 *  - POST assíncrono no JSON Server
 */
import { exigirLogin } from "../auth.js";
import { db } from "../api.js";
import { REGEX } from "../validators.js";
import { ligarValidacao, validar, validarTudo, limparEstados, carregando } from "../forms.js";
import { alerta, iniciarUi, toast } from "../ui.js";

let imagemUpload = ""; // data URL (WebP) escolhida pelo arquivo

const REGRAS = {
  "#recTitulo": {},
  "#recDescricao": {},
  "#recCategoria": {},
  "#recTempo": { regex: REGEX.tempo },
  "#recCalorias": { regex: REGEX.calorias },
  "#recIngredientes": {},
  "#recPreparo": {},
  "#recImagem": { custom: () => Boolean($("#recImagem").val().trim() || imagemUpload) },
};

/** Reduz a foto para no máximo 800px e converte para WebP (ID10). */
function arquivoParaWebp(arquivo, larguraMax = 800) {
  return new Promise((resolve, reject) => {
    const leitor = new FileReader();
    leitor.onerror = reject;
    leitor.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const escala = Math.min(1, larguraMax / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * escala);
        canvas.height = Math.round(img.height * escala);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/webp", 0.8));
      };
      img.src = leitor.result;
    };
    leitor.readAsDataURL(arquivo);
  });
}

function pintarPreview(src) {
  $("#recPreviewImg").attr("src", src);
  $("#recPreview").prop("hidden", !src);
}

$(() => {
  iniciarUi();
  const usuario = exigirLogin();
  if (!usuario) return;

  const $form = $("#formReceita");

  // Máscaras: "00:00" aceita só dígitos e põe os dois-pontos; a REGEX garante minutos de 00 a 59
  if ($.fn.mask) {
    $("#recTempo").mask("00:00", { placeholder: "00:00" });
    $("#recCalorias").mask("0000");
  }

  // Categorias vêm do JSON Server (GET)
  db.categorias()
    .then((lista) => {
      $("#recCategoria").append(
        lista.map((c) => `<option value="${c.id}">${$("<div>").text(c.nome).html()}</option>`).join("")
      );
    })
    .catch(() =>
      alerta(
        $("#avisoCriar"),
        "erro",
        "Não consegui carregar as categorias",
        'Rode "npm start" no terminal e atualize a página.'
      )
    );

  ligarValidacao($form, REGRAS);

  $("#recImagem").on("input", () => {
    const url = $("#recImagem").val().trim();
    if (url && REGEX.imagem.test(url)) pintarPreview(url);
    else if (!imagemUpload) pintarPreview("");
  });

  $("#recArquivo").on("change", async function aoEscolher() {
    const arquivo = this.files[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith("image/")) {
      toast("Escolha um arquivo de imagem", "erro");
      this.value = "";
      return;
    }
    try {
      imagemUpload = await arquivoParaWebp(arquivo);
      pintarPreview(imagemUpload);
      validar($("#recImagem"), REGRAS["#recImagem"]);
    } catch (erro) {
      toast("Não consegui ler essa imagem", "erro");
    }
  });

  $form.on("reset", () => {
    imagemUpload = "";
    pintarPreview("");
    limparEstados($form);
    $("#avisoCriar").empty();
  });

  $form.on("submit", async (e) => {
    e.preventDefault();
    $("#avisoCriar").empty();
    if (!validarTudo($form, REGRAS)) return;

    const urlInformada = $("#recImagem").val().trim();
    if (urlInformada && !REGEX.imagem.test(urlInformada)) {
      validar($("#recImagem"), { regex: REGEX.imagem });
      return;
    }

    // Campos seguem o modelo de dados do docs/architecture.md
    const receita = {
      usuario_id: usuario.id,
      categoria_id: Number($("#recCategoria").val()),
      titulo: $("#recTitulo").val().trim(),
      descricao: $("#recDescricao").val().trim(),
      ingredientes: $("#recIngredientes").val().trim(),
      modo_preparo: $("#recPreparo").val().trim(),
      tempo_preparo: $("#recTempo").val().trim(),
      calorias: Number($("#recCalorias").val()),
      url_imagem: imagemUpload || urlInformada,
      tags_dieteticas: $form
        .find("input[name='tags_dieteticas']:checked")
        .map((i, el) => el.value)
        .get()
        .join(", "),
      nivel_dificuldade: $form.find("input[name='nivel_dificuldade']:checked").val(),
      criado_em: new Date().toISOString(),
    };

    const $botao = $("#btnPublicar");
    carregando($botao, true);
    try {
      await db.criarReceita(receita); // POST
      toast("Receita publicada com sucesso!");
      setTimeout(() => {
        window.location.href = "minhas-receitas.html";
      }, 700);
    } catch (erro) {
      carregando($botao, false);
      alerta(
        $("#avisoCriar"),
        "erro",
        "Não consegui publicar a receita",
        'O JSON Server não respondeu. Rode "npm start" no terminal e tente de novo.'
      );
    }
  });
});
