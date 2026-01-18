import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Timer, Zap, Target, Coffee } from 'lucide-react';
import { PomodoroWidget } from '../components';

// ============================================
// TIMER PAGE - Uses PomodoroWidget
// ============================================
// ============================================
// TIMER PAGE - Uses PomodoroWidget
// ============================================
const TimerPage = () => {
    const location = useLocation();
    const selectedTask = location.state?.selectedTask;

    const handleSessionComplete = (data) => {
        console.log('🎉 Session complete!', data);
        // Could integrate with backend to award XP here
    };

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
            >
                <h1 className="text-3xl font-black text-gradient mb-2">Focus Timer</h1>
                {selectedTask ? (
                    <div className="flex items-center justify-center gap-2 text-violet-300 bg-violet-500/10 px-4 py-2 rounded-full inline-flex mx-auto border border-violet-500/20">
                        <Target size={16} />
                        <span>Focusing on: <strong>{selectedTask.text}</strong></span>
                    </div>
                ) : (
                    <p className="text-slate-400">Stay focused, earn XP, level up your productivity</p>
                )}
            </motion.div>

            {/* Main Timer Widget */}
            <div className="flex justify-center mb-8">
                <PomodoroWidget
                    size="lg"
                    onSessionComplete={handleSessionComplete}
                    className="w-full max-w-md"
                />
            </div>

            {/* Tips Section */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="glass-panel rounded-2xl p-6 max-w-md mx-auto"
            >
                <h3 className="text-sm uppercase tracking-widest text-slate-400 mb-4 font-bold flex items-center gap-2">
                    <Target size={14} />
                    Pomodoro Technique Tips
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                    <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center text-xs font-bold shrink-0">1</span>
                        <span>Choose a task and focus only on it during the work session</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold shrink-0">2</span>
                        <span>Take a short break to rest your mind between sessions</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold shrink-0">3</span>
                        <span>After 4 sessions, reward yourself with a longer break</span>
                    </li>
                    <li className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center text-xs font-bold shrink-0">4</span>
                        <span>Click the ⚙️ icon to customize your timer durations</span>
                    </li>
                </ul>
            </motion.div>

            {/* Keyboard Shortcuts */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-6 text-center"
            >
                <p className="text-slate-600 text-xs">
                    Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">Space</kbd> to start/pause • <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">R</kbd> to reset
                </p>
            </motion.div>
        </div>
    );
};

export default TimerPage;
