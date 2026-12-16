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
- **Renderização de Markdown (`ajuda_md`):** `react-markdown`
- **Persistência e Sincronização:** `localStorage` ativo por padrão sem necessidade de login + **Firebase Auth (Google)** e **Firebase Firestore** (SDK modular carregado sob demanda via 6 variáveis `VITE_FIREBASE_*`) para sincronização em tempo real entre dispositivos.

## Estrutura de Módulos (Escalável)

A navegação principal comporta 3 módulos gerenciados em estado React (sem rotas de servidor, evitando 404 ao recarregar no GitHub Pages):
1. **Questões** (ativo e 100% funcional)
2. **Redação** (tela clean de "Em breve", pronta para temas dissertativo-argumentativos e repertórios)
3. **Flashcards** (tela clean de "Em breve", pronta para revisão espaçada)

## Layout e Navegação (Estilo Instagram)

- **Desktop:** Barra lateral fixa à esquerda (`NavigationShell`), **recolhível** pelo usuário via ícone dedicado (`PanelLeftClose` / `PanelLeftOpen`, estado persistido em `localStorage`):
  - **Topo:** Botão de recolher/expandir menu e bloco de marca centralizado com avatar redondo grande `bento.png` acima do nome `Bentostila`.
  - **Meio:** Links dos 3 módulos (`Questões`, `Redação` [Em breve], `Flashcards` [Em breve]) com ícone, rótulo (oculto quando recolhido, com tooltip) e destaque claro do item ativo.
  - **Rodapé:** Alternador de Modo Noturno / Modo Claro e botão discreto de login opcional com Google (ou avatar/nome curto + indicador `Sincronizado` + botão `Sair` quando autenticado; indicador `Salvo localmente` quando deslogado).
- **Mobile / Tablet:** Barra superior minimalista com avatar `bento.png` + `Bentostila`, botão compacto de login Google / status de sincronização e alternador de tema, combinada com barra de navegação fixa na parte inferior (*bottom navigation*) para os 3 módulos.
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
- `textos_base`: `Record<string, { id: string; conteudo: string }>` (parágrafos separados por `\n\n`)
- `questoes`: `Array<{ id, disciplina_id, bloco_origem, numero_no_bloco, texto_base_id: string | null, enunciado, alternativas: Array<{ letra: "A"|"B"|"C"|"D"; texto: string }>, gabarito: "A"|"B"|"C"|"D", ajuda_md: string, tags: string[] }>`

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
6. **Texto-base Compartilhado (`texto_base_id`):**
   - Quando `texto_base_id !== null`, renderiza o texto-base em bloco recolhível elegante acima do enunciado.

## Persistência, Sincronização em Tempo Real e Esquema do Firestore

- **Sem login:** funciona 100% normalmente usando `localStorage` (`bentostila_progress_v1`).
- **Com login opcional via Google (`src/services/firebase.ts`):** utiliza `signInWithPopup` com `GoogleAuthProvider` e persistência local (`browserLocalPersistence`).
- **Documento no Firestore:** `users/{uid}/progress/bentostila`
- **Esquema salvo no documento (apenas o mapa de resolvidas):**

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

- **Merge inteligente no primeiro login:** combina o progresso já existente no `localStorage` com o documento da nuvem (preservando entradas de ambos os lados e mantendo o `resolvedAt` mais recente em caso de conflito) antes de iniciar a escuta em tempo real (`onSnapshot`).
- **Remoção em tempo real ("Refazer"):** remove o campo via `deleteField()` em `users/{uid}/progress/bentostila` e sincroniza imediatamente com os demais dispositivos conectados.
- **Variáveis de ambiente (`.env` / GitHub Secrets):** `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID` e `VITE_FIREBASE_APP_ID`.

## PWA e Estratégia de Cache (`public/sw.js`)

- **Manifesto:** `public/manifest.webmanifest` (`display: "standalone"`, `start_url: "./"`, `scope: "./"`, cores `#11161D`, ícones `./icon-192.png` e `./icon-512.png`).
- **Meta tags mobile (Android e iOS):** configuradas em `index.html` com caminhos relativos `./`.
- **Service Worker (`public/sw.js`, registrado em produção por `src/services/registerSW.ts` com `updateViaCache: 'none'` e auto-ativação via `skipWaiting` + `clients.claim`):**
  - **`data/questoes.json`:** estratégia **NetworkFirst** (`cache: 'no-cache'`), garantindo que novos blocos de questões publicados no GitHub Pages sejam baixados automaticamente assim que houver conexão, usando cache apenas em fallback offline.
  - **Navegações HTML:** estratégia **NetworkFirst** para receber novas versões do app imediatamente.
  - **Assets estáticos da mesma origem (JS/CSS com hash, fontes Raleway, ícones):** estratégia **StaleWhileRevalidate**.
  - **Requisições cross-origin (Firebase Auth / Firestore / Google):** nunca interceptadas pelo Service Worker.

## Deploy Automático no GitHub Pages

- **Build relativo:** `base: './'` em `vite.config.ts` e zero caminhos absolutos `/` nos ativos, garantindo funcionamento tanto na raiz quanto em subpastas (`https://usuario.github.io/repositorio/`).
- **Workflow:** `.github/workflows/deploy.yml` disparado em todo push na branch `main` e via `workflow_dispatch`, executando `npm ci` e `npm run build` com as 6 variáveis `VITE_FIREBASE_*` vindas de `${{ secrets.* }}` e publicando `./dist` via `actions/deploy-pages@v4`.
