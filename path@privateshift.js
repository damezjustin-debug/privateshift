(function(){
'use strict';

// Idempotent guard — safe to load multiple times
if (window.PS && window.PS.VERSION && typeof window.PS.navigate === 'function') {
  try { console.log('[PS Core] already loaded v' + window.PS.VERSION + ', skipping re-init'); } catch(e){}
  return;
}

var PS_VERSION = '2.1.0';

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

// --- Article detection (both canonical ?=article and normalized ?article) ---
function detectArticleFromSearchParams(params){
  if (!params) return null;
  var hasArticle = false;
  var articleVal = '';
  var nameVal = '';
  try {
    if (params.get('') === 'article') hasArticle = true;
    if (params.has('article')) {
      hasArticle = true;
      articleVal = params.get('article') || '';
    }
    nameVal = params.get('name') || '';
  } catch(e) {}
  if (!hasArticle) return null;
  if (nameVal) return { name: nameVal };
  if (articleVal && articleVal !== 'true' && articleVal !== '1' && articleVal !== 'yes') return { name: articleVal };
  return { name: '' };
}

function detectArticleFromRaw(search){
  if (!search) return null;
  var raw = String(search).replace(/^\?/, '');
  if (!raw) return null;
  var parts = raw.split('&');
  var hasArticle = false;
  var nameVal = '';
  var articleVal = '';
  for (var i = 0; i < parts.length; i++){
    var p = parts[i];
    if (!p) continue;
    var eq = p.indexOf('=');
    var k, v;
    if (eq === -1){ k = p; v = ''; }
    else { k = p.slice(0, eq); v = p.slice(eq + 1); }
    try { k = decodeURIComponent(k); v = decodeURIComponent(v); } catch(e){}
    if (k === '' && v === 'article'){ hasArticle = true; continue; }
    if (k === 'article'){
      hasArticle = true;
      if (v && v !== 'true' && v !== '1' && v !== 'yes') articleVal = v;
      continue;
    }
    if (k === 'name' && v) nameVal = v;
  }
  if (!hasArticle) return null;
  if (nameVal) return { name: nameVal };
  if (articleVal) return { name: articleVal };
  return { name: '' };
}

function routeFromSearch(search){
  var params;
  try { params = new URLSearchParams(search || ''); } catch(e) { return { view: '404' }; }

  var articleInfo = detectArticleFromSearchParams(params) || detectArticleFromRaw(search);
  if (articleInfo){
    if (articleInfo.name) return { view: 'articleDetail', slug: articleInfo.name };
    return { view: 'articleList' };
  }

  var found = false;
  var result = null;
  params.forEach(function(value, key){
    if (found) return;
    if (key === 'q' || key === 'name' || key === '') return;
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

  var qs = String(search || '').replace(/^\?/, '').trim();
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
    if (parts[0] === 'article') return { view: 'articleList' };
    if (CAT_SLUGS[parts[0]]) return { view: 'category', catSlug: parts[0], cat: CAT_SLUGS[parts[0]] };
    return { view: '404' };
  }
  if (parts.length === 2) {
    if (parts[0] === 'article') return { view: 'articleDetail', slug: parts[1] };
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
  if (route.view === 'articleList'){
    return '?=article';
  }
  if (route.view === 'articleDetail'){
    var s = route.slug || '';
    return '?=article' + (s ? '&name=' + encodeURIComponent(s) : '');
  }
  return '';
}

function buildUrl(route){
  return '/' + buildQuery(route);
}

function routeToPath(route){ return buildUrl(route); }

// --- Page-type detection (safe on any page) ---
function isSPAPage(){
  try {
    return !!document.getElementById('view-home')
        || !!document.getElementById('view-tool')
        || !!document.getElementById('view-category');
  } catch(e) { return false; }
}

function isArticlePage(){
  try {
    return !!document.getElementById('ps-articles-root');
  } catch(e) { return false; }
}

function isArticleTarget(path){
  try {
    var u = new URL(path, window.location.origin);
    var sp = u.searchParams;
    if (sp.get('') === 'article') return true;
    if (sp.has('article')) return true;
    if (u.pathname === '/article') return true;
    if (u.pathname.indexOf('/article/') === 0) return true;
  } catch(e) {}
  return false;
}

// --- Cross-page safe navigate ---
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
  if (!path) return;

  var current = window.location.pathname + window.location.search;
  if (current === path && !opts.force) return;

  var onSPA = isSPAPage();
  var onArticle = isArticlePage();
  var targetIsArticle = isArticleTarget(path);

  // SPA page: soft navigation via pushState + custom event
  if (onSPA){
    try {
      if (opts.replace) window.history.replaceState({ __ps: true }, '', path);
      else window.history.pushState({ __ps: true }, '', path);
    } catch (e) {
      try { window.location.href = path; } catch(e2){}
      return;
    }
    if (opts.dispatch !== false) {
      try {
        window.dispatchEvent(new CustomEvent('ps:navigate', { detail: { path: path } }));
      } catch(e){}
    }
    return;
  }

  // Article page: soft nav if staying within articles, hard nav otherwise
  if (onArticle && targetIsArticle){
    try {
      if (opts.replace) window.history.replaceState({ __ps: true }, '', path);
      else window.history.pushState({ __ps: true }, '', path);
    } catch (e) { return; }
    if (opts.dispatch !== false) {
      // article@privateshift.js listens to popstate, not ps:navigate
      try {
        window.dispatchEvent(new PopStateEvent('popstate', { state: { __ps: true } }));
      } catch(e){
        try {
          var ev = document.createEvent('Event');
          ev.initEvent('popstate', true, true);
          window.dispatchEvent(ev);
        } catch(e2){}
      }
    }
    return;
  }

  // Cross-page nav (SPA → article, article → SPA, unknown): hard navigation
  try {
    if (opts.replace) window.location.replace(path);
    else window.location.href = path;
  } catch (e) {}
}

function currentRoute(){
  return routeFromSearch(window.location.search);
}

// --- Export ---
window.PS = {
  VERSION: PS_VERSION,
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
  currentRoute: currentRoute,
  isSPAPage: isSPAPage,
  isArticlePage: isArticlePage
};

try {
  console.log('[PS Core] loaded v' + PS_VERSION + ' | page: ' + (isSPAPage() ? 'SPA' : isArticlePage() ? 'Article' : 'Other'));
} catch(e){}

})();
