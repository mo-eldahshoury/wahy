import { readStorage, writeStorage } from '@/lib/storage';

export const PAGES = 604;
export const DURATIONS = [7, 14, 15, 30];
export type Plan = { days: number; start: string; done: number; day: string; dayStartDone: number };
const KEY = 'wahy:khatmah:v1';

export const dayKey = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const getPlan = () => readStorage<Plan | null>(KEY, null);
function save(plan: Plan | null) {
    writeStorage(KEY, plan);
    window.dispatchEvent(new Event('wahy-khatmah'));
}
export const resetPlan = () => save(null);
export function setDuration(days: number) {
    const old = getPlan();
    const done = old?.done ?? 0;
    save({ days, start: dayKey(), done, day: dayKey(), dayStartDone: done });
}
export function setDone(page: number) {
    const p = getPlan();
    if (!p) return;
    const today = dayKey();
    save({
        ...p,
        done: Math.max(0, Math.min(PAGES, page)),
        day: today,
        dayStartDone: p.day === today ? p.dayStartDone : p.done,
    });
}
export function status(p: Plan) {
    const today = dayKey();
    const base = p.day === today ? p.dayStartDone : p.done;
    const elapsed = Math.round((Date.parse(today) - Date.parse(p.start)) / 86400000);
    const daysLeft = Math.max(1, p.days - elapsed);
    const target = Math.min(PAGES, base + Math.ceil((PAGES - base) / daysLeft));
    return {
        currentPage: Math.min(PAGES, p.done + 1),
        remaining: PAGES - p.done,
        percent: Math.round((p.done / PAGES) * 100),
        perDay: Math.max(0, target - base),
        target,
        daysLeft,
        todayDone: p.done >= target,
    };
}
