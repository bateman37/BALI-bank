/* Cambia la revisión al publicar archivos nuevos. No toca otras apps del mismo dominio. */
const base=self.registration.scope;
const prefix='bali-shell-'+new URL(base).pathname+'@';
const version=prefix+'0.9.0.4';
const files=['index.html','manifest.webmanifest','style.css','app.js','bank.js','art.js','island.svg','coin.svg','icon-192.png','icon-512.png','icon-180.png','nunito-400.woff','nunito-700.woff'];
const urls=files.map(f=>new URL(f,base).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);url.search='';url.hash='';
 const key=url.href===base?urls[0]:url.href;
 if(!urls.includes(key))return;
 event.respondWith((async()=>{
   const cache=await caches.open(version);
   const item=await cache.match(key);
   if(item)return item;
   const res=await fetch(event.request);
   if(res.ok)await cache.put(key,res.clone());
   return res;
 })());
});
