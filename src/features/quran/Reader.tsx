'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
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
import { RECITERS, findReciterById } from '@/data/reciters';
import { SurahNavBar, type SurahMeta } from '@/components/quran/SurahNavBar';
import {
    BookOpen,
    Rows3,
    Bookmark,
    Play,
    MessageSquare,
    ListMusic,
} from 'lucide-react';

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

const AUTO_ADVANCE_KEY = 'wahy-surah-auto-advance';

const ALL_SURAHS: SurahMeta[] = [
    { number: 1, nameAr: 'الفاتحة' },
    { number: 2, nameAr: 'البقرة' },
    { number: 3, nameAr: 'آل عمران' },
    { number: 4, nameAr: 'النساء' },
    { number: 5, nameAr: 'المائدة' },
    { number: 6, nameAr: 'الأنعام' },
    { number: 7, nameAr: 'الأعراف' },
    { number: 8, nameAr: 'الأنفال' },
    { number: 9, nameAr: 'التوبة' },
    { number: 10, nameAr: 'يونس' },
    { number: 11, nameAr: 'هود' },
    { number: 12, nameAr: 'يوسف' },
    { number: 13, nameAr: 'الرعد' },
    { number: 14, nameAr: 'إبراهيم' },
    { number: 15, nameAr: 'الحجر' },
    { number: 16, nameAr: 'النحل' },
    { number: 17, nameAr: 'الإسراء' },
    { number: 18, nameAr: 'الكهف' },
    { number: 19, nameAr: 'مريم' },
    { number: 20, nameAr: 'طه' },
    { number: 21, nameAr: 'الأنبياء' },
    { number: 22, nameAr: 'الحج' },
    { number: 23, nameAr: 'المؤمنون' },
    { number: 24, nameAr: 'النور' },
    { number: 25, nameAr: 'الفرقان' },
    { number: 26, nameAr: 'الشعراء' },
    { number: 27, nameAr: 'النمل' },
    { number: 28, nameAr: 'القصص' },
    { number: 29, nameAr: 'العنكبوت' },
    { number: 30, nameAr: 'الروم' },
    { number: 31, nameAr: 'لقمان' },
    { number: 32, nameAr: 'السجدة' },
    { number: 33, nameAr: 'الأحزاب' },
    { number: 34, nameAr: 'سبأ' },
    { number: 35, nameAr: 'فاطر' },
    { number: 36, nameAr: 'يس' },
    { number: 37, nameAr: 'الصافات' },
    { number: 38, nameAr: 'ص' },
    { number: 39, nameAr: 'الزمر' },
    { number: 40, nameAr: 'غافر' },
    { number: 41, nameAr: 'فصلت' },
    { number: 42, nameAr: 'الشورى' },
    { number: 43, nameAr: 'الزخرف' },
    { number: 44, nameAr: 'الدخان' },
    { number: 45, nameAr: 'الجاثية' },
    { number: 46, nameAr: 'الأحقاف' },
    { number: 47, nameAr: 'محمد' },
    { number: 48, nameAr: 'الفتح' },
    { number: 49, nameAr: 'الحجرات' },
    { number: 50, nameAr: 'ق' },
    { number: 51, nameAr: 'الذاريات' },
    { number: 52, nameAr: 'الطور' },
    { number: 53, nameAr: 'النجم' },
    { number: 54, nameAr: 'القمر' },
    { number: 55, nameAr: 'الرحمن' },
    { number: 56, nameAr: 'الواقعة' },
    { number: 57, nameAr: 'الحديد' },
    { number: 58, nameAr: 'المجادلة' },
    { number: 59, nameAr: 'الحشر' },
    { number: 60, nameAr: 'الممتحنة' },
    { number: 61, nameAr: 'الصف' },
    { number: 62, nameAr: 'الجمعة' },
    { number: 63, nameAr: 'المنافقون' },
    { number: 64, nameAr: 'التغابن' },
    { number: 65, nameAr: 'الطلاق' },
    { number: 66, nameAr: 'التحريم' },
    { number: 67, nameAr: 'الملك' },
    { number: 68, nameAr: 'القلم' },
    { number: 69, nameAr: 'الحاقة' },
    { number: 70, nameAr: 'المعارج' },
    { number: 71, nameAr: 'نوح' },
    { number: 72, nameAr: 'الجن' },
    { number: 73, nameAr: 'المزمل' },
    { number: 74, nameAr: 'المدثر' },
    { number: 75, nameAr: 'القيامة' },
    { number: 76, nameAr: 'الإنسان' },
    { number: 77, nameAr: 'المرسلات' },
    { number: 78, nameAr: 'النبأ' },
    { number: 79, nameAr: 'النازعات' },
    { number: 80, nameAr: 'عبس' },
    { number: 81, nameAr: 'التكوير' },
    { number: 82, nameAr: 'الانفطار' },
    { number: 83, nameAr: 'المطففين' },
    { number: 84, nameAr: 'الانشقاق' },
    { number: 85, nameAr: 'البروج' },
    { number: 86, nameAr: 'الطارق' },
    { number: 87, nameAr: 'الأعلى' },
    { number: 88, nameAr: 'الغاشية' },
    { number: 89, nameAr: 'الفجر' },
    { number: 90, nameAr: 'البلد' },
    { number: 91, nameAr: 'الشمس' },
    { number: 92, nameAr: 'الليل' },
    { number: 93, nameAr: 'الضحى' },
    { number: 94, nameAr: 'الشرح' },
    { number: 95, nameAr: 'التين' },
    { number: 96, nameAr: 'العلق' },
    { number: 97, nameAr: 'القدر' },
    { number: 98, nameAr: 'البينة' },
    { number: 99, nameAr: 'الزلزلة' },
    { number: 100, nameAr: 'العاديات' },
    { number: 101, nameAr: 'القارعة' },
    { number: 102, nameAr: 'التكاثر' },
    { number: 103, nameAr: 'العصر' },
    { number: 104, nameAr: 'الهمزة' },
    { number: 105, nameAr: 'الفيل' },
    { number: 106, nameAr: 'قريش' },
    { number: 107, nameAr: 'الماعون' },
    { number: 108, nameAr: 'الكوثر' },
    { number: 109, nameAr: 'الكافرون' },
    { number: 110, nameAr: 'النصر' },
    { number: 111, nameAr: 'المسد' },
    { number: 112, nameAr: 'الإخلاص' },
    { number: 113, nameAr: 'الفلق' },
    { number: 114, nameAr: 'الناس' },
];

export function Reader({
    surah,
    surahs = ALL_SURAHS,
}: {
    surah: { number: number; name: string; ayahs: Ayah[] };
    surahs?: SurahMeta[];
}) {
    const router = useRouter();
    const [mode, setMode] = useState<ReadingMode>('ayah');
    const [size, setSize] = useState<QuranFontSize>('lg');
    const [selected, setSelected] = useState<number | null>(null);
    const [source, setSource] = useState<Source>('muyassar');
    const [tafsir, setTafsir] = useState('');
    const [loading, setLoading] = useState(false);
    const [bookmarks, setBookmarks] = useState<string[]>([]);
    const [help, setHelp] = useState(false);
    const [autoAdvance, setAutoAdvance] = useState(false);

    const requestId = useRef(0);
    const dialogRef = useRef<HTMLElement>(null);
    const { reciter, setReciterId, setTrack, playAyah } = useAudio();

    useEffect(() => {
        const s = getSettings();
        setMode(s.readingMode);
        setSize(s.fontSize);
        setBookmarks(readStorage<string[]>(KEYS.bookmarks, []));

        try {
            setAutoAdvance(localStorage.getItem(AUTO_ADVANCE_KEY) === '1');
        } catch {
            // تجاهل أخطاء التخزين
        }

        const onSettings = () => {
            const next = getSettings();
            setSize(next.fontSize);
            setMode(next.readingMode);
        };

        window.addEventListener('wahy-settings', onSettings);
        return () => window.removeEventListener('wahy-settings', onSettings);
    }, []);

    const handleToggleAutoAdvance = useCallback(() => {
        setAutoAdvance((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(AUTO_ADVANCE_KEY, next ? '1' : '0');
            } catch {
                // تجاهل أخطاء التخزين
            }
            return next;
        });
    }, []);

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
        const chosen = findReciterById(reciter.id);

        if (n) {
            const ayahObj = surah.ayahs[n - 1];
            playAyah({
                surah: surah.number,
                ayah: n,
                surahNameAr: surah.name,
                reciterId: chosen.id,
                playing: true,
                ayahGlobalNumber: ayahObj?.number,
            });
            handleSaveLastRead(n);
            return;
        }

        // تشغيل السورة كاملة مباشرة بدون fallback آية واحدة
        setTrack({
            src: `https://cdn.islamic.network/quran/audio-surah/128/${chosen.apiEdition}/${surah.number}.mp3`,
            title: `${surah.name} · السورة كاملة`,
            reciter: chosen,
            playing: true,
        });
    }

    function stopAudio() {
        setTrack(null);
    }

    async function open(n: number, s: Source = source) {
        if (n < 1 || n > surah.ayahs.length) return;
        const id = ++requestId.current;
        setSelected(n);
        setLoading(true);
        setTafsir('');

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

    useEffect(() => {
        if (selected !== null) dialogRef.current?.focus();
    }, [selected]);

    const fontSize = sizes[size];
    const juz = surah.ayahs[0]?.juz ?? '—';
    const page = surah.ayahs[0]?.page ?? '—';

    return (
        <div className="space-y-6">
            <div className="wahy-card flex flex-wrap gap-4 justify-between items-center">
                <div className="flex flex-wrap items-center gap-3">
                    <div>
                        <p className="gold text-sm">رواية حفص عن عاصم</p>
                        <h1 className="text-3xl font-bold">{surah.name}</h1>
                    </div>

                    <div className="soft rounded-xl px-3 py-1.5 flex items-center gap-2">
                        <ListMusic className="w-4 h-4 text-[var(--gold-text)] shrink-0" />
                        <select
                            aria-label="اختر سورة"
                            value={surah.number}
                            onChange={(e) => router.push(`/quran/${Number(e.target.value)}`)}
                            className="bg-transparent text-sm font-semibold focus:outline-none cursor-pointer"
                        >
                            {surahs.map((s) => (
                                <option key={s.number} value={s.number}>
                                    {s.number}. {s.nameAr}
                                </option>
                            ))}
                        </select>
                    </div>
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
                        value={reciter.id}
                        onChange={(e) => setReciterId(e.target.value)}
                    >
                        {RECITERS.map((r) => (
                            <option key={r.id} value={r.id}>
                                {r.nameAr}
                            </option>
                        ))}
                    </select>

                    <button className="btn" onClick={() => play()}>
                        استمع للسورة
                    </button>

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
                                className={`wahy-card ayah-card ${isSelected ? 'ring-1 ring-[#830000]/60 bg-[var(--tint)]/45' : ''}`}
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
                                    className="verse"
                                    data-selected={isSelected}
                                    role="button"
                                    tabIndex={0}
                                    title="افتح التفسير"
                                    onClick={() => void open(a.numberInSurah)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            void open(a.numberInSurah);
                                        }
                                    }}
                                >
                                    {a.text}{' '}
                                    <span className="madinah-ayah-marker">
                                        ﴿{a.numberInSurah.toLocaleString('ar-EG')}﴾
                                    </span>{' '}
                                </span>
                            );
                        })}
                    </div>
                </article>
            )}

            <SurahNavBar
                currentNumber={surah.number}
                surahs={surahs}
                autoAdvance={autoAdvance}
                onToggleAutoAdvance={handleToggleAutoAdvance}
                onSelectSurah={(n) => router.push(`/quran/${n}`)}
                showSelector={false}
            />

            {selected !== null && (
                <div
                    className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 p-3"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) close();
                    }}
                >
                    <section
                        ref={dialogRef}
                        tabIndex={-1}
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
