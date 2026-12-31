'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { DURATIONS, getPlan, resetPlan, setDone, setDuration, status, type Plan } from './store';
import { getReminders, saveReminders, DEFAULTS } from '@/features/reminders/store';

export function KhatmahPanel({ page }: { page: number }) {
    const [plan, setPlan] = useState<Plan | null>(null);
    const [wird, setWird] = useState(DEFAULTS.wird);
    useEffect(() => {
        const sync = () => {
            setPlan(getPlan());
            setWird(getReminders().wird);
        };
        sync();
        window.addEventListener('wahy-khatmah', sync);
        window.addEventListener('wahy-reminders', sync);
        return () => {
            window.removeEventListener('wahy-khatmah', sync);
            window.removeEventListener('wahy-reminders', sync);
        };
    }, []);
    const s = plan ? status(plan) : null;

    return (
        <section className="wahy-card space-y-3">
            <h2 className="font-bold">الختمة والورد</h2>
            <div className="flex flex-wrap gap-2">
                {DURATIONS.map((d) => (
                    <button key={d} className={plan?.days === d ? 'btn' : 'soft'} onClick={() => setDuration(d)}>{d} يومًا</button>
                ))}
            </div>
            {s && (
                <>
                    <div className="progress" role="progressbar" aria-valuenow={s.percent} aria-valuemin={0} aria-valuemax={100}>
                        <span style={{ width: `${s.percent}%` }} />
                    </div>
                    <p className="text-sm">الصفحة الحالية {s.currentPage} · المتبقي {s.remaining} صفحة · <span dir="ltr">{s.percent}%</span></p>
                    <p className="muted text-sm">
                        {s.remaining === 0 ? 'تمت الختمة، تقبل الله.' : s.todayDone ? 'أتممت ورد اليوم.' : `ورد اليوم حتى صفحة ${s.target} (${s.perDay} صفحة) · الأيام المتبقية ${s.daysLeft}`}
                    </p>
                    <div className="flex flex-wrap gap-2">
                        <Link className="soft" href={`/quran?page=${s.currentPage}`}>اقرأ الورد</Link>
                        <button className="soft" onClick={() => setDone(page)}>قرأت حتى صفحة {page}</button>
                        <button className="soft" disabled={s.todayDone} onClick={() => setDone(s.target)}>أتممت ورد اليوم</button>
                        <button className="soft" onClick={() => window.confirm('حذف خطة الختمة وتقدمها؟') && resetPlan()}>إعادة ضبط</button>
                    </div>
                </>
            )}
            <label className="flex flex-wrap items-center gap-2 text-sm">
                <input type="checkbox" checked={wird.on} onChange={(e) => saveReminders({ wird: { ...wird, on: e.target.checked } })} />
                تذكير الورد
                <input type="time" className="soft !w-auto" value={wird.time} onChange={(e) => saveReminders({ wird: { ...wird, time: e.target.value } })} />
                <Link className="gold" href="/notifications">إذن الإشعارات</Link>
            </label>
        </section>
    );
}
