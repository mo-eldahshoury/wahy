/* Wahy offline cache */
const VERSION='wahy-v11',QUL='wahy-qul-v2',SHELL=`${VERSION}-shell`,DATA='wahy-quran-data';
const ROUTES=['/','/quran','/tafsir','/adhkar','/prayer-times','/qibla','/hadith','/settings','/notifications'];
const ASSETS=['/fonts/UthmanicHafs.woff2','/logo-wahy.png','/apple-icon.png','/manifest.json','/icons/icon-192.png','/icons/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(SHELL);
  const add=async url=>{const r=await fetch(url);if(!r.ok)return '';await cache.put(url,r.clone());return ROUTES.includes(url)?r.text():''};
  const pages=await Promise.allSettled([...ROUTES,...ASSETS].map(add));
  const chunks=new Set(pages.flatMap(p=>p.status==='fulfilled'?p.value.match(/\/_next\/static\/[^"'\\\s)]+\.(?:js|css|woff2)/g)||[]:[]));
  await Promise.allSettled([...chunks].map(u=>cache.add(u)));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('wahy-')&&k!==SHELL&&k!==DATA&&k!==QUL).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
const networkFirst=async(req,name)=>{
  const cache=await caches.open(name);
  try{const r=await fetch(req);if(r.ok)await cache.put(req,r.clone());return r}
  catch{return await cache.match(req)||Response.error()}
};
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  const url=new URL(req.url),path=url.pathname;
  if(url.hostname==='api.alquran.cloud'||(url.hostname==='cdn.jsdelivr.net'&&url.pathname.includes('/hadith-api@'))){event.respondWith(networkFirst(req,DATA));return}
  if(url.origin!==self.location.origin)return;
  if(/\.(zip|bz2|gz)$/.test(path))return; // الأرشيفات لا تُخزن أبدًا
  if(path.startsWith('/qul/')){event.respondWith((async()=>{
    const cache=await caches.open(QUL),hit=await cache.match(req);
    if(hit)return hit;
    const r=await fetch(req);if(r.ok)await cache.put(req,r.clone());return r;
  })());return}
  if(path.startsWith('/api/')){event.respondWith(networkFirst(req,DATA));return}
  if(req.mode==='navigate'){event.respondWith((async()=>{
    const cache=await caches.open(SHELL);
    try{const r=await fetch(req);if(r.ok)await cache.put(req,r.clone());return r}
    catch{
      // never serve another route (e.g. the home page) under this URL
      return await cache.match(req)||await cache.match(path,{ignoreSearch:true})||new Response('<html lang="ar" dir="rtl"><meta charset="utf-8"><title>وحي</title><body style="font-family:system-ui;background:#1e1414;color:#faf5f3;padding:3rem;text-align:center"><p>هذه الصفحة غير محفوظة للعمل دون اتصال.</p><a style="color:#dfb96a" href="/quran?page=1">افتح المصحف</a></body></html>',{headers:{'Content-Type':'text/html;charset=utf-8'}});
    }
  })());return}
  if(path.startsWith('/_next/static/')||/\.(woff2?|css|js|png|svg|json)$/.test(path)){event.respondWith((async()=>{
    const cache=await caches.open(SHELL),old=await cache.match(req);
    const fresh=fetch(req).then(r=>{if(r.ok)cache.put(req,r.clone());return r}).catch(()=>null);
    return old||await fresh||Response.error();
  })())}
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const url=new URL(event.notification.data?.url||'/',self.location.origin).href;
  event.waitUntil((async()=>{
    const [client]=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    if(client){try{await client.focus();await client.navigate(url);return}catch{}}
    await self.clients.openWindow(url);
  })());
});
// كل صفحات المصحف للعمل دون اتصال، على دفعات
self.addEventListener('message',event=>{
  if(event.data!=='precache-qul')return;
  event.waitUntil((async()=>{
    const cache=await caches.open(QUL);
    const have=new Set((await cache.keys()).map(r=>new URL(r.url).pathname));
    const urls=['/qul/manifest.json',...Array.from({length:604},(_,i)=>`/qul/pages/${i+1}.json`)].filter(u=>!have.has(u));
    for(let i=0;i<urls.length;i+=12)await Promise.allSettled(urls.slice(i,i+12).map(u=>cache.add(u)));
  })());
});
// جاهز لربط Web Push لاحقًا
self.addEventListener('push',event=>{
  const d=event.data?.json()??{};
  event.waitUntil(self.registration.showNotification(d.title||'وحي',{body:d.body,tag:d.tag,data:{url:d.url||'/'},icon:'/icons/icon-192.png',dir:'rtl',lang:'ar'}));
});
