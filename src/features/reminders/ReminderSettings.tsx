'use client';
import { useEffect, useState } from 'react';
import { DEFAULTS, MUEZZINS, getReminders, notify, playAdhan, saveReminders, stopAdhan, type Reminders } from './store';

export function ReminderSettings() {
    const [r, setR] = useState<Reminders>(DEFAULTS);
    const [permission, setPermission] = useState('default');
    const [note, setNote] = useState('');

    useEffect(() => {
        const sync = () => setR(getReminders());
        const check = () => setPermission('Notification' in window ? Notification.permission : 'unsupported');
        sync();
        check();
        window.addEventListener('wahy-reminders', sync);
        window.addEventListener('focus', check);
        return () => {
            window.removeEventListener('wahy-reminders', sync);
            window.removeEventListener('focus', check);
            stopAdhan();
        };
    }, []);

    const box = (label: string, checked: boolean, change: (v: boolean) => void) => (
        <label className="flex items-center gap-2"><input type="checkbox" checked={checked} onChange={(e) => change(e.target.checked)} />{label}</label>
    );
    const daily = (key: 'morning' | 'evening' | 'wird', label: string) => (
        <div className="flex flex-wrap items-center gap-2">
            {box(label, r[key].on, (on) => saveReminders({ [key]: { ...r[key], on } }))}
            <input type="time" aria-label={`وقت ${label}`} className="soft !w-auto" value={r[key].time} onChange={(e) => saveReminders({ [key]: { ...r[key], time: e.target.value } })} />
        </div>
    );

    return (
        <div className="reminder-grid">
            <section className="wahy-card space-y-3">
            <h2 className="text-xl font-bold">الإذن والحالة</h2>
            <p role="status" className="text-sm">
                {permission === 'granted' && 'الإشعارات مسموحة.'}
                {permission === 'default' && 'لم يُطلب إذن الإشعارات بعد.'}
                {permission === 'denied' && 'الإشعارات محظورة. فعّلها من إعدادات الموقع في المتصفح. ستظهر التنبيهات داخل التطبيق فقط.'}
                {permission === 'unsupported' && 'هذا المتصفح لا يدعم الإشعارات. ستظهر التنبيهات داخل التطبيق فقط.'}
            </p>
            <div className="flex flex-wrap gap-2">
                {permission === 'default' && <button className="btn" onClick={async () => setPermission(await Notification.requestPermission())}>السماح بالإشعارات</button>}
                {permission === 'granted' && <button className="soft" onClick={() => notify('وحي', 'هذا إشعار تجريبي', '/settings', 'test')}>إشعار تجريبي</button>}
            </div>
            <p className="muted text-xs">مفعّل الآن: {[r.prayer, r.morning.on, r.evening.on, r.wird.on].filter(Boolean).length} من 4. تعمل التنبيهات ما دام التطبيق مفتوحًا، وقد يؤخرها المتصفح في الخلفية، ولا تصل بعد إغلاقه. قد يمنعها أيضًا موفّر البطارية. على iPhone وiPad يلزم iOS 16.4 أو أحدث وإضافة التطبيق إلى الشاشة الرئيسية.</p>

            </section>
            <section className="wahy-card space-y-3">
            <h2 className="text-xl font-bold">الصلاة والأذان</h2>
            {box('تنبيهات الصلاة', r.prayer, (prayer) => saveReminders({ prayer }))}
            <label className="flex flex-wrap items-center gap-2">قبل الصلاة
                <select className="soft" value={r.lead} onChange={(e) => saveReminders({ lead: Number(e.target.value) })}>
                    {[0, 5, 10, 15, 20, 30].map((n) => (<option key={n} value={n}>{n ? `${n} دقيقة` : 'بدون'}</option>))}
                </select>
            </label>
            {box('تنبيه عند دخول الوقت', r.atTime, (atTime) => saveReminders({ atTime }))}
            {box('تشغيل الأذان', r.adhan, (adhan) => saveReminders({ adhan }))}
            <div className="flex flex-wrap items-center gap-3">
                <select className="soft" aria-label="المؤذن" value={r.muezzin} onChange={(e) => saveReminders({ muezzin: e.target.value })}>
                    {MUEZZINS.map((m) => (<option key={m.id} value={m.id}>{m.name}</option>))}
                </select>
                {box('مقطع قصير (30 ثانية)', r.short, (short) => saveReminders({ short }))}
                {box('كتم', r.muted, (muted) => { saveReminders({ muted }); if (muted) stopAdhan(); })}
                <button className="soft" onClick={() => playAdhan(r).then(() => setNote('')).catch(() => setNote('تعذر تشغيل التسجيل. تحقق من الاتصال.'))}>تجربة</button>
                <button className="soft" onClick={stopAdhan}>إيقاف</button>
            </div>
            {note && <p className="gold text-sm">{note}</p>}
            </section>
            <section className="wahy-card space-y-3">
            <h2 className="text-xl font-bold">الأذكار</h2>
            {daily('morning', 'أذكار الصباح (فارغ: بعد الفجر)')}
            {daily('evening', 'أذكار المساء (فارغ: بعد العصر)')}
            </section>
            <section className="wahy-card space-y-3">
            <h2 className="text-xl font-bold">الورد اليومي</h2>
            {daily('wird', 'الورد اليومي')}
            </section>
        </div>
    );
}
