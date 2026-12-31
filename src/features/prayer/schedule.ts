import { KEYS, readStorage, writeStorage, getSettings } from '@/lib/storage';

type Day = { timings: Record<string, string>; date: { gregorian: { date: string } } };
let lastTry = 0;

/** مواقيت يوم من ذاكرة الشهر، مع جلبها إن لم توجد (نفس مفتاح PrayerWidget) */
export async function getTodayTimings(now: Date): Promise<Record<string, string> | null> {
    const place = readStorage<{ latitude: number; longitude: number } | null>(KEYS.location, null);
    if (!place) return null;
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const method = getSettings().prayerMethod;
    const key = `wahy:prayer:v1:${place.latitude.toFixed(2)},${place.longitude.toFixed(2)}:${method}:${yyyy}-${mm}`;
    let days = readStorage<Day[]>(key, []);
    if (!days.length && Date.now() - lastTry > 300000) {
        lastTry = Date.now();
        try {
            const r = await fetch(`https://api.aladhan.com/v1/calendar/${yyyy}/${Number(mm)}?latitude=${place.latitude}&longitude=${place.longitude}&method=${method}`);
            if (r.ok) {
                days = (await r.json()).data;
                writeStorage(key, days);
            }
        } catch {
            // دون اتصال
        }
    }
    return days.find((d) => d.date.gregorian.date === `${dd}-${mm}-${yyyy}`)?.timings ?? null;
}
