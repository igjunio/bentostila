import { useCallback, useEffect, useRef, useState } from 'react';
import {
  isFirebaseConfigured,
  signInWithGoogle,
  signOutGoogle,
  subscribeToAuthState,
} from '../services/firebase';
import {
  loadLocalResolved,
  loadLocalTheme,
  mergeLocalWithCloudOnLogin,
  resolveQuestionInCloud,
  saveLocalResolved,
  saveLocalTheme,
  subscribeToCloudProgress,
  unresolveQuestionInCloud,
} from '../services/progressService';
import type {
  AuthUser,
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
  authUser: AuthUser | null;
  authBusy: boolean;
  authNotice: string | null;
  syncState: SyncState;
  firebaseEnabled: boolean;
  resolveQuestion: (questionId: string, selectedOption: OptionLetter) => void;
  unresolveQuestion: (questionId: string) => void;
  toggleTheme: () => void;
  handleSignInWithGoogle: () => Promise<void>;
  handleSignOut: () => Promise<void>;
  clearAuthNotice: () => void;
}

export function useStudyStore(): UseStudyStoreReturn {
  const firebaseEnabled = isFirebaseConfigured();

  const [bank, setBank] = useState<QuestionBank | null>(null);
  const [loadingBank, setLoadingBank] = useState(true);
  const [bankError, setBankError] = useState<string | null>(null);

  const [resolvedMap, setResolvedMap] = useState<ResolvedMap>(() => loadLocalResolved());
  const [theme, setTheme] = useState<ThemeMode>(() => loadLocalTheme());

  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [syncState, setSyncState] = useState<SyncState>('local');

  const resolvedMapRef = useRef(resolvedMap);
  resolvedMapRef.current = resolvedMap;

  const authUserRef = useRef(authUser);
  authUserRef.current = authUser;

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

  // Listen to Firebase Auth state (only if VITE_FIREBASE_* is configured)
  useEffect(() => {
    if (!firebaseEnabled) {
      setAuthUser(null);
      setSyncState('local');
      return;
    }

    let disposed = false;
    let unsubscribeAuth: (() => void) | null = null;

    void subscribeToAuthState((user) => {
      if (disposed) return;
      setAuthUser(user);
      if (!user) {
        setSyncState('local');
      }
    }).then((unsub) => {
      if (disposed) {
        unsub();
      } else {
        unsubscribeAuth = unsub;
      }
    });

    return () => {
      disposed = true;
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, [firebaseEnabled]);

  // Smart merge on login + real-time Firestore onSnapshot sync
  useEffect(() => {
    if (!authUser) return;

    let active = true;
    let unsubscribeSnapshot: (() => void) | null = null;

    async function startRealtimeSync(uid: string) {
      setSyncState('syncing');
      try {
        // Smart merge local progress with cloud progress before subscribing
        const merged = await mergeLocalWithCloudOnLogin(uid, resolvedMapRef.current);
        if (!active) return;
        resolvedMapRef.current = merged;
        setResolvedMap(merged);

        const unsub = await subscribeToCloudProgress(
          uid,
          (cloudResolved) => {
            if (!active) return;
            resolvedMapRef.current = cloudResolved;
            setResolvedMap(cloudResolved);
            setSyncState('synced');
          },
          () => {
            if (!active) return;
            setSyncState('offline');
          }
        );

        if (!active) {
          unsub();
        } else {
          unsubscribeSnapshot = unsub;
          setSyncState('synced');
        }
      } catch (error) {
        console.warn('[Sync] Falha ao sincronizar com Firestore, mantendo cache local:', error);
        if (active) setSyncState('offline');
      }
    }

    void startRealtimeSync(authUser.uid);

    return () => {
      active = false;
      if (unsubscribeSnapshot) unsubscribeSnapshot();
    };
  }, [authUser]);

  // Auto-dismiss subtle auth notices
  useEffect(() => {
    if (!authNotice) return;
    const timer = window.setTimeout(() => setAuthNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [authNotice]);

  const resolveQuestion = useCallback((questionId: string, selectedOption: OptionLetter) => {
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

    const user = authUserRef.current;
    if (user) {
      void resolveQuestionInCloud(user.uid, questionId, resolution)
        .then(() => setSyncState('synced'))
        .catch((err) => {
          console.warn('[Firestore] Erro ao salvar questão resolvida:', err);
          setSyncState('offline');
        });
    }
  }, []);

  const unresolveQuestion = useCallback((questionId: string) => {
    setResolvedMap((prev) => {
      if (!prev[questionId]) return prev;
      const next: ResolvedMap = { ...prev };
      delete next[questionId];
      resolvedMapRef.current = next;
      saveLocalResolved(next);
      return next;
    });

    const user = authUserRef.current;
    if (user) {
      void unresolveQuestionInCloud(user.uid, questionId)
        .then(() => setSyncState('synced'))
        .catch((err) => {
          console.warn('[Firestore] Erro ao remover questão (Refazer):', err);
          setSyncState('offline');
        });
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      saveLocalTheme(next);
      return next;
    });
  }, []);

  const handleSignInWithGoogle = useCallback(async () => {
    if (!firebaseEnabled) {
      setAuthNotice('Configure as variáveis VITE_FIREBASE_* no .env para sincronizar na nuvem.');
      return;
    }

    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User intentionally closed popup; stay quiet
      } else if (code === 'auth/popup-blocked') {
        setAuthNotice('Pop-up bloqueado pelo navegador. Permita pop-ups para entrar com Google.');
      } else {
        setAuthNotice('Não foi possível entrar com Google agora. Seu progresso segue salvo localmente.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, [firebaseEnabled]);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    setAuthNotice(null);
    try {
      await signOutGoogle();
      setAuthUser(null);
      setSyncState('local');
    } catch {
      setAuthNotice('Erro ao sair da conta.');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const clearAuthNotice = useCallback(() => setAuthNotice(null), []);

  return {
    bank,
    loadingBank,
    bankError,
    resolvedMap,
    theme,
    authUser,
    authBusy,
    authNotice,
    syncState,
    firebaseEnabled,
    resolveQuestion,
    unresolveQuestion,
    toggleTheme,
    handleSignInWithGoogle,
    handleSignOut,
    clearAuthNotice,
  };
}
