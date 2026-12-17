import type { Firestore } from 'firebase/firestore';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export function getFirebaseEnvConfig(): FirebaseEnvConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() ?? '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() ?? '';
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '';
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '';
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() ?? '';

  if (!apiKey || !authDomain || !projectId || !appId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseEnvConfig() !== null;
}

let cachedDbPromise: Promise<Firestore | null> | null = null;

export function getFirestoreDb(): Promise<Firestore | null> {
  if (cachedDbPromise) return cachedDbPromise;

  const config = getFirebaseEnvConfig();
  if (!config) return Promise.resolve(null);

  cachedDbPromise = (async () => {
    try {
      const [{ getApps, initializeApp }, { getFirestore }] = await Promise.all([
        import('firebase/app'),
        import('firebase/firestore'),
      ]);

      const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
      return getFirestore(app);
    } catch (error) {
      console.warn('[Firebase] Falha ao inicializar Firestore:', error);
      cachedDbPromise = null;
      return null;
    }
  })();

  return cachedDbPromise;
}
