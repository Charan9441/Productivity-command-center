import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Play,
    Pause,
    RotateCcw,
    Settings,
    X,
    Volume2,
    VolumeX,
    Coffee,
    Target,
    Check,
} from 'lucide-react';

// Import settings context
import { useSettings } from '../contexts/SettingsContext';

// ============================================
// CIRCULAR PROGRESS RING
// ============================================
const CircularProgressRing = ({
    progress,
    size = 200,
    strokeWidth = 8,
    children
}) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg className="transform -rotate-90" width={size} height={size}>
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="rgba(51, 65, 85, 0.5)"
                    strokeWidth={strokeWidth}
                    fill="none"
                />
                {/* Progress circle */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    stroke="url(#pomodoroGradient)"
                    strokeWidth={strokeWidth}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.5, ease: 'easeInOut' }}
                />
                <defs>
                    <linearGradient id="pomodoroGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="50%" stopColor="#d946ef" />
                        <stop offset="100%" stopColor="#f43f5e" />
                    </linearGradient>
                </defs>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                {children}
            </div>
        </div>
    );
};

// ============================================
// FLIP CARD SETTINGS (Local adjustments only)
// Fixed: Removed 3D rotation to prevent mirror-inversion
// ============================================
const FlipCardSettings = ({
    isFlipped,
    onClose,
    localSettings,
    onSave
}) => {
    const [tempSettings, setTempSettings] = useState(localSettings);

    // Sync when localSettings change
    useEffect(() => {
        setTempSettings(localSettings);
    }, [localSettings]);

    const handleSave = () => {
        onSave(tempSettings);
        onClose();
    };

    const updateSetting = (key, value) => {
        setTempSettings(prev => ({ ...prev, [key]: Math.max(1, Math.min(120, value)) }));
    };

    return (
        <AnimatePresence>
            {isFlipped && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 glass-panel rounded-2xl p-6 flex flex-col z-10 bg-slate-900/95"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Settings size={18} className="text-violet-400" />
                            Quick Settings
                        </h3>
                        <button
                            onClick={onClose}
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Settings Form */}
                    <div className="flex-1 space-y-4">
                        {/* Work Duration */}
                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Focus Duration (minutes)</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="1"
                                    max="60"
                                    value={tempSettings.workMinutes}
                                    onChange={(e) => updateSetting('workMinutes', parseInt(e.target.value))}
                                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-500"
                                />
                                <span className="w-12 text-center text-white font-bold">{tempSettings.workMinutes}m</span>
                            </div>
                        </div>

                        {/* Break Duration */}
                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Break Duration (minutes)</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="1"
                                    max="30"
                                    value={tempSettings.breakMinutes}
                                    onChange={(e) => updateSetting('breakMinutes', parseInt(e.target.value))}
                                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                                />
                                <span className="w-12 text-center text-white font-bold">{tempSettings.breakMinutes}m</span>
                            </div>
                        </div>

                        {/* Long Break Duration */}
                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Long Break Duration (minutes)</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min="5"
                                    max="45"
                                    value={tempSettings.longBreakMinutes}
                                    onChange={(e) => updateSetting('longBreakMinutes', parseInt(e.target.value))}
                                    className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <span className="w-12 text-center text-white font-bold">{tempSettings.longBreakMinutes}m</span>
                            </div>
                        </div>

                        {/* Sessions before long break */}
                        <div>
                            <label className="block text-sm text-slate-400 mb-2">Sessions before long break</label>
                            <div className="flex gap-2">
                                {[2, 3, 4, 5].map((num) => (
                                    <button
                                        key={num}
                                        onClick={() => setTempSettings(prev => ({ ...prev, sessionsBeforeLongBreak: num }))}
                                        className={`flex-1 py-2 rounded-lg font-medium transition-all ${tempSettings.sessionsBeforeLongBreak === num
                                            ? 'bg-violet-500 text-white'
                                            : 'bg-slate-800 text-slate-400 hover:text-white'
                                            }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Save Button */}
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleSave}
                        className="w-full py-3 mt-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-xl flex items-center justify-center gap-2"
                    >
                        <Check size={18} />
                        Apply Settings
                    </motion.button>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

// ============================================
// POMODORO WIDGET
// Now uses global SettingsContext
// ============================================
const PomodoroWidget = ({
    className = '',
    size = 'md',
    onSessionComplete,
}) => {
    // Get global settings from context
    const {
        pomodoro,
        shortBreak,
        longBreak,
        soundEnabled: globalSoundEnabled,
        settings: globalSettings,
    } = useSettings();

    // Size configurations
    const sizeConfig = {
        sm: { ring: 160, fontSize: 'text-3xl' },
        md: { ring: 200, fontSize: 'text-4xl' },
        lg: { ring: 280, fontSize: 'text-5xl' },
    };

    const config = sizeConfig[size] || sizeConfig.md;

    // Local settings state (can override global for this session)
    const [localSettings, setLocalSettings] = useState({
        workMinutes: pomodoro,
        breakMinutes: shortBreak,
        longBreakMinutes: longBreak,
        sessionsBeforeLongBreak: 4,
    });

    // Timer state
    const [isWork, setIsWork] = useState(true);
    const [timeLeft, setTimeLeft] = useState(pomodoro * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [sessions, setSessions] = useState(0);
    const [soundEnabled, setSoundEnabled] = useState(globalSoundEnabled);
    const [isFlipped, setIsFlipped] = useState(false);

    const intervalRef = useRef(null);
    const prevSettingsRef = useRef({ pomodoro, shortBreak, longBreak });

    // ============================================
    // CRUCIAL: Sync with global settings when they change
    // Only update if timer is NOT running
    // ============================================
    useEffect(() => {
        const prevSettings = prevSettingsRef.current;
        const settingsChanged = (
            prevSettings.pomodoro !== pomodoro ||
            prevSettings.shortBreak !== shortBreak ||
            prevSettings.longBreak !== longBreak
        );

        if (settingsChanged && !isRunning) {
            console.log('🔄 Settings changed, updating timer...');

            // Update local settings
            setLocalSettings(prev => ({
                ...prev,
                workMinutes: pomodoro,
                breakMinutes: shortBreak,
                longBreakMinutes: longBreak,
            }));

            // Update timeLeft based on current mode
            if (isWork) {
                setTimeLeft(pomodoro * 60);
            } else {
                // Determine if short or long break
                const isLongBreak = sessions > 0 && sessions % localSettings.sessionsBeforeLongBreak === 0;
                setTimeLeft(isLongBreak ? longBreak * 60 : shortBreak * 60);
            }

            // Update sound setting
            setSoundEnabled(globalSoundEnabled);
        }

        // Update ref for next comparison
        prevSettingsRef.current = { pomodoro, shortBreak, longBreak };
    }, [pomodoro, shortBreak, longBreak, globalSoundEnabled, isRunning, isWork, sessions, localSettings.sessionsBeforeLongBreak]);

    // Calculate total time for current mode
    const getTotalTime = useCallback(() => {
        if (isWork) {
            return localSettings.workMinutes * 60;
        }
        const isLongBreak = sessions > 0 && sessions % localSettings.sessionsBeforeLongBreak === 0;
        return isLongBreak ? localSettings.longBreakMinutes * 60 : localSettings.breakMinutes * 60;
    }, [isWork, sessions, localSettings]);

    const totalTime = getTotalTime();
    const progress = ((totalTime - timeLeft) / totalTime) * 100;

    // Format time as MM:SS
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Play notification sound
    const playSound = useCallback(() => {
        if (soundEnabled) {
            try {
                const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
                audio.volume = 0.6;
                audio.play().catch(() => { });
            } catch (e) {
                console.log('Sound playback failed');
            }
        }
    }, [soundEnabled]);

    // Handle timer completion
    const handleComplete = useCallback(() => {
        setIsRunning(false);
        playSound();

        if (isWork) {
            const newSessions = sessions + 1;
            setSessions(newSessions);
            onSessionComplete?.({ type: 'work', duration: localSettings.workMinutes });

            setIsWork(false);
            const isLongBreak = newSessions % localSettings.sessionsBeforeLongBreak === 0;
            setTimeLeft((isLongBreak ? localSettings.longBreakMinutes : localSettings.breakMinutes) * 60);
        } else {
            setIsWork(true);
            setTimeLeft(localSettings.workMinutes * 60);
        }
    }, [isWork, sessions, localSettings, playSound, onSessionComplete]);

    // Timer tick effect
    useEffect(() => {
        if (isRunning && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft((prev) => prev - 1);
            }, 1000);
        } else if (timeLeft === 0 && isRunning) {
            handleComplete();
        }

        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, timeLeft, handleComplete]);

    // Control functions
    const toggleTimer = () => {
        if (isFlipped) return;
        setIsRunning(!isRunning);
    };

    const resetTimer = () => {
        setIsRunning(false);
        setTimeLeft(isWork ? localSettings.workMinutes * 60 : localSettings.breakMinutes * 60);
    };

    const switchMode = (toWork) => {
        setIsRunning(false);
        setIsWork(toWork);
        setTimeLeft(toWork ? localSettings.workMinutes * 60 : localSettings.breakMinutes * 60);
    };

    const handleSaveLocalSettings = (newSettings) => {
        setLocalSettings(newSettings);
        if (!isRunning) {
            setTimeLeft(isWork ? newSettings.workMinutes * 60 : newSettings.breakMinutes * 60);
        }
    };

    return (
        <div className={`relative ${className}`}>
            {/* Main Card */}
            <div className="glass-panel rounded-2xl p-6 relative">
                {/* Front Face - Timer */}
                <motion.div
                    animate={{ opacity: isFlipped ? 0 : 1 }}
                    className="flex flex-col items-center"
                    style={{ pointerEvents: isFlipped ? 'none' : 'auto' }}
                >
                    {/* Header */}
                    <div className="w-full flex items-center justify-between mb-4">
                        <div className="flex gap-2">
                            <button
                                onClick={() => switchMode(true)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${isWork
                                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/50'
                                    : 'text-slate-500 hover:text-white'
                                    }`}
                            >
                                <Target size={12} />
                                Focus
                            </button>
                            <button
                                onClick={() => switchMode(false)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${!isWork
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50'
                                    : 'text-slate-500 hover:text-white'
                                    }`}
                            >
                                <Coffee size={12} />
                                Break
                            </button>
                        </div>
                        <button
                            onClick={() => setIsFlipped(true)}
                            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                        >
                            <Settings size={16} />
                        </button>
                    </div>

                    {/* Session Dots */}
                    <div className="flex gap-1.5 mb-4">
                        {Array.from({ length: localSettings.sessionsBeforeLongBreak }).map((_, i) => (
                            <div
                                key={i}
                                className={`w-2 h-2 rounded-full transition-all ${i < (sessions % localSettings.sessionsBeforeLongBreak)
                                    ? 'bg-violet-500'
                                    : 'bg-slate-700'
                                    }`}
                            />
                        ))}
                    </div>

                    {/* Timer Ring */}
                    <CircularProgressRing progress={progress} size={config.ring}>
                        <div className="text-center">
                            <motion.p
                                key={timeLeft}
                                initial={{ scale: 1.05 }}
                                animate={{ scale: 1 }}
                                className={`${config.fontSize} font-black text-white font-mono`}
                            >
                                {formatTime(timeLeft)}
                            </motion.p>
                            <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">
                                {isWork ? 'Focus' : 'Break'}
                            </p>
                        </div>
                    </CircularProgressRing>

                    {/* Controls */}
                    <div className="flex items-center gap-3 mt-6">
                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={resetTimer}
                            className="w-10 h-10 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-400 hover:text-white transition-all"
                        >
                            <RotateCcw size={18} />
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={toggleTimer}
                            className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg transition-all ${isRunning
                                ? 'bg-rose-500 shadow-rose-500/30'
                                : 'bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-violet-500/30'
                                }`}
                        >
                            {isRunning ? <Pause size={24} /> : <Play size={24} className="ml-0.5" />}
                        </motion.button>

                        <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setSoundEnabled(!soundEnabled)}
                            className="w-10 h-10 rounded-full bg-slate-800/50 flex items-center justify-center text-slate-400 hover:text-white transition-all"
                        >
                            {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
                        </motion.button>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-6 mt-6 text-center">
                        <div>
                            <p className="text-xs text-slate-500 uppercase">Sessions</p>
                            <p className="text-lg font-bold text-violet-400">{sessions}</p>
                        </div>
                        <div className="w-px bg-slate-700" />
                        <div>
                            <p className="text-xs text-slate-500 uppercase">Focus Time</p>
                            <p className="text-lg font-bold text-emerald-400">{sessions * localSettings.workMinutes}m</p>
                        </div>
                    </div>
                </motion.div>

                {/* Back Face - Settings */}
                <FlipCardSettings
                    isFlipped={isFlipped}
                    onClose={() => setIsFlipped(false)}
                    localSettings={localSettings}
                    onSave={handleSaveLocalSettings}
                />
            </div>
        </div>
    );
};

export default PomodoroWidget;
