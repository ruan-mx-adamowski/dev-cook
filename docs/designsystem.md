# 🎨 DevCook — Design System

> **Versão:** Beta  
> **Status:** Em Produção  
> **Projeto:** DevCook

---

## 📄 Visão Geral & Princípios

- Neste projeto, utilizamos um framework UI e aplicamos customizações para refletir a identidade visual do DevCook, combinando uma estética gastronômica, acolhedora e moderna com a eficiência e objetividade do universo de desenvolvimento de software.

### 1. Framework Base

- **Framework escolhido:** Bootstrap 5.3.8 (customizado com Sass)
- **Motivação:** Oferece uma estrutura de grid responsiva e componentes prontos (como Modais para exibição de receitas, Cards para o catálogo e Formulários para cadastro), facilitando a implementação ágil e garantindo compatibilidade no desenvolvimento com jQuery e requisições assíncronas.

### 2. Paleta de Cores (Customização)

**-A identidade visual do DevCook utiliza uma base limpa e neutra, combinada com tons quentes vibrantes que despertam o apetite e tons frios de código que organizam a interface.**

- Cor Primária (Chef Orange): #FF6B35
- _Uso: Botões principais de ação (como "Cadastrar Receita"), destaques de foco, estados ativos e elementos primários. Transmite energia, culinária e apetite._
- Cor Primária Escura: #E85D04
- _Uso: Estados de hover e interação nos elementos primários._
- Cor Secundária (Dev Slate): #1E293B
- _Uso: Barra de navegação, cabeçalhos, botões secundários, filtros selecionados e elementos que remetem à estrutura de código/desenvolvimento._
- Cor de Destaque (Amber Gold): #FFB703
- _Uso: Ícones de favoritar (estrelas), destaques de avaliações e alertas visuais de atenção._
- Cor de Fundo (Background): #F8FAFC
- _Uso: Fundo principal das telas da aplicação._
- Cor de Superfície: #FFFFFF
- _Uso: Cards de receita, formulários de cadastro, modais e container do painel do usuário._
- Cor de Superfície Elevada: #F1F5F9
- _Uso: Barra de pesquisa de ingredientes, fundo de tags/badges e áreas secundárias dentro dos cards._
- Cor de Texto Principal: #0F172A
- _Uso: Títulos, nomes de receitas e textos de maior relevância visual._
- Cor de Texto Secundário: #64748B
- _Uso: Ingredientes, instruções de preparo, textos auxiliares e labels de formulários._
- Cor de Erro: #EF4444
- _Uso: Mensagens de validação de formulário (como senha fora do padrão ou erro no CEP) e alertas de falha de conexão com a API._

### 3. Tipografia

**-A tipografia do DevCook equilibra uma fonte moderna e amigável para a interface geral com uma fonte monoespaçada voltada à exibição rápida de parâmetros técnicos e nutricionais.**

- Títulos e Destaques: Plus Jakarta Sans, sans-serif (Peso: 700 a 800).
- Textos Corridos e Formulários: Inter, sans-serif (Peso: 400 a 500).
- Dados e Informações Numéricas: JetBrains Mono, monospace (Peso: 600).
- Uso: Tempo de preparo, contagem de calorias (kcal), CEP e valores numéricos dos formulários.
- Destaques: Categorias e badges utilizam texto em formato pílula com peso SemiBold para facilitar a leitura rápida (scan-first).

### 4. Diretrizes de Uso de Componentes

**-Os componentes foram desenhados para otimizar a experiência de quem precisa decidir rapidamente o que cozinhar com os ingredientes que tem em casa.**

- **Botões:** Ações principais utilizam Chef Orange (#FF6B35) com texto claro. Ações secundárias ou de limpeza de filtro utilizam contorno (outline) em Dev Slate (#1E293B). O botão de favoritar utiliza estilo Ghost com o ícone de estrela em Amber Gold (#FFB703).
- **Cards:** Utilizados para exibir as receitas do catálogo e do painel "Minhas Receitas". Possuem imagem de capa, badge de restrição alimentar, tempo de preparo, valor calórico e o ícone de favoritar.
- **Formulários:** Os campos possuem fundo claro, bordas sutis e recebem contorno em Chef Orange quando estão em foco. Campos com máscaras (como o tempo de preparo) e busca automática (como o CEP via ViaCEP) possuem feedback visual integrado.
- **Chips / Badges:** Utilizados para identificar categorias (Massas, Sobremesas) e restrições (Vegano, Low-Carb). Devem utilizar fundo suave com texto em tom escuro contrastante para leitura imediata.
- **Indicadores Numéricos:** Métricas como "25 min" ou "450 kcal" utilizam JetBrains Mono acompanhadas de ícones para reforçar o caráter funcional da aplicação.
- **Barra de Pesquisa:** Localizada em posição de destaque na tela "Explorar", permitindo a digitação dinâmica de ingredientes para consulta em tempo real à API do TheMealDB.
- **Navbar / Modal:** A Navbar utiliza o tom Dev Slate com a marca clara. Os detalhes da receita abrem em um Modal responsivo do Bootstrap com divisões claras entre lista de ingredientes e modo de preparo.

---

### 5. Layout e Responsividade

**-A aplicação utiliza um sistema de espaçamento baseado em uma grade de 8px, mantendo a interface leve e organizada.**

- Espaçamento base: 8px
- Margem do container: 20px
- Espaçamento entre elementos: 16px
- Espaçamento entre seções: 40px
  **O desenvolvimento segue o conceito de Mobile First, garantindo praticidade para o usuário que consulta receitas pelo celular enquanto está na cozinha.**
- Mobile: Organização em coluna única, barra de pesquisa de fácil acesso e botões com área de toque de no mínimo 44px.
- Desktop: Distribuição das receitas em grid de 3 a 4 colunas, com painel de filtros lateral e formulários centralizados.

---

### 6. Formas e Elevação

**-A interface utiliza cantos suavemente arredondados para transmitir acolhimento, criando hierarquia visual por meio de camadas e bordas sutis.**

- Border Radius padrão: 8px (Inputs, botões e campos de texto)
- Border Radius médio: 12px (Cards de receitas e containers de filtros)
- Border Radius grande: 16px (Modais de detalhes da receita)
- Elementos especiais: Pílulas de filtro e badges utilizam bordas totalmente arredondadas (9999px).
- **A profundidade é alcançada pelo contraste das superfícies e sombras suaves, evitando poluição visual.**
- Background: #F8FAFC
- Surface: #FFFFFF
- Surface elevada: #F1F5F9
- Bordas: #E2E8F0
- Estados ativos: Recebem destaque visual na cor primária com transições suaves via CSS/jQuery.

---

### 7. Identidade Visual

**-A identidade do DevCook busca transmitir:**

- **Sabor:** através do tom quente Chef Orange nas ações principais.
- **Praticidade Dev:** através de um layout limpo, direto ao ponto e otimizado para rotinas corridas.
- **Precisão:** através da fonte JetBrains Mono na exibição de dados nutricionais, horários e formulários.
- **Tecnologia:** através da integração fluida de APIs em tempo real, validações dinâmicas e persistência de dados no navegador.
- **Agilidade:** através de filtros sem recarregamento de página, garantindo foco no que interessa: preparar a refeição.

---

### 8. Implementação em Sass (como o Design System virou código)

Os valores deste documento são **tokens**. Eles moram em um único lugar, `src/scss/abstracts/_variables.scss`, são enviados ao Bootstrap **antes** da compilação (as variáveis dele usam `!default`) e também ficam disponíveis como variáveis CSS (`--dc-orange`, `--dc-slate`...).

| Token do Design System       | Variável Sass                                               | Valor                             |
| :--------------------------- | :---------------------------------------------------------- | :-------------------------------- |
| Chef Orange                  | `$chef-orange` (também `$primary`)                          | `#FF6B35`                         |
| Primária escura (hover)      | `$chef-orange-dark`                                         | `#E85D04`                         |
| Dev Slate                    | `$dev-slate` (também `$secondary`)                          | `#1E293B`                         |
| Amber Gold                   | `$amber-gold` (também `$warning`)                           | `#FFB703`                         |
| Fundo / Superfície / Elevada | `$bg` / `$surface` / `$surface-elevated`                    | `#F8FAFC` / `#FFFFFF` / `#F1F5F9` |
| Texto principal / secundário | `$text` / `$text-muted`                                     | `#0F172A` / `#64748B`             |
| Erro                         | `$error` (também `$danger`)                                 | `#EF4444`                         |
| Borda                        | `$border`                                                   | `#E2E8F0`                         |
| Raios 8 / 12 / 16 / pílula   | `$radius-sm` / `$radius-md` / `$radius-lg` / `$radius-pill` | `8` / `12` / `16` / `9999px`      |
| Grade de 8px                 | função `space(n)`                                           | `space(2)` = `1rem`               |

**Tokens derivados de acessibilidade (adicionados ao Design System):** texto pequeno em laranja ou vermelho sobre branco não atinge o contraste mínimo WCAG AA (4,5:1). Por isso existem `$chef-orange-ink` (`#C2410C`) para links e textos laranja, `$error-ink` (`#B91C1C`) para mensagens de erro e `$ok-ink` (`#15803D`) para mensagens de sucesso. Os fundos e bordas continuam usando as cores originais.

**Tipografia:** Plus Jakarta Sans (títulos 700–800), Inter (texto 400–600; o peso 600 foi incluído para evitar negrito sintético em rótulos) e JetBrains Mono (números, 600). Títulos usam `clamp()`; o corpo do texto cresce por media query _mobile first_.

**Componentes:** botões `btn-dc` / `btn-dc-outline` / `btn-dc-soft` / `btn-dc-danger` e `dc-fav` (Ghost com estrela Amber); cards `dc-recipe` (sobre o `.card` do Bootstrap); chips `dc-chip-ing` / `dc-tagchip` / `dc-preset`; campos `dc-field` + `dc-input-group` com estados `.is-invalid` e `.is-valid`; alertas `dc-alert`; modais `dc-modal`; toasts `dc-toast`.
