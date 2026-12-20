const shell = "tv-shell-REVISION";
const images = "tv-slides-v1";
const files = ["/", "/manifest.webmanifest", "/icon-192.png", "/icon-512.png"];
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(shell);
      await cache.addAll(
        files.map((path) => new Request(path, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("tv-shell-") && key !== shell)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  const req = e.request,
    u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin) return;
  const path = u.pathname === "/index.html" ? "/" : u.pathname;
  if (files.includes(path)) {
    e.respondWith(
      caches.open(shell).then(async (c) => (await c.match(path)) || fetch(req)),
    );
  } else if (/^\/pics\/\d{4}\.webp$/.test(path)) {
    e.respondWith(
      (async () => {
        const cache = await caches.open(images);
        const hit = await cache.match(path);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok && res.headers.get("Content-Type")?.includes("image/webp"))
          await cache.put(path, res.clone()).catch(() => {});
        return res;
      })(),
    );
  }
});
