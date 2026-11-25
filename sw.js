// PrivateShift SW v2.4.2 - FIX ?= + no-cache query, never return undefined
var APP_CACHE='privateshift-app-v2.4.2';
var CDN_CACHE='privateshift-cdn-v2.4.2';
var LIB_CACHE='privateshift-libs-v2.4.2';
var APP_SHELL=['/','/index.html','/icon.png','/manifest.json','/path@privateshift.js'];
var NO_CACHE_HOSTS=/googletagmanager\.com|google-analytics\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|quarrelsomebitter\.com|analytics/i;
var CDN_HOSTS=/cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|gstatic\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|unpkg\.com|translate\.googleapis\.com/i;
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
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==APP_CACHE&&k!==CDN_CACHE&&k!==LIB_CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){try{return self.clients.claim();}catch(err){}}));
});
self.addEventListener('message',function(e){
  var d=e.data||{};
  if(d.type==='SKIP_WAITING'){try{self.skipWaiting();}catch(err){}}
  if(d.type==='CLEAR_CACHE'&&HAS_CACHE){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k);}));}));}
  if(d.type==='GET_VERSION'){try{e.ports&&e.ports[0]&&e.ports[0].postMessage({version:'v2.4.2'});}catch(err){}}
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
  var url;try{url=new URL(e.request.url);}catch(err){return;}
  if(NO_CACHE_HOSTS.test(url.hostname))return;
  if(url.protocol==='chrome-extension:'||url.protocol==='moz-extension:'||url.protocol==='safari-extension:')return;
  if(!HAS_CACHE)return;
  // FIX v2.4.2: Jangan cache URL dengan ?= legacy (/?=pdf, /?pdf=merge-pdf) - biar JS redirect jalan, tidak ke-cache HTML lama
  var isLegacyQuery = url.search && (url.search.indexOf('?=')===0 || (url.search.indexOf('?')===0 && url.search.indexOf('=')!==-1 && url.pathname==='/'));
  // Range request (Safari audio/video)
  if(e.request.headers.get('range')){
    e.respondWith((async function(){
      try{var r=await fetch(e.request);return r;}catch(err){var c=await caches.match(e.request,{ignoreSearch:true});return c||new Response('',{status:416});}
    })());
    return;
  }
  if(e.request.mode==='navigate'){
    // FIX: legacy ?= jangan di-cache, langsung fetch + return, biar redirectQueryParam di main JS jalan
    if(isLegacyQuery){
      e.respondWith(fetch(e.request).catch(function(){return caches.match('/index.html',{ignoreSearch:true}).then(function(r){return r||new Response('Offline', {status:503});});}));
      return;
    }
    e.respondWith(timeoutFetch(e.request,3500).then(function(res){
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
  if(url.origin===self.location.origin&&url.pathname.indexOf('/plugin/')===0){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(cached){
      if(cached)return cached;
      return timeoutFetch(e.request,8000).then(function(res){
        if(res.ok){var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});}
        return res;
      }).catch(function(){return cached||new Response('',{status:504});});
    }));
    return;
  }
  if(CDN_HOSTS.test(url.hostname)){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(cached){
      var fp=timeoutFetch(e.request,6000).then(function(res){
        if(res.ok){var cl=res.clone();caches.open(CDN_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});}
        return res;
      }).catch(function(){return cached||new Response('',{status:504});});
      return cached||fp;
    }));
    return;
  }
  if(url.origin===self.location.origin){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(function(cached){
      var fp=timeoutFetch(e.request,4000).then(function(res){
        if(res.ok&&res.type==='basic'){var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});}
        return res;
      }).catch(function(){return cached||new Response('',{status:504});});
      return cached||fp;
    }));
    return;
  }
  e.respondWith(timeoutFetch(e.request,5000).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(c){return c||new Response('',{status:504});});}));
});
