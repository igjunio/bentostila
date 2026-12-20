import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import type { BaseText } from '../../types/study';

interface BaseTextPanelProps {
  baseText: BaseText;
}

export function BaseTextPanel({ baseText }: BaseTextPanelProps) {
  const [isOpen, setIsOpen] = useState(true);

  const paragraphs = baseText.conteudo
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="mb-5 rounded-2xl border border-indigo-500/20 dark:border-indigo-400/20 bg-indigo-50/50 dark:bg-indigo-950/20 overflow-hidden">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left hover:bg-indigo-500/5 transition-colors"
      >
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          <BookOpen className="w-4 h-4 shrink-0" />
          Texto-base
          <span className="font-semibold normal-case tracking-normal text-paper-muted dark:text-night-muted">
            ({baseText.id})
          </span>
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 shrink-0">
          {isOpen ? (
            <>
              Ocultar texto-base
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              Mostrar texto-base
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </span>
      </button>

      {isOpen && (
        <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-indigo-500/15 dark:border-indigo-400/15 space-y-3 text-[15px] leading-[1.75] text-paper-text/90 dark:text-night-text/90">
          {paragraphs.map((paragraph, idx) => (
            <p key={idx} className="indent-0 whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
