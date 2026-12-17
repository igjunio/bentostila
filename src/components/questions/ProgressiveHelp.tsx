import { ChevronDown, ChevronRight, Eye, Lightbulb, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { parseProgressiveHelp } from '../../utils/helpParser';

interface ProgressiveHelpProps {
  ajudaMd: string;
  isOpen: boolean;
  onToggle: () => void;
}

const markdownComponents: Components = {
  h3: ({ children }) => (
    <h4 className="text-[15px] font-bold text-amber-800 dark:text-amber-300 mt-4 mb-2 first:mt-0 flex items-center gap-2">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400 shrink-0" />
      <span>{children}</span>
    </h4>
  ),
  p: ({ children }) => (
    <p className="text-[15px] leading-[1.7] text-paper-text/90 dark:text-night-text/90 mb-3 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="space-y-2 my-2.5 pl-4 list-disc marker:text-amber-500/80 dark:marker:text-amber-400/80">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="space-y-2 my-2.5 pl-5 list-decimal marker:text-amber-600 dark:marker:text-amber-400 marker:font-semibold">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-[15px] leading-[1.68] text-paper-text/90 dark:text-night-text/90 pl-1">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-bold text-paper-text dark:text-amber-100">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-paper-text/85 dark:text-night-text/85">{children}</em>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-amber-500/50 pl-3.5 my-3 italic text-paper-muted dark:text-night-muted">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="my-3.5 w-full overflow-x-auto rounded-xl border border-amber-500/25 dark:border-amber-400/20 bg-paper-card/85 dark:bg-night-card/70">
      <table className="w-full min-w-[420px] border-collapse text-left text-[13.5px] leading-relaxed">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-amber-100/70 dark:bg-amber-900/25 border-b border-amber-500/25 dark:border-amber-400/20">
      {children}
    </thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-amber-500/15 dark:divide-amber-400/15">{children}</tbody>
  ),
  tr: ({ children }) => (
    <tr className="hover:bg-amber-500/5 dark:hover:bg-amber-400/5 transition-colors">
      {children}
    </tr>
  ),
  th: ({ children }) => (
    <th className="px-3.5 py-2.5 font-bold text-amber-900 dark:text-amber-200 align-top">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3.5 py-2.5 text-paper-text/90 dark:text-night-text/90 align-top">
      {children}
    </td>
  ),
};

export function ProgressiveHelp({ ajudaMd, isOpen, onToggle }: ProgressiveHelpProps) {
  const parsed = useMemo(() => parseProgressiveHelp(ajudaMd), [ajudaMd]);
  const [visibleSteps, setVisibleSteps] = useState(1);

  if (!isOpen) return null;

  const totalSteps = parsed.sections.length;
  const shownSections = parsed.hasSteps ? parsed.sections.slice(0, visibleSteps) : [];
  const hasMoreSteps = parsed.hasSteps && visibleSteps < totalSteps;

  return (
    <div className="mt-5 rounded-2xl border border-amber-500/30 dark:border-amber-400/25 bg-amber-50/75 dark:bg-amber-950/20 overflow-hidden animate-soft-fade">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-amber-500/20 dark:border-amber-400/15 bg-amber-100/50 dark:bg-amber-900/15">
        <div className="flex items-center gap-2 min-w-0">
          <Lightbulb className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 truncate">
            Dica guiada
          </span>
          {parsed.hasSteps && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-800 dark:text-amber-200 shrink-0">
              Passo {Math.min(visibleSteps, totalSteps)} de {totalSteps}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex items-center gap-1 text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline shrink-0"
        >
          Recolher
          <ChevronDown className="w-3.5 h-3.5 rotate-180" />
        </button>
      </div>

      {/* Content */}
      <div className="px-4 sm:px-5 py-4 space-y-4">
        {parsed.intro && (
          <div>
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {parsed.intro}
            </ReactMarkdown>
          </div>
        )}

        {parsed.hasSteps ? (
          <div className="space-y-4">
            {shownSections.map((section, idx) => (
              <div
                key={section.title + idx}
                className="pt-3.5 border-t border-amber-500/15 dark:border-amber-400/15 first:pt-0 first:border-t-0 animate-soft-fade"
              >
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {section.raw}
                </ReactMarkdown>
              </div>
            ))}
          </div>
        ) : (
          !parsed.intro && (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {ajudaMd}
            </ReactMarkdown>
          )
        )}

        {/* Progressive step controls */}
        {parsed.hasSteps && (
          <div className="pt-3 border-t border-amber-500/20 dark:border-amber-400/15 flex flex-wrap items-center justify-between gap-2.5">
            {hasMoreSteps ? (
              <>
                <button
                  type="button"
                  onClick={() => setVisibleSteps((s) => Math.min(totalSteps, s + 1))}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 border border-amber-500/35 transition-colors"
                >
                  <span>Revelar próximo passo</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setVisibleSteps(totalSteps)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-amber-800/90 dark:text-amber-300/90 hover:bg-amber-500/10 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Ver ajuda completa</span>
                </button>
              </>
            ) : (
              <div className="flex items-center justify-between w-full gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800/80 dark:text-amber-300/80">
                  <Sparkles className="w-3.5 h-3.5" />
                  Ajuda completa exibida — sem entrega do gabarito
                </span>
                {totalSteps > 1 && (
                  <button
                    type="button"
                    onClick={() => setVisibleSteps(1)}
                    className="text-xs font-semibold text-amber-800 dark:text-amber-300 hover:underline shrink-0"
                  >
                    Voltar ao passo 1
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
