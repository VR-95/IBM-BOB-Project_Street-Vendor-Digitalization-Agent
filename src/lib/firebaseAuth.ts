import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export interface GmailUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}

export function mapFirebaseUser(user: User | null): GmailUser | null {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Vendor Account',
    photoURL: user.photoURL || null,
  };
}

export function subscribeToAuthChanges(callback: (user: GmailUser | null) => void): () => void {
  return onAuthStateChanged(auth, (firebaseUser) => {
    callback(mapFirebaseUser(firebaseUser));
  });
}

export async function signInWithGmail(): Promise<GmailUser> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const mapped = mapFirebaseUser(result.user);
    if (!mapped) {
      throw new Error('Could not read account details from Google Sign-In.');
    }
    return mapped;
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      throw new Error(
        `This domain (${host}) is not yet authorized for Google Sign-In. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`
      );
    }
    if (code === 'auth/operation-not-allowed') {
      throw new Error(
        'Google Sign-In provider is not enabled yet in Firebase Console → Authentication → Sign-in method.'
      );
    }
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
      throw new Error('Sign-in window was closed before completing login. Please try again.');
    }
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Your browser blocked the Google sign-in popup. Please allow popups for this site and retry.'
      );
    }
    if (code === 'auth/network-request-failed') {
      throw new Error('Network error while contacting Google Sign-In. Check your connection.');
    }
    throw new Error(
      code
        ? `Unable to sign in with Google (${code}). Please try again.`
        : 'Unable to sign in with Google right now. Please try again.'
    );
  }
}

export async function signOutGmail(): Promise<void> {
  await signOut(auth);
}

/**
 * Retrieves the current user's Firebase ID token from memory/SDK (never stored in localStorage).
 */
export async function getAuthIdToken(): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (!currentUser) return null;
  try {
    return await currentUser.getIdToken();
  } catch {
    return null;
  }
}
