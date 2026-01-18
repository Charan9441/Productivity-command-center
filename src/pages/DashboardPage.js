import React from 'react';
import { motion } from 'framer-motion';
import {
    Sword,
    Target,
    Trophy,
    Flame,
    TrendingUp,
    Clock,
    CheckCircle2,
    Zap
} from 'lucide-react';
import { useUser, useQuests } from '../hooks/useApi';
import { WorldClockWidget, TiltCardRaw, CalculatorWidget } from '../components';

// ============================================
// STAT CARD - With 3D Tilt Effect
// ============================================
const StatCard = ({ icon: Icon, label, value, color, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
    >
        <TiltCardRaw tiltMaxAngleX={15} tiltMaxAngleY={15} scale={1.03}>
            <div className="glass-panel rounded-2xl p-4 border border-slate-800">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                        <Icon size={20} />
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs uppercase tracking-wide">{label}</p>
                        <p className="text-xl font-bold text-white">{value}</p>
                    </div>
                </div>
            </div>
        </TiltCardRaw>
    </motion.div>
);

// ============================================
// QUICK ACTIONS - With 3D Tilt Effect
// ============================================
const QuickActions = ({ onNavigate }) => {
    const actions = [
        { id: 'quests', label: 'New Quest', icon: Sword, color: 'from-violet-500 to-fuchsia-500' },
        { id: 'timer', label: 'Start Timer', icon: Clock, color: 'from-emerald-500 to-teal-500' },
        { id: 'analytics', label: 'View Stats', icon: TrendingUp, color: 'from-amber-500 to-orange-500' },
    ];

    return (
        <TiltCardRaw glareMaxOpacity={0.3}>
            <div className="glass-panel rounded-2xl p-5 border border-slate-800">
                <h3 className="text-xs uppercase tracking-widest text-slate-500 mb-4 font-bold">
                    Quick Actions
                </h3>
                <div className="grid grid-cols-3 gap-2">
                    {actions.map((action) => {
                        const Icon = action.icon;
                        return (
                            <motion.button
                                key={action.id}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => onNavigate(action.id)}
                                className={`aspect-square rounded-xl bg-gradient-to-br ${action.color} text-white flex flex-col items-center justify-center gap-2 shadow-lg`}
                            >
                                <Icon size={22} />
                                <span className="text-[10px] font-medium">{action.label}</span>
                            </motion.button>
                        );
                    })}
                </div>
            </div>
        </TiltCardRaw>
    );
};

// ============================================
// ACTIVE QUESTS - With 3D Tilt Effect
// ============================================
const ActiveQuests = ({ quests, onNavigate }) => {
    const activeQuests = quests.filter(q => !q.completed).slice(0, 5);

    return (
        <TiltCardRaw glareMaxOpacity={0.3}>
            <div className="glass-panel rounded-2xl p-5 border border-slate-800 flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-xs uppercase tracking-widest text-slate-500 font-bold flex items-center gap-2">
                        <Target size={12} />
                        Active Quests
                    </h3>
                    <button
                        onClick={() => onNavigate('quests')}
                        className="text-[10px] text-violet-400 hover:text-violet-300"
                    >
                        View All →
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
                    {activeQuests.length > 0 ? (
                        activeQuests.map((quest) => (
                            <div
                                key={quest.id}
                                className="flex items-center gap-2 p-2.5 rounded-lg bg-slate-800/50 border border-slate-700/30"
                            >
                                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${quest.difficulty === 3 ? 'bg-rose-500' :
                                    quest.difficulty === 2 ? 'bg-amber-500' : 'bg-emerald-500'
                                    }`} />
                                <span className="flex-1 text-xs text-slate-300 truncate">{quest.text}</span>
                                <span className="text-[10px] text-amber-400 flex items-center gap-0.5 flex-shrink-0">
                                    <Zap size={8} />
                                    +{quest.difficulty * 25}
                                </span>
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-600 text-center py-4 text-xs">
                            No active quests
                        </p>
                    )}
                </div>
            </div>
        </TiltCardRaw>
    );
};

// ============================================
// MAIN DASHBOARD PAGE (No Timer)
// ============================================
const DashboardPage = ({ onNavigate }) => {
    const { user } = useUser('hero-1');
    const { quests } = useQuests('hero-1');

    const stats = [
        { icon: Trophy, label: 'Level', value: user?.level || 1, color: 'bg-amber-500/20 text-amber-400' },
        { icon: Zap, label: 'XP', value: user?.xp || 0, color: 'bg-violet-500/20 text-violet-400' },
        { icon: CheckCircle2, label: 'Completed', value: user?.completedCount || 0, color: 'bg-emerald-500/20 text-emerald-400' },
        { icon: Flame, label: 'Streak', value: `${user?.streak || 0}d`, color: 'bg-orange-500/20 text-orange-400' },
    ];

    return (
        <div className="p-4 lg:p-6 h-full flex flex-col gap-4 lg:gap-6 max-w-5xl mx-auto">

            {/* TOP ROW: Stats Bar (4 cards with tilt) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {stats.map((stat, index) => (
                    <StatCard key={stat.label} {...stat} delay={index * 0.05} />
                ))}
            </div>

            {/* MAIN GRID: 2 Column Layout */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6 min-h-0">

                {/* Column 1: Quick Actions + Active Quests */}
                <div className="flex flex-col gap-4 min-h-0">
                    <QuickActions onNavigate={onNavigate} />
                    <ActiveQuests quests={quests} onNavigate={onNavigate} />
                </div>

                {/* Column 2: Widgets */}
                <div className="flex flex-col gap-6">
                    <TiltCardRaw glareMaxOpacity={0.3}>
                        <WorldClockWidget maxCities={4} className="h-full" />
                    </TiltCardRaw>

                    <CalculatorWidget />
                </div>
            </div>

            {/* FOOTER: Motivational Quote */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-slate-600 text-xs text-center italic hidden lg:block"
            >
                "Every quest completed is a step towards mastery."
            </motion.p>
        </div>
    );
};

export default DashboardPage;
