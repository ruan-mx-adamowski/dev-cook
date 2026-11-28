## 📊 Checklist de Indicadores de Desempenho (IDs)

> **Nota:** Marque com `[x]` apenas os itens que foram efetivamente implementados na aplicação e que você domina para explicação na defesa técnica.
> Cada item abaixo traz a **evidência**: o arquivo e o trecho onde ele foi aplicado.

### RA1 - Utilizar Frameworks CSS para estilização de elementos HTML e criação de layouts responsivos

<<<<<<< HEAD
- [x] **ID01:** Prototipa interfaces adaptáveis para no mínimo os tamanhos de tela mobile e desktop, usando ferramentas de IA (Stitch) e/ou design (Figma).
  - _Evidência:_ link do protótipo no Stitch e imagens mobile (390px) e desktop no `README.md`; o código final respeita esses dois tamanhos.
- [x] **ID02:** Implementa layout responsivo com Framework CSS (Bootstrap) usando Flexbox ou Grid do próprio framework.
  - _Evidência:_ `index.html` (`row g-4` + `col-12 col-lg-3` / `col-lg-9`), `cadastro.html` (`row g-3`, `col-md-6`), utilitários `d-flex`, `gap-*`, `d-grid`.
- [x] **ID03:** Implementa layout responsivo com CSS puro, usando Flexbox ou Grid Layout.
  - _Evidência:_ `src/scss/components/_cards.scss` (`.dc-grid`: CSS Grid `auto-fill` + `minmax`), `layout/_header.scss` (Flexbox), `layout/_auth.scss` (Grid de duas colunas).
- [x] **ID04:** Utiliza componentes prontos de um Framework CSS (ex.: card, button) e componentes JavaScript do framework (ex.: modal, carousel).
  - _Evidência:_ CSS: `.btn`, `.card`/`.card-body`, `.form-control`, `.form-select`, `.form-check`, `.form-range`, `.alert`. JS: **Modal** (detalhes, editar, excluir, termos), **Collapse** (menu mobile), **Dropdown** (conta), **Toast** (`ui.js`), **Alert** dispensável.
- [x] **ID05:** Cria layout fluido usando unidades relativas (`vw`, `vh`, `%`, `em`, `rem`) no lugar de unidades fixas (`px`).
  - _Evidência:_ função Sass `to-rem()` e `space()` (`abstracts/_functions.scss`) usadas em todo o CSS; `fr`, `%`, `vw`, `dvh`, `clamp()`; `px` apenas em bordas de 1px.
- [x] **ID06:** Aplica um Design System consistente (cores, tipografia, padrões de componentes) em toda a aplicação.
  - _Evidência:_ `docs/designsystem.md` → `abstracts/_variables.scss` (tokens). Mesmo cabeçalho, rodapé, botões, campos e cards em todas as páginas.
- [x] **ID07:** Utiliza Sass (SCSS) com ou sem framework, aplicando variáveis, mixins e funções para modularizar o código.
  - _Evidência:_ `src/scss/main.scss` (ordem de importação), variáveis e mapa (`$brand-colors`), funções (`to-rem`, `space`, `brand`), mixins (`respond-to`, `chip`, `card-surface`, `focus-ring`, `fluid-type`, `clamp-lines`), laço `@each` (`components/_utilities.scss`), aninhamento, 18 parciais e Bootstrap customizado por variáveis.
- [x] **ID08:** Aplica tipografia responsiva (media queries mobile first) ou tipografia fluida (`clamp()` + unidades relativas).
  - _Evidência:_ `base/_typography.scss` (`@include fluid-type(...)` nos títulos; `body` com `@include respond-to(md)`).
- [x] **ID09:** Aplica técnicas de responsividade de imagens usando CSS (`object-fit`, containers com unidades relativas).
  - _Evidência:_ `.dc-recipe__media` (`aspect-ratio` + `img { object-fit: cover }`), `.dc-modal img`, `.auth-aside img`, `.dc-preview img`.
- [x] **ID10:** Otimiza imagens usando formatos modernos (WebP) e carregamento adaptativo (`srcset`, `picture`).
  - _Evidência:_ `login.html` e `cadastro.html` (`<picture>` com WebP 480w/960w + JPG de reserva); cards (`ui.js` → `imagemHtml()` monta `<picture>` WebP + JPEG com `srcset` 400/700/1000w e `loading="lazy"`); upload convertido para WebP no navegador (`criar-receita.js` → `arquivoParaWebp`).

### RA2 - Realizar tratamento de formulários e aplicar validações customizadas no lado cliente

- [x] **ID11:** Implementa validação HTML nativa (campos obrigatórios, tipos, limites de caracteres) com mensagens de erro/sucesso no lado cliente.
  - _Evidência:_ atributos `required`, `type="email|url"`, `minlength`, `maxlength`, `pattern` em todos os formulários; `forms.js` (`validar`) usa `checkValidity()` e mostra `.dc-msg` com erro (vermelho) ou sucesso (verde).
- [x] **ID12:** Aplica expressões regulares (REGEX) para validações customizadas (e-mail, tempo de preparo, CEP).
  - _Evidência:_ `validators.js` (`REGEX.email`, `nome`, `senha`, `cep`, `tempo`, `calorias`, `imagem`), usadas em login, cadastro, criar e editar receita.
- [x] **ID13:** Utiliza elementos de seleção em formulários (`checkbox`, `radio`, `select`) para coletar dados.
  - _Evidência:_ `checkbox` (categorias, nutrição, tags dietéticas, termos, lembrar), `radio` (complexidade, dificuldade, visão grade/lista), `select` (categoria, ordenar).
- [x] **ID14:** Implementa leitura e escrita no Web Storage (`localStorage`/`sessionStorage`) para persistir dados localmente no cliente (favoritos/preferências).
  - _Evidência:_ `favorites.js` (favoritos), `home.js` (despensa, filtros, ordem e visão em `devcook:preferencias`), `auth.js` (sessão: `localStorage` se "lembrar", senão `sessionStorage`).
=======
* [x] **ID01:** Prototipa interfaces adaptáveis para no mínimo os tamanhos de tela mobile e desktop, usando ferramentas de IA (Stitch) e/ou design (Figma).
* [x] **ID02:** Implementa layout responsivo com Framework CSS (Bootstrap) usando Flexbox ou Grid do próprio framework.
* [x] **ID03:** Implementa layout responsivo com CSS puro, usando Flexbox ou Grid Layout.
* [x] **ID04:** Utiliza componentes prontos de um Framework CSS (ex.: card, button) e componentes JavaScript do framework (ex.: modal, carousel).
* [x] **ID05:** Cria layout fluido usando unidades relativas (`vw`, `vh`, `%`, `em`, `rem`) no lugar de unidades fixas (`px`).
* [x] **ID06:** Aplica um Design System consistente (cores, tipografia, padrões de componentes) em toda a aplicação.
* [ ] **ID07:** Utiliza Sass (SCSS) com ou sem framework, aplicando variáveis, mixins e funções para modularizar o código.
* [x] **ID08:** Aplica tipografia responsiva (media queries mobile first) ou tipografia fluida (`clamp()` + unidades relativas).
* [x] **ID09:** Aplica técnicas de responsividade de imagens usando CSS (`object-fit`, containers com unidades relativas).
* [ ] **ID10:** Otimiza imagens usando formatos modernos (WebP) e carregamento adaptativo (`srcset`, `picture`).

### RA2 - Realizar tratamento de formulários e aplicar validações customizadas no lado cliente

* [x] **ID11:** Implementa validação HTML nativa (campos obrigatórios, tipos, limites de caracteres) com mensagens de erro/sucesso no lado cliente.
* [ ] **ID12:** Aplica expressões regulares (REGEX) para validações customizadas (e-mail, tempo de preparo, CEP).
* [x] **ID13:** Utiliza elementos de seleção em formulários (`checkbox`, `radio`, `select`) para coleta de dados.
* [ ] **ID14:** Implementa leitura e escrita no Web Storage (`localStorage`/`sessionStorage`) para persistir dados localmente no cliente (favoritos/preferências).
>>>>>>> 51d41d915c8dee0547e7db4320c758c0e2008989

### RA3 - Aplicar ferramentas para otimização do processo de desenvolvimento web

- [x] **ID15:** Configura ambiente com Node.js e NPM para gerenciamento de pacotes e dependências.
  - _Evidência:_ `package.json` (versões exatas, `engines`, scripts `start`, `dev`, `sass:build`, `lint`, `format`, `deploy`).
- [x] **ID16:** Utiliza boas práticas de versionamento no Git / GitHub (branch `main`, uso de `.gitignore`).
  - _Evidência:_ `.gitignore` (node_modules, .env, logs, editores) e commits pequenos descritivos na branch `main`.
- [x] **ID17:** Mantém um `README.md` padronizado, conforme template da disciplina, com checklist preenchido.
  - _Evidência:_ `README.md` (tecnologias, como rodar, estrutura, telas, checklist resumido, link para este arquivo).
- [x] **ID18:** Organiza arquivos do projeto de forma modular, seguindo padrão de exemplo fornecido (`/docs`, `/public`, `/src`).
  - _Evidência:_ pastas `docs/`, `public/` (o que o navegador abre) e `src/` (o que precisa ser compilado: Sass). JavaScript dividido em módulos por responsabilidade.
- [x] **ID19:** Configura linters e formatadores (ESLint, Prettier) para manter qualidade e padronização do código.
  - _Evidência:_ `.eslintrc.json`, `.prettierrc.json`, `.editorconfig`; comandos `npm run lint` e `npm run format`.

### RA4 - Aplicar bibliotecas de funções e componentes em JavaScript para aprimorar a interatividade

- [x] **ID20:** Utiliza jQuery para manipulação do DOM e interatividade (eventos, animações, filtros dinâmicos).
  - _Evidência:_ `home.js` (filtros sem recarregar, `fadeIn`/`fadeOut`/`delay`, chips da despensa), `minhas-receitas.js` (`fadeOut` ao excluir), `forms.js`, `ui.js` (delegação de eventos com `.on()`).
- [x] **ID21:** Integra e configura um plugin jQuery relevante (ex.: jQuery Mask Plugin) para aplicar máscaras nos campos de entrada.
  - _Evidência:_ script do plugin em `cadastro.html`, `criar-receita.html`, `minhas-receitas.html`; `$("#cadCep").mask("00000-000")`, `$("#recTempo").mask("00:00")`, `$("#recCalorias").mask("0000")`.

### RA5 - Efetuar requisições assíncronas para uma API fake e APIs públicas

- [x] **ID22:** Realiza requisições assíncronas para uma API fake (JSON Server) para persistir dados de um formulário (`POST`).
  - _Evidência:_ `api.js` → `db.criarUsuario` (cadastro) e `db.criarReceita` (criar receita), via `$.ajax`.
- [x] **ID23:** Realiza requisições assíncronas para uma API fake para exibir e remover dados na página (`GET`, `DELETE`).
  - _Evidência:_ `db.receitas` (`GET`) na home e em Minhas Receitas; `db.removerReceita` (`DELETE`) com confirmação em modal; `db.atualizarReceita` (`PATCH`) na edição.
- [x] **ID24:** Realiza requisições assíncronas para APIs públicas reais (ViaCEP, TheMealDB, Open Food Facts), exibindo os dados e tratando erros com `fetch` ou `$.ajax`.
  - _Evidência:_ `api.js` → `buscarCep` (ViaCEP) e `buscarPorIngredientes` (TheMealDB), via `fetch` com tempo limite (`AbortController`) e mensagens de erro amigáveis na tela.
