import { readStorage, writeStorage } from '@/lib/storage';

export type Daily = { on: boolean; time: string };
export type Reminders = {
    prayer: boolean; lead: number; atTime: boolean;
    adhan: boolean; muted: boolean; short: boolean; muezzin: string;
    morning: Daily; evening: Daily; wird: Daily;
};
const KEY = 'wahy:reminders:v1';
export const DEFAULTS: Reminders = {
    prayer: false, lead: 10, atTime: true,
    adhan: false, muted: false, short: true, muezzin: 'a9',
    morning: { on: false, time: '06:00' },
    evening: { on: false, time: '17:00' },
    wird: { on: false, time: '21:00' },
};
// تسجيلات تُبث من CDN الخاص بـ AlAdhan
export const MUEZZINS = [
    { id: 'a9', name: 'مشاري العفاسي', file: 'a9.mp3' },
    { id: 'a1', name: 'أحمد النفيس', file: 'a1.mp3' },
    { id: 'a11', name: 'منصور الزهراني', file: 'a11-mansour-al-zahrani.mp3' },
];

export const getReminders = (): Reminders => ({ ...DEFAULTS, ...readStorage<Partial<Reminders>>(KEY, {}) });
export function saveReminders(patch: Partial<Reminders>) {
    writeStorage(KEY, { ...getReminders(), ...patch });
    window.dispatchEvent(new Event('wahy-reminders'));
}

let audio: HTMLAudioElement | null = null;
export function stopAdhan() {
    audio?.pause();
    audio = null;
}
/** يرفض الوعد إذا منع المتصفح التشغيل التلقائي */
export function playAdhan(r: Reminders) {
    stopAdhan();
    const m = MUEZZINS.find((x) => x.id === r.muezzin) ?? MUEZZINS[0];
    const el = new Audio(`https://cdn.aladhan.com/audio/adhans/${m.file}`);
    if (r.short) el.addEventListener('timeupdate', () => el.currentTime >= 30 && el.pause());
    audio = el;
    return el.play();
}

export async function notify(title: string, body: string, url: string, tag: string) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const options = { body, tag, data: { url }, icon: '/icons/icon-192.png', dir: 'rtl' as const, lang: 'ar' };
    try {
        const reg = await navigator.serviceWorker?.getRegistration();
        if (reg) return await reg.showNotification(title, options);
        const n = new Notification(title, options);
        n.onclick = () => {
            window.focus();
            window.location.assign(url);
        };
    } catch {
        // بعض المتصفحات لا تسمح بالإشعارات خارج Service Worker
    }
}
