// تطبيق «هزة أرضية» للمواطنين - غيّر رقم النسخة كل ما ترفع تعديل
const VERSION = "hazza-v2.2.0";
// «الجديد بهالتحديث» اللي يطلع بنافذة التحديث، عدّله ويّا كل تحديث
const NOTES = ["📚 رسوم متحركة في قسم «تعلّم» تشرح البؤرة ومركز الهزة", "〰️ موضوع جديد: موجتا P و S وكيف تنتقل الهزة", "إصلاح ظهور نافذة التحديث مرتين"];
const META = "hazza-meta";
const CORE = ['./', 'index.html', 'config.js', 'push-config.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'badge-96.png',
  'img/org.png', 'img/imos.png', 'fonts/cairo-500-1.woff2', 'fonts/cairo-700-1.woff2', 'fonts/cairo-900-1.woff2'];
const IMG = "hazza-img";
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(f => fetch(f, { cache: "reload" }).then(r => r.ok && c.put(f, r)).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSION && n !== IMG && n !== META).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const u = new URL(req.url);
  // صور التقارير: تنحفظ بالتلفون حتى تفتح بدون نت
  if (/googleusercontent\.com$/.test(u.hostname) && u.pathname.startsWith("/d/")) {
    e.respondWith(caches.open(IMG).then(async c => { const hit = await c.match(req); if (hit) return hit;
      try { const r = await fetch(req); if (r.ok || r.type === "opaque") { c.put(req, r.clone()); c.keys().then(ks => { if (ks.length > 40) c.delete(ks[0]); }); } return r; } catch (x) { return Response.error(); } }));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req, { cache: "no-store" }).then(r => { if (r.ok) c.put(req.url.split("?")[0], r.clone()); return r; }).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    const r = await net;
    return r || (req.mode === "navigate" ? c.match("index.html") : Response.error());
  }));
});
// إشعار تقرير هزة: يطلع حتى لو التطبيق مسكّر، ومن ينضغط يفتح صفحة الهزة
self.addEventListener("push", e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (_) {}
  const d = j.data || {}, n = j.notification || {};
  const title = d.title || n.title || "تقرير هزة أرضية";
  const body = d.body || n.body || "";
  const link = d.link || "./";
  // نسجل الإشعارات اللي وصلت حتى التطبيق يكشف الإشعار الضايع
  if (d.id && d.type !== "test") e.waitUntil(caches.open(META).then(async c => { let a = []; try { const r = await c.match("rcv"); if (r) a = await r.json(); } catch (_) {} if (!a.includes(d.id)) { a.push(d.id); a = a.slice(-100); } await c.put("rcv", new Response(JSON.stringify(a), { headers: { "Content-Type": "application/json" } })); }));
  e.waitUntil(self.registration.showNotification(title, { body, icon: "icon-192.png", badge: "badge-96.png", tag: "q-" + (d.id || Date.now()), renotify: true, dir: "rtl", lang: "ar",
    vibrate: [700, 120, 160, 80, 160, 80, 160], data: { link, q: d.id || "" } }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const dd = e.notification.data || {}, url = new URL(dd.link || "./", self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope)) { if (dd.q) c.postMessage({ q: dd.q }); return c.focus(); }
    return clients.openWindow(url);
  }));
});

// نافذة التحديث تسأل عن رقم النسخة والجديد
self.addEventListener("message", e => { if (e.data && e.data.type === "ver" && e.source) e.source.postMessage({ ver: VERSION.replace(/^hazza-v/, ""), notes: NOTES }); });
