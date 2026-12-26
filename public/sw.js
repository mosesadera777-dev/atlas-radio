/* Atlas Radio service worker.
 *
 * What it does:
 *  - Keeps the front page and its scripts so that the app opens offline.
 *  - Keeps the last pages the listener visited, each under its own address.
 *  - Remembers the last station lists so browsing still works offline.
 *
 * What it never does:
 *  - Touch audio/video, ranged requests, station logos or live streams.
 *  - Cache the Radio Browser click counter (/json/url/...).
 *  - Cache itself (/sw.js) or the now-playing service (/api/...).
 *  - Answer for the manifest while there is a connection: browsers learn from it
 *    that an installed app has a new icon.
 *
 * Bump VERSION when this file's behavior changes.
 */

const VERSION = "v3";
const SHELL_CACHE = `atlas-shell-${VERSION}`;
const PAGE_CACHE = `atlas-pages-${VERSION}`;
const API_CACHE = `atlas-api-${VERSION}`;

const NETWORK_TIMEOUT_MS = 4000;
const API_TIMEOUT_MS = 4000;
const API_MAX_ENTRIES = 80;
const PAGE_MAX_ENTRIES = 30;
const SHELL_MAX_ENTRIES = 300; // build files; those of older deployments fall out at the far end

const MANIFEST_KEY = "/__precache-manifest"; // remembers which assets belong to the current version
const STATIC_FILES = [
  "/manifest.webmanifest",
  "/icons/v2-icon-192.png",
  "/icons/v2-icon-512.png",
  "/icons/v2-apple-touch-icon.png",
];

// ---------------------------------------------------------------- install

/** Find the build's own files (scripts, styles, fonts) inside the app's HTML. */
function assetsInHtml(html) {
  const found = new Set();
  const re = /\/_next\/static\/[A-Za-z0-9_\-./%~]+?\.(?:js|css|woff2?)/g;
  let m;
  while ((m = re.exec(html)) !== null) found.add(m[0]);
  return [...found];
}

async function precache() {
  const cache = await caches.open(SHELL_CACHE);

  // The front page is what the app opens with.
  const shell = await fetch("/", { cache: "reload" });
  if (!shell.ok) throw new Error("Could not fetch the front page");
  const html = await shell.clone().text();
  await cache.put("/", shell);

  const assets = assetsInHtml(html);
  const wanted = [...assets, ...STATIC_FILES];

  // One missing file must not break the whole install.
  await Promise.all(
    wanted.map(async (url) => {
      try {
        const res = await fetch(url, { cache: "reload" });
        if (res.ok) await cache.put(url, res);
      } catch {
        /* cached later, the first time it is requested */
      }
    })
  );

  await cache.put(
    MANIFEST_KEY,
    new Response(JSON.stringify(assets), { headers: { "Content-Type": "application/json" } })
  );
}

self.addEventListener("install", (event) => {
  // No skipWaiting here: an open page keeps its own version until the
  // listener chooses to update, so the radio is never interrupted.
  event.waitUntil(precache());
});

// ---------------------------------------------------------------- activate

/** Remove caches from old versions, and old build files from this one. */
async function cleanUp() {
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((n) => n.startsWith("atlas-") && ![SHELL_CACHE, PAGE_CACHE, API_CACHE].includes(n))
      .map((n) => caches.delete(n))
  );

  const cache = await caches.open(SHELL_CACHE);
  const stored = await cache.match(MANIFEST_KEY);
  if (!stored) return;

  const current = new Set(await stored.json());
  const keep = new Set([...STATIC_FILES, "/", MANIFEST_KEY]);
  for (const req of await cache.keys()) {
    const path = new URL(req.url).pathname;
    if (isBuildFile(path) && !current.has(path) && !keep.has(path)) {
      // Files lazily loaded by an older build are dropped; they re-cache on demand.
      await cache.delete(req);
    }
  }
}

self.addEventListener("activate", (event) => {
  event.waitUntil(cleanUp().then(() => self.clients.claim()));
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

// ---------------------------------------------------------------- strategies

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

const OFFLINE_HTML =
  "<!doctype html><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'>" +
  "<title>Offline</title><body style='font-family:system-ui;background:#12100e;color:#f1ebe0;" +
  "display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px'>" +
  "<div><h1>No signal</h1><p>You are offline, and this page is not saved on your device yet. " +
  "Reload it when you are back.</p><p><a href='/' style='color:inherit'>Go to the front page</a></p></div>";

/** Drops the oldest entries above the limit. */
async function trim(cache, max, counts = () => true) {
  const keys = (await cache.keys()).filter((req) => counts(new URL(req.url).pathname));
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

const isBuildFile = (path) => path.startsWith("/_next/static/");

async function keepPage(path, res) {
  // Error pages (404 and so on) and the embedded player are not kept.
  if (!res.ok || res.redirected || path === "/embed") return;
  const copy = res.clone();
  const cache = await caches.open(path === "/" ? SHELL_CACHE : PAGE_CACHE);
  await cache.delete(path); // so that the newest visit is last in line
  await cache.put(path, copy);
  if (path !== "/") await trim(cache, PAGE_MAX_ENTRIES);
}

/** Pages: the network, or the saved copy when the network is slow or gone. */
async function handleNavigation(event) {
  const path = new URL(event.request.url).pathname; // campaign parameters do not make a new page
  const saved = await caches.match(path);
  const network = fetch(event.request);
  event.waitUntil(network.then((res) => keepPage(path, res)).catch(() => {}));
  try {
    // Without a saved copy, a slow answer is still the best one.
    return await (saved ? withTimeout(network, NETWORK_TIMEOUT_MS) : network);
  } catch {
    return saved || new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}

/** Build files never change under the same name, so saved copies win. */
async function cacheFirst(event) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(event.request);
  if (hit) return hit;
  const res = await fetch(event.request);
  if (res.ok) {
    const copy = res.clone();
    // Only build files give way. The front page and the icons are needed offline.
    event.waitUntil(cache.put(event.request, copy).then(() => trim(cache, SHELL_MAX_ENTRIES, isBuildFile)));
  }
  return res;
}

/** Station lists: fresh when the network is quick, the last copy when it is not. */
async function networkFirst(event) {
  const cache = await caches.open(API_CACHE);
  const cached = await cache.match(event.request);

  const network = fetch(event.request).then(async (res) => {
    if (res.ok) {
      await cache.put(event.request, res.clone());
      await trim(cache, API_MAX_ENTRIES);
    }
    return res;
  });

  if (!cached) return network; // nothing saved: just wait for the network

  event.waitUntil(network.catch(() => {})); // let it finish and refresh the copy
  try {
    return await withTimeout(network, API_TIMEOUT_MS);
  } catch {
    return cached;
  }
}

function isRadioBrowserApi(url) {
  return (
    url.hostname.endsWith(".api.radio-browser.info") &&
    url.pathname.startsWith("/json/") &&
    !url.pathname.startsWith("/json/url/") // the click counter must always reach the server
  );
}

// ---------------------------------------------------------------- routing

self.addEventListener("fetch", (event) => {
  const req = event.request;

  if (req.method !== "GET") return;
  // Never interfere with media, or with partial-content requests.
  if (req.destination === "audio" || req.destination === "video" || req.headers.has("range")) return;

  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname === "/sw.js" || url.pathname.startsWith("/api/")) return;

    if (req.mode === "navigate") {
      event.respondWith(handleNavigation(event));
      return;
    }
    if (url.pathname === "/manifest.webmanifest") {
      event.respondWith(fetch(req).catch(() => caches.match(req)));
      return;
    }
    if (isBuildFile(url.pathname) || url.pathname.startsWith("/icons/")) {
      event.respondWith(cacheFirst(event));
    }
    return; // anything else on our own site goes straight to the network
  }

  if (isRadioBrowserApi(url)) {
    event.respondWith(networkFirst(event));
  }
  // Everything else (live streams, station logos, other sites) is left alone.
});
