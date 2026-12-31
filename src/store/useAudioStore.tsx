'use client';

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';
import type { AudioTrackState } from '@/types';
import {
    RECITERS,
    ayahSources,
    findReciterById,
    type Reciter,
} from '@/data/reciters';

const RECITER_STORAGE_KEY = 'wahy-reciter-id';

export type AyahTrackPayload = AudioTrackState & {
    fallbacks?: string[];
    timings?: [ayah: number, fromMs: number, toMs: number][]; // لتظليل السورة الكاملة
    surah?: number;
    ayah?: number;
};

type AudioContextValue = {
    track: AyahTrackPayload | null;
    setTrack: (t: AyahTrackPayload | null) => void;
    reciter: Reciter;
    setReciterId: (id: string) => void;
    syncAyah: number;
    pageSurah: number; // سورة صفحة المصحف المعروضة
    setPageSurah: (surah: number) => void;
    setSyncAyah: (ayah: number) => void;
    playAyah: (params: {
        surah: number;
        ayah: number;
        surahNameAr: string;
        reciterId?: string;
        playing?: boolean;
        ayahGlobalNumber?: number;
    }) => void;
};

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
    const [track, setTrack] = useState<AyahTrackPayload | null>(null);
    const [reciterId, setReciterIdState] = useState<string>(
        RECITERS[0]?.id ?? 'mishary'
    );

    useEffect(() => {
        try {
            const saved = localStorage.getItem(RECITER_STORAGE_KEY);
            if (saved && RECITERS.some((r) => r.id === saved)) {
                setReciterIdState(saved);
            }
        } catch {
            // تجاهل أخطاء التخزين
        }
    }, []);

    const setReciterId = useCallback((id: string) => {
        if (!RECITERS.some((r) => r.id === id)) return;
        setReciterIdState(id);
        try {
            localStorage.setItem(RECITER_STORAGE_KEY, id);
        } catch {
            // تجاهل أخطاء التخزين
        }
    }, []);

    const reciter = findReciterById(reciterId);

    const playAyah = useCallback(
        ({
            surah,
            ayah,
            surahNameAr,
            reciterId: overrideId,
            playing = true,
            ayahGlobalNumber,
        }: {
            surah: number;
            ayah: number;
            surahNameAr: string;
            reciterId?: string;
            playing?: boolean;
            ayahGlobalNumber?: number;
        }) => {
            const chosen = findReciterById(overrideId ?? reciterId);

            const [src, ...fallbacks] = ayahSources(chosen, surah, ayah, ayahGlobalNumber);
            const nextTrack: AyahTrackPayload = {
                title: `${surahNameAr} · آية ${ayah}`,
                src,
                fallbacks,
                playing,
                reciter: chosen,
                surah,
                ayah,
            };

            setTrack(nextTrack);
        },
        [reciterId]
    );

    const [syncAyah, setSyncAyah] = useState(0);
    const [pageSurah, setPageSurah] = useState(0);
    useEffect(() => setSyncAyah(0), [track]);

    return (
        <AudioContext.Provider
            value={{ track, setTrack, reciter, setReciterId, playAyah, syncAyah, setSyncAyah, pageSurah, setPageSurah }}
        >
            {children}
        </AudioContext.Provider>
    );
}

export function useAudio() {
    const ctx = useContext(AudioContext);
    if (!ctx) throw new Error('AudioProvider missing');
    return ctx;
}
