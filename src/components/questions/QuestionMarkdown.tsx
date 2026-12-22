import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

type QuestionMarkdownVariant = 'prompt' | 'basetext';

interface QuestionMarkdownProps {
  content: string;
  variant?: QuestionMarkdownVariant;
}

function buildComponents(variant: QuestionMarkdownVariant): Components {
  const isPrompt = variant === 'prompt';
  const textClass = isPrompt
    ? 'text-[16px] sm:text-[17px] leading-[1.7] font-medium text-paper-text dark:text-night-text'
    : 'text-[15px] leading-[1.75] text-paper-text/90 dark:text-night-text/90';

  return {
    p: ({ children }) => (
      <p className={`${textClass} whitespace-pre-line mb-3 last:mb-0`}>{children}</p>
    ),
    ul: ({ children }) => (
      <ul className="space-y-1.5 my-2.5 pl-5 list-disc marker:text-indigo-500/80 dark:marker:text-indigo-400/80">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="space-y-1.5 my-2.5 pl-5 list-decimal marker:text-indigo-600 dark:marker:text-indigo-400 marker:font-semibold">
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className={`${textClass} whitespace-pre-line pl-1`}>{children}</li>
    ),
    strong: ({ children }) => (
      <strong className="font-bold text-paper-text dark:text-night-text">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    blockquote: ({ children }) => (
      <blockquote className="border-l-2 border-indigo-500/45 dark:border-indigo-400/45 pl-3.5 my-3 italic text-paper-muted dark:text-night-muted">
        {children}
      </blockquote>
    ),
    table: ({ children }) => (
      <div className="my-4 w-full overflow-x-auto rounded-xl border border-paper-border dark:border-night-border bg-paper-bg/70 dark:bg-night-elevated/55">
        <table className="w-full min-w-[320px] border-collapse text-left text-[13.5px] sm:text-[14px] leading-relaxed">
          {children}
        </table>
      </div>
    ),
    thead: ({ children }) => (
      <thead className="bg-indigo-500/10 dark:bg-indigo-400/15 border-b border-paper-border dark:border-night-border">
        {children}
      </thead>
    ),
    tbody: ({ children }) => (
      <tbody className="divide-y divide-paper-border/75 dark:divide-night-border/75">
        {children}
      </tbody>
    ),
    tr: ({ children }) => (
      <tr className="hover:bg-indigo-500/[0.04] dark:hover:bg-indigo-400/[0.05] transition-colors">
        {children}
      </tr>
    ),
    th: ({ children }) => (
      <th className="px-3.5 py-2.5 font-bold text-indigo-800 dark:text-indigo-200 align-top">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="px-3.5 py-2.5 font-medium text-paper-text/90 dark:text-night-text/90 align-top">
        {children}
      </td>
    ),
  };
}

const promptComponents = buildComponents('prompt');
const baseTextComponents = buildComponents('basetext');

export function QuestionMarkdown({ content, variant = 'prompt' }: QuestionMarkdownProps) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={variant === 'basetext' ? baseTextComponents : promptComponents}
    >
      {content}
    </ReactMarkdown>
  );
}
