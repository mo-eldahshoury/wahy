'use client';

import { useAudio } from '@/store/useAudioStore';
import { Play, Pause, X, Volume2, SkipBack, SkipForward } from 'lucide-react';
import { useEffect, useState } from 'react';

export function FloatingAudioPlayer() {
    const { track, setTrack } = useAudio();
    const [playing, setPlaying] = useState(false);

    // مزامنة حالة التشغيل مع track.playing
    useEffect(() => {
        if (track?.playing) setPlaying(true);
    }, [track]);

    // مخفي لو مفيش track
    if (!track) return null;

    const close = () => {
        setPlaying(false);
        setTrack(null);
    };

    return (
        <div className="audio-player wahy-card !p-3" role="region" aria-label="مشغل الصوت">
            {/* Play/Pause */}
            <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white"
                style={{ background: 'var(--brand)' }}
                aria-label={playing ? 'إيقاف' : 'تشغيل'}
            >
                {playing ? <Pause size={18} /> : <Play size={18} />}
            </button>

            {/* Track info */}
            <div className="hidden min-w-0 flex-1 sm:block">
                <div className="truncate text-sm font-semibold">{track.title}</div>
                <div className="muted truncate text-xs">{track.reciter?.name}</div>
            </div>

            {/* Progress (mock) */}
            <div className="flex flex-1 items-center gap-2 sm:flex-none sm:w-64">
                <span className="tabular muted text-xs">00:00</span>
                <div className="progress flex-1">
                    <span style={{ width: '0%' }} />
                </div>
                <span className="tabular muted text-xs">00:00</span>
            </div>

            {/* Controls */}
            <div className="hidden items-center gap-1 sm:flex">
                <button type="button" className="icon-btn !p-2" aria-label="السابق">
                    <SkipBack size={16} />
                </button>
                <button type="button" className="icon-btn !p-2" aria-label="التالي">
                    <SkipForward size={16} />
                </button>
                <button type="button" className="icon-btn !p-2" aria-label="مستوى الصوت">
                    <Volume2 size={16} />
                </button>
            </div>

            {/* Close */}
            <button
                type="button"
                onClick={close}
                className="icon-btn !p-2"
                aria-label="إغلاق المشغل"
                title="إغلاق"
            >
                <X size={16} />
            </button>
        </div>
    );
}