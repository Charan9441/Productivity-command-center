import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { cn } from '../utils/helpers';

const QuestForm = ({ onSubmit, loading = false, initialValues = {} }) => {
    const [text, setText] = useState(initialValues.text || '');
    const [difficulty, setDifficulty] = useState(initialValues.difficulty || 1);
    const [category, setCategory] = useState(initialValues.category || 'general');

    // Reset form if initialValues change (for edit mode switching)
    React.useEffect(() => {
        if (initialValues.text) {
            setText(initialValues.text);
            setDifficulty(initialValues.difficulty || 1);
            setCategory(initialValues.category || 'general');
        }
    }, [initialValues]);

    const categories = [
        { id: 'general', label: 'General', color: 'slate' },
        { id: 'work', label: 'Work', color: 'blue' },
        { id: 'health', label: 'Health', color: 'green' },
        { id: 'learning', label: 'Learning', color: 'purple' },
        { id: 'personal', label: 'Personal', color: 'pink' },
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!text.trim()) return;

        onSubmit({ text: text.trim(), difficulty, category });
        setText('');
    };

    return (
        <motion.form
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            onSubmit={handleSubmit}
            className="relative mb-8 glass-panel rounded-2xl p-4"
        >
            {/* Input Row */}
            <div className="flex gap-3">
                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Scribe a new quest..."
                    maxLength={200}
                    className="flex-1 bg-slate-900/50 border border-slate-700/50 rounded-xl p-4 text-lg focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all placeholder:text-slate-600"
                />
                <motion.button
                    type="submit"
                    disabled={!text.trim() || loading}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-5 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 rounded-xl text-white font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-500/20"
                >
                    <Plus size={24} />
                </motion.button>
            </div>

            {/* Options Row */}
            <div className="flex flex-wrap gap-4 mt-3">
                {/* Difficulty Selector */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 uppercase tracking-wider">Difficulty:</span>
                    {[1, 2, 3].map((diff) => (
                        <button
                            key={diff}
                            type="button"
                            onClick={() => setDifficulty(diff)}
                            className={cn(
                                'px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all border',
                                difficulty === diff
                                    ? diff === 1
                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                                        : diff === 2
                                            ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                                            : 'bg-rose-500/20 border-rose-500 text-rose-400'
                                    : 'border-slate-700 text-slate-500 hover:border-slate-600'
                            )}
                        >
                            {diff === 1 ? 'Easy' : diff === 2 ? 'Medium' : 'Hard'}
                        </button>
                    ))}
                </div>

                {/* Category Selector */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 uppercase tracking-wider">Category:</span>
                    <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="bg-slate-900/50 border border-slate-700/50 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:border-violet-500 outline-none"
                    >
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                                {cat.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Character count */}
            {text.length > 150 && (
                <div className="text-right text-xs text-slate-500 mt-2">
                    {text.length}/200
                </div>
            )}
        </motion.form>
    );
};

export default QuestForm;
