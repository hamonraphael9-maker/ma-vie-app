const C='mv-v102';
const SHELL=['./','index.html','sync.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/ascend-180.png','icons/ascend-192.png','icons/ascend-512.png','ecole/','ecole/index.html','ecole/ecole.css','ecole/core.js','ecole/ui.js','ecole/manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 const own=u.origin===location.origin;
 const font=u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com';
 if(!own&&!font)return;
 if(own){
  // réseau d'abord : le code est à jour quand il y a du réseau ; si le réseau traîne plus de 3 s (métro, mauvaise 4G),
  // on ouvre la version en cache et la nouvelle version est rangée pour la prochaine ouverture ;
  // si GitHub Pages répond par une erreur (404/503 pendant une mise en ligne), on garde aussi la version en cache
  const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res});
  const cached=()=>caches.open(C).then(c=>c.match(r,{ignoreSearch:true}));
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(new Promise(ok=>{let done=false;const give=x=>{if(!done&&x){done=true;ok(x)}};
   const t=setTimeout(()=>cached().then(give),3000);
   net.then(res=>{clearTimeout(t);if(res&&res.ok)give(res);else cached().then(m=>give(m||res))},()=>{clearTimeout(t);cached().then(m=>{if(!done){done=true;ok(m||Response.error())}})});
  }));
  return;
 }
 e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>m);
  return m||net;
 })));
});
