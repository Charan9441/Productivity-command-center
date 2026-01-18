import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Zap, X, Target, Flame, Sparkles, Pencil, Timer } from 'lucide-react';
import { cn } from '../utils/helpers';

const difficultyConfig = {
    1: {
        label: 'EASY',
        color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/15',
        icon: Target,
        glow: 'hover:shadow-emerald-500/20',
    },
    2: {
        label: 'MEDIUM',
        color: 'text-amber-400 border-amber-500/40 bg-amber-500/15',
        icon: Flame,
        glow: 'hover:shadow-amber-500/20',
    },
    3: {
        label: 'HARD',
        color: 'text-rose-400 border-rose-500/40 bg-rose-500/15',
        icon: Sparkles,
        glow: 'hover:shadow-rose-500/20',
    },
};

const QuestCard = ({ task, onComplete, onDelete, onEdit, onFocus }) => {
    const config = difficultyConfig[task.difficulty] || difficultyConfig[1];
    const DifficultyIcon = config.icon;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -100, scale: 0.9 }}
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className={cn(
                'relative p-5 rounded-xl transition-all group glass-panel',
                task.completed
                    ? 'opacity-40 grayscale'
                    : `hover:border-violet-500/50 hover:shadow-lg ${config.glow}`
            )}
        >
            {/* Completion Glow Effect */}
            {!task.completed && (
                <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-500/0 via-violet-500/5 to-fuchsia-500/0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
            )}

            <div className="flex items-center gap-4 relative z-10">
                {/* Complete Button */}
                <motion.button
                    onClick={() => onComplete(task.id)}
                    disabled={task.completed}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className={cn(
                        'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all shrink-0',
                        task.completed
                            ? 'bg-emerald-500 border-emerald-500 text-slate-900'
                            : 'border-slate-600 text-transparent hover:border-violet-400 hover:bg-violet-500/20 hover:text-violet-400'
                    )}
                >
                    <CheckCircle2 size={20} strokeWidth={2.5} />
                </motion.button>

                {/* Task Content */}
                <div className="flex-1 min-w-0">
                    <h3
                        className={cn(
                            'font-semibold text-lg truncate',
                            task.completed && 'line-through text-slate-500'
                        )}
                    >
                        {task.text}
                    </h3>

                    <div className="flex items-center gap-3 mt-2">
                        {/* Difficulty Badge */}
                        <span
                            className={cn(
                                'text-[10px] px-2.5 py-1 rounded-full border uppercase font-bold flex items-center gap-1',
                                config.color
                            )}
                        >
                            <DifficultyIcon size={10} />
                            {config.label}
                        </span>

                        {/* Category Badge */}
                        {task.category && task.category !== 'general' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-700/50 text-slate-400 uppercase">
                                {task.category}
                            </span>
                        )}

                        {/* XP Reward */}
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Zap size={12} className="text-amber-400" />
                            <span className="text-amber-400 font-semibold">+{task.difficulty * 25}</span> XP
                        </span>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {/* Focus Button */}
                    <motion.button
                        onClick={() => onFocus && onFocus(task)}
                        title="Start Focus Session"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg text-slate-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all"
                    >
                        <Timer size={18} />
                    </motion.button>

                    {/* Edit Button */}
                    <motion.button
                        onClick={() => onEdit && onEdit(task)}
                        title="Edit Quest"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-amber-500/10 transition-all"
                    >
                        <Pencil size={18} />
                    </motion.button>

                    {/* Delete Button */}
                    <motion.button
                        onClick={() => onDelete(task.id)}
                        title="Delete Quest"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                    >
                        <X size={18} />
                    </motion.button>
                </div>
            </div>
        </motion.div>
    );
};

export default QuestCard;
