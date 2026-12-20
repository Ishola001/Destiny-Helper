// Destiny Helper offline support. Change VERSION whenever you upload a new index.html.
const VERSION = "dh-v62-pagination-notifications-stability";
const CORE = ["./", "./index.html", "./questions-2015.js", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  // Cache each file on its own so one missing file can never stop the whole app from installing offline.
  e.waitUntil(caches.open(VERSION).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms)); }

async function networkFirst(req) {
  const cache = await caches.open(VERSION);
  try {
    const res = await Promise.race([fetch(req), timeout(2500)]);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch {
    return (await cache.match(req, { ignoreSearch: true })) || (await cache.match("./index.html")) || Response.error();
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
  return res;
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Firebase code files: store on first online visit, then reuse offline
  const cdnHosts = ["cdn.jsdelivr.net", "cdnjs.cloudflare.com", "esm.sh"];
  if ((url.hostname === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/")) || cdnHosts.includes(url.hostname)) {
    e.respondWith(cacheFirst(req));
    return;
  }
  // Live database / sign-in traffic: never touch (Firebase handles its own offline cache)
  if (url.origin !== location.origin) return;
  // The app itself
  e.respondWith(networkFirst(req));
});


// Display server-originated Web Push notifications when the app is in the background.
self.addEventListener("push", (event) => {
  let data = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = { body: event.data?.text() || "" }; }
  const title = data.title || "Destiny Helper";
  const options = {
    body: data.body || data.text || "You have a new notification.",
    icon: "./icon-192.png",
    badge: "./icon-192.png",
    data: data.data || data.target || {},
    tag: data.tag || "destiny-helper"
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const raw = event.notification.data || {};
  // The page stores { target: {...} }; server push payloads may send the target directly.
  const target = (raw.target && typeof raw.target === "object") ? raw.target : raw;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client && client.url.startsWith(self.registration.scope)) {
        await client.focus();
        if (target.view) client.postMessage({ type: "DH_NOTIFICATION_CLICK", target });
        return;
      }
    }
    const url = new URL("./", self.registration.scope);
    if (target.view) url.hash = target.view;
    url.searchParams.set("dhNotification", JSON.stringify(target));
    await self.clients.openWindow(url.toString());
  })());
});
