/** Quran Foundation content API: English Ibn Kathir, resource 169. */
export async function getIbnKathir(surah: number, ayah: number): Promise<string> {
  const key = `${surah}:${ayah}`;
  const url = `https://apis.quran.foundation/content/api/v4/tafsirs/169/by_ayah/${key}`;
  const headers: Record<string,string> = { Accept: 'application/json' };
  if (process.env.QF_ACCESS_TOKEN) headers['x-auth-token'] = process.env.QF_ACCESS_TOKEN;
  if (process.env.QF_CLIENT_ID) headers['x-client-id'] = process.env.QF_CLIENT_ID;
  const response = await fetch(url, { headers, next: { revalidate: 86400 } });
  if (!response.ok) throw new Error(`Ibn Kathir unavailable (${response.status})`);
  const body: unknown = await response.json();
  if (!body || typeof body !== 'object' || !('tafsir' in body)) throw new Error('Invalid tafsir response');
  const entry = (body as {tafsir?: {text?:unknown}}).tafsir;
  if (typeof entry?.text !== 'string') throw new Error('Missing tafsir');
  return entry.text.replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim();
}
