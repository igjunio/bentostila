import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import type { AuthUser } from '../types/study';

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

interface FirebaseServices {
  app: FirebaseApp;
  auth: Auth;
  db: Firestore;
}

let cachedServicesPromise: Promise<FirebaseServices | null> | null = null;

export function getFirebaseServices(): Promise<FirebaseServices | null> {
  if (cachedServicesPromise) return cachedServicesPromise;

  const config = getFirebaseEnvConfig();
  if (!config) return Promise.resolve(null);

  cachedServicesPromise = (async () => {
    try {
      const [
        { getApps, initializeApp },
        { browserLocalPersistence, getAuth, setPersistence },
        { getFirestore },
      ] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);

      const app = getApps().length > 0 ? getApps()[0] : initializeApp(config);
      const auth = getAuth(app);
      await setPersistence(auth, browserLocalPersistence).catch(() => {
        // Ignore persistence fallback errors in private/restricted browsers
      });
      const db = getFirestore(app);

      return { app, auth, db };
    } catch (error) {
      console.warn('[Firebase] Falha ao inicializar serviços Firebase:', error);
      cachedServicesPromise = null;
      return null;
    }
  })();

  return cachedServicesPromise;
}

export async function subscribeToAuthState(
  onUserChange: (user: AuthUser | null) => void
): Promise<() => void> {
  const services = await getFirebaseServices();
  if (!services) {
    onUserChange(null);
    return () => {};
  }

  const { onAuthStateChanged } = await import('firebase/auth');
  return onAuthStateChanged(services.auth, (firebaseUser) => {
    if (!firebaseUser) {
      onUserChange(null);
      return;
    }
    onUserChange({
      uid: firebaseUser.uid,
      displayName: firebaseUser.displayName,
      email: firebaseUser.email,
      photoURL: firebaseUser.photoURL,
    });
  });
}

export async function signInWithGoogle(): Promise<AuthUser> {
  const services = await getFirebaseServices();
  if (!services) {
    throw new Error('FIREBASE_NOT_CONFIGURED');
  }

  const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const result = await signInWithPopup(services.auth, provider);
  const { user } = result;
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export async function signOutGoogle(): Promise<void> {
  const services = await getFirebaseServices();
  if (!services) return;
  const { signOut } = await import('firebase/auth');
  await signOut(services.auth);
}
