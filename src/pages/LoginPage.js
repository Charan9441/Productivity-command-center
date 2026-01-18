import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Chrome,
    Mail,
    Sword,
    Sparkles,
    ArrowRight,
    Eye,
    EyeOff
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// Microsoft Icon (custom since lucide doesn't have it)
const MicrosoftIcon = () => (
    <svg viewBox="0 0 23 23" className="w-5 h-5">
        <path fill="#f35325" d="M1 1h10v10H1z" />
        <path fill="#81bc06" d="M12 1h10v10H12z" />
        <path fill="#05a6f0" d="M1 12h10v10H1z" />
        <path fill="#ffba08" d="M12 12h10v10H12z" />
    </svg>
);

const LoginPage = ({ onLoginSuccess }) => {
    const { signInWithGoogle, signInWithEmail, loading, error: authError } = useAuth();
    const [showEmailForm, setShowEmailForm] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleGoogleLogin = async () => {
        setError('');
        const result = await signInWithGoogle();
        if (result.success) {
            onLoginSuccess?.();
        } else {
            setError(result.error || 'Google sign-in failed');
        }
    };

    const handleMicrosoftLogin = async () => {
        setError('Microsoft sign-in will be available soon! Please use Google for now.');
    };

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        setError('');
        const result = await signInWithEmail(email, password);
        if (result.success) {
            onLoginSuccess?.();
        } else {
            setError(result.error || 'Email sign-in failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-500/20 rounded-full blur-3xl" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-500/20 rounded-full blur-3xl" />
            </div>

            {/* Login Card */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-md relative z-10"
            >
                {/* Header */}
                <div className="text-center mb-8">
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.2 }}
                        className="inline-flex items-center gap-3 mb-6 px-5 py-3 rounded-2xl glass-panel border border-violet-500/30"
                    >
                        <Sword size={28} className="text-violet-400" />
                        <span className="font-bold text-xl text-gradient">Productivity Command Center</span>
                    </motion.div>

                    <h1 className="text-3xl font-black text-white mb-2">Welcome, Adventurer</h1>
                    <p className="text-slate-400">Sign in to begin your quest</p>
                </div>

                {/* Login Form */}
                <div className="glass-panel rounded-2xl p-6 border border-slate-700/50">
                    {/* Error Message */}
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-4 p-3 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-sm"
                        >
                            {error}
                        </motion.div>
                    )}

                    {/* OAuth Buttons */}
                    {!showEmailForm && (
                        <div className="space-y-3">
                            {/* Google */}
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleGoogleLogin}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white text-slate-900 font-medium hover:bg-slate-100 transition-all disabled:opacity-50"
                            >
                                <Chrome size={20} className="text-[#4285f4]" />
                                Continue with Google
                            </motion.button>

                            {/* Microsoft */}
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={handleMicrosoftLogin}
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-[#2f2f2f] text-white font-medium hover:bg-[#3f3f3f] transition-all disabled:opacity-50"
                            >
                                <MicrosoftIcon />
                                Continue with Microsoft
                            </motion.button>

                            {/* Divider */}
                            <div className="flex items-center gap-4 my-4">
                                <div className="flex-1 h-px bg-slate-700" />
                                <span className="text-sm text-slate-500">or</span>
                                <div className="flex-1 h-px bg-slate-700" />
                            </div>

                            {/* Email Button */}
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => setShowEmailForm(true)}
                                className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-all border border-slate-700"
                            >
                                <Mail size={20} />
                                Continue with Email
                            </motion.button>
                        </div>
                    )}

                    {/* Email Form */}
                    {showEmailForm && (
                        <motion.form
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            onSubmit={handleEmailLogin}
                            className="space-y-4"
                        >
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Email</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="hero@example.com"
                                    className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-3 text-white focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Password</label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl p-3 pr-12 text-white focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition-all"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                disabled={loading}
                                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold hover:from-violet-500 hover:to-fuchsia-500 transition-all disabled:opacity-50 shadow-lg shadow-violet-500/20"
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                                <ArrowRight size={18} />
                            </motion.button>

                            <button
                                type="button"
                                onClick={() => setShowEmailForm(false)}
                                className="w-full text-sm text-slate-500 hover:text-white transition-all mt-2"
                            >
                                ← Back to other options
                            </button>
                        </motion.form>
                    )}
                </div>

                {/* Footer */}
                <p className="text-center text-slate-600 text-sm mt-6 flex items-center justify-center gap-2">
                    <Sparkles size={14} />
                    Level up your productivity
                    <Sparkles size={14} />
                </p>
            </motion.div>
        </div>
    );
};

export default LoginPage;
