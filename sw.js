const CACHE = "arena-rn-v12";
const ASSETS = ["./", "./index.html", "./config.js", "./lib/supabase.js", "./lib/leaflet.js", "./lib/leaflet.css",
  "./fonts/fonts-local.css", "./fonts/caveat-normal-600.woff2",
  "./fonts/fraunces-italic-600.woff2", "./fonts/fraunces-normal-600.woff2",
  "./fonts/fraunces-normal-900.woff2", "./icon.svg", "./manifest.webmanifest"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.hostname === "thumb.wikimedia.org") {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const res = await fetch(e.request);
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request))
  );
});
