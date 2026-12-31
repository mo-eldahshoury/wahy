"use client";

import Link from "next/link";

type AyahItem = {
  numberInSurah: number;
  text: string;
  surahName?: string;
  isSurahStart?: boolean;
  showBasmalah?: boolean;
};

type Props = {
  page: number;
  juz: number;
  hizb: number;
  surahTitle: string;
  surahHref: string;
  ayahs: AyahItem[];
  onPrev: () => void;
  onNext: () => void;
};

export function MushafPageView({
  page,
  juz,
  hizb,
  surahTitle,
  surahHref,
  ayahs,
  onPrev,
  onNext,
}: Props) {
  return (
    <section className="mx-auto flex min-h-[78dvh] max-w-2xl flex-col justify-between gap-4 px-3 py-3">
      {/* شريط علوي */}
      <header className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--subtle)]/90 px-3 py-2 text-sm backdrop-blur">
        <Link href={surahHref} className="font-semibold text-[var(--gold)]">
          {surahTitle}
        </Link>
        <span className="rounded-full border border-[var(--border)] px-3 py-0.5 text-xs">
          الجزء {juz}
        </span>
        <div className="flex items-center gap-2 text-[var(--muted)]">
          <span>بحث</span>
          <span>علامة</span>
        </div>
      </header>

      {/* صفحة المصحف */}
      <article className="mushaf-page relative flex-1 space-y-4 rounded-3xl px-4 py-6 sm:px-7">
        {ayahs.some((a) => a.isSurahStart) && (
          <div className="madinah-surah-banner mx-auto max-w-md font-bold text-[var(--gold)]">
            {surahTitle}
          </div>
        )}

        {ayahs.some((a) => a.showBasmalah) && (
          <p className="mushaf-text text-center text-xl leading-loose text-[var(--text)]">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </p>
        )}

        <div dir="rtl" className="mushaf-text text-2xl sm:text-[28px]">
          {ayahs.map((ayah, idx) => (
            <span
              key={`${ayah.surahName ?? "s"}-${ayah.numberInSurah}-${idx}`}
              className="verse inline"
            >
              <span>{ayah.text} </span>
              <span className="madinah-ayah-marker tabular inline-flex h-6 w-6 items-center justify-center rounded-full border border-[var(--gold)]/70 align-middle text-xs font-semibold">
                {ayah.numberInSurah}
              </span>
            </span>
          ))}
        </div>
      </article>

      {/* شريط سفلي */}
      <footer className="flex items-center justify-between rounded-2xl border border-[var(--border)] bg-[var(--subtle)]/90 px-3 py-2 text-xs backdrop-blur">
        <button type="button" onClick={onPrev} className="icon-btn">
          السابقة
        </button>
        <span className="tabular font-medium text-[var(--text)]">
          {page} · الحزب {hizb}
        </span>
        <button type="button" onClick={onNext} className="icon-btn">
          التالي
        </button>
      </footer>
    </section>
  );
}
