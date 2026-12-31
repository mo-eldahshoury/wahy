import { DEFAULT_SETTINGS, type UserSettings } from '@/types';

export const KEYS = {
    lastRead: 'wahy:lastRead:v1',
    settings: 'wahy:settings:v1',
    tasbih: 'wahy:tasbih:v1',
    location: 'wahy:location:v1',
    bookmarks: 'wahy:bookmarks:v1',
} as const;

/* ============================================================
   LastRead — normalized shape
   ============================================================ */
export type LastRead = {
    surahId: number;
    surahName: string;
    ayahNumber: number;
    ayahText: string;
    progress: number; // 0-100
    totalAyahs: number;
    updatedAt: number;
    page?: number; // 1-604
};

/** النسبة دائمًا بين 0 و100 */
export function computeProgress(ayahNumber: number, totalAyahs: number, fallback = 0): number {
    const raw = totalAyahs > 0 ? (ayahNumber / totalAyahs) * 100 : fallback;
    return Number.isFinite(raw) ? Math.max(0, Math.min(100, Math.round(raw))) : 0;
}

/**
 * يقبل الشكل القديم ({surah, ayah}) أو الجديد، ويرجع الشكل الموحّد.
 * لو مفيش بيانات، يرجع null.
 */
export function getLastRead(): LastRead | null {
    const raw = readStorage<Record<string, unknown> | null>(
        KEYS.lastRead,
        null
    );
    if (!raw || typeof raw !== 'object') return null;

    // الشكل الجديد
    if (
        typeof raw.surahId === 'number' &&
        typeof raw.surahName === 'string' &&
        typeof raw.ayahNumber === 'number'
    ) {
        return {
            surahId: raw.surahId,
            surahName: raw.surahName,
            ayahNumber: raw.ayahNumber,
            ayahText: typeof raw.ayahText === 'string' ? raw.ayahText : '',
            progress: computeProgress(
                raw.ayahNumber,
                typeof raw.totalAyahs === 'number' ? raw.totalAyahs : 0,
                typeof raw.progress === 'number' ? raw.progress : 0
            ),
            totalAyahs:
                typeof raw.totalAyahs === 'number' ? raw.totalAyahs : 0,
            page: typeof raw.page === 'number' ? raw.page : undefined,
            updatedAt:
                typeof raw.updatedAt === 'number'
                    ? raw.updatedAt
                    : Date.now(),
        };
    }

    // الشكل القديم — {surah, ayah} بس
    if (typeof raw.surah === 'number' && typeof raw.ayah === 'number') {
        return {
            surahId: raw.surah,
            surahName: '', // مش معروف — الـ Dashboard يقدر يجيبه من API لو حب
            ayahNumber: raw.ayah,
            ayahText: '',
            progress: 0,
            totalAyahs: 0,
            updatedAt: Date.now(),
        };
    }

    return null;
}

export function saveLastRead(data: Omit<LastRead, 'updatedAt'>) {
    writeStorage(KEYS.lastRead, {
        ...data,
        progress: computeProgress(data.ayahNumber, data.totalAyahs, data.progress),
        updatedAt: Date.now(),
    });
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('wahy-last-read'));
    }
}

/* ============================================================
   Font size normalization
   ============================================================ */
type FontScale = 'md' | 'lg' | 'xl';

function normalizeFontSize(val: unknown): FontScale {
    if (val === 'md' || val === 'lg' || val === 'xl') return val;
    if (typeof val === 'number') {
        if (val <= 22) return 'md';
        if (val >= 30) return 'xl';
        return 'lg';
    }
    return 'lg';
}

/* ============================================================
   Core
   ============================================================ */
export function readStorage<T>(key: string, fallback: T): T {
    if (typeof window === 'undefined') return fallback;
    try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
        return fallback;
    }
}

export function writeStorage<T>(key: string, value: T) {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // تجاهل أخطاء الحصة أو وضع التصفح الخاص
    }
}

/* ============================================================
   Settings
   ============================================================ */
export function getSettings(): UserSettings {
    const raw = readStorage<Partial<UserSettings>>(KEYS.settings, {});
    const merged = { ...DEFAULT_SETTINGS, ...raw };
    return {
        ...merged,
        fontSize: normalizeFontSize(merged.fontSize) as UserSettings['fontSize'],
    };
}

export function updateSettings(patch: Partial<UserSettings>) {
    const current = getSettings();
    const next: UserSettings = {
        ...current,
        ...patch,
        fontSize: normalizeFontSize(
            patch.fontSize !== undefined ? patch.fontSize : current.fontSize
        ) as UserSettings['fontSize'],
    };
    writeStorage(KEYS.settings, next);
    if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('wahy-settings'));
    }
    return next;
}