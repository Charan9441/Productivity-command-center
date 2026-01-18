import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Zap, Shield, Check } from 'lucide-react';
import { TiltCardRaw } from './TiltCard';
import { cn } from '../utils/helpers';

const RARITY_COLORS = {
    common: {
        border: 'border-slate-500/50',
        glow: 'shadow-slate-500/20',
        text: 'text-slate-400',
        bg: 'bg-slate-500/10'
    },
    rare: {
        border: 'border-cyan-500/50',
        glow: 'shadow-cyan-500/20',
        text: 'text-cyan-400',
        bg: 'bg-cyan-500/10'
    },
    epic: {
        border: 'border-violet-500/50',
        glow: 'shadow-violet-500/20',
        text: 'text-violet-400',
        bg: 'bg-violet-500/10'
    },
    legendary: {
        border: 'border-amber-500/50',
        glow: 'shadow-amber-500/20',
        text: 'text-amber-400',
        bg: 'bg-amber-500/10'
    }
};

const ArmoryCard = ({ item, owned, userTotalMinutes = 0, onBuy, onEquip, onPreview }) => {
    const rarity = RARITY_COLORS[item.rarity] || RARITY_COLORS.common;

    // Determine current stage based on user stats
    const currentStageIndex = item.stages.findIndex((stage, index) => {
        const nextStage = item.stages[index + 1];
        if (!nextStage) return true; // Last stage
        return userTotalMinutes < nextStage.minutesRequired;
    });

    // Default to last stage if criteria exceeded for all
    const activeStageIndex = currentStageIndex === -1 ? item.stages.length - 1 : currentStageIndex;
    const currentStage = item.stages[activeStageIndex];
    const nextStage = item.stages[activeStageIndex + 1];

    // Calculate progress to next stage
    let progress = 100;
    if (nextStage) {
        const prevReq = currentStage.minutesRequired;
        const nextReq = nextStage.minutesRequired;
        progress = Math.min(100, Math.max(0, ((userTotalMinutes - prevReq) / (nextReq - prevReq)) * 100));
    }

    return (
        <TiltCardRaw scale={1.02} glareMaxOpacity={0.3} className="h-full">
            <div className={cn(
                "relative h-full rounded-2xl p-5 glass-panel transition-all overflow-hidden group",
                rarity.border,
                "hover:shadow-lg hover:border-opacity-100 border",
                rarity.glow
            )}>
                {/* Holographic BG Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                {/* Header */}
                <div className="flex justify-between items-start mb-4 relative z-10">
                    <span className={cn("text-[10px] uppercase font-bold tracking-widest px-2 py-1 rounded-full border", rarity.bg, rarity.text, rarity.border)}>
                        {item.rarity}
                    </span>
                    {owned && (
                        <div className="bg-emerald-500/20 text-emerald-400 p-1.5 rounded-full">
                            <Check size={14} strokeWidth={3} />
                        </div>
                    )}
                </div>

                {/* Main Visual */}
                <div className="h-32 flex items-center justify-center mb-6 relative z-10">
                    <div className="text-6xl filter drop-shadow-[0_0_15px_rgba(255,255,255,0.3)] transition-transform group-hover:scale-110 duration-500">
                        {currentStage.visual}
                    </div>
                    {/* Ghost of next stage if available */}
                    {owned && nextStage && (
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-20 text-4xl grayscale blur-[2px]">
                            {nextStage.visual}
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="relative z-10">
                    <h3 className="text-lg font-bold text-white mb-1">{item.name}</h3>
                    <p className="text-sm text-slate-400 mb-4 h-10 overflow-hidden">{item.description}</p>

                    {/* Evolution / Price Section */}
                    {owned ? (
                        <div className="space-y-2">
                            <div className="flex justify-between text-xs text-slate-400 uppercase tracking-wider">
                                <span>{currentStage.name}</span>
                                {nextStage && <span className="text-violet-400">Next: {nextStage.name}</span>}
                            </div>

                            {nextStage ? (
                                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${progress}%` }}
                                        className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500"
                                    />
                                </div>
                            ) : (
                                <div className="text-emerald-400 text-xs font-bold uppercase tracking-widest flex items-center gap-1">
                                    <Shield size={12} /> Max Evolution Reached
                                </div>
                            )}

                            {activeStageIndex > 0 && (
                                <p className="text-[10px] text-slate-500 text-center mt-2">
                                    Evolved {activeStageIndex} times
                                </p>
                            )}
                        </div>
                    ) : (
                        <div>
                            <button
                                onClick={() => onBuy(item)}
                                className={cn(
                                    "w-full py-2 rounded-xl font-bold flex items-center justify-center gap-2 transition-all",
                                    "bg-white/5 hover:bg-white/10 text-white border border-white/10"
                                )}
                            >
                                <Zap size={16} className={rarity.text} />
                                <span>{item.price} XP</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </TiltCardRaw>
    );
};

export default ArmoryCard;
