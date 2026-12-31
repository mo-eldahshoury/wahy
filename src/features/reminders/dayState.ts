import { getLastRead, readStorage, writeStorage } from '@/lib/storage';
import { dayKey, getPlan, status } from '@/features/khatmah/store';

export type Period = 'morning' | 'evening';
export const FAJR = '05:00';
export const ASR = '15:30';

export const at = (now: Date, hhmm: string, addMinutes = 0) => {
    const [h, m] = hhmm.slice(0, 5).split(':').map(Number);
    const d = new Date(now);
    d.setHours(h, m + addMinutes, 0, 0);
    return d;
};

/** الصباح من الفجر حتى العصر، وغير ذلك مساء */
export function periodOf(now: Date, t: Record<string, string> | null): Period {
    return now >= at(now, t?.Fajr ?? FAJR) && now < at(now, t?.Asr ?? ASR) ? 'morning' : 'evening';
}

const KEY = 'wahy:done:v1';
type Done = { day: string; ids: string[] };
export function doneToday(): string[] {
    const d = readStorage<Done>(KEY, { day: '', ids: [] });
    return d.day === dayKey() ? d.ids : [];
}
export const markDone = (id: string) => {
    if (!doneToday().includes(id)) writeStorage(KEY, { day: dayKey(), ids: [...doneToday(), id] });
};

export function wirdDone() {
    const plan = getPlan();
    if (plan) {
        const s = status(plan);
        return s.todayDone || s.remaining === 0;
    }
    const last = getLastRead();
    return !!last && dayKey(new Date(last.updatedAt)) === dayKey();
}
