import { NextRequest, NextResponse } from 'next/server';

const BASE = 'https://api.alquran.cloud/v1';
const load = (path: string) => fetch(`${BASE}/${path}`, { next: { revalidate: 86400 } });

export async function GET(req: NextRequest) {
    const q = req.nextUrl.searchParams.get('q')?.trim() ?? '';
    if (q.length < 2 || q.length > 100) return NextResponse.json({ hits: [] });
    try {
        const r = await load(`search/${encodeURIComponent(q)}/all/quran-simple-clean`);
        if (r.status === 404) return NextResponse.json({ hits: [] });
        if (!r.ok) throw Error();
        const found: { numberInSurah: number; surah: { number: number } }[] = (await r.json()).data.matches;
        const hits = await Promise.all(
            found.slice(0, 15).map(async (m) => {
                const res = await load(`ayah/${m.surah.number}:${m.numberInSurah}/quran-uthmani`);
                if (!res.ok) throw Error();
                const a = (await res.json()).data;
                return { surah: a.surah.number, surahName: a.surah.name, ayah: a.numberInSurah, page: a.page, text: a.text };
            })
        );
        return NextResponse.json({ hits });
    } catch {
        return NextResponse.json({ error: 'unavailable' }, { status: 502 });
    }
}
