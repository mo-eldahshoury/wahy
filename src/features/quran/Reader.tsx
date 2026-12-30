'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import type { Ayah, ReadingMode, QuranFontSize } from '@/types';
import {
    KEYS,
    readStorage,
    writeStorage,
    getSettings,
    updateSettings,
    saveLastRead,
} from '@/lib/storage';
import { useAudio } from '@/store/useAudioStore';
import { RECITERS } from './services/quranApi';
import { BookOpen, Rows3, Bookmark, Play, MessageSquare } from 'lucide-react';

type Source = 'muyassar' | 'ibn-kathir-ar';

const labels: Record<Source, string> = {
    muyassar: 'التفسير الميسر',
    'ibn-kathir-ar': 'تفسير ابن كثير',
};

const sizes: Record<QuranFontSize, number> = {
    md: 24,
    lg: 31,
    xl: 39,
};

export function Reader({
    surah,
}: {
    surah: { number: number; name: string; ayahs: Ayah[] };
}) {
    const [mode, setMode] = useState<ReadingMode>('ayah');
    const [size, setSize] = useState<QuranFontSize>('lg');
    const [selected, setSelected] = useState<number | null>(null);
    const [source, setSource] = useState<Source>('muyassar');
    const [tafsir, setTafsir] = useState('');
    const [loading, setLoading] = useState(false);
    const [reciter, setReciter] = useState<string>(RECITERS[0].id);
    const [bookmarks, setBookmarks] = useState<string[]>([]);
    const [help, setHelp] = useState(false);

    const requestId = useRef(0);
    const { setTrack } = useAudio();

    useEffect(() => {
        const s = getSettings();
        setMode(s.readingMode);
        setSize(s.fontSize);
        setBookmarks(readStorage<string[]>(KEYS.bookmarks, []));

        const onSettings = () => {
            const next = getSettings();
            setSize(next.fontSize);
            setMode(next.readingMode);
        };

        window.addEventListener('wahy-settings', onSettings);
        return () => window.removeEventListener('wahy-settings', onSettings);
    }, []);

    /**
     * حفظ آخر قراءة كاملة (surahName + ayahText + progress)
     * عشان Dashboard يعرضها بدل الكهف الثابتة.
     * يستخدم helper المركزي من lib/storage.ts
     */
    const handleSaveLastRead = useCallback(
        (ayahNumber: number) => {
            const ayah = surah.ayahs[ayahNumber - 1];
            if (!ayah) return;

            const total = surah.ayahs.length;

            saveLastRead({
                surahId: surah.number,
                surahName: surah.name,
                ayahNumber,
                ayahText: ayah.text,
                progress: Math.round((ayahNumber / total) * 100),
                totalAyahs: total,
            });
        },
        [surah]
    );

    function chooseMode(m: ReadingMode) {
        setMode(m);
        updateSettings({ readingMode: m });
    }

    function chooseSize(v: QuranFontSize) {
        setSize(v);
        updateSettings({ fontSize: v });
    }

    function toggleBookmark(n: number) {
        const key = `${surah.number}:${n}`;
        const next = bookmarks.includes(key)
            ? bookmarks.filter((x) => x !== key)
            : [...bookmarks, key];
        setBookmarks(next);
        writeStorage(KEYS.bookmarks, next);
    }

    function play(n?: number) {
        const r = RECITERS.find((x) => x.id === reciter) ?? RECITERS[0];
        setTrack({
            src: n
                ? `https://cdn.islamic.network/quran/audio/128/${r.id}/${surah.ayahs[n - 1].number}.mp3`
                : `https://cdn.islamic.network/quran/audio-surah/128/${r.id}/${surah.number}.mp3`,
            title: `${surah.name}${n ? ' · الآية ' + n : ''}`,
            reciter: { ...r },
            playing: true,
        });

        // لو شغّل آية محددة، احفظها كآخر قراءة
        if (n) handleSaveLastRead(n);
    }

    /**
     * إيقاف المشغّل وإخفاؤه (يُستخدم لما تغلق التفسير أو تنتقل لسورة تانية)
     */
    function stopAudio() {
        setTrack(null);
    }

    async function open(n: number, s: Source = source) {
        if (n < 1 || n > surah.ayahs.length) return;
        const id = ++requestId.current;
        setSelected(n);
        setLoading(true);
        setTafsir('');

        // حفظ آخر قراءة كاملة
        handleSaveLastRead(n);

        try {
            const q = new URLSearchParams({
                surah: String(surah.number),
                ayah: String(n),
                source: s,
            });
            const r = await fetch(`/api/tafsir?${q}`);
            if (!r.ok) throw new Error();
            const j = await r.json();
            if (id === requestId.current) {
                setTafsir(typeof j.text === 'string' ? j.text : 'لا يوجد تفسير');
            }
        } catch {
            if (id === requestId.current) {
                setTafsir('تعذر تحميل التفسير.');
            }
        } finally {
            if (id === requestId.current) {
                setLoading(false);
            }
        }
    }

    function close() {
        requestId.current++;
        setSelected(null);
        setHelp(false);
    }

    function keys(e: React.KeyboardEvent) {
        const t = e.target as HTMLElement;
        if (e.key === 'Escape') {
            close();
            return;
        }
        if (t.closest('input,select,textarea') || e.ctrlKey || e.altKey || e.metaKey) {
            return;
        }
        if (e.key === '?' || e.key === '/') {
            setHelp((v) => !v);
            return;
        }
        if (selected === null) return;
        if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'j') {
            e.preventDefault();
            void open(selected + 1);
        }
        if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'k') {
            e.preventDefault();
            void open(selected - 1);
        }
        if (e.key === 'Home') void open(1);
        if (e.key === 'End') void open(surah.ayahs.length);
        if (e.key === '1' || e.key === '2') {
            const s: Source = e.key === '1' ? 'muyassar' : 'ibn-kathir-ar';
            setSource(s);
            void open(selected, s);
        }
    }

    const fontSize = sizes[size];
    const juz = surah.ayahs[0]?.juz ?? '—';
    const page = surah.ayahs[0]?.page ?? '—';

    return (
        <div className="space-y-6">
            <div className="wahy-card flex flex-wrap gap-4 justify-between items-center">
                <div>
                    <p className="gold text-sm">رواية حفص عن عاصم</p>
                    <h1 className="text-3xl font-bold">{surah.name}</h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="reading-segment">
                        <button
                            className={mode === 'ayah' ? 'active' : ''}
                            onClick={() => chooseMode('ayah')}
                        >
                            <Rows3 size={16} className="inline" /> آية بآية
                        </button>
                        <button
                            className={mode === 'mushaf' ? 'active' : ''}
                            onClick={() => chooseMode('mushaf')}
                        >
                            <BookOpen size={16} className="inline" /> مصحف المدينة
                        </button>
                    </div>

                    <select
                        className="soft"
                        aria-label="حجم الخط"
                        value={size}
                        onChange={(e) => chooseSize(e.target.value as QuranFontSize)}
                    >
                        <option value="md">A</option>
                        <option value="lg">A+</option>
                        <option value="xl">A++</option>
                    </select>

                    <select
                        className="soft"
                        aria-label="القارئ"
                        value={reciter}
                        onChange={(e) => setReciter(e.target.value)}
                    >
                        {RECITERS.map((r) => (
                            <option key={r.id} value={r.id}>
                                {r.name}
                            </option>
                        ))}
                    </select>

                    <button className="btn" onClick={() => play()}>
                        استمع للسورة
                    </button>

                    {/* زر إيقاف المشغّل */}
                    <button
                        className="soft"
                        onClick={stopAudio}
                        aria-label="إيقاف المشغل"
                        title="إيقاف المشغل"
                    >
                        ⏹ إيقاف
                    </button>
                </div>
            </div>

            {mode === 'ayah' ? (
                <div className="space-y-4">
                    {surah.ayahs.map((a) => {
                        const isBookmarked = bookmarks.includes(
                            `${surah.number}:${a.numberInSurah}`
                        );
                        const isSelected = selected === a.numberInSurah;

                        return (
                            <article
                                key={a.number}
                                className={`wahy-card ayah-card ${isSelected ? 'ring-1 ring-[#830000]/60 bg-[var(--tint)]/45' : ''
                                    }`}
                                id={`ayah-${a.numberInSurah}`}
                            >
                                <span className="ayah-number">
                                    {a.numberInSurah.toLocaleString('ar-EG')}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <p className="font-quran mb-5" style={{ fontSize }}>
                                        {a.text}
                                    </p>
                                    <div className="flex gap-2 flex-wrap">
                                        <button
                                            className="soft"
                                            onClick={() => play(a.numberInSurah)}
                                            aria-label="تشغيل الآية"
                                        >
                                            <Play size={17} />
                                        </button>
                                        <button
                                            className="soft"
                                            onClick={() => toggleBookmark(a.numberInSurah)}
                                            aria-label="حفظ الآية"
                                        >
                                            <Bookmark
                                                size={17}
                                                fill={isBookmarked ? 'var(--gold)' : 'none'}
                                            />
                                        </button>
                                        <button
                                            className="soft flex items-center gap-2"
                                            onClick={() => void open(a.numberInSurah)}
                                        >
                                            <MessageSquare size={17} /> التفسير
                                        </button>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : (
                <article className="madinah-frame mushaf-page">
                    <div className="flex items-center justify-between text-xs muted mb-3 px-1">
                        <span>الجزء {juz}</span>
                        <span className="gold font-semibold">{surah.name}</span>
                        <span>صفحة {page}</span>
                    </div>

                    <header className="madinah-surah-banner">
                        <p className="ornament text-sm">۞ ۞ ۞</p>
                        <h2 className="text-3xl font-quran mt-1">{surah.name}</h2>
                        {surah.number !== 9 && (
                            <p className="font-quran text-2xl mt-2">
                                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                            </p>
                        )}
                    </header>

                    <div
                        className="madinah-text mt-6"
                        style={{ fontSize, lineHeight: size === 'xl' ? 2.2 : 2.45 }}
                    >
                        {surah.ayahs.map((a) => {
                            const isSelected = selected === a.numberInSurah;
                            return (
                                <span
                                    key={a.number}
                                    id={`ayah-${a.numberInSurah}`}
                                    className={`verse rounded-md px-1 transition-colors ${isSelected
                                        ? 'bg-[var(--tint)] ring-1 ring-[#830000]/50'
                                        : ''
                                        }`}
                                >
                                    <button
                                        type="button"
                                        onClick={() => void open(a.numberInSurah)}
                                        title="افتح التفسير"
                                        className="inline text-inherit"
                                    >
                                        {a.text}{' '}
                                        <span className="madinah-ayah-marker">
                                            ﴿{a.numberInSurah.toLocaleString('ar-EG')}﴾
                                        </span>{' '}
                                    </button>
                                </span>
                            );
                        })}
                    </div>
                </article>
            )}

            {selected !== null && (
                <div
                    className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 p-3"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) close();
                    }}
                >
                    <section
                        role="dialog"
                        aria-modal="true"
                        aria-label="تفسير الآية"
                        onKeyDown={keys}
                        className="wahy-card w-full max-w-2xl max-h-[85vh] overflow-y-auto space-y-4"
                    >
                        <div className="flex justify-between gap-2">
                            <h2 className="text-xl font-bold">
                                {labels[source]} · الآية {selected}
                            </h2>
                            <button className="soft" onClick={close}>
                                إغلاق
                            </button>
                        </div>

                        <p className="font-quran" style={{ fontSize: 24 }}>
                            {surah.ayahs[selected - 1]?.text}
                        </p>

                        <div className="flex flex-wrap gap-2">
                            <button
                                className="soft"
                                disabled={selected <= 1}
                                onClick={() => void open(selected - 1)}
                            >
                                → السابقة
                            </button>
                            <select
                                className="soft"
                                aria-label="رقم الآية"
                                value={selected}
                                onChange={(e) => void open(Number(e.target.value))}
                            >
                                {surah.ayahs.map((a) => (
                                    <option key={a.numberInSurah} value={a.numberInSurah}>
                                        آية {a.numberInSurah}
                                    </option>
                                ))}
                            </select>
                            <button
                                className="soft"
                                disabled={selected >= surah.ayahs.length}
                                onClick={() => void open(selected + 1)}
                            >
                                التالية ←
                            </button>
                        </div>

                        <label className="block">
                            مصدر التفسير
                            <select
                                className="soft block w-full mt-2"
                                value={source}
                                onChange={(e) => {
                                    const s = e.target.value as Source;
                                    setSource(s);
                                    void open(selected, s);
                                }}
                            >
                                <option value="muyassar">التفسير الميسر</option>
                                <option value="ibn-kathir-ar">تفسير ابن كثير (العربية)</option>
                            </select>
                        </label>

                        <p className="leading-loose whitespace-pre-line" aria-live="polite">
                            {loading ? 'جارٍ تحميل التفسير...' : tafsir}
                        </p>

                        <button className="soft" onClick={() => setHelp((v) => !v)}>
                            ⌨ الاختصارات
                        </button>

                        {help && (
                            <p className="muted text-sm">
                                ← / J التالية · → / K السابقة · Home البداية · End النهاية · 1
                                الميسر · 2 ابن كثير · Esc إغلاق
                            </p>
                        )}
                    </section>
                </div>
            )}
        </div>
    );
}