export interface EssayBankMeta {
  schema_version: string;
  atualizado_em: string;
  total_redacoes: number;
  ultimo_id_redacao: number;
  arquivos_importados: string[];
}

export interface EssayCollectionItem {
  numero: number;
  tipo: 'imagem' | 'texto';
  titulo: string;
  imagem_src: string | null;
  conteudo_md: string | null;
}

export interface EssayPromptOption {
  codigo: string;
  genero: string;
  descricao_md: string;
}

export interface EssayExample {
  numero: number;
  proposta_codigo: string;
  genero: string;
  titulo: string;
  texto_md: string;
  raio_x_md: string | null;
}

export interface EssayProposal {
  id: string;
  numero: number;
  arquivo_origem: string;
  titulo_curto: string;
  tema: string;
  eixo_tematico: string;
  instrucoes: string;
  coletaneas: EssayCollectionItem[];
  propostas: EssayPromptOption[];
  ajuda_md: string;
  exemplos: EssayExample[];
  tags: string[];
}

export interface EssayBank {
  meta: EssayBankMeta;
  redacoes: EssayProposal[];
}
