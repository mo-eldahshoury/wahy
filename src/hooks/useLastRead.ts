'use client';

import { useEffect, useState } from 'react';

export type LastRead = {
    surahId: number;
    surahName: string;
    ayahNumber: number;
    ayahText: string;
    progress: number; // 0-100
};

const KEY = 'wahy:last-read';

export function useLastRead() {
    const [lastRead, setLastRead] = useState<LastRead | null>(null);

    useEffect(() => {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) setLastRead(JSON.parse(raw));
        } catch {
            // ignore
        }
    }, []);

    const save = (data: LastRead) => {
        setLastRead(data);
        localStorage.setItem(KEY, JSON.stringify(data));
    };

    return { lastRead, save };
}