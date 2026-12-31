// المصدر: fawazahmed0/hadith-api عبر jsDelivr
const BASE = 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions';

export const BOOKS: [string, string][] = [
    ['bukhari', 'صحيح البخاري'], ['muslim', 'صحيح مسلم'], ['abudawud', 'سنن أبي داود'],
    ['tirmidhi', 'جامع الترمذي'], ['nasai', 'سنن النسائي'], ['ibnmajah', 'سنن ابن ماجه'],
    ['malik', 'موطأ مالك'], ['nawawi', 'الأربعون النووية'], ['qudsi', 'الأحاديث القدسية'],
];

export type Hadith = {
    hadithnumber: number;
    text: string;
    grades: { name: string; grade: string }[];
    reference: { book: number; hadith: number };
};
export type Edition = { metadata: { sections: Record<string, string> }; hadiths: Hadith[] };

const memory = new Map<string, Promise<Edition>>();

/** plain: نسخة بلا تشكيل يوفرها المصدر للبحث */
export function getEdition(book: string, plain = false): Promise<Edition> {
    const name = `ara-${book}${plain ? '1' : ''}`;
    let p = memory.get(name);
    if (!p) {
        const load = async (ext: string) => {
            const r = await fetch(`${BASE}/${name}.${ext}`);
            if (!r.ok) throw Error('Hadith API unavailable');
            return (await r.json()) as Edition;
        };
        p = load('min.json').catch(() => load('json'));
        p.catch(() => memory.delete(name));
        memory.set(name, p);
    }
    return p;
}
