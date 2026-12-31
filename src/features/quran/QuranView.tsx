"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Surah } from "@/types";
import { getLastRead } from "@/lib/storage";
import { MushafClient } from "./MushafClient";
import { SurahIndex } from "./SurahIndex";
import { AyahSearch } from "./AyahSearch";

export function QuranView({ surahs }: { surahs: Surah[] }) {
  const params = useSearchParams();
  if (params.has("page")) return <MushafClient surahs={surahs} />;
  return (
    <div className="space-y-6">
      <Link
        href="/quran?page=1"
        className="btn-gold inline-block"
        onClick={(e) => {
          const saved = getLastRead()?.page;
          if (saved) {
            e.preventDefault();
            window.location.assign(`/quran?page=${saved}`);
          }
        }}
      >
        افتح المصحف (604 صفحة)
      </Link>
      <AyahSearch initial={params.get("q") ?? ""} />
      {surahs.length > 0 ? (
        <SurahIndex surahs={surahs} />
      ) : (
        <p className="muted">تعذر تحميل فهرس السور.</p>
      )}
    </div>
  );
}
