'use client';
import { Bookmark } from 'lucide-react';
import { toggleBookmark } from '@/lib/bookmarks';
import { getPlan, setDone, status } from '@/features/khatmah/store';

export function PageBookmark({ page, marked }: { page: number; marked: boolean }) {
    function toggle() {
        toggleBookmark(`p:${page}`);
        // تقدم الختمة يزيد فقط، وضمن ورد اليوم
        const plan = marked ? null : getPlan();
        if (plan && page - 1 > plan.done && page - 1 <= status(plan).target) setDone(page - 1);
    }
    return (
        <button type="button" className="page-bookmark" aria-pressed={marked} aria-label={marked ? 'إزالة علامة الصفحة' : 'وضع علامة على الصفحة'} onClick={toggle}>
            <Bookmark size={20} fill={marked ? 'currentColor' : 'none'} />
        </button>
    );
}
