// Yalnızca telefon bildirimleri için. Sayfa önbelleğe alınmaz, panel her zaman güncel açılır.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

async function show(m) {
  // Hatırlatma bekleyen bütün soruları kapsar: ekranda kalan eski bildirimler üst üste birikmesin
  const old = m.all ? await self.registration.getNotifications().catch(() => []) : [];
  await self.registration.showNotification(m.title || "Seni bekleyen soru var", { body: m.body || "", icon: "icons/icon-192.png", lang: "tr", data: { ids: m.ids } });
  old.forEach((n) => n.close());
}
self.addEventListener("push", (e) => {
  let m = {};
  try { m = e.data.json(); } catch {}
  e.waitUntil(Promise.all([
    // iPhone, bildirim göstermeyen uygulamanın iznini kaldırır: içerik okunamasa da bir bildirim gösterilir
    show(m),
    // Ana ekran simgesindeki sayı; desteklemeyen tarayıcıda atlanır
    Number.isInteger(m.badge) ? self.navigator.setAppBadge?.(m.badge)?.catch(() => {}) : null,
    // Açık duran panel, bildirime dokunulmasa da listeyi yenilesin
    self.clients.matchAll({ type: "window" }).then((open) => open.forEach((c) => c.postMessage("yeni"))),
  ]));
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
