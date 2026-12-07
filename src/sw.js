const RELEASE = "__EAP_ASSET_VERSION__";
const CACHE_PREFIX = "eap-shell-";
const CACHE = CACHE_PREFIX + RELEASE;
const VERSIONED = path => path + (path.includes("?") ? "&" : "?") + "v=" + RELEASE;
const SHELL = [
  "/",
  VERSIONED("/app.css"),
  VERSIONED("/app.js"),
  VERSIONED("/manifest.webmanifest"),
  VERSIONED("/eap-icon.svg"),
  VERSIONED("/eap-app-icon-192.png"),
  VERSIONED("/eap-app-icon-512.png"),
  VERSIONED("/eap-login-cosmic-waves.png"),
  VERSIONED("/offline.html"),
];

async function put(cacheKey, response) {
  if (!response?.ok) return response;
  const cache = await caches.open(CACHE);
  await cache.put(cacheKey, response.clone());
  return response;
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL.map(url => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
    const clients = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    clients.forEach(client => client.postMessage({ type: "EAP_UPDATE_READY", release: RELEASE }));
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  if (url.pathname.startsWith("/api/")) {
    event.respondWith(fetch(request).catch(() => new Response(JSON.stringify({ error: "Sem conexão. As gravações permanecem bloqueadas até a sincronização." }), {
      status: 503,
      headers: { "content-type": "application/json;charset=utf-8", "cache-control": "no-store" },
    })));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(new Request(request, { cache: "no-store" }));
        return await put("/", response);
      } catch {
        return await caches.match("/") || await caches.match(VERSIONED("/offline.html"));
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      return await put(request, await fetch(new Request(request, { cache: "no-store" })));
    } catch {
      return new Response("Recurso indisponível sem conexão.", { status: 503, headers: { "content-type": "text/plain;charset=utf-8" } });
    }
  })());
});

self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});
