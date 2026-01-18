// ============================================
// QUEST LOG SERVER
// Gamified Task Management API
// ============================================

const express = require('express');
const cors = require('cors');
// const bodyParser = require('body-parser'); // Removed in favor of express.json
const db = require('./db');

const app = express();
const PORT = 3000;

// ============================================
// MIDDLEWARE
// ============================================
app.use(cors({
    origin: ['http://localhost:3001', 'http://localhost:3000', 'http://127.0.0.1:3001'],
    credentials: true
}));
app.use(express.json({ limit: '10mb' })); // Increased limit for Base64 images

// Request Logger Middleware
app.use((req, res, next) => {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`\n⚔️  [${timestamp}] ${req.method} ${req.url}`);
    if (Object.keys(req.body).length > 0) {
        console.log('   📦 Body:', JSON.stringify(req.body));
    }
    next();
});

// Error Handling Middleware
const errorHandler = (err, req, res, next) => {
    console.error('   ❌ Error:', err.message);
    res.status(err.status || 500).json({
        success: false,
        error: err.message || 'Internal server error'
    });
};

// ============================================
// API ROUTES
// ============================================

// Health check
app.get('/api/health', (req, res) => {
    console.log('   ✅ Health check passed');
    res.json({
        status: 'ok',
        message: 'Quest Log Server is running!',
        version: '2.0.0',
        features: ['streaks', 'achievements', 'categories']
    });
});

// GET /api/user/:userId - Get user profile and stats
app.get('/api/user/:userId', (req, res) => {
    const { userId } = req.params;
    const user = db.getUser(userId);

    // Check and update streak logic automatically
    db.checkStreak(user);

    console.log(`   👤 Fetched user: ${userId} (Level ${user.level}, ${user.xp} XP, 🔥${user.streak})`);

    res.json({
        success: true,
        data: {
            ...user,
            xpForNextLevel: db.calculateXpForLevel(user.level)
        }
    });
});

// GET /api/user/:userId/stats - Get detailed user stats
app.get('/api/user/:userId/stats', (req, res) => {
    const { userId } = req.params;
    const stats = db.getUserStats(userId);

    console.log(`   📊 Fetched stats for user: ${userId}`);

    res.json({
        success: true,
        data: stats
    });
});

// GET /api/user/:userId/achievements - Get user achievements
app.get('/api/user/:userId/achievements', (req, res) => {
    const { userId } = req.params;
    const userAchievements = db.getUserAchievements(userId);
    const allDefs = db.getAllAchievementDefs();

    console.log(`   🏆 Fetched ${userAchievements.length} achievements for user: ${userId}`);

    res.json({
        success: true,
        data: {
            unlocked: userAchievements,
            all: allDefs
        }
    });
});

// GET /api/tasks/:userId - Get all tasks for a user
app.get('/api/tasks/:userId', (req, res) => {
    const { userId } = req.params;
    const userTasks = db.getUserTasks(userId);

    console.log(`   📋 Fetched ${userTasks.length} tasks for user: ${userId}`);

    res.json({
        success: true,
        data: userTasks
    });
});

// POST /api/tasks - Create a new task
app.post('/api/tasks', (req, res) => {
    const { userId, text, difficulty, category } = req.body;

    // Validation
    if (!userId || !text) {
        console.log('   ❌ Missing required fields');
        return res.status(400).json({
            success: false,
            error: 'userId and text are required'
        });
    }

    if (text.trim().length === 0) {
        return res.status(400).json({
            success: false,
            error: 'Task text cannot be empty'
        });
    }

    const newTask = db.createTask(userId, text, difficulty, category);

    res.status(201).json({
        success: true,
        data: newTask
    });
});

// PUT /api/tasks/:taskId/complete - Mark task as complete
app.put('/api/tasks/:taskId/complete', (req, res) => {
    const { taskId } = req.params;
    const result = db.completeTask(taskId);

    if (result.error) {
        const status = result.error === 'Task not found' ? 404 : 400;
        console.log(`   ❌ ${result.error}`);
        return res.status(status).json({
            success: false,
            error: result.error
        });
    }

    res.json({
        success: true,
        data: {
            task: result.task,
            user: {
                ...result.user,
                xpForNextLevel: db.calculateXpForLevel(result.user.level)
            },
            xpGain: result.xpGain,
            leveledUp: result.leveledUp,
            levelsGained: result.levelsGained,
            newAchievements: result.newAchievements,
            streak: result.streak
        }
    });
});

// PUT /api/tasks/:taskId - Update a task
app.put('/api/tasks/:taskId', (req, res) => {
    const { taskId } = req.params;
    const { text, difficulty, category } = req.body;

    const result = db.updateTask(taskId, { text, difficulty, category });

    if (result.error) {
        const status = result.error === 'Task not found' ? 404 : 400;
        console.log(`   ❌ ${result.error}`);
        return res.status(status).json({
            success: false,
            error: result.error
        });
    }

    res.json({
        success: true,
        data: result.task
    });
});

// DELETE /api/tasks/:taskId - Delete a task
app.delete('/api/tasks/:taskId', (req, res) => {
    const { taskId } = req.params;
    const result = db.deleteTask(taskId);

    if (result.error) {
        console.log(`   ❌ ${result.error}`);
        return res.status(404).json({
            success: false,
            error: result.error
        });
    }

    res.json({
        success: true,
        message: 'Task deleted successfully'
    });
});

// ============================================
// SETTINGS ROUTES
// ============================================

// GET /api/user/:userId/settings - Get user settings
app.get('/api/user/:userId/settings', (req, res) => {
    const { userId } = req.params;
    const settings = db.getUserSettings(userId);

    console.log(`   ⚙️ Fetched settings for user: ${userId}`);

    res.json({
        success: true,
        data: settings
    });
});

// POST /api/user/:userId/settings - Update user settings
app.post('/api/user/:userId/settings', (req, res) => {
    const { userId } = req.params;
    const { pomodoro, shortBreak, longBreak, soundEnabled } = req.body;

    const settings = db.updateUserSettings(userId, {
        pomodoro,
        shortBreak,
        longBreak,
        soundEnabled
    });

    res.json({
        success: true,
        data: settings
    });
});

// ============================================
// FOCUS SESSION ROUTES
// ============================================

// POST /api/user/:userId/focus - Record a completed focus session
app.post('/api/user/:userId/focus', (req, res) => {
    const { userId } = req.params;
    const { minutes, xp } = req.body;

    if (!minutes || minutes < 1) {
        return res.status(400).json({
            success: false,
            error: 'minutes is required and must be at least 1'
        });
    }

    const xpEarned = xp || Math.floor(minutes * 2); // 2 XP per minute if not specified

    // Record the session
    const entry = db.updateUserHistory(userId, minutes, xpEarned);

    // Also add XP to user
    const user = db.getUser(userId);
    const { leveledUp } = db.addXpToUser(user, xpEarned);
    db.updateStreak(user);

    res.json({
        success: true,
        data: {
            entry,
            user: {
                ...user,
                xpForNextLevel: db.calculateXpForLevel(user.level)
            },
            xpEarned,
            leveledUp
        }
    });
});

// GET /api/user/:userId/analytics - Get focus history and stats for analytics
app.get('/api/user/:userId/analytics', (req, res) => {
    const { userId } = req.params;
    const days = parseInt(req.query.days) || 7;

    const history = db.getFocusHistory(userId, days);
    const stats = db.getFocusStats(userId);

    console.log(`   📊 Fetched analytics for user: ${userId} (${days} days)`);

    res.json({
        success: true,
        data: {
            history,
            stats
        }
    });
});

// GET /api/leaderboard - Get top users by level and XP
app.get('/api/leaderboard', (req, res) => {
    const limit = parseInt(req.query.limit) || 10;
    const leaderboard = db.getLeaderboard(limit);

    console.log(`   🏆 Leaderboard fetched (${leaderboard.length} users)`);

    res.json({
        success: true,
        data: leaderboard
    });
});

// GET /api/achievements - Get all achievement definitions
app.get('/api/achievements', (req, res) => {
    const allDefs = db.getAllAchievementDefs();

    console.log(`   📜 Fetched ${allDefs.length} achievement definitions`);

    res.json({
        success: true,
        data: allDefs
    });
});

// ============================================
// SHOP ROUTES
// ============================================

// Get Shop Items
app.get('/api/shop/items', (req, res) => {
    console.log('🛍️  [GET] /api/shop/items');
    const items = db.getShopItems();
    res.json(items);
});

// Buy Item
app.post('/api/shop/buy', (req, res) => {
    const { userId, itemId } = req.body;
    console.log(`💰 [POST] /api/shop/buy - User: ${userId}, Item: ${itemId}`);

    const result = db.buyItem(userId, itemId);
    if (!result.success) {
        return res.status(400).json({ error: result.error });
    }

    res.json(result.user);
});

// Equip Theme
app.post('/api/shop/equip', (req, res) => {
    const { userId, themeId } = req.body;
    console.log(`🎨 [POST] /api/shop/equip - User: ${userId}, Theme: ${themeId}`);

    const result = db.equipTheme(userId, themeId);
    if (!result.success) {
        return res.status(400).json({ error: result.error });
    }

    res.json(result.user);
});

// ============================================
// ARMORY ROUTES
// ============================================

// Get Armory Items
app.get('/api/armory/items', (req, res) => {
    console.log('🛡️  [GET] /api/armory/items');
    const items = db.getArmoryItems();
    res.json(items);
});

// Purchase Armory Item
app.post('/api/armory/purchase', (req, res) => {
    const { userId, itemId } = req.body;
    console.log(`🛡️  [POST] /api/armory/purchase - User: ${userId}, Item: ${itemId}`);

    const result = db.buyItem(userId, itemId);
    if (!result.success) {
        return res.status(400).json({ error: result.error });
    }

    res.json({ success: true, user: result.user });
});

// Update World Clock Cities
app.put('/api/user/:userId/world-clock', (req, res) => {
    const { userId } = req.params;
    const { cities } = req.body;

    console.log(`🌍 [PUT] /api/user/${userId}/world-clock - Updating cities`);

    const result = db.updateUserWorldClock(userId, cities);
    if (!result.success) {
        return res.status(400).json({ error: result.error });
    }

    res.json(result.user);
});

// PUT /api/user/:userId/profile - Update user profile
app.put('/api/user/:userId/profile', (req, res) => {
    const { userId } = req.params;
    const { name, avatar } = req.body;

    const result = db.updateUserProfile(userId, { name, avatar });

    if (result.error) {
        return res.status(404).json({
            success: false,
            error: result.error
        });
    }

    res.json({
        success: true,
        data: result.user
    });
});

// Apply error handler
app.use(errorHandler);

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
    console.log('\n╔═══════════════════════════════════════════════╗');
    console.log('║       ⚔️  QUEST LOG SERVER v2.0 ONLINE  ⚔️      ║');
    console.log('╠═══════════════════════════════════════════════╣');
    console.log(`║  🌐 URL: http://localhost:${PORT}                ║`);
    console.log('╠═══════════════════════════════════════════════╣');
    console.log('║  ✨ NEW FEATURES:                              ║');
    console.log('║  • Daily Streak Tracking                       ║');
    console.log('║  • Achievement System (8 badges)               ║');
    console.log('║  • Task Categories                             ║');
    console.log('║  • Detailed User Stats                         ║');
    console.log('╠═══════════════════════════════════════════════╣');
    console.log('║  📡 Endpoints:                                 ║');
    console.log('║  ───────────────────────────────────────       ║');
    console.log('║  GET    /api/health                            ║');
    console.log('║  GET    /api/user/:userId                      ║');
    console.log('║  GET    /api/user/:userId/stats                ║');
    console.log('║  GET    /api/user/:userId/achievements         ║');
    console.log('║  GET    /api/tasks/:userId                     ║');
    console.log('║  POST   /api/tasks                             ║');
    console.log('║  PUT    /api/tasks/:taskId                     ║');
    console.log('║  PUT    /api/tasks/:taskId/complete            ║');
    console.log('║  DELETE /api/tasks/:taskId                     ║');
    console.log('║  GET    /api/leaderboard                       ║');
    console.log('║  GET    /api/achievements                      ║');
    console.log('╚═══════════════════════════════════════════════╝\n');
    console.log('🎮 Waiting for quests...\n');
});

module.exports = app;
