/* ZF Coaching service worker.
   It exists so the app can be installed, and it deliberately caches nothing:
   every request goes to the network and the response is passed straight back.
   A stale cached screen in a coaching app is worse than a slow one. */
// skipWaiting has to finish inside the install event: without waitUntil the
// browser can finish installing first and leave the new worker waiting for a
// moment that may never come.
self.addEventListener('install', function (event) { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', function (event) { event.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(fetch(event.request));
});

/* Reminders: a push wakes the worker, which shows one notification. The reminder
   itself is read in the app, so the notification never carries client data.
   A worker has no localStorage and no dictionary, so the page hands it the
   reader's language and it keeps that; the words are chosen here. */
// Which build of the worker is running: the page can ask, which is how a
// takeover is measured instead of guessed.
var BUILD = '2026-12-15-c';
var LANG_URL = '/zf-lang';
var WORDS = {
  ar: { title: '\u062a\u0630\u0643\u064a\u0631 \u0645\u0646 \u0645\u062f\u0631\u0628\u0643', body: '\u0627\u0641\u062a\u062d ZF Coaching \u0644\u062a\u0639\u0631\u0641 \u0645\u0627 \u0647\u0648.' },
  en: { title: 'Reminder from your coach', body: 'Open ZF Coaching to see what it is.' }
};
function readLang() {
  return caches.open('zf-prefs')
    .then(function (cache) { return cache.match(LANG_URL); })
    .then(function (hit) { return hit ? hit.text() : ''; })
    .then(function (value) { return value === 'en' ? 'en' : 'ar'; })
    .catch(function () { return 'ar'; });
}
self.addEventListener('message', function (event) {
  var data = event.data || {};
  // A waiting worker only reads the language if the page talks to it, and a
  // worker that waits while an old tab is open keeps the old words. Take over.
  if (data.type === 'SKIP_WAITING') { event.waitUntil(self.skipWaiting()); return; }
  if (data.type === 'zf-version') { if (event.source) event.source.postMessage({ type: 'zf-version', version: BUILD }); return; }
  if (data.type !== 'zf-lang' || (data.lang !== 'ar' && data.lang !== 'en')) return;
  event.waitUntil(caches.open('zf-prefs').then(function (cache) {
    return cache.put(LANG_URL, new Response(data.lang));
  }));
});
self.addEventListener('push', function (event) {
  event.waitUntil(readLang().then(function (lang) {
    var words = WORDS[lang] || WORDS.ar;
    return self.registration.showNotification(words.title, {
      body: words.body,
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: 'zf-reminder',
      data: { url: '/' }
    });
  }));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if ('focus' in list[i]) return list[i].focus();
    }
    return self.clients.openWindow('/');
  }));
});
