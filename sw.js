/* Offline-stöd. Höj VERSION vid varje publicering: då hämtas alla filer på nytt som en hel uppsättning.
   Matchhistoriken ligger i localStorage och berörs aldrig härifrån. */
const VERSION="2.13.0",C="dart-app-"+VERSION,
 F=["./","index.html","js/i18n.js","js/board.js","fonts/barlow-condensed-latin-700-normal.woff2","fonts/barlow-condensed-latin-800-normal.woff2","fonts/barlow-condensed-latin-800-italic.woff2","js/engine.js","js/store.js","js/voice.js","js/sound.js","js/bot.js","js/stats.js","js/cup.js","js/turns.js","js/players.js","js/checkout.js","js/drills.js","js/train.js","js/share.js","js/cupview.js","js/caller.js","js/tvcfg.js","js/tv.js","js/app.js","privacy/","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"].concat(Array.from({length:16},(_,i)=>"tv/rost/"+(i+1)+".mp3"));
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()))});
/* Rör bara appens egna cachar: andra appar kan ligga på samma adress. */
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&(x==="dart-v1"||x.startsWith("dart-app-"))).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET"||!e.request.url.startsWith(self.registration.scope))return;
 if(/\/tv\/(?!rost\/)/.test(e.request.url)||/\/tv\//.test(e.request.referrer))return; /* TV-sidan ska alltid vara den senaste */
 e.respondWith(caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==="navigate"?c.match("index.html"):Response.error()))))});
