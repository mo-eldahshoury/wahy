"use client";
import { WahyLoader } from "@/components/WahyLoader";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getTafsirCached } from "./services/quranApi";
import {
  KEYS,
  getLastRead,
  readStorage,
  writeStorage,
  saveLastRead,
} from "@/lib/storage";
import { useAudio } from "@/store/useAudioStore";
import { useFitHeight, usePageTurn } from "./useReaderGestures";
import { toggleBookmark, watchBookmarks } from "@/lib/bookmarks";
import { PageBookmark } from "./PageBookmark";
import { KhatmahPanel } from "@/features/khatmah/KhatmahPanel";
import {
  loadQulManifest,
  loadQulPage,
  pageOf,
  type QulPageData,
} from "./qul/loader";
import { plain } from "./qul/text";
import { SURAH_NAMES, juzOf } from "./qul/meta";
import { MushafPageFrame } from "./qul/MushafPageFrame";
import { QulPage } from "./qul/QulPage";
import { AyahSearch } from "./AyahSearch";
type Selected = { surah: number; ayah: number; text: string };

const ar = (n: number) => n.toLocaleString("ar-EG");

export function MushafClient() {
  const router = useRouter();
  const params = useSearchParams();
  const requested = Math.trunc(Number(params.get("page")));
  const page = requested ? Math.min(604, Math.max(1, requested)) : 0; // 0: لم تُحدد بعد
  const targetSurah = Number(params.get("surah"));
  const targetAyah = Number(params.get("ayah"));
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [tafsir, setTafsir] = useState("");
  const { playAyah, track, syncAyah, setPageSurah } = useAudio();
  const playingAyah = track?.ayah ?? syncAyah;
  const activeKey =
    track?.surah && playingAyah ? `${track.surah}-${playingAyah}` : "";
  // undefined: قيد التحميل، null: تعذر التحميل
  const [qul, setQul] = useState<QulPageData | null | undefined>(undefined);
  const followed = useRef("");
  const scrolled = useRef("");
  const [panel, setPanel] = useState<"" | "search" | "bookmarks" | "khatmah">(
    "",
  );
  const [marks, setMarks] = useState<string[]>([]);

  useEffect(() => {
    if (params.has("q")) setPanel("search");
    else if (params.has("bookmarks")) setPanel("bookmarks");
    else setPanel("");
  }, [params]);

  useEffect(() => watchBookmarks(setMarks), []);

  // حجم الخط الاختياري: 1 = ملاءمة الصفحة
  const [scale, setScale] = useState(1);
  useEffect(() => setScale(readStorage<number>("wahy:mushaf-scale:v1", 1)), []);
  const zoom = (next: number) => {
    const value = Math.min(1.9, Math.max(0.85, Math.round(next * 100) / 100));
    setScale(value);
    writeStorage("wahy:mushaf-scale:v1", value);
  };

  // بدون ?page: من السورة المطلوبة، أو آخر صفحة محفوظة، أو 1
  useEffect(() => {
    if (page) return;
    const keep = new URLSearchParams(params.toString());
    const open = (p: number) => {
      keep.set("page", String(p));
      router.replace(`/quran?${keep}`);
    };
    if (targetSurah) {
      loadQulManifest().then((m) =>
        open(m ? pageOf(m, targetSurah, targetAyah || 1) : 1),
      );
    } else open(getLastRead()?.page ?? 1);
  }, [page, params, router, targetAyah, targetSurah]);

  useEffect(() => {
    if (!page) return;
    let live = true;
    setQul(undefined);
    Promise.all([loadQulPage(page), loadQulManifest()]).then(([d, m]) => {
      if (!live) return;
      setQul(d);
      if (!d || !m) return;
      const words = d.lines.flatMap((l) =>
        l.type === "ayah" ? (l.words ?? []) : [],
      );
      const [surah, ayah] =
        words.find(
          (w) => w[1] === targetAyah && (!targetSurah || w[0] === targetSurah),
        ) ?? words[0];
      saveLastRead({
        page,
        surahId: surah,
        surahName: `سورة ${SURAH_NAMES[surah - 1]}`,
        ayahNumber: ayah,
        ayahText: words
          .filter((w) => w[0] === surah && w[1] === ayah)
          .map((w) => plain(w[2]))
          .join(" "),
        totalAyahs: m.counts[surah - 1],
        progress: 0,
      });
    });
    return () => {
      live = false;
    };
  }, [page, targetSurah, targetAyah, attempt]);

  const pageWords =
    qul?.lines.flatMap((l) => (l.type === "ayah" ? (l.words ?? []) : [])) ?? [];
  const selectAyah = (s: number, a: number) =>
    setSelected({
      surah: s,
      ayah: a,
      text: pageWords
        .filter((w) => w[0] === s && w[1] === a)
        .map((w) => plain(w[2]))
        .join(" "),
    });

  // تتبع التلاوة: اقلب الصفحة ومرر إلى الآية عند تغير الآية فقط،
  // حتى لا يُعاد المستخدم قسرًا إذا تصفح صفحة أخرى أثناء الآية نفسها
  useEffect(() => {
    if (!activeKey) {
      followed.current = scrolled.current = "";
      return;
    }
    if (!qul) return;
    const el = document.getElementById(`ayah-${activeKey}`);
    if (el) {
      followed.current = activeKey;
      if (scrolled.current !== activeKey) {
        scrolled.current = activeKey;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    if (followed.current === activeKey) return;
    followed.current = activeKey;
    const [s, a] = activeKey.split("-").map(Number);
    loadQulManifest().then((m) => {
      if (m && followed.current === activeKey)
        router.replace(`/quran?page=${pageOf(m, s, a)}`, { scroll: false });
    });
  }, [activeKey, qul, router]);

  useEffect(() => {
    if (!selected) return;
    let live = true;
    setTafsir("جارٍ تحميل التفسير...");
    getTafsirCached(selected.surah, selected.ayah)
      .then((t) => live && setTafsir(t))
      .catch(() => live && setTafsir("تعذر تحميل التفسير. تحقق من الاتصال."));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => {
      live = false;
      window.removeEventListener("keydown", onKey);
    };
  }, [selected]);

  // سورة الرابط إن كانت في الصفحة، وإلا أول سورة فيها
  const current =
    pageWords.find((w) => w[0] === targetSurah)?.[0] ?? pageWords[0]?.[0];

  const go = (p: number) =>
    router.push(`/quran?page=${Math.min(604, Math.max(1, p))}`, { scroll: false });
  const viewRef = useFitHeight();
  const { turn, flip, handlers } = usePageTurn(page, go, !!selected);
  useEffect(() => {
    setPageSurah(current ?? 0);
    return () => setPageSurah(0);
  }, [current, setPageSurah]);

  const bookmark = (a: Selected) => toggleBookmark(`${a.surah}:${a.ayah}`);

  return (
    <div className="mushaf-view" ref={viewRef}>
      <div className="mushaf-toolbar">
        <div className="toolbar-group">
          <select
            className="soft"
            aria-label="انتقل إلى سورة"
            value={current ?? ""}
            onChange={(e) => router.push(`/quran?surah=${e.target.value}`)}
          >
            {SURAH_NAMES.map((name, i) => (
              <option key={name} value={i + 1}>
                {i + 1}. {name}
              </option>
            ))}
          </select>
          <label className="muted text-sm">
            صفحة{" "}
            <input
              key={page}
              className="soft"
              type="number"
              min={1}
              max={604}
              defaultValue={page}
              onKeyDown={(e) =>
                e.key === "Enter" && go(Number(e.currentTarget.value) || page)
              }
            />
          </label>
        </div>
        <div className="toolbar-group">
          <button
            className="soft"
            onClick={() => setPanel(panel === "bookmarks" ? "" : "bookmarks")}
          >
            العلامات{marks.length > 0 && ` (${marks.length})`}
          </button>
          <button
            className="soft"
            onClick={() => setPanel(panel === "khatmah" ? "" : "khatmah")}
          >
            الختمة
          </button>
        </div>
      </div>

      {panel && (
        <div className="mushaf-anchor">
        <div className="mushaf-panel">
          <button className="soft" onClick={() => setPanel("")}>إغلاق</button>
      {panel === "khatmah" && <KhatmahPanel page={page || 1} />}
      {panel === "search" && <AyahSearch initial={params.get("q") ?? ""} hideInput />}
      {panel === "bookmarks" && (
        <section className="wahy-card flex flex-wrap gap-2">
          {marks.length === 0 && <p className="muted">لا توجد علامات بعد.</p>}
          {marks.map((k) => {
            const [kind, n] = k.split(":");
            const isPage = kind === "p";
            return (
              <span key={k} className="flex items-center gap-1">
                <Link
                  className="soft"
                  href={isPage ? `/quran?page=${n}` : `/quran?surah=${kind}&ayah=${n}`}
                  onClick={() => setPanel("")}
                >
                  {isPage ? `صفحة ${n}` : `سورة ${SURAH_NAMES[Number(kind) - 1]}، ${n}`}
                </Link>
                <button className="soft" aria-label="حذف العلامة" onClick={() => toggleBookmark(k)}>×</button>
              </span>
            );
          })}
        </section>
      )}

        </div>
        </div>
      )}

      <div className={`mushaf-turn ${turn}`} {...handlers}>
      <MushafPageFrame>
        {qul === undefined ? (
          <WahyLoader label="جارٍ تحميل الصفحة..." />
        ) : qul ? (
          <>
            <div className="muted flex items-center justify-between gap-2 text-xs">
              <span>الجزء {pageWords[0] && ar(juzOf(pageWords[0][0], pageWords[0][1]))}</span>
              <span className="flex items-center gap-1">
                <button type="button" className="page-arrow" disabled={page >= 604} onClick={() => flip(1)} aria-label="الصفحة التالية">›</button>
                صفحة {ar(page)}
                <button type="button" className="page-arrow" disabled={page <= 1} onClick={() => flip(-1)} aria-label="الصفحة السابقة">‹</button>
              </span>
              <span className="flex items-center gap-1" role="group" aria-label="حجم الخط">
                <button type="button" className="page-arrow" disabled={scale <= 0.85} onClick={() => zoom(scale - 0.15)} aria-label="تصغير الخط">A−</button>
                {scale !== 1 && <button type="button" onClick={() => zoom(1)} aria-label="الحجم الافتراضي">↺</button>}
                <button type="button" className="page-arrow" disabled={scale >= 1.9} onClick={() => zoom(scale + 0.15)} aria-label="تكبير الخط">A+</button>
                <PageBookmark page={page} marked={marks.includes(`p:${page}`)} />
              </span>
            </div>
            <QulPage
              key={page}
              data={qul}
              activeKey={activeKey}
              selectedKey={
                selected
                  ? `${selected.surah}-${selected.ayah}`
                  : targetAyah
                    ? `${targetSurah || current}-${targetAyah}`
                    : ""
              }
              scale={scale}
              onSelect={selectAyah}
            />
          </>
        ) : (
          <div className="space-y-3 text-center" role="alert">
            <p>
              هذه الصفحة غير محفوظة على الجهاز. اتصل بالإنترنت ثم أعد المحاولة.
            </p>
            <button className="btn" onClick={() => setAttempt((n) => n + 1)}>
              إعادة المحاولة
            </button>
          </div>
        )}
      </MushafPageFrame>

      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 md:items-center"
          onClick={(e) => e.target === e.currentTarget && setSelected(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="تفسير الآية"
            className="wahy-card max-h-[80vh] w-full max-w-2xl space-y-4 overflow-y-auto"
          >
            <div className="flex justify-between gap-2">
              <h2 className="font-bold">
                سورة {SURAH_NAMES[selected.surah - 1]}، الآية {ar(selected.ayah)}
              </h2>
              <button
                autoFocus
                className="soft"
                onClick={() => setSelected(null)}
              >
                إغلاق
              </button>
            </div>
            <p className="mushaf-text text-2xl">{selected.text}</p>
            {tafsir.startsWith("جارٍ") ? (
              <WahyLoader label={tafsir} size={32} />
            ) : (
              <p
                className="whitespace-pre-line leading-loose"
                aria-live="polite"
              >
                {tafsir}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button
                className="btn"
                onClick={() =>
                  playAyah({
                    surah: selected.surah,
                    ayah: selected.ayah,
                    surahNameAr: `سورة ${SURAH_NAMES[selected.surah - 1]}`,
                  })
                }
              >
                استمع لهذه الآية
              </button>
              <button className="soft" onClick={() => bookmark(selected)}>
                {marks.includes(
                  `${selected.surah}:${selected.ayah}`,
                )
                  ? "إزالة العلامة"
                  : "حفظ علامة"}
              </button>
              <Link
                className="soft"
                href={`/tafsir?surah=${selected.surah}&ayah=${selected.ayah}`}
              >
                صفحة التفسير
              </Link>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
