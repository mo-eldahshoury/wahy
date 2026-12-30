import type{Ayah,Surah}from '@/types';const BASE='https://api.alquran.cloud/v1';
async function get<T>(path:string):Promise<T>{const r=await fetch(`${BASE}/${path}`,{next:{revalidate:86400}});if(!r.ok)throw Error('Quran API unavailable');const j=await r.json();if(j.code!==200)throw Error('Invalid Quran response');return j.data as T}
export const getSurahs=()=>get<Surah[]>('surah');
export async function getSurah(id:number){if(!Number.isInteger(id)||id<1||id>114)throw Error('Invalid surah');const d=await get<{number:number;name:string;ayahs:Omit<Ayah,'variants'>[]}>(`surah/${id}/quran-uthmani`);return {...d,ayahs:d.ayahs.map(a=>({...a,variants:[]}))}}
export async function getTafsir(s:number,a:number){return (await get<{text:string}>(`ayah/${s}:${a}/ar.muyassar`)).text}
export const RECITERS=[{id:'ar.alafasy',name:'مشاري العفاسي',riwayahCode:'hafs-an-asim'},{id:'ar.husary',name:'محمود خليل الحصري',riwayahCode:'hafs-an-asim'}] as const;
