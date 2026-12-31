'use client';
import { WahyLoader } from '@/components/WahyLoader';
import { useEffect, useState } from 'react';
import { BOOKS, getEdition, type Edition, type Hadith } from '@/features/hadith/api';
import { readStorage, writeStorage } from '@/lib/storage';

type Item = { book: string; chapter: string; number: number; text: string; grades: Hadith['grades'] };
const SAVED = 'wahy:hadith:bookmarks:v1';
const VIEWED = 'wahy:hadith:viewed:v1';
const PAGE = 20;
const same = (a: Item, b: Item) => a.book === b.book && a.number === b.number;

export default function HadithPage() {
    const [book, setBook] = useState('bukhari');
    const [edition, setEdition] = useState<Edition | null>(null);
    const [chapter, setChapter] = useState('1');
    const [query, setQuery] = useState('');
    const [matches, setMatches] = useState<number[] | null>(null);
    const [limit, setLimit] = useState(PAGE);
    const [view, setView] = useState<'browse' | 'saved' | 'viewed'>('browse');
    const [saved, setSaved] = useState<Item[]>([]);
    const [status, setStatus] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => setSaved(readStorage<Item[]>(SAVED, [])), []);

    useEffect(() => {
        let live = true;
        setEdition(null);
        setMatches(null);
        setChapter('1');
        setLimit(PAGE);
        setStatus('جارٍ تحميل الكتاب...');
        getEdition(book)
            .then((e) => {
                if (!live) return;
                setEdition(e);
                setStatus('');
            })
            .catch(() => live && setStatus('تعذر التحميل. يلزم الاتصال بالإنترنت. يمكنك فتح المحفوظات أو ما شاهدته سابقًا.'));
        return () => {
            live = false;
        };
    }, [book, attempt]);

    async function search() {
        const term = query.trim();
        setLimit(PAGE);
        setView('browse');
        if (!term) return setMatches(null);
        setStatus('جارٍ البحث...');
        try {
            const plain = await getEdition(book, true);
            const found = plain.hadiths.filter((h) => h.text.includes(term)).map((h) => h.hadithnumber);
            setMatches(found);
            setStatus(found.length ? `${found.length} نتيجة` : 'لا توجد نتائج. اكتب بدون تشكيل.');
        } catch {
            setStatus('تعذر البحث دون اتصال.');
        }
    }

    const bookName = (id: string) => BOOKS.find((b) => b[0] === id)?.[1] ?? id;
    const hits = new Set(matches ?? []);
    const all: Item[] =
        view !== 'browse'
            ? view === 'saved' ? saved : readStorage<Item[]>(VIEWED, [])
            : (edition?.hadiths ?? [])
                  .filter((h) => (matches ? hits.has(h.hadithnumber) : String(h.reference.book) === chapter))
                  .map((h) => ({
                      book,
                      chapter: edition!.metadata.sections[String(h.reference.book)] ?? '',
                      number: h.hadithnumber,
                      text: h.text,
                      grades: h.grades,
                  }));

    const remember = (item: Item) => {
        const list = readStorage<Item[]>(VIEWED, []).filter((x) => !same(x, item));
        writeStorage(VIEWED, [item, ...list].slice(0, 50));
    };
    const toggle = (item: Item) => {
        const next = saved.some((x) => same(x, item)) ? saved.filter((x) => !same(x, item)) : [item, ...saved];
        setSaved(next);
        writeStorage(SAVED, next);
        remember(item);
    };
    const copy = async (item: Item) => {
        remember(item);
        try {
            await navigator.clipboard.writeText(`${item.text}\n\n${bookName(item.book)}، حديث رقم ${item.number}`);
            setStatus('تم النسخ');
        } catch {
            setStatus('تعذر النسخ');
        }
    };

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold">الحديث الشريف</h1>
            <p className="muted text-sm">يتطلب التصفح والبحث اتصالًا بالإنترنت. المصدر: fawazahmed0/hadith-api.</p>
            <section className="wahy-card flex flex-wrap gap-2">
                <select className="soft" aria-label="الكتاب" value={book} onChange={(e) => { setBook(e.target.value); setView('browse'); }}>
                    {BOOKS.map(([id, name]) => (<option key={id} value={id}>{name}</option>))}
                </select>
                <select className="soft max-w-full" aria-label="الباب" value={chapter} onChange={(e) => { setChapter(e.target.value); setMatches(null); setLimit(PAGE); setView('browse'); setStatus(''); }}>
                    {Object.entries(edition?.metadata.sections ?? {}).filter(([, n]) => n).map(([id, n]) => (<option key={id} value={id}>{id}. {n}</option>))}
                </select>
                <input className="soft min-w-0 flex-1" aria-label="بحث في الكتاب" placeholder="كلمة في هذا الكتاب (بدون تشكيل)" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && search()} />
                <button className="btn" onClick={search}>بحث</button>
            </section>
            <div className="flex flex-wrap gap-2">
                {([['browse', 'التصفح'], ['saved', 'المحفوظات'], ['viewed', 'شاهدته سابقًا']] as const).map(([id, label]) => (
                    <button key={id} className={view === id ? 'btn' : 'soft'} onClick={() => setView(id)}>{label}</button>
                ))}
                {!edition && <button className="soft" onClick={() => setAttempt((n) => n + 1)}>إعادة المحاولة</button>}
            </div>
            {status && (status.startsWith('جارٍ') ? <WahyLoader label={status} /> : <p className="gold text-sm" role="status">{status}</p>)}
            {all.slice(0, limit).map((item) => (
                <article key={`${item.book}:${item.number}`} className="wahy-card space-y-3">
                    <p className="gold text-sm">{bookName(item.book)} · {item.chapter} · رقم {item.number}</p>
                    <p className="font-quran whitespace-pre-line text-xl" onClick={() => remember(item)}>{item.text}</p>
                    <p className="muted text-xs">الراوي: لا يوفره المصدر كحقل مستقل (يرد ضمن الإسناد).</p>
                    <p className="muted text-xs">
                        الحكم: {item.grades.length ? item.grades.map((g) => `${g.grade} (${g.name})`).join('، ') : 'غير مذكور في المصدر'}
                    </p>
                    <div className="flex gap-2">
                        <button className="soft" onClick={() => copy(item)}>نسخ</button>
                        <button className="soft" onClick={() => toggle(item)}>{saved.some((x) => same(x, item)) ? 'إزالة من المحفوظات' : 'حفظ'}</button>
                    </div>
                </article>
            ))}
            {all.length > limit && <button className="btn" onClick={() => setLimit((n) => n + PAGE)}>المزيد</button>}
        </div>
    );
}
