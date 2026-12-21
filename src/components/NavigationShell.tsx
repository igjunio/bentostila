import {
  BookOpenCheck,
  Cloud,
  CloudOff,
  HardDrive,
  Layers,
  Loader2,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Sun,
} from 'lucide-react';
import type { StudyModule, SyncState, ThemeMode } from '../types/study';

interface NavigationShellProps {
  activeModule: StudyModule;
  onSelectModule: (module: StudyModule) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  syncState: SyncState;
  syncDetail: string;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

const MODULES: Array<{
  id: StudyModule;
  label: string;
  soon?: boolean;
  icon: typeof BookOpenCheck;
}> = [
  { id: 'questoes', label: 'Questões', icon: BookOpenCheck },
  { id: 'redacao', label: 'Redação', icon: PenTool },
  { id: 'flashcards', label: 'Flashcards', soon: true, icon: Layers },
];

export function NavigationShell({
  activeModule,
  onSelectModule,
  theme,
  onToggleTheme,
  syncState,
  syncDetail,
  sidebarCollapsed,
  onToggleSidebar,
}: NavigationShellProps) {
  const bentoSrc = `${import.meta.env.BASE_URL}bento.png`;

  const syncLabel =
    syncState === 'synced'
      ? 'Sincronizado'
      : syncState === 'syncing'
        ? 'Sincronizando...'
        : syncState === 'offline'
          ? 'Offline (local)'
          : 'Salvo localmente';

  const renderSyncIcon = (sizeClass = 'w-3.5 h-3.5') => {
    if (syncState === 'synced') {
      return <Cloud className={`${sizeClass} text-emerald-500 dark:text-emerald-400 shrink-0`} />;
    }
    if (syncState === 'syncing') {
      return <Loader2 className={`${sizeClass} animate-spin text-amber-500 dark:text-amber-400 shrink-0`} />;
    }
    if (syncState === 'offline') {
      return <CloudOff className={`${sizeClass} text-amber-500 dark:text-amber-400 shrink-0`} />;
    }
    return <HardDrive className={`${sizeClass} shrink-0`} />;
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar (Instagram Web Style, Collapsible) */}
      <aside
        aria-label="Navegação principal"
        className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 z-30 overflow-y-auto border-r border-paper-border/80 dark:border-night-border/80 bg-paper-card/90 dark:bg-night-card/90 backdrop-blur-md transition-all duration-200 ${
          sidebarCollapsed ? 'md:w-20 px-2.5 py-5' : 'md:w-60 xl:w-64 px-4 py-5'
        }`}
      >
        {/* Top Row: Collapse / Expand Toggle */}
        <div
          className={`flex items-center ${
            sidebarCollapsed ? 'justify-center mb-4' : 'justify-end mb-2'
          }`}
        >
          <button
            type="button"
            onClick={onToggleSidebar}
            title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-label={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
            aria-expanded={!sidebarCollapsed}
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-paper-muted dark:text-night-muted hover:text-paper-text dark:hover:text-night-text hover:bg-slate-200/70 dark:hover:bg-night-elevated transition-colors"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Brand Block: Large Circular Avatar Above "Bentostila" */}
        <button
          type="button"
          onClick={() => onSelectModule('questoes')}
          title="Bentostila"
          className={`group flex flex-col items-center justify-center rounded-2xl transition-colors hover:bg-slate-100/70 dark:hover:bg-night-elevated/50 focus:outline-none ${
            sidebarCollapsed ? 'py-2 mb-6' : 'px-3 py-3 mb-7'
          }`}
        >
          <div
            className={`rounded-full overflow-hidden shrink-0 bg-gradient-to-b from-indigo-100 to-indigo-200/90 dark:from-[#313E5E] dark:to-[#25304A] ring-2 ring-indigo-300/70 dark:ring-indigo-400/30 shadow-sm group-hover:scale-[1.03] transition-all duration-200 ${
              sidebarCollapsed ? 'w-11 h-11' : 'w-24 h-24'
            }`}
          >
            <img
              src={bentoSrc}
              alt="Bentostila"
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>

          {!sidebarCollapsed && (
            <span className="mt-3 font-extrabold text-[22px] leading-none tracking-tight text-paper-text dark:text-night-text">
              Bentostila
            </span>
          )}
        </button>

        {/* Middle Module Links */}
        <nav aria-label="Módulos" className="flex-1 space-y-1.5">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const isActive = activeModule === mod.id;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                title={
                  sidebarCollapsed
                    ? `${mod.label}${mod.soon ? ' (Em breve)' : ''}`
                    : undefined
                }
                aria-label={mod.label}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center rounded-2xl text-[15px] transition-all ${
                  sidebarCollapsed
                    ? 'justify-center py-3 px-0'
                    : 'justify-between gap-3 px-3.5 py-3'
                } ${
                  isActive
                    ? 'bg-indigo-500/10 dark:bg-indigo-400/15 text-indigo-600 dark:text-indigo-300 font-bold'
                    : 'text-paper-muted dark:text-night-muted font-medium hover:bg-slate-100/80 dark:hover:bg-night-elevated/70 hover:text-paper-text dark:hover:text-night-text'
                }`}
              >
                <span
                  className={`flex items-center min-w-0 ${
                    sidebarCollapsed ? 'justify-center' : 'gap-3.5'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 shrink-0 ${isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'}`}
                  />
                  {!sidebarCollapsed && <span className="truncate">{mod.label}</span>}
                </span>
                {!sidebarCollapsed && mod.soon && (
                  <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-800 text-paper-muted dark:text-night-muted shrink-0">
                    Em breve
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer: Theme Toggle + Discrete Sync Status */}
        <div className="pt-4 mt-4 border-t border-paper-border/75 dark:border-night-border/75 space-y-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Noturno'}
            aria-label={
              theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Noturno'
            }
            className={`w-full flex items-center rounded-2xl text-sm font-semibold text-paper-muted dark:text-night-muted hover:bg-slate-100/80 dark:hover:bg-night-elevated/70 hover:text-paper-text dark:hover:text-night-text transition-colors ${
              sidebarCollapsed ? 'justify-center py-2.5 px-0' : 'gap-3.5 px-3.5 py-2.5'
            }`}
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-5 h-5 text-amber-400 shrink-0" />
                {!sidebarCollapsed && <span>Modo Claro</span>}
              </>
            ) : (
              <>
                <Moon className="w-5 h-5 text-indigo-500 shrink-0" />
                {!sidebarCollapsed && <span>Modo Noturno</span>}
              </>
            )}
          </button>

          <div
            title={syncDetail}
            className={`flex items-center py-1 text-[11px] font-medium text-paper-muted/80 dark:text-night-muted/75 ${
              sidebarCollapsed ? 'justify-center px-0' : 'gap-2 px-3.5'
            }`}
          >
            {renderSyncIcon()}
            {!sidebarCollapsed && <span className="truncate">{syncLabel}</span>}
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Minimal Top Header */}
      <header className="md:hidden sticky top-0 z-30 h-14 px-4 border-b border-paper-border/80 dark:border-night-border/80 bg-paper-bg/90 dark:bg-night-bg/90 backdrop-blur-md flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectModule('questoes')}
          className="flex items-center gap-2.5 focus:outline-none min-w-0"
        >
          <div className="w-9 h-9 rounded-full overflow-hidden bg-gradient-to-b from-indigo-100 to-indigo-200/90 dark:from-[#313E5E] dark:to-[#25304A] ring-1 ring-indigo-300/70 dark:ring-indigo-400/30 shrink-0">
            <img
              src={bentoSrc}
              alt="Bentostila"
              className="w-full h-full object-cover object-top scale-105"
            />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-paper-text dark:text-night-text truncate">
            Bentostila
          </span>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {/* Subtle cloud sync indicator on mobile */}
          <div
            title={syncDetail}
            aria-label={syncDetail}
            className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-paper-muted dark:text-night-muted"
          >
            {renderSyncIcon('w-4 h-4')}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Noturno'}
            aria-label={
              theme === 'dark' ? 'Alternar para Modo Claro' : 'Alternar para Modo Noturno'
            }
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-paper-border dark:border-night-border bg-paper-card dark:bg-night-card text-paper-muted dark:text-night-muted hover:text-paper-text dark:hover:text-night-text transition-colors"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-500" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Navegação inferior"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-paper-border dark:border-night-border bg-paper-card/95 dark:bg-night-card/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-3 h-16 max-w-md mx-auto">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const isActive = activeModule === mod.id;

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-indigo-600 dark:text-indigo-300'
                    : 'text-paper-muted dark:text-night-muted'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full bg-indigo-500 dark:bg-indigo-400" />
                )}
                <Icon className="w-5 h-5" />
                <span>{mod.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
