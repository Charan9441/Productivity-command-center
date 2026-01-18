import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useUser } from '../hooks/useApi';

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
    const { user: authUser } = useAuth();
    const { user: dbUser } = useUser(authUser?.uid); // Fetch user data including settings
    const [currentTheme, setCurrentTheme] = useState('default');

    // Theme definitions matching backend
    const THEMES = {
        'default': {
            '--color-primary': '#8b5cf6', // violet-500
            '--color-primary-glow': 'rgba(139, 92, 246, 0.5)',
            '--color-bg-mesh': '#1e1b4b', // indigo-950
        },
        'crimson-warlord': {
            '--color-primary': '#f43f5e', // rose-500
            '--color-primary-glow': 'rgba(244, 63, 94, 0.5)',
            '--color-bg-mesh': '#450a0a', // red-950
        },
        'cyber-emerald': {
            '--color-primary': '#10b981', // emerald-500
            '--color-primary-glow': 'rgba(16, 185, 129, 0.5)',
            '--color-bg-mesh': '#022c22', // emerald-950
        },
        'golden-legend': {
            '--color-primary': '#f59e0b', // amber-500
            '--color-primary-glow': 'rgba(245, 158, 11, 0.5)',
            '--color-bg-mesh': '#451a03', // amber-950
        },
        'royal-amethyst': {
            '--color-primary': '#d946ef', // fuchsia-500
            '--color-primary-glow': 'rgba(217, 70, 239, 0.5)',
            '--color-bg-mesh': '#4c1d95', // violet-900
        }
    };

    // Apply theme when user data changes
    useEffect(() => {
        if (dbUser?.equippedTheme && THEMES[dbUser.equippedTheme]) {
            applyTheme(dbUser.equippedTheme);
        }
    }, [dbUser]);

    const applyTheme = (themeId) => {
        const theme = THEMES[themeId];
        if (!theme) return;

        const root = document.documentElement;
        Object.entries(theme).forEach(([key, value]) => {
            root.style.setProperty(key, value);
        });
        setCurrentTheme(themeId);
    };

    return (
        <ThemeContext.Provider value={{ currentTheme, applyTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
};
