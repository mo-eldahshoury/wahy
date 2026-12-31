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
    surahName?: string;
    total?: number; // عدد آيات السورة: يعني أن التشغيل متتابع
    surah?: number;
    ayah?: number;
};

type AudioContextValue = {
    track: AyahTrackPayload | null;
    setTrack: (t: AyahTrackPayload | null) => void;
    reciter: Reciter;
    setReciterId: (id: string) => void;
    playAyah: (params: {
        surah: number;
        ayah: number;
        surahNameAr: string;
        reciterId?: string;
        playing?: boolean;
        ayahGlobalNumber?: number;
        total?: number;
    }) => void;
    playNext: () => void;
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
            total,
        }: {
            surah: number;
            ayah: number;
            surahNameAr: string;
            reciterId?: string;
            playing?: boolean;
            ayahGlobalNumber?: number;
            total?: number;
        }) => {
            const chosen = findReciterById(overrideId ?? reciterId);

            const [src, ...fallbacks] = ayahSources(chosen, surah, ayah, ayahGlobalNumber);
            const nextTrack: AyahTrackPayload = {
                title: `${surahNameAr} · آية ${ayah}`,
                surahName: surahNameAr,
                total,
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

    // القارئ المختار حاليًا يسري من الآية التالية
    const playNext = useCallback(() => {
        if (!track?.total || !track.surah || !track.ayah) return;
        if (track.ayah >= track.total) {
            setTrack(null);
            return;
        }
        playAyah({ surah: track.surah, ayah: track.ayah + 1, surahNameAr: track.surahName ?? '', total: track.total });
    }, [track, playAyah]);

    return (
        <AudioContext.Provider
            value={{ track, setTrack, reciter, setReciterId, playAyah, playNext }}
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
