'use client';

import { ReactNode, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { ServiceWorkerRegistration } from './ServiceWorkerRegistration';
import { ReminderScheduler } from '@/features/reminders/ReminderScheduler';
import { TopBar } from './TopBar';
import { MobileBottomNav } from './MobileBottomNav';
import { FloatingAudioPlayer } from '@/components/audio/FloatingAudioPlayer';
import { AudioProvider } from '@/store/useAudioStore';

const THEME_STORAGE_KEY = 'wahy-theme';

export function AppShell({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [isDark, setIsDark] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const isHydratedRef = useRef(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(THEME_STORAGE_KEY);
            const prefersDark =
                window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
            const initialDark = saved ? saved === 'dark' : prefersDark;

            setIsDark(initialDark);
            document.documentElement.classList.toggle('dark', initialDark);
            document.documentElement.setAttribute(
                'data-theme',
                initialDark ? 'dark' : 'light'
            );
        } catch {
            // تجاهل أخطاء التخزين
        } finally {
            isHydratedRef.current = true;
        }
    }, []);

    useEffect(() => {
        if (!isHydratedRef.current) return;
        try {
            document.documentElement.classList.toggle('dark', isDark);
            document.documentElement.setAttribute(
                'data-theme',
                isDark ? 'dark' : 'light'
            );
            localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
            window.dispatchEvent(
                new CustomEvent('wahy-settings', { detail: { dark: isDark } })
            );
        } catch {
            // تجاهل أخطاء التخزين
        }
    }, [isDark]);

    const handleToggleTheme = useCallback(() => {
        setIsDark((prev) => !prev);
    }, []);

    const handleSearchSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            const q = searchQuery.trim();
            router.push(q ? `/quran?q=${encodeURIComponent(q)}` : '/quran');
        },
        [router, searchQuery]
    );

    return (
        <AudioProvider>
            <div className="wahy-shell min-h-screen" dir="rtl">
                <TopBar
                    searchQuery={searchQuery}
                    onSearchChange={setSearchQuery}
                    onSearchSubmit={handleSearchSubmit}
                    isDark={isDark}
                    onToggleTheme={handleToggleTheme}
                    logoSrc="/logo-wahy.png"
                />

                <div className="wahy-body">
                    <Sidebar />
                    <main className="app-main min-w-0">
                        {children}
                    </main>
                </div>

                <FloatingAudioPlayer />
                <MobileBottomNav />
                <ServiceWorkerRegistration />
                <ReminderScheduler />
            </div>
        </AudioProvider>
    );
}
