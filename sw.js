// Newest version when there's signal, the saved copy when there isn't.
const C = "rt-2", FONT = /fonts\.(googleapis|gstatic)\.com$/;
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["./", "style.css", "names.css", "store.js", "app-1.js", "app-2.js"]))) });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url), mine = u.origin === location.origin;
  if (e.request.method !== "GET" || !mine && !FONT.test(u.hostname)) return;
  e.respondWith((async () => {
    const c = await caches.open(C), hit = await c.match(e.request, { ignoreSearch: mine });
    const net = fetch(e.request, mine ? { cache: "no-cache" } : {}).then(r => { if (r.ok || r.type === "opaque") c.put(e.request, r.clone()); return r });
    if (!mine && hit) { net.catch(() => {}); return hit }
    if (!hit) return net;
    return Promise.race([net.catch(() => hit), new Promise(r => setTimeout(r, 3000, hit))]);
  })());
});
