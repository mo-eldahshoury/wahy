export type QulWord = [surah: number, ayah: number, text: string];
export type QulLine = {
    n: number;
    type: 'ayah' | 'surah_name' | 'basmallah';
    center: boolean;
    surah?: number;
    words?: QulWord[];
};
export type QulPageData = { page: number; lines: QulLine[] };
export type QulManifest = { pages: number; starts: [number, number][]; counts: number[] };
export type Timings = { audio: string; ayahs: [ayah: number, fromMs: number, toMs: number][] };

// ملفات محلية يخزنها Service Worker
async function json<T>(url: string): Promise<T | null> {
    try {
        const r = await fetch(url);
        return r.ok ? ((await r.json()) as T) : null;
    } catch {
        return null;
    }
}

export const loadQulManifest = () => json<QulManifest>('/qul/manifest.json');
export const loadQulPage = (page: number) => json<QulPageData>(`/qul/pages/${page}.json`);
export const loadTimings = (reciter: string, surah: number) =>
    json<Timings>(`/qul/timings/${reciter}/${surah}.json`);

/** الصفحة التي تحوي الآية، من أوائل الصفحات */
export function pageOf({ starts }: QulManifest, surah: number, ayah: number) {
    let page = 1;
    starts.forEach(([s, a], i) => {
        if (s < surah || (s === surah && a <= ayah)) page = i + 1;
    });
    return page;
}
