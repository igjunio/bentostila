import { AlertCircle, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { ComingSoonModule } from './components/ComingSoonModule';
import { NavigationShell } from './components/NavigationShell';
import { QuestionsModule } from './components/questions/QuestionsModule';
import { useStudyStore } from './hooks/useStudyStore';
import type { StudyModule } from './types/study';

const SIDEBAR_STORAGE_KEY = 'bentostila_sidebar_collapsed';

function readInitialCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function App() {
  const {
    bank,
    loadingBank,
    bankError,
    resolvedMap,
    theme,
    authUser,
    authBusy,
    authNotice,
    syncState,
    resolveQuestion,
    unresolveQuestion,
    toggleTheme,
    handleSignInWithGoogle,
    handleSignOut,
    clearAuthNotice,
  } = useStudyStore();

  const [activeModule, setActiveModule] = useState<StudyModule>('questoes');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(readInitialCollapsed);

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-paper-bg dark:bg-night-bg text-paper-text dark:text-night-text">
      <NavigationShell
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        theme={theme}
        onToggleTheme={toggleTheme}
        authUser={authUser}
        authBusy={authBusy}
        authNotice={authNotice}
        syncState={syncState}
        onSignIn={() => void handleSignInWithGoogle()}
        onSignOut={() => void handleSignOut()}
        onDismissAuthNotice={clearAuthNotice}
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={handleToggleSidebar}
      />

      {/* Main Centered Reading Canvas */}
      <div
        className={`min-h-screen flex flex-col transition-[padding] duration-200 ${
          sidebarCollapsed ? 'md:pl-20' : 'md:pl-60 xl:pl-64'
        }`}
      >
        <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 md:pb-14">
          {activeModule === 'questoes' ? (
            loadingBank ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-paper-muted dark:text-night-muted">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500 dark:text-indigo-400" />
                <p className="text-sm font-medium">Carregando questões...</p>
              </div>
            ) : bankError || !bank ? (
              <div className="my-12 rounded-3xl p-7 bg-paper-card dark:bg-night-card border border-rose-500/30 text-center">
                <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-3" />
                <h1 className="text-base font-bold">Erro ao carregar questões</h1>
                <p className="mt-2 text-sm text-paper-muted dark:text-night-muted">
                  {bankError ?? 'Arquivo data/questoes.json indisponível.'}
                </p>
              </div>
            ) : (
              <QuestionsModule
                bank={bank}
                resolvedMap={resolvedMap}
                onResolveQuestion={resolveQuestion}
                onUnresolveQuestion={unresolveQuestion}
              />
            )
          ) : (
            <ComingSoonModule
              module={activeModule}
              onGoToQuestions={() => setActiveModule('questoes')}
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
