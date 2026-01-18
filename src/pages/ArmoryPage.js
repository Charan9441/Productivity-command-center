import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Zap, Info } from 'lucide-react';
import axios from 'axios';
import { useUser } from '../hooks/useApi'; // Assuming useUser handles generic user data fetching
import ArmoryCard from '../components/ArmoryCard';
import { playSound, fireConfetti } from '../utils/helpers';
import confetti from 'canvas-confetti';

const ArmoryPage = () => {
    const CURRENT_USER_ID = 'hero-1'; // Hardcoded for now
    const { user, refetch } = useUser(CURRENT_USER_ID);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    // Stats for evolution calculation
    const [totalMinutes, setTotalMinutes] = useState(0);

    useEffect(() => {
        const fetchArmoryData = async () => {
            try {
                // Fetch items
                const itemsRes = await axios.get('http://localhost:3000/api/armory/items');
                setItems(itemsRes.data);

                // Fetch analytics for total minutes (needed for evolution)
                const analyticsRes = await axios.get(`http://localhost:3000/api/user/${CURRENT_USER_ID}/analytics?days=365`);
                if (analyticsRes.data.success) {
                    setTotalMinutes(analyticsRes.data.data.stats.totalMinutes);
                }
            } catch (err) {
                console.error("Failed to load armory", err);
            } finally {
                setLoading(false);
            }
        };
        fetchArmoryData();
    }, []);

    const handleBuy = async (item) => {
        if (!user) return;
        if (user.xp < item.price) {
            playSound('error');
            alert("Not enough XP!"); // Replace with toast later
            return;
        }

        try {
            const res = await axios.post('http://localhost:3000/api/armory/purchase', {
                userId: CURRENT_USER_ID,
                itemId: item.id
            });

            if (res.data.success) {
                playSound('purchase'); // Ensure this sound exists or map to 'complete'
                fireConfetti(confetti, false);
                refetch(); // Refresh user data (XP, inventory)
            }
        } catch (err) {
            console.error("Purchase failed", err);
            alert(err.response?.data?.error || "Purchase failed");
        }
    };

    if (loading || !user) return <div className="text-white p-10 text-center">Loading Armory...</div>;

    const filteredItems = filter === 'all'
        ? items
        : filter === 'antigravity'
            ? items.filter(item => item.collection === 'antigravity')
            : items.filter(item => item.type === filter);

    return (
        <div className="p-6 pb-20 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 border-b border-slate-800 pb-6">
                <div>
                    <h1 className="text-4xl font-black text-white mb-2 tracking-tight flex items-center gap-3">
                        <Shield size={32} className="text-cyan-400" />
                        ARMORY
                    </h1>
                    <p className="text-slate-400 max-w-2xl">
                        Acquire evolving gear that grows stronger as you focus.
                        Items automatically upgrade based on your <span className="text-white font-bold">Total Focus Time ({totalMinutes}m)</span>.
                    </p>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 flex items-center gap-4">
                    <div className="text-right">
                        <div className="text-xs text-slate-500 uppercase font-bold tracking-wider">Available XP</div>
                        <div className="text-2xl font-black text-amber-400">{user.xp}</div>
                    </div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                {['all', 'antigravity', 'badge', 'avatar_frame', 'theme'].map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-full text-sm font-bold uppercase tracking-wider transition-all
                            ${filter === f
                                ? 'bg-white text-slate-900 shadow-[0_0_20px_rgba(255,255,255,0.3)]'
                                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                            }`}
                    >
                        {f === 'avatar_frame' ? 'Frames' : f}
                    </button>
                ))}
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredItems.map(item => (
                    <div key={item.id} className="h-[400px]">
                        <ArmoryCard
                            item={item}
                            owned={user.inventory?.includes(item.id)}
                            userTotalMinutes={totalMinutes}
                            onBuy={handleBuy}
                        />
                    </div>
                ))}
            </div>

            {filteredItems.length === 0 && (
                <div className="text-center py-20 text-slate-500">
                    <Info size={48} className="mx-auto mb-4 opacity-50" />
                    No items found in this category.
                </div>
            )}
        </div>
    );
};

export default ArmoryPage;
