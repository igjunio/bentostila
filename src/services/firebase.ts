import type { Firestore } from 'firebase/firestore';

export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

/**
 * Public Firebase Web App identifiers for the Bentostila project.
 * Environment variables (VITE_FIREBASE_*) always take precedence when set.
 * Access control is enforced server-side by Firestore Security Rules.
 */
const DEFAULT_BENTOSTILA_FIREBASE_CONFIG: FirebaseEnvConfig = {
  apiKey: 'AIzaSyD-uszyFpaglmHFFChWSad-kD3pvp7PuJA',
  authDomain: 'bentostila.firebaseapp.com',
  projectId: 'bentostila',
  storageBucket: 'bentostila.firebasestorage.app',
  messagingSenderId: '339341869232',
  appId: '1:339341869232:web:225a59d8e5bd5075d43b75',
};

export function getFirebaseEnvConfig(): FirebaseEnvConfig {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() || DEFAULT_BENTOSTILA_FIREBASE_CONFIG.apiKey;
  const authDomain =
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || DEFAULT_BENTOSTILA_FIREBASE_CONFIG.authDomain;
  const projectId =
    import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || DEFAULT_BENTOSTILA_FIREBASE_CONFIG.projectId;
  const storageBucket =
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() ||
    DEFAULT_BENTOSTILA_FIREBASE_CONFIG.storageBucket;
  const messagingSenderId =
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ||
    DEFAULT_BENTOSTILA_FIREBASE_CONFIG.messagingSenderId;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() || DEFAULT_BENTOSTILA_FIREBASE_CONFIG.appId;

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
  const cfg = getFirebaseEnvConfig();
  return Boolean(cfg.apiKey && cfg.authDomain && cfg.projectId && cfg.appId);
}

let cachedDbPromise: Promise<Firestore | null> | null = null;

export function getFirestoreDb(): Promise<Firestore | null> {
  if (cachedDbPromise) return cachedDbPromise;

  const config = getFirebaseEnvConfig();
  if (!config.apiKey || !config.projectId) return Promise.resolve(null);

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
