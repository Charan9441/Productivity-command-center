import React from 'react';
import { motion } from 'framer-motion';
import { Target, Flame, Trophy, Zap } from 'lucide-react';

const StatsDisplay = ({ user, achievements = [] }) => {
    return (
        <div className="flex flex-wrap gap-3 justify-center mb-6">
            {/* Completed Quests */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel-light px-4 py-2 rounded-xl flex items-center gap-2"
            >
                <Target size={16} className="text-violet-400" />
                <span className="text-sm text-slate-400">Completed:</span>
                <span className="font-bold text-white">{user.completedCount || 0}</span>
            </motion.div>

            {/* Streak */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-panel-light px-4 py-2 rounded-xl flex items-center gap-2"
            >
                <Flame size={16} className={user.streak > 0 ? "text-orange-400" : "text-slate-500"} />
                <span className="text-sm text-slate-400">Streak:</span>
                <span className={`font-bold ${user.streak > 0 ? 'text-orange-400' : 'text-white'}`}>
                    {user.streak || 0}
                    {user.streak >= 3 && ' 🔥'}
                </span>
            </motion.div>

            {/* Achievements */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-panel-light px-4 py-2 rounded-xl flex items-center gap-2"
            >
                <Trophy size={16} className="text-amber-400" />
                <span className="text-sm text-slate-400">Badges:</span>
                <span className="font-bold text-amber-400">{achievements.length || user.achievements?.length || 0}</span>
            </motion.div>

            {/* Total XP (optional) */}
            {user.totalXp && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-panel-light px-4 py-2 rounded-xl flex items-center gap-2"
                >
                    <Zap size={16} className="text-emerald-400" />
                    <span className="text-sm text-slate-400">Total XP:</span>
                    <span className="font-bold text-emerald-400">{user.totalXp}</span>
                </motion.div>
            )}
        </div>
    );
};

export default StatsDisplay;
