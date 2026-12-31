"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MushafPageView } from "@/components/quran/MushafPageView";
import { KEYS, readStorage, writeStorage } from "@/lib/storage";

type AyahItem = {
  numberInSurah: number;
  text: string;
  surahName?: string;
  isSurahStart?: boolean;
  showBasmalah?: boolean;
};

type MushafPageData = {
  page: number;
  juz: number;
  hizb: number;
  surahTitle: string;
  surahHref: string;
  ayahs: AyahItem[];
};

type Props = {
  initialPage?: number;
  initialSurah?: number;
};

const TOTAL_PAGES = 604;
const PAGE_STORAGE_KEY =
  (KEYS as Record<string, string>).mushafPage ?? "wahy_mushaf_page";

function clampPage(value: number) {
  if (!Number.isInteger(value) || value < 1) return 1;
  if (value > TOTAL_PAGES) return TOTAL_PAGES;
  return value;
}

export function MushafClient({ initialPage, initialSurah }: Props) {
  const [page, setPage] = useState<number>(() => {
    if (initialPage) return clampPage(initialPage);
    if (typeof window === "undefined") return 1;
    const saved = Number(readStorage<number | string>(PAGE_STORAGE_KEY, 1));
    return clampPage(saved);
  });

  const [pageData, setPageData] = useState<MushafPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    writeStorage(PAGE_STORAGE_KEY, page);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("page", String(page));
      window.history.replaceState({}, "", url.toString());
    }
  }, [page]);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function loadPage() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://api.alquran.cloud/v1/page/${page}/quran-uthmani`,
          { signal: controller.signal },
        );
        if (!res.ok) throw new Error("network");
        const json = await res.json();
        const rawAyahs: Array<{
          numberInSurah: number;
          text: string;
          juz: number;
          hizbQuarter: number;
          surah: { number: number; name: string };
        }> = json?.data?.ayahs ?? [];

        if (!active) return;

        const first = rawAyahs[0];
        const surahNumber = initialSurah ?? first?.surah?.number ?? 1;
        const surahName = first?.surah?.name ?? "المصحف الشريف";
        const juz = first?.juz ?? 1;
        const hizb = Math.max(1, Math.ceil((first?.hizbQuarter ?? 1) / 4));

        const formatted: AyahItem[] = rawAyahs.map((a) => {
          const isSurahStart = a.numberInSurah === 1;
          const showBasmalah =
            isSurahStart && a.surah.number !== 1 && a.surah.number !== 9;
          const cleanText = showBasmalah
            ? a.text
                .replace(/^بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ\s*/u, "")
                .trim()
            : a.text;

          return {
            numberInSurah: a.numberInSurah,
            text: cleanText,
            surahName: a.surah.name,
            isSurahStart,
            showBasmalah,
          };
        });

        setPageData({
          page,
          juz,
          hizb,
          surahTitle: surahName,
          surahHref: `/quran/${surahNumber}`,
          ayahs: formatted,
        });
      } catch (err) {
        if (!active || (err as { name?: string })?.name === "AbortError")
          return;
        setError("تعذر تحميل الصفحة. تأكد من الاتصال بالإنترنت.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPage();
    return () => {
      active = false;
      controller.abort();
    };
  }, [page, initialSurah]);

  const goPrev = () => setPage((p) => clampPage(p - 1));
  const goNext = () => setPage((p) => clampPage(p + 1));

  const swipeHandlers = useMemo(
    () => ({
      onTouchStart: (e: React.TouchEvent) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      },
      onTouchEnd: (e: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
        const deltaX = endX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(deltaX) < 60) return;
        // في RTL: السحب لليمين يفتح الصفحة التالية، ولليسار يرجع للسابقة
        if (deltaX > 0) goNext();
        else goPrev();
      },
    }),
    [],
  );

  if (loading && !pageData) {
    return <div className="wahy-card">جارٍ تحميل صفحة المصحف...</div>;
  }

  if (error || !pageData) {
    return (
      <div className="wahy-card space-y-3">
        <p>{error ?? "تعذر عرض الصفحة."}</p>
        <button
          type="button"
          onClick={() => setPage((p) => p)}
          className="icon-btn"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return (
    <div {...swipeHandlers} className="w-full min-w-0">
      <MushafPageView
        page={pageData.page}
        juz={pageData.juz}
        hizb={pageData.hizb}
        surahTitle={pageData.surahTitle}
        surahHref={pageData.surahHref}
        ayahs={pageData.ayahs}
        onPrev={goPrev}
        onNext={goNext}
      />
    </div>
  );
}
