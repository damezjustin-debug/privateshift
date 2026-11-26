// PrivateShift Router v2.10.0 - FIX ?=article&name= reload (name was dropped by split('&')[0]), keep ?= canonical, lazy article routing
// FIX: routeFromPath + redirectQueryParam now preserve &name=, &slug=, &article= ; routeToPath article => /?=article&name=SLUG (canonical ?=, not /article/SLUG)
(function(){
'use strict';
if(typeof window.CustomEvent!=='function'){window.CustomEvent=function(e,p){p=p||{bubbles:false,cancelable:false,detail:null};var ev=document.createEvent('CustomEvent');ev.initCustomEvent(e,p.bubbles,p.cancelable,p.detail);return ev;};}
var CATEGORIES=['pdf','image','document','create','spreadsheet','encoding','crypto','utilities'];
var CATEGORY_TOOLS={
  pdf:['mergePdf','splitPdf','rotatePdf','imagesToPdf','pdfToImages','pdfToText','pdfToDocx','compressPdf','watermarkPdf','addPageNumbers','pdfToPptx'],
  image:['imageFormatConverter','svgConverter','imageToSvg','compressImage','imageResize','watermarkImage','removeBg','ocrTool'],
  document:['docxToPdf','textToPdf','markdownToPdf','markdownToHtml','docxToCsv','csvToDocx','docxToTxt','docxToImage','imageToDocx','pptxToPdf','pptxToImages','imagesToPptx','documentTranslator'],
  create:['docEditor'],
  spreadsheet:['xlsxToCsv','csvToXlsx','csvToJson'],
  encoding:['base64Tool','base32Tool','textToBinary','textToUnicode','textToHex'],
  crypto:['sha256Tool','jwtTool'],
  utilities:['uuidGenerator','textToSpeech','passwordGenerator','qrCodeGenerator','barcodeGenerator','randomPicker','pomodoroTimer','screenCalculator','unitConverter','mp4ToMp3','audioNoiseRemover','jsCompress','htmlCompress','cssCompress','htmlMixedCompress']
};
function slug(id){return String(id).replace(/([A-Z])/g,'-$1').toLowerCase().replace(/^-/,'');}
var SLUG_TO_ID={};var ID_TO_CAT={};var CAT_SLUGS={};
for(var i=0;i<CATEGORIES.length;i++){var cat=CATEGORIES[i];CAT_SLUGS[slug(cat)]=cat;var tools=CATEGORY_TOOLS[cat]||[];for(var j=0;j<tools.length;j++){var tid=tools[j];SLUG_TO_ID[slug(tid)]=tid;ID_TO_CAT[tid]=cat;}}
function isValidUtility(u){return !!CAT_SLUGS[u];}
function isValidTool(c,t){var cat=CAT_SLUGS[c];if(!cat)return false;var tid=SLUG_TO_ID[t];if(!tid)return false;return ID_TO_CAT[tid]===cat;}
function getBase(){try{var b=document.querySelector('base');if(b&&b.getAttribute('href')){var h=b.getAttribute('href');if(h&&h!=='/')return h.replace(/\/+$/,'');}}catch(e){}return '';}
function normalizePath(pn){var p=String(pn||'/');try{p=decodeURIComponent(p);}catch(e){}p=p.replace(/\/+/g,'/').replace(/\/+$/,'').replace(/^\/+/,'');if(p.indexOf('#')===0)p=p.replace(/^#\/?/,'');return p;}
// v2.10.0: parse ?=article&name=X / ?name=X / ?slug=X / ?article=X / ?=article/X / ?=article=X / ?=article
function parseArticleQuery(qs){
  try{
    var s=String(qs||'');
    if(!s)return null;
    var sp=null;try{sp=new URLSearchParams(s.charAt(0)==='?'?s:'?'+s);}catch(e){sp=null;}
    if(sp){
      var n=sp.get('name')||sp.get('slug')||sp.get('article')||'';
      // ?=article&name=X => URLSearchParams gives ''=>'article', name=>X — n sudah benar
      // ?=article (tanpa &) => ''=>'article', n='' => list
      // ?article=Slug => article=>Slug
      if(n) return {view:'article',slug:String(n).trim()};
      // ?=article/X atau ?=article=X sudah di-handle di routeFromPath via raw, tapi cek juga sp '' value
      var emptyVal=sp.get('')||'';
      if(emptyVal){
        var ev=String(emptyVal).trim();
        if(ev==='article'||ev==='articles') return {view:'article',slug:''};
        if(ev.indexOf('article/')===0) return {view:'article',slug:ev.slice(8)};
        if(ev.indexOf('article=')===0) return {view:'article',slug:ev.slice(8)};
      }
    }
    // Fallback manual: ?=article&name=X (kalau URLSearchParams gagal)
    var raw=s.replace(/^\?/,'');
    if(raw.charAt(0)==='=') raw=raw.slice(1);
    var m=raw.match(/(?:^|&)name=([^&]*)/);
    if(m){try{return {view:'article',slug:decodeURIComponent(m[1])};}catch(e){return {view:'article',slug:m[1]};}}
    var m2=raw.match(/(?:^|&)slug=([^&]*)/);
    if(m2){try{return {view:'article',slug:decodeURIComponent(m2[1])};}catch(e){return {view:'article',slug:m2[1]};}}
    if(raw==='article'||raw==='articles') return {view:'article',slug:''};
    if(raw.indexOf('article/')===0) return {view:'article',slug:raw.slice(8)};
    if(raw.indexOf('article=')===0) return {view:'article',slug:raw.slice(8)};
  }catch(e){}
  return null;
}
function routeFromPath(pathname){
  // v2.10.0: pathname bisa berisi query (?=article&name=X / ?=pdf) kalau dipanggil dengan full URL — parse query dulu
  var full=String(pathname||'/');
  if(full.indexOf('?')!==-1){
    var qpart=full.slice(full.indexOf('?'));
    var aq=parseArticleQuery(qpart);
    if(aq) return aq;
    // ?=pdf / ?=pdf/merge-pdf (bukan artikel) — ambil bagian setelah ?= sampai &
    var afterQ=qpart.replace(/^\?/,'');
    if(afterQ.charAt(0)==='='){
      var bv=afterQ.slice(1).split('&')[0];
      try{bv=decodeURIComponent(bv||'');}catch(e){}
      if(bv){ full='/'+bv; }
      else { full='/'; }
    } else {
      full=full.slice(0,full.indexOf('?'));
    }
  }
  // Hash: #/article/Slug atau #?=article&name=X
  if(full.indexOf('#')===0){
    var h=full.slice(1);
    if(h.indexOf('?=')===0||h.indexOf('?')===0){var ah=parseArticleQuery(h);if(ah) return ah;}
    full=h;
  }
  var p=normalizePath(full);
  if(!p||p==='index.html')return {view:'home'};
  var parts=p.split('/').filter(Boolean);
  if(parts[0]==='article')return {view:'article',slug:parts[1]||''};
  if(parts.length===1){if(isValidUtility(parts[0]))return {view:'category',catSlug:parts[0],cat:CAT_SLUGS[parts[0]]};return {view:'404'};}
  if(parts.length===2){if(isValidTool(parts[0],parts[1]))return {view:'tool',catSlug:parts[0],cat:CAT_SLUGS[parts[0]],toolSlug:parts[1],toolId:SLUG_TO_ID[parts[1]]};return {view:'404'};}
  return {view:'404'};
}
function routeToPath(route){
  if(!route)return '/';
  if(route.view==='home')return '/';
  if(route.view==='category')return '/?='+(route.catSlug||slug(route.cat||''));
  if(route.view==='tool')return '/?='+(route.catSlug||'')+'/'+(route.toolSlug||'');
  // v2.10.0: canonical article = /?=article&name=SLUG (bukan /article/SLUG) — biar base link gak berubah-ubah
  if(route.view==='article')return route.slug?'/?=article&name='+encodeURIComponent(route.slug):'/?=article';
  if(route.view==='404')return '/?=404';
  return '/';
}
function articlePath(slugVal){return slugVal?'/article/'+encodeURIComponent(slugVal):'/article/';}
function hasPushState(){try{return !!(window.history&&window.history.pushState&&window.history.replaceState);}catch(e){return false;}}
function doNavigate(path,replace){
  var base=getBase();var target=(base?base:'')+path;
  try{
    if(hasPushState()){
      if(replace)window.history.replaceState({},'',target);else window.history.pushState({},'',target);
    }else{
      if(replace)window.location.replace('#'+path);else window.location.hash='#'+path;
      return true;
    }
  }catch(e){try{window.location.hash='#'+path;}catch(err){window.location.href=target;}return false;}
  try{window.dispatchEvent(new CustomEvent('ps:navigate',{detail:{path:path}}));}catch(e){}
  try{window.dispatchEvent(new CustomEvent('ps:route',{detail:routeFromPath(path)}));}catch(e){}
  return true;
}
function navigate(pathOrRoute,replace){
  var path=typeof pathOrRoute==='string'?pathOrRoute:routeToPath(pathOrRoute);
  return doNavigate(path,!!replace);
}
// v2.10.0: redirectQueryParam — JANGAN redirect ?=article&name=X ke /article&name=... (broken). Biarkan route() handle in-place di index.html.
function redirectQueryParam(){
  try{
    var qs=window.location.search||'';
    if(!qs||qs==='?')return false;
    var sp=new URLSearchParams(qs);
    var keys=[];sp.forEach(function(v,k){keys.push(k);});
    var onlyNonRoute=keys.length>0&&keys.every(function(k){return k==='q'||k==='lang'||k==='hard-reset'||k==='clear-sw'||k==='clear-cache';});
    if(onlyNonRoute)return false;
    // Article: jangan redirect — index.html route() akan render in-place, artikel page bridge akan normalisasi
    var aq=parseArticleQuery(qs);
    if(aq) return false;
    var raw=qs.replace(/^\?/,'');
    var lang=sp.get('lang')||'';var q=sp.get('q')||'';
    function withParams(path){var p=[];if(lang)p.push('lang='+encodeURIComponent(lang));if(q&&path==='/')p.push('q='+encodeURIComponent(q));return path+(p.length?'?'+p.join('&'):'');}
    var target=null;
    if(raw.charAt(0)==='='){
      var v=raw.slice(1).split('&')[0];try{v=decodeURIComponent(v||'');}catch(e){}
      if(!v)return false;
      if(v.indexOf('=')!==-1){
        var pp=v.split('=');
        if(pp.length===2&&isValidUtility(pp[0])&&SLUG_TO_ID[pp[1]]&&ID_TO_CAT[SLUG_TO_ID[pp[1]]]===CAT_SLUGS[pp[0]]){target='/?='+pp[0]+'/'+pp[1];}
        else target='/?='+v;
      }else target='/?='+v;
    }else if(sp.get('cat')&&sp.get('tool')){
      target='/?='+sp.get('cat')+'/'+sp.get('tool');
    }else if(raw.indexOf('=')!==-1&&raw.indexOf('&')===-1){
      var eq=raw.indexOf('=');var left='';var right='';
      try{left=decodeURIComponent(raw.slice(0,eq));right=decodeURIComponent(raw.slice(eq+1));}catch(e){left=raw.slice(0,eq);right=raw.slice(eq+1);}
      if(left==='cat'&&isValidUtility(right)){target='/?='+right;}
      else if(left==='tool'&&SLUG_TO_ID[right]){var cc=ID_TO_CAT[SLUG_TO_ID[right]];if(cc)target='/?='+slug(cc)+'/'+right;}
      else if(isValidUtility(left)&&SLUG_TO_ID[right]&&ID_TO_CAT[SLUG_TO_ID[right]]===CAT_SLUGS[left]){target='/?='+left+'/'+right;}
      else if(left&&right&&isValidTool(left,right)){target='/?='+left+'/'+right;}
    }else if(sp.get('tool')){
      var tid=sp.get('tool');var cat2=ID_TO_CAT[tid]||ID_TO_CAT[SLUG_TO_ID[tid]];if(cat2)target='/?='+slug(cat2)+'/'+slug(tid);
    }else if(sp.get('cat')&&isValidUtility(sp.get('cat'))){
      target='/?='+sp.get('cat');
    }else if(raw&&raw.indexOf('=')===-1&&raw.indexOf('&')===-1){
      var clean='';try{clean=decodeURIComponent(raw);}catch(e){clean=raw;}
      var parts=clean.split('/').filter(Boolean);
      if(parts.length===1&&isValidUtility(parts[0]))target='/?='+parts[0];
      else if(parts.length===2&&isValidTool(parts[0],parts[1]))target='/?='+parts[0]+'/'+parts[1];
      else if(parts[0]==='article')target='/?='+clean;
    }
    if(!target)return false;
    // Sudah di target ?=... ? jangan loop
    if(window.location.pathname==='/'&&window.location.search===target.slice(1)) return false;
    window.location.replace(withParams(target));
    return true;
  }catch(e){return false;}
}
function currentRoute(){
  try{
    // v2.10.0: query ?=article&name=X punya prioritas — jangan cuma baca pathname
    var qs=window.location.search||'';
    if(qs){
      var aq=parseArticleQuery(qs);
      if(aq) return aq;
      if(qs.indexOf('?=')!==-1) return routeFromPath(qs);
    }
    if(window.location.hash&&window.location.hash.indexOf('#/')===0&&window.location.pathname==='/')return routeFromPath(window.location.hash);
  }catch(e){}
  return routeFromPath(window.location.pathname);
}
function initInterceptor(){
  window.addEventListener('ps:navigate',function(e){try{window.dispatchEvent(new CustomEvent('ps:route',{detail:e.detail}));}catch(err){}});
  window.addEventListener('popstate',function(){try{window.dispatchEvent(new CustomEvent('ps:route',{detail:currentRoute()}));}catch(err){}});
  window.addEventListener('hashchange',function(){if(!hasPushState()){try{window.dispatchEvent(new CustomEvent('ps:route',{detail:currentRoute()}));}catch(err){}}});
}
initInterceptor();
window.PS={slug:slug,CATEGORIES:CATEGORIES,CATEGORY_TOOLS:CATEGORY_TOOLS,SLUG_TO_ID:SLUG_TO_ID,ID_TO_CAT:ID_TO_CAT,CAT_SLUGS:CAT_SLUGS,isValidUtility:isValidUtility,isValidTool:isValidTool,routeFromPath:routeFromPath,routeToPath:routeToPath,navigate:navigate,redirectQueryParam:redirectQueryParam,currentRoute:currentRoute,hasPushState:hasPushState,parseArticleQuery:parseArticleQuery,articlePath:articlePath};
})();
