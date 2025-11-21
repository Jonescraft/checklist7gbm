'use client';

import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'
import { firebaseConfig as localFirebaseConfig } from './config';

// This function now reads environment variables, which is the standard for platforms like Vercel.
function getFirebaseConfig() {
  const envConfig = {
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  };

  // If all required environment variables are present, use them.
  if (envConfig.projectId && envConfig.appId && envConfig.apiKey && envConfig.authDomain) {
    return envConfig;
  }
  
  console.warn("Firebase environment variables not found, falling back to local config. This is expected for local development.");
  // Otherwise, fall back to the local config file.
  return localFirebaseConfig;
}


// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  const firebaseConfig = getFirebaseConfig();

  if (!getApps().length) {
    // Only initialize if the config was successfully retrieved
    if (firebaseConfig) {
      const firebaseApp = initializeApp(firebaseConfig);
      return getSdks(firebaseApp);
    }
    // If config is null, it means env vars are missing.
    // Return a structure that indicates failure to avoid crashes downstream.
    return { firebaseApp: null, auth: null, firestore: null };
  }

  // If already initialized, return the SDKs with the already initialized App
  return getSdks(getApp());
}

export function getSdks(firebaseApp: FirebaseApp | null) {
  if (!firebaseApp) {
    return { firebaseApp: null, auth: null, firestore: null };
  }
  return {
    firebaseApp,
    auth: getAuth(firebaseApp),
    firestore: getFirestore(firebaseApp)
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './non-blocking-updates';
export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
export { setDocNonBlocking, addDocNonBlocking, deleteDocNonBlocking, updateDocNonBlocking } from './non-blocking-updates';
export { initiateAnonymousSignIn } from './non-blocking-login';