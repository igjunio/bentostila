import { RotateCcw, Search, X } from 'lucide-react';
import type { Discipline, StatusFilter } from '../../types/study';

interface FilterPanelProps {
  disciplines: Discipline[];
  statusFilter: StatusFilter;
  onChangeStatus: (status: StatusFilter) => void;
  unresolvedCount: number;
  resolvedCount: number;
  selectedDiscipline: string;
  onChangeDiscipline: (id: string) => void;
  searchQuery: string;
  onChangeSearch: (query: string) => void;
  hasCustomFilters: boolean;
  onClearFilters: () => void;
  onClose: () => void;
}

export function FilterPanel({
  disciplines,
  statusFilter,
  onChangeStatus,
  unresolvedCount,
  resolvedCount,
  selectedDiscipline,
  onChangeDiscipline,
  searchQuery,
  onChangeSearch,
  hasCustomFilters,
  onClearFilters,
  onClose,
}: FilterPanelProps) {
  return (
    <section
      aria-label="Filtros de questões"
      className="rounded-2xl p-4 sm:p-5 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border space-y-4 animate-soft-fade"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-paper-muted dark:text-night-muted">
          Filtrar questões
        </span>
        <div className="flex items-center gap-2">
          {hasCustomFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpar filtros
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar filtros"
            className="p-1 rounded-lg text-paper-muted dark:text-night-muted hover:text-paper-text dark:hover:text-night-text hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Status: Não resolvidas vs Resolvidas */}
      <div>
        <span className="block text-xs font-semibold text-paper-muted dark:text-night-muted mb-2">
          Status
        </span>
        <div
          role="group"
          aria-label="Filtrar por status"
          className="grid grid-cols-2 gap-2"
        >
          <button
            type="button"
            onClick={() => onChangeStatus('unresolved')}
            aria-pressed={statusFilter === 'unresolved'}
            className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              statusFilter === 'unresolved'
                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border-indigo-500/40'
                : 'bg-paper-bg dark:bg-night-elevated text-paper-muted dark:text-night-muted border-paper-border dark:border-night-border hover:text-paper-text dark:hover:text-night-text'
            }`}
          >
            <span>Não resolvidas</span>
            <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10">
              {unresolvedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeStatus('resolved')}
            aria-pressed={statusFilter === 'resolved'}
            className={`flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
              statusFilter === 'resolved'
                ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-200 border-indigo-500/40'
                : 'bg-paper-bg dark:bg-night-elevated text-paper-muted dark:text-night-muted border-paper-border dark:border-night-border hover:text-paper-text dark:hover:text-night-text'
            }`}
          >
            <span>Resolvidas</span>
            <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10">
              {resolvedCount}
            </span>
          </button>
        </div>
      </div>

      {/* Discipline + Keyword Search */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="filter-discipline"
            className="block text-xs font-semibold text-paper-muted dark:text-night-muted mb-1.5"
          >
            Disciplina
          </label>
          <select
            id="filter-discipline"
            value={selectedDiscipline}
            onChange={(e) => onChangeDiscipline(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-paper-bg dark:bg-night-elevated border border-paper-border dark:border-night-border text-paper-text dark:text-night-text focus:outline-none focus:ring-2 focus:ring-indigo-500/40 truncate"
          >
            <option value="all">Todas</option>
            {disciplines.map((d) => (
              <option key={d.id} value={d.id}>
                {d.nome}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-keyword"
            className="block text-xs font-semibold text-paper-muted dark:text-night-muted mb-1.5"
          >
            Palavra-chave
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-paper-muted dark:text-night-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="filter-keyword"
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="Enunciado, texto-base ou tag..."
              className="w-full pl-9 pr-8 py-2.5 rounded-xl text-xs sm:text-sm bg-paper-bg dark:bg-night-elevated border border-paper-border dark:border-night-border text-paper-text dark:text-night-text placeholder:text-paper-muted/75 dark:placeholder:text-night-muted/75 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Limpar palavra-chave"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-paper-muted hover:text-paper-text dark:text-night-muted dark:hover:text-night-text"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
