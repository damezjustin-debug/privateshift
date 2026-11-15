const APP_CACHE = 'privateshift-app-v10';
const CDN_CACHE = 'privateshift-cdn-v1';
const LIB_CACHE = 'privateshift-libs-v1';

const APP_SHELL = [
  '/',
  '/index.html',
  '/icon.png',
  '/manifest.json',
  '/path@privateshift.js',
  '/plugin/retsae@gge.privateshift.js',
  '/plugin/bg-cook.js',
  '/plugin/js-vectoria.js',
  '/plugin/js-vidtoaudio-lib.js',
  '/plugin/js-noizesly.js'
];

const CDN_PRECACHE = [
  'https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
  'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
  'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js',
  'https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js',
  'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
  'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
  'https://cdn.jsdelivr.net/npm/marked@11.1.1/marked.min.js',
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js',
  'https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.js',
  'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js',
  'https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js',
  'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
  'https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css'
];

const NO_CACHE_HOSTS = /googletagmanager\.com|google-analytics\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|quarrelsomebitter\.com/i;
const CDN_HOSTS = /cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com/i;

function isArticleRequest(url) {
  if (url.searchParams.get('') === 'article') return true;
  if (url.searchParams.has('article')) return true;
  if (url.pathname === '/article') return true;
  if (url.pathname.indexOf('/article/') === 0) return true;
  if (url.pathname === '/articles.json') return true;
  return false;
}

function isArticlePlugin(url) {
  return url.pathname === '/plugin/article@privateshift.js';
}

// Precache with cache:'reload' bypasses HTTP cache — always fetch fresh from server
function precacheBypass(cache, url) {
  var req;
  try {
    req = new Request(url, { cache: 'reload' });
  } catch (e) {
    req = url;
  }
  return cache.add(req).catch(function(){});
}

self.addEventListener('install', function(e) {
  e.waitUntil(
    caches.open(APP_CACHE).then(function(c) {
      return Promise.all(APP_SHELL.map(function(url) {
        return precacheBypass(c, url);
      }));
    }).then(function() { return self.skipWaiting(); })
  );
  caches.open(CDN_CACHE).then(function(c) {
    Promise.all(CDN_PRECACHE.map(function(url) {
      return precacheBypass(c, url);
    }));
  });
});

self.addEventListener('activate', function(e) {
  e.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k) {
        return k !== APP_CACHE && k !== CDN_CACHE && k !== LIB_CACHE && k !== 'lean328-libs-v1';
      }).map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e) {
  if (e.request.method !== 'GET') return;
  var url;
  try { url = new URL(e.request.url); } catch(err) { return; }

  if (NO_CACHE_HOSTS.test(url.hostname)) return;

  if (isArticleRequest(url)) return;
  if (isArticlePlugin(url)) return;

  if (e.request.mode === 'navigate') {
    var isHome = url.pathname === '/' || url.pathname === '/index.html';
    e.respondWith(
      fetch(e.request).then(function(res) {
        if (res.ok && isHome) {
          var clone = res.clone();
          caches.open(APP_CACHE).then(function(c) { c.put('/index.html', clone); }).catch(function(){});
        }
        return res;
      }).catch(function() {
        return caches.match('/index.html').then(function(r) { return r || caches.match('/'); });
      })
    );
    return;
  }

  if (url.origin === location.origin && url.pathname.indexOf('/plugin/') === 0) {
    e.respondWith(
      fetch(e.request).then(function(res) {
        if (res.ok) {
          var clone = res.clone();
          caches.open(APP_CACHE).then(function(c) { c.put(e.request, clone); }).catch(function(){});
        }
        return res;
      }).catch(function() {
        return caches.match(e.request);
      })
    );
    return;
  }

  if (url.origin === location.origin && (url.pathname === '/path@privateshift.js' || url.pathname === '/index.html')) {
    e.respondWith(
      fetch(e.request).then(function(res) {
        if (res.ok) {
          var clone = res.clone();
          caches.open(APP_CACHE).then(function(c) { c.put(e.request, clone); }).catch(function(){});
        }
        return res;
      }).catch(function() {
        return caches.match(e.request);
      })
    );
    return;
  }

  if (CDN_HOSTS.test(url.hostname)) {
    e.respondWith(
      caches.match(e.request).then(function(cached) {
        if (cached) return cached;
        return fetch(e.request).then(function(res) {
          if (res.ok && (res.type === 'basic' || res.type === 'cors')) {
            var clone = res.clone();
            caches.open(CDN_CACHE).then(function(c) { c.put(e.request, clone); }).catch(function(){});
          }
          return res;
        }).catch(function() { return cached; });
      })
    );
    return;
  }

  if (url.origin === location.origin) {
    e.respondWith(
      caches.match(e.request).then(function(cached) {
        var fetchPromise = fetch(e.request).then(function(res) {
          if (res.ok && res.type === 'basic') {
            var clone = res.clone();
            caches.open(APP_CACHE).then(function(c) { c.put(e.request, clone); }).catch(function(){});
          }
          return res;
        }).catch(function() { return cached; });
        return cached || fetchPromise;
      })
    );
    return;
  }
});
