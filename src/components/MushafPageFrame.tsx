'use client';
import { useState } from 'react';

export type MushafAyah = { number: number; text: string; id?: string };
export type MushafPageFrameProps = {
  surahName: string;
  surahId: number;
  juz?: number;
  page?: number;
  ayahs: MushafAyah[];
  onAyahSelect?: (ayah: MushafAyah) => void;
  onPlayAyah?: (ayah: MushafAyah) => void;
  onOpenTafsir?: (ayah: MushafAyah) => void;
  onPrevious?: () => void;
  onNext?: () => void;
  hasPrevious?: boolean;
  hasNext?: boolean;
};
export default function MushafPageFrame({ surahName, surahId, juz, page, ayahs, onAyahSelect, onPlayAyah, onOpenTafsir, onPrevious, onNext, hasPrevious = true, hasNext = true }: MushafPageFrameProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const current = ayahs.find(a => a.number === selected);
  return <section aria-label={`صفحة مصحف سورة ${surahName}`} dir="rtl">
    <article className="madinah-frame">
      <header className="madinah-running-header"><span>سورة {surahName}</span><span>{juz != null ? `الجزء ${juz}` : ''}{page != null ? ` · الصفحة ${page}` : ''}</span></header>
      <div className="madinah-surah-banner">۞ سُورَةُ {surahName} ۞</div>
      {surahId !== 9 && <p className="madinah-basmalah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>}
      <div className="madinah-text">{ayahs.map(ayah => <span key={ayah.id ?? ayah.number} className="madinah-ayah" data-selected={selected === ayah.number} role="button" tabIndex={0} aria-label={`الآية ${ayah.number}`} onClick={() => { setSelected(ayah.number); onAyahSelect?.(ayah); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelected(ayah.number); onAyahSelect?.(ayah); } }}>{ayah.text} <span className="madinah-ayah-marker" aria-hidden="true">﴿{ayah.number.toLocaleString('ar-EG')}﴾</span>{' '}</span>)}</div>
      {current && <nav aria-label="إجراءات الآية" style={{display:'flex',gap:12,justifyContent:'center',marginTop:24}}><button type="button" onClick={() => onPlayAyah?.(current)}>استماع</button><button type="button" onClick={() => onOpenTafsir?.(current)}>التفسير</button></nav>}
    </article>
    <nav className="madinah-controls" aria-label="التنقل بين الصفحات"><button type="button" disabled={!hasPrevious} onClick={onPrevious}>السابقة</button><button type="button" disabled={!hasNext} onClick={onNext}>التالية</button></nav>
  </section>;
}
