import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { firebaseApp } from './firebaseApp';
import { setAuthErrorContext } from './firebaseConfig';

const auth = getAuth(firebaseApp);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export type AdminUser = User;

export function subscribeAdminAuth(
  onUserChange: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, (currentUser) => {
    setAuthErrorContext({
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    });
    onUserChange(currentUser);
  });
}

export async function signInAdminWithGoogle(): Promise<void> {
  await signInWithPopup(auth, googleProvider);
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}
