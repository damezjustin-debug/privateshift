(function(){
'use strict';

var CATEGORIES = ['pdf','image','document','create','spreadsheet','encoding','crypto','utilities'];

var CATEGORY_TOOLS = {
  pdf:['mergePdf','splitPdf','rotatePdf','imagesToPdf','pdfToImages','pdfToText','pdfToDocx','compressPdf','watermarkPdf','addPageNumbers'],
  image:['imageFormatConverter','svgConverter','imageToSvg','compressImage','imageResize','watermarkImage','removeBg'],
  document:['docxToPdf','textToPdf','markdownToPdf','markdownToHtml','docxToCsv','csvToDocx','docxToTxt','docxToImage','imageToDocx','pptxToPdf','pdfToPptx','pptxToImages','imagesToPptx'],
  create:['docEditor'],
  spreadsheet:['xlsxToCsv','csvToXlsx','csvToJson'],
  encoding:['base64Tool','base32Tool','textToBinary','textToUnicode','textToHex','jsCompress','htmlCompress','cssCompress','htmlMixedCompress'],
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

function routeFromSearch(search){
  var params;
  try { params = new URLSearchParams(search || ''); } catch(e) { return { view: '404' }; }
  var found = false;
  var result = null;
  params.forEach(function(value, key){
    if (found) return;
    var cat = CAT_SLUGS[key];
    if (!cat) return;
    found = true;
    if (!value){
      result = { view: 'category', catSlug: key, cat: cat };
      return;
    }
    var tid = SLUG_TO_ID[value];
    if (tid && ID_TO_CAT[tid] === cat){
      result = { view: 'tool', catSlug: key, cat: cat, toolSlug: value, toolId: tid };
    } else {
      result = { view: '404' };
    }
  });
  if (found) return result;
  var qs = (search || '').replace(/^\?/, '').trim();
  if (!qs) return { view: 'home' };
  var remaining = qs.split('&').filter(function(p){
    var k = p.split('=')[0];
    return k !== 'q' && k !== '';
  });
  if (remaining.length === 0) return { view: 'home' };
  return { view: '404' };
}

function routeFromPath(pathname){
  var p = String(pathname || '/').replace(/\/+$/g,'').replace(/^\/+/,'');
  if (!p) return { view: 'home' };
  var parts = p.split('/').filter(Boolean);
  if (parts.length === 1) {
    if (CAT_SLUGS[parts[0]]) return { view: 'category', catSlug: parts[0], cat: CAT_SLUGS[parts[0]] };
    return { view: '404' };
  }
  if (parts.length === 2) {
    if (isValidTool(parts[0], parts[1])) {
      return { view: 'tool', catSlug: parts[0], cat: CAT_SLUGS[parts[0]], toolSlug: parts[1], toolId: SLUG_TO_ID[parts[1]] };
    }
    return { view: '404' };
  }
  return { view: '404' };
}

function buildQuery(route){
  if (!route || route.view === 'home' || route.view === '404') return '';
  if (route.view === 'category'){
    var cs = route.catSlug || slug(route.cat || '');
    return cs ? ('?' + cs) : '';
  }
  if (route.view === 'tool'){
    var c = route.catSlug || slug(route.cat || (route.toolId ? ID_TO_CAT[route.toolId] : '') || '');
    var t = route.toolSlug || slug(route.toolId || '');
    if (c && t) return '?' + c + '=' + t;
  }
  return '';
}

function buildUrl(route){
  return '/' + buildQuery(route);
}

function routeToPath(route){ return buildUrl(route); }

function navigate(pathOrRoute, opts){
  opts = opts || {};
  var path;
  if (typeof pathOrRoute === 'string'){
    path = pathOrRoute;
  } else if (pathOrRoute && pathOrRoute.view){
    path = buildUrl(pathOrRoute);
  } else {
    return;
  }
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

function currentRoute(){
  return routeFromSearch(window.location.search);
}

window.PS = {
  slug: slug,
  CATEGORIES: CATEGORIES,
  CATEGORY_TOOLS: CATEGORY_TOOLS,
  SLUG_TO_ID: SLUG_TO_ID,
  ID_TO_CAT: ID_TO_CAT,
  CAT_SLUGS: CAT_SLUGS,
  isValidUtility: isValidUtility,
  isValidTool: isValidTool,
  routeFromSearch: routeFromSearch,
  routeFromPath: routeFromPath,
  buildQuery: buildQuery,
  buildUrl: buildUrl,
  routeToPath: routeToPath,
  navigate: navigate,
  currentRoute: currentRoute
};
})();
