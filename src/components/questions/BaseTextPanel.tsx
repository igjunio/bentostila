import { BookOpen, ChevronDown, ChevronUp, ZoomIn } from 'lucide-react';
import { useState } from 'react';
import type { BaseText } from '../../types/study';
import { ImageLightbox } from '../ImageLightbox';
import { QuestionMarkdown } from './QuestionMarkdown';

interface BaseTextPanelProps {
  baseText: BaseText;
}

export function BaseTextPanel({ baseText }: BaseTextPanelProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const imageUrl = baseText.imagem_src
    ? `${import.meta.env.BASE_URL}${baseText.imagem_src}`
    : null;
  const imageCaption = baseText.conteudo.trim()
    ? `Texto-base (${baseText.id}) — ${baseText.conteudo.trim()}`
    : `Texto-base (${baseText.id})`;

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
        <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-indigo-500/15 dark:border-indigo-400/15 space-y-3.5">
          {baseText.conteudo.trim() && (
            <QuestionMarkdown content={baseText.conteudo} variant="basetext" />
          )}

          {imageUrl && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={`Ampliar imagem de ${imageCaption}`}
                className="group block w-full rounded-xl p-2.5 sm:p-3.5 bg-paper-card/85 dark:bg-night-card/85 border border-indigo-500/20 dark:border-indigo-400/20 hover:border-indigo-400/60 transition-colors text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
              >
                <img
                  src={imageUrl}
                  alt={imageCaption}
                  loading="lazy"
                  className="w-full max-h-[420px] object-contain mx-auto rounded-lg bg-white transition-transform duration-200 group-hover:scale-[1.01]"
                />
                <span className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-paper-bg dark:bg-night-elevated text-paper-muted dark:text-night-muted border border-paper-border dark:border-night-border group-hover:text-indigo-600 dark:group-hover:text-indigo-300 group-hover:border-indigo-400/50 transition-colors">
                  <ZoomIn className="w-3.5 h-3.5" />
                  Toque para ampliar
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {lightboxOpen && imageUrl && (
        <ImageLightbox
          src={imageUrl}
          alt={imageCaption}
          caption={imageCaption}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </div>
  );
}
