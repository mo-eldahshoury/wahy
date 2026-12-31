import { PrayerWidget } from '@/features/prayer/PrayerWidget';
import { PrayerTabs } from '@/features/prayer/PrayerTabs';

export default function PrayerPage() {
    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold">مواقيت الصلاة</h1>
            <PrayerTabs />
            <PrayerWidget />
        </div>
    );
}
