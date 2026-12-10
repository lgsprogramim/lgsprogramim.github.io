const SURUM = "lgs-v6";
const DOSYALAR = ["./", "index.html", "style.css", "lgs-veri.js", "plan.js", "lisans.js", "ek.js", "app.js", "manifest.webmanifest", "gizlilik.html", "ikon/ikon-192.png", "ikon/ikon-512.png", "ikon/maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(SURUM).then(c => c.put(e.request, k)); return r; }).catch(() => caches.match(e.request)));
});
