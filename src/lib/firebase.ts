import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import { firebaseApp } from './firebaseApp';
import {
  firebaseConfig,
  isFirebaseConfigured,
} from './firebaseConfig';

export * from './firebaseConfig';
export { firebaseApp };

export const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

export async function testConnection(): Promise<boolean> {
  if (!isFirebaseConfigured) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}
