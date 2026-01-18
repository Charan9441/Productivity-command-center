import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Upload, User, Check } from 'lucide-react';
import { useUser } from '../../hooks/useApi';

const AVATAR_OPTIONS = [
    { id: 'boy', src: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix' },
    { id: 'girl', src: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aneka' },
];

const ProfileEdit = ({ onClose }) => {
    const { user, setUser } = useUser('hero-1'); // Assuming hero-1 for now, ideal context usage
    const [name, setName] = useState(user?.displayName || '');
    const [selectedAvatar, setSelectedAvatar] = useState(user?.avatar || AVATAR_OPTIONS[0].src);
    const [isSaving, setIsSaving] = useState(false);

    const handleFileUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedAvatar(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            const response = await fetch(`http://localhost:3000/api/user/${user.id}/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, avatar: selectedAvatar }),
            });
            const data = await response.json();
            if (data.success) {
                setUser(data.data);
                // Ideally show a toast here
                onClose();
            }
        } catch (error) {
            console.error('Failed to save profile:', error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="w-full max-w-md bg-slate-900/90 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden"
            >
                {/* Header */}
                <div className="p-4 border-b border-slate-700/50 flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                        <User size={20} className="text-violet-400" />
                        Edit User Profile
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* Name Input */}
                    <div className="space-y-2">
                        <label className="text-sm text-slate-400 font-medium uppercase tracking-wider">Hero Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
                            placeholder="Enter your hero name..."
                        />
                    </div>

                    {/* Avatar Selection */}
                    <div className="space-y-3">
                        <label className="text-sm text-slate-400 font-medium uppercase tracking-wider">Avatar Identity</label>
                        <div className="grid grid-cols-3 gap-4">
                            {AVATAR_OPTIONS.map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => setSelectedAvatar(opt.src)}
                                    className={`relative rounded-xl p-2 border-2 transition-all group ${selectedAvatar === opt.src
                                            ? 'border-violet-500 bg-violet-500/10'
                                            : 'border-slate-700/50 hover:border-slate-600 bg-slate-800/30'
                                        }`}
                                >
                                    <img
                                        src={opt.src}
                                        alt={opt.id}
                                        className="w-full h-auto rounded-lg animate-wave"
                                    />
                                    {selectedAvatar === opt.src && (
                                        <div className="absolute -top-2 -right-2 bg-violet-500 text-white rounded-full p-1 shadow-lg">
                                            <Check size={12} />
                                        </div>
                                    )}
                                </button>
                            ))}

                            {/* Custom Upload */}
                            <label className={`relative rounded-xl p-2 border-2 border-dashed flex flex-col items-center justify-center gap-2 cursor-pointer transition-all group ${!AVATAR_OPTIONS.some(opt => opt.src === selectedAvatar) && selectedAvatar
                                    ? 'border-violet-500 bg-violet-500/10'
                                    : 'border-slate-700/50 hover:border-slate-600 bg-slate-800/30'
                                }`}>
                                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                                <div className="p-3 rounded-full bg-slate-800 group-hover:bg-slate-700 transition-colors">
                                    <Upload size={20} className="text-slate-400 group-hover:text-white" />
                                </div>
                                <span className="text-xs text-slate-400 font-medium">Custom</span>
                            </label>
                        </div>
                    </div>

                    {/* Preview Current Selection if Custom */}
                    {!AVATAR_OPTIONS.some(opt => opt.src === selectedAvatar) && selectedAvatar && (
                        <div className="flex justify-center p-4 bg-slate-800/30 rounded-xl border border-slate-700/30">
                            <div className="text-center">
                                <p className="text-xs text-slate-500 mb-2">Custom Avatar Preview</p>
                                <img src={selectedAvatar} alt="Custom" className="w-16 h-16 rounded-full mx-auto border-2 border-violet-500 animate-wave shadow-lg shadow-violet-500/20" />
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-700/50 flex justify-end gap-3 sticky bottom-0 bg-slate-900/95 backdrop-blur-sm">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all font-medium"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-6 py-2 rounded-xl bg-violet-500 text-white font-bold hover:bg-violet-400 transition-all shadow-lg shadow-violet-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSaving ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Saving...
                            </>
                        ) : (
                            <>
                                <Save size={18} />
                                Save Profile
                            </>
                        )}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};

export default ProfileEdit;
