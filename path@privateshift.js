(function(){
'use strict';

var CATEGORIES = ['pdf','image','document','create','spreadsheet','encoding','crypto','utilities'];

var CATEGORY_TOOLS = {
  pdf:['mergePdf','splitPdf','rotatePdf','imagesToPdf','pdfToImages','pdfToText','pdfToDocx','compressPdf','watermarkPdf','addPageNumbers'],
  image:['imageFormatConverter','svgConverter','imageToSvg','compressImage','imageResize','watermarkImage','removeBg'],
  document:['docxToPdf','textToPdf','markdownToPdf','markdownToHtml','docxToCsv','csvToDocx','docxToTxt','docxToImage','imageToDocx'],
  create:['docEditor'],
  spreadsheet:['xlsxToCsv','csvToXlsx','csvToJson'],
  encoding:['base64Tool','base32Tool','textToBinary','textToUnicode','textToHex'],
  crypto:['sha256Tool','jwtTool'],
  utilities:['uuidGenerator','textToSpeech','passwordGenerator','qrCodeGenerator','barcodeGenerator','randomPicker','pomodoroTimer','screenCalculator','unitConverter','mp4ToMp3','audioNoiseRemover']
};

function slug(id){
  return String(id).replace(/([A-Z])/g,'-$1').toLowerCase().replace(/^-/,'');
}

var SLUG_TO_ID = {};
var ID_TO_CAT = {};
var CAT_SLUGS = {};

for (var i = 0; i < CATEGORIES.length; i++) {
  var cat = CATEGORIES[i];
  CAT_SLUGS[slug(cat)] = cat;
  var tools = CATEGORY_TOOLS[cat] || [];
  for (var j = 0; j < tools.length; j++) {
    var tid = tools[j];
    SLUG_TO_ID[slug(tid)] = tid;
    ID_TO_CAT[tid] = cat;
  }
}

function isValidUtility(uSlug){
  return !!CAT_SLUGS[uSlug];
}

function isValidTool(catSlug, toolSlug){
  var cat = CAT_SLUGS[catSlug];
  if (!cat) return false;
  var tid = SLUG_TO_ID[toolSlug];
  if (!tid) return false;
  return ID_TO_CAT[tid] === cat;
}

function routeFromPath(pathname){
  var p = String(pathname || '/').replace(/\/+$/g,'').replace(/^\/+/,'');
  if (!p) return { view: 'home' };
  var parts = p.split('/').filter(Boolean);
  if (parts.length === 1) {
    if (isValidUtility(parts[0])) {
      return { view: 'category', catSlug: parts[0], cat: CAT_SLUGS[parts[0]] };
    }
    return { view: '404' };
  }
  if (parts.length === 2) {
    if (isValidTool(parts[0], parts[1])) {
      return {
        view: 'tool',
        catSlug: parts[0],
        cat: CAT_SLUGS[parts[0]],
        toolSlug: parts[1],
        toolId: SLUG_TO_ID[parts[1]]
      };
    }
    return { view: '404' };
  }
  return { view: '404' };
}

function routeToPath(route){
  if (!route) return '/';
  if (route.view === 'home') return '/';
  if (route.view === 'category') {
    var cs = route.catSlug || slug(route.cat || '');
    return cs ? ('/' + cs) : '/';
  }
  if (route.view === 'tool') {
    var c2 = route.catSlug || slug(route.cat || (route.toolId ? ID_TO_CAT[route.toolId] : '') || '');
    var t2 = route.toolSlug || slug(route.toolId || '');
    if (c2 && t2) return '/' + c2 + '/' + t2;
  }
  return '/';
}

function navigate(pathOrRoute, opts){
  opts = opts || {};
  var path = (typeof pathOrRoute === 'string') ? pathOrRoute : routeToPath(pathOrRoute);
  if (!path) return;
  var current = window.location.pathname + window.location.search;
  if (current === path && !opts.force) return;
  try {
    if (opts.replace) window.history.replaceState({ __ps: true }, '', path);
    else window.history.pushState({ __ps: true }, '', path);
  } catch (e) { return; }
  if (opts.dispatch !== false) {
    window.dispatchEvent(new CustomEvent('ps:navigate', { detail: { path: path } }));
  }
}

function redirectQueryParam(){
  try {
    var params = new URLSearchParams(window.location.search || '');
    var pages = params.get('pages');
    var tool = params.get('tool');
    if (!pages) return false;
    var target = '/' + pages;
    if (tool) target += '/' + tool;
    params.delete('pages');
    params.delete('tool');
    var extra = params.toString();
    if (extra) target += '?' + extra;
    window.location.replace(target);
    return true;
  } catch (e) {
    return false;
  }
}

function currentRoute(){
  return routeFromPath(window.location.pathname);
}

function initInterceptor(){
  window.addEventListener('ps:navigate', function(e){
    try {
      window.dispatchEvent(new CustomEvent('ps:route', { detail: e.detail }));
    } catch (err) {}
  });
}

initInterceptor();

window.PS = {
  slug: slug,
  CATEGORIES: CATEGORIES,
  CATEGORY_TOOLS: CATEGORY_TOOLS,
  SLUG_TO_ID: SLUG_TO_ID,
  ID_TO_CAT: ID_TO_CAT,
  CAT_SLUGS: CAT_SLUGS,
  isValidUtility: isValidUtility,
  isValidTool: isValidTool,
  routeFromPath: routeFromPath,
  routeToPath: routeToPath,
  navigate: navigate,
  redirectQueryParam: redirectQueryParam,
  currentRoute: currentRoute
};
})();
