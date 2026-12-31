'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { getReminders } from './store';

export function ReminderBell() {
    const [active, setActive] = useState(0);
    useEffect(() => {
        const sync = () => {
            const r = getReminders();
            setActive([r.prayer, r.morning.on, r.evening.on, r.wird.on].filter(Boolean).length);
        };
        sync();
        window.addEventListener('wahy-reminders', sync);
        return () => window.removeEventListener('wahy-reminders', sync);
    }, []);
    return (
        <Link href="/notifications" className="icon-btn reminder-bell" aria-label={`التنبيهات، ${active} مفعّلة`}>
            <Bell className="w-4 h-4" />
            {active > 0 && <span className="reminder-dot" />}
        </Link>
    );
}
