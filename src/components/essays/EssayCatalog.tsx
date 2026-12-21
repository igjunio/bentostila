import {
  Award,
  BookOpen,
  ChevronRight,
  FileText,
  Image as ImageIcon,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { EssayProposal } from '../../types/essay';
import { normalizeSearchText } from '../../utils/text';

interface EssayCatalogProps {
  essays: EssayProposal[];
  onSelectEssay: (essayId: string) => void;
}

export function EssayCatalog({ essays, onSelectEssay }: EssayCatalogProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');

  // Extract unique genres dynamically across all proposals
  const availableGenres = useMemo(() => {
    const map = new Map<string, string>();
    for (const essay of essays) {
      for (const prop of essay.propostas) {
        const key = normalizeSearchText(prop.genero.trim());
        if (key && !map.has(key)) {
          map.set(key, prop.genero.trim());
        }
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [essays]);

  const filteredEssays = useMemo(() => {
    const normalizedQuery = normalizeSearchText(searchQuery.trim());

    return essays.filter((essay) => {
      if (selectedGenre !== 'all') {
        const matchesGenre = essay.propostas.some(
          (p) => normalizeSearchText(p.genero.trim()) === selectedGenre
        );
        if (!matchesGenre) return false;
      }

      if (normalizedQuery) {
        const searchable = normalizeSearchText(
          [
            `redacao ${essay.numero}`,
            essay.titulo_curto,
            essay.tema,
            essay.eixo_tematico,
            ...essay.tags,
            ...essay.propostas.map((p) => `${p.codigo} ${p.genero}`),
            ...essay.coletaneas.map((c) => c.titulo),
          ].join(' ')
        );
        if (!searchable.includes(normalizedQuery)) return false;
      }

      return true;
    });
  }, [essays, searchQuery, selectedGenre]);

  const hasCustomFilters = searchQuery.trim().length > 0 || selectedGenre !== 'all';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedGenre('all');
  };

  const totalCount = essays.length;
  const filteredCount = filteredEssays.length;
  const counterLabel = hasCustomFilters
    ? `${filteredCount} de ${totalCount} ${totalCount === 1 ? 'proposta' : 'propostas'}`
    : `${totalCount} ${totalCount === 1 ? 'proposta disponível' : 'propostas disponíveis'}`;

  return (
    <div className="space-y-5 animate-soft-fade">
      {/* Lean Top Bar matching QuestionsModule */}
      <div className="flex items-center justify-between gap-3 sm:gap-4 rounded-2xl px-4 py-3 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-paper-muted dark:text-night-muted">
            Módulo de Redação
          </p>
          <p className="text-sm font-bold text-paper-text dark:text-night-text truncate mt-0.5">
            {counterLabel}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsFilterOpen((v) => !v)}
          aria-expanded={isFilterOpen}
          aria-label="Abrir ou fechar filtros de redação"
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
        <section
          aria-label="Filtros de propostas de redação"
          className="rounded-2xl p-4 sm:p-5 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border space-y-4 animate-soft-fade"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-paper-muted dark:text-night-muted">
              Filtrar propostas
            </span>
            <div className="flex items-center gap-2">
              {hasCustomFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Limpar filtros
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                aria-label="Fechar filtros"
                className="p-1 rounded-lg text-paper-muted dark:text-night-muted hover:text-paper-text dark:hover:text-night-text hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="essay-filter-keyword"
                className="block text-xs font-semibold text-paper-muted dark:text-night-muted mb-1.5"
              >
                Palavra-chave
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-paper-muted dark:text-night-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="essay-filter-keyword"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tema, eixo ou palavra-chave..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-xl text-xs sm:text-sm bg-paper-bg dark:bg-night-elevated border border-paper-border dark:border-night-border text-paper-text dark:text-night-text placeholder:text-paper-muted/75 dark:placeholder:text-night-muted/75 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-md text-paper-muted hover:text-paper-text dark:text-night-muted dark:hover:text-night-text"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="essay-filter-genre"
                className="block text-xs font-semibold text-paper-muted dark:text-night-muted mb-1.5"
              >
                Gênero textual
              </label>
              <select
                id="essay-filter-genre"
                value={selectedGenre}
                onChange={(e) => setSelectedGenre(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-paper-bg dark:bg-night-elevated border border-paper-border dark:border-night-border text-paper-text dark:text-night-text focus:outline-none focus:ring-2 focus:ring-indigo-500/40 truncate"
              >
                <option value="all">Todos os gêneros</option>
                {availableGenres.map((genre) => (
                  <option key={genre.key} value={genre.key}>
                    {genre.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      )}

      {/* Empty State */}
      {filteredEssays.length === 0 ? (
        <div className="rounded-3xl p-8 sm:p-10 text-center bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border animate-soft-fade">
          <div className="w-12 h-12 rounded-2xl mx-auto mb-4 bg-slate-100 dark:bg-night-elevated flex items-center justify-center text-paper-muted dark:text-night-muted">
            <SearchX className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-paper-text dark:text-night-text">
            Nenhuma proposta encontrada
          </h2>
          <p className="mt-1.5 text-sm text-paper-muted dark:text-night-muted max-w-md mx-auto leading-relaxed">
            Ajuste os critérios de busca ou limpe os filtros para ver todas as propostas de redação.
          </p>
          {hasCustomFilters && (
            <div className="mt-5">
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
              >
                Limpar filtros
              </button>
            </div>
          )}
        </div>
      ) : (
        /* Responsive Card Grid: 1 col mobile, 2 cols wide screens */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {filteredEssays.map((essay) => {
            const totalColetaneas = essay.coletaneas.length;
            const imageCount = essay.coletaneas.filter((c) => c.tipo === 'imagem').length;
            const hasAjuda = essay.ajuda_md.trim().length > 0;
            const totalExemplos = essay.exemplos.length;

            return (
              <button
                key={essay.id}
                type="button"
                onClick={() => onSelectEssay(essay.id)}
                className="group text-left w-full flex flex-col justify-between rounded-3xl p-5 sm:p-6 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border hover:border-indigo-400/65 dark:hover:border-indigo-400/50 hover:shadow-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
              >
                <div>
                  {/* Top Row: Badge Redação #N + Eixo Temático */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-indigo-500/12 dark:bg-indigo-400/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 dark:border-indigo-400/25">
                        Redação #{essay.numero}
                      </span>
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-night-elevated text-paper-muted dark:text-night-muted border border-paper-border/70 dark:border-night-border/70 truncate">
                        {essay.eixo_tematico}
                      </span>
                    </div>

                    <ChevronRight className="w-4 h-4 text-paper-muted/70 dark:text-night-muted/70 group-hover:text-indigo-500 dark:group-hover:text-indigo-300 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>

                  {/* Main Title */}
                  <h2 className="text-[18px] sm:text-[19px] font-bold leading-snug tracking-tight text-paper-text dark:text-night-text group-hover:text-indigo-700 dark:group-hover:text-indigo-200 transition-colors">
                    {essay.titulo_curto}
                  </h2>

                  {/* Genre Pills */}
                  {essay.propostas.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {essay.propostas.map((proposta) => (
                        <span
                          key={proposta.codigo}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-paper-bg dark:bg-night-elevated text-paper-text/90 dark:text-night-text/90 border border-paper-border/80 dark:border-night-border/80"
                        >
                          <span className="font-bold text-indigo-600 dark:text-indigo-300">
                            {proposta.codigo}
                          </span>
                          <span className="text-paper-muted/60 dark:text-night-muted/60">·</span>
                          <span>{proposta.genero}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Compact Package Summary Footer */}
                <div className="mt-5 pt-4 border-t border-paper-border/70 dark:border-night-border/70 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-paper-muted dark:text-night-muted">
                  <span className="inline-flex items-center gap-1.5">
                    {imageCount > 0 ? (
                      <ImageIcon className="w-3.5 h-3.5 text-indigo-500/80 dark:text-indigo-400/80 shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-indigo-500/80 dark:text-indigo-400/80 shrink-0" />
                    )}
                    <span>
                      {totalColetaneas} {totalColetaneas === 1 ? 'coletânea' : 'coletâneas'}
                      {imageCount > 0 && (
                        <span className="text-paper-muted/80 dark:text-night-muted/80">
                          {' '}
                          ({imageCount} {imageCount === 1 ? 'imagem' : 'imagens'})
                        </span>
                      )}
                    </span>
                  </span>

                  {hasAjuda && (
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-amber-600/85 dark:text-amber-400/85 shrink-0" />
                      <span>Aula guiada</span>
                    </span>
                  )}

                  {totalExemplos > 0 && (
                    <span className="inline-flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-emerald-600/85 dark:text-emerald-400/85 shrink-0" />
                      <span>
                        {totalExemplos}{' '}
                        {totalExemplos === 1 ? 'exemplo nota 10' : 'exemplos nota 10'}
                      </span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
