import {
  Check,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Scissors,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import type { BaseText, OptionLetter, Question, QuestionResolution } from '../../types/study';
import { BaseTextPanel } from './BaseTextPanel';
import { ProgressiveHelp } from './ProgressiveHelp';

interface QuestionCardProps {
  question: Question;
  disciplineName: string;
  baseText: BaseText | null;
  resolution?: QuestionResolution;
  onResolve: (questionId: string, selected: OptionLetter) => void;
  onUnresolve: (questionId: string) => void;
  onClickTag: (tag: string) => void;
}

export function QuestionCard({
  question,
  disciplineName,
  baseText,
  resolution,
  onResolve,
  onUnresolve,
  onClickTag,
}: QuestionCardProps) {
  const [draftOption, setDraftOption] = useState<OptionLetter | null>(null);
  const [discarded, setDiscarded] = useState<Record<OptionLetter, boolean>>({
    A: false,
    B: false,
    C: false,
    D: false,
  });
  const [helpOpen, setHelpOpen] = useState(false);

  const isResolved = Boolean(resolution?.resolved);
  const activeSelection = isResolved ? resolution?.selectedOption ?? null : draftOption;
  const matchedAnswer = isResolved && activeSelection === question.gabarito;

  const handleToggleDiscard = (e: React.MouseEvent, letra: OptionLetter) => {
    e.stopPropagation();
    if (isResolved) return;
    setDiscarded((prev) => {
      const nextValue = !prev[letra];
      if (nextValue && draftOption === letra) {
        setDraftOption(null);
      }
      return { ...prev, [letra]: nextValue };
    });
  };

  const handleSelectOption = (letra: OptionLetter) => {
    if (isResolved) return;
    if (discarded[letra]) {
      setDiscarded((prev) => ({ ...prev, [letra]: false }));
    }
    setDraftOption(letra);
  };

  const handleConfirm = () => {
    if (!draftOption || isResolved) return;
    onResolve(question.id, draftOption);
  };

  const handleRetry = () => {
    setDraftOption(null);
    setDiscarded({ A: false, B: false, C: false, D: false });
    onUnresolve(question.id);
  };

  const enunciadoParagraphs = question.enunciado
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article
      aria-label={`Questão ${question.numero_no_bloco}`}
      className="rounded-3xl p-5 sm:p-7 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border shadow-sm animate-soft-fade"
    >
      {/* Top Meta Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-500/15 dark:bg-indigo-400/15 text-indigo-700 dark:text-indigo-300">
            Questão {question.numero_no_bloco}
          </span>
          <span className="text-xs font-semibold text-paper-muted dark:text-night-muted">
            {disciplineName}
          </span>
        </div>

        {isResolved && (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-200/75 dark:bg-night-elevated text-paper-muted dark:text-night-muted">
            <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
            Resolvida
          </span>
        )}
      </div>

      {/* Clickable Tags */}
      {question.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-5">
          {question.tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onClickTag(tag)}
              title={`Filtrar por "${tag}"`}
              className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-night-elevated text-paper-muted dark:text-night-muted hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
            >
              #{tag}
            </button>
          ))}
        </div>
      )}

      {/* Optional Shared Base Text */}
      {baseText && <BaseTextPanel baseText={baseText} />}

      {/* Question Prompt (Enunciado) */}
      <div className="space-y-3 mb-6 text-[16px] sm:text-[17px] leading-[1.7] font-medium text-paper-text dark:text-night-text">
        {enunciadoParagraphs.map((paragraph, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>

      {/* Alternatives A-D */}
      <div className="space-y-2.5" role="radiogroup" aria-label="Alternativas">
        {question.alternativas.map((alt) => {
          const isSelected = activeSelection === alt.letra;
          const isOptionCorrect = alt.letra === question.gabarito;
          const isDiscarded = !isResolved && discarded[alt.letra];

          let containerClasses =
            'border-paper-border dark:border-night-border bg-paper-bg/60 dark:bg-night-elevated/45 hover:border-indigo-400/60 dark:hover:border-indigo-400/50';
          let badgeClasses =
            'border-paper-border dark:border-night-border bg-paper-card dark:bg-night-card text-paper-text dark:text-night-text';

          if (!isResolved && isSelected) {
            containerClasses =
              'border-indigo-500 dark:border-indigo-400 bg-indigo-500/10 dark:bg-indigo-400/15 ring-1 ring-indigo-500/30';
            badgeClasses = 'border-indigo-500 bg-indigo-600 text-white';
          } else if (isResolved) {
            if (isOptionCorrect) {
              containerClasses =
                'border-emerald-500/70 dark:border-emerald-400/65 bg-emerald-500/10 dark:bg-emerald-500/15';
              badgeClasses = 'border-emerald-500 bg-emerald-600 text-white';
            } else if (isSelected && !isOptionCorrect) {
              containerClasses =
                'border-rose-500/70 dark:border-rose-400/65 bg-rose-500/10 dark:bg-rose-500/15';
              badgeClasses = 'border-rose-500 bg-rose-600 text-white';
            } else {
              containerClasses =
                'border-paper-border/60 dark:border-night-border/60 bg-paper-bg/30 dark:bg-night-elevated/25 opacity-60';
            }
          }

          return (
            <div
              key={alt.letra}
              onClick={() => handleSelectOption(alt.letra)}
              role="radio"
              aria-checked={isSelected}
              tabIndex={isResolved ? -1 : 0}
              onKeyDown={(e) => {
                if (!isResolved && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  handleSelectOption(alt.letra);
                }
              }}
              className={`group relative flex items-start gap-3 sm:gap-3.5 p-3.5 sm:p-4 rounded-2xl border transition-all ${
                isResolved ? 'cursor-default' : 'cursor-pointer'
              } ${containerClasses}`}
            >
              {/* Letter badge */}
              <span
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border text-xs sm:text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${badgeClasses}`}
              >
                {isResolved && isOptionCorrect ? (
                  <Check className="w-4 h-4" />
                ) : (
                  alt.letra
                )}
              </span>

              {/* Alternative text */}
              <p
                className={`flex-1 text-[15px] sm:text-[15.5px] leading-[1.65] text-paper-text/95 dark:text-night-text/95 transition-opacity ${
                  isDiscarded ? 'line-through opacity-45' : ''
                }`}
              >
                {alt.texto}
              </p>

              {/* Right-side status icon OR discrete strike/discard button */}
              <div className="shrink-0 mt-0.5 flex items-center">
                {!isResolved ? (
                  <button
                    type="button"
                    onClick={(e) => handleToggleDiscard(e, alt.letra)}
                    title={
                      isDiscarded
                        ? `Restaurar alternativa ${alt.letra}`
                        : `Riscar alternativa ${alt.letra}`
                    }
                    aria-label={
                      isDiscarded
                        ? `Restaurar alternativa ${alt.letra}`
                        : `Riscar alternativa ${alt.letra}`
                    }
                    aria-pressed={isDiscarded}
                    className={`p-1.5 rounded-lg transition-all ${
                      isDiscarded
                        ? 'text-amber-600 dark:text-amber-400 bg-amber-500/15 opacity-100'
                        : 'text-paper-muted/60 dark:text-night-muted/50 opacity-70 sm:opacity-35 sm:group-hover:opacity-100 hover:text-paper-text dark:hover:text-night-text hover:bg-slate-200/70 dark:hover:bg-slate-700/60'
                    }`}
                  >
                    <Scissors className="w-4 h-4" />
                  </button>
                ) : isOptionCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
                ) : isSelected ? (
                  <XCircle className="w-5 h-5 text-rose-500 dark:text-rose-400" />
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Feedback & Actions Row */}
      <div className="mt-6 pt-5 border-t border-paper-border/75 dark:border-night-border/75 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {!isResolved ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!draftOption}
              className="sm:w-auto px-5 py-3 sm:py-2.5 rounded-xl text-sm font-bold bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-300 dark:disabled:bg-slate-700/70 disabled:text-slate-500 dark:disabled:text-slate-400 text-white disabled:cursor-not-allowed transition-colors"
            >
              Conferir resposta
            </button>

            <button
              type="button"
              onClick={() => setHelpOpen((prev) => !prev)}
              aria-expanded={helpOpen}
              className={`inline-flex items-center justify-center gap-2 px-4 py-3 sm:py-2.5 rounded-xl text-sm font-semibold border transition-colors ${
                helpOpen
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                  : 'border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15 text-amber-800 dark:text-amber-300'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span>{helpOpen ? 'Ocultar ajuda' : 'Pedir uma ajuda'}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
            {/* Immediate didactic feedback */}
            <div className="flex items-center gap-2">
              {matchedAnswer ? (
                <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>Resposta correta!</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300">
                  <XCircle className="w-5 h-5 shrink-0" />
                  <span>Gabarito: letra {question.gabarito}</span>
                </div>
              )}
            </div>

            {/* Post-answer action buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setHelpOpen((prev) => !prev)}
                aria-expanded={helpOpen}
                className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  helpOpen
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-800 dark:text-amber-200'
                    : 'border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>{helpOpen ? 'Ocultar ajuda' : 'Dica guiada'}</span>
              </button>

              <button
                type="button"
                onClick={handleRetry}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-xl text-xs font-semibold border border-paper-border dark:border-night-border bg-paper-bg dark:bg-night-elevated text-paper-text dark:text-night-text hover:border-indigo-400/50 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refazer</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Progressive Help Panel */}
      <ProgressiveHelp
        ajudaMd={question.ajuda_md}
        isOpen={helpOpen}
        onToggle={() => setHelpOpen((prev) => !prev)}
      />
    </article>
  );
}
