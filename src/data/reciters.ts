export interface Reciter {
    id: string;
    nameAr: string;
    name: string;
    riwayahCode: string;
    style?: string;
    apiEdition: string;
    everyAyahFolder: string;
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
    },
    {
        id: 'husary',
        nameAr: 'محمود خليل الحصري',
        name: 'محمود خليل الحصري',
        riwayahCode: 'hafs',
        style: 'حفص عن عاصم',
        apiEdition: 'ar.husary',
        everyAyahFolder: 'Husary_128kbps',
    },
    {
        id: 'qatami',
        nameAr: 'ناصر القطامي',
        name: 'ناصر القطامي',
        riwayahCode: 'hafs',
        style: 'حفص عن عاصم',
        apiEdition: 'ar.qatami',
        everyAyahFolder: 'Nasser_Alqatami_128kbps',
    },
    {
        id: 'dossari',
        nameAr: 'ياسر الدوسري',
        name: 'ياسر الدوسري',
        riwayahCode: 'hafs',
        style: 'حفص عن عاصم',
        apiEdition: 'ar.yasseraldossari',
        everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
    },
];

export function buildAyahAudioUrl(
    reciter: Reciter,
    surah: number,
    ayah: number,
    useFallback = false,
    ayahGlobalNumber?: number
) {
    const s = String(surah).padStart(3, '0');
    const a = String(ayah).padStart(3, '0');

    if (useFallback || typeof ayahGlobalNumber !== 'number') {
        return `https://everyayah.com/data/${reciter.everyAyahFolder}/${s}${a}.mp3`;
    }

    return `https://cdn.islamic.network/quran/audio/128/${reciter.apiEdition}/${ayahGlobalNumber}.mp3`;
}

export function findReciterById(id?: string): Reciter {
    return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}
