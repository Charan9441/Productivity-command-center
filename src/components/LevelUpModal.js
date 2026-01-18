import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Sparkles } from 'lucide-react';

const LevelUpModal = ({ level, onClose, newAchievements = [] }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.5, opacity: 0, rotateX: -15 }}
                animate={{ scale: 1, opacity: 1, rotateX: 0 }}
                exit={{ scale: 0.5, opacity: 0, rotateX: 15 }}
                transition={{ type: 'spring', damping: 15 }}
                onClick={(e) => e.stopPropagation()}
                className="relative bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-amber-500/50 p-10 rounded-3xl max-w-sm w-full text-center overflow-hidden shadow-2xl shadow-amber-500/20"
            >
                {/* Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-b from-amber-500/20 via-transparent to-transparent pointer-events-none" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-500/30 rounded-full blur-3xl" />

                {/* Trophy Icon */}
                <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="relative"
                >
                    <Trophy className="w-24 h-24 text-amber-400 mx-auto mb-6 drop-shadow-lg" />
                    <Sparkles
                        className="absolute top-0 right-1/4 w-6 h-6 text-amber-300 animate-pulse"
                    />
                    <Sparkles
                        className="absolute bottom-2 left-1/4 w-4 h-4 text-amber-300 animate-pulse"
                        style={{ animationDelay: '0.5s' }}
                    />
                </motion.div>

                {/* Text */}
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                >
                    <h2 className="text-5xl font-black bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 bg-clip-text text-transparent mb-3 tracking-tight">
                        LEVEL UP!
                    </h2>
                    <p className="text-slate-300 text-lg mb-4">
                        You reached <span className="text-white font-bold text-xl">Level {level}</span>
                    </p>

                    {/* New Achievements */}
                    {newAchievements.length > 0 && (
                        <div className="mb-6">
                            <p className="text-sm text-amber-400 mb-2">New Achievements Unlocked!</p>
                            <div className="flex justify-center gap-2">
                                {newAchievements.map((achievement) => (
                                    <motion.div
                                        key={achievement.id}
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ delay: 0.5, type: 'spring' }}
                                        className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center text-2xl"
                                        title={achievement.name}
                                    >
                                        {achievement.icon}
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </motion.div>

                {/* Continue Button */}
                <motion.button
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    onClick={onClose}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full py-4 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-900 font-bold text-lg rounded-xl transition-all shadow-lg shadow-amber-500/30"
                >
                    CONTINUE QUEST
                </motion.button>
            </motion.div>
        </motion.div>
    );
};

export default LevelUpModal;
