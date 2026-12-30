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
    buildAyahAudioUrl,
    findReciterById,
    type Reciter,
} from '@/data/reciters';

const RECITER_STORAGE_KEY = 'wahy-reciter-id';

export type AyahTrackPayload = AudioTrackState & {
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

            const nextTrack: AyahTrackPayload = {
                title: `سورة ${surahNameAr} · آية ${ayah}`,
                src: buildAyahAudioUrl(
                    chosen,
                    surah,
                    ayah,
                    false,
                    ayahGlobalNumber
                ),
                playing,
                reciter: chosen,
                surah,
                ayah,
            };

            setTrack(nextTrack);
        },
        [reciterId]
    );

    return (
        <AudioContext.Provider
            value={{ track, setTrack, reciter, setReciterId, playAyah }}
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
