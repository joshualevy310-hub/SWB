/* SWB service worker v3.4
 - ne supprime que les anciens caches SWB (préfixes swb- et se-), jamais ceux d'autres applis du même domaine
 - la page n'est mise en cache que si la réponse est une vraie page HTML (200) : une erreur 404/500 ne remplace jamais le jeu hors ligne
 - écritures en cache attendues (waitUntil) ; sons et images gardés au premier usage */
const V='swb-@@EMPREINTE@@', CORE=['supabase.js','591.supabase.js','./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','fonts/anton-400-latin.woff2','fonts/barlow-condensed-500-latin.woff2','fonts/barlow-condensed-600-latin.woff2','fonts/barlow-condensed-700-latin.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&/^(swb-|se-)/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request; if(r.method!=='GET') return; const u=new URL(r.url); if(u.origin!==location.origin) return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{ const ok=res.ok&&res.status===200&&(res.headers.get('content-type')||'').includes('text/html');
      if(ok){ const cp=res.clone(); e.waitUntil(caches.open(V).then(c=>c.put('index.html',cp))); } return res; })
      .catch(()=>caches.match('index.html').then(m=>m||caches.match('./'))));
    return; }
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{ if(res.ok&&res.status===200){ const cp=res.clone(); e.waitUntil(caches.open(V).then(c=>c.put(r,cp))); } return res; })));
});
