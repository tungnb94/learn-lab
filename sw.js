/* Quant Study Lab service worker: makes the site installable and readable offline.
   Pages, scripts and data: network first (fresh when online), cache when offline or slow.
   Figures, fonts and CDN libraries: cache first, refreshed in the background. */
const VERSION = "v2";
const PAGES = "pages-" + VERSION, ASSETS = "assets-" + VERSION;
const SHELL = ["./", "index.html", "css/styles.css", "js/store.js", "js/time.js", "js/app.js", "js/labs/finance-ml.js", "js/labs/convex-opt.js", "js/labs/rl-theory.js", "js/labs/hds.js", "data/index.js", "icon.svg", "manifest.webmanifest"];

self.addEventListener("install", (e) => {
  // precache.json (written by tools/make-precache.mjs) lists the study lab's own scripts and data, so every module works offline
  e.waitUntil((async () => {
    const c = await caches.open(PAGES);
    let extra = [];
    try { extra = await (await fetch("precache.json", { cache: "no-store" })).json(); } catch (err) {}
    await Promise.allSettled([...new Set([...SHELL, ...extra])].map((u) => c.add(u)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== PAGES && k !== ASSETS).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const storable = (r) => r && (r.status === 200 || r.type === "opaque");
async function put(name, req, res) { if (storable(res)) { const c = await caches.open(name); await c.put(req, res.clone()); } return res; }

async function networkFirst(req) {
  const cached = await caches.match(req, { ignoreSearch: req.mode === "navigate" });
  try {
    const ctl = new AbortController();
    const timer = cached ? setTimeout(() => ctl.abort(), 4000) : null;   // only give up early if we have something to show
    const res = await fetch(req, { signal: ctl.signal, cache: "no-cache" });   // revalidate with the server, so a new version shows at once
    if (timer) clearTimeout(timer);
    return await put(PAGES, req, res);
  } catch (err) {
    if (cached) return cached;
    if (req.mode === "navigate") { const home = await caches.match("./"); if (home && new URL(req.url).pathname === new URL("./", self.registration.scope).pathname) return home; }
    return new Response("<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><body style='font:16px system-ui;padding:2em'><h1>Offline</h1><p>This page has not been opened on this device yet, so there is no saved copy. Connect to the internet and open it once.</p><p><a href='" + self.registration.scope + "'>Back to Quant Study Lab</a></p>", { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}
async function cacheFirst(req, e) {
  const cached = await caches.match(req);
  const fresh = fetch(req).then((res) => put(ASSETS, req, res)).catch(() => null);
  if (cached) { e.waitUntil(fresh); return cached; }
  return (await fresh) || Response.error();
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  if (url.pathname.startsWith("/api/")) return;                            // the helper on your computer (questions, notes): never cache
  const same = url.origin === self.location.origin;
  if (same && /\.pdf$/i.test(url.pathname)) return;                       // large download, leave to the browser
  const asset = !same || /\.(svg|png|jpg|jpeg|webp|woff2?|ttf)$/i.test(url.pathname) || /\/katex\//.test(url.pathname);
  e.respondWith(asset ? cacheFirst(req, e) : networkFirst(req));
});
