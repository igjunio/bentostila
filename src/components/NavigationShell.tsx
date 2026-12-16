import {
  BookOpenCheck,
  CloudOff,
  HardDrive,
  Layers,
  Loader2,
  LogOut,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  PenTool,
  Sun,
} from 'lucide-react';
import type { AuthUser, StudyModule, SyncState, ThemeMode } from '../types/study';

interface NavigationShellProps {
  activeModule: StudyModule;
  onSelectModule: (module: StudyModule) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  authUser: AuthUser | null;
  authBusy: boolean;
  authNotice: string | null;
  syncState: SyncState;
  onSignIn: () => void;
  onSignOut: () => void;
  onDismissAuthNotice: () => void;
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
  { id: 'redacao', label: 'Redação', soon: true, icon: PenTool },
  { id: 'flashcards', label: 'Flashcards', soon: true, icon: Layers },
];

function GoogleGlyph({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function getShortName(user: AuthUser): string {
  const source = user.displayName?.trim() || user.email?.split('@')[0] || 'Conta Google';
  return source.split(/\s+/)[0];
}

function getUserInitial(user: AuthUser): string {
  return getShortName(user).charAt(0).toUpperCase();
}

export function NavigationShell({
  activeModule,
  onSelectModule,
  theme,
  onToggleTheme,
  authUser,
  authBusy,
  authNotice,
  syncState,
  onSignIn,
  onSignOut,
  onDismissAuthNotice,
  sidebarCollapsed,
  onToggleSidebar,
}: NavigationShellProps) {
  const bentoSrc = `${import.meta.env.BASE_URL}bento.png`;

  const syncLabel =
    syncState === 'syncing'
      ? 'Sincronizando...'
      : syncState === 'offline'
        ? 'Offline (local)'
        : 'Sincronizado';

  const syncDotClass =
    syncState === 'syncing'
      ? 'bg-amber-400 animate-pulse'
      : syncState === 'offline'
        ? 'bg-slate-400'
        : 'bg-emerald-500';

  return (
    <>
      {/* Desktop Fixed Left Sidebar (Instagram Web Style, Collapsible) */}
      <aside
        aria-label="Navegação principal"
        className={`hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 z-30 border-r border-paper-border/80 dark:border-night-border/80 bg-paper-card/90 dark:bg-night-card/90 backdrop-blur-md transition-all duration-200 ${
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

        {/* Footer: Theme Toggle + Optional Google Sync */}
        <div className="pt-4 mt-4 border-t border-paper-border/75 dark:border-night-border/75 space-y-2">
          {/* Theme Toggle */}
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

          {/* Optional Google Login / Sync Status */}
          {authUser ? (
            sidebarCollapsed ? (
              <div className="flex flex-col items-center gap-1.5 pt-1">
                <div
                  title={`${getShortName(authUser)} · ${syncLabel}`}
                  className="relative w-8 h-8 rounded-full overflow-hidden bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-xs font-bold ring-1 ring-paper-border dark:ring-night-border"
                >
                  {authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt={getShortName(authUser)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getUserInitial(authUser)
                  )}
                  <span
                    className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-paper-card dark:ring-night-card ${syncDotClass}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={authBusy}
                  title="Sair da conta Google"
                  aria-label="Sair da conta Google"
                  className="inline-flex items-center justify-center w-8 h-8 rounded-xl text-paper-muted dark:text-night-muted hover:text-rose-500 dark:hover:text-rose-400 hover:bg-slate-100/80 dark:hover:bg-night-elevated/70 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-paper-bg/80 dark:bg-night-elevated/60 border border-paper-border/70 dark:border-night-border/70">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative w-7 h-7 rounded-full overflow-hidden bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-xs font-bold shrink-0">
                    {authUser.photoURL ? (
                      <img
                        src={authUser.photoURL}
                        alt={getShortName(authUser)}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getUserInitial(authUser)
                    )}
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-paper-card dark:ring-night-elevated ${syncDotClass}`}
                    />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <div className="text-xs font-bold text-paper-text dark:text-night-text truncate">
                      {getShortName(authUser)}
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-medium text-paper-muted dark:text-night-muted">
                      {syncState === 'offline' && <CloudOff className="w-2.5 h-2.5 shrink-0" />}
                      <span className="truncate">{syncLabel}</span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={authBusy}
                  title="Sair"
                  aria-label="Sair da conta Google"
                  className="p-1.5 rounded-lg text-paper-muted dark:text-night-muted hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-200/70 dark:hover:bg-night-card transition-colors shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )
          ) : (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={onSignIn}
                disabled={authBusy}
                title="Entrar com Google para sincronizar progresso"
                aria-label="Entrar com Google"
                className={`w-full flex items-center rounded-2xl text-xs font-semibold border border-paper-border/80 dark:border-night-border/80 bg-paper-bg/70 dark:bg-night-elevated/50 text-paper-text dark:text-night-text hover:border-indigo-400/50 transition-colors disabled:opacity-60 ${
                  sidebarCollapsed ? 'justify-center py-2.5 px-0' : 'gap-2.5 px-3.5 py-2.5'
                }`}
              >
                {authBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-indigo-500 shrink-0" />
                ) : (
                  <GoogleGlyph className="w-4 h-4 shrink-0" />
                )}
                {!sidebarCollapsed && <span className="truncate">Entrar com Google</span>}
              </button>

              <div
                title="Salvo localmente neste navegador"
                className={`flex items-center py-0.5 text-[11px] font-medium text-paper-muted/75 dark:text-night-muted/70 ${
                  sidebarCollapsed ? 'justify-center px-0' : 'gap-2 px-3.5'
                }`}
              >
                <HardDrive className="w-3.5 h-3.5 shrink-0" />
                {!sidebarCollapsed && <span className="truncate">Salvo localmente</span>}
              </div>
            </div>
          )}

          {/* Discrete inline auth notice (desktop expanded) */}
          {authNotice && !sidebarCollapsed && (
            <button
              type="button"
              onClick={onDismissAuthNotice}
              className="w-full text-left px-3 py-2 rounded-xl text-[11px] leading-snug bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-200 animate-soft-fade"
            >
              {authNotice}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile / Tablet Minimal Top Header */}
      <header className="md:hidden sticky top-0 z-30 border-b border-paper-border/80 dark:border-night-border/80 bg-paper-bg/90 dark:bg-night-bg/90 backdrop-blur-md">
        <div className="h-14 px-4 flex items-center justify-between gap-2">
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
            {/* Compact Google Auth / Sync Indicator */}
            {authUser ? (
              <div className="inline-flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-xl border border-paper-border dark:border-night-border bg-paper-card dark:bg-night-card">
                <div
                  title={`${getShortName(authUser)} · ${syncLabel}`}
                  className="relative w-6 h-6 rounded-full overflow-hidden bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center text-[11px] font-bold"
                >
                  {authUser.photoURL ? (
                    <img
                      src={authUser.photoURL}
                      alt={getShortName(authUser)}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getUserInitial(authUser)
                  )}
                  <span
                    className={`absolute bottom-0 right-0 w-2 h-2 rounded-full ring-1 ring-paper-card dark:ring-night-card ${syncDotClass}`}
                  />
                </div>
                <span className="text-[11px] font-semibold text-paper-muted dark:text-night-muted hidden sm:inline">
                  {syncState === 'offline' ? 'Offline' : 'Sinc.'}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={authBusy}
                  title="Sair"
                  aria-label="Sair da conta Google"
                  className="p-1 rounded-lg text-paper-muted dark:text-night-muted hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                disabled={authBusy}
                title="Entrar com Google"
                aria-label="Entrar com Google"
                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-xl text-xs font-semibold border border-paper-border dark:border-night-border bg-paper-card dark:bg-night-card text-paper-text dark:text-night-text hover:border-indigo-400/50 transition-colors disabled:opacity-60"
              >
                {authBusy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                ) : (
                  <GoogleGlyph className="w-3.5 h-3.5" />
                )}
                <span>Entrar</span>
              </button>
            )}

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
        </div>

        {/* Discrete inline auth notice on mobile */}
        {authNotice && (
          <button
            type="button"
            onClick={onDismissAuthNotice}
            className="w-full text-left px-4 py-2 text-xs bg-amber-500/10 border-t border-amber-500/20 text-amber-800 dark:text-amber-200 animate-soft-fade"
          >
            {authNotice}
          </button>
        )}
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
