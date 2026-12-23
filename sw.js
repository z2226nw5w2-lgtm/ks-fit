'use strict';
const CACHE='ks-fit-app-v1.1.0';
const ASSETS=['./index.html','./manifest.webmanifest','./icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ks-fit-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).then(response=>{if(response.ok){const clone=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put('./index.html',clone)));}return response;}).catch(()=>caches.match('./index.html').then(r=>r||new Response('KS-Fit noch nicht offline verfügbar.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}}))));
    return;
  }
  if(ASSETS.some(x=>new URL(x,self.registration.scope).href===url.href))event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
});
