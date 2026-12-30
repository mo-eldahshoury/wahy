'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    BookOpen,
    Sparkles,
    Clock,
    Compass,
    Bookmark,
    Settings,
} from 'lucide-react';
import {
    KEYS,
    getLastRead,
    getSettings,
    readStorage,
    computeProgress,
    type LastRead,
} from '@/lib/storage';
import { normalizeArabic } from '@/lib/utils';

interface QuickLink {
    href: string;
    title: string;
    subtitle: string;
    icon: typeof BookOpen;
}

const QUICK_LINKS: QuickLink[] = [
    {
        href: '/quran',
        title: 'المصحف الشريف',
        subtitle: 'وضع مصحف المدينة وآية بآية',
        icon: BookOpen,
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

function formatSurahTitle(name?: string, id?: number) {
    if (!name) return `سورة #${id ?? ''}`;
    return normalizeArabic(name).startsWith('سورة') ? name : `سورة ${name}`;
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

    const computedProgress = lastRead
        ? computeProgress(lastRead.ayahNumber, lastRead.totalAyahs, lastRead.progress)
        : 0;
    const [count, setCount] = useState(0);
    const resumeHref = lastRead
        ? `/quran/${lastRead.surahId}#ayah-${lastRead.ayahNumber}`
        : '/quran';

    const activeWird = DAILY_WIRD[wirdIndex % DAILY_WIRD.length];

    return (
        <div className="page-wrap space-y-6">
            <section className="wahy-card wahy-arch-banner flex flex-col items-center gap-3 !py-9 text-center">
                <img src="/logo-wahy.png" alt="شعار وحي" width={104} height={104} className="wahy-medallion mb-1" />
                <h1 className="text-2xl font-bold md:text-3xl">أهلاً بك في رحاب المصحف الشريف</h1>
                <p className="muted text-sm">وردك اليومي، وحفظ تلقائي لموضع الختمة، والتفسير والأذكار</p>
                <div className="flex flex-wrap justify-center gap-3">
                    <Link href={resumeHref} className="btn-gold">{lastRead ? 'تابع القراءة' : 'افتح المصحف'}</Link>
                    <a href="#wird" className="btn-ghost">ورد اليوم</a>
                </div>
            </section>

            <section>
                <h2 className="mb-3 text-lg font-bold">متابعة القراءة</h2>
                <div className="wahy-card wahy-frame flex flex-col items-center gap-4 text-center">
                    {lastRead ? (
                        <>
                            <p className="gold text-sm font-semibold">
                                {formatSurahTitle(lastRead.surahName, lastRead.surahId)}، الآية {lastRead.ayahNumber.toLocaleString('ar-EG')}
                                {lastRead.totalAyahs > 0 && ` من ${lastRead.totalAyahs.toLocaleString('ar-EG')}`}
                            </p>
                            {lastRead.ayahText && <p className="font-quran line-clamp-3 text-2xl">{lastRead.ayahText}</p>}
                            <div className="flex w-full max-w-xl items-center gap-3">
                                <div className="progress flex-1" role="progressbar" aria-label="تقدم السورة" aria-valuenow={computedProgress} aria-valuemin={0} aria-valuemax={100}>
                                    <span style={{ width: `${computedProgress}%`, background: 'var(--gold)' }} />
                                </div>
                                <span className="gold tabular text-sm font-bold" dir="ltr">{computedProgress}%</span>
                            </div>
                        </>
                    ) : (
                        <p className="muted py-4">لم تبدأ القراءة بعد. اختر سورة وسيُحفظ موضعك هنا.</p>
                    )}
                    <Link href={resumeHref} className="btn-gold">{lastRead ? 'تابع القراءة' : 'ابدأ القراءة'}</Link>
                </div>
            </section>

            <section id="wird" className="wahy-card scroll-mt-24 space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold">ورد اللحظة</h2>
                    <button type="button" className="soft text-xs" onClick={() => { setWirdIndex((i) => i + 1); setCount(0); }}>ذكر آخر</button>
                </div>
                <p className="font-quran text-2xl">{activeWird.text}</p>
                <div className="flex items-center gap-4">
                    <div className="flex-1">
                        <div className="progress"><span style={{ width: `${count}%` }} /></div>
                        <p className="muted tabular mt-1 text-xs">{count.toLocaleString('ar-EG')} / ١٠٠ · {activeWird.source}</p>
                    </div>
                    <button type="button" className="btn !rounded-full" onClick={() => setCount((c) => Math.min(100, c + 1))}>سبّح</button>
                </div>
            </section>

            <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {QUICK_LINKS.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link key={item.href} href={item.href} className="wahy-card flex flex-col items-center gap-2 !p-4 text-center">
                            <Icon size={30} className="gold" />
                            <span className="font-bold">{item.title}</span>
                            <span className="muted text-xs">{item.subtitle}</span>
                        </Link>
                    );
                })}
            </section>

            <section className="grid grid-cols-3 gap-3">
                <div className="wahy-card !p-4">
                    <div className="muted text-xs">تقدم السورة</div>
                    <div className="tabular mt-1 text-right text-xl font-bold" dir="ltr">{lastRead ? `${computedProgress}%` : '—'}</div>
                </div>
                <Link href="/quran?bookmarks=1" className="wahy-card !p-4">
                    <div className="muted flex items-center gap-1 text-xs"><Bookmark size={13} />العلامات</div>
                    <div className="tabular mt-1 text-xl font-bold">{bookmarksCount}</div>
                </Link>
                <Link href="/settings" className="wahy-card !p-4">
                    <div className="muted flex items-center gap-1 text-xs"><Settings size={13} />العرض</div>
                    <div className="mt-1 text-sm font-bold">{readingMode === 'mushaf' ? 'مصحف المدينة' : 'آية بآية'}</div>
                </Link>
            </section>
        </div>
    );
}
