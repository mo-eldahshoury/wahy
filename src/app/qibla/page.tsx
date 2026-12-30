import { PrayerWidget } from '@/features/prayer/PrayerWidget';

export default function QiblaPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">القبلة</h1>
            <PrayerWidget initialTab="qibla" />
        </div>
    );
}
