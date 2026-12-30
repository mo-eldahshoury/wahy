/** Arabic Ibn Kathir, Quran.com tafsir resource 14. Server-only. */
export async function getArabicIbnKathir(surah:number,ayah:number):Promise<string>{
 if(!Number.isInteger(surah)||surah<1||surah>114||!Number.isInteger(ayah)||ayah<1||ayah>286)throw new Error('Invalid ayah');
 const url=`https://api.quran.com/api/v4/tafsirs/14/by_ayah/${surah}:${ayah}`;
 const response=await fetch(url,{next:{revalidate:86400}});
 if(!response.ok)throw new Error(`Arabic Ibn Kathir unavailable: ${response.status}`);
 const json:unknown=await response.json();
 const entry=(json as {tafsir?:{text?:unknown}})?.tafsir;
 if(typeof entry?.text!=='string'||!entry.text.trim())throw new Error('Missing Arabic tafsir');
 // API returns HTML. Convert to plain text rather than injecting untrusted markup.
 return entry.text.replace(/<br\s*\/?\s*>/gi,'\n').replace(/<\/p>/gi,'\n\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').trim();
}
