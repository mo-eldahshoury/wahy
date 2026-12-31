import { WahyLoader } from '@/components/WahyLoader';
import { Suspense } from 'react';
import { MushafClient } from '@/features/quran/MushafClient';

export default function Quran() {
    return (
        <Suspense fallback={<WahyLoader />}>
            <MushafClient />
        </Suspense>
    );
}
