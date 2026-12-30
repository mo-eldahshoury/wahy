'use client';

import { createContext, useContext, useState, ReactNode } from 'react';
import type { AudioTrackState } from '@/types';

type AudioContextValue = {
    track: AudioTrackState | null;
    setTrack: (t: AudioTrackState | null) => void;
};

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
    const [track, setTrack] = useState<AudioTrackState | null>(null);

    return (
        <AudioContext.Provider value={{ track, setTrack }}>
            {children}
        </AudioContext.Provider>
    );
}

export function useAudio() {
    const ctx = useContext(AudioContext);
    if (!ctx) throw new Error('AudioProvider missing');
    return ctx;
}