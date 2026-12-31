'use client';
import { useEffect, useLayoutEffect, useRef, useState, type TouchEvent } from 'react';

// أكبر ارتفاع رُئي لكل عرض، أي دون لوحة المفاتيح
const fullHeight: Record<number, number> = {};

/** ارتفاع العارض = المتبقي من الشاشة بعد الشريطين السفليين */
export function useFitHeight() {
    const ref = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;
        let width = 0;
        const fit = () => {
            const typing = !!document.activeElement?.matches('input:not([type="checkbox"]), textarea');
            const zoomed = (window.visualViewport?.scale ?? 1) > 1.05;
            const w = window.innerWidth;
            // لوحة المفاتيح والتكبير بالأصابع لا يغيران ارتفاع الصفحة
            if (el.style.height && w === width && (typing || zoomed)) return;
            width = w;
            if (!typing && !zoomed) fullHeight[w] = window.innerHeight;
            const viewport = typing ? Math.max(window.innerHeight, fullHeight[w] ?? 0) : window.innerHeight;
            const top = el.getBoundingClientRect().top + window.scrollY;
            const height = (s: string) => document.querySelector<HTMLElement>(s)?.offsetHeight ?? 0;
            el.style.height = `${Math.max(320, viewport - top - height('.bottomnav') - height('.recitation-bar') - 14)}px`;
        };
        const afterKeyboard = () => window.setTimeout(fit, 350);
        window.addEventListener('focusout', afterKeyboard);
        fit();
        // الشريط يظهر ويختفي، وشريط العنوان قد يلتف
        const observer = new MutationObserver(fit);
        observer.observe(document.querySelector('.wahy-shell') ?? document.body, { childList: true, subtree: true });
        window.addEventListener('resize', fit);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', fit);
            window.removeEventListener('focusout', afterKeyboard);
        };
    }, []);
    return ref;
}

/** كالمصحف الورقي: السحب يمينًا للصفحة التالية، ويسارًا للسابقة */
export function usePageTurn(page: number, go: (p: number) => void, blocked: boolean) {
    const [turn, setTurn] = useState('');
    const start = useRef<{ x: number; y: number } | null>(null);
    const flip = (step: 1 | -1) => {
        if (!page) return;
        const next = page + step;
        if (next < 1 || next > 604) return setTurn('turn-edge');
        setTurn(step === 1 ? 'turn-next' : 'turn-prev');
        go(next);
    };
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (blocked || (e.target as HTMLElement).closest('input, select, textarea')) return;
            if (e.key === 'ArrowRight') flip(1);
            else if (e.key === 'ArrowLeft') flip(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });
    return {
        turn,
        flip,
        handlers: {
            onTouchStart: (e: TouchEvent) => {
                start.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
            },
            onTouchEnd: (e: TouchEvent) => {
                if (!start.current || (window.visualViewport?.scale ?? 1) > 1.05) return; // أثناء التكبير: تحريك لا تقليب
                const dx = e.changedTouches[0].clientX - start.current.x;
                const dy = e.changedTouches[0].clientY - start.current.y;
                start.current = null;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) flip(dx > 0 ? 1 : -1);
            },
            onAnimationEnd: () => setTurn(''),
        },
    };
}
