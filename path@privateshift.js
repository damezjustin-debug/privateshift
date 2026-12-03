


(function(){
'use strict';
if(typeof window.CustomEvent!=='function'){window.CustomEvent=function(e,p){p=p||{bubbles:false,cancelable:false,detail:null};var ev=document.createEvent('CustomEvent');ev.initCustomEvent(e,p.bubbles,p.cancelable,p.detail);return ev;};}
var CATEGORIES=['pdf','image','document','create','spreadsheet','encoding','crypto','utilities'];
var CATEGORY_TOOLS={
  pdf:['mergePdf','splitPdf','rotatePdf','imagesToPdf','pdfToImages','pdfToText','pdfToDocx','compressPdf','watermarkPdf','addPageNumbers','pdfToPptx'],
  image:['imageFormatConverter','svgConverter','imageToSvg','compressImage','imageResize','watermarkImage','removeBg','pasFotoMaker','ocrTool'],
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
function isValidTool(c,t){var cat=CAT_SLUGS[c];if(!cat)return false;var tid=SLUG_TO_ID[t];if(!tid)return false;return ID_TO_CAT[tid]===cat||!!ID_TO_CAT[tid];}
function getBase(){try{var b=document.querySelector('base');if(b&&b.getAttribute('href')){var h=b.getAttribute('href');if(h&&h!=='/')return h.replace(/\/+$/,'');}}catch(e){}return '';}
function normalizePath(pn){var p=String(pn||'/');try{p=decodeURIComponent(p);}catch(e){}p=p.replace(/\/+/g,'/').replace(/\/+$/,'').replace(/^\/+/,'');if(p.indexOf('#')===0)p=p.replace(/^#\/?/,'');return p;}
function cleanVal(v){try{v=decodeURIComponent(String(v||''));}catch(e){}return String(v||'').replace(/^\/+/,'').replace(/\/+$/,'').replace(/\/+/g,'/');}
function parseBaseVal(v){
  v=cleanVal(v);
  if(!v||v==='/'||v==='index.html')return {view:'home'};
  var parts=v.split('/').filter(Boolean);
  if(parts[0]==='article')return {view:'article',slug:parts[1]||''};
  if(parts[0]==='404')return {view:'404'};
  if(parts.length===1){if(isValidUtility(parts[0]))return {view:'category',catSlug:parts[0],cat:CAT_SLUGS[parts[0]]};return {view:'404'};}
  if(parts.length===2){if(isValidTool(parts[0],parts[1]))return {view:'tool',catSlug:parts[0],cat:CAT_SLUGS[parts[0]],toolSlug:parts[1],toolId:SLUG_TO_ID[parts[1]]};return {view:'404'};}
  return {view:'404'};
}



function parseQueryRoute(qs){
  try{
    var s=String(qs||'');
    if(!s||s.charAt(0)!=='?') s='?'+s;
    if(s==='?'||s==='') return null;
    var sp=null;try{sp=new URLSearchParams(s);}catch(e){sp=null;}
    if(!sp) return null;
    
    if(sp.has('title')){var _tv=sp.get('title')||'';try{_tv=decodeURIComponent(_tv);}catch(e){}return{view:'article',slug:String(_tv).trim()};}
    if(sp.has('article')){
      var av=sp.get('article')||'';
      try{av=decodeURIComponent(av);}catch(e){}
      av=String(av).trim();
      if(!av||av==='articles'||av==='all') return {view:'article',slug:''};
      return {view:'article',slug:av};
    }
    
    for(var ci=0;ci<CATEGORIES.length;ci++){
      var cat=CATEGORIES[ci];
      if(sp.has(cat)){
        var v=sp.get(cat)||'';
        try{v=decodeURIComponent(v);}catch(e){}
        v=String(v).trim().replace(/^\/+/,'').replace(/\/+$/,'');
        if(!v||v==='all') return {view:'category',catSlug:cat,cat:cat};
        
        if(v.indexOf('/')!==-1){
          var pp=v.split('/').filter(Boolean);
          if(pp.length===2&&isValidTool(pp[0],pp[1])) return {view:'tool',catSlug:pp[0],cat:CAT_SLUGS[pp[0]],toolSlug:pp[1],toolId:SLUG_TO_ID[pp[1]]};
          if(pp.length===1&&isValidTool(cat,pp[0])) return {view:'tool',catSlug:cat,cat:cat,toolSlug:pp[0],toolId:SLUG_TO_ID[pp[0]]};
          return {view:'404'};
        }
        if(isValidTool(cat,v)) return {view:'tool',catSlug:cat,cat:cat,toolSlug:v,toolId:SLUG_TO_ID[v]};
        var _tid=SLUG_TO_ID[v];if(_tid){var _realCat=ID_TO_CAT[_tid];return{view:'tool',catSlug:slug(_realCat),cat:_realCat,toolSlug:v,toolId:_tid};}
        return {view:'404'};
      }
    }
    
    if(sp.has('cat')){
      var cv=sp.get('cat')||'';
      try{cv=decodeURIComponent(cv);}catch(e){}
      cv=String(cv).trim();
      if(CAT_SLUGS[cv]) return {view:'category',catSlug:cv,cat:CAT_SLUGS[cv]};
      if(cv) return {view:'404'};
    }
    if(sp.has('tool')){
      var tv=sp.get('tool')||'';
      try{tv=decodeURIComponent(tv);}catch(e){}
      tv=String(tv).trim();
      var tid=SLUG_TO_ID[tv];
      if(tid) return {view:'tool',catSlug:slug(ID_TO_CAT[tid]),cat:ID_TO_CAT[tid],toolSlug:tv,toolId:tid};
      if(tv) return {view:'404'};
    }
    
    var nm=sp.get('title')||sp.get('name')||sp.get('slug')||'';
    if(nm){
      try{nm=decodeURIComponent(nm);}catch(e){}
      nm=String(nm).trim();
      if(nm) return {view:'article',slug:nm};
    }
    
    var ev=sp.get('')||'';
    if(ev){
      try{ev=decodeURIComponent(ev);}catch(e){}
      ev=String(ev).trim();
      if(ev==='article'||ev==='articles') return {view:'article',slug:''};
      if(ev.indexOf('article/')===0) return {view:'article',slug:ev.slice(8)};
      if(ev.indexOf('article=')===0) return {view:'article',slug:ev.slice(8)};
      if(ev) return parseBaseVal(ev);
    }
    
    var raw=s.replace(/^\?/,'');
    if(raw.charAt(0)==='='){
      var bv=raw.slice(1).split('&')[0];
      try{bv=decodeURIComponent(bv||'');}catch(e){}
      if(bv) return parseBaseVal(bv);
      return {view:'home'};
    }
  }catch(e){}
  return null;
}

function parseArticleQuery(qs){
  try{
    var s=String(qs||'');
    if(!s)return null;
    var sp=null;try{sp=new URLSearchParams(s.charAt(0)==='?'?s:'?'+s);}catch(e){sp=null;}
    if(sp){
      var n=sp.get('title')||sp.get('name')||sp.get('slug')||sp.get('article')||'';
      if(n) return {view:'article',slug:String(n).trim()};
      var emptyVal=sp.get('')||'';
      if(emptyVal){
        var ev=String(emptyVal).trim();
        if(ev==='article'||ev==='articles') return {view:'article',slug:''};
        if(ev.indexOf('article/')===0) return {view:'article',slug:ev.slice(8)};
        if(ev.indexOf('article=')===0) return {view:'article',slug:ev.slice(8)};
      }
    }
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
  var full=String(pathname||'/');
  
  if(full.indexOf('?')!==-1){
    var qpart=full.slice(full.indexOf('?'));
    var qr=parseQueryRoute(qpart);
    if(qr) return qr;
    var aq=parseArticleQuery(qpart);
    if(aq) return aq;
    
    full=full.slice(0,full.indexOf('?'));
    if(!full) full='/';
  }
  
  if(full.indexOf('#')===0){
    var h=full.slice(1);
    if(h.indexOf('?=')===0||h.indexOf('?')===0){var ah=parseQueryRoute(h.indexOf('?')===0?h:'?'+h);if(ah) return ah;var ah2=parseArticleQuery(h);if(ah2) return ah2;}
    full=h;
  }
  var p=normalizePath(full);
  if(!p||p==='index.html')return {view:'home'};
  var parts=p.split('/').filter(Boolean);
  if(parts[0]==='article')return {view:'article',slug:parts[1]||''};
  if(parts[0]==='404')return {view:'404'};
  if(parts.length===1){if(isValidUtility(parts[0]))return {view:'category',catSlug:parts[0],cat:CAT_SLUGS[parts[0]]};return {view:'404'};}
  if(parts.length===2){if(isValidTool(parts[0],parts[1]))return {view:'tool',catSlug:parts[0],cat:CAT_SLUGS[parts[0]],toolSlug:parts[1],toolId:SLUG_TO_ID[parts[1]]};return {view:'404'};}
  return {view:'404'};
}
function routeToPath(route){
  if(!route)return '/';
  if(route.view==='home')return '/';
  
  if(route.view==='category')return '/?'+(route.catSlug||slug(route.cat||''));
  if(route.view==='tool')return '/?'+(route.catSlug||'')+'='+(route.toolSlug||'');
  if(route.view==='article')return route.slug?'/article/?title='+encodeURIComponent(route.slug):'/article/';
  if(route.view==='404')return '/404';
  return '/';
}
function articlePath(slugVal){return slugVal?'/article/?title='+encodeURIComponent(slugVal):'/article/';}
function hasPushState(){try{return !!(window.history&&window.history.pushState&&window.history.replaceState);}catch(e){return false;}}
function doNavigate(path,replace){
  var base=getBase();var target=(base?base:'')+path;
  try{
    if(hasPushState()){
      if(replace)window.history.replaceState({},'',target);else window.history.pushState({},'',target);
    }else{
      window.location.hash='#'+path;
      return true;
    }
  }catch(e){try{window.location.hash='#'+path;}catch(err){window.location.href=target;}return false;}
  try{window.dispatchEvent(new CustomEvent('ps:navigate',{detail:{path:path}}));}catch(e){}
  try{window.dispatchEvent(new CustomEvent('ps:route',{detail:routeFromPath(path)}));}catch(e){}
  return true;
}
function navigate(pathOrRoute,replace){
  var raw=typeof pathOrRoute==='string'?pathOrRoute:routeToPath(pathOrRoute);
  
  var path=raw;
  try{
    var qv=null,lv=null;
    try{var u=new URL(raw,window.location.origin);qv=u.searchParams.get('q');lv=u.searchParams.get('lang');}catch(e){}
    var rr=routeFromPath(raw);
    path=routeToPath(rr);
    if(qv&&path.indexOf('q=')===-1) path+=(path.indexOf('?')!==-1?'&':'?')+'q='+encodeURIComponent(qv);
    if(lv&&path.indexOf('lang=')===-1) path+=(path.indexOf('?')!==-1?'&':'?')+'lang='+encodeURIComponent(lv);
  }catch(e){path=raw;}
  return doNavigate(path,!!replace);
}

function redirectQueryParam(){return false;}
function currentRoute(){
  try{
    var qs=window.location.search||'';
    if(qs){
      var qr=parseQueryRoute(qs);
      if(qr) return qr;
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
window.PS={slug:slug,CATEGORIES:CATEGORIES,CATEGORY_TOOLS:CATEGORY_TOOLS,SLUG_TO_ID:SLUG_TO_ID,ID_TO_CAT:ID_TO_CAT,CAT_SLUGS:CAT_SLUGS,isValidUtility:isValidUtility,isValidTool:isValidTool,routeFromPath:routeFromPath,routeToPath:routeToPath,navigate:navigate,redirectQueryParam:redirectQueryParam,currentRoute:currentRoute,hasPushState:hasPushState,parseArticleQuery:parseArticleQuery,parseQueryRoute:parseQueryRoute,articlePath:articlePath};
})();
