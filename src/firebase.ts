import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import * as firebaseConfig from '../firebase-applet-config.json';

const config = (firebaseConfig as any).default || firebaseConfig;

console.log('Initializing Firebase with config:', JSON.stringify(config));
const app = initializeApp(config as any);
console.log('Firebase app initialized:', app.name);

export const auth = getAuth(app);
console.log('Auth initialized');

export const db = getFirestore(app, (config as any).firestoreDatabaseId);
console.log('Firestore initialized');

export default app;
