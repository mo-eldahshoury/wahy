import {clsx, type ClassValue} from "clsx"; import {twMerge} from "tailwind-merge"; export function cn(...inputs:ClassValue[]){return twMerge(clsx(inputs));}
/** يزيل التشكيل ويوحّد الألف للبحث والمقارنة */
export function normalizeArabic(s: string) {
    return s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/[ٱأإآ]/g, 'ا');
}
