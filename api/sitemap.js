// PrivateShift Sitemap v2.14.0 - Vercel Serverless Function
// GET /sitemap.xml  -> application/xml
// GET /sitemap.txt  -> text/plain (satu URL per baris)
// Isi: HANYA URL kanonis ?= (/, /?pdf, /?pdf=compress-pdf, /?article, /?article=slug).
// TIDAK ADA clean path (/pdf/merge-pdf, /article/slug), ?q=, ?lang=, /404, /index.html, /article/index.html.
// Artikel dibaca dari ../articles.json (fallback: fetch /articles.json, fallback: daftar statis 2 artikel).
'use strict';
var fs = null; var path = null;
try { fs = require('fs'); path = require('path'); } catch (e) { fs = null; path = null; }
var BASE = 'https://privateshift.vercel.app';
var CATS = {
  pdf: ['mergePdf','splitPdf','rotatePdf','imagesToPdf','pdfToImages','pdfToText','pdfToDocx','compressPdf','watermarkPdf','addPageNumbers','pdfToPptx'],
  image: ['imageFormatConverter','svgConverter','imageToSvg','compressImage','imageResize','watermarkImage','removeBg','ocrTool'],
  document: ['docxToPdf','textToPdf','markdownToPdf','markdownToHtml','docxToCsv','csvToDocx','docxToTxt','docxToImage','imageToDocx','pptxToPdf','pptxToImages','imagesToPptx','documentTranslator'],
  create: ['docEditor'],
  spreadsheet: ['xlsxToCsv','csvToXlsx','csvToJson'],
  encoding: ['base64Tool','base32Tool','textToBinary','textToUnicode','textToHex'],
  crypto: ['sha256Tool','jwtTool'],
  utilities: ['uuidGenerator','textToSpeech','passwordGenerator','qrCodeGenerator','barcodeGenerator','randomPicker','pomodoroTimer','screenCalculator','unitConverter','mp4ToMp3','audioNoiseRemover','jsCompress','htmlCompress','cssCompress','htmlMixedCompress']
};
function slug(id){ return String(id).replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, ''); }
function slugifyTitle(title){
  var s = String(title || '').trim();
  // Sama seperti artSlugify di index.html: buang simbol, spasi jadi -.
  s = s.replace(/[^\w\s\u00C0-\u024F\u0600-\u06FF\u4E00-\u9FFF-]/g, '').replace(/\s+/g, '-');
  return s;
}
function escXml(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
async function loadArticles(){
  // 1) Baca file lokal (Vercel: project root / articles.json)
  try {
    if (fs && path) {
      var p1 = path.join(process.cwd(), 'articles.json');
      if (fs.existsSync(p1)) { var raw = fs.readFileSync(p1, 'utf8'); var arr = JSON.parse(raw); if (Array.isArray(arr) && arr.length) return arr; }
      var p2 = path.join(__dirname, '..', 'articles.json');
      if (fs.existsSync(p2)) { var raw2 = fs.readFileSync(p2, 'utf8'); var arr2 = JSON.parse(raw2); if (Array.isArray(arr2) && arr2.length) return arr2; }
    }
  } catch (e) {}
  // 2) Fetch dari origin (kalau file tidak terbaca di runtime)
  try {
    var r = await fetch(BASE + '/articles.json', { headers: { 'Accept': 'application/json' } });
    if (r && r.ok) { var j = await r.json(); if (Array.isArray(j) && j.length) return j; }
  } catch (e) {}
  // 3) Fallback statis: 2 artikel yang ada di repo saat v2.14.0
  return [{ title: 'The Easter Egg 2026' }, { title: 'Harmony Updates 2026' }];
}
function buildUrls(articles){
  var urls = [{ loc: BASE + '/', changefreq: 'daily', priority: '1.0' }];
  Object.keys(CATS).forEach(function(cat){
    urls.push({ loc: BASE + '/?' + cat, changefreq: 'weekly', priority: '0.9' });
    (CATS[cat] || []).forEach(function(id){
      urls.push({ loc: BASE + '/?' + cat + '=' + slug(id), changefreq: 'monthly', priority: '0.8' });
    });
  });
  urls.push({ loc: BASE + '/?article', changefreq: 'weekly', priority: '0.7' });
  (articles || []).forEach(function(a){
    var s = slugifyTitle(a.title || '');
    if (!s) return;
    urls.push({ loc: BASE + '/?article=' + encodeURIComponent(s), changefreq: 'monthly', priority: '0.6', lastmod: a.date || undefined });
  });
  // Dedup, jaga urutan.
  var seen = {}; var out = [];
  urls.forEach(function(u){ if (!seen[u.loc]) { seen[u.loc] = 1; out.push(u); } });
  return out;
}
module.exports = async function (req, res) {
  try {
    var format = 'xml';
    try { if (req.query && req.query.format) format = String(req.query.format); } catch (e) {}
    if (!format && req.url && req.url.indexOf('sitemap.txt') !== -1) format = 'txt';
    var articles = await loadArticles();
    var urls = buildUrls(articles);
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
    if (format === 'txt') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.status(200).send(urls.map(function(u){ return u.loc; }).join('\n') + '\n');
      return;
    }
    var xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
    urls.forEach(function(u){
      xml += '  <url><loc>' + escXml(u.loc) + '</loc>';
      if (u.lastmod) xml += '<lastmod>' + escXml(u.lastmod) + '</lastmod>';
      xml += '<changefreq>' + u.changefreq + '</changefreq><priority>' + u.priority + '</priority></url>\n';
    });
    xml += '</urlset>\n';
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.status(200).send(xml);
  } catch (e) {
    // Jangan 404: sitemap harus selalu 200 dengan isi minimal, biar Search Console tidak lapor 404 lagi.
    try {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + BASE + '/</loc><changefreq>daily</changefreq><priority>1.0</priority></url></urlset>\n');
    } catch (e2) {}
  }
};
