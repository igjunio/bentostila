# \---

# name: importar-questoes

# description: Converte arquivos .txt de blocos de questões de concurso em um banco de dados JSON estruturado (public/data/questoes.json), higienizando quebras de linha de PDF, separando alternativas, desduplicando textos-base e formatando a ajuda em Markdown sem sobrescrever questões anteriores.

# \---

# 

# \# Skill: Importador de Banco de Questões (TXT -> JSON)

# 

# \## Objetivo

# Ler um ou mais arquivos `.txt` na pasta `blocos/` no formato padrão do projeto e \*\*criar ou atualizar incrementalmente\*\* o arquivo `public/data/questoes.json`, mantendo integridade de IDs, limpeza textual e estrutura pronta para consumo em interface web.

# 

# \## Formato esperado de entrada (`.txt`)

# Cada questão começa com `#<número>` (ex: `#1`, `#2`) e contém cinco seções iniciadas por `>`:

# \- `> Disciplina`

# \- `> Texto` (pode conter texto-base ou `vazio`/`Vazio`)

# \- `> Questão` (enunciado + alternativas `(A)`, `(B)`, `(C)`, `(D)`)

# \- `> Gabarito` (letra única: `A`, `B`, `C` ou `D`)

# \- `> Ajuda` (explicação didática orientadora)

# 

# \---

# 

# \## Schema obrigatório de saída (`public/data/questoes.json`)

# 

# ```json

# {

# &#x20; "meta": {

# &#x20;   "schema\_version": "1.0",

# &#x20;   "atualizado\_em": "YYYY-MM-DDTHH:MM:SS-03:00",

# &#x20;   "total\_questoes": 20,

# &#x20;   "ultimo\_id\_questao": 20,

# &#x20;   "ultimo\_id\_texto": 2,

# &#x20;   "blocos\_importados": \[

# &#x20;     "1 - Bloco de questões.txt"

# &#x20;   ]

# &#x20; },

# &#x20; "disciplinas": \[

# &#x20;   {

# &#x20;     "id": "conhecimentos-especificos-pedagogia",

# &#x20;     "nome": "Conhecimentos Específicos: Pedagogia"

# &#x20;   }

# &#x20; ],

# &#x20; "textos\_base": {

# &#x20;   "txt-001": {

# &#x20;     "id": "txt-001",

# &#x20;     "conteudo": "Texto-base limpo em parágrafos..."

# &#x20;   }

# &#x20; },

# &#x20; "questoes": \[

# &#x20;   {

# &#x20;     "id": "q-0001",

# &#x20;     "disciplina\_id": "conhecimentos-especificos-pedagogia",

# &#x20;     "bloco\_origem": "1 - Bloco de questões.txt",

# &#x20;     "numero\_no\_bloco": 1,

# &#x20;     "texto\_base\_id": null,

# &#x20;     "enunciado": "Enunciado limpo sem quebras artificiais...",

# &#x20;     "alternativas": \[

# &#x20;       { "letra": "A", "texto": "Texto da alternativa A." },

# &#x20;       { "letra": "B", "texto": "Texto da alternativa B." },

# &#x20;       { "letra": "C", "texto": "Texto da alternativa C." },

# &#x20;       { "letra": "D", "texto": "Texto da alternativa D." }

# &#x20;     ],

# &#x20;     "gabarito": "B",

# &#x20;     "ajuda\_md": "Texto da ajuda formatado em Markdown limpo...",

# &#x20;     "tags": \["Tema 1", "Tema 2"]

# &#x20;   }

# &#x20; ]

# }

