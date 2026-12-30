'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
    BookOpen,
    ArrowLeft,
    Sparkles,
    Clock,
    Compass,
    Bookmark,
    Settings,
    ScrollText,
    CheckCircle2,
} from 'lucide-react';
import {
    KEYS,
    getLastRead,
    getSettings,
    readStorage,
    type LastRead,
} from '@/lib/storage';

interface QuickLink {
    href: string;
    title: string;
    subtitle: string;
    icon: typeof BookOpen;
    accent?: boolean;
}

const QUICK_LINKS: QuickLink[] = [
    {
        href: '/quran',
        title: 'المصحف الشريف',
        subtitle: 'وضع مصحف المدينة وآية بآية',
        icon: BookOpen,
        accent: true,
    },
    {
        href: '/adhkar',
        title: 'الأذكار والورد',
        subtitle: 'الصباح، المساء، والتسابيح',
        icon: Sparkles,
    },
    {
        href: '/prayer-times',
        title: 'مواقيت الصلاة',
        subtitle: 'المواقيت اليومية والتنبيهات',
        icon: Clock,
    },
    {
        href: '/qibla',
        title: 'القبلة',
        subtitle: 'تحديد الاتجاه بدقة',
        icon: Compass,
    },
];

const DAILY_WIRD = [
    {
        label: 'ورد الصباح والمساء',
        text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.',
        source: 'متفق عليه',
    },
    {
        label: 'استغفار وتوبة',
        text: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ، الْحَيَّ الْقَيُّومَ، وَأَتُوبُ إِلَيْهِ.',
        source: 'رواه أبو داود والترمذي',
    },
    {
        label: 'دعاء جامع',
        text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.',
        source: 'سورة البقرة (201)',
    },
];

function WahyEmblem({ size = 44 }: { size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
        >
            <rect
                x="3"
                y="3"
                width="58"
                height="58"
                rx="16"
                fill="var(--tint)"
                stroke="#830000"
                strokeWidth="2"
            />
            <path
                d="M32 13L36.7 27.3L51 32L36.7 36.7L32 51L27.3 36.7L13 32L27.3 27.3L32 13Z"
                stroke="var(--gold)"
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <path
                d="M19 42C23.5 39.5 28 39.5 32 42.5C36 39.5 40.5 39.5 45 42"
                stroke="#830000"
                strokeWidth="2.4"
                strokeLinecap="round"
            />
            <circle cx="32" cy="32" r="3.2" fill="var(--gold)" />
        </svg>
    );
}

function formatSurahTitle(name?: string, id?: number) {
    if (!name) return `سورة #${id ?? ''}`;
    return name.startsWith('سورة') ? name : `سورة ${name}`;
}

export default function DashboardPage() {
    const [lastRead, setLastRead] = useState<LastRead | null>(null);
    const [bookmarksCount, setBookmarksCount] = useState(0);
    const [readingMode, setReadingMode] = useState<'ayah' | 'mushaf'>('mushaf');
    const [wirdIndex, setWirdIndex] = useState(0);

    useEffect(() => {
        const load = () => {
            setLastRead(getLastRead());
            const bm = readStorage<string[]>(KEYS.bookmarks, []);
            setBookmarksCount(Array.isArray(bm) ? bm.length : 0);
            const settings = getSettings();
            if (settings.readingMode === 'mushaf' || settings.readingMode === 'ayah') {
                setReadingMode(settings.readingMode);
            }
        };

        load();
        window.addEventListener('wahy-last-read', load);
        window.addEventListener('wahy-settings', load);
        window.addEventListener('storage', load);

        return () => {
            window.removeEventListener('wahy-last-read', load);
            window.removeEventListener('wahy-settings', load);
            window.removeEventListener('storage', load);
        };
    }, []);

    const computedProgress = useMemo(() => {
        if (!lastRead) return 0;
        if (lastRead.totalAyahs > 0) {
            const ratio = Math.round((lastRead.ayahNumber / lastRead.totalAyahs) * 100);
            return Math.max(0, Math.min(100, ratio));
        }
        return Math.max(0, Math.min(100, Math.round(lastRead.progress ?? 0)));
    }, [lastRead]);

    const activeWird = DAILY_WIRD[wirdIndex % DAILY_WIRD.length];

    return (
        <div className="page-wrap space-y-6">
            {/* Hero Banner */}
            <section className="wahy-card wahy-arch-banner relative overflow-hidden">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-4">
                        <WahyEmblem size={56} />
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="gold text-xs font-semibold tracking-wide">
                                    وحي · القرآن والأذكار
                                </span>
                                <span
                                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                                    style={{
                                        background: 'var(--tint)',
                                        border: '1px solid color-mix(in srgb, #830000 55%, var(--border))',
                                    }}
                                >
                                    {readingMode === 'mushaf' ? 'وضع مصحف المدينة' : 'وضع آية بآية'}
                                </span>
                            </div>
                            <h1 className="text-2xl font-bold md:text-3xl">
                                أهلاً بك في رحاب المصحف الشريف
                            </h1>
                            <p className="muted max-w-2xl text-sm leading-relaxed">
                                تجربة قراءة هادئة بهوية برغندية ومصحف متزن، مع حفظ تلقائي لموضع
                                الختمة، التفسير الميسر وابن كثير، والأذكار اليومية.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={lastRead ? `/quran/${lastRead.surahId}` : '/quran'}
                            className="btn inline-flex items-center gap-2"
                        >
                            <BookOpen size={18} />
                            {lastRead ? 'متابعة الورد' : 'افتح المصحف'}
                        </Link>
                        <Link
                            href="/adhkar"
                            className="soft inline-flex items-center gap-2 text-sm font-semibold"
                        >
                            <Sparkles size={17} className="gold" />
                            الأذكار
                        </Link>
                    </div>
                </div>

                {/* Summary Strip */}
                <div className="mt-6 grid grid-cols-2 gap-3 border-t pt-4 sm:grid-cols-3" style={{ borderColor: 'var(--border)' }}>
                    <div
                        className="rounded-2xl p-3.5"
                        style={{ background: 'var(--subtle)', border: '1px solid var(--border)' }}
                    >
                        <div className="muted text-xs">نسبة السورة الحالية</div>
                        <div className="mt-1 text-xl font-bold tabular">
                            {lastRead ? `${computedProgress}%` : '—'}
                        </div>
                    </div>

                    <Link
                        href="/bookmarks"
                        className="rounded-2xl p-3.5 transition-colors hover:border-[var(--gold)]"
                        style={{ background: 'var(--subtle)', border: '1px solid var(--border)' }}
                    >
                        <div className="muted flex items-center gap-1.5 text-xs">
                            <Bookmark size={13} className="gold" />
                            العلامات المرجعية
                        </div>
                        <div className="mt-1 text-xl font-bold tabular">{bookmarksCount}</div>
                    </Link>

                    <Link
                        href="/settings"
                        className="col-span-2 flex items-center justify-between rounded-2xl p-3.5 transition-colors hover:border-[var(--gold)] sm:col-span-1"
                        style={{ background: 'var(--subtle)', border: '1px solid var(--border)' }}
                    >
                        <div>
                            <div className="muted text-xs">إعدادات العرض</div>
                            <div className="mt-1 text-sm font-semibold">الخط والوضع الليلي</div>
                        </div>
                        <Settings size={18} className="gold" />
                    </Link>
                </div>
            </section>

            {/* Continue Reading + Daily Wird */}
            <div className="grid gap-6 lg:grid-cols-3">
                <section className="wahy-card lg:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="flex items-center gap-2 text-lg font-bold">
                            <ScrollText size={19} className="gold" />
                            متابعة القراءة
                        </h2>
                        <Link
                            href="/quran"
                            className="muted flex items-center gap-1 text-sm hover:text-[var(--gold)]"
                        >
                            كل السور
                            <ArrowLeft size={16} />
                        </Link>
                    </div>

                    {lastRead ? (
                        <>
                            <div
                                className="madinah-frame mb-4"
                                style={{ padding: '18px 20px', textAlign: 'right' }}
                            >
                                <div
                                    className="muted mb-2 flex items-center justify-between text-xs"
                                    style={{ fontFamily: 'var(--font-ui)' }}
                                >
                                    <span className="font-semibold text-[var(--text)]">
                                        {formatSurahTitle(lastRead.surahName, lastRead.surahId)} — الآية{' '}
                                        {lastRead.ayahNumber.toLocaleString('ar-EG')}
                                    </span>
                                    {lastRead.totalAyahs > 0 && (
                                        <span className="tabular">
                                            {lastRead.ayahNumber} / {lastRead.totalAyahs}
                                        </span>
                                    )}
                                </div>
                                {lastRead.ayahText && (
                                    <p className="font-quran quran-text text-xl leading-relaxed">
                                        {lastRead.ayahText}
                                    </p>
                                )}
                            </div>

                            <div className="progress mb-4">
                                <span style={{ width: `${computedProgress}%` }} />
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <span className="muted flex items-center gap-1.5 text-sm tabular">
                                    <CheckCircle2 size={15} className="gold" />
                                    اكتمل {computedProgress}% من السورة
                                </span>
                                <Link
                                    href={`/quran/${lastRead.surahId}`}
                                    className="btn inline-flex items-center gap-2"
                                >
                                    <BookOpen size={18} />
                                    تابع القراءة
                                </Link>
                            </div>
                        </>
                    ) : (
                        <div className="py-8 text-center">
                            <p className="muted mb-4">لم تبدأ القراءة بعد</p>
                            <Link href="/quran" className="btn inline-flex items-center gap-2">
                                <BookOpen size={18} />
                                ابدأ القراءة
                            </Link>
                        </div>
                    )}
                </section>

                <section className="wahy-card flex flex-col justify-between">
                    <div>
                        <div className="mb-3 flex items-center justify-between">
                            <span className="gold text-xs font-semibold">
                                {activeWird.label}
                            </span>
                            <button
                                type="button"
                                className="soft px-2.5 py-1 text-xs"
                                onClick={() => setWirdIndex((i) => i + 1)}
                            >
                                ذكر آخر
                            </button>
                        </div>

                        <p className="font-quran text-2xl leading-loose">
                            {activeWird.text}
                        </p>
                    </div>

                    <div
                        className="mt-5 flex items-center justify-between border-t pt-3 text-xs"
                        style={{ borderColor: 'var(--border)' }}
                    >
                        <span className="muted">{activeWird.source}</span>
                        <Link href="/adhkar" className="font-semibold text-[var(--gold)]">
                            فتح السبحة ←
                        </Link>
                    </div>
                </section>
            </div>

            {/* Quick Navigation Grid */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {QUICK_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className="wahy-card group flex items-center justify-between gap-4 p-5"
                            style={
                                item.accent
                                    ? {
                                        borderColor: 'color-mix(in srgb, #830000 70%, var(--gold))',
                                    }
                                    : undefined
                            }
                        >
                            <div className="space-y-1">
                                <div className="font-bold group-hover:text-[var(--gold)]">
                                    {item.title}
                                </div>
                                <div className="muted text-xs">{item.subtitle}</div>
                            </div>
                            <div className="ayah-number">
                                <Icon size={20} />
                            </div>
                        </Link>
                    );
                })}
            </section>
        </div>
    );
}
