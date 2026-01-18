import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    Clock,
    Coffee,
    Zap,
    Volume2,
    VolumeX,
    Save,
    RotateCcw,
    Check,
} from 'lucide-react';

// Import settings context
import { useSettings } from '../contexts/SettingsContext';

// ============================================
// SLIDER COMPONENT
// ============================================
const Slider = ({ label, description, value, onChange, min, max, color, icon: Icon }) => {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
        <div className="mb-8 p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
            {/* Label Row */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color.replace('text-', 'bg-').replace('400', '500/20')}`}>
                        <Icon size={20} className={color} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-white">{label}</h3>
                        {description && <p className="text-xs text-slate-500">{description}</p>}
                    </div>
                </div>
                <div className={`text-2xl font-black ${color}`}>
                    {value}<span className="text-sm ml-1">min</span>
                </div>
            </div>

            {/* Slider */}
            <div className="relative">
                <input
                    type="range"
                    min={min}
                    max={max}
                    value={value}
                    onChange={(e) => onChange(parseInt(e.target.value))}
                    className="w-full h-3 rounded-full appearance-none cursor-pointer bg-slate-700"
                    style={{
                        background: `linear-gradient(to right, rgb(139, 92, 246) 0%, rgb(139, 92, 246) ${percentage}%, rgb(51, 65, 85) ${percentage}%, rgb(51, 65, 85) 100%)`,
                    }}
                />

                {/* Min/Max Labels */}
                <div className="flex justify-between text-xs text-slate-500 mt-2">
                    <span>{min} min</span>
                    <span>{max} min</span>
                </div>
            </div>
        </div>
    );
};

// ============================================
// TOGGLE SWITCH COMPONENT
// ============================================
const ToggleSwitch = ({ label, description, enabled, onChange, icon: Icon }) => {
    return (
        <div className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
            <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${enabled ? 'bg-violet-500/20' : 'bg-slate-800'}`}>
                    <Icon size={20} className={enabled ? 'text-violet-400' : 'text-slate-500'} />
                </div>
                <div>
                    <h3 className="font-semibold text-white">{label}</h3>
                    {description && <p className="text-xs text-slate-500">{description}</p>}
                </div>
            </div>
            <button
                onClick={() => onChange(!enabled)}
                className={`relative w-14 h-7 rounded-full transition-colors ${enabled ? 'bg-violet-500' : 'bg-slate-700'
                    }`}
            >
                <motion.div
                    layout
                    className="absolute top-1 w-5 h-5 rounded-full bg-white shadow-lg"
                    style={{ left: enabled ? 'calc(100% - 24px)' : '4px' }}
                />
            </button>
        </div>
    );
};

// ============================================
// SETTINGS PAGE - Now uses SettingsContext
// ============================================
const SettingsPage = () => {
    // Get settings from context
    const {
        settings: globalSettings,
        loading,
        saving,
        updateSettings,
        resetSettings,
    } = useSettings();

    // Local state for form (allows editing before save)
    const [localSettings, setLocalSettings] = useState({
        pomodoro: 25,
        shortBreak: 5,
        longBreak: 15,
        soundEnabled: true,
    });
    const [saved, setSaved] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    // Sync local state with global settings when they load
    useEffect(() => {
        if (!loading && globalSettings) {
            setLocalSettings(globalSettings);
        }
    }, [loading, globalSettings]);

    // Track if there are unsaved changes
    useEffect(() => {
        const changed = (
            localSettings.pomodoro !== globalSettings?.pomodoro ||
            localSettings.shortBreak !== globalSettings?.shortBreak ||
            localSettings.longBreak !== globalSettings?.longBreak ||
            localSettings.soundEnabled !== globalSettings?.soundEnabled
        );
        setHasChanges(changed);
    }, [localSettings, globalSettings]);

    // Save settings using context
    const handleSave = async () => {
        setSaved(false);
        const success = await updateSettings(localSettings);
        if (success) {
            setSaved(true);
            setTimeout(() => setSaved(false), 3000);
        }
    };

    // Reset to defaults
    const handleReset = () => {
        const defaults = {
            pomodoro: 25,
            shortBreak: 5,
            longBreak: 15,
            soundEnabled: true,
        };
        setLocalSettings(defaults);
        resetSettings();
    };

    if (loading) {
        return (
            <div className="p-6 flex items-center justify-center min-h-[50vh]">
                <div className="text-slate-400">Loading settings...</div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-2xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-black text-gradient mb-2">Settings</h1>
                <p className="text-slate-400">Customize your productivity experience</p>
            </motion.div>

            {/* Timer Settings Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-panel rounded-2xl p-6 mb-6"
            >
                <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <Clock size={20} className="text-violet-400" />
                    Timer Durations
                </h2>

                <Slider
                    label="Focus Duration"
                    description="How long you want to focus before taking a break"
                    value={localSettings.pomodoro}
                    onChange={(v) => setLocalSettings({ ...localSettings, pomodoro: v })}
                    min={10}
                    max={120}
                    color="text-violet-400"
                    icon={Zap}
                />

                <Slider
                    label="Short Break"
                    description="Quick rest between focus sessions"
                    value={localSettings.shortBreak}
                    onChange={(v) => setLocalSettings({ ...localSettings, shortBreak: v })}
                    min={2}
                    max={15}
                    color="text-emerald-400"
                    icon={Coffee}
                />

                <Slider
                    label="Long Break"
                    description="Longer rest after completing multiple sessions"
                    value={localSettings.longBreak}
                    onChange={(v) => setLocalSettings({ ...localSettings, longBreak: v })}
                    min={5}
                    max={30}
                    color="text-blue-400"
                    icon={Coffee}
                />
            </motion.div>

            {/* Sound Settings Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-panel rounded-2xl p-6 mb-6"
            >
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Volume2 size={20} className="text-violet-400" />
                    Sound & Notifications
                </h2>

                <ToggleSwitch
                    label="Sound Effects"
                    description="Play notification sounds when timer completes"
                    enabled={localSettings.soundEnabled}
                    onChange={(v) => setLocalSettings({ ...localSettings, soundEnabled: v })}
                    icon={localSettings.soundEnabled ? Volume2 : VolumeX}
                />
            </motion.div>

            {/* Action Buttons */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex gap-4"
            >
                <button
                    onClick={handleReset}
                    className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 hover:text-white hover:border-slate-600 transition-all flex items-center justify-center gap-2"
                >
                    <RotateCcw size={18} />
                    Reset to Defaults
                </button>

                <motion.button
                    onClick={handleSave}
                    disabled={saving || !hasChanges}
                    whileHover={{ scale: hasChanges ? 1.02 : 1 }}
                    whileTap={{ scale: hasChanges ? 0.98 : 1 }}
                    className={`flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${saved
                            ? 'bg-emerald-500 text-white'
                            : hasChanges
                                ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                >
                    {saved ? (
                        <>
                            <Check size={18} />
                            Saved!
                        </>
                    ) : saving ? (
                        'Saving...'
                    ) : (
                        <>
                            <Save size={18} />
                            {hasChanges ? 'Save Settings' : 'No Changes'}
                        </>
                    )}
                </motion.button>
            </motion.div>

            {/* Sync Status */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-8 text-center text-slate-600 text-sm"
            >
                <p>
                    {hasChanges
                        ? '⚠️ You have unsaved changes'
                        : '✅ Settings are synced with your timer'}
                </p>
            </motion.div>
        </div>
    );
};

export default SettingsPage;
