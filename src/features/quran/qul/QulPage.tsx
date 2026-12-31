'use client';
import { useEffect, useMemo, useRef } from 'react';
import type { QulPageData } from './loader';
import { segments } from './text';
import { SURAH_NAMES } from './meta';
import { SurahHeaderFrame } from './SurahHeaderFrame';

type Props = {
    data: QulPageData;
    activeKey: string;
    selectedKey: string;
    scale: number;
    onSelect: (surah: number, ayah: number) => void;
};

export function QulPage({ data, activeKey, selectedKey, scale, onSelect }: Props) {
    const root = useRef<HTMLDivElement>(null);

    const box = useRef<HTMLDivElement>(null);

    // حجم الخط وتباعد الأسطر من عرض الصفحة وارتفاعها معًا، دون تمرير
    useEffect(() => {
        const el = root.current;
        const area = box.current;
        if (!el || !area) return;
        const fit = () => {
            const { clientWidth: width, clientHeight: height } = area;
            const lines = data.lines.length;
            const rows: HTMLElement[] = Array.from(el.querySelectorAll<HTMLElement>('.qul-words'));
            const sum = (row: HTMLElement) => Array.from(row.children).reduce((t, w) => t + (w as HTMLElement).offsetWidth, 0);
            const widest = (size: number) => Math.max(0, ...rows.map((r) => sum(r) + (r.children.length - 1) * size * 0.2));
            el.style.width = '';
            el.classList.remove('qul-zoomed');
            area.classList.remove('qul-scroll');
            rows.forEach((r) => r.classList.remove('qul-loose'));

            // 1) الحجم الافتراضي: صفحة كاملة دون تمرير
            let size = Math.min(width * 0.055, height / (lines * 1.75));
            const apply = () => {
                el.style.fontSize = `${size}px`;
                el.style.setProperty('--qul-lh', String(Math.min(2.3, Math.max(1.75, height / (lines * size)))));
            };
            apply();
            const natural = widest(size);
            if (natural > width) size *= width / natural;
            apply();
            for (let i = 0; i < 4 && el.scrollHeight > height; i++) {
                size *= (height / el.scrollHeight) * 0.995;
                el.style.fontSize = `${size}px`;
            }

            // 2) اختيار المستخدم: لا تصغير بعده، بل تمرير داخلي
            size *= scale;
            el.style.fontSize = `${size}px`;
            if (scale > 1) {
                area.classList.add('qul-scroll');
                el.style.setProperty('--qul-lh', '1.9');
                if (widest(size) > width) return void el.classList.add('qul-zoomed'); // تلتف الأسطر
            }

            // 3) عمود بعرض أطول سطر حتى لا تتباعد الكلمات على الشاشات العريضة
            el.style.width = `${Math.min(width, widest(size) * 1.02)}px`;
            rows.forEach((r) => {
                const gaps = r.children.length - 1;
                if (gaps > 0 && (r.clientWidth - sum(r)) / gaps > size * 0.65) r.classList.add('qul-loose');
            });
        };
        fit();
        void document.fonts.load('32px UthmanicHafs').then(fit, () => undefined);
        const observer = new ResizeObserver(fit);
        observer.observe(area);
        return () => observer.disconnect();
    }, [data, scale]);

    const parsed = useMemo(() => data.lines.map((l) => l.words?.map((w) => segments(w[2])) ?? []), [data]);
    const seen = new Set<string>();

    return (
        <div ref={box} className="qul-box">
        <div ref={root} className="qul-page" dir="rtl">
            {data.lines.map((line, li) => {
                if (line.type === 'surah_name') {
                    return <SurahHeaderFrame key={line.n} surahName={SURAH_NAMES[(line.surah ?? 1) - 1]} />;
                }
                const isBasmalah = line.type === 'basmallah';
                return (
                    <div
                        key={line.n}
                        data-line={line.n}
                        className={isBasmalah ? 'qul-line qul-basmala' : `qul-line qul-words${line.center ? ' qul-center' : ''}`}
                    >
                        {line.words?.map(([s, a], wi) => {
                            const content = parsed[li][wi].map((seg, i) => (
                                <span key={i} className={seg.rule ? `tj-${seg.rule}` : undefined}>{seg.text}</span>
                            ));
                            // البسملة عنصر مستقل لا ينتمي لأي آية
                            if (isBasmalah) return <span key={wi}>{content} </span>;
                            const key = `${s}-${a}`;
                            const first = !seen.has(key);
                            seen.add(key);
                            return (
                                <span
                                    key={wi}
                                    id={first ? `ayah-${key}` : undefined}
                                    className="qul-word"
                                    data-selected={selectedKey === key}
                                    data-playing={activeKey === key}
                                    role={first ? 'button' : undefined}
                                    tabIndex={first ? 0 : undefined}
                                    onClick={() => onSelect(s, a)}
                                    onKeyDown={(e) => {
                                        if (first && (e.key === 'Enter' || e.key === ' ')) {
                                            e.preventDefault();
                                            onSelect(s, a);
                                        }
                                    }}
                                >
                                    {content}
                                </span>
                            );
                        })}
                    </div>
                );
            })}
        </div>
        </div>
    );
}
