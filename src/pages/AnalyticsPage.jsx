import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import {
    BarChart3,
    Clock,
    Zap,
    Target,
    TrendingUp,
    Calendar,
} from 'lucide-react';

const API_URL = 'http://localhost:3000/api';
const USER_ID = 'hero-1';

// ============================================
// STAT CARD COMPONENT
// ============================================
const StatCard = ({ icon: Icon, label, value, suffix = '', color, delay = 0 }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="glass-panel rounded-2xl p-5"
    >
        <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-slate-400 text-sm">{label}</p>
                <p className="text-2xl font-bold text-white">
                    {value}
                    {suffix && <span className="text-lg text-slate-500">{suffix}</span>}
                </p>
            </div>
        </div>
    </motion.div>
);

// ============================================
// CUSTOM TOOLTIP
// ============================================
const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="glass-panel rounded-lg p-3 border border-slate-700">
                <p className="text-xs text-slate-400 mb-1">{label}</p>
                <p className="text-lg font-bold text-violet-400">
                    {payload[0].value} <span className="text-sm">minutes</span>
                </p>
                {payload[1] && (
                    <p className="text-sm text-amber-400">
                        +{payload[1].value} XP
                    </p>
                )}
            </div>
        );
    }
    return null;
};

// ============================================
// ANALYTICS PAGE
// ============================================
const AnalyticsPage = () => {
    const [analytics, setAnalytics] = useState({ history: [], stats: {} });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const res = await axios.get(`${API_URL}/user/${USER_ID}/analytics?days=7`);
                setAnalytics(res.data.data);
            } catch (err) {
                console.error('Failed to fetch analytics:', err);
                // Demo data
                setAnalytics({
                    history: [
                        { date: '2026-01-12', minutes: 45, xp: 90, sessions: 2 },
                        { date: '2026-01-13', minutes: 75, xp: 150, sessions: 3 },
                        { date: '2026-01-14', minutes: 25, xp: 50, sessions: 1 },
                        { date: '2026-01-15', minutes: 100, xp: 200, sessions: 4 },
                        { date: '2026-01-16', minutes: 50, xp: 100, sessions: 2 },
                        { date: '2026-01-17', minutes: 125, xp: 250, sessions: 5 },
                        { date: '2026-01-18', minutes: 0, xp: 0, sessions: 0 },
                    ],
                    stats: {
                        totalSessions: 17,
                        totalMinutes: 420,
                        totalHours: 7,
                        totalXp: 840,
                    },
                });
            } finally {
                setLoading(false);
            }
        };
        fetchAnalytics();
    }, []);

    // Format date for chart
    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { weekday: 'short' });
    };

    const chartData = analytics.history.map((entry) => ({
        ...entry,
        name: formatDate(entry.date),
    }));

    if (loading) {
        return (
            <div className="p-6 flex items-center justify-center min-h-[50vh]">
                <div className="text-slate-400">Loading analytics...</div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-black text-gradient mb-2">Analytics</h1>
                <p className="text-slate-400">Track your productivity journey</p>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <StatCard
                    icon={Target}
                    label="Total Sessions"
                    value={analytics.stats.totalSessions || 0}
                    color="bg-violet-500/20 text-violet-400"
                    delay={0}
                />
                <StatCard
                    icon={Clock}
                    label="Hours Focused"
                    value={analytics.stats.totalHours || 0}
                    suffix="h"
                    color="bg-emerald-500/20 text-emerald-400"
                    delay={0.1}
                />
                <StatCard
                    icon={Zap}
                    label="Total XP Earned"
                    value={analytics.stats.totalXp || 0}
                    color="bg-amber-500/20 text-amber-400"
                    delay={0.2}
                />
            </div>

            {/* Chart Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-panel rounded-2xl p-6 mb-8"
            >
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <TrendingUp size={20} className="text-violet-400" />
                        Focus Minutes (Last 7 Days)
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Calendar size={14} />
                        Weekly Overview
                    </div>
                </div>

                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4} />
                                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                            <XAxis
                                dataKey="name"
                                stroke="#64748b"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                            />
                            <YAxis
                                stroke="#64748b"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}m`}
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="minutes"
                                stroke="#8b5cf6"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#colorMinutes)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </motion.div>

            {/* Daily Breakdown */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-panel rounded-2xl p-6"
            >
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <BarChart3 size={20} className="text-violet-400" />
                    Daily Breakdown
                </h2>

                <div className="space-y-3">
                    {analytics.history.slice().reverse().map((day, index) => (
                        <div
                            key={day.date}
                            className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 text-center">
                                    <p className="text-xs text-slate-500">{formatDate(day.date)}</p>
                                </div>
                                <div
                                    className="h-2 rounded-full bg-slate-800 w-32 overflow-hidden"
                                >
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${Math.min((day.minutes / 120) * 100, 100)}%` }}
                                        transition={{ delay: 0.5 + index * 0.1 }}
                                        className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                                <span className="text-slate-400">{day.minutes}m</span>
                                <span className="text-amber-400 flex items-center gap-1">
                                    <Zap size={12} />
                                    +{day.xp}
                                </span>
                                <span className="text-slate-500">{day.sessions} sessions</span>
                            </div>
                        </div>
                    ))}
                </div>
            </motion.div>

            {/* Footer */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-8 text-center text-slate-600 text-sm"
            >
                <p>Analytics update in real-time as you complete focus sessions</p>
            </motion.div>
        </div>
    );
};

export default AnalyticsPage;
