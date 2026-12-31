'use client';import { WahyLoader } from '@/components/WahyLoader';
import{useEffect,useState}from 'react';import{KEYS,readStorage,writeStorage,getSettings}from '@/lib/storage';import{useLocation,LocationPicker}from '@/features/location/useLocation';import{PRAYERS,nextPrayer,calculateCountdown}from './utils/calculateCountdown';import type{PrayerResponse}from './services/prayerApi';
export function PrayerWidget(){
  const[data,setData]=useState<PrayerResponse|null>(null),[error,setError]=useState(''),[now,setNow]=useState<Date|null>(null);
  const location=useLocation(),coords=location.place;
  useEffect(()=>{setNow(new Date());const id=setInterval(()=>setNow(new Date()),1000);return()=>clearInterval(id)},[]);
  const today=now?`${String(now.getDate()).padStart(2,'0')}-${String(now.getMonth()+1).padStart(2,'0')}-${now.getFullYear()}`:'';
  useEffect(()=>{
    if(!coords||!today)return;
    let live=true;setData(null);
    const[,month,year]=today.split('-'),method=getSettings().prayerMethod;
    const key=`wahy:prayer:v1:${coords.latitude.toFixed(2)},${coords.longitude.toFixed(2)}:${method}:${year}-${month}`;
    type Day=PrayerResponse&{date:{gregorian:{date:string}}};
    const show=(days:Day[])=>{const d=days.find(x=>x.date.gregorian.date===today);if(!d)throw Error();if(live){setData({timings:d.timings,date:d.date});setError('')}};
    fetch(`https://api.aladhan.com/v1/calendar/${year}/${Number(month)}?latitude=${coords.latitude}&longitude=${coords.longitude}&method=${method}`)
      .then(r=>{if(!r.ok)throw Error();return r.json()}).then(j=>{writeStorage(key,j.data);show(j.data)})
      .catch(()=>{try{show(readStorage<Day[]>(key,[]))}catch{if(live)setError('المواقيت غير محفوظة لهذا الموقع. اتصل بالإنترنت مرة واحدة.')}});
    return()=>{live=false};
  },[coords,today]);
  const next=data&&now?nextPrayer(data.timings,now):null;return <section className="wahy-card wahy-arch-banner space-y-6"><div><h2 className="text-2xl font-bold">{next?next.label:'أوقات الصلاة'}</h2><p className="muted text-xs mt-1">{coords?coords.label:'اختر موقعك لعرض المواقيت'}</p></div><LocationPicker location={location}/>{error&&<p role="alert" className="gold">{error}</p>}{coords&&!data&&!error&&<WahyLoader label="جارٍ تحميل المواقيت..."/>}{next&&<div className="text-4xl md:text-5xl font-bold gold tabular-nums" dir="ltr">{calculateCountdown(next.at,now!)}</div>}<div className="grid grid-cols-3 sm:grid-cols-6 gap-2">{PRAYERS.map(([key,label])=><div key={key} className={'rounded-xl p-3 text-center '+(next?.key===key?'text-white':'')} style={{background:next?.key===key?'var(--emerald)':'var(--subtle)'}}><p className="text-xs mb-2">{label}</p><strong dir="ltr" className="tabular-nums">{data?.timings[key]?.slice(0,5)??'--:--'}</strong></div>)}</div>{data&&<p className="text-xs muted">{data.date.hijri.day} {data.date.hijri.month.ar} {data.date.hijri.year} هـ · المواقيت تقديرية</p>}</section>}
