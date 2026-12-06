/* referrer portal service worker — network-first, offline fallback from cache. Bump CACHE to force refresh. */
var CACHE='trishna-referrer-v14';
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('trishna-referrer-')===0&&k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  var ok=u.origin===location.origin||/(^|\.)(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);if(!ok)return;
  e.respondWith(fetch(r).then(function(res){if(res&&(res.ok||res.type==='opaque')){var c=res.clone();caches.open(CACHE).then(function(x){x.put(r,c);});}return res;}).catch(function(){return caches.match(r).then(function(m){return m||(r.mode==='navigate'?caches.match('./'):Response.error());});}));});
