import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/helpers';

const AchievementBadge = ({ achievement, unlocked = false, size = 'md' }) => {
    const sizes = {
        sm: 'w-10 h-10 text-lg',
        md: 'w-14 h-14 text-2xl',
        lg: 'w-20 h-20 text-4xl',
    };

    return (
        <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            className={cn(
                'relative rounded-full flex items-center justify-center transition-all',
                sizes[size],
                unlocked
                    ? 'bg-gradient-to-br from-amber-500/30 to-yellow-600/30 border-2 border-amber-500/50 shadow-lg shadow-amber-500/20'
                    : 'bg-slate-800/50 border border-slate-700/50 grayscale opacity-40'
            )}
            title={unlocked ? `${achievement.name}: ${achievement.description}` : 'Locked'}
        >
            <span className={cn(!unlocked && 'filter blur-[2px]')}>
                {achievement.icon}
            </span>

            {/* Unlocked glow effect */}
            {unlocked && (
                <div className="absolute inset-0 rounded-full bg-amber-400/20 animate-pulse pointer-events-none" />
            )}
        </motion.div>
    );
};

const AchievementsPanel = ({ unlocked = [], all = [] }) => {
    const unlockedIds = unlocked.map((a) => a.id);

    return (
        <div className="glass-panel rounded-2xl p-6 mb-8">
            <h3 className="text-sm uppercase tracking-widest text-slate-400 mb-4 font-bold flex items-center gap-2">
                🏆 Achievements
                <span className="text-amber-400">({unlocked.length}/{all.length})</span>
            </h3>

            <div className="flex flex-wrap gap-3 justify-center">
                {all.map((achievement) => (
                    <div key={achievement.id} className="text-center">
                        <AchievementBadge
                            achievement={achievement}
                            unlocked={unlockedIds.includes(achievement.id)}
                            size="md"
                        />
                        <p className="text-[10px] text-slate-500 mt-1 max-w-[60px] truncate">
                            {achievement.name}
                        </p>
                    </div>
                ))}
            </div>

            {unlocked.length === 0 && (
                <p className="text-center text-slate-600 text-sm mt-4">
                    Complete quests to unlock achievements!
                </p>
            )}
        </div>
    );
};

export { AchievementBadge, AchievementsPanel };
export default AchievementBadge;
