var PS_SW_VERSION='v2.15.6';
var APP_CACHE='privateshift-app-v2.15.6';
var CDN_CACHE='privateshift-cdn-v2.15.6';
var LIB_CACHE='privateshift-libs-v2.15.6';
var APP_SHELL=['/','/index.html','/article/index.html','/icon.png?v=2.15.6','/manifest.json?v=2.15.6','/path@privateshift.js?v=2.15.6','/plugin/article@privateshift.js?v=2.15.6','/plugin/retsae@gge.privateshift.js?v=2.15.6','/plugin/ocr@privateshift.js?v=2.15.6']; // v2.13.0: OCR plugin v1.0.0 (https://privateshift.vercel.app/plugin/ocr@privateshift.js) di-precache biar load offline. /articles.json TIDAK di APP_SHELL, biar gak ke-cache HTML pas install
var NO_CACHE_HOSTS=/googletagmanager\.com|google-analytics\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|quarrelsomebitter\.com|analytics/i;
// FIX v2.13.0: NEVER cache translate.googleapis.com - ?q= per request, ignoreSearch:true returned first cached 'Gambar ke PDF' for all. See gtOne POST bypass.
var CDN_HOSTS=/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com/i;
if(typeof Promise!=='undefined'&&!Promise.allSettled){Promise.allSettled=function(a){return Promise.all(a.map(function(p){return Promise.resolve(p).then(function(v){return{status:'fulfilled',value:v};},function(e){return{status:'rejected',reason:e};});}));};}
var HAS_CACHE=typeof caches!=='undefined';
self.addEventListener('install',function(e){
  if(!HAS_CACHE){try{self.skipWaiting();}catch(err){}return;}
  e.waitUntil(caches.open(APP_CACHE).then(function(c){
    return Promise.allSettled(APP_SHELL.map(function(url){return c.add(url).catch(function(){});}));
  }).then(function(){try{return self.skipWaiting();}catch(err){}}));
});
self.addEventListener('activate',function(e){
  if(!HAS_CACHE){try{return self.clients.claim();}catch(err){}return;}
  try{if(self.registration&&self.registration.navigationPreload&&self.registration.navigationPreload.enable){self.registration.navigationPreload.enable().catch(function(){});}}catch(err){}
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==APP_CACHE&&k!==CDN_CACHE&&k!==LIB_CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){try{return self.clients.claim();}catch(err){}}).then(function(){try{return self.clients.matchAll({includeUncontrolled:true}).then(function(cs){cs.forEach(function(c){try{c.postMessage({type:'SW_UPDATED',version:PS_SW_VERSION});}catch(err){}});});}catch(err){}}));
});
self.addEventListener('message',function(e){
  var d=e.data||{};
  if(d.type==='SKIP_WAITING'){try{self.skipWaiting();}catch(err){}}
  if(d.type==='CLEAR_CACHE'&&HAS_CACHE){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k);}));}));}
  if(d.type==='GET_VERSION'||d.type==='CHECK_VERSION'){try{if(e.ports&&e.ports[0])e.ports[0].postMessage({version:PS_SW_VERSION});}catch(err){}try{e.source&&e.source.postMessage&&e.source.postMessage({type:'SW_VERSION',version:PS_SW_VERSION});}catch(err){}}
  if(d.type==='FORCE_UPDATE'){e.waitUntil((async function(){try{if(HAS_CACHE){var ks=await caches.keys();await Promise.all(ks.map(function(k){return caches.delete(k);}));}}catch(err){}try{self.skipWaiting();}catch(err){}try{var cs=await self.clients.matchAll({includeUncontrolled:true});cs.forEach(function(c){try{c.postMessage({type:'SW_FORCE_RELOAD',version:PS_SW_VERSION});}catch(err){}});}catch(err){}})());}
  if(d.type==='CHECK_UPDATE'){try{if(self.registration&&self.registration.update)self.registration.update().catch(function(){});}catch(err){}}
});
function timeoutFetch(req,ms){
  ms=ms||3500;
  return new Promise(function(res,rej){
    var done=false;var tm=setTimeout(function(){if(!done){done=true;rej(new Error('timeout'));}},ms);
    fetch(req).then(function(r){if(!done){done=true;clearTimeout(tm);res(r);}}).catch(function(e){if(!done){done=true;clearTimeout(tm);rej(e);}});
  });
}
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  try{var _u=new URL(e.request.url);if(_u.pathname==='/sw.js'){e.respondWith(fetch(e.request,{cache:'no-store'}));return;}}catch(err){}
  var url;try{url=new URL(e.request.url);}catch(err){return;}
  if(NO_CACHE_HOSTS.test(url.hostname))return;if(url.hostname==='translate.googleapis.com'||url.hostname==='translate.google.com')return;
  if(url.protocol==='chrome-extension:'||url.protocol==='moz-extension:'||url.protocol==='safari-extension:')return;
  if(!HAS_CACHE)return;
  // v2.13.0 SEO: sitemap/robots/favicon JANGAN di-cache SW, selalu fetch segar. Kalau SW cache sitemap sebagai HTML, Search Console bisa baca sitemap basi / salah.
  if(url.pathname==='/sitemap.xml'||url.pathname==='/sitemap.txt'||url.pathname==='/robots.txt'||url.pathname==='/favicon.ico'){e.respondWith(fetch(e.request));return;}
  // v2.14.2: canonical = ?= (/?pdf=compress-pdf, /?article=slug). ?= BUKAN legacy lagi - layani via /index.html (cache key /index.html, bukan full URL, biar nggak 58 copy). Clean path (/pdf/merge-pdf) + legacy /?=... tetap dilayani in-place via router.
  var isCanonicalQuery = url.search && url.pathname==='/' && url.search.indexOf('=')!==-1;
  // Range request (Safari audio/video)
  if(e.request.headers.get('range')){
    e.respondWith((async function(){
      try{var r=await fetch(e.request);return r;}catch(err){var c=await caches.match(e.request,{ignoreSearch:true});return c||new Response('',{status:416});}
    })());
    return;
  }
  // v2.13.0: /articles.json HARUS di-handle SEBELUM navigate, karena mode=navigate untuk /articles.json sebelumnya ketangkep cabang /article dan dikasih HTML
  if(url.origin===self.location.origin&&url.pathname==='/articles.json'){
    e.respondWith(timeoutFetch(e.request,8000).then(function(res){
      if(!res.ok) return res;
      var ct='';try{ct=res.headers.get('content-type')||'';}catch(err){}
      return res.clone().text().then(function(txt){
        var t2=String(txt||'').replace(/^\uFEFF/,'').trim();
        // HTML-guard: kalau server/SW lama ngasih HTML (<!DOCTYPE / <html), JANGAN cache, JANGAN return HTML sebagai JSON
        if(t2.charAt(0)==='<'||t2.indexOf('<!DOCTYPE')===0||t2.indexOf('<html')===0){
          return new Response('[]',{status:200,headers:{'Content-Type':'application/json','X-PS-Articles-Guard':'html-blocked'}});
        }
        // Validasi JSON, kalau bukan JSON jangan cache
        try{JSON.parse(t2);}catch(err){return new Response('[]',{status:200,headers:{'Content-Type':'application/json','X-PS-Articles-Guard':'invalid-json'}});}
        var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});
        return res;
      });
    }).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(cached){
      // Kalau cache lama isinya HTML, jangan balikin HTML, balikin []
      if(!cached) return new Response('[]',{status:200,headers:{'Content-Type':'application/json'}});
      return cached.text().then(function(txt){
        var t3=String(txt||'').trim();
        if(t3.charAt(0)==='<') return new Response('[]',{status:200,headers:{'Content-Type':'application/json'}});
        try{JSON.parse(t3);}catch(err){return new Response('[]',{status:200,headers:{'Content-Type':'application/json'}});}
        return new Response(txt,{status:200,headers:{'Content-Type':'application/json'}});
      });
    });}));
    return;
  }
  if(e.request.mode==='navigate'){if(url.pathname==='/article'||url.pathname.indexOf('/article/')===0){e.respondWith(timeoutFetch('/article/index.html',8000).then(function(res){if(res&&res.ok){var cl=res.clone();caches.open(APP_CACHE).then(function(cc){try{cc.put('/article/index.html',cl);}catch(err){}}).catch(function(){});}return res;}).catch(function(){return caches.match('/article/index.html').then(function(cached){return cached||caches.match('/index.html');});}));return;}
    // v2.14.2: ?= canonical (/?pdf=..., /?article=...) -> layani /index.html. Network-first, cache clone di key /index.html (bukan full URL), fallback cache offline.
    if(isCanonicalQuery){
      e.respondWith(timeoutFetch(e.request,8000).then(function(res){var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put('/index.html',cl);}catch(err){}}).catch(function(){});return res;}).catch(function(){return caches.match('/index.html',{ignoreSearch:true}).then(function(r){return r||new Response('Offline', {status:503});});}));
      return;
    }
    e.respondWith(timeoutFetch(e.request,8000).then(function(res){
      var clone=res.clone();
      // Jangan cache URL dengan query ?q= / ?lang= yang bukan route - cache hanya pathname bersih
      if(!url.search || url.search===''){
        caches.open(APP_CACHE).then(function(c){try{c.put(e.request,clone);}catch(err){}}).catch(function(){});
      }
      return res;
    }).catch(function(){
      return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||caches.match('/index.html',{ignoreSearch:true}).then(function(r2){return r2||caches.match('/').then(function(r3){return r3||new Response('Offline - buka lagi saat online', {status:503, headers:{'Content-Type':'text/plain'}});});});});
    }));
    return;
  }
  // v2.13.0: Tesseract traineddata (tessdata.projectnaptha.com / *.traineddata.gz) cache-first, biar OCR + Document Translator image OCR jalan offline setelah sekali download
  if(/tessdata|traineddata/i.test(url.hostname+url.pathname)){
    e.respondWith(caches.open(LIB_CACHE).then(function(c){return c.match(e.request).then(function(cached){
      var fp=timeoutFetch(e.request,12000).then(function(res){
        if(res&&res.ok){var cl=res.clone();c.put(e.request,cl).catch(function(){});}
        return res;
      }).catch(function(){return cached||new Response('',{status:504});});
      return cached||fp;
    });}));
    return;
  }
  // v2.13.0: /plugin/* termasuk ocr@privateshift.js, network-first + cache kalau ok, fallback cache offline
  if(url.origin===self.location.origin&&url.pathname.indexOf('/plugin/')===0){
    e.respondWith(timeoutFetch(e.request,8000).then(function(res){
      if(res.ok){var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});}
      return res;
    }).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(cached){return cached||new Response('',{status:504});});}));
    return;
  }
  if(CDN_HOSTS.test(url.hostname)){
    e.respondWith(caches.match(e.request).then(function(cached){
      var fp=timeoutFetch(e.request,6000).then(function(res){
        if(res.ok){var cl=res.clone();caches.open(CDN_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});}
        return res;
      }).catch(function(){return cached||new Response('',{status:504});});
      return cached||fp;
    }));
    return;
  }
  if(url.origin===self.location.origin){
    e.respondWith(timeoutFetch(e.request,8000).then(function(res){
      if(res.ok&&res.type==='basic'){var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});}
      return res;
    }).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(cached){return cached||new Response('',{status:504});});}));
    return;
  }
  e.respondWith(timeoutFetch(e.request,5000).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(c){return c||new Response('',{status:504});});}));
});
