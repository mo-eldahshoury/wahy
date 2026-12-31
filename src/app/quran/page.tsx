import { WahyLoader } from '@/components/WahyLoader';
import { Suspense } from 'react';
import { getSurahs } from '@/features/quran/services/quranApi';
import { MushafClient } from '@/features/quran/MushafClient';
import type { Surah } from '@/types';

export default async function Quran() {
    const surahs: Surah[] = await getSurahs().catch(() => []);
    return (
        <Suspense fallback={<WahyLoader />}>
            <MushafClient surahs={surahs} />
        </Suspense>
    );
}
