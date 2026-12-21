import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalFiltered: number;
  onChangePage: (page: number) => void;
}

export function PaginationBar({
  currentPage,
  totalPages,
  totalFiltered,
  onChangePage,
}: PaginationBarProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="rounded-2xl px-3.5 sm:px-4 py-3 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex items-center justify-between lg:justify-start gap-2.5 text-xs font-semibold">
        <span className="text-paper-text dark:text-night-text">
          Página {currentPage} de {totalPages}
        </span>
        <span className="text-paper-muted dark:text-night-muted">
          · {totalFiltered} {totalFiltered === 1 ? 'questão' : 'questões'}
        </span>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between lg:justify-end gap-2 sm:gap-1.5 min-w-0">
          {/* Mobile Prev/Next Row + Desktop Prev Button */}
          <div className="flex items-center justify-between gap-2 sm:contents">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onChangePage(currentPage - 1)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold border border-paper-border dark:border-night-border text-paper-text dark:text-night-text disabled:opacity-40 disabled:cursor-not-allowed hover:border-indigo-400/50 transition-colors shrink-0 sm:order-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Anterior
            </button>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onChangePage(currentPage + 1)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-semibold border border-paper-border dark:border-night-border text-paper-text dark:text-night-text disabled:opacity-40 disabled:cursor-not-allowed hover:border-indigo-400/50 transition-colors shrink-0 sm:order-3"
            >
              Próxima
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Page Number Buttons (wraps safely if needed, never overflows horizontally) */}
          <div className="flex flex-wrap items-center justify-center gap-1 sm:order-2 min-w-0">
            {pages.map((page) => {
              const isEdge = page === 1 || page === totalPages;
              const isNear = Math.abs(page - currentPage) <= 1;
              if (totalPages > 5 && !isEdge && !isNear) {
                if (page === 2 || page === totalPages - 1) {
                  return (
                    <span
                      key={page}
                      className="px-1 text-xs text-paper-muted dark:text-night-muted select-none"
                    >
                      …
                    </span>
                  );
                }
                return null;
              }

              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => onChangePage(page)}
                  aria-current={page === currentPage ? 'page' : undefined}
                  className={`w-8 h-8 rounded-xl text-xs font-bold transition-colors shrink-0 ${
                    page === currentPage
                      ? 'bg-indigo-600 text-white'
                      : 'text-paper-muted dark:text-night-muted hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {page}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
