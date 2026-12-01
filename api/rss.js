'use strict';
var fs = null; var path = null;
try { fs = require('fs'); path = require('path'); } catch (e) { fs = null; path = null; }
var BASE = 'https://privateshift.vercel.app';
function escXml(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function stripHtml(s){ return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\[[^\]]+\]/g, ' ').replace(/[*_]/g, '').replace(/\s+/g, ' ').trim(); }
function firstImage(cnt){
  try {
    var m = String(cnt || '').match(/<img[^>]+src\s*=\s*["']([^"']+\.(?:jpe?g|png|gif|webp|svg|bmp))["']/i);
    if (m) return m[1];
    var m2 = String(cnt || '').match(/(https?:\/\/[^\s\]]+\.(?:jpe?g|png|gif|webp))/i);
    if (m2) return m2[1];
  } catch (e) {}
  return '';
}
function parseDate(d){
  var s = String(d || '').replace(/[^0-9]/g, '');
  var y = 0, mo = 0, dy = 0;
  if (s.length === 8) { y = parseInt(s.slice(0,4),10); mo = parseInt(s.slice(4,6),10); dy = parseInt(s.slice(6,8),10); }
  else if (s.length === 6) { y = parseInt('20' + s.slice(0,2),10); mo = parseInt(s.slice(2,4),10); dy = parseInt(s.slice(4,6),10); }
  else { return new Date(); }
  var dt = new Date(Date.UTC(y, (mo||1)-1, dy||1, 12, 0, 0));
  return isNaN(dt.getTime()) ? new Date() : dt;
}
function rfc822(d){
  var days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return days[d.getUTCDay()] + ', ' + ('0'+d.getUTCDate()).slice(-2) + ' ' + months[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ' 12:00:00 +0000';
}
async function loadArticles(){
  try {
    if (fs && path) {
      var p1 = path.join(process.cwd(), 'articles.json');
      if (fs.existsSync(p1)) { var raw = fs.readFileSync(p1, 'utf8'); var arr = JSON.parse(raw); if (Array.isArray(arr) && arr.length) return arr; }
      var p2 = path.join(__dirname, '..', 'articles.json');
      if (fs.existsSync(p2)) { var raw2 = fs.readFileSync(p2, 'utf8'); var arr2 = JSON.parse(raw2); if (Array.isArray(arr2) && arr2.length) return arr2; }
    }
  } catch (e) {}
  try {
    var r = await fetch(BASE + '/articles.json', { headers: { 'Accept': 'application/json' } });
    if (r && r.ok) { var j = await r.json(); if (Array.isArray(j) && j.length) return j; }
  } catch (e) {}
  return [];
}
function buildRss(articles){
  var sorted = (articles || []).slice().sort(function(a,b){ return parseDate(b.date) - parseDate(a.date); });
  var now = new Date();
  var lastBuild = sorted.length ? rfc822(parseDate(sorted[0].date)) : rfc822(now);
  var xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">\n<channel>\n';
  xml += '  <title>PrivateShift Articles</title>\n';
  xml += '  <link>' + escXml(BASE + '/article/') + '</link>\n';
  xml += '  <description>PrivateShift articles — AI, Games, New Phones, New Tools, Gadgets and Tech. 100 free articles, updated automatically from articles.json.</description>\n';
  xml += '  <language>en</language>\n';
  xml += '  <lastBuildDate>' + lastBuild + '</lastBuildDate>\n';
  xml += '  <generator>PrivateShift RSS (api/rss.js)</generator>\n';
  xml += '  <atom:link href="' + escXml(BASE + '/rss.xml') + '" rel="self" type="application/rss+xml" />\n';
  xml += '  <image><url>' + escXml(BASE + '/icon.png') + '</url><title>PrivateShift Articles</title><link>' + escXml(BASE + '/article/') + '</link></image>\n';
  sorted.forEach(function(a){
    var title = String(a.title || '').trim();
    if (!title) return;
    var link = BASE + '/article/?title=' + encodeURIComponent(title);
    var desc = stripHtml(a.cnt || a.article || '').slice(0, 300);
    var img = firstImage(a.cnt || a.article || '');
    var pub = rfc822(parseDate(a.date));
    xml += '  <item>\n';
    xml += '    <title>' + escXml(title) + '</title>\n';
    xml += '    <link>' + escXml(link) + '</link>\n';
    xml += '    <guid isPermaLink="true">' + escXml(link) + '</guid>\n';
    xml += '    <pubDate>' + pub + '</pubDate>\n';
    xml += '    <description>' + escXml(desc) + '</description>\n';
    if (a.topic) xml += '    <category>' + escXml(String(a.topic)) + '</category>\n';
    if (a.author) xml += '    <author>noreply@privateshift.vercel.app (' + escXml(String(a.author)) + ')</author>\n';
    if (img) xml += '    <media:content url="' + escXml(img) + '" medium="image" />\n';
    if (img) xml += '    <enclosure url="' + escXml(img) + '" type="image/jpeg" length="0" />\n';
    xml += '  </item>\n';
  });
  xml += '</channel>\n</rss>\n';
  return xml;
}
module.exports = async function (req, res) {
  try {
    var articles = await loadArticles();
    var xml = buildRss(articles);
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300, must-revalidate');
    res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
    res.status(200).send(xml);
  } catch (e) {
    try {
      res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8');
      res.status(200).send('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>PrivateShift Articles</title><link>' + BASE + '/article/</link><description>PrivateShift articles.</description></channel></rss>\n');
    } catch (e2) {}
  }
};
module.exports.buildRss = buildRss;
module.exports.loadArticles = loadArticles;
