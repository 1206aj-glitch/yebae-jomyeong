// 예배 조명: 한 번 연 화면을 기억해 두었다가 인터넷이 느리거나 끊겨도 열리게 합니다.
const C="jomyeong-v3";
const CORE=["./","./index.html","./manifest.json","./icon-192.png","./icon-512.png","https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js"];
self.addEventListener("install",e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{}))))) });
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET") return;
  if(u.origin!==location.origin && u.host!=="cdn.jsdelivr.net") return;
  e.respondWith((async()=>{
    const cache=await caches.open(C);
    try{
      const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort(),4000);
      const same=u.origin===location.origin;
      const r=same?await fetch(e.request.url,{cache:"no-cache",signal:ctl.signal}):await fetch(e.request,{signal:ctl.signal}); clearTimeout(t);
      if(r.ok) cache.put(e.request,r.clone());
      return r;
    }catch(err){
      return (await cache.match(e.request,{ignoreSearch:true})) || (await cache.match("./index.html")) || Response.error();
    }
  })());
});
