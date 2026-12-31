import { KEYS, readStorage, writeStorage } from '@/lib/storage';

/** قائمة واحدة: "سورة:آية" للآيات و"p:صفحة" للصفحات */
const OLD = 'wahy:page-bookmark:v1';

export function getBookmarks(): string[] {
    const list = readStorage<string[]>(KEYS.bookmarks, []);
    const old = readStorage<number | null>(OLD, null);
    if (!old) return list;
    const merged = list.includes(`p:${old}`) ? list : [...list, `p:${old}`];
    writeStorage(KEYS.bookmarks, merged);
    writeStorage(OLD, null);
    return merged;
}

export function toggleBookmark(key: string) {
    const list = getBookmarks();
    writeStorage(KEYS.bookmarks, list.includes(key) ? list.filter((k) => k !== key) : [...list, key]);
    window.dispatchEvent(new Event('wahy-bookmarks'));
}

export function watchBookmarks(set: (list: string[]) => void) {
    const sync = () => set(getBookmarks());
    sync();
    window.addEventListener('wahy-bookmarks', sync);
    window.addEventListener('storage', sync);
    return () => {
        window.removeEventListener('wahy-bookmarks', sync);
        window.removeEventListener('storage', sync);
    };
}
