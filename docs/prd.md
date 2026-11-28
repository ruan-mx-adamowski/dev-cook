# 📋 Product Requirements Document (PRD) — DevCook

## 1. Descrição

O DevCook é uma aplicação web voltada para simplificar a rotina culinária de desenvolvedores, estudantes e entusiastas da cozinha. A proposta central é resolver o dilema comum de "não saber o que cozinhar com o que tem na geladeira", oferecendo uma busca inteligente baseada em ingredientes disponíveis, com receitas personalizadas.

## 2. Atores do Sistema

Pessoas com rotina corrida que buscam refeições práticas, usuários interessados em acompanhar a ingestão calórica/nutricional de suas refeições e entusiastas da culinária que desejam criar e organizar seu próprio livro de receitas digital.

## 3. História de usuário e escopo

### Módulo 1: Autenticação e Perfis

- **US01 - Criação de Conta:** Como um Visitante, quero preencher um formulário com meus dados (Nome, Email, Senha, CEP) para criar uma conta na plataforma.

  -_Critérios de Aceitação:_ Todos os campos são obrigatórios; a senha deve ter no mínimo 6 caracteres e 1 caractere especial (validação por REGEX); o CEP deve buscar e preencher automaticamente o endereço via API do ViaCEP.

- **US02 - Acesso ao Sistema (Login):** Como um Usuário, quero inserir meu Email e Senha para acessar meu painel personalizado.

  -_Critérios de Aceitação:_ O email deve estar cadastrado no sistema; em caso de credenciais incorretas, exibir mensagem clara de erro no lado cliente sem recarregar a página.

### Módulo 2: Busca e Catálogo de Receitas

- **US03 - Busca por Ingredientes:** Como um Visitante, quero digitar os ingredientes que tenho em casa na barra de pesquisa para encontrar receitas compatíveis.

  -_Critérios de Aceitação:_ A busca deve consumir a API pública do TheMealDB em tempo real; se nenhum resultado for encontrado ou ocorrer falha de conexão, uma mensagem visual amigável deve ser exibida.

- **US04 - Filtragem por Categoria e Restrições:** Como um Usuário, quero selecionar categorias (Massas, Sobremesas) e restrições (Vegano, Low-Carb) usando seletores e botões para refinar os resultados exibidos.

  -_Critérios de Aceitação:_ A filtragem deve atualizar os cards na tela sem recarregar a página, utilizando manipuladores de eventos e animações com jQuery.

### Módulo 3: Detalhes e Nutrição

- **US05 - Visualização de Detalhes da Receita:** Como um Visitante, quero clicar no card de um prato para abrir uma janela com a lista completa de ingredientes, modo de preparo e valor calórico.

  -_Critérios de Aceitação:_ As informações detalhadas devem ser exibidas dentro de um Modal responsivo do Bootstrap. _(Decisão: o valor calórico aparece nas receitas do DevCook; a TheMealDB não fornece calorias, então esse campo fica oculto nas receitas dela.)_

### Módulo 4: Gerenciamento e Persistência

- **US06 - Favoritar Receitas:** Como um Usuário, quero clicar no ícone de estrela de qualquer receita para adicioná-la ou removê-la da minha lista de favoritos.

  -_Critérios de Aceitação:_ A lista de favoritos deve ser persistida no localStorage do navegador para que o usuário não perca seus dados ao fechar a aba.

- **US07 - Cadastro de Receita Autoral:** Como um Usuário autenticado, quero preencher um formulário com título, tempo de preparo, ingredientes e foto para publicar minha própria receita.

  -_Critérios de Aceitação:_ O tempo de preparo e os campos numéricos devem possuir máscara de formatação via jQuery Mask Plugin; o envio do formulário deve realizar uma requisição assíncrona POST para o JSON Server.

- **US08 - Painel "Minhas Receitas":** Como um Usuário, quero visualizar uma tela com todas as receitas que cadastrei na plataforma.

  -_Critérios de Aceitação:_ As receitas devem ser recuperadas via requisição assíncrona GET ao JSON Server e renderizadas dinamicamente em uma grade de cards responsiva.

---

## 4. Status de implementação (dev-cook)

| História                       | Onde está implementada                                                    | Estado |
| :----------------------------- | :------------------------------------------------------------------------ | :----- |
| US01 Criação de conta          | `public/cadastro.html` + `public/js/pages/cadastro.js` + `auth.js`        | ✅     |
| US02 Login                     | `public/login.html` + `public/js/pages/login.js`                          | ✅     |
| US03 Busca por ingredientes    | `public/index.html` + `public/js/pages/home.js` + `api.js` (TheMealDB)    | ✅     |
| US04 Filtros com jQuery        | `home.js` (`passaFiltros`, `aplicar`, animações `fadeIn`)                 | ✅     |
| US05 Detalhes em modal         | `ui.js` (`abrirModalReceita`) + modal `#modal-receita`                    | ✅     |
| US06 Favoritos no localStorage | `favorites.js` + `public/favoritos.html`                                  | ✅     |
| US07 Criar receita             | `public/criar-receita.html` + `criar-receita.js` (jQuery Mask + POST)     | ✅     |
| US08 Minhas Receitas           | `public/minhas-receitas.html` + `minhas-receitas.js` (GET, PATCH, DELETE) | ✅     |

## 5. Decisões e esclarecimentos

- **API de receitas:** o PRD pede a **TheMealDB** (gratuita, sem chave). A Spoonacular citada no README antigo exige chave secreta, que ficaria exposta no front-end; ela permanece como evolução futura (módulo de nutrição).
- **Busca com vários ingredientes:** a TheMealDB gratuita filtra um ingrediente por vez. O DevCook faz uma requisição por ingrediente (em paralelo), junta os resultados e ordena pelos pratos que usam mais itens da despensa.
- **Ingredientes em português:** um pequeno dicionário PT→EN (`api.js`) traduz os itens mais comuns antes de consultar a API.
- **Senha:** guardada como hash SHA-256 no `db.json`. Em produção, isso é responsabilidade de um back-end.
- **Proteção de páginas:** _Criar Receita_ e _Minhas Receitas_ exigem login; sem sessão, o usuário é levado ao login e volta depois.
