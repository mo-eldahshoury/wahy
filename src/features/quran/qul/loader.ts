export type QulWord = [surah: number, ayah: number, text: string];
export type QulLine = {
    n: number;
    type: 'ayah' | 'surah_name' | 'basmallah';
    center: boolean;
    surah?: number;
    words?: QulWord[];
};
export type QulPageData = { page: number; lines: QulLine[]; font?: string };
export type Timings = { audio: string; ayahs: [ayah: number, fromMs: number, toMs: number][] };

type QpcEntry = {
    id: number;
    surah: string;
    ayah: string;
    word: string;
    location: string;
    text: string;
};

type QpcMap = Record<string, QpcEntry>;

const QPC_CANDIDATE_URLS = [
    '/data/qpc-hafs-script-with-tajweed/qpc-hafs-tajweed.json',
    '/data/qpc-hafs-tajweed.json',
] as const;

let qpcCache: QpcMap | null = null;
let qpcPromise: Promise<QpcMap | null> | null = null;

async function json<T>(url: string): Promise<T | null> {
    try {
        const r = await fetch(url);
        return r.ok ? ((await r.json()) as T) : null;
    } catch {
        return null;
    }
}

async function loadQpcMap(): Promise<QpcMap | null> {
    if (qpcCache) return qpcCache;
    if (qpcPromise) return qpcPromise;

    qpcPromise = (async () => {
        for (const url of QPC_CANDIDATE_URLS) {
            const data = await json<QpcMap>(url);
            if (data) {
                qpcCache = data;
                return data;
            }
        }
        return null;
    })().finally(() => {
        qpcPromise = null;
    });

    return qpcPromise;
}

function buildLinesFromQpc(map: QpcMap, surah: number): QulLine[] {
    const prefix = `${surah}:`;
    const byAyah = new Map<number, Array<{ word: number; item: QulWord }>>();

    for (const [key, entry] of Object.entries(map)) {
        if (!key.startsWith(prefix)) continue;
        const s = Number(entry.surah);
        const a = Number(entry.ayah);
        const w = Number(entry.word);
        if (s !== surah || !Number.isFinite(a)) continue;

        const list = byAyah.get(a) ?? [];
        list.push({ word: Number.isFinite(w) ? w : 0, item: [s, a, entry.text] });
        byAyah.set(a, list);
    }

    const lines: QulLine[] = [
        { n: 1, type: 'surah_name', center: true, surah },
    ];

    if (surah !== 1 && surah !== 9) {
        lines.push({ n: 2, type: 'basmallah', center: true, surah });
    }

    const sortedAyahs = Array.from(byAyah.keys()).sort((x, y) => x - y);
    let lineNum = lines.length + 1;

    for (const ayah of sortedAyahs) {
        const sortedWords = (byAyah.get(ayah) ?? [])
            .sort((x, y) => x.word - y.word)
            .map((entry) => entry.item);

        lines.push({
            n: lineNum++,
            type: 'ayah',
            center: false,
            surah,
            words: sortedWords,
        });
    }

    return lines;
}

/**
 * يعيد بيانات صفحة QUL إن وُجدت، وإلا يبني عرضاً من ملف QPC المحلي
 * عند تمرير رقم السورة كـ fallback (اختياري).
 */
export async function loadQulPage(
    page: number,
    fallbackSurah?: number
): Promise<QulPageData | null> {
    const manifest = await json<{ pageFonts?: boolean }>('/qul/manifest.json');
    if (manifest) {
        const data = await json<QulPageData>(`/qul/pages/${page}.json`);
        if (data) {
            if (!manifest.pageFonts) return data;
            try {
                const font = new FontFace(`qul-p${page}`, `url(/qul/fonts/p${page}.woff2)`);
                document.fonts.add(await font.load());
                return { ...data, font: `qul-p${page}` };
            } catch {
                // نكمل بالـ fallback المحلي بدلاً من إسقاط العرض بالكامل
            }
        }
    }

    if (!fallbackSurah) return null;
    const map = await loadQpcMap();
    if (!map) return null;

    return {
        page,
        font: 'UthmanicHafs',
        lines: buildLinesFromQpc(map, fallbackSurah),
    };
}

export const loadTimings = (reciter: string, surah: number) =>
    json<Timings>(`/qul/timings/${reciter}/${surah}.json`);
