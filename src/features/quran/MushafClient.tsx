"use client";
import { WahyLoader } from "@/components/WahyLoader";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getMushafPage,
  getTafsirCached,
  getAyahPage,
  type MushafPage,
  type PageAyah,
} from "./services/quranApi";
import {
  KEYS,
  getSettings,
  getLastRead,
  readStorage,
  writeStorage,
  saveLastRead,
} from "@/lib/storage";
import { useAudio } from "@/store/useAudioStore";
import { RECITERS, surahSource } from "@/data/reciters";
import { KhatmahPanel } from "@/features/khatmah/KhatmahPanel";
import { loadQulPage, loadTimings, type QulPageData } from "./qul/loader";
import { QulPage } from "./qul/QulPage";
import { AyahSearch } from "./AyahSearch";
import type { Surah } from "@/types";

const SIZES = { md: 24, lg: 28, xl: 34 };
const ar = (n: number) => n.toLocaleString("ar-EG");

export function MushafClient({ surahs }: { surahs: Surah[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const requested = Math.trunc(Number(params.get("page")));
  const page = requested ? Math.min(604, Math.max(1, requested)) : 0; // 0: لم تُحدد بعد
  const targetSurah = Number(params.get("surah"));
  const targetAyah = Number(params.get("ayah"));
  const [data, setData] = useState<MushafPage | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<PageAyah | null>(null);
  const [tafsir, setTafsir] = useState("");
  const [fontSize, setFontSize] = useState(28);
  const { playAyah, setTrack, track, reciter, setReciterId, syncAyah } =
    useAudio();
  const playingAyah = track?.ayah ?? syncAyah;
  const activeKey =
    track?.surah && playingAyah ? `${track.surah}-${playingAyah}` : "";
  // undefined: قيد التحميل، null: لا توجد بيانات QUL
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
    setMarks(readStorage<string[]>(KEYS.bookmarks, []));
  }, [params]);

  // بدون ?page: من السورة المطلوبة، أو آخر صفحة محفوظة، أو 1
  useEffect(() => {
    if (page) return;
    const keep = new URLSearchParams(params.toString());
    const open = (p: number) => {
      keep.set("page", String(p));
      router.replace(`/quran?${keep}`);
    };
    if (targetSurah) {
      getAyahPage(targetSurah, targetAyah || 1)
        .then(open)
        .catch(() => setError(true));
    } else open(getLastRead()?.page ?? 1);
  }, [page, params, router, targetAyah, targetSurah]);

  const isTarget = (a: PageAyah) =>
    a.numberInSurah === targetAyah &&
    (!targetSurah || a.surah.number === targetSurah);

  useEffect(() => {
    const sync = () => setFontSize(SIZES[getSettings().fontSize]);
    sync();
    window.addEventListener("wahy-settings", sync);
    return () => window.removeEventListener("wahy-settings", sync);
  }, []);

  useEffect(() => {
    if (!page) return;
    let live = true;
    setData(null);
    setError(false);
    getMushafPage(page)
      .then((d) => {
        if (!live) return;
        setData(d);
        const a = d.ayahs.find(isTarget) ?? d.ayahs[0];
        saveLastRead({
          page,
          surahId: a.surah.number,
          surahName: a.surah.name,
          ayahNumber: a.numberInSurah,
          ayahText: a.text,
          totalAyahs: a.surah.numberOfAyahs,
          progress: 0,
        });
      })
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, [page, targetSurah, targetAyah, attempt]);

  useEffect(() => {
    if (!page) return;
    let live = true;
    setQul(undefined);
    loadQulPage(page).then((d) => live && setQul(d));
    return () => {
      live = false;
    };
  }, [page, attempt]);

  const selectFromQul = (s: number, a: number, text: string) =>
    setSelected(
      data?.ayahs.find(
        (x) => x.surah.number === s && x.numberInSurah === a,
      ) ?? {
        number: 0,
        numberInSurah: a,
        text,
        juz: 0,
        page,
        surah: {
          number: s,
          name: surahs[s - 1]?.name ?? `سورة ${s}`,
          numberOfAyahs: surahs[s - 1]?.numberOfAyahs ?? a,
        },
      },
    );

  // تتبع التلاوة: اقلب الصفحة ومرر إلى الآية عند تغير الآية فقط،
  // حتى لا يُعاد المستخدم قسرًا إذا تصفح صفحة أخرى أثناء الآية نفسها
  useEffect(() => {
    if (!activeKey) {
      followed.current = scrolled.current = "";
      return;
    }
    if (!data || qul === undefined) return;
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
    getAyahPage(s, a)
      .then((p) => {
        if (followed.current === activeKey)
          router.replace(`/quran?page=${p}`, { scroll: false });
      })
      .catch(() => {
        // دون اتصال: يستمر الصوت وتبقى الصفحة الحالية
      });
  }, [activeKey, data, qul, router]);

  useEffect(() => {
    if (!selected) return;
    let live = true;
    setTafsir("جارٍ تحميل التفسير...");
    getTafsirCached(selected.surah.number, selected.numberInSurah)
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
  const current = (
    data?.ayahs.find((a) => a.surah.number === targetSurah) ?? data?.ayahs[0]
  )?.surah;

  const go = (p: number) =>
    router.push(`/quran?page=${Math.min(604, Math.max(1, p))}`);

  const bookmark = (a: PageAyah) => {
    const key = `${a.surah.number}:${a.numberInSurah}`;
    const list = readStorage<string[]>(KEYS.bookmarks, []);
    const next = list.includes(key)
      ? list.filter((k) => k !== key)
      : [...list, key];
    writeStorage(KEYS.bookmarks, next);
    setMarks(next);
  };

  return (
    <div className="space-y-4">
      <div className="mushaf-toolbar">
        <div className="toolbar-group">
          <select
            className="soft"
            aria-label="انتقل إلى سورة"
            value={current?.number ?? ""}
            onChange={(e) => router.push(`/quran?surah=${e.target.value}`)}
          >
            {surahs.length === 0 && <option value="">السور</option>}
            {surahs.map((s) => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.name}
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
            onClick={() => setPanel(panel === "search" ? "" : "search")}
          >
            بحث
          </button>
          <button
            className="soft"
            onClick={() => setPanel(panel === "bookmarks" ? "" : "bookmarks")}
          >
            العلامات
          </button>
          <button
            className="soft"
            onClick={() => setPanel(panel === "khatmah" ? "" : "khatmah")}
          >
            الختمة
          </button>
        </div>
        <div className="toolbar-group">
          <select
            className="soft"
            aria-label="القارئ"
            value={reciter.id}
            onChange={(e) => setReciterId(e.target.value)}
          >
            {RECITERS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.nameAr}
              </option>
            ))}
          </select>
          <button
            className="soft"
            disabled={!data}
            onClick={async () => {
              const s = current!;
              // ملف واحد متصل للسورة كاملة
              const timing = await loadTimings(reciter.id, s.number);
              setTrack({
                src: timing?.audio ?? surahSource(reciter, s.number),
                timings: timing?.ayahs,
                title: `${s.name} · السورة كاملة`,
                surah: s.number,
                reciter,
                playing: true,
              });
            }}
          >
            استمع للسورة
          </button>
        </div>
      </div>

      {panel === "khatmah" && <KhatmahPanel page={page || 1} />}
      {panel === "search" && <AyahSearch initial={params.get("q") ?? ""} />}
      {panel === "bookmarks" && (
        <section className="wahy-card flex flex-wrap gap-2">
          {marks.length === 0 && <p className="muted">لا توجد علامات بعد.</p>}
          {marks.map((k) => {
            const [s, a] = k.split(":");
            return (
              <Link
                key={k}
                className="soft"
                href={`/quran?surah=${s}&ayah=${a}`}
              >
                {surahs[Number(s) - 1]?.name ?? `سورة ${s}`}، {a}
              </Link>
            );
          })}
        </section>
      )}

      <article className={qul ? "mushaf-page" : "madinah-frame mushaf-page"}>
        {qul === undefined ? (
          <WahyLoader label="جارٍ تحميل الصفحة..." />
        ) : qul ? (
          <QulPage
            key={page}
            data={qul}
            surahs={surahs}
            activeKey={activeKey}
            selectedKey={
              selected
                ? `${selected.surah.number}-${selected.numberInSurah}`
                : ""
            }
            onSelect={selectFromQul}
          />
        ) : error ? (
          <div className="space-y-3 text-center" role="alert">
            <p>
              هذه الصفحة غير محفوظة على الجهاز. اتصل بالإنترنت ثم أعد المحاولة.
            </p>
            <button className="btn" onClick={() => setAttempt((n) => n + 1)}>
              إعادة المحاولة
            </button>
          </div>
        ) : !data ? (
          <WahyLoader label="جارٍ تحميل الصفحة..." />
        ) : (
          <>
            <div className="muted mb-3 flex justify-between text-xs">
              <span>الجزء {ar(data.ayahs[0].juz)}</span>
              <span>صفحة {ar(page)}</span>
            </div>
            <div className="madinah-text mushaf-text" style={{ fontSize }}>
              {data.ayahs.map((a) => (
                <span key={`${a.surah.number}:${a.numberInSurah}`}>
                  {a.numberInSurah === 1 && (
                    <span className="madinah-surah-banner block text-2xl">
                      {a.surah.name}
                    </span>
                  )}
                  <span
                    id={`ayah-${a.surah.number}-${a.numberInSurah}`}
                    className="verse"
                    data-playing={
                      activeKey === `${a.surah.number}-${a.numberInSurah}`
                    }
                    role="button"
                    tabIndex={0}
                    data-selected={
                      selected ? selected.number === a.number : isTarget(a)
                    }
                    onClick={() => setSelected(a)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(a);
                      }
                    }}
                  >
                    {a.text}
                  </span>{" "}
                  <span className="madinah-ayah-marker">
                    ﴿{ar(a.numberInSurah)}﴾
                  </span>{" "}
                </span>
              ))}
            </div>
          </>
        )}
      </article>

      <nav className="mushaf-pager" aria-label="التنقل بين الصفحات">
        <button
          className="btn"
          disabled={page <= 1}
          onClick={() => go(page - 1)}
        >
          السابقة
        </button>
        <button
          className="btn"
          disabled={page >= 604}
          onClick={() => go(page + 1)}
        >
          التالية
        </button>
      </nav>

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
                {selected.surah.name}، الآية {ar(selected.numberInSurah)}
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
                    surah: selected.surah.number,
                    ayah: selected.numberInSurah,
                    surahNameAr: selected.surah.name,
                  })
                }
              >
                استمع لهذه الآية
              </button>
              <button className="soft" onClick={() => bookmark(selected)}>
                {marks.includes(
                  `${selected.surah.number}:${selected.numberInSurah}`,
                )
                  ? "إزالة العلامة"
                  : "حفظ علامة"}
              </button>
              <Link
                className="soft"
                href={`/tafsir?surah=${selected.surah.number}&ayah=${selected.numberInSurah}`}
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
