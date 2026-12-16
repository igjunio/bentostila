export type OptionLetter = 'A' | 'B' | 'C' | 'D';

export interface QuestionBankMeta {
  schema_version: string;
  atualizado_em: string;
  total_questoes: number;
  ultimo_id_questao: number;
  ultimo_id_texto: number;
  blocos_importados: string[];
}

export interface Discipline {
  id: string;
  nome: string;
}

export interface BaseText {
  id: string;
  conteudo: string;
}

export interface Alternative {
  letra: OptionLetter;
  texto: string;
}

export interface Question {
  id: string;
  disciplina_id: string;
  bloco_origem: string;
  numero_no_bloco: number;
  texto_base_id: string | null;
  enunciado: string;
  alternativas: Alternative[];
  gabarito: OptionLetter;
  ajuda_md: string;
  tags: string[];
}

export interface QuestionBank {
  meta: QuestionBankMeta;
  disciplinas: Discipline[];
  textos_base: Record<string, BaseText>;
  questoes: Question[];
}

export interface QuestionResolution {
  resolved: true;
  selectedOption: OptionLetter;
  resolvedAt: string; // ISO date
}

export type ResolvedMap = Record<string, QuestionResolution>;

export type ThemeMode = 'dark' | 'light';
export type StudyModule = 'questoes' | 'redacao' | 'flashcards';
export type StatusFilter = 'unresolved' | 'resolved';

export interface AuthUser {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

export type SyncState = 'local' | 'syncing' | 'synced' | 'offline';
