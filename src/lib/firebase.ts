import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { connectStorageEmulator, getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const useEmulator = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === 'true';
const emulatorHost = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_HOST ?? 'localhost';
const emulatorFirestorePort = Number(process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_FIRESTORE_PORT ?? '8080');
const emulatorStoragePort = Number(process.env.NEXT_PUBLIC_FIREBASE_EMULATOR_STORAGE_PORT ?? '9199');

let app: FirebaseApp | null = null;
let firestoreDb: Firestore | null = null;
let storage: FirebaseStorage | null = null;

function ensureFirebaseApp() {
  if (!getApps().length) {
    if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
      return null;
    }

    app = initializeApp(firebaseConfig);
  } else if (!app) {
    app = getApps()[0];
  }

  return app;
}

function ensureFirestore() {
  const firebaseApp = ensureFirebaseApp();
  if (!firebaseApp) return null;

  if (!firestoreDb) {
    firestoreDb = getFirestore(firebaseApp);
    if (useEmulator) {
      connectFirestoreEmulator(firestoreDb, emulatorHost, emulatorFirestorePort);
      console.log('[firebase] connected Firestore emulator', emulatorHost, emulatorFirestorePort);
    }
  }

  return firestoreDb;
}

function ensureStorage() {
  const firebaseApp = ensureFirebaseApp();
  if (!firebaseApp) return null;

  if (!storage) {
    storage = getStorage(firebaseApp);
    if (useEmulator) {
      connectStorageEmulator(storage, emulatorHost, emulatorStoragePort);
      console.log('[firebase] connected Storage emulator', emulatorHost, emulatorStoragePort);
    }
  }

  return storage;
}

export function getFirestoreDb(): Firestore | null {
  return ensureFirestore();
}

export function getFirebaseStorage(): FirebaseStorage | null {
  return ensureStorage();
}
