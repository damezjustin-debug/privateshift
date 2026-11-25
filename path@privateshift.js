// PrivateShift Router v2.4 - AUTO + COMPAT all browsers
// Auto: history/hash fallback, base detection, 58 tools, query legacy, CustomEvent polyfill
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
function isValidUtility(uSlug){return !!CAT_SLUGS[uSlug];}
function isValidTool(catSlug,toolSlug){var cat=CAT_SLUGS[catSlug];if(!cat)return false;var tid=SLUG_TO_ID[toolSlug];if(!tid)return false;return ID_TO_CAT[tid]===cat;}
function getBase(){try{var b=document.querySelector('base');if(b&&b.getAttribute('href')){var h=b.getAttribute('href');if(h&&h!=='/')return h.replace(/\/+$/,'');}}catch(e){}return '';}
function normalizePath(pathname){
  var p=String(pathname||'/');
  try{p=decodeURIComponent(p);}catch(e){}
  p=p.replace(/\/+/g,'/').replace(/\/+$/,'').replace(/^\/+/,'');
  // hash fallback: #/pdf/merge-pdf  or  #pdf
  if(p.indexOf('#')===0)p=p.replace(/^#\/?/,'');
  return p;
}
function routeFromPath(pathname){
  var p=normalizePath(pathname);
  if(!p)return {view:'home'};
  // hash mode: location.hash like #/pdf/merge-pdf
  if(String(pathname||'').indexOf('#')!==-1&&p!==normalizePath(window.location.pathname)){
    // already normalized from hash, continue
  }
  var parts=p.split('/').filter(Boolean);
  if(parts.length===1){if(isValidUtility(parts[0]))return {view:'category',catSlug:parts[0],cat:CAT_SLUGS[parts[0]]};return {view:'404'};}
  if(parts.length===2){if(isValidTool(parts[0],parts[1]))return {view:'tool',catSlug:parts[0],cat:CAT_SLUGS[parts[0]],toolSlug:parts[1],toolId:SLUG_TO_ID[parts[1]]};return {view:'404'};}
  return {view:'404'};
}
function routeToPath(route){
  if(!route)return '/';
  if(route.view==='home')return '/';
  if(route.view==='category')return '/'+(route.catSlug||slug(route.cat||''));
  if(route.view==='tool')return '/'+(route.catSlug||'')+'/'+(route.toolSlug||'');
  if(route.view==='404')return '/404';
  return '/';
}
function hasPushState(){try{return !!(window.history&&window.history.pushState&&window.history.replaceState);}catch(e){return false;}}
function doNavigate(path,replace){
  var base=getBase();var target=(base?base:'')+path;
  try{
    if(hasPushState()){
      if(replace)window.history.replaceState({},'',target);else window.history.pushState({},'',target);
    }else{
      // hash fallback for old browsers (IE, UC Mini, Opera Mini)
      if(replace)window.location.replace('#'+path);else window.location.hash='#'+path;
      return true;
    }
  }catch(e){
    try{window.location.hash='#'+path;}catch(err){window.location.href=target;}
    return false;
  }
  try{window.dispatchEvent(new CustomEvent('ps:navigate',{detail:{path:path}}));}catch(e){}
  try{window.dispatchEvent(new CustomEvent('ps:route',{detail:routeFromPath(path)}));}catch(e){}
  return true;
}
function navigate(pathOrRoute,replace){
  var path=typeof pathOrRoute==='string'?pathOrRoute:routeToPath(pathOrRoute);
  return doNavigate(path,!!replace);
}
function redirectQueryParam(){
  try{
    var qs=window.location.search||'';
    if(!qs)return false;
    var sp=new URLSearchParams(qs);
    var target=null;var extra='';
    var legacy=sp.get(''); // ?=article  -> key ''? Actually ? =article gives key '=article'
    // legacy: /?=article , /?pdf , /?pdf/merge-pdf , /?q=...
    var raw=qs.replace(/^\?/,'');
    if(raw.indexOf('=article')===0||raw==='=article'||raw.indexOf('article')===0){target='/?=article';}
    else if(raw.indexOf('=')===0){target='/?'+raw.slice(1);}
    else if(sp.get('cat')&&sp.get('tool')){target='/'+sp.get('cat')+'/'+sp.get('tool');}
    else if(sp.get('tool')){var tid=sp.get('tool');var cat=ID_TO_CAT[tid]||ID_TO_CAT[SLUG_TO_ID[tid]];if(cat)target='/'+slug(cat)+'/'+slug(tid);}
    else if(sp.get('q')){extra='?q='+encodeURIComponent(sp.get('q'));}
    else if(raw&&raw.indexOf('=')===-1&&raw.indexOf('&')===-1){
      // /?pdf  or /?pdf/merge-pdf
      var clean=decodeURIComponent(raw).split('&')[0];
      if(clean&&clean!=='/'&&isValidUtility(clean.split('/')[0]))target='/'+clean;
    }
    if(sp.get('lang')){extra=(extra?extra+'&':'?')+'lang='+encodeURIComponent(sp.get('lang'));}
    if(target){var get=(extra||'');window.location.replace(target+get);return true;}
    if(extra&&raw.indexOf('q=')!==-1){window.location.replace('/'+extra);return true;}
    return false;
  }catch(e){return false;}
}
function currentRoute(){
  try{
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
window.PS={slug:slug,CATEGORIES:CATEGORIES,CATEGORY_TOOLS:CATEGORY_TOOLS,SLUG_TO_ID:SLUG_TO_ID,ID_TO_CAT:ID_TO_CAT,CAT_SLUGS:CAT_SLUGS,isValidUtility:isValidUtility,isValidTool:isValidTool,routeFromPath:routeFromPath,routeToPath:routeToPath,navigate:navigate,redirectQueryParam:redirectQueryParam,currentRoute:currentRoute,hasPushState:hasPushState};
})();
