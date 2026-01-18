import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import ShopWidget from '../components/ShopWidget';

const ShopPage = () => {
    return (
        <div className="p-6 h-full flex flex-col gap-6 max-w-7xl mx-auto">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-4 mb-6"
            >
                <div className="p-3 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/20">
                    <ShoppingBag size={24} className="text-white" />
                </div>
                <div>
                    <h1 className="text-3xl font-black text-white">XP Armoury</h1>
                    <p className="text-slate-400">Spend your hard-earned XP on exclusive themes.</p>
                </div>
            </motion.div>

            {/* Shop Grid */}
            <ShopWidget />
        </div>
    );
};

export default ShopPage;
