# AGENTS.md — Bentostila (Plataforma de Estudos PE-I Pedagogia)

## Visão do Produto

**Bentostila** é uma plataforma web minimalista, mobile-first, instalável como aplicativo (**PWA**) e sem poluição visual para preparação de concurso público (PE-I Pedagogia — Aparecida de Goiânia / Instituto Verbena-UFG). Projetada para sessões de estudo à noite com mínimo esforço visual, alta legibilidade e foco total na leitura e resolução das questões.

## Branding e Identidade Visual

- **Nome da plataforma:** `Bentostila` (título da aba, manifesto PWA, navegação e textos da interface).
- **Ícone / Avatar da marca:** `bento.png` (servido em `public/bento.png`), exibido em formato redondo (`rounded-full`) com fundo de contraste suave sobre a cor da sidebar, posicionado acima do nome `Bentostila` no desktop (`w-24 h-24` expandido / `w-11 h-11` recolhido) e ao lado do nome na barra superior mobile.
- **Ícones de App (PWA) e Favicon:** `public/icon-192.png` e `public/icon-512.png` gerados a partir de `bento.png` com fundo noturno harmonioso para Android e iOS (`apple-touch-icon` e `manifest.webmanifest`), além de `./bento.png` como favicon.

## Stack Obrigatória

- **Frontend:** React + Vite (`base: './'`) + TypeScript + Tailwind CSS
- **Ícones:** `lucide-react`
- **Renderização de Markdown (`ajuda_md`):** `react-markdown` + `remark-gfm` (tabelas GFM estilizadas com `overflow-x-auto`)
- **Persistência e Sincronização:** `localStorage` ativo como cache imediato + **Firebase Firestore** (SDK modular carregado sob demanda via 6 variáveis `VITE_FIREBASE_*`) para sincronização automática em tempo real entre dispositivos, sem necessidade de login.

## Estrutura de Módulos (Escalável)

A navegação principal comporta 3 módulos gerenciados em estado React (sem rotas de servidor, evitando 404 ao recarregar no GitHub Pages):
1. **Questões** (ativo e 100% funcional)
2. **Redação** (ativo e 100% funcional — ambiente de leitura e estudo organizado com propostas, coletâneas com imagens em lightbox, aula guiada em Markdown GFM e exemplos nota 10 com Raio-X estrutural)
3. **Flashcards** (tela clean de "Em breve", pronta para revisão espaçada)

## Layout e Navegação (Estilo Instagram)

- **Desktop:** Barra lateral fixa à esquerda (`NavigationShell`), **recolhível** pelo usuário via ícone dedicado (`PanelLeftClose` / `PanelLeftOpen`, estado persistido em `localStorage`):
  - **Topo:** Botão de recolher/expandir menu e bloco de marca centralizado com avatar redondo grande `bento.png` acima do nome `Bentostila`.
  - **Meio:** Links dos 3 módulos (`Questões`, `Redação`, `Flashcards` [Em breve]) com ícone, rótulo (oculto quando recolhido, com tooltip) e destaque claro do item ativo.
  - **Rodapé:** Alternador de Modo Noturno / Modo Claro e indicador discreto de sincronização (`Sincronizado`, `Sincronizando...`, `Offline (local)` ou `Salvo localmente`).
- **Mobile / Tablet:** Barra superior minimalista com avatar `bento.png` + `Bentostila`, ícone discreto de sincronização e alternador de tema, combinada com barra de navegação fixa na parte inferior (*bottom navigation*) para os 3 módulos.
- **Área principal:** Coluna centralizada de leitura confortável (`max-w-3xl`), sem cards de métricas/gamificação nem modal de configurações.

## Design System e Tipografia

- **Fonte padrão:** `Raleway`, carregada localmente a partir de `fonts/` via `@font-face` (`src/styles/fonts.css`, empacotada pelo Vite com caminhos relativos compatíveis com subpastas do GitHub Pages), cobrindo todos os pesos disponíveis (`100` a `900`, regular e itálico) e definida como fonte padrão do Tailwind.
- **Regra numérica obrigatória:** `font-variant-numeric: lining-nums tabular-nums;` (e `font-feature-settings: 'lnum' 1, 'tnum' 1`) aplicado globalmente para alinhar números em artigos de lei, incisos e contadores.
- **Tema e Modo Noturno (conforto ocular):**
  - Modo Noturno por padrão com alternância para Modo Claro persistida em `localStorage`.
  - **Proibido** usar preto puro (`#000000`) com branco puro (`#FFFFFF`) no modo noturno. Paleta slate/graphite suave: fundo `#11161D`, cards `#1A202C`, texto principal `#E6EDF3`, texto secundário `#94A3B8`.
  - No modo claro: fundo papel suave `#FAF9F6`, cards `#FFFFFF`, texto carvão `#1E293B`.
  - Cor de destaque serena (índigo suave), esmeralda para destaque do gabarito correto, coral/rosa suave para erro didático e âmbar para dica guiada.

## Contrato de Dados (`public/data/questoes.json`)

A aplicação lê `${import.meta.env.BASE_URL}data/questoes.json` dinamicamente (sem hardcode de disciplinas ou total de questões, 100% compatível com subpasta no GitHub Pages), respeitando rigorosamente a ordem original das questões no JSON:
- `meta`: `{ schema_version, atualizado_em, total_questoes, ultimo_id_questao, ultimo_id_texto, blocos_importados }`
- `disciplinas`: `Array<{ id: string; nome: string }>`
- `textos_base`: `Record<string, { id: string; conteudo: string; imagem_src?: string }>` (parágrafos separados por `\n\n`, preservando quebras simples `\n` em poemas/listas; campo opcional `imagem_src` sem `/` inicial apontando para `images/questoes/<prefixo>-<arquivo>` servido a partir de `public/images/questoes/` via `${import.meta.env.BASE_URL}${textoBase.imagem_src}`)
- `questoes`: `Array<{ id, disciplina_id, bloco_origem, numero_no_bloco, texto_base_id: string | null, enunciado, alternativas: Array<{ letra: "A"|"B"|"C"|"D"; texto: string }>, gabarito: "A"|"B"|"C"|"D", ajuda_md: string, tags: string[] }>` (`enunciado` e `textos_base.conteudo` renderizados com `react-markdown` + `remark-gfm` e `whitespace-pre-line`, suportando tabelas responsivas com `overflow-x-auto`, listas `•` e poemas)

## Contrato de Dados de Redação (`public/data/redacoes.json`) e Skill `importar-redacoes`

- **Skill de importação:** `agent/skills/importar_redacoes/SKILL.md` (`importar-redacoes`) converte incrementalmente arquivos `.txt` da pasta `redacao/` em `public/data/redacoes.json` e copia as imagens das coletâneas para `public/images/redacao/` (sempre conferindo os nomes exatos dos arquivos reais para evitar 404 case-sensitive no GitHub Pages), reconstruindo parágrafos, listas, tabelas GFM e separando cada exemplo de seu `raio_x_md`.
- **Carregamento relativo:** a interface lê `${import.meta.env.BASE_URL}data/redacoes.json` e renderiza imagens via `${import.meta.env.BASE_URL}${coletanea.imagem_src}` (zero caminhos absolutos com `/` inicial).
- **Schema de `public/data/redacoes.json`:**
  - `meta`: `{ schema_version, atualizado_em, total_redacoes, ultimo_id_redacao, arquivos_importados }`
  - `redacoes`: `Array<{ id, numero, arquivo_origem, titulo_curto, tema, eixo_tematico, instrucoes, coletaneas: Array<{ numero, tipo: "imagem"|"texto", titulo, imagem_src: string | null, conteudo_md: string | null }>, propostas: Array<{ codigo, genero, descricao_md }>, ajuda_md: string, exemplos: Array<{ numero, proposta_codigo, genero, titulo, texto_md, raio_x_md: string | null }>, tags: string[] }>`

## Regras de UX do Módulo de Redação

Módulo focado em **leitura e estudo organizado** (sem editor de texto, envio ou correção), dividido em duas telas controladas em estado React:
1. **Tela A — Catálogo de Propostas (`EssayCatalog`):**
   - Topo enxuto com contador dinâmico de propostas disponíveis e botão de **Filtros** oculto sob demanda (busca por palavra-chave e filtro por gênero textual).
   - Grade responsiva (1 coluna no mobile, 2 colunas em telas largas) com cards clicáveis exibindo `Redação #N`, `eixo_tematico`, `titulo_curto`, pílulas dos gêneros das propostas e resumo compacto do pacote (coletâneas/imagens, aula guiada e exemplos nota 10).
2. **Tela B — Ambiente de Leitura (`EssayReader`):**
   - Barra superior limpa com `← Voltar` e título da proposta, mais navegação interna por **3 abas**:
     - **Proposta & Coletânea:** cartão de destaque do **Tema oficial**, bloco recolhível das **Instruções da banca** (fechado por padrão), lista ordenada de **Coletâneas** (textos em Markdown editorial e imagens responsivas com modal **Lightbox** em tela cheia e fechamento por `Esc`) e cards comparáveis das **Propostas de Redação**.
     - **Aula (Ajuda):** renderização de `ajuda_md` com `react-markdown` + `remark-gfm`, tipografia noturna confortável e tabelas com `overflow-x-auto`.
     - **Exemplos Nota 10:** seletor de pílulas quando houver múltiplos exemplos, card estilo folha de leitura com destaque para assinatura e bloco acolhedor **Raio-X estrutural — Por que funciona** logo abaixo.

## Regras de UX do Módulo de Questões

1. **Topo Enxuto (Progresso Geral + Botão de Filtro):**
   - Barra horizontal única exibindo o progresso geral sobre todas as questões do `questoes.json` (`X de Y respondidas`) e, ao lado, o botão/ícone de **Filtros** (com ponto indicador discreto quando algum critério diferente do padrão estiver ativo).
2. **Filtro Oculto sob Demanda:**
   - Inicia sempre oculto; aparece apenas ao clicar no ícone de filtro.
   - Permite combinar livremente:
     - **Status:** `Não resolvidas` (padrão) ou `Resolvidas`.
     - **Disciplina:** lista dinâmica de `disciplinas` + opção `Todas`.
     - **Palavra-chave:** busca textual em enunciado, alternativas, texto-base e tags.
   - Botão discreto **"Limpar filtros"** que restaura imediatamente o padrão (`Não resolvidas`, `Todas`, busca vazia).
3. **Paginação (10 por página):**
   - Exibe no máximo **10 questões por página** no DOM, recalculando o total de páginas dinamicamente conforme o filtro e retornando à página 1 sempre que o filtro mudar.
4. **Fluxo de Resolução Simplificado (`Resolvidas` vs. `Não resolvidas`):**
   - Alternativas A–D interativas com suporte a **riscar alternativa descartada** (botão discreto de tesoura).
   - **Ao clicar em "Conferir resposta":**
     - Exibe feedback visual didático imediato (destacando o gabarito e a escolha do usuário).
     - Grava imediatamente a questão como **resolvida** (`resolved: true`) no `localStorage` e, quando logado, no Firestore em tempo real, atualizando a barra de progresso geral.
     - **UX crítica:** Na lista padrão de `Não resolvidas`, o card respondido **permanece visível na sessão atual** para leitura do feedback, consulta da ajuda ou clique em "Refazer". A lista só é refiltrada ao trocar de página, alterar o filtro ou recarregar a página.
   - **Ao clicar em "Refazer":**
     - Limpa a seleção na interface, remove imediatamente o estado resolvido no `localStorage` e no Firestore (`deleteField()`), refletindo em tempo real nos outros aparelhos e atualizando a barra de progresso geral na hora.
5. **Ajuda Progressiva (`ajuda_md`):**
   - Disponível **antes e depois** de responder, em painel recolhível com estilo âmbar suave.
   - Divide automaticamente `ajuda_md` pelas seções `###`: exibe a introdução + Passo 1, com botões **"Revelar próximo passo"** e **"Ver ajuda completa"**.
6. **Texto-base Compartilhado (`texto_base_id`) e Imagens:**
   - Quando `texto_base_id !== null`, renderiza o texto-base em bloco recolhível elegante acima do enunciado (com suporte a Markdown GFM e preservação de versos de poemas).
   - Quando `texto_base.imagem_src` estiver presente, exibe a imagem responsiva de `public/images/questoes/` com indicação discreta `"Toque para ampliar"` e modal **Lightbox** compartilhado (`ImageLightbox`, com portal em `document.body` e fechamento por `Esc`).

## Persistência, Sincronização em Tempo Real e Esquema do Firestore

- **Sem login (uso compartilhado direto):** basta abrir o app em qualquer dispositivo. O progresso é gravado imediatamente no `localStorage` (`bentostila_progress_v1`) e, quando as 6 variáveis `VITE_FIREBASE_*` estão presentes, sincronizado automaticamente em tempo real com o Firestore.
- **Documento compartilhado no Firestore:** `progress/bentostila` (criado automaticamente na primeira resposta).
- **Esquema salvo no documento (apenas o mapa de resolvidas, preservando a alternativa marcada):**

```ts
type ResolvedMap = Record<
  string, // questionId (ex.: "q-0001")
  {
    resolved: true;
    selectedOption: 'A' | 'B' | 'C' | 'D';
    resolvedAt: string; // ISO date
  }
>;
```

- **Reconciliação offline e tempo real (`onSnapshot`):** o app envia automaticamente pendências feitas offline (ou migra o progresso local na primeira vez que o documento na nuvem ainda não existir) e mantém escuta contínua (`onSnapshot`) para refletir respostas e ações de **"Refazer"** (`deleteField()`) imediatamente em todos os aparelhos.
- **Variáveis de ambiente (`.env` / GitHub Secrets):** `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID` e `VITE_FIREBASE_APP_ID`.

## PWA e Estratégia de Cache (`public/sw.js`)

- **Manifesto:** `public/manifest.webmanifest` (`display: "standalone"`, `start_url: "./"`, `scope: "./"`, cores `#11161D`, ícones `./icon-192.png` e `./icon-512.png`).
- **Meta tags mobile (Android e iOS):** configuradas em `index.html` com caminhos relativos `./`.
- **Service Worker (`public/sw.js`, registrado em produção por `src/services/registerSW.ts` com `updateViaCache: 'none'` e auto-ativação via `skipWaiting` + `clients.claim`):**
  - **`data/questoes.json` e `data/redacoes.json`:** estratégia **NetworkFirst** (`cache: 'no-cache'`), garantindo que novos blocos de questões e novas propostas de redação publicados no GitHub Pages sejam baixados automaticamente assim que houver conexão, usando cache apenas em fallback offline.
  - **Navegações HTML:** estratégia **NetworkFirst** para receber novas versões do app imediatamente.
  - **Assets estáticos da mesma origem (JS/CSS com hash, fontes Raleway, ícones):** estratégia **StaleWhileRevalidate**.
  - **Requisições cross-origin (Firebase Auth / Firestore / Google):** nunca interceptadas pelo Service Worker.

## Deploy Automático no GitHub Pages

- **Build relativo:** `base: './'` em `vite.config.ts` e zero caminhos absolutos `/` nos ativos, garantindo funcionamento tanto na raiz quanto em subpastas (`https://usuario.github.io/repositorio/`).
- **Workflow:** `.github/workflows/deploy.yml` disparado em todo push na branch `main` e via `workflow_dispatch`, executando `npm ci` e `npm run build` com as 6 variáveis `VITE_FIREBASE_*` vindas de `${{ secrets.* }}` e publicando `./dist` via `actions/deploy-pages@v4`.
