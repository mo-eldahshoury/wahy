import { Suspense } from 'react';
import { getSurahs } from '@/features/quran/services/quranApi';
import { MushafClient } from '@/features/quran/MushafClient';
import type { Surah } from '@/types';

export default async function Quran() {
    const surahs: Surah[] = await getSurahs().catch(() => []);
    return (
        <Suspense fallback={<div className="wahy-card">جارٍ التحميل...</div>}>
            <MushafClient surahs={surahs} />
        </Suspense>
    );
}
