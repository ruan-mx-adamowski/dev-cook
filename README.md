# 🍳 DevCook — Catálogo Inteligente de Receitas

O **DevCook** é uma aplicação web responsiva para encontrar receitas com base nos ingredientes disponíveis na despensa do usuário, com filtros por restrições alimentares e categorias. Além do catálogo global (TheMealDB), o sistema permite cadastrar **receitas autorais**, favoritar pratos e gerenciar o próprio livro de receitas.

**Autor:** Ruan Matheus Adamowski Linhares

---

## 🚀 Tecnologias, Frameworks e APIs

- **HTML5 & CSS3** — estrutura semântica e estilos customizados.
- **Sass (Dart Sass 1.77.6)** — variáveis, mapas, mixins, funções e laços (`src/scss`).
- **Bootstrap 5.3.8** — grid responsivo e componentes (modal, collapse, dropdown, toast, card).
- **JavaScript (ES6+) & jQuery 3.7.1** — DOM, eventos, animações e requisições (`$.ajax` e `fetch`).
- **jQuery Mask Plugin 1.14.16** — máscaras de CEP, tempo e calorias.
- **JSON Server 0.17.4** — API REST local (`db.json`) e servidor do site.
- **TheMealDB** e **ViaCEP** — APIs públicas (receitas por ingrediente e endereço por CEP).
- **ESLint + Prettier** — qualidade e padronização do código.

---

## ▶️ Como rodar

Requisitos: **Node.js 20+** e **npm 10+**.

```bash
npm install          # instala as dependências
npm run sass:build   # gera public/css/main.css a partir do Sass
npm start            # sobe site + API em http://localhost:3000
```

Durante o desenvolvimento, use `npm run dev` (recompila o Sass ao salvar e mantém o servidor ligado).

**Conta de demonstração:** `chef@devcook.com` / `Chef@123`

| Comando                             | O que faz                                                                        |
| :---------------------------------- | :------------------------------------------------------------------------------- |
| `npm start`                         | JSON Server servindo `public/` e a API (`/receitas`, `/usuarios`, `/categorias`) |
| `npm run sass:build` / `sass:watch` | Compila `src/scss/main.scss` para `public/css/main.css`                          |
| `npm run dev`                       | Sass em modo _watch_ + servidor, juntos                                          |
| `npm run lint` / `lint:fix`         | ESLint nos arquivos de `public/js`                                               |
| `npm run format` / `format:check`   | Prettier (formata / só verifica)                                                 |
| `npm run deploy`                    | Publica `public/` na branch `gh-pages`                                           |

> No GitHub Pages só o front-end é publicado: o JSON Server (login, cadastro e receitas autorais) só funciona localmente.

---

## 🗂️ Estrutura

```
docs/      documentação (PRD, arquitetura, design system, checklist, guias da defesa)
public/    site (HTML, css/main.css gerado, img, js em módulos)
src/scss/  fonte do Sass (abstracts, base, layout, components, pages)
db.json    banco do JSON Server
```

---

## 📚 Documentação Técnica

- [Product Requirements Document (PRD)](./docs/prd.md) — requisitos e histórias de usuário.
- [Arquitetura](./docs/architecture.md) — versões, ER (Mermaid), rotas e fluxo de APIs.
- [Design System](./docs/designsystem.md) — tokens, componentes e implementação em Sass.
- [Checklist de Indicadores de Desempenho](./docs/checklist.md) — o que foi feito e onde.
- [Erros encontrados e como corrigir](./docs/erros-e-correcoes.md) · [Aula sobre as mudanças](./docs/aula-mudancas.md) · [Roteiro da defesa](./docs/apresentacao-defesa.md)

---

## ✅ Checklist (resumo)

| RA                                    | IDs       | Estado |
| :------------------------------------ | :-------- | :----- |
| RA1 — Frameworks CSS e responsividade | ID01–ID10 | ✅     |
| RA2 — Formulários e validações        | ID11–ID14 | ✅     |
| RA3 — Ferramentas de desenvolvimento  | ID15–ID19 | ✅     |
| RA4 — jQuery e plugins                | ID20–ID21 | ✅     |
| RA5 — Requisições assíncronas         | ID22–ID24 | ✅     |

Detalhes e evidências por item em [`docs/checklist.md`](./docs/checklist.md).

---

## 🎨 Protótipo e Design

- **Protótipo Interativo:** [Projeto no Stitch](https://stitch.withgoogle.com/projects/13453382550039179519)

## 📷 Telas da Aplicação

### 🎨 Paleta de Cores

<img width="333" height="185" alt="Cores" src="https://github.com/user-attachments/assets/38c38106-c8fc-44db-b272-75ee2898a71e" />

### 📱 Mobile

<img width="390" height="830" alt="Cadastro" src="https://github.com/user-attachments/assets/e2cb268d-8fe7-4aaa-87d1-6e64dbd30bb4" />
<img width="390" height="648" alt="Login" src="https://github.com/user-attachments/assets/8fc3b0c4-0286-498c-ba76-6fa09d9c860d" />
<img width="390" height="1445" alt="Explorar" src="https://github.com/user-attachments/assets/4843b266-f726-4f99-b6b6-244d8badf577" />

### 💻 Desktop

<img width="1038" height="1600" alt="Desktop 1" src="https://github.com/user-attachments/assets/906a5c7c-4386-470e-bdc8-25976ce298d2" />
<img width="1600" height="1280" alt="Desktop 2" src="https://github.com/user-attachments/assets/60522f48-ff88-473f-8e7f-8f5417f2a91b" />
<img width="1600" height="1425" alt="Desktop 3" src="https://github.com/user-attachments/assets/9337d9ba-8482-4b0c-b1b6-67608223666d" />
