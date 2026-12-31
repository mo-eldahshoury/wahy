'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Sparkles, Clock, Compass, ScrollText } from 'lucide-react';

const TABS = [
    { href: '/', label: 'الرئيسية', icon: Home },
    { href: '/quran', label: 'المصحف', icon: BookOpen },
    { href: '/adhkar', label: 'الأذكار', icon: Sparkles },
    { href: '/prayer-times', label: 'الصلاة', icon: Clock },
    { href: '/qibla', label: 'القبلة', icon: Compass },
    { href: '/hadith', label: 'الحديث', icon: ScrollText },
];

export function MobileBottomNav() {
    const pathname = usePathname();

    const isActive = (href: string) => {
        if (href === '/') return pathname === '/';
        const base = href.split('?')[0];
        return pathname === base || pathname.startsWith(base + '/');
    };

    return (
        <nav className="bottomnav" aria-label="التنقل الرئيسي">
            {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = isActive(tab.href);
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={active ? 'active' : ''}
                        aria-current={active ? 'page' : undefined}
                    >
                        <Icon size={20} />
                        <span>{tab.label}</span>
                    </Link>
                );
            })}
        </nav>
    );
}