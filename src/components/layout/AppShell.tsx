'use client';

import { ReactNode, useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Sidebar } from './Sidebar';
import { ServiceWorkerRegistration } from './ServiceWorkerRegistration';
import { ReminderScheduler } from '@/features/reminders/ReminderScheduler';
import { TopBar } from './TopBar';
import { MobileBottomNav } from './MobileBottomNav';
import { FloatingAudioPlayer } from '@/components/audio/FloatingAudioPlayer';
import { AudioProvider } from '@/store/useAudioStore';

export function AppShell({ children }: { children: ReactNode }) {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    // next-themes هو المصدر الوحيد للمظهر
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const isDark = mounted && resolvedTheme === 'dark';
    const handleToggleTheme = useCallback(() => {
        setTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
    }, [setTheme]);

    const handleSearchSubmit = useCallback(
        (e: React.FormEvent) => {
            e.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur(); // أغلق لوحة المفاتيح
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
