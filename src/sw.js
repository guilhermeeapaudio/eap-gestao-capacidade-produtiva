const CACHE="eap-shell-v37";
const SHELL=["/","/app.css?v=12-1","/app.js?v=12-0","/manifest.webmanifest","/eap-icon.svg","/eap-app-icon-192.png","/eap-app-icon-512.png","/eap-login-cosmic-waves.png","/offline.html"];
self.addEventListener("install",event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",event=>{
  const request=event.request,url=new URL(request.url);if(request.method!=="GET"||url.origin!==location.origin)return;
  if(url.pathname.startsWith("/api/")){event.respondWith(fetch(request).catch(()=>new Response(JSON.stringify({error:"Sem conexão. As gravações permanecem bloqueadas até a sincronização."}),{status:503,headers:{"content-type":"application/json;charset=utf-8","cache-control":"no-store"}})));return;}
  if(request.mode==="navigate"){event.respondWith(fetch(request).then(response=>{const copy=response.clone();caches.open(CACHE).then(cache=>cache.put("/",copy));return response;}).catch(async()=>await caches.match("/")||await caches.match("/offline.html")));return;}
  event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(request,copy));}return response;})));
});
self.addEventListener("message",event=>{if(event.data?.type==="SKIP_WAITING")self.skipWaiting();});
