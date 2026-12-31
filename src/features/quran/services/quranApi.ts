import type{Ayah,Surah}from '@/types';const BASE='https://api.alquran.cloud/v1';
async function get<T>(path:string):Promise<T>{const r=await fetch(`${BASE}/${path}`,{next:{revalidate:86400}});if(!r.ok)throw Error('Quran API unavailable');const j=await r.json();if(j.code!==200)throw Error('Invalid Quran response');return j.data as T}
export const getSurahs=()=>get<Surah[]>('surah');
export async function getSurah(id:number){if(!Number.isInteger(id)||id<1||id>114)throw Error('Invalid surah');const d=await get<{number:number;name:string;ayahs:Omit<Ayah,'variants'>[]}>(`surah/${id}/quran-uthmani`);return {...d,ayahs:d.ayahs.map(a=>({...a,variants:[]}))}}
export async function getTafsir(s:number,a:number){return (await get<{text:string}>(`ayah/${s}:${a}/ar.muyassar`)).text}
export const RECITERS=[{id:'ar.alafasy',name:'مشاري العفاسي',riwayahCode:'hafs-an-asim'},{id:'ar.husary',name:'محمود خليل الحصري',riwayahCode:'hafs-an-asim'}] as const;

export interface PageAyah{number:number;numberInSurah:number;text:string;juz:number;page:number;surah:{number:number;name:string;numberOfAyahs:number}}
export interface MushafPage{number:number;ayahs:PageAyah[]}
export async function getMushafPage(page:number):Promise<MushafPage>{
  if(!Number.isInteger(page)||page<1||page>604)throw Error('Invalid page');
  const key=`wahy:page:v1:${page}`;
  try{
    const data=await get<MushafPage>(`page/${page}/quran-uthmani`);
    try{localStorage.setItem(key,JSON.stringify(data))}catch{}
    return data;
  }catch(e){
    try{const saved=localStorage.getItem(key);if(saved)return JSON.parse(saved) as MushafPage}catch{}
    throw e;
  }
}
export async function getTafsirCached(s:number,a:number){
  const key=`wahy:tafsir:v1:${s}:${a}`;
  try{const t=await getTafsir(s,a);try{localStorage.setItem(key,t)}catch{}return t}
  catch(e){try{const t=localStorage.getItem(key);if(t)return t}catch{}throw e}
}

export async function getAyahPage(surah:number,ayah:number):Promise<number>{
  const key=`wahy:ayahpage:v1:${surah}:${ayah}`;
  try{const saved=Number(localStorage.getItem(key));if(saved)return saved}catch{}
  const {page}=await get<{page:number}>(`ayah/${surah}:${ayah}/quran-uthmani`);
  try{localStorage.setItem(key,String(page))}catch{}
  return page;
}
