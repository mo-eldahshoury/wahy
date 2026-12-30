'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Search, Sun, Moon, MapPin, WifiOff } from 'lucide-react';

const FONT_SIZES = ['A', 'A+', 'A++'] as const;
type FontSize = (typeof FONT_SIZES)[number];

export function TopBar() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [fontIdx, setFontIdx] = useState(0);
    const [online, setOnline] = useState(true);

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        const update = () => setOnline(navigator.onLine);
        update();
        window.addEventListener('online', update);
        window.addEventListener('offline', update);
        return () => {
            window.removeEventListener('online', update);
            window.removeEventListener('offline', update);
        };
    }, []);

    const toggleTheme = () => {
        setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
    };

    const cycleFont = () => {
        setFontIdx((i) => (i + 1) % FONT_SIZES.length);
    };

    return (
        <header className="topbar">
            {/* Theme toggle */}
            <button
                type="button"
                onClick={toggleTheme}
                className="icon-btn"
                aria-label="تبديل الوضع"
                title="تبديل الوضع"
            >
                {mounted && resolvedTheme === 'dark' ? (
                    <Sun size={18} />
                ) : (
                    <Moon size={18} />
                )}
            </button>

            {/* Font size cycler */}
            <button
                type="button"
                onClick={cycleFont}
                className="icon-btn tabular font-bold"
                aria-label="حجم خط المصحف"
                title={`حجم الخط: ${FONT_SIZES[fontIdx]}`}
            >
                {FONT_SIZES[fontIdx]}
            </button>

            {/* Search */}
            <div className="searchbox">
                <Search size={18} className="muted shrink-0" />
                <input
                    type="search"
                    placeholder="ابحث في المصحف، الأذكار أو الأدعية..."
                    aria-label="بحث"
                />
            </div>

            {/* Location */}
            <span
                className="hidden items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold sm:inline-flex"
                style={{ background: 'var(--tint)', color: 'var(--brand)' }}
            >
                <MapPin size={14} />
                مصر
            </span>

            {/* Narration */}
            <span className="muted hidden text-xs md:inline">رواية حفص عن عاصم</span>

            {/* Offline indicator */}
            {!online && (
                <span
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold"
                    style={{
                        background: 'var(--warn-bg)',
                        color: 'var(--warn-text)',
                        border: '1px solid var(--warn-border)',
                    }}
                >
                    <WifiOff size={14} />
                    غير متصل
                </span>
            )}
        </header>
    );
}