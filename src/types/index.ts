export type RiwayahCode='hafs-an-asim'|(string&{});
export interface QiraahVariant{riwayahCode:RiwayahCode;text:string;notes?:string;verified?:boolean}
export interface Ayah{number:number;numberInSurah:number;text:string;variants:QiraahVariant[];juz?:number;page?:number}
export interface Surah{number:number;name:string;englishName:string;numberOfAyahs:number;revelationType:string}
export interface TafsirEntry{ayahNumber:number;source:'muyassar'|'ibn-kathir-ar';text:string;language:'ar'}
export interface Reciter{id:string;name:string;riwayahCode:RiwayahCode}
export interface AudioTrackState{src:string;title:string;reciter:Reciter;playing:boolean}
export interface Coordinates{latitude:number;longitude:number}
export type ReadingMode='ayah'|'mushaf';export type QuranFontSize='md'|'lg'|'xl';
export interface UserSettings{readingMode:ReadingMode;fontSize:QuranFontSize;prayerMethod:number;theme:'light'|'dark'|'system'}
export const DEFAULT_SETTINGS:UserSettings={readingMode:'ayah',fontSize:'lg',prayerMethod:5,theme:'system'};
export interface AdhkarItem{id:string;title:string;text:string;count:number;virtue:string;source:string}
export interface AdhkarCategory{title:string;items:AdhkarItem[]}
