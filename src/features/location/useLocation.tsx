'use client';
import { useEffect, useState } from 'react';
import { KEYS, readStorage, writeStorage } from '@/lib/storage';
import { CITIES } from '@/features/prayer/cities';

export type Place = { latitude: number; longitude: number; label: string; manual?: boolean };
const EVENT = 'wahy-location';

export function useLocation() {
    const [place, setPlace] = useState<Place | null>(null);
    const [error, setError] = useState('');

    const save = (p: Place) => {
        writeStorage(KEYS.location, p);
        setPlace(p);
        setError('');
        window.dispatchEvent(new CustomEvent(EVENT, { detail: p }));
    };

    const locate = () => {
        const fail = () => setError('تعذر تحديد الموقع عبر GPS. اسمح بإذن الموقع من إعدادات المتصفح، أو اختر محافظتك.');
        if (!navigator.geolocation) return fail();
        setError('');
        navigator.geolocation.getCurrentPosition(
            (p) => save({ latitude: p.coords.latitude, longitude: p.coords.longitude, label: 'موقعك الحالي' }),
            fail,
            { timeout: 10000, maximumAge: 600000 }
        );
    };

    useEffect(() => {
        const saved = readStorage<Partial<Place> | null>(KEYS.location, null);
        if (saved && Number.isFinite(saved.latitude) && Number.isFinite(saved.longitude)) {
            setPlace({ ...(saved as Place), label: saved.label ?? 'آخر موقع محفوظ' });
        }
        const sync = (e: Event) => setPlace((e as CustomEvent<Place>).detail);
        window.addEventListener(EVENT, sync);
        if (!saved?.manual) locate();
        return () => window.removeEventListener(EVENT, sync);
    }, []);

    return { place, error, locate, save };
}

export function LocationPicker({ location }: { location: ReturnType<typeof useLocation> }) {
    const { place, error, locate, save } = location;
    return (
        <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
                <button type="button" className="soft" onClick={locate}>📍 تحديد موقعي</button>
                <select
                    className="soft"
                    aria-label="اختر المحافظة"
                    value={place?.manual ? place.label : ''}
                    onChange={(e) => {
                        const c = CITIES.find((x) => x[0] === e.target.value);
                        if (c) save({ label: c[0], latitude: c[1], longitude: c[2], manual: true });
                    }}
                >
                    <option value="">اختر المحافظة</option>
                    {CITIES.map((c) => (<option key={c[0]} value={c[0]}>{c[0]}</option>))}
                </select>
            </div>
            {error && <p role="alert" className="gold text-sm">{error}</p>}
        </div>
    );
}
