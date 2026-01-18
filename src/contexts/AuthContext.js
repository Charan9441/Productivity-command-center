import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase-config';

// ============================================
// AUTH CONTEXT
// Real Firebase Authentication
// ============================================

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Listen to auth state changes
    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            if (firebaseUser) {
                // User is signed in
                setUser({
                    uid: firebaseUser.uid,
                    email: firebaseUser.email,
                    displayName: firebaseUser.displayName || 'Adventurer',
                    photoURL: firebaseUser.photoURL,
                });
            } else {
                // User is signed out
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // ============================================
    // GOOGLE SIGN IN
    // ============================================
    const signInWithGoogle = async () => {
        setError(null);
        setLoading(true);
        try {
            const result = await signInWithPopup(auth, googleProvider);
            console.log('✅ Google sign-in successful:', result.user.email);
            return { success: true, user: result.user };
        } catch (err) {
            console.error('❌ Google sign-in error:', err.message);
            setError(err.message);
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    };

    // ============================================
    // EMAIL/PASSWORD SIGN IN
    // ============================================
    const signInWithEmail = async (email, password) => {
        setError(null);
        setLoading(true);
        try {
            const result = await signInWithEmailAndPassword(auth, email, password);
            console.log('✅ Email sign-in successful:', result.user.email);
            return { success: true, user: result.user };
        } catch (err) {
            console.error('❌ Email sign-in error:', err.message);
            setError(err.message);
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    };

    // ============================================
    // EMAIL/PASSWORD SIGN UP
    // ============================================
    const signUpWithEmail = async (email, password) => {
        setError(null);
        setLoading(true);
        try {
            const result = await createUserWithEmailAndPassword(auth, email, password);
            console.log('✅ Account created:', result.user.email);
            return { success: true, user: result.user };
        } catch (err) {
            console.error('❌ Sign-up error:', err.message);
            setError(err.message);
            return { success: false, error: err.message };
        } finally {
            setLoading(false);
        }
    };

    // ============================================
    // SIGN OUT
    // ============================================
    const logout = async () => {
        setError(null);
        try {
            await signOut(auth);
            console.log('✅ Signed out');
            return { success: true };
        } catch (err) {
            console.error('❌ Sign-out error:', err.message);
            setError(err.message);
            return { success: false, error: err.message };
        }
    };

    const value = {
        user,
        loading,
        error,
        isAuthenticated: !!user,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;
