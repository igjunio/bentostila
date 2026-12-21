---
name: importar-redacoes
description: Converte arquivos .txt de propostas de redação da pasta redacao/ em um banco JSON estruturado (public/data/redacoes.json), copiando imagens de coletâneas para public/images/redacao/, reconstruindo Markdown (parágrafos, listas e tabelas) e separando textos-modelo de seus Raio-X estruturais de forma incremental.
---

# Skill: Importador de Propostas de Redação (TXT -> JSON)

## Objetivo
Ler um ou mais arquivos `.txt` na pasta `redacao/` e **criar ou atualizar incrementalmente** o arquivo `public/data/redacoes.json`, copiando todas as imagens referenciadas nas coletâneas para `public/images/redacao/` sem sobrescrever propostas anteriores.

## Formato esperado de entrada (`.txt`)
Cada arquivo representa uma proposta completa iniciada por `# Redação <número>` e seções delimitadas por `>`:
- `> Instruções`
- `> Tema`
- `> Coletânea 1`, `> Coletânea 2`, ... `> Coletânea N` (quantidade variável; cada uma pode conter texto ou o nome de um arquivo de imagem como `.png`, `.jpg`, `.jpeg`, `.webp`)
- `> Propostas de Redação` (pode conter 1 proposta única ou múltiplas propostas/gêneros, ex.: `A – Artigo de opinião`, `B – Carta aberta`)
- `> Ajuda` (aula orientadora sobre o tema, coletâneas e argumentação)
- `> Exemplo 1`, `> Exemplo 2`, ... `> Exemplo N` (quantidade variável; redações-modelo que podem trazer opcionalmente uma seção `Raio-X estrutural` ao final)

---

## Schema obrigatório de saída (`public/data/redacoes.json`)

```json
{
  "meta": {
    "schema_version": "1.0",
    "atualizado_em": "YYYY-MM-DDTHH:MM:SS-03:00",
    "total_redacoes": 1,
    "ultimo_id_redacao": 1,
    "arquivos_importados": [
      "redacao_1.txt"
    ]
  },
  "redacoes": [
    {
      "id": "red-0001",
      "numero": 1,
      "arquivo_origem": "redacao_1.txt",
      "titulo_curto": "Educação Ambiental e Desequilíbrio Climático",
      "tema": "EDUCAÇÃO AMBIENTAL E DESEQUILÍBRIO CLIMÁTICO: ENFRENTAMENTOS E RESPONSABILIDADE SOCIAL",
      "eixo_tematico": "Meio Ambiente e Educação",
      "instrucoes": "Texto limpo das instruções...",
      "coletaneas": [
        {
          "numero": 1,
          "tipo": "imagem",
          "titulo": "Coletânea 1",
          "imagem_src": "images/redacao/coletane_1_redacao_1.png",
          "conteudo_md": null
        },
        {
          "numero": 2,
          "tipo": "texto",
          "titulo": "Educação Climática: Conceito e Diretrizes",
          "imagem_src": null,
          "conteudo_md": "Conteúdo da coletânea em Markdown limpo..."
        }
      ],
      "propostas": [
        {
          "codigo": "A",
          "genero": "Artigo de opinião",
          "descricao_md": "Texto limpo da proposta A..."
        },
        {
          "codigo": "B",
          "genero": "Carta aberta",
          "descricao_md": "Texto limpo da proposta B..."
        }
      ],
      "ajuda_md": "Aula completa formatada em Markdown GFM (títulos ###, listas, negritos e tabelas)...",
      "exemplos": [
        {
          "numero": 1,
          "proposta_codigo": "A",
          "genero": "Artigo de Opinião",
          "titulo": "Da sala de aula às ruas: a educação como trincheira contra o caos climático",
          "texto_md": "Parágrafos da redação separados por \\n\\n...",
          "raio_x_md": "Análise estrutural em Markdown (ou null se não existir no arquivo)..."
        }
      ],
      "tags": ["Educação Ambiental", "Desequilíbrio Climático", "Artigo de Opinião", "Carta Aberta"]
    }
  ]
}