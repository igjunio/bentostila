---
name: importar-questoes
description: Converte arquivos .txt de blocos de questões de concurso em um banco de dados JSON estruturado (public/data/questoes.json), higienizando quebras de linha de PDF, separando alternativas, desduplicando textos-base e formatando a ajuda em Markdown sem sobrescrever questões anteriores.
---

# Skill: Importador de Banco de Questões (TXT -> JSON)

## Objetivo

Ler um ou mais arquivos `.txt` na pasta `blocos/` no formato padrão do projeto e **criar ou atualizar incrementalmente** o arquivo `public/data/questoes.json`, mantendo integridade de IDs, limpeza textual e estrutura pronta para consumo na plataforma **Bentostila**.

## Formato esperado de entrada (`.txt`)

Cada questão começa com `#<número>` (ex.: `#1`, `#2`, `#21`) e contém cinco seções iniciadas por `>`:
- `> Disciplina`
- `> Texto` (pode conter texto-base compartilhado ou `vazio` / `Vazio`)
- `> Questão` (enunciado + alternativas `(A)`, `(B)`, `(C)`, `(D)`)
- `> Gabarito` (letra única: `A`, `B`, `C` ou `D`)
- `> Ajuda` (explicação didática orientadora)

---

## Schema obrigatório de saída (`public/data/questoes.json`)

```json
{
  "meta": {
    "schema_version": "1.0",
    "atualizado_em": "YYYY-MM-DDTHH:MM:SS-03:00",
    "total_questoes": 45,
    "ultimo_id_questao": 45,
    "ultimo_id_texto": 5,
    "blocos_importados": [
      "1 - Bloco de questões.txt",
      "2 - Bloco de questões.txt"
    ]
  },
  "disciplinas": [
    {
      "id": "conhecimentos-especificos-pedagogo",
      "nome": "Conhecimentos Específicos: Pedagogo"
    }
  ],
  "textos_base": {
    "txt-001": {
      "id": "txt-001",
      "conteudo": "Texto-base limpo em parágrafos separados por \\n\\n..."
    },
    "txt-010": {
      "id": "txt-010",
      "conteudo": "Leia o texto a seguir.",
      "imagem_src": "images/questoes/b5-charge1.png"
    }
  },
  "questoes": [
    {
      "id": "q-0001",
      "disciplina_id": "conhecimentos-especificos-pedagogo",
      "bloco_origem": "1 - Bloco de questões.txt",
      "numero_no_bloco": 1,
      "texto_base_id": null,
      "enunciado": "Enunciado limpo sem quebras artificiais...",
      "alternativas": [
        { "letra": "A", "texto": "Texto da alternativa A." },
        { "letra": "B", "texto": "Texto da alternativa B." },
        { "letra": "C", "texto": "Texto da alternativa C." },
        { "letra": "D", "texto": "Texto da alternativa D." }
      ],
      "gabarito": "B",
      "ajuda_md": "Texto da ajuda formatado em Markdown limpo (GFM)...",
      "tags": ["Tema 1", "Tema 2"]
    }
  ]
}
```

---

## Regras Obrigatórias de Importação

### 1. Modo incremental (append-only)
- **Nunca** alterar, apagar ou renumerar IDs existentes (`q-0001` em diante, `txt-001` em diante).
- Antes de importar, verificar `meta.blocos_importados` para evitar duplicidade caso o arquivo já tenha sido importado.
- Gerar novos IDs sequenciais continuando a partir de `meta.ultimo_id_questao + 1` (formato `q-0000`, 4 dígitos) e `meta.ultimo_id_texto + 1` (formato `txt-000`, 3 dígitos).
- Preservar integralmente a ordem das questões anteriores e adicionar as novas ao final de `questoes`, atualizando `meta.total_questoes`, `meta.ultimo_id_questao`, `meta.ultimo_id_texto`, `meta.atualizado_em` e acrescentando o nome do arquivo em `meta.blocos_importados`.

### 2. Mapeamento canônico de disciplinas
Preservar as disciplinas já gravadas em `disciplinas` e adicionar novas apenas quando ainda não existirem (sem duplicar IDs):

| Entrada em `> Disciplina` | `id` canônico | `nome` canônico |
| --- | --- | --- |
| `CONHECIMENTOS ESPECÍFICOS: PEDAGOGO` | `conhecimentos-especificos-pedagogo` | `Conhecimentos Específicos: Pedagogo` |
| `CONHECIMENTOS ESPECÍFICOS: LEGISLAÇÃO APLICADA AO SETOR PÚBLICO` | `conhecimentos-especificos-legislacao-setor-publico` | `Conhecimentos Específicos: Legislação Aplicada ao Setor Público` |
| `LÍNGUA PORTUGUESA` | `lingua-portuguesa` | `Língua Portuguesa` |
| `RACIOCÍNIO LÓGICO-MATEMÁTICO` | `raciocinio-logico-matematico` | `Raciocínio Lógico-Matemático` |

Para novas disciplinas futuras não listadas acima, gerar `id` em slug ASCII minúsculo com hifens (sem acentos) e `nome` em Title Case limpo.

### 3. Higienização de textos-base, imagens, enunciados e alternativas
- **Desduplicação de textos-base:** quando `> Texto` for `vazio` / `Vazio`, definir `texto_base_id: null`. Quando houver texto-base compartilhado entre múltiplas questões, cadastrar uma única entrada em `textos_base` (ou reutilizar ID existente se o conteúdo já estiver cadastrado) e vincular todas as questões correspondentes ao mesmo `texto_base_id`.
- **Imagens em `textos_base` (`imagem_src` opcional e retrocompatível):**
  - Quando `> Texto` contiver um nome de arquivo de imagem (`.png`, `.jpg`, `.jpeg`, `.webp`) — sozinho ou acompanhado de frase introdutória (ex.: `Leia o texto a seguir.` + `charge1.png`) —, manter a frase introdutória limpa em `conteudo` (removendo o nome do arquivo) e gravar o caminho relativo em `imagem_src`.
  - Copiar o arquivo exato de `blocos/<nome_arquivo>` para `public/images/questoes/<prefixo-seguro>-<nome_arquivo>` (ex.: `b5-charge1.png`, derivado do número do bloco, evitando colisões futuras com nomes genéricos como `charge1.png` ou `imagem1.png`).
  - Salvar `imagem_src` **sem barra inicial** (ex.: `"images/questoes/b5-charge1.png"`) para compatibilidade total com `base: './'` no GitHub Pages.
  - **Não** alterar entradas antigas em `textos_base` que não possuem `imagem_src`.
- **Parágrafos, poemas e quebras artificiais de PDF:** remover quebras de linha artificiais no meio de frases em prosa, preservando título, autoria e parágrafos separados por `\n\n`. Corrigir quebras de hifenização de PDF evidentes (ex.: `financeiroeconômica` → `financeiro-econômica`, `desenvolverse` → `desenvolver-se`, `ensinoaprendizagem` → `ensino-aprendizagem`), sem reescrever o texto da banca.
- **Preservação de poemas e listas (`textos_base` e `enunciado`):** preservar quebras de linha simples (`\n`) em poemas/versos (nunca juntar versos na mesma linha) e em listas com marcadores (`•`), mantendo cada verso ou item em sua própria linha.
- **Tabelas e matemática em `enunciado` e `alternativas`:**
  - Reconstruir tabelas que vieram no `enunciado` usando sintaxe padrão de tabela Markdown (**GFM**: cabeçalho + linha separadora `| --- |` + linhas alinhadas).
  - Normalizar caracteres matemáticos em itálico Unicode (ex.: `𝑧`, `𝑖`, `𝑝`, `𝑥`, `𝑒`) e ruídos duplicados de camada PDF (ex.: `𝑒𝑒−𝑥𝑥`, `𝑝𝑝`) para texto/Unicode seguro compatível com a fonte Raleway (ex.: `z₁ = 1 + 2i`, `p(x) = 1 / (1 + e⁻ˣ)`).
- **Alternativas:** extrair exatamente 4 alternativas com `letra` em `"A"`, `"B"`, `"C"`, `"D"` e `texto` limpo (sem prefixo `(A)` e sem quebras artificiais de PDF).

### 4. Formatação de `ajuda_md` (Regra de Ouro)
- **Preservação integral sem spoiler:** restaurar quebras de parágrafo, títulos `###` (usados pela Ajuda Progressiva da plataforma), listas (`-`) e negritos (`**...**`), preservando **100% do conteúdo pedagógico original** e **nunca revelando a letra do gabarito**.
- **Tabelas em `ajuda_md`:** reconstruir tabelas que vieram achatadas na colagem usando sintaxe padrão de tabela Markdown (**GFM**: cabeçalho + linha separadora `| --- |` + linhas alinhadas).
- **Fórmulas matemáticas em `ajuda_md`:** converter expressões em LaTeX (`$...$`, `$$...$$`, `\frac`, `\neg`, `\land`, `\lor`, `\equiv`, `\cdot`, `\times`, `\text{...}`, etc.) para notação matemática limpa e legível em texto/Unicode (ex.: `¬(P ∧ Q) ≡ ¬P ∨ ¬Q`, `M = C × (1 + i)ᵗ`, `(4 + 6 + 6 + 8 + 10) / 5 = 34 / 5 = 6,8`), sem deixar `$` de LaTeX ou comandos `\` crus no texto.

### 5. Tags
- Gerar de **2 a 4 `tags` curtas**, objetivas e úteis para busca por questão (ex.: `["LDB", "Educação Infantil", "Avaliação"]`, `["LGPD", "Princípios", "Necessidade"]`).

---

## Validação obrigatória no terminal

Após gravar `public/data/questoes.json`, executar sempre um script de validação verificando:
1. Arquivo é JSON válido (UTF-8, parse sem erros).
2. `questoes` possui IDs únicos e sequenciais (`q-0001` até `q-NNNN`) sem lacunas nem duplicidade.
3. Todas as questões possuem exatamente 4 alternativas com letras `["A", "B", "C", "D"]` e `texto` não vazio.
4. `gabarito` é válido (`A`, `B`, `C` ou `D`).
5. Integridade referencial: todo `disciplina_id` existe em `disciplinas` e todo `texto_base_id !== null` existe em `textos_base`.
6. Nenhuma `ajuda_md` está vazia, e nenhuma `ajuda_md` ou `enunciado` contém comandos LaTeX crus (`\cancel`, `\operatorname`, `\vert`, `\implies`, `\le`, `\ge`, `\pi`, `\approx`, `\times`, `\frac`, `\neg`, `\land`, `\lor`, `\equiv`, `\cdot`, `\text{`, `$$`).
7. Contadores de `meta` (`total_questoes`, `ultimo_id_questao`, `ultimo_id_texto`) batem exatamente com os dados reais e o bloco importado está listado em `meta.blocos_importados`.
8. Imagens de textos-base: todo arquivo apontado em `textos_base[].imagem_src` (quando presente) não inicia com `/`, existe fisicamente em `public/` (com correspondência exata de maiúsculas/minúsculas), e nenhum `textos_base[].conteudo` contém nome de arquivo `.png`, `.jpg`, `.jpeg` ou `.webp` cru solto no texto.
