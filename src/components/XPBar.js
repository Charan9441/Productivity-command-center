import React from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

const XPBar = ({ xp, nextLevelXp, level }) => {
    const progress = Math.min((xp / nextLevelXp) * 100, 100);

    return (
        <div className="w-full max-w-lg mx-auto mb-8 relative group">
            {/* Level Badge */}
            <div className="absolute -left-4 -top-4 w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/30 border-2 border-violet-400/50 z-10">
                <div className="text-center">
                    <span className="text-xs text-violet-200 uppercase tracking-widest">LVL</span>
                    <div className="text-2xl font-black text-white -mt-1">{level}</div>
                </div>
            </div>

            {/* XP Info */}
            <div className="flex justify-end text-xs uppercase tracking-widest text-slate-400 mb-2 font-bold pr-2">
                <span className="flex items-center gap-1">
                    <Zap size={12} className="text-amber-400" />
                    {xp} / {nextLevelXp} XP
                </span>
            </div>

            {/* XP Bar Container */}
            <div className="h-6 bg-slate-900/80 rounded-full overflow-hidden border border-slate-700/50 shadow-inner relative ml-8">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-20">
                    <div
                        className="w-full h-full"
                        style={{
                            backgroundImage:
                                'repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(255,255,255,0.03) 10px, rgba(255,255,255,0.03) 20px)',
                        }}
                    />
                </div>

                {/* Progress Fill */}
                <motion.div
                    className="h-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 relative"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ type: 'spring', bounce: 0.2, duration: 1 }}
                >
                    {/* Shimmer Effect */}
                    <div className="absolute top-0 left-0 w-full h-full overflow-hidden">
                        <div className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-shimmer" />
                    </div>

                    {/* Glow Effect */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white/80 blur-sm" />
                </motion.div>
            </div>

            {/* XP to Next Level */}
            <div className="text-right text-xs text-slate-500 mt-1 pr-2">
                {nextLevelXp - xp} XP to next level
            </div>
        </div>
    );
};

export default XPBar;
