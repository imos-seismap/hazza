// تطبيق «هزة أرضية» للمواطنين - غيّر رقم النسخة كل ما ترفع تعديل
const VERSION = "hazza-v2.6.3";
// «الجديد بهالتحديث» اللي يطلع بنافذة التحديث، عدّله ويّا كل تحديث
const NOTES = ["✓ علامة «معلومات مؤكدة» على الهزة بعد اعتماد نتائج التحليل", "⚡ تحميل أسرع لصور التقارير", "📈 تجهيز التطبيق لأعداد كبيرة من المستخدمين"];
const META = "hazza-meta";
const CORE = ['./', 'index.html', 'config.js', 'push-config.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'badge-96.png',
  'img/org.png', 'img/imos.png', 'img/alert-s1.mp3', 'img/alert-s4.mp3', 'img/alert-s10.mp3', 'fonts/cairo-500-1.woff2', 'fonts/cairo-700-1.woff2', 'fonts/cairo-900-1.woff2'];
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
  // قائمة الهزات: من الشبكة دائماً، والنسخة المحفوظة فقط إذا ماكو نت
  if (u.origin === location.origin && /\/feed\.json$/.test(u.pathname)) {
    e.respondWith(fetch(req, { cache: "no-store" }).then(r => { if (r.ok) { const cl = r.clone(); caches.open(META).then(c => c.put("feed", cl)); } return r; }).catch(() => caches.open(META).then(c => c.match("feed")).then(h => h || Response.error())));
    return;
  }
  // صور التقارير: تنحفظ بالتلفون حتى تفتح بدون نت
  if ((/googleusercontent\.com$/.test(u.hostname) && u.pathname.startsWith("/d/")) || (u.hostname === "raw.githubusercontent.com" && /\/r\/[^/]+\.jpg$/.test(u.pathname)) || (u.hostname === "cdn.jsdelivr.net" && /\/r\/[^/]+\.jpg$/.test(u.pathname))) {
    e.respondWith(caches.open(IMG).then(async c => { const hit = await c.match(req); if (hit && !(req.mode === "cors" && hit.type === "opaque")) return hit;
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
  const strong = d.strong === "1";
  // التطبيق مفتوح؟ نبلغه حتى يعرض التنبيه داخل التطبيق بالصوت
  if (d.id && d.type !== "test") e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => cs.forEach(c => c.postMessage({ alert: { id: d.id, link, strong } }))));
  e.waitUntil((async () => {
    let pf = { vib: true }; try { const c = await caches.open(META), r = await c.match("prefs"); if (r) pf = Object.assign(pf, await r.json()); } catch (_) {}
    let t = title, opt = { body, icon: "icon-192.png", badge: "badge-96.png", tag: "q-" + (d.id || Date.now()), renotify: true, dir: "rtl", lang: "ar", vibrate: [700, 120, 160, 80, 160, 80, 160], data: { link, q: d.id || "" } };
    if (/^[A-Za-z]/.test(t)) { opt.dir = "ltr"; opt.lang = "en"; }
    if (strong) {
      // هزة قوية: اهتزاز أطول، ويبقى الإشعار على الشاشة، وزرّين
      let m = ""; try { m = JSON.parse(new URL(link, self.registration.scope).searchParams.get("qs") || "{}").m || ""; } catch (_) {}
      const en = /^[\s🧪:]*(Test:\s*)?Earthquake/.test(title);
      t = (/🧪/.test(title) ? "🧪 " : "") + (en ? "🔴 Strong earthquake: M" + m : "🔴 هزة قوية: " + m + " درجة");
      if (en) { opt.dir = "ltr"; opt.lang = "en"; }
      opt.requireInteraction = true;
      opt.vibrate = pf.vib === false ? [700, 120, 160, 80, 160, 80, 160] : [1200, 300, 1200, 300, 1200, 300, 1200];
      opt.actions = en ? [{ action: "open", title: "View details" }, { action: "safe", title: "💚 I'm safe" }] : [{ action: "open", title: "عرض التفاصيل" }, { action: "safe", title: "💚 أنا بخير" }];
    }
    await self.registration.showNotification(t, opt);
  })());
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const dd = e.notification.data || {}, safe = e.action === "safe";
  const u0 = new URL(dd.link || "./", self.registration.scope); if (safe) u0.searchParams.set("safe", "1");
  const url = u0.href;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope)) { if (dd.q) c.postMessage({ q: dd.q, link: dd.link || "", safe }); return c.focus(); }
    return clients.openWindow(url);
  }));
});

// نافذة التحديث تسأل عن رقم النسخة والجديد
self.addEventListener("message", e => { if (e.data && e.data.type === "ver" && e.source) e.source.postMessage({ ver: VERSION.replace(/^hazza-v/, ""), notes: NOTES }); });
