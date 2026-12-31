'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ReminderBell } from '@/features/reminders/ReminderBell';
import { MapPin, Search, SlidersHorizontal, Sun, Moon } from 'lucide-react';

interface TopBarProps {
    searchQuery: string;
    onSearchChange: (value: string) => void;
    onSearchSubmit?: (e: React.FormEvent) => void;
    locationLabel?: string;
    isDark: boolean;
    onToggleTheme: () => void;
    onOpenFontControls?: () => void;
    logoSrc?: string;
}

export function TopBar({
    searchQuery,
    onSearchChange,
    onSearchSubmit,
    locationLabel = 'مصر',
    isDark,
    onToggleTheme,
    onOpenFontControls,
    logoSrc = '/logo-wahy.png',
}: TopBarProps) {
    const [imgFailed, setImgFailed] = useState(false);

    return (
        <header className="topbar" dir="rtl">
            <Link
                href="/"
                className="flex items-center gap-3 shrink-0 no-underline"
                aria-label="وحي — القرآن الكريم والأذكار"
            >
                <span className="wahy-topbar-logo">
                    {!imgFailed ? (
                        <img
                            src={logoSrc}
                            alt="شعار وحي"
                            onError={() => setImgFailed(true)}
                        />
                    ) : (
                        <span className="font-bold text-sm">وحي</span>
                    )}
                </span>
                <span className="leading-tight">
                    <span className="font-bold text-[15px] text-[var(--text)]">
                        وحي
                    </span>
                    <span className="hidden md:inline mx-1.5 text-[var(--muted)]">
                        —
                    </span>
                    <span className="hidden md:inline text-[13px] font-medium text-[var(--muted)]">
                        القرآن الكريم والأذكار
                    </span>
                </span>
            </Link>
            <ReminderBell />

            <form
                onSubmit={onSearchSubmit ?? ((e) => e.preventDefault())}
                className="searchbox"
                role="search"
            >
                <Search className="w-4 h-4 text-[var(--muted)] shrink-0" />
                <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="ابحث في المصحف، الأذكار أو الأدعية..."
                    aria-label="بحث"
                />
            </form>

            <div className="flex items-center gap-2 shrink-0">
                <Link
                    href="/prayer-times"
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[var(--border)] bg-[var(--subtle)] text-[13px] font-medium text-[var(--text)] hover:border-[var(--gold)] no-underline"
                    title="مواقيت الصلاة والموقع"
                >
                    <MapPin className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                    <span>{locationLabel}</span>
                </Link>

                {onOpenFontControls ? (
                    <button
                        type="button"
                        onClick={onOpenFontControls}
                        className="icon-btn rounded-xl"
                        aria-label="إعدادات الخط والعرض"
                        title="إعدادات الخط والعرض"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                    </button>
                ) : (
                    <Link
                        href="/settings"
                        className="icon-btn rounded-xl no-underline"
                        aria-label="الإعدادات"
                        title="الإعدادات"
                    >
                        <SlidersHorizontal className="w-4 h-4" />
                    </Link>
                )}

                <button
                    type="button"
                    role="switch"
                    aria-checked={isDark}
                    aria-label={isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
                    onClick={onToggleTheme}
                    className="theme-switch"
                    title={isDark ? 'الوضع الليلي' : 'الوضع النهاري'}
                >
                    {/* الشكل يتبع صنف .dark فيصح من أول إطار */}
                    <span className="theme-switch__thumb">
                        <Moon className="w-3.5 h-3.5 hidden dark:block" />
                        <Sun className="w-3.5 h-3.5 dark:hidden" />
                    </span>
                </button>
            </div>
        </header>
    );
}
