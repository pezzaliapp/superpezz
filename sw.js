// Permette di giocare anche senza rete. Cambia VERSIONE a ogni aggiornamento.
const VERSIONE='superpezz-22',FILE=["./", "lilita.woff2", "manifest.webmanifest", "blocks.webp", "bust.webp", "candy.webp", "castle.webp", "cloud0_day.webp", "cloud0_night.webp", "cloud0_sunset.webp", "cloud1_day.webp", "cloud1_night.webp", "cloud1_sunset.webp", "cloud2_day.webp", "cloud2_night.webp", "cloud2_sunset.webp", "far_day.webp", "far_night.webp", "far_sunset.webp", "fish.webp", "ground.webp", "hero.webp", "mid_day.webp", "mid_night.webp", "mid_sunset.webp", "near_day.webp", "near_night.webp", "near_sunset.webp", "well.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSIONE).then(c=>c.addAll(FILE.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('superpezz-')&&n!==VERSIONE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).catch(()=>caches.match('./')));
  else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
