import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans_Arabic, Amiri } from 'next/font/google';
import { Providers } from '@/components/layout/Providers';
import { AppShell } from '@/components/layout/AppShell';
import './globals.css';

const ui = IBM_Plex_Sans_Arabic({
    subsets: ['arabic'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-ui',
    display: 'swap',
});

const quran = Amiri({
    subsets: ['arabic'],
    weight: ['400', '700'],
    variable: '--font-quran',
    display: 'swap',
});

export const metadata: Metadata = {
    title: 'وحي — القرآن الكريم',
    description: 'القرآن والأذكار ومواقيت الصلاة',
    manifest: '/manifest.json',
};

export const viewport: Viewport = {
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: '#f7f4f0' },
        { media: '(prefers-color-scheme: dark)', color: '#120b0b' },
    ],
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="ar" dir="rtl" suppressHydrationWarning>
            <body
                className={`${ui.variable} ${quran.variable}`}
                suppressHydrationWarning
            >
                <Providers>
                    <AppShell>{children}</AppShell>
                </Providers>
            </body>
        </html>
    );
}