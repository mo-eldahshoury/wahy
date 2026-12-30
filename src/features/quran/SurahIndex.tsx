"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { Surah } from "@/types";
import { KEYS, readStorage } from "@/lib/storage";
import { normalizeArabic } from "@/lib/utils";

export function SurahIndex({ surahs }: { surahs: Surah[] }) {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [filter, setFilter] = useState("all");
  const [bookmarks, setBookmarks] = useState<string[]>([]);

  useEffect(() => {
    setBookmarks(readStorage(KEYS.bookmarks, []));
  }, []);

  const query = params.get("q") ?? "";
  useEffect(() => {
    setQ(query);
  }, [query]);

  const list = surahs.filter(
    (s) =>
      (normalizeArabic(s.name).includes(normalizeArabic(q)) ||
        s.englishName.toLowerCase().includes(q.toLowerCase()) ||
        String(s.number).includes(q)) &&
      (filter === "all" || s.revelationType === filter) &&
      (!params.has("bookmarks") ||
        bookmarks.some((b) => b.startsWith(`${s.number}:`))),
  );

  return (
    <div className="w-full min-w-0 space-y-6 overflow-x-clip">
      <div className="min-w-0">
        <p className="gold font-semibold">تلاوة وتدبر</p>
        <h1 className="mt-2 text-3xl font-bold">المصحف الشريف</h1>
        <p className="muted">اختر السورة للقراءة والاستماع والتفسير</p>
      </div>

      <div className="wahy-card flex w-full min-w-0 flex-col gap-3 overflow-hidden sm:flex-row sm:items-center">
        <input
          className="soft box-border w-full min-w-0 max-w-full flex-1"
          aria-label="البحث عن سورة"
          placeholder="اسم السورة أو رقمها"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="soft box-border w-full min-w-0 shrink-0 sm:w-auto"
          aria-label="نوع السورة"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">جميع السور</option>
          <option value="Meccan">مكية</option>
          <option value="Medinan">مدنية</option>
        </select>
      </div>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => (
          <Link
            key={s.number}
            href={`/quran/${s.number}`}
            className="wahy-card flex min-w-0 items-center gap-4"
          >
            <span className="ayah-number shrink-0">{s.number}</span>
            <div className="min-w-0">
              <b className="text-xl">{s.name}</b>
              <p className="muted text-sm">
                {s.numberOfAyahs} آية ·{" "}
                {s.revelationType === "Meccan" ? "مكية" : "مدنية"}
              </p>
            </div>
            <span className="gold mr-auto shrink-0">←</span>
          </Link>
        ))}
      </div>

      {!list.length && <p className="muted">لا توجد نتائج مطابقة.</p>}
    </div>
  );
}
