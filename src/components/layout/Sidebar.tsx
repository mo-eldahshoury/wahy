'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Home,
    BookOpen,
    Sparkles,
    Clock,
    Compass,
    ScrollText,
    Heart,
    Settings,
} from 'lucide-react';

const MAIN_NAV = [
    { href: '/', label: 'الرئيسية', icon: Home },
    { href: '/quran', label: 'المصحف الشريف', icon: BookOpen },
    { href: '/adhkar', label: 'الأذكار والورد', icon: Sparkles },
    { href: '/prayer-times', label: 'مواقيت الصلاة', icon: Clock },
    { href: '/qibla', label: 'القبلة', icon: Compass },
    { href: '/hadith', label: 'الحديث الشريف', icon: ScrollText },
];

const BOTTOM_NAV = [
    { href: '/quran?bookmarks=1', label: 'العلامات المرجعية', icon: Heart },
    { href: '/settings', label: 'الإعدادات', icon: Settings },
];

export function Sidebar() {
    const pathname = usePathname();

    const isActive = (href: string) => {
        if (href.includes('?')) return false;
        if (href === '/') return pathname === '/';
        const base = href.split('?')[0];
        return pathname === base || pathname.startsWith(base + '/');
    };

    return (
        <aside className="sidebar hidden lg:flex lg:flex-col" aria-label="التنقل الجانبي">
            {/* Main nav */}
            <nav className="flex flex-1 flex-col gap-1">
                {MAIN_NAV.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={`nav-link ${active ? 'active' : ''}`}
                        >
                            <Icon size={20} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom shortcuts */}
            <div
                className="mt-4 flex flex-col gap-1 border-t pt-4"
                style={{ borderColor: 'var(--border)' }}
            >
                {BOTTOM_NAV.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={`nav-link ${active ? 'active' : ''}`}
                        >
                            <Icon size={20} />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </aside>
    );
}
