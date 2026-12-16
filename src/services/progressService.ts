import type { OptionLetter, QuestionResolution, ResolvedMap, ThemeMode } from '../types/study';
import { getFirebaseServices } from './firebase';

const STORAGE_KEY = 'bentostila_progress_v1';
const THEME_KEY = 'bentostila_theme';

function isValidOption(value: unknown): value is OptionLetter {
  return value === 'A' || value === 'B' || value === 'C' || value === 'D';
}

export function sanitizeResolution(raw: unknown): QuestionResolution | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (obj.resolved !== true) return null;
  if (!isValidOption(obj.selectedOption)) return null;

  const resolvedAt =
    typeof obj.resolvedAt === 'string' && obj.resolvedAt.length > 0
      ? obj.resolvedAt
      : new Date().toISOString();

  return {
    resolved: true,
    selectedOption: obj.selectedOption,
    resolvedAt,
  };
}

export function sanitizeResolvedMap(raw: unknown): ResolvedMap {
  if (!raw || typeof raw !== 'object') return {};

  const obj = raw as Record<string, unknown>;
  // Backward compatibility if a legacy wrapper `{ resolved: { ... } }` exists in localStorage
  const source =
    obj.resolved && typeof obj.resolved === 'object' && !Array.isArray(obj.resolved)
      ? (obj.resolved as Record<string, unknown>)
      : obj;

  const clean: ResolvedMap = {};
  for (const [questionId, value] of Object.entries(source)) {
    const entry = sanitizeResolution(value);
    if (entry) {
      clean[questionId] = entry;
    }
  }
  return clean;
}

export function mergeResolvedMaps(localMap: ResolvedMap, cloudMap: ResolvedMap): {
  merged: ResolvedMap;
  toUpload: ResolvedMap;
} {
  const merged: ResolvedMap = { ...cloudMap };
  const toUpload: ResolvedMap = {};

  for (const [questionId, localEntry] of Object.entries(localMap)) {
    const cloudEntry = cloudMap[questionId];
    if (!cloudEntry) {
      merged[questionId] = localEntry;
      toUpload[questionId] = localEntry;
    } else {
      const localTs = Date.parse(localEntry.resolvedAt) || 0;
      const cloudTs = Date.parse(cloudEntry.resolvedAt) || 0;
      if (localTs > cloudTs) {
        merged[questionId] = localEntry;
        toUpload[questionId] = localEntry;
      }
    }
  }

  return { merged, toUpload };
}

export function loadLocalResolved(): ResolvedMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return sanitizeResolvedMap(JSON.parse(raw));
  } catch (error) {
    console.warn('[ProgressService] Erro ao ler localStorage:', error);
    return {};
  }
}

export function saveLocalResolved(resolved: ResolvedMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resolved));
  } catch (error) {
    console.warn('[ProgressService] Erro ao salvar no localStorage:', error);
  }
}

export function loadLocalTheme(): ThemeMode {
  try {
    const saved =
      localStorage.getItem(THEME_KEY) || localStorage.getItem('pei_pedagogia_theme');
    return saved === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveLocalTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Firestore document path: users/{uid}/progress/bentostila
 * Stores directly the map: { [questionId]: { resolved: true, selectedOption, resolvedAt } }
 */
async function getUserProgressDocRef(uid: string) {
  const services = await getFirebaseServices();
  if (!services) return null;
  const { doc } = await import('firebase/firestore');
  return doc(services.db, 'users', uid, 'progress', 'bentostila');
}

export async function mergeLocalWithCloudOnLogin(
  uid: string,
  localMap: ResolvedMap
): Promise<ResolvedMap> {
  const docRef = await getUserProgressDocRef(uid);
  if (!docRef) return localMap;

  const { getDoc, setDoc } = await import('firebase/firestore');
  const snap = await getDoc(docRef);
  const cloudMap = snap.exists() ? sanitizeResolvedMap(snap.data()) : {};

  const { merged, toUpload } = mergeResolvedMaps(localMap, cloudMap);

  if (Object.keys(toUpload).length > 0) {
    await setDoc(docRef, toUpload, { merge: true });
  }

  saveLocalResolved(merged);
  return merged;
}

export async function subscribeToCloudProgress(
  uid: string,
  onUpdate: (resolved: ResolvedMap) => void,
  onError: (error: unknown) => void
): Promise<() => void> {
  const docRef = await getUserProgressDocRef(uid);
  if (!docRef) return () => {};

  const { onSnapshot } = await import('firebase/firestore');
  return onSnapshot(
    docRef,
    (snap) => {
      const cloudMap = snap.exists() ? sanitizeResolvedMap(snap.data()) : {};
      saveLocalResolved(cloudMap);
      onUpdate(cloudMap);
    },
    (error) => {
      console.warn('[Firestore] Erro na sincronização em tempo real:', error);
      onError(error);
    }
  );
}

export async function resolveQuestionInCloud(
  uid: string,
  questionId: string,
  resolution: QuestionResolution
): Promise<void> {
  const docRef = await getUserProgressDocRef(uid);
  if (!docRef) return;

  const { setDoc } = await import('firebase/firestore');
  await setDoc(docRef, { [questionId]: resolution }, { merge: true });
}

export async function unresolveQuestionInCloud(uid: string, questionId: string): Promise<void> {
  const docRef = await getUserProgressDocRef(uid);
  if (!docRef) return;

  const { deleteField, setDoc } = await import('firebase/firestore');
  await setDoc(docRef, { [questionId]: deleteField() }, { merge: true });
}
