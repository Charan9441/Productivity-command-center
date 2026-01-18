import React from 'react';
import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sword } from 'lucide-react';

// Contexts
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import QuestLogPage from './pages/QuestLogPage';
import TimerPage from './pages/TimerPage';
import SettingsPage from './pages/SettingsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import ShopPage from './pages/ShopPage';
import ArmoryPage from './pages/ArmoryPage';
import ProfilePage from './pages/ProfilePage';

// ============================================
// PLACEHOLDER PAGES
// ============================================
const PlaceholderPage = ({ title, icon: Icon }) => (
    <div className="p-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
            <Icon size={64} className="text-violet-400/30 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
            <p className="text-slate-500">Coming soon...</p>
        </div>
    </div>
);

// ============================================
// LOADING SCREEN
// ============================================
const LoadingScreen = () => (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-950">
        <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
        >
            <Sword size={48} className="text-violet-500" />
        </motion.div>
        <span className="text-slate-400 text-lg">Summoning Interface...</span>
    </div>
);

// ============================================
// PROTECTED APP CONTENT
// ============================================
const AppContent = () => {
    const { user, loading, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Derive current page ID from path for Sidebar highlighting
    const getCurrentPage = () => {
        const path = location.pathname;
        if (path === '/' || path === '/dashboard') return 'dashboard';
        return path.substring(1).split('/')[0]; // Handle nested routes if any, though mostly flat
    };

    // Handle sidebar navigation
    const handleNavigate = (id) => {
        if (id === 'dashboard') navigate('/');
        else navigate(`/${id}`);
    };

    // Loading state
    if (loading) {
        return <LoadingScreen />;
    }

    // Not authenticated - show login
    if (!isAuthenticated) {
        return <LoginPage onLoginSuccess={() => navigate('/')} />;
    }

    return (
        <DashboardLayout currentPage={getCurrentPage()} onNavigate={handleNavigate}>
            <Routes>
                <Route path="/" element={<DashboardPage onNavigate={handleNavigate} />} />
                <Route path="/dashboard" element={<Navigate to="/" replace />} />
                <Route path="/quests" element={<QuestLogPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/timer" element={<TimerPage />} />
                <Route path="/shop" element={<ShopPage />} />
                <Route path="/armory" element={<ArmoryPage />} />
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </DashboardLayout>
    );
};

// ============================================
// MAIN APP WITH PROVIDERS
// SettingsProvider wraps inside AuthProvider
// so settings are loaded after authentication
// ============================================
function App() {
    return (
        <AuthProvider>
            <SettingsProvider>
                <ThemeProvider>
                    <AppContent />
                </ThemeProvider>
            </SettingsProvider>
        </AuthProvider>
    );
}

export default App;
