import { CheckCircle2, SearchX, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  OptionLetter,
  QuestionBank,
  QuestionResolution,
  StatusFilter,
} from '../../types/study';
import { normalizeSearchText } from '../../utils/text';
import { FilterPanel } from './FilterPanel';
import { PaginationBar } from './PaginationBar';
import { QuestionCard } from './QuestionCard';

const PAGE_SIZE = 10;

interface QuestionsModuleProps {
  bank: QuestionBank;
  resolvedMap: Record<string, QuestionResolution>;
  onResolveQuestion: (questionId: string, selected: OptionLetter) => void;
  onUnresolveQuestion: (questionId: string) => void;
}

export function QuestionsModule({
  bank,
  resolvedMap,
  onResolveQuestion,
  onUnresolveQuestion,
}: QuestionsModuleProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('unresolved');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  // Keeps cards resolved/unresolved during the current view visible until page/filter change or reload
  const [sessionPinnedIds, setSessionPinnedIds] = useState<Set<string>>(() => new Set());

  const disciplineMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const d of bank.disciplinas) {
      map[d.id] = d.nome;
    }
    return map;
  }, [bank.disciplinas]);

  // Overall progress across ALL questions in questoes.json
  const totalQuestions = bank.questoes.length;
  const totalResolved = useMemo(() => {
    let count = 0;
    for (const q of bank.questoes) {
      if (resolvedMap[q.id]?.resolved) count += 1;
    }
    return count;
  }, [bank.questoes, resolvedMap]);

  const progressPercent =
    totalQuestions > 0 ? Math.round((totalResolved / totalQuestions) * 100) : 0;

  // Step 1: Filter by discipline & keyword (preserving exact questoes.json order)
  const baseFilteredQuestions = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery.trim());

    return bank.questoes.filter((q) => {
      if (selectedDiscipline !== 'all' && q.disciplina_id !== selectedDiscipline) {
        return false;
      }

      if (normalizedQuery) {
        const baseText = q.texto_base_id ? bank.textos_base[q.texto_base_id]?.conteudo ?? '' : '';
        const searchable = normalizeSearchText(
          [
            q.id,
            `questao ${q.numero_no_bloco}`,
            q.enunciado,
            ...q.tags,
            ...q.alternativas.map((a) => a.texto),
            baseText,
          ].join(' ')
        );
        if (!searchable.includes(normalizedQuery)) {
          return false;
        }
      }

      return true;
    });
  }, [bank.questoes, bank.textos_base, selectedDiscipline, searchQuery]);

  // True live counts for Status buttons inside the filter panel
  const { unresolvedCount, resolvedCount } = useMemo(() => {
    let resolved = 0;
    for (const q of baseFilteredQuestions) {
      if (resolvedMap[q.id]?.resolved) resolved += 1;
    }
    return {
      resolvedCount: resolved,
      unresolvedCount: baseFilteredQuestions.length - resolved,
    };
  }, [baseFilteredQuestions, resolvedMap]);

  // Step 2: Apply status filter (respecting sessionPinnedIds so answered cards don't vanish mid-reading)
  const filteredQuestions = useMemo(() => {
    return baseFilteredQuestions.filter((q) => {
      const isResolved = Boolean(resolvedMap[q.id]?.resolved);
      if (statusFilter === 'unresolved') {
        return !isResolved || sessionPinnedIds.has(q.id);
      }
      return isResolved || sessionPinnedIds.has(q.id);
    });
  }, [baseFilteredQuestions, resolvedMap, statusFilter, sessionPinnedIds]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Strictly slice up to 10 questions per page in DOM
  const visibleQuestions = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredQuestions.slice(start, start + PAGE_SIZE);
  }, [filteredQuestions, safePage]);

  const hasCustomFilters =
    statusFilter !== 'unresolved' ||
    selectedDiscipline !== 'all' ||
    searchQuery.trim().length > 0;

  const resetSessionAndPage = () => {
    setSessionPinnedIds(new Set());
    setCurrentPage(1);
  };

  const handleChangeStatus = (nextStatus: StatusFilter) => {
    setStatusFilter(nextStatus);
    resetSessionAndPage();
  };

  const handleChangeDiscipline = (nextDiscipline: string) => {
    setSelectedDiscipline(nextDiscipline);
    resetSessionAndPage();
  };

  const handleChangeSearch = (nextSearch: string) => {
    setSearchQuery(nextSearch);
    resetSessionAndPage();
  };

  const handleClearFilters = () => {
    setStatusFilter('unresolved');
    setSelectedDiscipline('all');
    setSearchQuery('');
    resetSessionAndPage();
  };

  const handlePageChange = (nextPage: number) => {
    setSessionPinnedIds(new Set());
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResolve = (questionId: string, selected: OptionLetter) => {
    // Keep card visible in the current session when studying "Não resolvidas"
    if (statusFilter === 'unresolved') {
      setSessionPinnedIds((prev) => {
        const next = new Set(prev);
        next.add(questionId);
        return next;
      });
    }
    onResolveQuestion(questionId, selected);
  };

  const handleUnresolve = (questionId: string) => {
    // Keep card visible in the current session if redoing from "Resolvidas"
    if (statusFilter === 'resolved') {
      setSessionPinnedIds((prev) => {
        const next = new Set(prev);
        next.add(questionId);
        return next;
      });
    }
    onUnresolveQuestion(questionId);
  };

  const handleClickTag = (tag: string) => {
    setSearchQuery(tag);
    resetSessionAndPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5">
      {/* Lean Top Bar: Single Overall Progress Bar + On-Demand Filter Toggle */}
      <div className="flex items-center gap-3 sm:gap-4 rounded-2xl px-4 py-3 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border">
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold mb-1.5">
            <span className="text-paper-muted dark:text-night-muted truncate">
              Progresso geral
            </span>
            <span className="text-paper-text dark:text-night-text shrink-0">
              {totalResolved} de {totalQuestions} respondidas
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-700/70 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                totalQuestions > 0 && totalResolved === totalQuestions
                  ? 'bg-emerald-500 dark:bg-emerald-400'
                  : 'bg-indigo-500 dark:bg-indigo-400'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsFilterOpen((v) => !v)}
          aria-expanded={isFilterOpen}
          aria-label="Abrir ou fechar filtros"
          className={`relative inline-flex items-center gap-2 px-3 sm:px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-colors shrink-0 ${
            isFilterOpen
              ? 'border-indigo-500/45 bg-indigo-500/15 text-indigo-700 dark:text-indigo-200'
              : 'border-paper-border dark:border-night-border bg-paper-bg dark:bg-night-elevated text-paper-text dark:text-night-text hover:border-indigo-400/50'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filtros</span>
          {hasCustomFilters && (
            <span
              aria-label="Filtros ativos"
              className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-indigo-500 dark:bg-indigo-400 ring-2 ring-paper-card dark:ring-night-card"
            />
          )}
        </button>
      </div>

      {/* On-Demand Filter Panel (Hidden by Default) */}
      {isFilterOpen && (
        <FilterPanel
          disciplines={bank.disciplinas}
          statusFilter={statusFilter}
          onChangeStatus={handleChangeStatus}
          unresolvedCount={unresolvedCount}
          resolvedCount={resolvedCount}
          selectedDiscipline={selectedDiscipline}
          onChangeDiscipline={handleChangeDiscipline}
          searchQuery={searchQuery}
          onChangeSearch={handleChangeSearch}
          hasCustomFilters={hasCustomFilters}
          onClearFilters={handleClearFilters}
          onClose={() => setIsFilterOpen(false)}
        />
      )}

      {/* Empty States */}
      {filteredQuestions.length === 0 ? (
        <div className="rounded-3xl p-8 sm:p-10 text-center bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border animate-soft-fade">
          <div className="w-12 h-12 rounded-2xl mx-auto mb-4 bg-slate-100 dark:bg-night-elevated flex items-center justify-center text-paper-muted dark:text-night-muted">
            {statusFilter === 'unresolved' && !searchQuery && selectedDiscipline === 'all' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <SearchX className="w-6 h-6" />
            )}
          </div>
          <h2 className="text-base font-bold text-paper-text dark:text-night-text">
            {statusFilter === 'unresolved' && !searchQuery && selectedDiscipline === 'all'
              ? 'Todas as questões foram respondidas!'
              : 'Nenhuma questão encontrada'}
          </h2>
          <p className="mt-1.5 text-sm text-paper-muted dark:text-night-muted max-w-md mx-auto leading-relaxed">
            {statusFilter === 'unresolved' && !searchQuery && selectedDiscipline === 'all'
              ? 'Você concluiu todas as questões disponíveis. Abra os filtros para revisar as questões resolvidas.'
              : 'Ajuste os critérios no filtro ou limpe a busca para visualizar outras questões.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            {statusFilter === 'unresolved' && !searchQuery && selectedDiscipline === 'all' ? (
              <button
                type="button"
                onClick={() => handleChangeStatus('resolved')}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Ver questões resolvidas
              </button>
            ) : (
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Question Cards (Max 10 per page, strictly following questoes.json order) */}
          <div className="space-y-5">
            {visibleQuestions.map((question) => (
              <QuestionCard
                key={question.id}
                question={question}
                disciplineName={disciplineMap[question.disciplina_id] ?? 'Geral'}
                baseText={
                  question.texto_base_id ? bank.textos_base[question.texto_base_id] ?? null : null
                }
                resolution={resolvedMap[question.id]}
                onResolve={handleResolve}
                onUnresolve={handleUnresolve}
                onClickTag={handleClickTag}
              />
            ))}
          </div>

          {/* Pagination (10 questions per page) */}
          <PaginationBar
            currentPage={safePage}
            totalPages={totalPages}
            totalFiltered={filteredQuestions.length}
            onChangePage={handlePageChange}
          />
        </>
      )}
    </div>
  );
}
