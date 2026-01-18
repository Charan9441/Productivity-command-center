import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    User,
    Trophy,
    Target,
    Flame,
    Clock,
    Zap,
    Medal,
    Calendar,
    Pencil
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { TiltCardRaw } from '../components/TiltCard';
import { XPBar, AchievementsPanel } from '../components';
import ProfileEdit from '../components/profile/ProfileEdit';

const ProfilePage = () => {
    const { user: authUser } = useAuth();
    const [stats, setStats] = useState(null);
    const [achievements, setAchievements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!authUser?.uid) return;
            setLoading(true);
            setError(null);

            try {
                const userId = authUser.uid;
                console.log(`[ProfilePage] Fetching data for user: ${userId}`);

                const [statsRes, achievementsRes] = await Promise.all([
                    axios.get(`http://localhost:3000/api/user/${userId}/stats`),
                    axios.get(`http://localhost:3000/api/achievements`)
                ]);

                console.log('[ProfilePage] Stats Response:', statsRes.data);
                console.log('[ProfilePage] Achievements Response:', achievementsRes.data);

                if (statsRes.data?.success) {
                    setStats(statsRes.data.data);
                } else {
                    console.error('[ProfilePage] Stats fetch failed:', statsRes.data);
                    setError('Failed to load user stats');
                }

                if (achievementsRes.data?.success) {
                    setAchievements(achievementsRes.data.data);
                } else {
                    console.error('[ProfilePage] Achievements fetch failed:', achievementsRes.data);
                }

            } catch (err) {
                console.error("[ProfilePage] API Error:", err);
                setError(err.message || 'Network error');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [authUser]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <div className="text-white text-xl font-bold flex flex-col items-center gap-4">
                <div className="w-10 h-10 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                Loading Profile...
            </div>
        </div>
    );

    if (error) return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <div className="text-rose-400 text-lg font-bold">Error: {error}</div>
        </div>
    );

    if (!stats || !stats.user) return (
        <div className="flex items-center justify-center min-h-[50vh]">
            <div className="text-rose-400 text-lg font-bold">Failed to load profile data. (No Data)</div>
        </div>
    );

    const { user, stats: userStats } = stats;

    // SAFE ACCESS: (user.achievements || []) to prevent crash if undefined
    const unlockedAchievements = achievements.filter(a => (user.achievements || []).includes(a.id));

    return (
        <div className="p-4 lg:p-8 max-w-6xl mx-auto space-y-6">

            {/* Header / Identity Card */}
            <TiltCardRaw glareMaxOpacity={0.4} className="group">
                <div className="glass-panel p-6 lg:p-8 rounded-3xl border border-slate-700/50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-32 bg-violet-500/10 blur-[100px] rounded-full" />

                    <div className="flex flex-col md:flex-row items-center gap-6 lg:gap-10 relative z-10">
                        {/* Avatar */}
                        <div className="relative">
                            <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-full p-1 bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-500">
                                <div className="w-full h-full rounded-full bg-slate-900 overflow-hidden flex items-center justify-center">
                                    {user.avatar ? (
                                        <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                                    ) : authUser?.photoURL ? (
                                        <img src={authUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={48} className="text-slate-400" />
                                    )}
                                </div>
                            </div>
                            <div className="absolute -bottom-2 -right-2 bg-slate-900 rounded-full p-1.5 border border-slate-700">
                                <div className="bg-amber-500 text-slate-900 text-xs font-black px-2 py-0.5 rounded-full">
                                    LVL {user.level}
                                </div>
                            </div>
                            <button
                                onClick={() => setIsEditing(true)}
                                className="absolute top-0 right-0 p-2 bg-slate-900/80 backdrop-blur text-slate-400 hover:text-white rounded-full border border-slate-700/50 hover:bg-violet-500/20 transition-all opacity-0 group-hover:opacity-100"
                            >
                                <Pencil size={14} />
                            </button>
                        </div>

                        {/* Info */}
                        <div className="flex-1 text-center md:text-left w-full">
                            <h1 className="text-3xl lg:text-4xl font-black text-white mb-2">
                                {user.displayName || authUser?.displayName || 'Unknown Hero'}
                            </h1>
                            <p className="text-slate-400 flex items-center justify-center md:justify-start gap-2 mb-4">
                                <Calendar size={14} />
                                Joined {new Date(user.createdAt).toLocaleDateString()}
                            </p>

                            {/* XP Progress */}
                            <div className="max-w-xl">
                                <XPBar
                                    xp={user.xp}
                                    nextLevelXp={user.xpForNextLevel}
                                    level={user.level}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </TiltCardRaw>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <StatBox
                    icon={Target}
                    label="Quests Completed"
                    value={user.completedCount}
                    color="text-emerald-400"
                    bg="bg-emerald-500/10"
                />
                <StatBox
                    icon={Flame}
                    label="Current Streak"
                    value={`${user.streak} Days`}
                    color="text-orange-400"
                    bg="bg-orange-500/10"
                />
                <StatBox
                    icon={Trophy}
                    label="Achievements"
                    value={(user.achievements || []).length}
                    color="text-amber-400"
                    bg="bg-amber-500/10"
                />
                <StatBox
                    icon={Zap}
                    label="Total XP Earned"
                    value={userStats.totalXpEarned}
                    color="text-violet-400"
                    bg="bg-violet-500/10"
                />
            </div>

            {/* Detailed Analytics & Achievements */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Task Difficulty Breakdown */}
                <div className="lg:col-span-1">
                    <TiltCardRaw className="h-full">
                        <div className="glass-panel p-6 rounded-2xl border border-slate-700/50 h-full">
                            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                                <Target size={18} className="text-violet-400" />
                                Quest Mastery
                            </h3>
                            <div className="space-y-4">
                                <DifficultyBar label="Easy (Tier 1)" count={userStats.byDifficulty.easy} color="bg-emerald-500" />
                                <DifficultyBar label="Medium (Tier 2)" count={userStats.byDifficulty.medium} color="bg-amber-500" />
                                <DifficultyBar label="Hard (Tier 3)" count={userStats.byDifficulty.hard} color="bg-rose-500" />
                            </div>
                        </div>
                    </TiltCardRaw>
                </div>

                {/* Achievements Container */}
                <div className="lg:col-span-2">
                    <TiltCardRaw className="h-full">
                        <div className="glass-panel p-6 rounded-2xl border border-slate-700/50 h-full">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    <Medal size={18} className="text-amber-400" />
                                    Badges Earned
                                </h3>
                                <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">
                                    {(user.achievements || []).length} Unlocked
                                </span>
                            </div>

                            <div className="bg-slate-950/30 rounded-xl p-4 min-h-[200px] flex items-center justify-center text-slate-500">
                                <AchievementsPanel
                                    all={achievements}
                                    unlocked={unlockedAchievements}
                                />
                            </div>
                        </div>
                    </TiltCardRaw>
                </div>
            </div>

            <AnimatePresence>
                {isEditing && (
                    <ProfileEdit onClose={() => setIsEditing(false)} />
                )}
            </AnimatePresence>
        </div>
    );
};

// Helper Components
const StatBox = ({ icon: Icon, label, value, color, bg }) => (
    <TiltCardRaw scale={1.05}>
        <div className="glass-panel p-4 rounded-xl border border-slate-700/50 h-full flex flex-col items-center justify-center text-center gap-2">
            <div className={`p-3 rounded-xl ${bg} ${color}`}>
                <Icon size={20} />
            </div>
            <div>
                <div className="text-xl lg:text-2xl font-black text-white">{value}</div>
                <div className="text-xs text-slate-500 uppercase tracking-wide font-medium">{label}</div>
            </div>
        </div>
    </TiltCardRaw>
);

const DifficultyBar = ({ label, count, color }) => (
    <div>
        <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>{label}</span>
            <span className="text-white font-bold">{count}</span>
        </div>
        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, count * 5)}%` }} // Scaling for visual
                className={`h-full ${color}`}
            />
        </div>
    </div>
);

export default ProfilePage;
