/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Web app's Firebase configuration retrieved from firebase-applet-config.json
const firebaseConfig = {
  projectId: "gen-lang-client-0097837422",
  appId: "1:883022725455:web:8a2fd5de771f41ad4a853a",
  apiKey: "AIzaSyCRwx5lM2HH8zzc5auXMT12RGKqg_Y7Gjw",
  authDomain: "gen-lang-client-0097837422.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-a2b7c2be-451b-4450-abaf-e6a547310279",
  storageBucket: "gen-lang-client-0097837422.firebasestorage.app",
  messagingSenderId: "883022725455",
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export default app;
