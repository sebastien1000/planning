self.addEventListener('install', e=>{self.skipWaiting();e.waitUntil(caches.open('salon-mvp-v1').then(c=>c.addAll(['./','./index.html','./manifest.json'])))});
self.addEventListener('fetch', e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))})
