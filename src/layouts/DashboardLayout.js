import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Sword,
    BarChart3,
    Settings,
    Timer,
    Maximize,
    Minimize,
    LogOut,
    User,
    ChevronLeft,
    ChevronRight,
    Clock,
    Target,
    Menu,
    X,
    ShoppingBag
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useFullscreen } from '../hooks/useFullscreen';

// ============================================
// SIDEBAR COMPONENT
// ============================================
const Sidebar = ({ currentPage, onNavigate, collapsed, onToggleCollapse }) => {
    const navItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'quests', label: 'Quest Log', icon: Sword },
        { id: 'profile', label: 'My Profile', icon: User },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'armory', label: 'Armoury', icon: ShoppingBag },
        { id: 'timer', label: 'Focus Timer', icon: Timer },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    return (
        <motion.aside
            initial={false}
            animate={{ width: collapsed ? 72 : 240 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="h-full glass-panel border-r border-slate-700/50 flex flex-col py-4 relative z-20"
        >
            {/* Logo */}
            <div className="px-4 mb-8 flex items-center justify-between">
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-2"
                        >
                            <Sword className="text-violet-400" size={24} />
                            <span className="font-bold text-lg text-gradient">Command Center</span>
                        </motion.div>
                    )}
                </AnimatePresence>
                {collapsed && <Sword className="text-violet-400 mx-auto" size={24} />}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPage === item.id;

                    return (
                        <motion.button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className={`
                w-full flex items-center gap-3 px-3 py-3 rounded-xl mb-1 transition-all
                ${isActive
                                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'}
              `}
                        >
                            <Icon size={20} />
                            <AnimatePresence>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0, width: 0 }}
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={{ opacity: 0, width: 0 }}
                                        className="font-medium whitespace-nowrap overflow-hidden"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </motion.button>
                    );
                })}
            </nav>

            {/* Collapse Toggle */}
            <button
                onClick={onToggleCollapse}
                className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-400 hover:text-white hover:bg-violet-600 transition-all"
            >
                {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
        </motion.aside>
    );
};

// ============================================
// TOPBAR COMPONENT
// ============================================
const Topbar = ({ onToggleFocus, isFocusMode, onMobileMenuToggle }) => {
    const { user, logout } = useAuth();
    const { isFullscreen, toggleFullscreen, isSupported } = useFullscreen();
    const [showUserMenu, setShowUserMenu] = useState(false);

    const currentTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });

    const handleSignOut = async () => {
        setShowUserMenu(false);
        await logout();
    };

    return (
        <header className="h-16 glass-panel border-b border-slate-700/50 flex items-center justify-between px-4 lg:px-6 relative z-10">
            {/* Left Side */}
            <div className="flex items-center gap-4">
                {/* Mobile Menu Button */}
                <button
                    onClick={onMobileMenuToggle}
                    className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50"
                >
                    <Menu size={20} />
                </button>

                {/* Clock */}
                <div className="hidden sm:flex items-center gap-2 text-slate-400">
                    <Clock size={16} />
                    <span className="font-mono text-sm">{currentTime}</span>
                </div>

                {/* Current Date */}
                <div className="hidden md:block text-sm text-slate-500">
                    {new Date().toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric'
                    })}
                </div>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-3">
                {/* Focus Mode Toggle */}
                <motion.button
                    onClick={() => {
                        onToggleFocus();
                        if (isSupported) toggleFullscreen();
                    }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`
            flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all
            ${isFocusMode
                            ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/30'
                            : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50'}
          `}
                >
                    {isFocusMode ? <Minimize size={16} /> : <Maximize size={16} />}
                    <span className="hidden sm:inline">
                        {isFocusMode ? 'Exit Focus' : 'Focus Mode'}
                    </span>
                </motion.button>

                {/* User Menu */}
                <div className="relative">
                    <button
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/50 hover:bg-slate-700/50 transition-all"
                    >
                        {user?.photoURL ? (
                            <img
                                src={user.photoURL}
                                alt="Profile"
                                className="w-8 h-8 rounded-full"
                            />
                        ) : (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
                                <User size={16} className="text-white" />
                            </div>
                        )}
                        <span className="hidden md:block text-sm text-slate-300">
                            {user?.displayName || 'Guest'}
                        </span>
                    </button>

                    {/* Dropdown */}
                    <AnimatePresence>
                        {showUserMenu && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="absolute right-0 top-12 w-48 glass-panel rounded-xl border border-slate-700/50 py-2 shadow-xl"
                            >
                                <div className="px-4 py-2 border-b border-slate-700/50">
                                    <p className="text-sm font-medium text-white">{user?.displayName || 'Guest'}</p>
                                    <p className="text-xs text-slate-400">{user?.email}</p>
                                </div>
                                <button
                                    onClick={handleSignOut}
                                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
                                >
                                    <LogOut size={16} />
                                    Sign Out
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </header>
    );
};

// ============================================
// MOBILE SIDEBAR OVERLAY
// ============================================
const MobileSidebar = ({ isOpen, onClose, currentPage, onNavigate }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
                    />

                    {/* Sidebar */}
                    <motion.div
                        initial={{ x: -280 }}
                        animate={{ x: 0 }}
                        exit={{ x: -280 }}
                        transition={{ type: 'spring', damping: 25 }}
                        className="fixed left-0 top-0 bottom-0 w-64 glass-panel border-r border-slate-700/50 z-50 lg:hidden"
                    >
                        <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
                            <div className="flex items-center gap-2">
                                <Sword className="text-violet-400" size={24} />
                                <span className="font-bold text-gradient">Command Center</span>
                            </div>
                            <button onClick={onClose} className="text-slate-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>
                        <Sidebar
                            currentPage={currentPage}
                            onNavigate={(page) => { onNavigate(page); onClose(); }}
                            collapsed={false}
                            onToggleCollapse={() => { }}
                        />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// ============================================
// MAIN DASHBOARD LAYOUT
// ============================================
const DashboardLayout = ({ children, currentPage, onNavigate }) => {
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const [isFocusMode, setIsFocusMode] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const toggleFocusMode = () => {
        setIsFocusMode(!isFocusMode);
    };

    // Focus mode - hide everything except content
    if (isFocusMode) {
        return (
            <div className="min-h-screen bg-slate-950">
                {/* Exit Focus Button */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={toggleFocusMode}
                    className="fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-500 text-white font-medium shadow-lg shadow-violet-500/30 hover:bg-violet-400 transition-all"
                >
                    <Minimize size={16} />
                    Exit Focus
                </motion.button>

                {/* Content Only */}
                <main className="min-h-screen">
                    {children}
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex bg-slate-950">
            {/* Desktop Sidebar */}
            <div className="hidden lg:block">
                <Sidebar
                    currentPage={currentPage}
                    onNavigate={onNavigate}
                    collapsed={sidebarCollapsed}
                    onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
                />
            </div>

            {/* Mobile Sidebar */}
            <MobileSidebar
                isOpen={mobileMenuOpen}
                onClose={() => setMobileMenuOpen(false)}
                currentPage={currentPage}
                onNavigate={onNavigate}
            />

            {/* Main Area */}
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Topbar */}
                <Topbar
                    onToggleFocus={toggleFocusMode}
                    isFocusMode={isFocusMode}
                    onMobileMenuToggle={() => setMobileMenuOpen(true)}
                />

                {/* Content */}
                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
