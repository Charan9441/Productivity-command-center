// ============================================
// FIREBASE CONFIGURATION
// Command Centre - Productivity Dashboard
// ============================================

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyD9pmJjk_wn4pYox-bWWK6q9nZ-IVzWWIo",
    authDomain: "command-centre-c7c75.firebaseapp.com",
    projectId: "command-centre-c7c75",
    storageBucket: "command-centre-c7c75.firebasestorage.app",
    messagingSenderId: "9043775841",
    appId: "1:9043775841:web:49c1988042ae3b9a367520",
    measurementId: "G-DL2LZVKGER"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics (optional)
export const analytics = getAnalytics(app);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
    prompt: 'select_account' // Always show account picker
});

export default app;
