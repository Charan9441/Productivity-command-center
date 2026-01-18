import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Globe,
    Plus,
    X,
    Clock,
    MapPin,
    Search,
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useUser } from '../hooks/useApi';

// ============================================
// TIMEZONE DATABASE
// ============================================
const TIMEZONES = [
    { id: 'America/New_York', city: 'New York', country: 'USA', emoji: '🗽' },
    { id: 'America/Los_Angeles', city: 'Los Angeles', country: 'USA', emoji: '🌴' },
    { id: 'America/Chicago', city: 'Chicago', country: 'USA', emoji: '🌆' },
    { id: 'America/Denver', city: 'Denver', country: 'USA', emoji: '🏔️' },
    { id: 'America/Toronto', city: 'Toronto', country: 'Canada', emoji: '🍁' },
    { id: 'America/Mexico_City', city: 'Mexico City', country: 'Mexico', emoji: '🌮' },
    { id: 'America/Sao_Paulo', city: 'São Paulo', country: 'Brazil', emoji: '🇧🇷' },
    { id: 'Europe/London', city: 'London', country: 'UK', emoji: '🇬🇧' },
    { id: 'Europe/Paris', city: 'Paris', country: 'France', emoji: '🗼' },
    { id: 'Europe/Berlin', city: 'Berlin', country: 'Germany', emoji: '🇩🇪' },
    { id: 'Europe/Rome', city: 'Rome', country: 'Italy', emoji: '🇮🇹' },
    { id: 'Europe/Madrid', city: 'Madrid', country: 'Spain', emoji: '🇪🇸' },
    { id: 'Europe/Moscow', city: 'Moscow', country: 'Russia', emoji: '🇷🇺' },
    { id: 'Asia/Dubai', city: 'Dubai', country: 'UAE', emoji: '🏜️' },
    { id: 'Asia/Kolkata', city: 'Mumbai', country: 'India', emoji: '🇮🇳' },
    { id: 'Asia/Singapore', city: 'Singapore', country: 'Singapore', emoji: '🇸🇬' },
    { id: 'Asia/Hong_Kong', city: 'Hong Kong', country: 'China', emoji: '🇭🇰' },
    { id: 'Asia/Shanghai', city: 'Shanghai', country: 'China', emoji: '🇨🇳' },
    { id: 'Asia/Tokyo', city: 'Tokyo', country: 'Japan', emoji: '🗾' },
    { id: 'Asia/Seoul', city: 'Seoul', country: 'South Korea', emoji: '🇰🇷' },
    { id: 'Australia/Sydney', city: 'Sydney', country: 'Australia', emoji: '🦘' },
    { id: 'Pacific/Auckland', city: 'Auckland', country: 'New Zealand', emoji: '🇳🇿' },
];

// ============================================
// DIGITAL CLOCK DISPLAY
// ============================================
const DigitalClock = ({ timezone, onRemove }) => {
    const [time, setTime] = useState('');
    const [date, setDate] = useState('');
    const [period, setPeriod] = useState('');

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();

            // Format time
            const timeFormatter = new Intl.DateTimeFormat('en-US', {
                timeZone: timezone.id,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
            });

            const timeParts = timeFormatter.formatToParts(now);
            const hours = timeParts.find(p => p.type === 'hour')?.value || '00';
            const minutes = timeParts.find(p => p.type === 'minute')?.value || '00';
            const seconds = timeParts.find(p => p.type === 'second')?.value || '00';
            const dayPeriod = timeParts.find(p => p.type === 'dayPeriod')?.value || 'AM';

            setTime(`${hours}:${minutes}:${seconds}`);
            setPeriod(dayPeriod);

            // Format date
            const dateFormatter = new Intl.DateTimeFormat('en-US', {
                timeZone: timezone.id,
                weekday: 'short',
                month: 'short',
                day: 'numeric',
            });
            setDate(dateFormatter.format(now));
        };

        updateTime();
        const interval = setInterval(updateTime, 1000);

        return () => clearInterval(interval);
    }, [timezone.id]);

    // Determine if it's day or night (rough estimate)
    const hour = parseInt(time.split(':')[0]) || 12;
    const isPM = period === 'PM';
    const hour24 = isPM && hour !== 12 ? hour + 12 : (!isPM && hour === 12 ? 0 : hour);
    const isNight = hour24 < 6 || hour24 >= 20;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`relative p-4 rounded-xl border transition-all ${isNight
                ? 'bg-slate-800/50 border-slate-700/50'
                : 'bg-violet-500/10 border-violet-500/30'
                }`}
        >
            {/* Remove Button */}
            <button
                onClick={() => onRemove(timezone.id)}
                className="absolute top-2 right-2 p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-700/50 transition-all opacity-0 group-hover:opacity-100"
                style={{ opacity: 1 }}
            >
                <X size={14} />
            </button>

            {/* City Info */}
            <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{timezone.emoji}</span>
                <div>
                    <h4 className="font-semibold text-white text-sm">{timezone.city}</h4>
                    <p className="text-xs text-slate-500">{timezone.country}</p>
                </div>
            </div>

            {/* Time Display */}
            <div className="flex items-baseline gap-2">
                <span className="text-2xl font-mono font-bold text-white">{time}</span>
                <span className={`text-xs font-medium ${isNight ? 'text-blue-400' : 'text-amber-400'}`}>
                    {period}
                </span>
            </div>

            {/* Date */}
            <p className="text-xs text-slate-500 mt-1">{date}</p>

            {/* Day/Night Indicator */}
            <div className="absolute bottom-2 right-2">
                {isNight ? (
                    <span className="text-lg">🌙</span>
                ) : (
                    <span className="text-lg">☀️</span>
                )}
            </div>
        </motion.div>
    );
};

// ============================================
// ADD CITY MODAL
// ============================================
const AddCityModal = ({ isOpen, onClose, onAdd, existingIds }) => {
    const [search, setSearch] = useState('');

    const filteredTimezones = TIMEZONES.filter(tz =>
        !existingIds.includes(tz.id) &&
        (tz.city.toLowerCase().includes(search.toLowerCase()) ||
            tz.country.toLowerCase().includes(search.toLowerCase()))
    );

    if (!isOpen) return null;

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="glass-panel rounded-2xl p-6 w-full max-w-sm mx-4 max-h-[70vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Globe size={20} className="text-violet-400" />
                        Add City
                    </h3>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Search */}
                <div className="relative mb-4">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search cities..."
                        className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                    />
                </div>

                {/* City List */}
                <div className="flex-1 overflow-y-auto space-y-2">
                    {filteredTimezones.map((tz) => (
                        <button
                            key={tz.id}
                            onClick={() => {
                                onAdd(tz);
                                onClose();
                            }}
                            className="w-full p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 hover:border-violet-500/50 hover:bg-slate-700/50 transition-all flex items-center gap-3 text-left"
                        >
                            <span className="text-xl">{tz.emoji}</span>
                            <div>
                                <p className="font-medium text-white">{tz.city}</p>
                                <p className="text-xs text-slate-500">{tz.country}</p>
                            </div>
                        </button>
                    ))}
                    {filteredTimezones.length === 0 && (
                        <p className="text-center text-slate-500 py-4">
                            {search ? 'No cities found' : 'All cities added!'}
                        </p>
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
};

// ============================================
// WORLD CLOCK WIDGET
// ============================================
const WorldClockWidget = ({ className = '', maxCities = 4 }) => {
    const { user: authUser } = useAuth();
    const { user, refetch } = useUser(authUser?.uid || 'hero-1');

    // Initialize with defaults, will update when user data loads
    const [cities, setCities] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);

    // Sync cities from user profile
    useEffect(() => {
        if (user?.worldClockCities) {
            const hydration = user.worldClockCities
                .map(id => TIMEZONES.find(tz => tz.id === id))
                .filter(Boolean);
            setCities(hydration);
        } else if (!user) {
            // Default fallback if no user loaded yet
            setCities([
                TIMEZONES.find(tz => tz.id === 'America/New_York'),
                TIMEZONES.find(tz => tz.id === 'Europe/London'),
            ].filter(Boolean));
        }
    }, [user]);

    const updateBackend = async (newCities) => {
        if (!user) return;
        const cityIds = newCities.map(c => c.id);
        try {
            await axios.put(`http://localhost:5000/api/user/${user.id}/world-clock`, { cities: cityIds });
            refetch(); // Ensure global state is synced (optional but good)
        } catch (err) {
            console.error("Failed to save world clock cities", err);
        }
    };

    const addCity = (timezone) => {
        if (cities.length < maxCities) {
            const newCities = [...cities, timezone];
            setCities(newCities);
            updateBackend(newCities);
        }
    };

    const removeCity = (timezoneId) => {
        const newCities = cities.filter(c => c.id !== timezoneId);
        setCities(newCities);
        updateBackend(newCities);
    };

    const existingIds = cities.map(c => c.id);

    return (
        <div className={`glass-panel rounded-2xl p-6 ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Globe size={20} className="text-violet-400" />
                    World Clock
                </h3>
                {cities.length < maxCities && (
                    <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setShowAddModal(true)}
                        className="p-2 rounded-lg bg-violet-500/20 text-violet-400 hover:bg-violet-500/30 transition-all"
                    >
                        <Plus size={16} />
                    </motion.button>
                )}
            </div>

            {/* Clocks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <AnimatePresence mode="popLayout">
                    {cities.map((timezone) => (
                        <DigitalClock
                            key={timezone.id}
                            timezone={timezone}
                            onRemove={removeCity}
                        />
                    ))}
                </AnimatePresence>
            </div>

            {/* Empty State */}
            {cities.length === 0 && (
                <div className="text-center py-8">
                    <Clock size={48} className="mx-auto text-slate-600 mb-3" />
                    <p className="text-slate-500">No cities added</p>
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="mt-3 text-violet-400 hover:text-violet-300 text-sm"
                    >
                        + Add a city
                    </button>
                </div>
            )}

            {/* City Count */}
            <p className="text-xs text-slate-600 text-center mt-4">
                {cities.length}/{maxCities} cities
            </p>

            {/* Add City Modal */}
            <AnimatePresence>
                {showAddModal && (
                    <AddCityModal
                        isOpen={showAddModal}
                        onClose={() => setShowAddModal(false)}
                        onAdd={addCity}
                        existingIds={existingIds}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default WorldClockWidget;
