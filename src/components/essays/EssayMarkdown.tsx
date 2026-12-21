import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

type MarkdownVariant = 'editorial' | 'lesson' | 'raiox';

interface EssayMarkdownProps {
  content: string;
  variant?: MarkdownVariant;
}

const editorialComponents: Components = {
  h3: ({ children }) => (
    <h4 className="text-[15.5px] font-bold text-paper-text dark:text-night-text mt-5 mb-2 first:mt-0">
      {children}
    </h4>
  ),
  h4: ({ children }) => (
    <h5 className="text-[14.5px] font-bold text-paper-text dark:text-night-text mt-4 mb-1.5 first:mt-0">
      {children}
    </h5>
  ),
  p: ({ children }) => (
    <p className="text-[15px] leading-[1.78] text-paper-text/90 dark:text-night-text/90 mb-3.5 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="space-y-2 my-3 pl-5 list-disc marker:text-indigo-500/80 dark:marker:text-indigo-400/80">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="space-y-2 my-3 pl-5 list-decimal marker:text-indigo-600 dark:marker:text-indigo-400 marker:font-semibold">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-[15px] leading-[1.72] text-paper-text/90 dark:text-night-text/90 pl-1">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-bold text-paper-text dark:text-night-text">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-paper-muted dark:text-night-muted">{children}</em>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-indigo-500/50 dark:border-indigo-400/50 pl-4 my-4 italic text-paper-muted dark:text-night-muted">
      {children}
    </blockquote>
  ),
};

const lessonComponents: Components = {
  h3: ({ children }) => (
    <h3 className="text-[17px] font-bold text-indigo-700 dark:text-indigo-300 mt-7 mb-3 first:mt-0 pb-2 border-b border-paper-border/70 dark:border-night-border/70 flex items-center gap-2.5">
      <span className="w-2 h-2 rounded-full bg-indigo-500 dark:bg-indigo-400 shrink-0" />
      <span>{children}</span>
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-[15.5px] font-bold text-paper-text dark:text-night-text mt-5 mb-2.5">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="text-[15.5px] leading-[1.78] text-paper-text/90 dark:text-night-text/90 mb-3.5 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="space-y-2.5 my-3.5 pl-5 list-disc marker:text-indigo-500/80 dark:marker:text-indigo-400/80">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="space-y-3 my-3.5 pl-5 list-decimal marker:text-indigo-600 dark:marker:text-indigo-400 marker:font-bold">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-[15px] leading-[1.74] text-paper-text/90 dark:text-night-text/90 pl-1 [&>ul]:mt-2.5 [&>ul]:mb-1">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-bold text-paper-text dark:text-slate-100">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-paper-text/85 dark:text-night-text/85">{children}</em>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-4 rounded-2xl border border-amber-500/30 dark:border-amber-400/25 bg-amber-50/75 dark:bg-amber-950/20 px-4 py-3.5 text-[14.5px] leading-[1.72] text-paper-text/90 dark:text-night-text/90 [&>p]:mb-0">
      {children}
    </blockquote>
  ),
  table: ({ children }) => (
    <div className="my-5 w-full overflow-x-auto rounded-2xl border border-paper-border dark:border-night-border bg-paper-bg/60 dark:bg-night-bg/60">
      <table className="w-full min-w-[540px] border-collapse text-left text-[13.5px] leading-relaxed">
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
    <th className="px-4 py-3 font-bold text-indigo-800 dark:text-indigo-200 align-top">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-3 text-paper-text/90 dark:text-night-text/90 align-top">
      {children}
    </td>
  ),
};

const raioxComponents: Components = {
  p: ({ children }) => (
    <p className="text-[14.5px] leading-[1.72] text-paper-text/90 dark:text-night-text/90 mb-2.5 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="space-y-2.5 pl-4 list-disc marker:text-emerald-600 dark:marker:text-emerald-400">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="space-y-2.5 pl-5 list-decimal marker:text-emerald-600 dark:marker:text-emerald-400 marker:font-semibold">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <li className="text-[14.5px] leading-[1.7] text-paper-text/90 dark:text-night-text/90 pl-1">
      {children}
    </li>
  ),
  strong: ({ children }) => (
    <strong className="font-bold text-emerald-950 dark:text-emerald-100">{children}</strong>
  ),
  em: ({ children }) => (
    <em className="italic text-paper-text/85 dark:text-night-text/85">{children}</em>
  ),
};

export function EssayMarkdown({ content, variant = 'editorial' }: EssayMarkdownProps) {
  const components =
    variant === 'lesson'
      ? lessonComponents
      : variant === 'raiox'
        ? raioxComponents
        : editorialComponents;

  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {content}
    </ReactMarkdown>
  );
}
