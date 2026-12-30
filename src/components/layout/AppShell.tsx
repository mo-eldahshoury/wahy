'use client';

import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileBottomNav } from './MobileBottomNav';
import { FloatingAudioPlayer } from '@/components/audio/FloatingAudioPlayer';
import { AudioProvider } from '@/store/useAudioStore';

export function AppShell({ children }: { children: ReactNode }) {
    return (
        <AudioProvider>
            <Sidebar />

            <div className="lg:mr-64">
                <TopBar />
                <main>{children}</main>
            </div>

            <FloatingAudioPlayer />
            <MobileBottomNav />
        </AudioProvider>
    );
}