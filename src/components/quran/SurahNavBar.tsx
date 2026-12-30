'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, ListMusic } from 'lucide-react';

export interface SurahMeta {
    number: number;
    nameAr: string;
}

interface SurahNavBarProps {
    currentNumber: number;
    surahs: SurahMeta[];
    autoAdvance: boolean;
    onToggleAutoAdvance: () => void;
    onSelectSurah?: (surahNumber: number) => void;
    showSelector?: boolean;
}

export function SurahNavBar({
    currentNumber,
    surahs,
    autoAdvance,
    onToggleAutoAdvance,
    onSelectSurah,
    showSelector = true,
}: SurahNavBarProps) {
    const router = useRouter();

    const prev = surahs.find((s) => s.number === currentNumber - 1) ?? null;
    const next = surahs.find((s) => s.number === currentNumber + 1) ?? null;

    const handleSelectChange = (surahNumber: number) => {
        if (onSelectSurah) {
            onSelectSurah(surahNumber);
        } else {
            router.push(`/quran/${surahNumber}`);
        }
    };

    return (
        <div className="mt-8 space-y-4">
            <div className="wahy-card flex flex-wrap items-center justify-between gap-3 py-4">
                {showSelector ? (
                    <div className="flex items-center gap-2">
                        <ListMusic className="w-4 h-4 text-[var(--gold-text)]" />
                        <select
                            value={currentNumber}
                            onChange={(e) => handleSelectChange(Number(e.target.value))}
                            aria-label="اختر سورة"
                            className="soft rounded-xl text-sm font-semibold"
                        >
                            {surahs.map((s) => (
                                <option key={s.number} value={s.number}>
                                    {s.number}. {s.nameAr}
                                </option>
                            ))}
                        </select>
                    </div>
                ) : (
                    <span className="text-xs muted font-medium">
                        تنقل سريع بين السور متاح في الأعلى
                    </span>
                )}

                <label className="inline-flex items-center gap-2 text-xs font-medium muted cursor-pointer">
                    <input
                        type="checkbox"
                        checked={autoAdvance}
                        onChange={onToggleAutoAdvance}
                        className="accent-[var(--brand)]"
                    />
                    <span>انتقال تلقائي للسورة التالية</span>
                </label>
            </div>

            <div className="flex items-center justify-between gap-3">
                {prev ? (
                    <Link href={`/quran/${prev.number}`} className="btn-ghost">
                        <ChevronRight className="w-4 h-4" />
                        <span>السابق: {prev.nameAr}</span>
                    </Link>
                ) : (
                    <span />
                )}

                {next ? (
                    <Link href={`/quran/${next.number}`} className="btn">
                        <span>التالي: {next.nameAr}</span>
                        <ChevronLeft className="w-4 h-4" />
                    </Link>
                ) : (
                    <span className="muted text-sm">ختمت المصحف الشريف</span>
                )}
            </div>
        </div>
    );
}
