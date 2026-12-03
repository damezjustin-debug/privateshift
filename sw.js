
var APP_CACHE='privateshift-app-v3.2.0';
var CDN_CACHE='privateshift-cdn-v3.2.0.0';
var LIB_CACHE='privateshift-libs-v3.2.0.0';
var APP_SHELL=['/','/index.html','/style.css','/script.js','/article/index.html','/icon.png','/manifest.json','/articles.json','/robots.txt','/path@privateshift.js','/plugin/article@privateshift.js','/plugin/retsae@gge.privateshift.js','/plugin/ocr@privateshift.js','/plugin/bg-cook.js','/plugin/js-vidtoaudio-lib.js','/plugin/js-noizesly.js','/plugin/js-vectoria.js','/plugin/enchanted@privateshift.js'];
var CDN_LIBS=['https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js','https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js','https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js','https://cdn.jsdelivr.net/npm/mammoth@1.6.0/mammoth.browser.min.js','https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js','https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js','https://cdn.jsdelivr.net/npm/marked@11.1.1/marked.min.js','https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js','https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js','https://cdn.jsdelivr.net/npm/pptxgenjs@3.12.0/dist/pptxgen.bundle.js','https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js','https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js','https://cdn.jsdelivr.net/npm/jsbarcode@3.11.6/dist/JsBarcode.all.min.js','https://cdn.jsdelivr.net/npm/html-docx-js@0.3.1/dist/html-docx.js','https://cdn.jsdelivr.net/npm/lamejs@1.2.1/lame.min.js','https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css','https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js','https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract-core-simd-lstm.wasm.js'];
var TESSDATA=['https://tessdata.projectnaptha.com/4.0.0/eng.traineddata.gz','https://tessdata.projectnaptha.com/4.0.0/ind.traineddata.gz','https://tessdata.projectnaptha.com/4.0.0/spa.traineddata.gz','https://tessdata.projectnaptha.com/4.0.0/fra.traineddata.gz','https://tessdata.projectnaptha.com/4.0.0/deu.traineddata.gz'];
var FONT_ASSETS=['https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap','https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap','https://fonts.googleapis.com/css2?family=Merriweather:wght@400;700&display=swap'];
var OFFLINE_PACK=APP_SHELL.concat(CDN_LIBS).concat(TESSDATA).concat(FONT_ASSETS);
async function psOfflineStatus(){if(!HAS_CACHE)return{total:OFFLINE_PACK.length,cached:0,missing:OFFLINE_PACK.length,percent:0};var cached=0;var app=await caches.open(APP_CACHE);var cdn=await caches.open(CDN_CACHE);var lib=await caches.open(LIB_CACHE);for(var i=0;i<OFFLINE_PACK.length;i++){var u=OFFLINE_PACK[i];var hit=null;try{hit=await app.match(u)||await cdn.match(u)||await lib.match(u);}catch(e){}if(hit)cached++;}return{total:OFFLINE_PACK.length,cached:cached,missing:OFFLINE_PACK.length-cached,percent:Math.round(cached/OFFLINE_PACK.length*100)};}
async function psDownloadAll(){if(!HAS_CACHE)throw new Error('Cache API tidak tersedia');var app=await caches.open(APP_CACHE);var cdn=await caches.open(CDN_CACHE);var lib=await caches.open(LIB_CACHE);var done=0;var failed=[];for(var i=0;i<OFFLINE_PACK.length;i++){var u=OFFLINE_PACK[i];try{var cache=(u.indexOf('/plugin/')===0||u==='/'||u.indexOf('/index.html')!==-1||u.indexOf('/article')===0||u.indexOf('/manifest')===0||u.indexOf('/articles.json')!==-1)?app:(u.indexOf('tessdata')!==-1||u.indexOf('tesseract')!==-1)?lib:cdn;var ex=await cache.match(u);if(!ex){var r=await fetch(u,{mode:'cors',credentials:'omit'});if(r&&r.ok)await cache.put(u,r.clone());else throw new Error('HTTP '+r.status);}}catch(e){failed.push(u);}done++;try{var clients=await self.clients.matchAll();clients.forEach(function(c){c.postMessage({type:'OFFLINE_PACK_PROGRESS',done:done,total:OFFLINE_PACK.length,percent:Math.round(done/OFFLINE_PACK.length*100),url:u,failed:failed.length});});}catch(e){}}var st=await psOfflineStatus();try{var clients2=await self.clients.matchAll();clients2.forEach(function(c){c.postMessage({type:'OFFLINE_PACK_DONE',status:st,failed:failed});});}catch(e){}return{status:st,failed:failed};}
 
var NO_CACHE_HOSTS=/googletagmanager\.com|google-analytics\.com|doubleclick\.net|googlesyndication\.com|googleadservices\.com|quarrelsomebitter\.com|analytics/i;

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
  }).then(function(){try{return self.clients.claim();}catch(err){}}));
});
self.addEventListener('message',function(e){
  var d=e.data||{};
  if(d.type==='SKIP_WAITING'){try{self.skipWaiting();}catch(err){}}
  if(d.type==='CLEAR_CACHE'&&HAS_CACHE){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k);}));}));}
  if(d.type==='DOWNLOAD_ALL'){e.waitUntil(psDownloadAll().catch(function(err){try{e.ports&&e.ports[0]&&e.ports[0].postMessage({error:String(err&&err.message||err)});}catch(_){}}));return;}
  if(d.type==='GET_OFFLINE_STATUS'){e.waitUntil(psOfflineStatus().then(function(st){try{e.ports&&e.ports[0]&&e.ports[0].postMessage({type:'OFFLINE_PACK_STATUS',status:st});}catch(_){}}));return;}
  if(d.type==='GET_VERSION'){try{e.ports&&e.ports[0]&&e.ports[0].postMessage({version:'v3.2.0.0'});}catch(err){}}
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
  if(NO_CACHE_HOSTS.test(url.hostname))return;if(url.hostname==='translate.googleapis.com'||url.hostname==='translate.google.com')return;
  if(url.protocol==='chrome-extension:'||url.protocol==='moz-extension:'||url.protocol==='safari-extension:')return;
  if(!HAS_CACHE)return;
  
  if(url.pathname==='/sitemap.xml'||url.pathname==='/sitemap.txt'||url.pathname==='/robots.txt'||url.pathname==='/favicon.ico'){e.respondWith(fetch(e.request));return;}
  
  var isCanonicalQuery = url.search && url.pathname==='/' && url.search.indexOf('=')!==-1;
  
  if(e.request.headers.get('range')){
    e.respondWith((async function(){
      try{var r=await fetch(e.request);return r;}catch(err){var c=await caches.match(e.request,{ignoreSearch:true});return c||new Response('',{status:416});}
    })());
    return;
  }
  
  if(url.origin===self.location.origin&&url.pathname==='/articles.json'){
    e.respondWith(timeoutFetch(e.request,8000).then(function(res){
      if(!res.ok) return res;
      var ct='';try{ct=res.headers.get('content-type')||'';}catch(err){}
      return res.clone().text().then(function(txt){
        var t2=String(txt||'').replace(/^\uFEFF/,'').trim();
        
        if(t2.charAt(0)==='<'||t2.indexOf('<!DOCTYPE')===0||t2.indexOf('<html')===0){
          return new Response('[]',{status:200,headers:{'Content-Type':'application/json','X-PS-Articles-Guard':'html-blocked'}});
        }
        
        try{JSON.parse(t2);}catch(err){return new Response('[]',{status:200,headers:{'Content-Type':'application/json','X-PS-Articles-Guard':'invalid-json'}});}
        var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put(e.request,cl);}catch(err){}}).catch(function(){});
        return res;
      });
    }).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(cached){
      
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
  if(e.request.mode==='navigate'){if(url.pathname==='/article'||url.pathname.indexOf('/article/')===0){e.respondWith(caches.match('/article/index.html').then(function(c){var fp=fetch('/article/index.html').then(function(r){if(r&&r.ok){var cl=r.clone();caches.open(APP_CACHE).then(function(cc){try{cc.put('/article/index.html',cl);}catch(err){}}).catch(function(){});}return r;}).catch(function(){return c||caches.match('/index.html');});return c||fp;}));return;}
    
    if(isCanonicalQuery){
      e.respondWith(timeoutFetch(e.request,3500).then(function(res){var cl=res.clone();caches.open(APP_CACHE).then(function(c){try{c.put('/index.html',cl);}catch(err){}}).catch(function(){});return res;}).catch(function(){return caches.match('/index.html',{ignoreSearch:true}).then(function(r){return r||new Response('Offline', {status:503});});}));
      return;
    }
    e.respondWith(timeoutFetch(e.request,3500).then(function(res){
      var clone=res.clone();
      
      if(!url.search || url.search===''){
        caches.open(APP_CACHE).then(function(c){try{c.put(e.request,clone);}catch(err){}}).catch(function(){});
      }
      return res;
    }).catch(function(){
      return caches.match(e.request,{ignoreSearch:true}).then(function(r){return r||caches.match('/index.html',{ignoreSearch:true}).then(function(r2){return r2||caches.match('/').then(function(r3){return r3||new Response('Offline - buka lagi saat online', {status:503, headers:{'Content-Type':'text/plain'}});});});});
    }));
    return;
  }
  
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
