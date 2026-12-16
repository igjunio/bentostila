import { ArrowLeft, Layers, PenTool, Sparkles } from 'lucide-react';

interface ComingSoonModuleProps {
  module: 'redacao' | 'flashcards';
  onGoToQuestions: () => void;
}

const CONTENT = {
  redacao: {
    title: 'Redação',
    badge: 'Em breve',
    subtitle:
      'Espaço do Bentostila para treinar textos dissertativo-argumentativos no padrão do Instituto Verbena/UFG, com foco em educação básica e legislação educacional.',
    icon: PenTool,
    highlights: [
      'Propostas inéditas e temas recorrentes de Pedagogia e Políticas Educacionais',
      'Banco de repertórios socioculturais (Paulo Freire, LDB, BNCC, CF/88 e PNE)',
      'Checklist objetivo de estrutura e critérios de correção da banca',
    ],
  },
  flashcards: {
    title: 'Flashcards',
    badge: 'Em breve',
    subtitle:
      'Revisão espaçada minimalista no Bentostila para fixar artigos de lei, faixas etárias, percentuais e conceitos-chave com conforto visual.',
    icon: Layers,
    highlights: [
      'Cartões curtos de LDB, Constituição Federal, ECA, PNE e Teorias do Currículo',
      'Revisão rápida focada nos tópicos essenciais da prova',
      'Sessões curtas pensadas para o celular à noite',
    ],
  },
} as const;

export function ComingSoonModule({ module, onGoToQuestions }: ComingSoonModuleProps) {
  const info = CONTENT[module];
  const Icon = info.icon;

  return (
    <section className="max-w-2xl mx-auto w-full py-4 sm:py-8 animate-soft-fade">
      <div className="rounded-3xl p-6 sm:p-9 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/15 dark:bg-indigo-400/15 border border-indigo-500/20 dark:border-indigo-400/25 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
            <Icon className="w-6 h-6" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
            <Sparkles className="w-3.5 h-3.5" />
            {info.badge}
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-paper-text dark:text-night-text">
          {info.title}
        </h1>
        <p className="mt-2.5 text-[15px] leading-relaxed text-paper-muted dark:text-night-muted">
          {info.subtitle}
        </p>

        <div className="mt-6 pt-6 border-t border-paper-border/70 dark:border-night-border/70">
          <h2 className="text-xs font-bold uppercase tracking-wider text-paper-muted dark:text-night-muted mb-3">
            O que vem por aí
          </h2>
          <ul className="space-y-2.5">
            {info.highlights.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-paper-text/90 dark:text-night-text/90"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 dark:bg-indigo-400 mt-2 shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          <button
            type="button"
            onClick={onGoToQuestions}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar para Questões
          </button>
        </div>
      </div>
    </section>
  );
}
