import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Info,
  Lightbulb,
  PenLine,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { EssayCollectionItem, EssayProposal } from '../../types/essay';
import { EssayMarkdown } from './EssayMarkdown';
import { ImageLightbox } from '../ImageLightbox';

type ReaderTab = 'proposta' | 'aula' | 'exemplos';

interface EssayReaderProps {
  essay: EssayProposal;
  onBack: () => void;
}

interface LightboxState {
  src: string;
  alt: string;
  caption: string;
}

function CollectionTextCard({ item }: { item: EssayCollectionItem }) {
  const isLong = (item.conteudo_md?.length ?? 0) > 900;
  const [expanded, setExpanded] = useState(true);

  return (
    <article className="rounded-2xl bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border overflow-hidden">
      <div className="flex items-start sm:items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-paper-border/70 dark:border-night-border/70 bg-paper-bg/60 dark:bg-night-elevated/45">
        <div className="min-w-0">
          <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
            Coletânea {item.numero}
          </span>
          <h4 className="text-[15.5px] font-bold text-paper-text dark:text-night-text leading-snug mt-0.5">
            {item.titulo}
          </h4>
        </div>

        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-paper-muted dark:text-night-muted hover:text-paper-text dark:hover:text-night-text hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors shrink-0"
          >
            <span>{expanded ? 'Recolher' : 'Ler texto'}</span>
            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      {expanded && item.conteudo_md && (
        <div className="px-4 sm:px-6 py-4 sm:py-5 animate-soft-fade">
          <EssayMarkdown content={item.conteudo_md} variant="editorial" />
        </div>
      )}
    </article>
  );
}

function EssaySheetBody({ textoMd }: { textoMd: string }) {
  const blocks = useMemo(
    () =>
      textoMd
        .split(/\n\s*\n/)
        .map((block) => block.trim())
        .filter(Boolean),
    [textoMd]
  );

  if (blocks.length === 0) return null;

  // Check if the final block is an italicized signature (e.g. *Um(a) docente...*)
  const lastBlock = blocks[blocks.length - 1];
  const hasStyledSignature =
    blocks.length > 1 && lastBlock.startsWith('*') && lastBlock.endsWith('*') && !lastBlock.startsWith('**');

  const bodyBlocks = hasStyledSignature ? blocks.slice(0, -1) : blocks;
  const signatureText = hasStyledSignature ? lastBlock.slice(1, -1).trim() : null;

  return (
    <div className="space-y-4">
      {bodyBlocks.map((block, index) => {
        // Short opening/closing conventions (date, salutation, farewell) render cleanly without heavy indentation
        const isMetaLine = block.length < 75 && (index <= 1 || index === bodyBlocks.length - 1);
        return (
          <p
            key={index}
            className={`text-[15.5px] sm:text-[16px] leading-[1.85] text-paper-text/95 dark:text-night-text/95 ${
              isMetaLine ? 'font-medium text-paper-text/85 dark:text-night-text/85' : ''
            }`}
          >
            {block}
          </p>
        );
      })}

      {signatureText && (
        <div className="pt-4 mt-2 border-t border-paper-border/65 dark:border-night-border/65">
          <p className="text-[14.5px] italic font-medium text-paper-muted dark:text-night-muted text-right leading-relaxed">
            {signatureText}
          </p>
        </div>
      )}
    </div>
  );
}

export function EssayReader({ essay, onBack }: EssayReaderProps) {
  const [activeTab, setActiveTab] = useState<ReaderTab>('proposta');
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [selectedExampleIndex, setSelectedExampleIndex] = useState(0);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const safeExampleIndex = Math.min(selectedExampleIndex, Math.max(0, essay.exemplos.length - 1));
  const currentExample = essay.exemplos[safeExampleIndex] ?? null;

  const tabs: Array<{ id: ReaderTab; label: string; shortLabel: string; icon: typeof FileText }> = [
    {
      id: 'proposta',
      label: 'Proposta & Coletânea',
      shortLabel: 'Proposta',
      icon: FileText,
    },
    {
      id: 'aula',
      label: 'Aula (Ajuda)',
      shortLabel: 'Aula',
      icon: Lightbulb,
    },
    {
      id: 'exemplos',
      label: 'Exemplos Nota 10',
      shortLabel: 'Exemplos',
      icon: Award,
    },
  ];

  return (
    <div className="space-y-5 animate-soft-fade">
      {/* Clean Top Bar: Back Button + Proposal Title */}
      <div className="rounded-2xl px-4 py-3.5 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-paper-border dark:border-night-border bg-paper-bg dark:bg-night-elevated text-paper-text dark:text-night-text hover:border-indigo-400/50 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar</span>
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] font-bold text-indigo-600 dark:text-indigo-300">
            <span>Redação #{essay.numero}</span>
            <span className="text-paper-muted/50 dark:text-night-muted/50">•</span>
            <span className="text-paper-muted dark:text-night-muted font-semibold truncate">
              {essay.eixo_tematico}
            </span>
          </div>
          <h1 className="text-sm sm:text-base font-bold text-paper-text dark:text-night-text truncate mt-0.5">
            {essay.titulo_curto}
          </h1>
        </div>
      </div>

      {/* 3 Clean Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Seções da proposta de redação"
        className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-bold transition-all ${
                isActive
                  ? 'bg-indigo-500/14 dark:bg-indigo-400/18 text-indigo-700 dark:text-indigo-200 shadow-sm'
                  : 'text-paper-muted dark:text-night-muted hover:text-paper-text dark:hover:text-night-text hover:bg-slate-100/70 dark:hover:bg-night-elevated/60'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline truncate">{tab.label}</span>
              <span className="sm:hidden truncate">{tab.shortLabel}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Proposta & Coletânea */}
      {activeTab === 'proposta' && (
        <div role="tabpanel" className="space-y-6 animate-soft-fade">
          {/* Official Theme Highlight Card */}
          <section className="rounded-3xl p-5 sm:p-7 bg-gradient-to-br from-indigo-500/[0.08] via-paper-card to-paper-card dark:from-indigo-500/[0.12] dark:via-night-card dark:to-night-card border border-indigo-500/25 dark:border-indigo-400/25">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                <Sparkles className="w-3.5 h-3.5" />
                Tema oficial
              </span>
            </div>
            <h2 className="text-lg sm:text-[21px] font-extrabold leading-snug tracking-tight text-paper-text dark:text-night-text">
              {essay.tema}
            </h2>
          </section>

          {/* Discreet Collapsible Instructions (Closed by Default) */}
          <section className="rounded-2xl bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border overflow-hidden">
            <button
              type="button"
              onClick={() => setInstructionsOpen((v) => !v)}
              aria-expanded={instructionsOpen}
              className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left hover:bg-slate-100/60 dark:hover:bg-night-elevated/50 transition-colors"
            >
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-paper-muted dark:text-night-muted">
                <Info className="w-4 h-4 text-indigo-500 dark:text-indigo-400 shrink-0" />
                Instruções da banca
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-300 shrink-0">
                {instructionsOpen ? (
                  <>
                    Ocultar
                    <ChevronUp className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Ver instruções
                    <ChevronDown className="w-4 h-4" />
                  </>
                )}
              </span>
            </button>

            {instructionsOpen && (
              <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-paper-border/70 dark:border-night-border/70 animate-soft-fade">
                <p className="text-[14.5px] leading-[1.75] text-paper-text/90 dark:text-night-text/90 pt-2">
                  {essay.instrucoes}
                </p>
              </div>
            )}
          </section>

          {/* Coletâneas Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between gap-2 px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-paper-muted dark:text-night-muted flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                Coletâneas ({essay.coletaneas.length})
              </h3>
            </div>

            <div className="space-y-4">
              {essay.coletaneas.map((item) => {
                if (item.tipo === 'imagem' && item.imagem_src) {
                  const resolvedSrc = `${import.meta.env.BASE_URL}${item.imagem_src}`;
                  const caption =
                    item.titulo && item.titulo !== `Coletânea ${item.numero}`
                      ? `Coletânea ${item.numero} — ${item.titulo}`
                      : `Coletânea ${item.numero}`;

                  return (
                    <article
                      key={item.numero}
                      className="rounded-2xl bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border overflow-hidden"
                    >
                      <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 border-b border-paper-border/70 dark:border-night-border/70 bg-paper-bg/60 dark:bg-night-elevated/45">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                          {caption}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-paper-muted dark:text-night-muted">
                          <ZoomIn className="w-3.5 h-3.5" />
                          Toque para ampliar
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setLightbox({
                            src: resolvedSrc,
                            alt: caption,
                            caption,
                          })
                        }
                        aria-label={`Ampliar imagem da ${caption}`}
                        className="group relative block w-full p-3 sm:p-5 bg-slate-100/60 dark:bg-night-bg/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500/50"
                      >
                        <img
                          src={resolvedSrc}
                          alt={caption}
                          loading="lazy"
                          className="w-full max-h-[460px] object-contain mx-auto rounded-xl border border-paper-border/60 dark:border-night-border/60 bg-white dark:bg-night-card transition-transform duration-200 group-hover:scale-[1.01]"
                        />
                        <span className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-paper-card/90 dark:bg-night-card/90 text-paper-muted dark:text-night-muted border border-paper-border dark:border-night-border group-hover:text-indigo-600 dark:group-hover:text-indigo-300 group-hover:border-indigo-400/50 transition-colors">
                          <ZoomIn className="w-3.5 h-3.5" />
                          Toque para ampliar em tela cheia
                        </span>
                      </button>
                    </article>
                  );
                }

                return <CollectionTextCard key={item.numero} item={item} />;
              })}
            </div>
          </section>

          {/* Propostas de Redação Section */}
          <section className="space-y-4 pt-2">
            <div className="flex items-center justify-between gap-2 px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-paper-muted dark:text-night-muted flex items-center gap-2">
                <PenLine className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                Propostas de Redação ({essay.propostas.length})
              </h3>
            </div>

            <div className="space-y-4">
              {essay.propostas.map((proposta) => (
                <article
                  key={proposta.codigo}
                  className="rounded-3xl p-5 sm:p-6 bg-paper-card dark:bg-night-card border border-indigo-500/20 dark:border-indigo-400/20"
                >
                  <div className="flex items-center gap-3 mb-4 pb-3 border-b border-paper-border/70 dark:border-night-border/70">
                    <span className="w-8 h-8 rounded-xl bg-indigo-500/15 dark:bg-indigo-400/18 text-indigo-700 dark:text-indigo-200 font-extrabold text-sm flex items-center justify-center shrink-0">
                      {proposta.codigo}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                        Proposta {proposta.codigo}
                      </span>
                      <h4 className="text-base sm:text-[17px] font-bold text-paper-text dark:text-night-text leading-snug">
                        {proposta.genero}
                      </h4>
                    </div>
                  </div>

                  <EssayMarkdown content={proposta.descricao_md} variant="editorial" />
                </article>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Aula (Ajuda) */}
      {activeTab === 'aula' && (
        <section
          role="tabpanel"
          className="rounded-3xl p-5 sm:p-7 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border animate-soft-fade"
        >
          <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-paper-border/75 dark:border-night-border/75">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 dark:bg-amber-400/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Aula guiada
              </span>
              <h2 className="text-base sm:text-lg font-bold text-paper-text dark:text-night-text">
                Como estruturar uma redação nota 10
              </h2>
            </div>
          </div>

          <EssayMarkdown content={essay.ajuda_md} variant="lesson" />
        </section>
      )}

      {/* TAB 3: Exemplos Nota 10 */}
      {activeTab === 'exemplos' && (
        <div role="tabpanel" className="space-y-5 animate-soft-fade">
          {/* Pill Selector when there is more than 1 example */}
          {essay.exemplos.length > 1 && (
            <div
              role="group"
              aria-label="Selecionar exemplo de redação"
              className="flex flex-wrap gap-2"
            >
              {essay.exemplos.map((ex, idx) => {
                const isSelected = idx === safeExampleIndex;
                return (
                  <button
                    key={ex.numero}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedExampleIndex(idx)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold border transition-all ${
                      isSelected
                        ? 'bg-indigo-500/15 dark:bg-indigo-400/18 text-indigo-700 dark:text-indigo-200 border-indigo-500/40 dark:border-indigo-400/40'
                        : 'bg-paper-card dark:bg-night-card text-paper-muted dark:text-night-muted border-paper-border dark:border-night-border hover:text-paper-text dark:hover:text-night-text hover:border-indigo-400/40'
                    }`}
                  >
                    <span>Exemplo {ex.numero}</span>
                    <span className="opacity-50">·</span>
                    <span>{ex.genero}</span>
                  </button>
                );
              })}
            </div>
          )}

          {currentExample ? (
            <>
              {/* Reading Sheet Card ("Folha de leitura") */}
              <article
                key={currentExample.numero}
                className="rounded-3xl p-6 sm:p-8 bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border shadow-sm animate-soft-fade"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-paper-border/75 dark:border-night-border/75">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/12 dark:bg-indigo-400/15 text-indigo-700 dark:text-indigo-300">
                      Proposta {currentExample.proposta_codigo}
                    </span>
                    <span className="text-xs font-semibold text-paper-muted dark:text-night-muted">
                      {currentExample.genero}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 px-2.5 py-1 rounded-full bg-emerald-500/12 dark:bg-emerald-400/15">
                    <Award className="w-3.5 h-3.5" />
                    Modelo nota 10
                  </span>
                </div>

                {/* Essay Title */}
                <h2 className="text-xl sm:text-[23px] font-extrabold leading-snug tracking-tight text-paper-text dark:text-night-text mb-6">
                  {currentExample.titulo}
                </h2>

                {/* Essay Prose Body */}
                <EssaySheetBody textoMd={currentExample.texto_md} />
              </article>

              {/* Raio-X Estrutural Card */}
              {currentExample.raio_x_md && (
                <section className="rounded-3xl p-5 sm:p-6 bg-emerald-50/75 dark:bg-emerald-950/20 border border-emerald-500/30 dark:border-emerald-400/25 animate-soft-fade">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-[15px] font-bold text-emerald-900 dark:text-emerald-200">
                        Raio-X estrutural — Por que funciona
                      </h3>
                      <p className="text-xs text-emerald-800/75 dark:text-emerald-300/75">
                        Pontos fortes aplicados neste exemplo ({currentExample.genero})
                      </p>
                    </div>
                  </div>

                  <EssayMarkdown content={currentExample.raio_x_md} variant="raiox" />
                </section>
              )}
            </>
          ) : (
            <div className="rounded-3xl p-8 text-center bg-paper-card dark:bg-night-card border border-paper-border dark:border-night-border">
              <p className="text-sm text-paper-muted dark:text-night-muted">
                Nenhum exemplo cadastrado para esta proposta ainda.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Full-Screen Lightbox Modal for Images */}
      {lightbox && (
        <ImageLightbox
          src={lightbox.src}
          alt={lightbox.alt}
          caption={lightbox.caption}
          onClose={() => setLightbox(null)}
        />
      )}
    </div>
  );
}
