'use client';

import { useEffect, useRef, useState } from 'react';
import { Play, Pause, X, RotateCcw, RotateCw, RefreshCw } from 'lucide-react';
import { useAudio, type AyahTrackPayload } from '@/store/useAudioStore';
import { RECITERS, type Reciter } from '@/data/reciters';

const clock = (s: number) =>
    Number.isFinite(s)
        ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
        : '0:00';

function resolveReciter(
    reciter: Partial<Reciter> | undefined
): Reciter | undefined {
    if (!reciter) return undefined;
    if (reciter.id) {
        const byId = RECITERS.find((r) => r.id === reciter.id);
        if (byId) return byId;
    }
    const candidateName = reciter.name?.trim();
    if (candidateName) {
        return RECITERS.find(
            (r) =>
                r.nameAr === candidateName ||
                r.name === candidateName ||
                candidateName.includes(r.nameAr.split(' ')[0])
        );
    }
    return undefined;
}

export function FloatingAudioPlayer() {
    const { track, setTrack, setSyncAyah } = useAudio();
    const audio = useRef<HTMLAudioElement>(null);
    const fallbackIndexRef = useRef(0);
    const lastLoadedSrcRef = useRef('');

    const [playing, setPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [failed, setFailed] = useState(false);

    const trackSrc = track?.src ?? '';
    const matchedReciter = resolveReciter(track?.reciter);
    const reciterLabel =
        matchedReciter?.nameAr ??
        matchedReciter?.name ??
        track?.reciter?.name ??
        '';

    useEffect(() => {
        const el = audio.current;
        if (!el || !trackSrc) return;

        if (lastLoadedSrcRef.current !== trackSrc) {
            lastLoadedSrcRef.current = trackSrc;
            fallbackIndexRef.current = 0;
            setFailed(false);
            setPlaying(false);
            setTime(0);
            setDuration(0);

            el.pause();
            el.src = trackSrc;
            el.load();
        }

        if (track?.playing && el.paused) {
            el.play().catch(() => setPlaying(false));
        }
    }, [track]);

    if (!track) return null;

    const currentTrack: AyahTrackPayload = track;

    const retry = () => {
        const el = audio.current;
        if (!el || !currentTrack.src) return;
        const resumeAt = Number.isFinite(el.currentTime) ? el.currentTime : 0;
        setFailed(false);
        el.load();
        const onLoaded = () => {
            if (resumeAt > 0 && Number.isFinite(el.duration) && resumeAt < el.duration) {
                el.currentTime = resumeAt;
            }
            el.play().catch(() => setFailed(true));
        };
        el.addEventListener('loadedmetadata', onLoaded, { once: true });
    };

    const toggle = () => {
        const el = audio.current;
        if (!el) return;
        if (failed) {
            retry();
            return;
        }
        if (el.paused) {
            setFailed(false);
            el.play().catch(() => setFailed(true));
        } else {
            el.pause();
        }
    };

    const seek = (delta: number) => {
        if (audio.current) {
            audio.current.currentTime = Math.max(
                0,
                audio.current.currentTime + delta
            );
        }
    };

    const handleAudioError = () => {
        const el = audio.current;
        if (!el) return;

        if (process.env.NODE_ENV === 'development' && el.error) {
            console.warn('[AudioPlayer] error:', el.error.code, el.currentSrc);
        }

        const next = currentTrack.fallbacks?.[fallbackIndexRef.current++];
        if (next) {
            el.src = next;
            el.load();
            el.play().catch(() => setPlaying(false));
            return;
        }

        setFailed(true);
        setPlaying(false);
    };

    const statusText = failed ? 'تعذر تحميل الصوت من كل المصادر. اضغط لإعادة المحاولة.' : reciterLabel;

    return (
        <div className="audio-player" role="region" aria-label="مشغل الصوت">
            <audio
                ref={audio}
                preload="metadata"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdateCapture={(e) => {
                    const ms = (e.target as HTMLAudioElement).currentTime * 1000;
                    if (track?.timings) setSyncAyah(track.timings.find((t) => ms >= t[1] && ms < t[2])?.[0] ?? 0);
                }}
                onEnded={() => {
                    setPlaying(false);
                    setTrack(null); // لا متابعة تلقائية: يتوقف عند نهاية المقطع
                }}
                onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
                onDurationChange={(e) => setDuration(e.currentTarget.duration)}
                onStalled={() => {
                    if (process.env.NODE_ENV === 'development') {
                        console.warn(
                            '[AudioPlayer] stalled:',
                            audio.current?.currentSrc,
                            't=',
                            audio.current?.currentTime
                        );
                    }
                }}
                onError={handleAudioError}
            />
            <button
                type="button"
                onClick={toggle}
                className="btn !rounded-full !p-3"
                aria-label={
                    failed ? 'إعادة المحاولة' : playing ? 'إيقاف مؤقت' : 'تشغيل'
                }
            >
                {failed ? (
                    <RefreshCw size={18} />
                ) : playing ? (
                    <Pause size={18} />
                ) : (
                    <Play size={18} />
                )}
            </button>
            <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">
                    {currentTrack.title}
                </div>
                <div className="muted truncate text-xs" role="status">
                    {statusText}
                </div>
                <div className="mt-1 flex items-center gap-2" dir="ltr">
                    <span className="tabular muted text-xs">{clock(time)}</span>
                    <div className="progress flex-1">
                        <span
                            style={{
                                width: `${duration > 0
                                        ? Math.min(100, (time / duration) * 100)
                                        : 0
                                    }%`,
                            }}
                        />
                    </div>
                    <span className="tabular muted text-xs">
                        {clock(duration)}
                    </span>
                </div>
            </div>
            <div className="flex gap-1" dir="ltr">
                <button
                    type="button"
                    className="icon-btn !p-2"
                    onClick={() => seek(-10)}
                    aria-label="رجوع ١٠ ثوانٍ"
                >
                    <RotateCcw size={16} />
                </button>
                <button
                    type="button"
                    className="icon-btn !p-2"
                    onClick={() => seek(10)}
                    aria-label="تقديم ١٠ ثوانٍ"
                >
                    <RotateCw size={16} />
                </button>
            </div>
            <button
                type="button"
                className="icon-btn !p-2"
                onClick={() => {
                    lastLoadedSrcRef.current = '';
                    setTrack(null);
                }}
                aria-label="إغلاق المشغل"
            >
                <X size={16} />
            </button>
        </div>
    );
}
