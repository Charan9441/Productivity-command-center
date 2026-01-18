import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

/**
 * Custom hook for managing user data
 */
export const useUser = (userId) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchUser = useCallback(async () => {
        try {
            setError(null);
            const res = await axios.get(`${API_URL}/user/${userId}`);
            setUser(res.data.data);
        } catch (err) {
            console.error('Failed to fetch user:', err);
            setError('Failed to load user data');
            // Fallback data
            setUser({
                id: userId,
                xp: 75,
                level: 3,
                xpForNextLevel: 300,
                completedCount: 12,
                streak: 0,
                achievements: []
            });
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    return { user, setUser, loading, error, refetch: fetchUser };
};

/**
 * Custom hook for managing quests
 */
export const useQuests = (userId) => {
    const [quests, setQuests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchQuests = useCallback(async () => {
        try {
            setError(null);
            const res = await axios.get(`${API_URL}/tasks/${userId}`);
            setQuests(res.data.data);
        } catch (err) {
            console.error('Failed to fetch quests:', err);
            setError('Failed to load quests');
            // Fallback data
            setQuests([
                { id: 1, text: 'Defeat the Dragon of Procrastination', difficulty: 3, completed: false },
                { id: 2, text: 'Gather the Scrolls of Knowledge', difficulty: 2, completed: false },
                { id: 3, text: 'Complete the Morning Ritual', difficulty: 1, completed: true },
            ]);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    const addQuest = async (text, difficulty, category) => {
        const optimisticQuest = {
            id: Date.now(),
            text,
            difficulty,
            category,
            completed: false,
            userId,
            isOptimistic: true
        };

        setQuests(prev => [optimisticQuest, ...prev]);

        try {
            const res = await axios.post(`${API_URL}/tasks`, { userId, text, difficulty, category });
            setQuests(prev => prev.map(q =>
                q.id === optimisticQuest.id ? res.data.data : q
            ));
            return { success: true, data: res.data.data };
        } catch (err) {
            // Revert optimistic update
            setQuests(prev => prev.filter(q => q.id !== optimisticQuest.id));
            return { success: false, error: err.message };
        }
    };

    const completeQuest = async (questId) => {
        // Optimistic update
        setQuests(prev => prev.map(q =>
            q.id === questId ? { ...q, completed: true } : q
        ));

        try {
            const res = await axios.put(`${API_URL}/tasks/${questId}/complete`);
            return { success: true, data: res.data.data };
        } catch (err) {
            // Revert on failure
            setQuests(prev => prev.map(q =>
                q.id === questId ? { ...q, completed: false } : q
            ));
            return { success: false, error: err.message };
        }
    };

    const deleteQuest = async (questId) => {
        const previousQuests = quests;
        setQuests(prev => prev.filter(q => q.id !== questId));

        try {
            await axios.delete(`${API_URL}/tasks/${questId}`);
            return { success: true };
        } catch (err) {
            // Revert on failure
            setQuests(previousQuests);
            return { success: false, error: err.message };
        }
    };

    const updateQuest = async (questId, updates) => {
        try {
            const res = await axios.put(`${API_URL}/tasks/${questId}`, updates);
            setQuests(prev => prev.map(q =>
                q.id === questId ? res.data.data : q
            ));
            return { success: true, data: res.data.data };
        } catch (err) {
            return { success: false, error: err.message };
        }
    };

    useEffect(() => {
        fetchQuests();
    }, [fetchQuests]);

    const activeQuests = quests.filter(q => !q.completed);
    const completedQuests = quests.filter(q => q.completed);

    return {
        quests,
        activeQuests,
        completedQuests,
        loading,
        error,
        addQuest,
        completeQuest,
        deleteQuest,
        updateQuest,
        refetch: fetchQuests
    };
};

/**
 * Custom hook for achievements
 */
export const useAchievements = (userId) => {
    const [achievements, setAchievements] = useState({ unlocked: [], all: [] });
    const [loading, setLoading] = useState(true);

    const fetchAchievements = useCallback(async () => {
        try {
            const res = await axios.get(`${API_URL}/user/${userId}/achievements`);
            setAchievements(res.data.data);
        } catch (err) {
            console.error('Failed to fetch achievements:', err);
        } finally {
            setLoading(false);
        }
    }, [userId]);

    useEffect(() => {
        fetchAchievements();
    }, [fetchAchievements]);

    return { achievements, loading, refetch: fetchAchievements };
};
