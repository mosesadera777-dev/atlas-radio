/* Atlas Radio service worker.
 *
 * What it does:
 *  - Keeps the app shell and its scripts so the app opens offline.
 *  - Remembers the last station lists so browsing still works offline.
 *
 * What it never does:
 *  - Touch audio/video, ranged requests, station logos or live streams.
 *  - Cache the Radio Browser click counter (/json/url/...).
 *  - Cache itself (/sw.js).
 *
 * Bump VERSION when this file's behaviour changes.
 */

const VERSION = "v1";
const SHELL_CACHE = `atlas-shell-${VERSION}`;
const API_CACHE = `atlas-api-${VERSION}`;

const NETWORK_TIMEOUT_MS = 4000;
const API_TIMEOUT_MS = 4000;
const API_MAX_ENTRIES = 80;

const MANIFEST_KEY = "/__precache-manifest"; // remembers which assets belong to the current version
const STATIC_FILES = [
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/apple-touch-icon.png",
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

  // The app is a single page, so its HTML is the shell for every address.
  const shell = await fetch("/", { cache: "reload" });
  if (!shell.ok) throw new Error("Could not fetch the app shell");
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
      .filter((n) => n.startsWith("atlas-") && n !== SHELL_CACHE && n !== API_CACHE)
      .map((n) => caches.delete(n))
  );

  const cache = await caches.open(SHELL_CACHE);
  const stored = await cache.match(MANIFEST_KEY);
  if (!stored) return;

  const current = new Set(await stored.json());
  const keep = new Set([...STATIC_FILES, "/", MANIFEST_KEY]);
  for (const req of await cache.keys()) {
    const path = new URL(req.url).pathname;
    if (path.startsWith("/_next/static/") && !current.has(path) && !keep.has(path)) {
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
  "<title>Offline</title><body style='font-family:system-ui;background:#020617;color:#e2e8f0;" +
  "display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px'>" +
  "<div><h1>You're offline</h1><p>Atlas Radio needs a connection the first time. " +
  "Reconnect and reload.</p></div>";

/** Pages: the network when it answers quickly, otherwise the saved shell. */
async function handleNavigation(event) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const res = await withTimeout(fetch(event.request), NETWORK_TIMEOUT_MS);
    // Keep the latest shell. Error pages (404 and so on) are not kept.
    if (res.ok) event.waitUntil(cache.put("/", res.clone()));
    return res;
  } catch {
    const shell = await cache.match("/");
    return (
      shell ||
      new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } })
    );
  }
}

/** Build files never change under the same name, so saved copies win. */
async function cacheFirst(event) {
  const cache = await caches.open(SHELL_CACHE);
  const hit = await cache.match(event.request);
  if (hit) return hit;
  const res = await fetch(event.request);
  if (res.ok) event.waitUntil(cache.put(event.request, res.clone()));
  return res;
}

async function trim(cache, max) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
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
    if (url.pathname === "/sw.js") return;

    if (req.mode === "navigate") {
      event.respondWith(handleNavigation(event));
      return;
    }
    if (
      url.pathname.startsWith("/_next/static/") ||
      url.pathname.startsWith("/icons/") ||
      url.pathname === "/manifest.webmanifest"
    ) {
      event.respondWith(cacheFirst(event));
    }
    return; // anything else on our own site goes straight to the network
  }

  if (isRadioBrowserApi(url)) {
    event.respondWith(networkFirst(event));
  }
  // Everything else (live streams, station logos, other sites) is left alone.
});
