import { ReminderSettings } from '@/features/reminders/ReminderSettings';

export default function NotificationsPage() {
    return (
        <div className="notifications-page space-y-4">
            <h1 className="text-3xl font-bold">التنبيهات</h1>
            <ReminderSettings />
        </div>
    );
}
