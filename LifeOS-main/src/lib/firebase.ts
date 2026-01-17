
import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence, doc, getDoc, setDoc } from "firebase/firestore";
import { initializeAppCheck, ReCaptchaV3Provider, onTokenChanged } from "firebase/app-check";
import type { Profile, Task } from './types';

const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getFirebaseApp() {
    if (!getApps().length) {
        const app = initializeApp(firebaseConfig);
        if (typeof window !== 'undefined') {
            try {
                // Self-hosting the debug token for local development.
                // This is a simplified approach for demonstration.
                // In a real-world scenario, you would generate a debug token from the Firebase console
                // and securely provide it to your local environment.
                if (window.location.hostname === "localhost") {
                  (self as any).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
                }

                // Initialize App Check
                initializeAppCheck(app, {
                    provider: new ReCaptchaV3Provider('6LeIxAcbAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI'), // Default test key
                    isTokenAutoRefreshEnabled: true
                });
            } catch (err) {
                console.error("App Check initialization error", err);
            }

            // Enable Firestore Persistence
            enableIndexedDbPersistence(getFirestore(app)).catch((err) => {
                if (err.code === 'failed-precondition') {
                    console.warn('Firestore persistence failed: Multiple tabs open?');
                } else if (err.code === 'unimplemented') {
                    console.warn('Firestore persistence failed: Browser not supported?');
                }
            });
        }
        return app;
    }
    return getApp();
}

const app = getFirebaseApp();
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();


// Firestore Functions
export type UserData = {
  profile: Profile | null;
  tasks: Task[];
};

const withRetry = async <T>(operation: () => Promise<T>, retries = 3, delay = 1000): Promise<T> => {
  try {
    // Wait for auth to be initialized before making a request
    await auth.authStateReady();
    return await operation();
  } catch (error: any) {
    if ((error.code === 'permission-denied' || error.code === 'unauthenticated') && retries > 0) {
      console.warn(`Permission denied. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(res => setTimeout(res, delay));
      return withRetry(operation, retries - 1, delay * 2); // Exponential backoff
    }
    throw error;
  }
};


export const saveUserData = async (userId: string, data: Partial<UserData>): Promise<boolean> => {
  if (!auth.currentUser || auth.currentUser.uid !== userId) {
    console.error("User is not authenticated or trying to write to another user's data.");
    return false;
  }
  const userDocRef = doc(db, "users", userId);
  try {
    await withRetry(() => setDoc(userDocRef, data, { merge: true }));
    return true; // Succeeded
  } catch (error) {
    console.error("Failed to save data to Firestore after retries:", error);
    // Data will still be saved to local cache by Firestore offline persistence
    // But we can indicate that the cloud sync failed.
    return false; // Failed
  }
};

export const getUserData = async (userId: string): Promise<UserData | null> => {
  const userDocRef = doc(db, "users", userId);
   const operation = async () => {
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserData;
    }
    return null;
  };
  return withRetry(operation);
};

export const ensureUserData = async (userId: string): Promise<UserData> => {
    const userDocRef = doc(db, "users", userId);
    
    const operation = async () => {
        const docSnap = await getDoc(userDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as UserData;
        } else {
            const defaultData: UserData = { profile: null, tasks: [] };
            await setDoc(userDocRef, defaultData);
            return defaultData;
        }
    };

    return withRetry(operation);
};


export { app, auth, db, googleProvider };
