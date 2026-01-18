import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Utility function to merge Tailwind classes
 */
export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

/**
 * Fire confetti celebration
 */
export const fireConfetti = (confetti, isBig = false) => {
    const defaults = {
        origin: { y: 0.7 },
        zIndex: 1000,
    };

    if (isBig) {
        // Level up celebration - multiple bursts
        confetti({ ...defaults, particleCount: 100, spread: 80, colors: ['#fbbf24', '#f59e0b', '#eab308'] });
        setTimeout(() => {
            confetti({ ...defaults, particleCount: 50, spread: 100, origin: { x: 0.25, y: 0.6 }, colors: ['#fbbf24', '#f59e0b'] });
            confetti({ ...defaults, particleCount: 50, spread: 100, origin: { x: 0.75, y: 0.6 }, colors: ['#fbbf24', '#f59e0b'] });
        }, 200);
    } else {
        // Task completion - subtle burst
        confetti({ ...defaults, particleCount: 40, spread: 60, colors: ['#a78bfa', '#8b5cf6', '#34d399', '#10b981'] });
    }
};

/**
 * Play sound effect
 */
export const playSound = (type) => {
    const sounds = {
        complete: 'https://assets.mixkit.co/active_storage/sfx/2000/2000-preview.mp3',
        levelup: 'https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3',
        achievement: 'https://assets.mixkit.co/active_storage/sfx/2019/2019-preview.mp3',
    };

    try {
        const audio = new Audio(sounds[type] || sounds.complete);
        audio.volume = 0.3;
        audio.play().catch(() => { }); // Silently fail if autoplay blocked
    } catch (e) {
        // Ignore sound errors
    }
};

/**
 * Format date to relative time
 */
export const formatRelativeTime = (date) => {
    const now = new Date();
    const then = new Date(date);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return then.toLocaleDateString();
};
