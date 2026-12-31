'use client';
import { useEffect } from 'react';

export function ServiceWorkerRegistration() {
    useEffect(() => {
        if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
        navigator.serviceWorker
            .register('/sw.js')
            .then(() => navigator.serviceWorker.ready)
            .then((reg) => reg.active?.postMessage('precache-qul'))
            .catch(() => {});
    }, []);
    return null;
}
