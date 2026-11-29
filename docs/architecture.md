# 🏛️ Arquitetura e Especificação Técnica (Architecture.md)

Este documento especifica a arquitetura técnica, versionamento de tecnologias, contratos de APIs e a modelagem de dados do projeto **DevCook**.

---

## 📌 Especificação de Versões (Tecnologias & Dependências)

Para garantir reprodutibilidade, as tecnologias seguem **exatamente** as versões abaixo (fixadas no `package.json`, sem `^`):

| Tecnologia / Lib            | Versão Exata                      | Função no Sistema                                                                            |
| :-------------------------- | :-------------------------------- | :------------------------------------------------------------------------------------------- |
| **HTML5**                   | W3C Standard                      | Estrutura semântica dos documentos                                                           |
| **CSS3 + Sass (Dart Sass)** | `1.77.6`                          | Estilos modulares: variáveis, mixins, funções e laços (`src/scss`)                           |
| **Bootstrap**               | `5.3.8`                           | Grid responsivo, modais, toasts, formulários e cards (código-fonte Sass via npm; JS via CDN) |
| **Bootstrap Icons**         | `1.11.3`                          | Ícones (CDN)                                                                                 |
| **jQuery**                  | `3.7.1`                           | Manipulação do DOM, eventos, animações e requisições AJAX (CDN)                              |
| **jQuery Mask Plugin**      | `1.14.16`                         | Máscaras de CEP, tempo (`00:00`) e calorias (CDN)                                            |
| **JSON Server**             | `0.17.4`                          | Backend fake / Mock REST local (`db.json`) + servidor estático de `public/`                  |
| **TheMealDB API**           | `v1` (chave pública de teste `1`) | Busca de receitas globais por ingrediente                                                    |
| **ViaCEP API**              | REST / JSON                       | Consulta e autopreenchimento de CEP                                                          |
| **ESLint / Prettier**       | `8.57.1` / `3.3.3`                | Qualidade e padronização do código                                                           |
| **Node.js**                 | `v20.x LTS`                       | Ambiente de execução (JSON Server, Sass, linters)                                            |
| **npm**                     | `v10.x`                           | Gerenciador de pacotes do projeto                                                            |

> **Correção em relação à versão anterior:** a Spoonacular saiu da tabela de versões ativas. O PRD pede a TheMealDB, que não exige chave secreta. A Spoonacular fica como evolução futura (nutrição).

---

## 🗂️ Estrutura de Pastas

```
dev-cookx/
├── docs/                  # prd, architecture, designsystem, checklist (+ guias da defesa)
├── assets/                # tudo que o navegador abre (raiz do servidor)
│   ├── *.html             # index, login, cadastro, criar-receita, minhas-receitas, favoritos, 404
│   ├── css/main.css       # GERADO pelo Sass (não editar à mão)
│   ├── img/               # favicon, placeholder SVG, ilustração WebP/JPG
│   ├── js/
│   │    ├── config.js, storage.js, validators.js, recipes.js
│   │    ├── api.js, auth.js, favorites.js, forms.js, ui.js
│   │    └── pages/         # um arquivo por página (home, login, cadastro, ...)
│   └── scss/              # fonte do Sass (abstracts, base, layout, components, pages)
├── db.json                # banco do JSON Server
└── package.json           # scripts e dependências
```

`public/` é servido pelo próprio JSON Server (`--static ./public`), então **site e API ficam na mesma origem** (`http://localhost:3000`).

---

## 🗄️ Modelo de Dados (Diagrama ER)

Dados locais persistidos via **JSON Server** (usuários, categorias, receitas) e **localStorage** (favoritos, preferências, sessão).

```mermaid
erDiagram
    USUARIO ||--o{ RECEITA : "cadastra"
    USUARIO ||--o{ FAVORITO : "marca"
    CATEGORIA ||--o{ RECEITA : "classifica"
    RECEITA ||--o{ FAVORITO : "é favoritada em"

    USUARIO {
        int id PK
        string nome
        string email
        string senha "hash SHA-256"
        string cep
        string logradouro
        string bairro
        string cidade
        string uf
    }

    CATEGORIA {
        int id PK
        string nome
        string icone
    }

    RECEITA {
        int id PK
        int usuario_id FK
        int categoria_id FK
        string titulo
        string descricao
        string ingredientes "um por linha"
        string modo_preparo "um passo por linha"
        string tempo_preparo "HH:MM"
        int calorias "kcal por porção"
        string url_imagem
        string tags_dieteticas "separadas por vírgula"
        string nivel_dificuldade
        string criado_em
    }

    FAVORITO {
        int id PK
        int usuario_id FK
        int receita_id FK
        string data_adicao
    }
```

> **Correção:** o ER original não tinha `ingredientes`, `calorias`, `descricao` nem `criado_em`, mas o PRD (US05 e US07) exige ingredientes e valor calórico. Os campos foram adicionados.
> **Decisão sobre FAVORITO:** no código, favoritos ficam no `localStorage` (chave `devcook:favoritos`), conforme a US06. A entidade permanece no diagrama como modelo lógico e existe vazia no `db.json` para uma futura migração ao JSON Server.

### 1. Entidade: USUARIO

- _id (Inteiro, PK)_, _nome_, _email_ (minúsculo, único), _senha_ (**hash SHA-256** de `email:senha`, nunca texto puro), _cep, logradouro, bairro, cidade, uf_ (preenchidos pelo ViaCEP).

### 2. Entidade: CATEGORIA

- _id_, _nome_ (Pratos Principais, Massas, Sobremesas, Saladas, Bebidas, Panificação, Sopas), _icone_ (classe do Bootstrap Icons).

### 3. Entidade: RECEITA

- Campos conforme o diagrama. `tempo_preparo` usa máscara `00:00`; `tags_dieteticas` guarda as opções marcadas (ex.: `"Vegano, Low-Carb"`); `nivel_dificuldade` vem de botões de rádio (Fácil, Médio, Difícil); `url_imagem` aceita URL `https://` ou imagem WebP embutida (upload reduzido no navegador).

### 4. Entidade: FAVORITO

- Guardada no navegador: lista de objetos-receita com `chave` (`local:3` ou `mealdb:52772`) e `favoritadoEm`.

---

## 🔌 Contrato das APIs

### JSON Server (`http://localhost:3000`) — via `$.ajax`

| Método   | Rota                             | Uso                             |
| :------- | :------------------------------- | :------------------------------ |
| `GET`    | `/receitas?_sort=id&_order=desc` | Catálogo da home                |
| `GET`    | `/receitas?usuario_id=1`         | Minhas Receitas                 |
| `POST`   | `/receitas`                      | Criar receita                   |
| `PATCH`  | `/receitas/:id`                  | Editar receita                  |
| `DELETE` | `/receitas/:id`                  | Excluir receita                 |
| `GET`    | `/categorias`                    | Selects e contadores            |
| `GET`    | `/usuarios?email=x`              | Login / checar e-mail duplicado |
| `POST`   | `/usuarios`                      | Cadastro                        |

### APIs públicas — via `fetch`

| API       | Endpoint                                   | Uso                                     |
| :-------- | :----------------------------------------- | :-------------------------------------- |
| ViaCEP    | `GET https://viacep.com.br/ws/{cep}/json/` | Evento `blur`/`input` do CEP            |
| TheMealDB | `GET .../filter.php?i={ingrediente}`       | Um pedido por ingrediente (em paralelo) |
| TheMealDB | `GET .../lookup.php?i={id}`                | Detalhes (ingredientes e preparo)       |

---

## 🔀 Fluxo de Integração de APIs

```
+-----------------------------------------------------------------------+
|                    FRONTEND (DevCook — public/)                       |
|        Bootstrap 5.3.8 + Sass + jQuery 3.7.1 (módulos ES6)            |
+--------------------+----------------------------------+---------------+
                     |                                  |
        ($.ajax)     |                                  |   (fetch + Promise.all)
                     v                                  v
+--------------------+--------+               +---------+---------------------+
|      JSON Server v0.17.4    |               |  TheMealDB v1  |  ViaCEP      |
|  usuarios / receitas /      |               |  receitas por  |  endereço    |
|  categorias  (db.json)      |               |  ingrediente   |  por CEP     |
+-----------------------------+               +-------------------------------+
```

### Estratégia de consumo das receitas

1. **Catálogo unificado:** receitas do JSON Server e da TheMealDB são convertidas para o **mesmo formato** (`recipes.js`) e misturadas na mesma lista.
2. **Busca por despensa:** uma requisição por ingrediente (`Promise.all`), contagem de acertos por prato e ordenação por compatibilidade.
3. **Endereço:** ViaCEP no evento `blur` do CEP, com cache do último CEP consultado.
4. **Falhas:** cada API tem mensagem amigável própria (servidor local fora do ar, TheMealDB indisponível, CEP não encontrado, ViaCEP indisponível).
5. **Módulo de nutrição (futuro):** `nutritionWidget.json` da Spoonacular, via back-end para proteger a chave.
