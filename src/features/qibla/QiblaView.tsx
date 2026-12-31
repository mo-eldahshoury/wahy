'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocation, LocationPicker } from '@/features/location/useLocation';
import { calculateQibla, distanceToKaaba } from './utils/calculateQibla';
import { PrayerTabs } from '@/features/prayer/PrayerTabs';

type CompassEvent = DeviceOrientationEvent & { webkitCompassHeading?: number };
type Permission = { requestPermission?: () => Promise<'granted' | 'denied'> };

export function QiblaView() {
    const location = useLocation();
    const { place } = location;
    const [heading, setHeading] = useState<number | null>(null);
    const [enabled, setEnabled] = useState(false);
    const [note, setNote] = useState('');

    useEffect(() => {
        if (!enabled) return;
        let got = false;
        const read = (e: Event) => {
            const o = e as CompassEvent;
            let h: number | null = null;
            if (typeof o.webkitCompassHeading === 'number') h = o.webkitCompassHeading;
            else if (o.absolute && typeof o.alpha === 'number') h = 360 - o.alpha;
            if (h === null) return;
            got = true;
            setNote('');
            setHeading((h + (window.screen.orientation?.angle ?? 0) + 360) % 360);
        };
        window.addEventListener('deviceorientationabsolute', read);
        window.addEventListener('deviceorientation', read);
        const t = setTimeout(() => !got && setNote('لا توجد بوصلة متاحة على هذا الجهاز. استخدم الزاوية من الشمال.'), 3000);
        return () => {
            clearTimeout(t);
            window.removeEventListener('deviceorientationabsolute', read);
            window.removeEventListener('deviceorientation', read);
        };
    }, [enabled]);

    async function enable() {
        const api = (window as unknown as { DeviceOrientationEvent?: Permission }).DeviceOrientationEvent;
        if (!api) return setNote('المتصفح لا يدعم البوصلة.');
        try {
            if (api.requestPermission && (await api.requestPermission()) !== 'granted') {
                return setNote('لم يُمنح إذن البوصلة.');
            }
            setEnabled(true);
        } catch {
            setNote('تعذر تشغيل البوصلة.');
        }
    }

    const bearing = place ? calculateQibla(place) : null;
    const turn = bearing === null ? 0 : bearing - (heading ?? 0);

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold">القبلة</h1>
            <PrayerTabs />
            <section className="wahy-card wahy-arch-banner flex flex-col items-center gap-4 text-center">
                <LocationPicker location={location} />
                <div className="relative h-56 w-56 rounded-full border-4" style={{ borderColor: 'var(--gold)' }} dir="ltr">
                    <span className="absolute inset-x-0 top-1" style={{ transform: `rotate(${-(heading ?? 0)}deg)`, transformOrigin: '50% 108px' }}>N</span>
                    {bearing !== null && (
                        <div className="absolute inset-0 flex justify-center transition-transform" style={{ transform: `rotate(${turn}deg)` }}>
                            <span className="gold mt-6 text-5xl" role="img" aria-label="اتجاه القبلة">▲</span>
                        </div>
                    )}
                </div>
                {place && bearing !== null ? (
                    <>
                        <p>القبلة <b className="gold" dir="ltr">{bearing.toFixed(1)}°</b> من الشمال الحقيقي</p>
                        <p className="muted text-sm">
                            {place.label} (<span dir="ltr">{place.latitude.toFixed(4)}, {place.longitude.toFixed(4)}</span>) · المسافة {Math.round(distanceToKaaba(place)).toLocaleString('ar-EG')} كم
                        </p>
                    </>
                ) : (
                    <p>حدد موقعك لحساب اتجاه القبلة.</p>
                )}
                {heading === null && <button type="button" className="btn-gold" onClick={enable}>تشغيل البوصلة</button>}
                <p className="muted text-xs" role="status">
                    {note || (heading === null
                        ? 'بدون بوصلة: أعلى الدائرة يمثل الشمال.'
                        : 'أدر الهاتف حتى يشير السهم إلى الأعلى. البوصلة قد تقيس الشمال المغناطيسي، فأبعده عن المعادن.')}
                </p>
                <Link href="/prayer-times" className="btn-ghost">مواقيت الصلاة</Link>
            </section>
        </div>
    );
}
