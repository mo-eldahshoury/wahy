export interface Reciter {
    id: string;
    nameAr: string;
    name: string;
    riwayahCode: string;
    style?: string;
    apiEdition: string;
    everyAyahFolder: string;
    surahBase: string;
}

export const RECITERS: Reciter[] = [
    {
        id: 'mishary',
        nameAr: 'مشاري راشد العفاسي',
        name: 'مشاري راشد العفاسي',
        riwayahCode: 'hafs',
        style: 'حفص عن عاصم',
        apiEdition: 'ar.alafasy',
        everyAyahFolder: 'Alafasy_128kbps',
        surahBase: 'https://server8.mp3quran.net/afs',
    },
    {
        id: 'husary',
        nameAr: 'محمود خليل الحصري',
        name: 'محمود خليل الحصري',
        riwayahCode: 'hafs',
        style: 'حفص عن عاصم',
        apiEdition: 'ar.husary',
        everyAyahFolder: 'Husary_128kbps',
        surahBase: 'https://server13.mp3quran.net/husr',
    },
    {
        id: 'qatami',
        nameAr: 'ناصر القطامي',
        name: 'ناصر القطامي',
        riwayahCode: 'hafs',
        style: 'حفص عن عاصم',
        apiEdition: '',
        everyAyahFolder: 'Nasser_Alqatami_128kbps',
        surahBase: 'https://server6.mp3quran.net/qtm',
    },
    {
        id: 'dossari',
        nameAr: 'ياسر الدوسري',
        name: 'ياسر الدوسري',
        riwayahCode: 'hafs',
        style: 'حفص عن عاصم',
        apiEdition: '',
        everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
        surahBase: 'https://server11.mp3quran.net/yasser',
    },
    {
        id: 'minshawi',
        nameAr: 'محمد صديق المنشاوي',
        name: 'محمد صديق المنشاوي',
        riwayahCode: 'hafs',
        style: 'مرتل',
        apiEdition: 'ar.minshawi',
        everyAyahFolder: 'Minshawy_Murattal_128kbps',
        surahBase: 'https://server10.mp3quran.net/minsh',
    },
];

/** مصادر الآية بالترتيب؛ ينتقل المشغل للتالي عند الفشل */
export function ayahSources(reciter: Reciter, surah: number, ayah: number, globalNumber?: number): string[] {
    const file = `${String(surah).padStart(3, '0')}${String(ayah).padStart(3, '0')}.mp3`;
    const list = [
        `https://everyayah.com/data/${reciter.everyAyahFolder}/${file}`,
        `https://www.everyayah.com/data/${reciter.everyAyahFolder}/${file}`,
    ];
    if (reciter.apiEdition && globalNumber) {
        list.unshift(`https://cdn.islamic.network/quran/audio/128/${reciter.apiEdition}/${globalNumber}.mp3`);
    }
    return list;
}

export const surahSource = (reciter: Reciter, surah: number) =>
    `${reciter.surahBase}/${String(surah).padStart(3, '0')}.mp3`;

export function findReciterById(id?: string): Reciter {
    return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}
