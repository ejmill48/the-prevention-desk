/*
 * The Prevention Desk — root service worker (install cure packet,
 * Oct 23, 2026). Deliberately minimal, and the minimality IS the
 * safety case: this worker exists so the origin carries an ACTIVE
 * service worker for installability on every Chrome build, and to
 * give a navigation that fails offline a branded fallback instead of
 * a browser error page. It caches NOTHING and intercepts NOTHING
 * except top-level navigations:
 *
 *   - Non-navigation requests (API calls, scripts, styles, images,
 *     media, the /app/ artifact's own traffic): no respondWith at
 *     all — the browser handles them exactly as if no worker existed.
 *   - Navigations: network-first, untouched response. Only when the
 *     network itself fails (offline) does the worker answer, with a
 *     small self-contained offline page.
 *
 * No precache, no runtime cache, no stale content risk: every byte a
 * member sees still comes from the network or the browser's own HTTP
 * cache, exactly as before this worker shipped.
 */
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // No caches are ever opened by this worker; clear any that an
      // earlier experiment might have left behind, then take control.
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

const OFFLINE_PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Prevention Desk — offline</title>
<style>
  body { margin:0; min-height:100vh; display:grid; place-items:center;
    background:#0c0e12; color:#f2efe8; font-family:system-ui, sans-serif; }
  main { max-width:26rem; padding:2rem; text-align:center; }
  h1 { font-size:1.25rem; margin:0 0 .5rem; }
  p { color:#b9bec7; line-height:1.55; margin:0 0 1.25rem; }
  button { background:#b3271e; color:#fff; border:0; border-radius:999px;
    padding:.7rem 1.6rem; font-size:1rem; cursor:pointer; }
</style></head>
<body><main>
  <h1>🚒 You're offline</h1>
  <p>The Prevention Desk needs a connection for this page. Your place is
  saved — reconnect and reload, and you'll pick up right where you left off.</p>
  <button onclick="location.reload()">Reload</button>
</main></body></html>`;

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  event.respondWith(
    (async () => {
      try {
        return await fetch(request);
      } catch {
        return new Response(OFFLINE_PAGE, {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }
    })(),
  );
});
