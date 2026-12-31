'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { KEYS, readStorage, writeStorage } from '@/lib/storage';
import type { AdhkarCategory } from '@/types';
import { getTodayTimings } from '@/features/prayer/schedule';
import { markDone, periodOf } from '@/features/reminders/dayState';
import { dayKey } from '@/features/khatmah/store';
import {
    RotateCcw,
    Check,
    Info,
    X,
    ChevronLeft,
    ChevronRight,
    Layers,
    LayoutGrid,
} from 'lucide-react';

const MANUAL = 'wahy:adhkar:manual:v1';
const COUNT_DAY = 'wahy:adhkar:day:v1';

export function AdhkarClient({
    data,
}: {
    data: Record<string, AdhkarCategory>;
}) {
    const params = useSearchParams();
    const requested = params.get('category');
    const [category, setCategory] = useState(
        requested && data[requested] ? requested : 'morning'
    );

    // رابط التذكير أولًا، ثم اختيارك اليدوي في نفس الفترة، ثم الوقت
    useEffect(() => {
        let live = true;
        if (requested && data[requested]) {
            setCategory(requested);
            return;
        }
        getTodayTimings(new Date())
            .catch(() => null)
            .then((t) => {
                if (!live) return;
                const period = periodOf(new Date(), t);
                periodRef.current = period;
                const manual = readStorage<{ day: string; period: string; category: string } | null>(MANUAL, null);
                setCategory(
                    manual && manual.day === dayKey() && manual.period === period && data[manual.category]
                        ? manual.category
                        : period
                );
            });
        return () => {
            live = false;
        };
    }, [requested, data]);

    function choose(k: string) {
        setCategory(k);
        writeStorage(MANUAL, { day: dayKey(), period: periodRef.current, category: k });
    }

    const [counts, setCounts] = useState<Record<string, number>>({});
    const [openMetaId, setOpenMetaId] = useState<string | null>(null);
    const [deckMode, setDeckMode] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);

    const periodRef = useRef('morning');
    const advanceTimerRef = useRef<number | null>(null);

    useEffect(() => {
        const saved = readStorage<Record<string, number>>(KEYS.tasbih, {});
        // عدادات الصباح والمساء تبدأ من جديد كل يوم
        if (readStorage<string>(COUNT_DAY, '') !== dayKey()) {
            for (const k of ['morning', 'evening']) for (const item of data[k]?.items ?? []) delete saved[item.id];
            writeStorage(KEYS.tasbih, saved);
            writeStorage(COUNT_DAY, dayKey());
        }
        setCounts(saved);
    }, [data]);

    useEffect(() => {
        return () => {
            if (advanceTimerRef.current !== null) {
                window.clearTimeout(advanceTimerRef.current);
            }
        };
    }, []);

    const keys = Object.keys(data);
    const active = data[category] ?? data[keys[0]];
    const items = active?.items ?? [];

    useEffect(() => {
        setActiveIndex(0);
        setOpenMetaId(null);
    }, [category]);

    const safeIndex = Math.min(activeIndex, Math.max(0, items.length - 1));

    function persistCounts(next: Record<string, number>) {
        setCounts(next);
        writeStorage(KEYS.tasbih, next);
        if (
            (category === 'morning' || category === 'evening') &&
            items.every((i) => (next[i.id] ?? 0) >= i.count)
        ) markDone(category);
    }

    function changeCount(
        id: string,
        n: number,
        max: number,
        options?: { autoAdvance?: boolean; currentIdx?: number }
    ) {
        const clamped = Math.max(0, Math.min(max, n));
        const next = { ...counts, [id]: clamped };
        persistCounts(next);

        if (options?.autoAdvance && clamped >= max && deckMode) {
            const idx = options.currentIdx ?? safeIndex;
            if (idx < items.length - 1) {
                if (advanceTimerRef.current !== null) {
                    window.clearTimeout(advanceTimerRef.current);
                }
                advanceTimerRef.current = window.setTimeout(() => {
                    setOpenMetaId(null);
                    setActiveIndex(idx + 1);
                }, 220);
            }
        }
    }

    function resetCategory() {
        const next = { ...counts };
        for (const item of items) {
            next[item.id] = 0;
        }
        persistCounts(next);
        setOpenMetaId(null);
        setActiveIndex(0);
    }

    function renderCard(item: AdhkarCategory['items'][number], idx: number) {
        const n = counts[item.id] ?? 0;
        const done = n >= item.count;
        const pct = Math.min(100, (n / Math.max(1, item.count)) * 100);
        const isMetaOpen = openMetaId === item.id;

        const handleCardTap = () => {
            if (done) return;
            setOpenMetaId(null);
            changeCount(item.id, n + 1, item.count, {
                autoAdvance: true,
                currentIdx: idx,
            });
        };

        return (
            <article
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={handleCardTap}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleCardTap();
                    }
                }}
                aria-label={`${item.title} — اضغط على الكارت للعدّ (${n} من ${item.count})`}
                className="wahy-card relative select-none cursor-pointer space-y-4 active:scale-[0.99]"
            >
                {/* رأس الكارت: العنوان + أيقونة الفضل والمصدر + إعادة ضبط */}
                <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-xl font-bold">{item.title}</h2>
                        {done && (
                            <span
                                className="rounded-full px-3 py-1 text-xs inline-flex items-center gap-1"
                                style={{
                                    background: 'var(--tint)',
                                    color: 'var(--emerald)',
                                }}
                            >
                                <Check size={14} /> اكتمل
                            </span>
                        )}
                    </div>

                    <div
                        className="flex items-center gap-1.5 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            className="icon-btn rounded-full p-2"
                            aria-label="الفضل والمصدر"
                            aria-expanded={isMetaOpen}
                            title="الفضل والمصدر"
                            onClick={() =>
                                setOpenMetaId((prev) =>
                                    prev === item.id ? null : item.id
                                )
                            }
                        >
                            <Info size={16} className="text-[var(--gold-text)]" />
                        </button>

                        <button
                            type="button"
                            className="icon-btn rounded-full p-2"
                            aria-label="إعادة العداد"
                            title="إعادة العداد"
                            onClick={() => changeCount(item.id, 0, item.count)}
                        >
                            <RotateCcw size={16} />
                        </button>
                    </div>
                </div>

                {/* Popover الفضل والمصدر عند الضغط على الأيقونة */}
                {isMetaOpen && (
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="rounded-2xl p-4 text-sm leading-loose border"
                        style={{
                            background: 'var(--tint)',
                            borderColor: 'var(--border)',
                        }}
                    >
                        <div className="flex items-center justify-between font-bold text-[var(--gold-text)] mb-1">
                            <span>الفضل والمصدر</span>
                            <button
                                type="button"
                                aria-label="إغلاق الفضل والمصدر"
                                onClick={() => setOpenMetaId(null)}
                            >
                                <X size={16} />
                            </button>
                        </div>
                        {item.virtue && (
                            <p>
                                <b>الفضل:</b> {item.virtue}
                            </p>
                        )}
                        {item.source && (
                            <p className="muted mt-1.5">
                                <b>المصدر:</b> {item.source}
                            </p>
                        )}
                    </div>
                )}

                {/* نص الذكر */}
                <p
                    className="font-quran whitespace-pre-line"
                    style={{ fontSize: 25 }}
                >
                    {item.text}
                </p>

                {/* شريط التقدم والعداد */}
                <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-xs muted">
                        <span>
                            {done
                                ? 'تم إتمام هذا الذكر'
                                : 'اضغط في أي مكان داخل الكارت للعدّ'}
                        </span>
                        <span className="tabular font-semibold">
                            {n} / {item.count}
                        </span>
                    </div>
                    <div className="progress">
                        <span style={{ width: `${pct}%` }} />
                    </div>
                </div>
            </article>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="gold font-semibold">وردك اليومي</p>
                    <h1 className="text-3xl font-bold mt-2">الأذكار والأدعية</h1>
                    <p className="muted">تقدّمك محفوظ على هذا الجهاز</p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        className={deckMode ? 'btn' : 'soft'}
                        onClick={() => setDeckMode(true)}
                    >
                        <Layers size={16} />
                        <span>كارت تفاعلي</span>
                    </button>
                    <button
                        type="button"
                        className={!deckMode ? 'btn' : 'soft'}
                        onClick={() => setDeckMode(false)}
                    >
                        <LayoutGrid size={16} />
                        <span>عرض الكل</span>
                    </button>
                </div>
            </div>

            <nav className="flex gap-2 flex-wrap" aria-label="أقسام الأذكار">
                {keys.map((k) => (
                    <button
                        key={k}
                        type="button"
                        className={category === k ? 'btn' : 'soft'}
                        onClick={() => choose(k)}
                    >
                        {data[k].title}
                    </button>
                ))}
            </nav>

            {items.length === 0 ? (
                <div className="wahy-card text-center muted">
                    لا توجد أذكار في هذا القسم حالياً.
                </div>
            ) : deckMode ? (
                <div className="max-w-3xl mx-auto space-y-4">
                    <div className="flex items-center justify-between text-xs muted">
                        <span>
                            ذكر {safeIndex + 1} من {items.length}
                        </span>
                        <button
                            type="button"
                            className="soft py-1.5 px-3 text-xs"
                            onClick={resetCategory}
                        >
                            إعادة ضبط القسم
                        </button>
                    </div>

                    {renderCard(items[safeIndex], safeIndex)}

                    <div className="flex items-center justify-between gap-3">
                        <button
                            type="button"
                            className="btn-ghost"
                            disabled={safeIndex === 0}
                            onClick={() => {
                                setOpenMetaId(null);
                                setActiveIndex((i) => Math.max(0, i - 1));
                            }}
                        >
                            <ChevronRight size={18} />
                            <span>السابق</span>
                        </button>

                        <button
                            type="button"
                            className="btn-ghost"
                            disabled={safeIndex >= items.length - 1}
                            onClick={() => {
                                setOpenMetaId(null);
                                setActiveIndex((i) =>
                                    Math.min(items.length - 1, i + 1)
                                );
                            }}
                        >
                            <span>التالي</span>
                            <ChevronLeft size={18} />
                        </button>
                    </div>
                </div>
            ) : (
                <div className="grid xl:grid-cols-2 gap-4">
                    {items.map((item, idx) => renderCard(item, idx))}
                </div>
            )}
        </div>
    );
}
