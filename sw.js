'use strict';
const CACHE='ks-fit-app-v1.2.0';
const ASSETS=['./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
const entry=new URL('./index.html',self.registration.scope);
const base=new URL(self.registration.scope);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(x=>new Request(new URL(x,base),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ks-fit-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==base.origin)return;
  if(req.mode==='navigate'&&(url.pathname===base.pathname||url.pathname===entry.pathname)){
    event.respondWith(fetch(req,{cache:'no-cache'}).then(async response=>{if(response.ok&&response.headers.get('content-type')?.includes('text/html')&&new URL(response.url).origin===base.origin){const cache=await caches.open(CACHE);await cache.put(entry.href,response.clone()).catch(()=>{});}return response;}).catch(()=>caches.open(CACHE).then(c=>c.match(entry.href)).then(r=>r||new Response('KS-Fit noch nicht offline verfügbar.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}}))));
    return;
  }
  if(ASSETS.some(x=>new URL(x,base).href===url.href))event.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(cached=>cached||fetch(req)));
});
