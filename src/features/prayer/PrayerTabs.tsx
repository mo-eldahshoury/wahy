'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function PrayerTabs() {
    const pathname = usePathname();
    return (
        <nav className="flex gap-2" aria-label="الصلاة والقبلة">
            {[['/prayer-times', 'المواقيت'], ['/qibla', 'القبلة']].map(([href, label]) => (
                <Link key={href} href={href} className={pathname === href ? 'btn' : 'soft'} aria-current={pathname === href ? 'page' : undefined}>
                    {label}
                </Link>
            ))}
        </nav>
    );
}
