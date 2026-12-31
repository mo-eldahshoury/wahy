'use client';
import { WahyLoader } from '@/components/WahyLoader';
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { getTafsirCached } from '@/features/quran/services/quranApi';

function Tafsir() {
    const params = useSearchParams();
    const s = Number(params.get('surah'));
    const a = Number(params.get('ayah'));
    const [text, setText] = useState('');
    const [source, setSource] = useState('muyassar');
    useEffect(() => {
        let live = true;
        setText('جارٍ تحميل التفسير...');
        const load = source === 'muyassar'
            ? getTafsirCached(s, a)
            : fetch(`/api/tafsir?surah=${s}&ayah=${a}&source=${source}`).then(async (r) => {
                  if (!r.ok) throw Error();
                  return (await r.json()).text as string;
              });
        load
            .then((t) => live && setText(t))
            .catch(() => live && setText('تعذر تحميل التفسير. تحقق من الاتصال.'));
        return () => {
            live = false;
        };
    }, [s, a, source]);
    return (
        <article className="wahy-card space-y-4">
            <h1 className="text-2xl font-bold">التفسير · {s}:{a}</h1>
            <select className="soft" aria-label="مصدر التفسير" value={source} onChange={(e) => setSource(e.target.value)}>
                <option value="muyassar">التفسير الميسر</option>
                <option value="ibn-kathir-ar">تفسير ابن كثير</option>
            </select>
            {text.startsWith('جارٍ') ? <WahyLoader label={text} /> : <p className="whitespace-pre-line leading-loose">{text}</p>}
            <Link className="soft" href={`/quran?surah=${s}&ayah=${a}`}>افتح الآية في المصحف</Link>
        </article>
    );
}

export default function TafsirPage() {
    return (
        <Suspense fallback={<WahyLoader />}>
            <Tafsir />
        </Suspense>
    );
}
