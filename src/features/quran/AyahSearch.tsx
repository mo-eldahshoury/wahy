'use client';
import { WahyLoader } from '@/components/WahyLoader';
import { useEffect, useState } from 'react';
import Link from 'next/link';

type Hit = { surah: number; surahName: string; ayah: number; page: number; text: string };

export function AyahSearch({ initial = '', hideInput = false }: { initial?: string; hideInput?: boolean }) {
    const [q, setQ] = useState(initial);
    const [hits, setHits] = useState<Hit[]>([]);
    const [status, setStatus] = useState('');

    async function run(term: string) {
        if (term.trim().length < 2) return;
        setStatus('جارٍ البحث...');
        setHits([]);
        try {
            const r = await fetch(`/api/search?q=${encodeURIComponent(term.trim())}`);
            if (!r.ok) throw Error();
            const j: { hits: Hit[] } = await r.json();
            setHits(j.hits);
            setStatus(j.hits.length ? '' : 'لا توجد آيات مطابقة.');
        } catch {
            setStatus('تعذر البحث. يلزم الاتصال بالإنترنت.');
        }
    }

    useEffect(() => {
        setQ(initial);
        void run(initial);
    }, [initial]);

    return (
        <section className="wahy-card ayah-search space-y-3">
            {!hideInput && <div className="ayah-search-row">
                <input
                    className="soft"
                    aria-label="البحث في الآيات"
                    placeholder="ابحث في الآيات (بدون تشكيل)"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && run(q)}
                />
                <button className="btn" onClick={() => run(q)}>بحث</button>
            </div>}
            {status && (status.startsWith('جارٍ') ? <WahyLoader label={status} size={32} /> : <p className="muted" role="status">{status}</p>)}
            {hits.map((h) => (
                <div key={`${h.surah}:${h.ayah}`} className="space-y-2 border-t border-[var(--border)] pt-3">
                    <p className="gold text-sm">{h.surahName}، الآية {h.ayah} · صفحة {h.page}</p>
                    <p className="mushaf-text text-xl">{h.text}</p>
                    <div className="flex gap-2">
                        <Link className="soft" href={`/quran?page=${h.page}&surah=${h.surah}&ayah=${h.ayah}`}>افتح في المصحف</Link>
                        <Link className="soft" href={`/tafsir?surah=${h.surah}&ayah=${h.ayah}`}>التفسير</Link>
                    </div>
                </div>
            ))}
        </section>
    );
}
