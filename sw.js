// Yalnızca telefon bildirimleri için. Sayfa önbelleğe alınmaz, panel her zaman güncel açılır.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  let m = {};
  try { m = e.data.json(); } catch {}
  // iPhone, bildirim göstermeyen uygulamanın iznini kaldırır: içerik okunamasa da bir bildirim gösterilir
  e.waitUntil(self.registration.showNotification(m.title || "Seni bekleyen soru var", { body: m.body || "", icon: "icons/icon-192.png", lang: "tr" }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const [open] = await self.clients.matchAll({ type: "window" });
    if (!open) return self.clients.openWindow("./#sorular");
    await open.focus();
    open.postMessage("sorular");
  })());
});
