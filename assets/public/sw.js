const STATIC_CACHE = 'wide-v3-static-v1';

const ASSETS = [
  './',
  './index.html',
  './app.html',
  './manifest.json',
  './css/style.css',
  './css/flexypos.css',
  './css/all.min.css',
  './js/flexypos.js',
  './js/config/env.js',
  './js/services/supabase-client.js',
  './js/services/migration-service.js',
  './js/app.js',
  './js/database.js',
  './js/auth.js',
  './js/utils/helpers.js',
  './js/utils/business-config.js',
  './js/utils/drafts.js',
  './js/utils/facture.js',
  './js/utils/import_products.js',
  './js/printers/escpos-encoder.js',
  './js/printers/printer-manager.js',
  './js/modules/dashboard.js',
  './js/modules/sales.js',
  './js/modules/credits.js',
  './js/modules/products.js',
  './js/modules/clients.js',
  './js/modules/reports.js',
  './js/modules/admin.js',
  './js/modules/printers.js',
  './js/modules/notifications.js',
  './js/modules/stock.js',
  './assets/images/logo.png',
  './assets/icons/icon-512.png',
  './assets/icons/pwa-192.png',
  './assets/icons/pwa-512.png',
  './js/libs/chart.min.js',
  './js/libs/jspdf.min.js',
  './js/libs/jspdf.plugin.autotable.min.js',
  './js/libs/jsbarcode.min.js',
  './js/libs/html2pdf.bundle.min.js',
  './webfonts/fa-solid-900.woff2',
  './webfonts/fa-regular-400.woff2',
  './webfonts/fa-brands-400.woff2'
];

const CACHE_URLS = [...new Set(ASSETS.map((path) => new URL(path, self.location.href).toString()))];

function isIgnoredRemote(url) {
  return (
    url.hostname.includes('supabase.co') ||
    url.hostname.includes('supabase.in') ||
    url.hostname.includes('fonts.googleapis.com') ||
    url.hostname.includes('cdnjs.cloudflare.com') ||
    url.hostname.includes('cdn.jsdelivr.net')
  );
}

async function cacheFirst(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response && response.status === 200 && response.type !== 'opaque') {
      const cache = await caches.open(STATIC_CACHE);
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    if (request.mode === 'navigate') {
      return (
        (await caches.match('./app.html', { ignoreSearch: true })) ||
        (await caches.match('./index.html', { ignoreSearch: true }))
      );
    }

    return caches.match(request, { ignoreSearch: true });
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) =>
      Promise.allSettled(CACHE_URLS.map((url) => cache.add(url)))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== STATIC_CACHE).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (isIgnoredRemote(url)) return;
  if (url.origin !== self.location.origin) return;

  event.respondWith(cacheFirst(event.request));
});
