import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, CheckCircle2, LayoutList, KanbanSquare } from 'lucide-react';

// Components
import {
    XPBar,
    QuestCard,
    LevelUpModal,
    StatsDisplay,
    QuestForm,
    AchievementsPanel,
    EditQuestModal,
} from '../components';

// Hooks
import { useUser, useQuests, useAchievements } from '../hooks/useApi';
import { fireConfetti, playSound, cn } from '../utils/helpers';

// ============================================
// QUEST LOG PAGE
// ============================================
const QuestLogPage = () => {
    const CURRENT_USER_ID = 'hero-1';

    const { user, setUser } = useUser(CURRENT_USER_ID);
    const {
        activeQuests,
        completedQuests,
        addQuest,
        completeQuest,
        deleteQuest,
        updateQuest,
    } = useQuests(CURRENT_USER_ID);
    const { achievements } = useAchievements(CURRENT_USER_ID);

    const [showLevelUp, setShowLevelUp] = useState(false);
    const [levelUpData, setLevelUpData] = useState({ level: 1, newAchievements: [] });
    const [editingQuest, setEditingQuest] = useState(null);
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'board'
    const [selectedCategory, setSelectedCategory] = useState('all');
    const navigate = useNavigate();

    // Handle adding a new quest
    const handleAddQuest = React.useCallback(async (questData) => {
        const result = await addQuest(questData.text, questData.difficulty, questData.category);
        if (result.success) {
            playSound('complete');
        }
    }, [addQuest]);

    // Handle completing a quest
    const handleCompleteQuest = React.useCallback(async (questId) => {
        const result = await completeQuest(questId);

        if (result.success) {
            const { leveledUp, user: updatedUser, newAchievements = [] } = result.data;
            setUser(updatedUser);

            if (leveledUp) {
                setLevelUpData({ level: updatedUser.level, newAchievements });
                setShowLevelUp(true);
                fireConfetti(confetti, true);
                playSound('levelup');
            } else {
                fireConfetti(confetti, false);
                playSound('complete');
            }

            if (newAchievements.length > 0 && !leveledUp) {
                playSound('achievement');
            }
        } else {
            fireConfetti(confetti, false);
        }
    }, [completeQuest, setUser]);

    // Handle deleting a quest
    const handleDeleteQuest = React.useCallback(async (questId) => {
        await deleteQuest(questId);
    }, [deleteQuest]);

    const handleEditClick = React.useCallback((quest) => {
        setEditingQuest(quest);
    }, []);

    const handleUpdateQuest = React.useCallback(async (questId, updates) => {
        const result = await updateQuest(questId, updates);
        if (result.success) {
            setEditingQuest(null);
            playSound('complete');
        }
    }, [updateQuest]);

    const handleFocusClick = React.useCallback((quest) => {
        navigate('/timer', { state: { selectedTask: quest } });
    }, [navigate]);

    if (!user) return null;

    return (
        <div className="p-6 pb-20 max-w-3xl mx-auto">
            {/* Level Up Modal */}
            <AnimatePresence>
                {showLevelUp && (
                    <LevelUpModal
                        level={levelUpData.level}
                        newAchievements={levelUpData.newAchievements}
                        onClose={() => setShowLevelUp(false)}
                    />
                )}
            </AnimatePresence>

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
            >
                <h1 className="text-3xl font-black text-gradient mb-4">Quest Log</h1>

                {/* Stats */}
                <StatsDisplay user={user} achievements={achievements.unlocked} />

                {/* XP Bar */}
                <XPBar xp={user.xp} nextLevelXp={user.xpForNextLevel} level={user.level} />
            </motion.div>

            {/* Achievements Panel */}
            {achievements.all.length > 0 && (
                <AchievementsPanel unlocked={achievements.unlocked} all={achievements.all} />
            )}

            {/* Add Quest Form */}
            <QuestForm onSubmit={handleAddQuest} />

            {/* Controls: Filters & View Toggle */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
                {/* Filter Tabs */}
                <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0">
                    {['all', 'general', 'work', 'health', 'learning', 'personal'].map(cat => (
                        <button
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={cn(
                                "px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap",
                                selectedCategory === cat
                                    ? "bg-violet-500 text-white shadow-lg shadow-violet-500/25"
                                    : "bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:text-white"
                            )}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* View Toggle */}
                <div className="flex bg-slate-800/50 p-1 rounded-lg border border-slate-700/50">
                    <button
                        onClick={() => setViewMode('list')}
                        className={cn(
                            "p-2 rounded-md transition-all",
                            viewMode === 'list' ? "bg-slate-700 text-white shadow" : "text-slate-500 hover:text-slate-300"
                        )}
                        title="List View"
                    >
                        <LayoutList size={18} />
                    </button>
                    <button
                        onClick={() => setViewMode('board')}
                        className={cn(
                            "p-2 rounded-md transition-all",
                            viewMode === 'board' ? "bg-slate-700 text-white shadow" : "text-slate-500 hover:text-slate-300"
                        )}
                        title="Board View"
                    >
                        <KanbanSquare size={18} />
                    </button>
                </div>
            </div>

            {/* Active Quests */}
            <div className="space-y-3 mb-8">
                {viewMode === 'list' && (
                    <>
                        <h2 className="text-xs uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                            <Target size={14} />
                            Active Quests ({activeQuests.length})
                        </h2>
                        <AnimatePresence mode="popLayout">
                            {activeQuests
                                .filter(q => selectedCategory === 'all' || q.category === selectedCategory)
                                .map((task) => (
                                    <QuestCard
                                        key={task.id}
                                        task={task}
                                        onComplete={handleCompleteQuest}
                                        onDelete={handleDeleteQuest}
                                        onEdit={() => handleEditClick(task)}
                                        onFocus={handleFocusClick}
                                    />
                                ))}
                        </AnimatePresence>
                        {activeQuests.filter(q => selectedCategory === 'all' || q.category === selectedCategory).length === 0 && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-12 text-slate-600"
                            >
                                <Target size={48} className="mx-auto mb-4 opacity-30" />
                                <p>No active quests in this category.</p>
                            </motion.div>
                        )}
                    </>
                )}

                {/* BOARD VIEW */}
                {viewMode === 'board' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 overflow-x-auto pb-4">
                        {['general', 'work', 'health', 'learning', 'personal'].map(colCat => {
                            const colQuests = activeQuests.filter(q => (q.category || 'general') === colCat);
                            if (colQuests.length === 0 && selectedCategory !== 'all' && selectedCategory !== colCat) return null;
                            if (selectedCategory !== 'all' && selectedCategory !== colCat) return null;

                            return (
                                <div key={colCat} className="min-w-[280px]">
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3 px-2 border-l-2 border-slate-700 pl-2">
                                        {colCat} <span className="text-slate-600 font-normal">({colQuests.length})</span>
                                    </h3>
                                    <div className="space-y-3">
                                        {colQuests.map(task => (
                                            <QuestCard
                                                key={task.id}
                                                task={task}
                                                onComplete={handleCompleteQuest}
                                                onDelete={handleDeleteQuest}
                                                onEdit={() => handleEditClick(task)}
                                                onFocus={handleFocusClick}
                                            />
                                        ))}
                                        {colQuests.length === 0 && (
                                            <div className="h-24 rounded-xl border-2 border-dashed border-slate-800 flex items-center justify-center text-slate-700 text-xs">
                                                Empty
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Completed Quests */}
            {completedQuests.length > 0 && (
                <div className="space-y-3">
                    <h2 className="text-xs uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                        <CheckCircle2 size={14} />
                        Completed ({completedQuests.length})
                    </h2>
                    <AnimatePresence mode="popLayout">
                        {completedQuests.map((task) => (
                            <QuestCard
                                key={task.id}
                                task={task}
                                onComplete={handleCompleteQuest}
                                onDelete={handleDeleteQuest}
                            // Completed tasks usually shouldn't be edited or focused
                            />
                        ))}
                    </AnimatePresence>
                </div>
            )}

            {/* Edit Quest Modal */}
            <AnimatePresence>
                {editingQuest && (
                    <EditQuestModal
                        quest={editingQuest}
                        onClose={() => setEditingQuest(null)}
                        onUpdate={handleUpdateQuest}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default QuestLogPage;
