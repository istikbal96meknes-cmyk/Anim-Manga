const SHELL_CACHE='hibr-v15';
const DATA_CACHE='hibr-data-v1';
const IMG_CACHE='hibr-img-v1';
const OFF_CACHE='hibr-chapters-v1';
const KEEP=[SHELL_CACHE,DATA_CACHE,IMG_CACHE,OFF_CACHE];

const ASSETS=['./','./index.html','./catalog.json','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const API_HOSTS=['api.mangadex.org','api.jikan.moe'];
const IMG_HOSTS=['uploads.mangadex.org','wsrv.nl','s4.anilist.co','cdn.myanimelist.net'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(SHELL_CACHE).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>!KEEP.includes(k)).map(k=>caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.pathname.includes('/data/')||u.pathname.includes('/data-saver/')){
    e.respondWith(caches.open(OFF_CACHE).then(c=>c.match(e.request)).then(hit=>hit||fetch(e.request)));
    return;
  }
  if(u.origin===location.origin){
    e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok)caches.open(SHELL_CACHE).then(c=>c.put(e.request,r.clone()));return r;}).catch(()=>caches.match(e.request)));
    return;
  }
  if(API_HOSTS.includes(u.hostname)){
    e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok)caches.open(DATA_CACHE).then(c=>c.put(e.request,r.clone()));return r;}).catch(()=>caches.open(DATA_CACHE).then(c=>c.match(e.request))));
    return;
  }
  if(IMG_HOSTS.includes(u.hostname)){
    e.respondWith(caches.open(IMG_CACHE).then(c=>c.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}))));
  }
});
