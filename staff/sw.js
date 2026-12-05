/* Trishna staff service worker – push notifications only (no offline caching, so updates are never stale) */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Trishna', body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Trishna Power Solution', {
    body: d.body || '', icon: new URL('icon-192.png', self.registration.scope).href, badge: new URL('icon-192.png', self.registration.scope).href,
    tag: d.tab || 'trishna', renotify: true, data: { tab: d.tab || '', url: d.url || self.registration.scope }, vibrate: [120, 60, 120]
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var d = e.notification.data || {};
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) { if (cs[i].url.indexOf(self.registration.scope) === 0) { cs[i].postMessage({ go: d.tab }); return cs[i].focus(); } }
    return self.clients.openWindow(self.registration.scope + (d.tab ? '#tab=' + d.tab : ''));
  }));
});
