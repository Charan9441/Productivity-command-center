import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// ============================================
// SETTINGS CONTEXT
// Global state for timer settings
// ============================================

const API_URL = 'http://localhost:3000/api';
const USER_ID = 'hero-1';

// Default settings
const DEFAULT_SETTINGS = {
    pomodoro: 25,
    shortBreak: 5,
    longBreak: 15,
    soundEnabled: true,
};

// Create context
const SettingsContext = createContext(null);

/**
 * Settings Provider
 * Manages global timer settings with backend persistence
 */
export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [saving, setSaving] = useState(false);

    // Fetch settings from backend on mount
    useEffect(() => {
        const fetchSettings = async () => {
            try {
                setError(null);
                const res = await axios.get(`${API_URL}/user/${USER_ID}/settings`);
                if (res.data.success && res.data.data) {
                    setSettings({
                        ...DEFAULT_SETTINGS,
                        ...res.data.data,
                    });
                }
            } catch (err) {
                console.error('Failed to fetch settings:', err);
                setError('Failed to load settings');
                // Keep default settings on error
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    /**
     * Update settings with optimistic UI
     * @param {Object} newSettings - Partial or full settings object
     * @returns {Promise<boolean>} - Success status
     */
    const updateSettings = useCallback(async (newSettings) => {
        // Store previous settings for rollback
        const previousSettings = { ...settings };

        // Optimistic update - update UI immediately
        const mergedSettings = { ...settings, ...newSettings };
        setSettings(mergedSettings);
        setSaving(true);
        setError(null);

        try {
            // Persist to backend
            await axios.post(`${API_URL}/user/${USER_ID}/settings`, mergedSettings);
            console.log('✅ Settings saved to backend');
            return true;
        } catch (err) {
            console.error('Failed to save settings:', err);
            // Rollback on failure
            setSettings(previousSettings);
            setError('Failed to save settings');
            return false;
        } finally {
            setSaving(false);
        }
    }, [settings]);

    /**
     * Reset settings to defaults
     */
    const resetSettings = useCallback(() => {
        setSettings(DEFAULT_SETTINGS);
    }, []);

    /**
     * Get time in seconds for a specific mode
     */
    const getTimeForMode = useCallback((mode) => {
        switch (mode) {
            case 'work':
            case 'pomodoro':
                return settings.pomodoro * 60;
            case 'shortBreak':
            case 'break':
                return settings.shortBreak * 60;
            case 'longBreak':
                return settings.longBreak * 60;
            default:
                return settings.pomodoro * 60;
        }
    }, [settings]);

    const value = {
        settings,
        loading,
        saving,
        error,
        updateSettings,
        resetSettings,
        getTimeForMode,
        // Convenience accessors
        pomodoro: settings.pomodoro,
        shortBreak: settings.shortBreak,
        longBreak: settings.longBreak,
        soundEnabled: settings.soundEnabled,
    };

    return (
        <SettingsContext.Provider value={value}>
            {children}
        </SettingsContext.Provider>
    );
};

/**
 * Custom hook to use settings context
 */
export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (!context) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};

export default SettingsContext;
