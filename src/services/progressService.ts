import type { OptionLetter, QuestionResolution, ResolvedMap, ThemeMode } from '../types/study';
import { getFirestoreDb } from './firebase';

const STORAGE_KEY = 'bentostila_progress_v1';
const PENDING_OPS_KEY = 'bentostila_pending_ops_v1';
const THEME_KEY = 'bentostila_theme';

// Shared Firestore document path (no login required)
const FIRESTORE_COLLECTION = 'progress';
const FIRESTORE_DOC_ID = 'bentostila';

type PendingOp =
  | { type: 'resolve'; resolution: QuestionResolution }
  | { type: 'unresolve' };

type PendingOpsMap = Record<string, PendingOp>;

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

function loadPendingOps(): PendingOpsMap {
  try {
    const raw = localStorage.getItem(PENDING_OPS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as PendingOpsMap) : {};
  } catch {
    return {};
  }
}

function savePendingOps(ops: PendingOpsMap): void {
  try {
    if (Object.keys(ops).length === 0) {
      localStorage.removeItem(PENDING_OPS_KEY);
    } else {
      localStorage.setItem(PENDING_OPS_KEY, JSON.stringify(ops));
    }
  } catch {
    // Ignore storage errors
  }
}

export function queuePendingResolve(questionId: string, resolution: QuestionResolution): void {
  const ops = loadPendingOps();
  ops[questionId] = { type: 'resolve', resolution };
  savePendingOps(ops);
}

export function queuePendingUnresolve(questionId: string): void {
  const ops = loadPendingOps();
  ops[questionId] = { type: 'unresolve' };
  savePendingOps(ops);
}

export function clearPendingOp(questionId: string): void {
  const ops = loadPendingOps();
  if (!(questionId in ops)) return;
  delete ops[questionId];
  savePendingOps(ops);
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
 * Shared Firestore document: progress/bentostila
 * Stores directly the map: { [questionId]: { resolved: true, selectedOption, resolvedAt } }
 */
async function getSharedProgressDocRef() {
  const db = await getFirestoreDb();
  if (!db) return null;
  const { doc } = await import('firebase/firestore');
  return doc(db, FIRESTORE_COLLECTION, FIRESTORE_DOC_ID);
}

/**
 * Reconciles initial state with Firestore:
 * - If the shared cloud document doesn't exist yet and localStorage has progress, seeds the cloud.
 * - Otherwise applies any queued offline mutations without resurrecting items removed on other devices.
 */
export async function syncInitialCloudProgress(localMap: ResolvedMap): Promise<ResolvedMap> {
  const docRef = await getSharedProgressDocRef();
  if (!docRef) return localMap;

  const { deleteField, getDoc, setDoc } = await import('firebase/firestore');
  const snap = await getDoc(docRef);

  if (!snap.exists()) {
    if (Object.keys(localMap).length > 0) {
      await setDoc(docRef, localMap, { merge: true });
    }
    savePendingOps({});
    return localMap;
  }

  const cloudMap = sanitizeResolvedMap(snap.data());
  const pendingOps = loadPendingOps();
  const patch: Record<string, unknown> = {};
  const merged: ResolvedMap = { ...cloudMap };

  for (const [questionId, op] of Object.entries(pendingOps)) {
    if (op.type === 'resolve') {
      patch[questionId] = op.resolution;
      merged[questionId] = op.resolution;
    } else if (op.type === 'unresolve') {
      patch[questionId] = deleteField();
      delete merged[questionId];
    }
  }

  if (Object.keys(patch).length > 0) {
    await setDoc(docRef, patch, { merge: true });
    savePendingOps({});
  }

  saveLocalResolved(merged);
  return merged;
}

export async function subscribeToCloudProgress(
  onUpdate: (resolved: ResolvedMap) => void,
  onError: (error: unknown) => void
): Promise<() => void> {
  const docRef = await getSharedProgressDocRef();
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
  questionId: string,
  resolution: QuestionResolution
): Promise<void> {
  const docRef = await getSharedProgressDocRef();
  if (!docRef) return;

  const { setDoc } = await import('firebase/firestore');
  await setDoc(docRef, { [questionId]: resolution }, { merge: true });
  clearPendingOp(questionId);
}

export async function unresolveQuestionInCloud(questionId: string): Promise<void> {
  const docRef = await getSharedProgressDocRef();
  if (!docRef) return;

  const { deleteField, setDoc } = await import('firebase/firestore');
  await setDoc(docRef, { [questionId]: deleteField() }, { merge: true });
  clearPendingOp(questionId);
}
