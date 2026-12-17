import { useCallback, useEffect, useRef, useState } from 'react';
import { isFirebaseConfigured } from '../services/firebase';
import {
  loadLocalResolved,
  loadLocalTheme,
  queuePendingResolve,
  queuePendingUnresolve,
  resolveQuestionInCloud,
  saveLocalResolved,
  saveLocalTheme,
  subscribeToCloudProgress,
  syncInitialCloudProgress,
  unresolveQuestionInCloud,
} from '../services/progressService';
import type {
  OptionLetter,
  QuestionBank,
  QuestionResolution,
  ResolvedMap,
  SyncState,
  ThemeMode,
} from '../types/study';

export interface UseStudyStoreReturn {
  bank: QuestionBank | null;
  loadingBank: boolean;
  bankError: string | null;
  resolvedMap: ResolvedMap;
  theme: ThemeMode;
  syncState: SyncState;
  syncDetail: string;
  resolveQuestion: (questionId: string, selectedOption: OptionLetter) => void;
  unresolveQuestion: (questionId: string) => void;
  toggleTheme: () => void;
}

function getFirebaseErrorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code?: unknown }).code)
    : '';
}

function describeSyncError(error: unknown): string {
  const code = getFirebaseErrorCode(error);
  if (code === 'permission-denied') {
    return 'Firestore sem permissão em progress/bentostila — publique a regra no Firebase Console (salvo localmente)';
  }
  return 'Sem conexão com a nuvem (salvo localmente)';
}

export function useStudyStore(): UseStudyStoreReturn {
  const firebaseEnabled = isFirebaseConfigured();

  const [bank, setBank] = useState<QuestionBank | null>(null);
  const [loadingBank, setLoadingBank] = useState(true);
  const [bankError, setBankError] = useState<string | null>(null);

  const [resolvedMap, setResolvedMap] = useState<ResolvedMap>(() => loadLocalResolved());
  const [theme, setTheme] = useState<ThemeMode>(() => loadLocalTheme());

  const [syncState, setSyncState] = useState<SyncState>(() =>
    firebaseEnabled ? 'syncing' : 'local'
  );
  const [syncDetail, setSyncDetail] = useState<string>(() =>
    firebaseEnabled ? 'Conectando ao Firebase Firestore...' : 'Salvo localmente neste navegador'
  );

  const resolvedMapRef = useRef(resolvedMap);
  resolvedMapRef.current = resolvedMap;

  // Load questions bank dynamically using Vite BASE_URL (GitHub Pages subpath safe)
  useEffect(() => {
    let active = true;

    async function fetchBank() {
      try {
        const url = `${import.meta.env.BASE_URL}data/questoes.json`;
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) {
          throw new Error(`Erro HTTP ${res.status} ao carregar o banco de questões.`);
        }
        const data = (await res.json()) as QuestionBank;
        if (!active) return;
        setBank(data);
        setBankError(null);
      } catch (err) {
        if (!active) return;
        setBankError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar data/questoes.json.'
        );
      } finally {
        if (active) setLoadingBank(false);
      }
    }

    fetchBank();
    return () => {
      active = false;
    };
  }, []);

  // Apply dark/light theme class to document root
  useEffect(() => {
    const root = document.documentElement;
    const isDark = theme === 'dark';
    root.classList.toggle('dark', isDark);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDark ? '#11161D' : '#FAF9F6');
    }
  }, [theme]);

  // Automatic real-time Firestore sync on shared document (no login required)
  useEffect(() => {
    if (!firebaseEnabled) {
      setSyncState('local');
      setSyncDetail('Salvo localmente neste navegador');
      return;
    }

    let active = true;
    let unsubscribeSnapshot: (() => void) | null = null;

    async function reconcileNow() {
      try {
        const synced = await syncInitialCloudProgress(resolvedMapRef.current);
        if (!active) return;
        resolvedMapRef.current = synced;
        setResolvedMap(synced);
        setSyncState('synced');
        setSyncDetail('Sincronizado em tempo real (Firebase)');
      } catch (error) {
        console.warn('[Sync] Falha ao reconciliar com Firestore, mantendo cache local:', error);
        if (active) {
          setSyncState('offline');
          setSyncDetail(describeSyncError(error));
        }
      }
    }

    async function startSharedSync() {
      setSyncState('syncing');
      setSyncDetail('Sincronizando com a nuvem...');

      try {
        const synced = await syncInitialCloudProgress(resolvedMapRef.current);
        if (!active) return;
        resolvedMapRef.current = synced;
        setResolvedMap(synced);

        const unsub = await subscribeToCloudProgress(
          (cloudResolved) => {
            if (!active) return;
            resolvedMapRef.current = cloudResolved;
            setResolvedMap(cloudResolved);
            setSyncState('synced');
            setSyncDetail('Sincronizado em tempo real (Firebase)');
          },
          (error) => {
            if (!active) return;
            setSyncState('offline');
            setSyncDetail(describeSyncError(error));
          }
        );

        if (!active) {
          unsub();
        } else {
          unsubscribeSnapshot = unsub;
          setSyncState('synced');
          setSyncDetail('Sincronizado em tempo real (Firebase)');
        }
      } catch (error) {
        console.warn('[Sync] Falha ao conectar ao Firestore, mantendo cache local:', error);
        if (active) {
          setSyncState('offline');
          setSyncDetail(describeSyncError(error));
        }
      }
    }

    void startSharedSync();

    // Flush offline changes and resync whenever the device regains connection or returns to PWA
    const handleOnline = () => {
      void reconcileNow();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) {
        void reconcileNow();
      }
    };

    window.addEventListener('online', handleOnline);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      active = false;
      window.removeEventListener('online', handleOnline);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [firebaseEnabled]);

  const resolveQuestion = useCallback(
    (questionId: string, selectedOption: OptionLetter) => {
      const resolution: QuestionResolution = {
        resolved: true,
        selectedOption,
        resolvedAt: new Date().toISOString(),
      };

      setResolvedMap((prev) => {
        const next: ResolvedMap = { ...prev, [questionId]: resolution };
        resolvedMapRef.current = next;
        saveLocalResolved(next);
        return next;
      });

      if (firebaseEnabled) {
        queuePendingResolve(questionId, resolution);
        void resolveQuestionInCloud(questionId, resolution)
          .then(() => {
            setSyncState('synced');
            setSyncDetail('Sincronizado em tempo real (Firebase)');
          })
          .catch((error) => {
            console.warn('[Firestore] Erro ao salvar questão resolvida:', error);
            setSyncState('offline');
            setSyncDetail(describeSyncError(error));
          });
      }
    },
    [firebaseEnabled]
  );

  const unresolveQuestion = useCallback(
    (questionId: string) => {
      setResolvedMap((prev) => {
        if (!prev[questionId]) return prev;
        const next: ResolvedMap = { ...prev };
        delete next[questionId];
        resolvedMapRef.current = next;
        saveLocalResolved(next);
        return next;
      });

      if (firebaseEnabled) {
        queuePendingUnresolve(questionId);
        void unresolveQuestionInCloud(questionId)
          .then(() => {
            setSyncState('synced');
            setSyncDetail('Sincronizado em tempo real (Firebase)');
          })
          .catch((error) => {
            console.warn('[Firestore] Erro ao remover questão (Refazer):', error);
            setSyncState('offline');
            setSyncDetail(describeSyncError(error));
          });
      }
    },
    [firebaseEnabled]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      saveLocalTheme(next);
      return next;
    });
  }, []);

  return {
    bank,
    loadingBank,
    bankError,
    resolvedMap,
    theme,
    syncState,
    syncDetail,
    resolveQuestion,
    unresolveQuestion,
    toggleTheme,
  };
}
