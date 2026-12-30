import { notFound } from 'next/navigation';
import { getSurah } from '@/features/quran/services/quranApi';
import { Reader } from '@/features/quran/Reader';

export default async function Page({
    params,
}: {
    params: Promise<{ surahId: string }>;
}) {
    const { surahId } = await params;
    const id = Number(surahId);

    if (!Number.isInteger(id) || id < 1 || id > 114) {
        notFound();
    }

    try {
        const surah = await getSurah(id);
        return <Reader surah={surah} />;
    } catch {
        return (
            <div className="wahy-card">
                تعذر تحميل السورة. إذا لم تفتحها سابقًا فستحتاج للاتصال بالإنترنت.
            </div>
        );
    }
}
