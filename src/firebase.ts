import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  inMemoryPersistence,
  setPersistence,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createResilientFirestore(): Firestore {
  try {
    return initializeFirestore(
      app,
      { experimentalAutoDetectLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createResilientFirestore();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Configure the most durable persistence supported by the current browser/iframe
let persistenceInitPromise: Promise<void> | null = null;
export function ensureAuthPersistence(): Promise<void> {
  if (persistenceInitPromise) return persistenceInitPromise;
  persistenceInitPromise = (async () => {
    for (const persistence of [
      browserLocalPersistence,
      browserSessionPersistence,
      inMemoryPersistence,
    ]) {
      try {
        await setPersistence(auth, persistence);
        return;
      } catch {
        // try next fallback persistence
      }
    }
  })();
  return persistenceInitPromise;
}

void ensureAuthPersistence();

export const CLOUD_ADMIN_EMAIL = 'ionut.tiberiu.hurduc@scraresvoda.ro';

export function isCloudAdmin(fbUser: FirebaseUser | null): boolean {
  return Boolean(
    fbUser &&
      fbUser.emailVerified &&
      fbUser.email?.toLowerCase() === CLOUD_ADMIN_EMAIL
  );
}

// Keep signInWithPopup synchronous with the user click/submit event so mobile & iframe browsers never block it
export async function signInWithGoogle(): Promise<FirebaseUser> {
  if (auth.currentUser) {
    return auth.currentUser;
  }
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutCloud(): Promise<void> {
  await signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function isQuotaExceededError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();
  return lower.includes('quota exceeded') || lower.includes('resource-exhausted');
}

export function getFriendlyFirestoreError(error: unknown, fallback = 'cloud sync failed.'): string {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  if (isQuotaExceededError(error)) {
    return `cloud database daily free-tier quota exceeded (resets midnight Pacific). upgrade here: https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId}/data?openUpgradeDialog=true`;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<FirestoreErrorInfo>;
    if (typeof parsed?.error === 'string' && parsed.error) {
      const innerLower = parsed.error.toLowerCase();
      if (innerLower.includes('permission')) {
        if (!parsed.authInfo?.userId) {
          return 'sign in with Google to save or update cloud videos.';
        }
        if (parsed.authInfo.emailVerified === false) {
          return 'your Google account email must be verified to save cloud videos.';
        }
        return `cloud permission denied (${parsed.operationType || 'write'} ${parsed.path || ''}): ${parsed.error}`.trim();
      }
      if (innerLower.includes('unavailable') || innerLower.includes('offline')) {
        return 'cloud database is temporarily unreachable. check your internet connection and retry.';
      }
      return parsed.error;
    }
  } catch {
    // not JSON
  }

  if (lower.includes('popup-closed-by-user')) {
    return 'Google sign-in window was closed before finishing. try again to connect cloud sync.';
  }
  if (lower.includes('cancelled-popup-request')) {
    return 'sign-in was interrupted by another popup. click sign in again.';
  }
  if (lower.includes('popup-blocked')) {
    return 'sign-in popup was blocked by your browser. allow popups for this site and try again.';
  }
  if (lower.includes('unauthorized-domain')) {
    return `this domain (${typeof window !== 'undefined' ? window.location.hostname : 'unknown'}) is not authorized for Google sign-in yet.`;
  }
  if (lower.includes('web-storage-unsupported')) {
    return 'your browser is blocking storage/cookies needed for Google sign-in. enable cookies or open in a regular tab.';
  }
  if (lower.includes('network-request-failed')) {
    return 'network error during Google sign-in. check your connection and try again.';
  }
  if (lower.includes('unavailable') || lower.includes('offline')) {
    return 'cloud database is temporarily unreachable. check your connection and try again.';
  }

  return raw || fallback;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
