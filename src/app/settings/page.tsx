'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { getSettings, updateSettings } from '@/lib/storage';
import { DEFAULT_SETTINGS, type QuranFontSize, type ReadingMode, type UserSettings } from '@/types';

export default function SettingsPage() {
    const { theme, setTheme } = useTheme();
    const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const sync = () => setSettings(getSettings());
        sync();
        window.addEventListener('wahy-settings', sync);
        return () => window.removeEventListener('wahy-settings', sync);
    }, []);

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold">الإعدادات</h1>
            <div className="wahy-card grid gap-4">
                <label>المظهر
                    <select className="soft mt-1 w-full" value={mounted ? theme : 'system'} onChange={(e) => setTheme(e.target.value)}>
                        <option value="system">حسب الجهاز</option>
                        <option value="light">فاتح</option>
                        <option value="dark">داكن</option>
                    </select>
                </label>
                <label>حجم خط المصحف
                    <select className="soft mt-1 w-full" value={settings.fontSize} onChange={(e) => updateSettings({ fontSize: e.target.value as QuranFontSize })}>
                        <option value="md">متوسط</option>
                        <option value="lg">كبير</option>
                        <option value="xl">كبير جدًا</option>
                    </select>
                </label>
                <label>وضع القراءة
                    <select className="soft mt-1 w-full" value={settings.readingMode} onChange={(e) => updateSettings({ readingMode: e.target.value as ReadingMode })}>
                        <option value="ayah">آية بآية</option>
                        <option value="mushaf">مصحف المدينة</option>
                    </select>
                </label>
            </div>
        </div>
    );
}
