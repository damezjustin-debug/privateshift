'use strict';
var fs = null; var path = null;
try { fs = require('fs'); path = require('path'); } catch (e) { fs = null; path = null; }
var BASE = 'https://privateshift.vercel.app';
var FALLBACK_CATS = {
  pdf: ['mergePdf','splitPdf','rotatePdf','imagesToPdf','pdfToImages','pdfToText','pdfToDocx','compressPdf','watermarkPdf','addPageNumbers','pdfToPptx'],
  image: ['imageFormatConverter','svgConverter','imageToSvg','compressImage','imageResize','watermarkImage','removeBg','ocrTool'],
  document: ['docxToPdf','textToPdf','markdownToPdf','markdownToHtml','docxToCsv','csvToDocx','docxToTxt','docxToImage','imageToDocx','pptxToPdf','pptxToImages','imagesToPptx','documentTranslator'],
  create: ['docEditor'],
  spreadsheet: ['xlsxToCsv','csvToXlsx','csvToJson'],
  encoding: ['base64Tool','base32Tool','textToBinary','textToUnicode','textToHex'],
  crypto: ['sha256Tool','jwtTool'],
  utilities: ['uuidGenerator','textToSpeech','passwordGenerator','qrCodeGenerator','barcodeGenerator','randomPicker','pomodoroTimer','screenCalculator','unitConverter','mp4ToMp3','audioNoiseRemover','jsCompress','htmlCompress','cssCompress','htmlMixedCompress']
};
var FALLBACK_CATEGORIES = ['pdf','image','document','create','spreadsheet','encoding','crypto','utilities'];
function slug(id){ return String(id).replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, ''); }
function slugifyTitle(title){ var s = String(title || '').trim(); s = s.replace(/[^\w\s\u00C0-\u024F\u0600-\u06FF\u4E00-\u9FFF-]/g, '').replace(/\s+/g, '-'); return s; }
function escXml(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function formatDate(d){ var s = String(d || '').replace(/[^0-9]/g, ''); if (s.length === 8) return s.slice(0,4) + '-' + s.slice(4,6) + '-' + s.slice(6,8); if (s.length === 6) return '20' + s.slice(0,2) + '-' + s.slice(2,4) + '-' + s.slice(4,6); return undefined; }
function balanced(src, start, openCh, closeCh){
  var depth = 0; var inStr = null; var esc = false;
  for (var i = start; i < src.length; i++){ var ch = src[i];
    if (inStr){ if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === inStr) inStr = null; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { inStr = ch; continue; }
    if (ch === openCh) depth++; else if (ch === closeCh){ depth--; if (depth === 0) return src.slice(start, i + 1); }
  } return null;
}
function safeEval(src){ try { return (new Function('return (' + src + ')'))(); } catch (e) { return null; } }
function parseRouting(src){
  if (!src) return null;
  try {
    var catMatch = src.match(/CATEGORIES\s*=\s*\[/);
    var toolsMatch = src.match(/CATEGORY_TOOLS\s*=\s*\{/);
    if (!catMatch || !toolsMatch) return null;
    var catSrc = balanced(src, catMatch.index + catMatch[0].length - 1, '[', ']');
    var toolsSrc = balanced(src, toolsMatch.index + toolsMatch[0].length - 1, '{', '}');
    if (!catSrc || !toolsSrc) return null;
    var cats = safeEval(catSrc); var tools = safeEval(toolsSrc);
    if (!Array.isArray(cats) || !cats.length) return null;
    if (!tools || typeof tools !== 'object') return null;
    var ok = cats.some(function(c){ return Array.isArray(tools[c]) && tools[c].length; });
    if (!ok) return null;
    return { categories: cats, toolsByCat: tools };
  } catch (e) { return null; }
}
function readFileIfExists(p){ try { if (fs && path && fs.existsSync(p)) return fs.readFileSync(p, 'utf8'); } catch (e) {} return null; }
async function loadRouting(){
  var candidates = [];
  try { if (fs && path){ candidates.push(path.join(process.cwd(), 'script.js')); candidates.push(path.join(__dirname, '..', 'script.js')); candidates.push(path.join(__dirname, '..', 'path@privateshift.js')); candidates.push(path.join(__dirname, '..', 'article', 'index.html')); } } catch (e) {}
  for (var i = 0; i < candidates.length; i++){ var parsed = parseRouting(readFileIfExists(candidates[i])); if (parsed) return parsed; }
  var urls = [BASE + '/script.js', BASE + '/path@privateshift.js', BASE + '/article/'];
  for (var j = 0; j < urls.length; j++){ try { var r = await fetch(urls[j], { headers: { 'Accept': 'text/html,application/javascript' } }); if (r && r.ok){ var txt = await r.text(); var p2 = parseRouting(txt); if (p2) return p2; } } catch (e) {} }
  return { categories: FALLBACK_CATEGORIES, toolsByCat: FALLBACK_CATS };
}
async function loadArticles(){
  try { if (fs && path) { var p1 = path.join(process.cwd(), 'articles.json'); if (fs.existsSync(p1)) { var raw = fs.readFileSync(p1, 'utf8'); var arr = JSON.parse(raw); if (Array.isArray(arr) && arr.length) return arr; } var p2 = path.join(__dirname, '..', 'articles.json'); if (fs.existsSync(p2)) { var raw2 = fs.readFileSync(p2, 'utf8'); var arr2 = JSON.parse(raw2); if (Array.isArray(arr2) && arr2.length) return arr2; } } } catch (e) {}
  try { var r = await fetch(BASE + '/articles.json', { headers: { 'Accept': 'application/json' } }); if (r && r.ok) { var j = await r.json(); if (Array.isArray(j) && j.length) return j; } } catch (e) {}
  return [{ title: 'The Easter Egg 2026' }, { title: 'Harmony Updates 2026' }];
}
function buildUrls(articles, routing){
  var cats = (routing && routing.categories) || FALLBACK_CATEGORIES;
  var byCat = (routing && routing.toolsByCat) || FALLBACK_CATS;
  var urls = [];
  function push(loc, changefreq, priority, lastmod){ var u = { loc: loc, changefreq: changefreq, priority: priority }; if (lastmod) u.lastmod = lastmod; urls.push(u); }
  push(BASE + '/', 'daily', '1.0');
  push(BASE + '/article/', 'weekly', '0.7');
  push(BASE + '/?article', 'weekly', '0.7');
  push(BASE + '/rss.xml', 'daily', '0.6');
  push(BASE + '/feed.xml', 'daily', '0.6');
  push(BASE + '/feed', 'daily', '0.6');
  push(BASE + '/sitemap.xml', 'daily', '0.5');
  push(BASE + '/sitemap.txt', 'daily', '0.5');
  push(BASE + '/robots.txt', 'monthly', '0.3');
  push(BASE + '/articles.json', 'daily', '0.5');
  push(BASE + '/manifest.json', 'monthly', '0.3');
  cats.forEach(function(cat){
    push(BASE + '/?' + cat, 'weekly', '0.9');
    push(BASE + '/' + cat, 'weekly', '0.9');
    (byCat[cat] || []).forEach(function(id){ var s = slug(id); push(BASE + '/?' + cat + '=' + s, 'monthly', '0.8'); push(BASE + '/' + cat + '/' + s, 'monthly', '0.8'); });
  });
  (articles || []).forEach(function(a){
    var title = String(a.title || '').trim(); if (!title) return;
    var s = slugifyTitle(title); if (!s) return;
    var lastmod = formatDate(a.date);
    push(BASE + '/article/?title=' + encodeURIComponent(title), 'monthly', '0.6', lastmod);
    push(BASE + '/article/' + s, 'monthly', '0.6', lastmod);
    push(BASE + '/?article=' + encodeURIComponent(s), 'monthly', '0.6', lastmod);
  });
  var seen = {}; var out = [];
  urls.forEach(function(u){ if (!seen[u.loc]) { seen[u.loc] = 1; out.push(u); } });
  return out;
}
module.exports = async function (req, res) {
  try {
    var format = 'xml';
    try { if (req.query && req.query.format) format = String(req.query.format); } catch (e) {}
    if (!format && req.url && req.url.indexOf('sitemap.txt') !== -1) format = 'txt';
    var routing = await loadRouting();
    var articles = await loadArticles();
    var urls = buildUrls(articles, routing);
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300, must-revalidate');
    if (format === 'txt') { res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.status(200).send(urls.map(function(u){ return u.loc; }).join('\n') + '\n'); return; }
    var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    urls.forEach(function(u){ xml += '  <url><loc>' + escXml(u.loc) + '</loc>'; if (u.lastmod) xml += '<lastmod>' + escXml(u.lastmod) + '</lastmod>'; xml += '<changefreq>' + u.changefreq + '</changefreq><priority>' + u.priority + '</priority></url>\n'; });
    xml += '</urlset>\n';
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  } catch (e) {
    try { res.setHeader('Content-Type', 'application/xml; charset=utf-8'); res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + BASE + '/</loc><changefreq>daily</changefreq><priority>1.0</priority></url></urlset>\n'); } catch (e2) {}
  }
};
module.exports.buildUrls = buildUrls;
module.exports.loadRouting = loadRouting;
module.exports.loadArticles = loadArticles;
module.exports.parseRouting = parseRouting;
