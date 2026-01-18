import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Check, Lock } from 'lucide-react';
import axios from 'axios';
import { TiltCardRaw } from './TiltCard';
import { useUser } from '../hooks/useApi';
import { useTheme } from '../contexts/ThemeContext';

const ShopWidget = () => {
    const { user, refetch } = useUser('hero-1'); // Should ideally get ID from auth context but consistent with existing pattern
    const { applyTheme } = useTheme();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(null);

    // Fetch shop items
    useEffect(() => {
        const fetchItems = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/shop/items');
                setItems(res.data);
            } catch (err) {
                console.error("Failed to fetch shop items", err);
            } finally {
                setLoading(false);
            }
        };
        fetchItems();
    }, []);

    const handleBuy = async (item) => {
        if (user.xp < item.cost) return;
        setProcessing(item.id);

        try {
            await axios.post('http://localhost:5000/api/shop/buy', {
                userId: user.id,
                itemId: item.id
            });
            await refetch(); // Refresh user data
        } catch (err) {
            console.error("Purchase failed", err);
        } finally {
            setProcessing(null);
        }
    };

    const handleEquip = async (item) => {
        setProcessing(item.id);
        try {
            await axios.post('http://localhost:5000/api/shop/equip', {
                userId: user.id,
                themeId: item.id
            });
            applyTheme(item.id); // Immediate optimistic update
            await refetch();
        } catch (err) {
            console.error("Equip failed", err);
        } finally {
            setProcessing(null);
        }
    };

    if (loading) return <div className="text-white">Loading Armoury...</div>;

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => {
                const isOwned = user?.inventory?.includes(item.id);
                const isEquipped = user?.equippedTheme === item.id;
                const canAfford = user?.xp >= item.cost;
                const isProcessing = processing === item.id;

                // Determine border color based on theme
                const borderColor =
                    item.id === 'crimson-warlord' ? 'border-rose-500/50' :
                        item.id === 'cyber-emerald' ? 'border-emerald-500/50' :
                            item.id === 'golden-legend' ? 'border-amber-500/50' :
                                item.id === 'royal-amethyst' ? 'border-fuchsia-500/50' :
                                    'border-slate-700/50';

                return (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <TiltCardRaw
                            glareMaxOpacity={0.4}
                            className={`p-6 h-full flex flex-col justify-between relative group ${isEquipped ? 'ring-2 ring-white/50' : ''}`}
                        >
                            {/* Inner Card Content */}
                            <div className={`
                                bg-slate-900/80 backdrop-blur-md 
                                border ${borderColor}
                                rounded-2xl p-6 h-full flex flex-col
                            `}>
                                {/* Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700`}>
                                        <ShoppingBag size={24} className={
                                            item.colors.primary === 'rose' ? 'text-rose-400' :
                                                item.colors.primary === 'emerald' ? 'text-emerald-400' :
                                                    item.colors.primary === 'amber' ? 'text-amber-400' :
                                                        'text-violet-400'
                                        } />
                                    </div>
                                    {isEquipped && (
                                        <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 border border-emerald-500/30">
                                            <Check size={12} /> EQUIPPED
                                        </div>
                                    )}
                                </div>

                                {/* Info */}
                                <div className="mb-6 flex-1">
                                    <h3 className="text-xl font-bold text-white mb-1">{item.name}</h3>
                                    <p className="text-slate-400 text-sm">{item.description}</p>
                                </div>

                                {/* Price / Action */}
                                <div className="mt-auto">
                                    {!isOwned ? (
                                        <button
                                            onClick={() => handleBuy(item)}
                                            disabled={!canAfford || isProcessing}
                                            className={`
                                                w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all
                                                ${canAfford
                                                    ? 'bg-white text-slate-900 hover:bg-slate-200'
                                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'}
                                            `}
                                        >
                                            {isProcessing ? 'Processing...' : (
                                                <>
                                                    {!canAfford && <Lock size={16} />}
                                                    {item.cost} XP
                                                </>
                                            )}
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleEquip(item)}
                                            disabled={isEquipped || isProcessing}
                                            className={`
                                                w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all border
                                                ${isEquipped
                                                    ? 'bg-slate-800/50 text-slate-400 border-slate-700 cursor-default'
                                                    : 'bg-transparent text-white border-white/20 hover:bg-white/10'}
                                            `}
                                        >
                                            {isEquipped ? 'Active' : 'Equip'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </TiltCardRaw>
                    </motion.div>
                );
            })}
        </div>
    );
};

export default ShopWidget;
