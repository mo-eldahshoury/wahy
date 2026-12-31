'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getReminders, notify, playAdhan, stopAdhan, type Reminders } from './store';
import { getTodayTimings } from '@/features/prayer/schedule';
import { PRAYERS } from '@/features/prayer/utils/calculateCountdown';
import { dayKey, getPlan, status } from '@/features/khatmah/store';
import { getLastRead, readStorage, writeStorage } from '@/lib/storage';
import { at, doneToday, periodOf, wirdDone, FAJR, ASR } from './dayState';

type Due = { id: string; at: Date; title: string; body: string; url: string; adhan?: boolean };
const FIRED = 'wahy:fired:v1';
const DISMISSED = 'wahy:dismissed:v1';
const WINDOW = 5 * 60000; // لا نرسل تنبيهًا تأخر أكثر من 5 دقائق

const atTime = (now: Date, hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number);
    const d = new Date(now);
    d.setHours(h, m, 0, 0);
    return d;
};

async function dueToday(now: Date, r: Reminders): Promise<Due[]> {
    const list: Due[] = [];
    if (r.prayer) {
        const t = await getTodayTimings(now);
        for (const [key, label] of t ? PRAYERS : []) {
            if (key === 'Sunrise' || !t![key]) continue;
            const at = atTime(now, t![key].slice(0, 5));
            if (r.lead > 0) list.push({ id: `pre-${key}`, at: new Date(at.getTime() - r.lead * 60000), title: `اقتربت صلاة ${label}`, body: `بعد ${r.lead} دقيقة`, url: '/prayer-times' });
            if (r.atTime) list.push({ id: `at-${key}`, at, title: `حان وقت صلاة ${label}`, body: 'حي على الصلاة', url: '/prayer-times', adhan: true });
        }
    }
    if (r.morning.on || r.evening.on) {
        const t = await getTodayTimings(now);
        if (r.morning.on) list.push({ id: 'morning', at: r.morning.time ? atTime(now, r.morning.time) : at(now, t?.Fajr ?? FAJR, 30), title: 'أذكار الصباح', body: 'حان وقت أذكار الصباح', url: '/adhkar?category=morning' });
        if (r.evening.on) list.push({ id: 'evening', at: r.evening.time ? atTime(now, r.evening.time) : at(now, t?.Asr ?? ASR, 30), title: 'أذكار المساء', body: 'حان وقت أذكار المساء', url: '/adhkar?category=evening' });
    }
    if (r.wird.on) {
        const plan = getPlan();
        const s = plan ? status(plan) : null;
        if (!s || (!s.todayDone && s.remaining > 0)) {
            const page = s?.currentPage ?? getLastRead()?.page ?? 1;
            list.push({ id: 'wird', at: atTime(now, r.wird.time), title: 'حان وقت الورد', body: `ابدأ من صفحة ${page}`, url: `/quran?page=${page}` });
        }
    }
    return list;
}

/** أحدث تذكير فات وقته اليوم ولم يكتمل ولم يُغلق */
async function missed(now: Date, list: Due[]): Promise<Due | null> {
    const done = doneToday();
    const period = periodOf(now, await getTodayTimings(now));
    const closed = readStorage<{ day: string; ids: string[] }>(DISMISSED, { day: '', ids: [] });
    return (
        list
            .filter((d) => now.getTime() - d.at.getTime() > WINDOW)
            .filter((d) => closed.day !== dayKey(now) || !closed.ids.includes(d.id))
            .filter((d) =>
                d.id === 'wird' ? !wirdDone()
                : d.id === 'morning' || d.id === 'evening' ? d.id === period && !done.includes(d.id)
                : false
            )
            .sort((a, b) => b.at.getTime() - a.at.getTime())[0] ?? null
    );
}

export function ReminderScheduler() {
    const [banner, setBanner] = useState<(Due & { blocked?: boolean }) | null>(null);

    useEffect(() => {
        let busy = false;
        const tick = async () => {
            if (busy) return;
            busy = true;
            try {
                const now = new Date();
                const r = getReminders();
                const list = await dueToday(now, r);
                for (const d of list) {
                    const late = now.getTime() - d.at.getTime();
                    if (late < 0 || late > WINDOW) continue;
                    const stored = readStorage<{ day: string; ids: string[] }>(FIRED, { day: '', ids: [] });
                    const ids = stored.day === dayKey(now) ? stored.ids : [];
                    const id = `${d.id}@${d.at.getHours()}:${d.at.getMinutes()}`;
                    if (ids.includes(id)) continue;
                    writeStorage(FIRED, { day: dayKey(now), ids: [...ids, id] });
                    setBanner(d);
                    void notify(d.title, d.body, d.url, id);
                    if (d.adhan && r.adhan && !r.muted) playAdhan(r).catch(() => setBanner({ ...d, blocked: true }));
                }
                const late = await missed(now, list);
                if (late) setBanner((current) => current ?? { ...late, body: 'فات وقته ولم يكتمل بعد' });
            } finally {
                busy = false;
            }
        };
        void tick();
        const timer = setInterval(tick, 20000);
        document.addEventListener('visibilitychange', tick);
        window.addEventListener('wahy-reminders', tick);
        return () => {
            clearInterval(timer);
            document.removeEventListener('visibilitychange', tick);
            window.removeEventListener('wahy-reminders', tick);
        };
    }, []);

    if (!banner) return null;
    const close = () => {
        stopAdhan();
        const closed = readStorage<{ day: string; ids: string[] }>(DISMISSED, { day: '', ids: [] });
        const today = dayKey(new Date());
        writeStorage(DISMISSED, { day: today, ids: [...(closed.day === today ? closed.ids : []), banner.id] });
        setBanner(null);
    };
    return (
        <div role="alert" className="wahy-card reminder-banner flex flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1">
                <b>{banner.title}</b>
                <p className="muted text-sm">{banner.body}</p>
            </div>
            {banner.blocked && (
                <button className="btn" onClick={() => playAdhan(getReminders()).then(() => setBanner({ ...banner, blocked: false }))}>تشغيل الأذان</button>
            )}
            <Link className="soft" href={banner.url} onClick={close}>فتح</Link>
            <button className="soft" onClick={close}>{banner.adhan ? 'إيقاف وإغلاق' : 'إغلاق'}</button>
        </div>
    );
}
