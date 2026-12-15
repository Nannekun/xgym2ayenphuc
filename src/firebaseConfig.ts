import { initializeApp, getApps } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyChfMmLKz9BbitNisHm7o8DRt1-gHLyF-A',
  authDomain: 'xgym2ayenphuc.firebaseapp.com',
  projectId: 'xgym2ayenphuc',
  storageBucket: 'xgym2ayenphuc.firebasestorage.app',
  messagingSenderId: '512213660978',
  appId: '1:512213660978:web:1ccc6da8950b48dec4932b',
};

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

let firestoreDb: Firestore | null = null;

if (isFirebaseConfigured) {
  const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  firestoreDb = getFirestore(app);
}

export { firestoreDb };
