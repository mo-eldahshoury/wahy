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
    icons: {
        icon: [
            { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
        apple: '/apple-icon.png',
    },
};

export const viewport: Viewport = {
    themeColor: '#961418',
    viewportFit: 'cover',
    interactiveWidget: 'resizes-visual',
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
            <head>
                {/* قبل أول رسم: ترحيل اختيار المظهر من المفتاح القديم */}
                <script
                    dangerouslySetInnerHTML={{
                        __html: "try{var s=localStorage,o=s.getItem('theme');if(o&&!s.getItem('wahy-theme'))s.setItem('wahy-theme',o);s.removeItem('theme')}catch(e){}",
                    }}
                />
            </head>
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