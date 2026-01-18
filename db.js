// ============================================
// QUEST LOG DATABASE MODULE
// In-memory data layer with streak & achievements
// ============================================

// ============================================
// DATA STORES
// ============================================
const users = {};
const tasks = {};
const achievements = {};
let taskIdCounter = 1;

// ============================================
// ACHIEVEMENT DEFINITIONS
// ============================================
const ACHIEVEMENT_DEFS = {
    FIRST_QUEST: {
        id: 'FIRST_QUEST',
        name: 'First Steps',
        description: 'Complete your first quest',
        icon: '🎯',
        xpBonus: 10
    },
    STREAK_3: {
        id: 'STREAK_3',
        name: 'On Fire',
        description: 'Maintain a 3-day streak',
        icon: '🔥',
        xpBonus: 25
    },
    STREAK_7: {
        id: 'STREAK_7',
        name: 'Unstoppable',
        description: 'Maintain a 7-day streak',
        icon: '⚡',
        xpBonus: 50
    },
    QUESTS_10: {
        id: 'QUESTS_10',
        name: 'Adventurer',
        description: 'Complete 10 quests',
        icon: '⚔️',
        xpBonus: 30
    },
    QUESTS_50: {
        id: 'QUESTS_50',
        name: 'Veteran',
        description: 'Complete 50 quests',
        icon: '🛡️',
        xpBonus: 100
    },
    LEVEL_5: {
        id: 'LEVEL_5',
        name: 'Rising Hero',
        description: 'Reach Level 5',
        icon: '⭐',
        xpBonus: 40
    },
    LEVEL_10: {
        id: 'LEVEL_10',
        name: 'Champion',
        description: 'Reach Level 10',
        icon: '👑',
        xpBonus: 100
    },
    HARD_QUEST: {
        id: 'HARD_QUEST',
        name: 'Fearless',
        description: 'Complete a hard quest',
        icon: '💪',
        xpBonus: 15
    }
};

// ============================================
// HELPER FUNCTIONS
// ============================================

// Check if two dates are the same day
const isSameDay = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate();
};

// Check if date1 is exactly one day before date2
const isYesterday = (date1, date2) => {
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    d1.setDate(d1.getDate() + 1);
    return isSameDay(d1, d2);
};

// Calculate XP needed for a level
const calculateXpForLevel = (level) => level * 100;

// ============================================
// USER OPERATIONS
// ============================================

const createUser = (userId) => {
    const now = new Date();
    const today = formatDate(now);

    users[userId] = {
        id: userId,
        displayName: 'Hero', // Default name
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix', // Default avatar
        xp: 0,
        level: 1,
        completedCount: 0,
        streak: 1,
        streakFreezes: 0,
        lastLoginDate: today,
        lastActiveDate: null,
        createdAt: now,
        achievements: [],
        // Timer settings
        settings: {
            pomodoro: 25,
            shortBreak: 5,
            longBreak: 15,
            soundEnabled: true
        },
        // Focus session history
        focusHistory: [],
        // Shop Data
        inventory: ['default'],
        equippedTheme: 'default',
        // World Clock
        worldClockCities: ['America/New_York', 'Europe/London']
    };
    achievements[userId] = [];
    return users[userId];
};

const getUser = (userId) => {
    if (!users[userId]) {
        console.log(`   🆕 Creating new user: ${userId}`);
        return createUser(userId);
    }
    return users[userId];
};

const checkStreak = (user) => {
    const today = formatDate(new Date());
    const lastLogin = user.lastLoginDate;

    // Scenario A: Logged in today - do nothing
    if (lastLogin === today) {
        return user.streak;
    }

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = formatDate(yesterday);

    if (lastLogin === yesterdayStr) {
        // Scenario B: Logged in yesterday - increment streak
        user.streak += 1;
        console.log(`   🔥 Streak incremented to ${user.streak}!`);

        // Reward Rule: Every 2 days get +1 freeze (max 5)
        if (user.streak % 2 === 0) {
            if (user.streakFreezes < 5) {
                user.streakFreezes += 1;
                console.log(`   ❄️ Earned a streak freeze! Total: ${user.streakFreezes}`);
            } else {
                console.log(`   ❄️ Streak freezes capped at 5.`);
            }
        }
    } else {
        // Scenario C: Missed 1+ days
        if (user.streakFreezes > 0) {
            user.streakFreezes -= 1;
            console.log(`   🧊 Streak frozen! Consumed 1 freeze. Remaining: ${user.streakFreezes}`);
            // Streak stays alive
        } else {
            // Frozen broken
            user.streak = 1;
            console.log(`   💔 Streak broken. Reset to 1.`);
        }
    }

    user.lastLoginDate = today;
    return user.streak;
};

const updateUserProfile = (userId, { name, avatar }) => {
    const user = getUser(userId);
    if (!user) return { error: 'User not found' };

    if (name) user.displayName = name;
    if (avatar) user.avatar = avatar;

    console.log(`   👤 Updated profile for ${userId}`);
    return { user };
};

const updateStreak = (user) => {
    const now = new Date();
    const lastActive = user.lastActiveDate ? new Date(user.lastActiveDate) : null;

    if (!lastActive) {
        // First activity ever
        user.streak = 1;
    } else if (isSameDay(lastActive, now)) {
        // Already active today, streak unchanged
    } else if (isYesterday(lastActive, now)) {
        // Active yesterday, increment streak
        user.streak += 1;
    } else {
        // Streak broken, reset to 1
        user.streak = 1;
    }

    user.lastActiveDate = now;
    return user.streak;
};

const addXpToUser = (user, xpGain) => {
    user.xp += xpGain;
    let leveledUp = false;
    let levelsGained = 0;

    // Handle multiple level-ups
    while (user.xp >= calculateXpForLevel(user.level)) {
        user.xp -= calculateXpForLevel(user.level);
        user.level += 1;
        leveledUp = true;
        levelsGained++;
        console.log(`   🎉 LEVEL UP! ${user.id} is now Level ${user.level}!`);
    }

    return { leveledUp, levelsGained };
};

// ============================================
// SETTINGS OPERATIONS
// ============================================

// Update user settings
const updateUserSettings = (userId, newSettings) => {
    const user = getUser(userId);

    // Merge new settings with existing
    user.settings = {
        ...user.settings,
        pomodoro: Math.max(1, Math.min(120, newSettings.pomodoro || user.settings.pomodoro)),
        shortBreak: Math.max(1, Math.min(60, newSettings.shortBreak || user.settings.shortBreak)),
        longBreak: Math.max(1, Math.min(60, newSettings.longBreak || user.settings.longBreak)),
        soundEnabled: typeof newSettings.soundEnabled === 'boolean' ? newSettings.soundEnabled : user.settings.soundEnabled
    };

    console.log(`   ⚙️ Updated settings for user: ${userId}`);
    return user.settings;
};

// Get user settings
const getUserSettings = (userId) => {
    const user = getUser(userId);
    return user.settings;
};

// ============================================
// FOCUS HISTORY OPERATIONS
// ============================================

// Format date as YYYY-MM-DD
const formatDate = (date) => {
    const d = new Date(date);
    return d.toISOString().split('T')[0];
};

// Record a focus session
const updateUserHistory = (userId, minutes, xp) => {
    const user = getUser(userId);
    const today = formatDate(new Date());

    // Find or create today's entry
    let todayEntry = user.focusHistory.find(entry => entry.date === today);

    if (todayEntry) {
        // Update existing entry
        todayEntry.minutes += minutes;
        todayEntry.xp += xp;
        todayEntry.sessions += 1;
    } else {
        // Create new entry
        todayEntry = {
            date: today,
            minutes: minutes,
            xp: xp,
            sessions: 1
        };
        user.focusHistory.push(todayEntry);
    }

    // Keep only last 30 days
    user.focusHistory = user.focusHistory
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 30);

    console.log(`   ⏱️ Recorded focus session: ${minutes}m, +${xp} XP`);

    return todayEntry;
};

// Get focus history for analytics
const getFocusHistory = (userId, days = 7) => {
    const user = getUser(userId);
    const history = user.focusHistory || [];

    // Get last N days
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    // Filter and fill in missing days with zeros
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateStr = formatDate(date);

        const entry = history.find(h => h.date === dateStr);
        result.push({
            date: dateStr,
            minutes: entry?.minutes || 0,
            xp: entry?.xp || 0,
            sessions: entry?.sessions || 0
        });
    }

    return result;
};

// Get focus stats summary
const getFocusStats = (userId) => {
    const user = getUser(userId);
    const history = user.focusHistory || [];

    const totalSessions = history.reduce((sum, h) => sum + (h.sessions || 0), 0);
    const totalMinutes = history.reduce((sum, h) => sum + h.minutes, 0);
    const totalXp = history.reduce((sum, h) => sum + h.xp, 0);

    return {
        totalSessions,
        totalMinutes,
        totalHours: Math.round(totalMinutes / 60 * 10) / 10,
        totalXp
    };
};

// ============================================
// ACHIEVEMENT OPERATIONS
// ============================================

const checkAndUnlockAchievements = (user) => {
    const newAchievements = [];
    const userAchievements = achievements[user.id] || [];
    const unlockedIds = userAchievements.map(a => a.id);

    // First Quest
    if (user.completedCount >= 1 && !unlockedIds.includes('FIRST_QUEST')) {
        newAchievements.push(ACHIEVEMENT_DEFS.FIRST_QUEST);
    }

    // Streak achievements
    if (user.streak >= 3 && !unlockedIds.includes('STREAK_3')) {
        newAchievements.push(ACHIEVEMENT_DEFS.STREAK_3);
    }
    if (user.streak >= 7 && !unlockedIds.includes('STREAK_7')) {
        newAchievements.push(ACHIEVEMENT_DEFS.STREAK_7);
    }

    // Quest count achievements
    if (user.completedCount >= 10 && !unlockedIds.includes('QUESTS_10')) {
        newAchievements.push(ACHIEVEMENT_DEFS.QUESTS_10);
    }
    if (user.completedCount >= 50 && !unlockedIds.includes('QUESTS_50')) {
        newAchievements.push(ACHIEVEMENT_DEFS.QUESTS_50);
    }

    // Level achievements
    if (user.level >= 5 && !unlockedIds.includes('LEVEL_5')) {
        newAchievements.push(ACHIEVEMENT_DEFS.LEVEL_5);
    }
    if (user.level >= 10 && !unlockedIds.includes('LEVEL_10')) {
        newAchievements.push(ACHIEVEMENT_DEFS.LEVEL_10);
    }

    // Award achievements
    let bonusXp = 0;
    newAchievements.forEach(achievement => {
        const earned = {
            ...achievement,
            unlockedAt: new Date()
        };
        achievements[user.id].push(earned);
        user.achievements.push(achievement.id);
        bonusXp += achievement.xpBonus;
        console.log(`   🏆 Achievement unlocked: ${achievement.name}!`);
    });

    return { newAchievements, bonusXp };
};

const getUserAchievements = (userId) => {
    return achievements[userId] || [];
};

const getAllAchievementDefs = () => {
    return Object.values(ACHIEVEMENT_DEFS);
};

// ============================================
// TASK OPERATIONS
// ============================================

const createTask = (userId, text, difficulty, category = 'general') => {
    // Sanitize input
    const sanitizedText = text.trim().slice(0, 200);
    const validDifficulty = Math.max(1, Math.min(3, difficulty || Math.floor(Math.random() * 3) + 1));

    const newTask = {
        id: taskIdCounter++,
        userId,
        text: sanitizedText,
        difficulty: validDifficulty,
        category,
        completed: false,
        createdAt: new Date(),
        completedAt: null
    };

    tasks[newTask.id] = newTask;
    console.log(`   ✨ Created quest #${newTask.id}: "${sanitizedText}" (Tier ${validDifficulty})`);

    return newTask;
};

const getTask = (taskId) => {
    return tasks[taskId] || null;
};

const getUserTasks = (userId) => {
    return Object.values(tasks).filter(task => task.userId === userId);
};

const completeTask = (taskId) => {
    const task = tasks[taskId];
    if (!task) return { error: 'Task not found' };
    if (task.completed) return { error: 'Task already completed' };

    task.completed = true;
    task.completedAt = new Date();

    const user = getUser(task.userId);
    user.completedCount += 1;

    // Update streak
    const streak = updateStreak(user);
    console.log(`   🔥 Streak: ${streak} days`);

    // Calculate XP
    const baseXp = task.difficulty * 25;
    const { leveledUp, levelsGained } = addXpToUser(user, baseXp);

    // Check for hard quest achievement
    if (task.difficulty === 3 && !user.achievements.includes('HARD_QUEST')) {
        const earned = { ...ACHIEVEMENT_DEFS.HARD_QUEST, unlockedAt: new Date() };
        if (!achievements[user.id]) achievements[user.id] = [];
        achievements[user.id].push(earned);
        user.achievements.push('HARD_QUEST');
        console.log(`   🏆 Achievement unlocked: Fearless!`);
    }

    // Check other achievements
    const { newAchievements, bonusXp } = checkAndUnlockAchievements(user);

    // Add bonus XP from achievements
    if (bonusXp > 0) {
        addXpToUser(user, bonusXp);
        console.log(`   ⭐ Bonus XP from achievements: +${bonusXp}`);
    }

    console.log(`   ⚔️ Quest #${taskId} completed! +${baseXp} XP`);

    return {
        task,
        user,
        xpGain: baseXp,
        leveledUp,
        levelsGained,
        newAchievements,
        streak
    };
};

const updateTask = (taskId, updates) => {
    const task = tasks[taskId];
    if (!task) return { error: 'Task not found' };
    if (task.completed) return { error: 'Cannot update completed task' };

    if (updates.text) task.text = updates.text.trim().slice(0, 200);
    if (updates.difficulty) task.difficulty = Math.max(1, Math.min(3, updates.difficulty));
    if (updates.category) task.category = updates.category;
    task.updatedAt = new Date();

    console.log(`   📝 Updated quest #${taskId}`);
    return { task };
};

const deleteTask = (taskId) => {
    const task = tasks[taskId];
    if (!task) return { error: 'Task not found' };

    delete tasks[taskId];
    console.log(`   🗑️ Deleted quest #${taskId}: "${task.text}"`);
    return { success: true };
};

// ============================================
// STATS & LEADERBOARD
// ============================================

const getUserStats = (userId) => {
    const user = getUser(userId);
    const userTasks = getUserTasks(userId);

    const activeTasks = userTasks.filter(t => !t.completed);
    const completedTasks = userTasks.filter(t => t.completed);

    // Tasks by difficulty
    const byDifficulty = {
        easy: completedTasks.filter(t => t.difficulty === 1).length,
        medium: completedTasks.filter(t => t.difficulty === 2).length,
        hard: completedTasks.filter(t => t.difficulty === 3).length
    };

    // Total XP earned (approximate)
    const totalXpEarned = completedTasks.reduce((sum, t) => sum + (t.difficulty * 25), 0);

    return {
        user: {
            ...user,
            xpForNextLevel: calculateXpForLevel(user.level)
        },
        stats: {
            totalTasks: userTasks.length,
            activeTasks: activeTasks.length,
            completedTasks: completedTasks.length,
            totalXpEarned,
            byDifficulty,
            achievementCount: user.achievements.length
        }
    };
};

const getLeaderboard = (limit = 10) => {
    return Object.values(users)
        .sort((a, b) => {
            if (b.level !== a.level) return b.level - a.level;
            return b.xp - a.xp;
        })
        .slice(0, limit)
        .map(user => ({
            id: user.id,
            level: user.level,
            xp: user.xp,
            completedCount: user.completedCount,
            streak: user.streak,
            achievementCount: user.achievements.length
        }));
};

// ============================================
// SHOP & ARMORY OPERATIONS
// ============================================

const SHOP_ITEMS = [
    {
        id: 'default',
        name: 'Default Slate',
        type: 'theme',
        cost: 0,
        description: 'Standard issue productivity theme.',
        colors: { primary: 'violet', background: 'slate' }
    },
    {
        id: 'crimson-warlord',
        name: 'Crimson Warlord',
        type: 'theme',
        cost: 500,
        description: 'Aggressive red theme for high intensity. (+5% Focus)',
        colors: { primary: 'rose', background: 'neutral' }
    },
    {
        id: 'cyber-emerald',
        name: 'Cyber Emerald',
        type: 'theme',
        cost: 1000,
        description: 'Matrix-inspired green for coding focus.',
        colors: { primary: 'emerald', background: 'zinc' }
    }
    // ... other themes can remain
];

const ARMORY_ITEMS = [
    {
        id: 'badge_focus_warrior',
        name: 'Focus Warrior',
        type: 'badge',
        rarity: 'rare',
        price: 250,
        description: 'A badge that glows brighter the longer you focus.',
        stages: [
            { stage: 1, name: 'Iron Will', minutesRequired: 0, visual: '🛡️' },
            { stage: 2, name: 'Steel Focus', minutesRequired: 120, visual: '⚔️' },
            { stage: 3, name: 'Plasma Soul', minutesRequired: 600, visual: '💠' }
        ]
    },
    {
        id: 'frame_neon_cyber',
        name: 'Neon Halo',
        type: 'avatar_frame',
        rarity: 'epic',
        price: 1500,
        description: 'A holographic frame that reacts to your streak.',
        stages: [
            { stage: 1, name: 'Dim Neon', minutesRequired: 0, visual: '🔵' },
            { stage: 2, name: 'Bright Neon', minutesRequired: 300, visual: '🔷' },
            { stage: 3, name: 'Overcharged', minutesRequired: 1000, visual: '🌟' }
        ]
    },
    // ANTIGRAVITY COLLECTION
    {
        id: 'badge_grav_lifter',
        name: 'Grav-Lifter Badge',
        type: 'badge',
        rarity: 'epic',
        collection: 'antigravity',
        price: 3000,
        description: 'A badge that defies gravity, floating higher as your focus increases.',
        stages: [
            { stage: 1, name: 'Magnetic Puck', minutesRequired: 0, visual: '🧲' },
            { stage: 2, name: 'Hover Field', minutesRequired: 1000, visual: '🛸' },
            { stage: 3, name: 'Anti-Gravity Platform', minutesRequired: 2500, visual: '⚛️' }
        ]
    },
    {
        id: 'frame_zero_g',
        name: 'Zero-G Halo',
        type: 'avatar_frame',
        rarity: 'legendary',
        collection: 'antigravity',
        price: 5000,
        description: 'An avatar frame surrounded by floating debris and orbital rings.',
        stages: [
            { stage: 1, name: 'Orbital Ring', minutesRequired: 0, visual: '🪐' },
            { stage: 2, name: 'Drifting Asteroids', minutesRequired: 1500, visual: '☄️' },
            { stage: 3, name: 'Kessler Syndrome', minutesRequired: 4000, visual: '🌌' }
        ]
    },
    {
        id: 'theme_orbital_drift',
        name: 'Orbital Drift',
        type: 'theme',
        rarity: 'legendary',
        collection: 'antigravity',
        price: 7500,
        description: 'A full app theme that makes the UI feel like it\'s floating in space.',
        stages: [
            { stage: 1, name: 'Deep Space', minutesRequired: 0, visual: '🌑' },
            { stage: 2, name: 'Planetary View', minutesRequired: 2000, visual: '🌍' },
            { stage: 3, name: 'Galactic Motion', minutesRequired: 5000, visual: '🌠' }
        ]
    }
];

const getShopItems = () => SHOP_ITEMS;
const getArmoryItems = () => ARMORY_ITEMS;

const buyItem = (userId, itemId) => {
    // Check both shops
    let item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) item = ARMORY_ITEMS.find(i => i.id === itemId);

    const user = getUser(userId);

    if (!item) return { success: false, error: 'Item not found' };
    if (!user.inventory) user.inventory = ['default'];
    if (user.inventory.includes(itemId)) return { success: false, error: 'Item already owned' };
    if (user.xp < (item.cost || item.price)) return { success: false, error: 'Insufficient XP' }; // Handle 'cost' vs 'price' naming

    // Transaction
    user.xp -= (item.cost || item.price);
    user.inventory.push(itemId);
    console.log(`   💰 Purchased ${item.name} for ${userId}`);

    return { success: true, user, item };
};

const equipTheme = (userId, themeId) => {
    const user = getUser(userId);
    if (!user.inventory) user.inventory = ['default'];
    if (!user.inventory.includes(themeId)) return { success: false, error: 'Theme not owned' };
    user.equippedTheme = themeId;
    return { success: true, user };
};

const updateUserWorldClock = (userId, cities) => {
    const user = getUser(userId);
    if (!user) return { success: false, error: 'User not found' };
    user.worldClockCities = cities;
    return { success: true, user };
};

// ============================================
// EXPORTS
// ============================================
module.exports = {
    // User operations
    getUser,
    updateStreak,
    checkStreak,
    updateUserProfile,
    addXpToUser,
    calculateXpForLevel,

    // Task operations
    createTask,
    getTask,
    getUserTasks,
    completeTask,
    updateTask,
    deleteTask,

    // Achievement operations
    getUserAchievements,
    getAllAchievementDefs,
    checkAndUnlockAchievements,

    // Settings operations
    updateUserSettings,
    getUserSettings,

    // Focus history operations
    updateUserHistory,
    getFocusHistory,
    getFocusStats,

    // Shop/Armory Ops
    getShopItems,
    getArmoryItems,
    buyItem, // Generic buy function
    equipTheme,
    updateUserWorldClock,

    // Stats
    getUserStats,
    getLeaderboard,

    // Constants
    ACHIEVEMENT_DEFS
};
