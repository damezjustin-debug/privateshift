(function(){
'use strict';
if (window.__PS_ARTICLES_INIT__) return;
window.__PS_ARTICLES_INIT__ = true;

var DATA_URL = '/articles.json';
var ROOT_ID = 'ps-articles-root';
var LIST_URL = '/?=article';
var cache = null;
var pending = null;
var gtDebounceTimer = null;

console.log('[PS Articles v3] init:', window.location.pathname + window.location.search);

function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
}

function unesc(s){
  return String(s).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

function slugify(title){
  return String(title || '').trim()
    .replace(/[^\w\s\u00C0-\u024F\u0600-\u06FF\u4E00-\u9FFF-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function safeHref(u){
  var s = String(u || '').trim();
  if (/^(https?:|mailto:|\/)/i.test(s)) return s;
  return '#';
}

function safeSrc(u){
  var s = String(u || '').trim();
  if (/^(https?:|\/)/i.test(s)) return s;
  return '';
}

function tryParse(s){ try { return JSON.parse(s); } catch (e) { return undefined; } }

function parseJSONLoose(raw){
  var original = String(raw || '');
  if (original.charCodeAt(0) === 0xFEFF) original = original.slice(1);
  var direct = tryParse(original);
  if (direct !== undefined) return { ok: true, data: direct, repaired: false };

  var s = original;
  var repaired = false;
  if (/\/\/|\/\*/.test(s)){
    var noComment = s.replace(/(^|\n)\s*\/\/[^\n]*/g, '$1').replace(/\/\*[\s\S]*?\*\//g, '');
    if (noComment !== s){ s = noComment; repaired = true; }
  }
  var noTrail = s.replace(/,(\s*[}\]])/g, '$1');
  if (noTrail !== s){ s = noTrail; repaired = true; }
  var withComma = s.replace(/([}\]])(\s*)([{\[])/g, '$1,$3');
  if (withComma !== s){ s = withComma; repaired = true; }

  var attempt = tryParse(s);
  if (attempt !== undefined) return { ok: true, data: attempt, repaired: repaired };
  return { ok: false, error: new Error('JSON_PARSE_ERROR') };
}

var YT_RE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

function extractYouTubeId(url){
  var s = unesc(String(url || '').trim());
  var m = s.match(YT_RE);
  return m ? m[1] : null;
}

function buildYouTubeThumb(videoId){
  return '<div class="ps-a-yt" data-yt="' + esc(videoId) + '" role="button" tabindex="0" aria-label="Play YouTube video">'
    + '<img src="https://i.ytimg.com/vi/' + esc(videoId) + '/hqdefault.jpg" alt="" loading="lazy" decoding="async">'
    + '<span class="ps-a-yt-play" aria-hidden="true">'
    + '<svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>'
    + '</span></div>';
}

function parseArticle(text){
  if (!text) return '';
  var s = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  var media = [];
  s = s.replace(/\[([^\]]+)\]/g, function(_, content){ media.push(content); return '\u0000M' + (media.length - 1) + '\u0000'; });
  s = s.split('/n').join('<br>');
  s = s.replace(/\r\n|\r|\n/g, '<br>');
  s = s.replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
  s = s.replace(/_([^_\n]+)_/g, '<em>$1</em>');
  s = s.replace(/\u0000M(\d+)\u0000/g, function(_, idx){
    var c = media[parseInt(idx, 10)];
    var lo = String(c).toLowerCase();
    var ytId = extractYouTubeId(c);
    if (ytId) return buildYouTubeThumb(ytId);
    if (/\.(jpe?g|png|gif|webp|svg|bmp)$/i.test(lo)){
      var src = safeSrc(c); if (!src) return esc(c);
      return '<img src="' + esc(src) + '" loading="lazy" decoding="async" alt="">';
    }
    if (/\.(mp4|webm|ogg|mov)$/i.test(lo)){
      var vsrc = safeSrc(c); if (!vsrc) return esc(c);
      return '<video controls preload="none" playsinline><source src="' + esc(vsrc) + '"></video>';
    }
    return '<a href="' + esc(safeHref(c)) + '" target="_blank" rel="noopener noreferrer">' + esc(c) + '</a>';
  });
  var lines = s.split(/<br\s*\/?>/i);
  var out = [];
  for (var i = 0; i < lines.length; i++){
    var ln = lines[i].trim();
    if (!ln) continue;
    if (/^\s*<(img|video|div)/i.test(ln)) out.push(ln);
    else out.push('<p>' + ln + '</p>');
  }
  return out.join('');
}

function previewText(text){
  return String(text || '').replace(/\[[^\]]+\]/g, ' ').replace(/[*_]/g, '').replace(/\/n/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160);
}

function parseDate(v){ if (!v) return 0; var t = Date.parse(v); return isNaN(t) ? 0 : t; }

function sortArticles(articles){
  var copy = articles.slice();
  if (copy.some(function(a){ return !!parseDate(a.date); }))
    copy.sort(function(a, b){ return parseDate(b.date) - parseDate(a.date); });
  return copy;
}

function fetchArticles(forceFresh){
  if (cache && !forceFresh) return Promise.resolve(cache);
  if (pending && !forceFresh) return pending;
  var opts = forceFresh ? { cache: 'reload' } : { cache: 'no-cache' };
  var p = fetch(DATA_URL, opts)
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
    .then(function(raw){
      var result = parseJSONLoose(raw);
      if (!result.ok){ var err = new Error('JSON_PARSE_ERROR'); throw err; }
      cache = Array.isArray(result.data) ? result.data : [];
      return cache;
    });
  if (!forceFresh){ pending = p; p.catch(function(){ pending = null; }); }
  return p;
}

function findArticle(slug){
  if (!cache) return null;
  var t = String(slug || '').toLowerCase();
  for (var i = 0; i < cache.length; i++){
    if (slugify(cache[i].title).toLowerCase() === t) return cache[i];
  }
  return null;
}

function setMeta(title, desc, kws, canonPath){
  document.title = title;
  var base = window.location.origin;
  function set(sel, attr, val){ var el = document.querySelector(sel); if (el) el.setAttribute(attr, val); }
  set('meta[name="description"]', 'content', desc);
  set('meta[name="keywords"]', 'content', kws);
  set('link[rel="canonical"]', 'href', base + canonPath);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', desc);
  set('meta[property="og:url"]', 'content', base + canonPath);
  set('meta[name="twitter:title"]', 'content', title);
  set('meta[name="twitter:description"]', 'content', desc);
}

function getRoot(){
  var r = document.getElementById(ROOT_ID);
  if (!r){ r = document.createElement('main'); r.id = ROOT_ID; r.className = 'ps-a-main'; document.body.appendChild(r); }
  return r;
}

function ensureEmbedStyles(){
  if (document.getElementById('ps-a-embed-style')) return;
  var style = document.createElement('style');
  style.id = 'ps-a-embed-style';
  style.textContent = [
    '.ps-a-yt{position:relative;display:block;width:100%;max-width:720px;margin:20px auto;border:2px solid #111;border-radius:10px;overflow:hidden;background:#000;cursor:pointer;aspect-ratio:16/9;transition:transform .2s,box-shadow .2s}',
    '.ps-a-yt:hover{transform:translate(-1px,-1px);box-shadow:3px 3px 0 #111}',
    '.ps-a-yt img{width:100%;height:100%;object-fit:cover;display:block}',
    '.ps-a-yt-play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;background:rgba(0,0,0,.75);border:3px solid #fff;color:#fff;display:flex;align-items:center;justify-content:center;pointer-events:none;transition:all .2s}',
    '.ps-a-yt:hover .ps-a-yt-play{background:#e5484d;transform:translate(-50%,-50%) scale(1.1)}',
    '.ps-a-yt-play svg{margin-left:4px}',
    '.ps-a-yt-modal{position:fixed;inset:0;z-index:99999;display:none;align-items:center;justify-content:center;padding:20px}',
    '.ps-a-yt-modal.active{display:flex}',
    '.ps-a-yt-modal-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.92);cursor:pointer}',
    '.ps-a-yt-modal-inner{position:relative;width:100%;max-width:960px;background:#000;border-radius:12px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.6);z-index:1}',
    '.ps-a-yt-modal-frame{position:relative;width:100%;aspect-ratio:16/9;background:#000}',
    '.ps-a-yt-modal-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:none;display:block}',
    '.ps-a-yt-modal-close{position:absolute;top:8px;right:8px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.95);color:#111;border:2px solid #111;font-size:22px;font-weight:900;cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2;line-height:1;padding:0;font-family:inherit}',
    '.ps-a-yt-modal-close:hover{background:#e6f956}'
  ].join('\n');
  document.head.appendChild(style);
}

function ensureYouTubeModal(){
  var modal = document.getElementById('ps-a-yt-modal');
  if (modal) return modal;
  ensureEmbedStyles();
  modal = document.createElement('div');
  modal.id = 'ps-a-yt-modal';
  modal.className = 'ps-a-yt-modal';
  modal.innerHTML = '<div class="ps-a-yt-modal-backdrop"></div>'
    + '<div class="ps-a-yt-modal-inner">'
    + '<button class="ps-a-yt-modal-close" type="button" aria-label="Close video">×</button>'
    + '<div class="ps-a-yt-modal-frame"></div></div>';
  document.body.appendChild(modal);
  modal.querySelector('.ps-a-yt-modal-backdrop').addEventListener('click', closeYouTubeModal);
  modal.querySelector('.ps-a-yt-modal-close').addEventListener('click', closeYouTubeModal);
  return modal;
}

function openYouTubeModal(videoId){
  if (!videoId) return;
  var modal = ensureYouTubeModal();
  var frame = modal.querySelector('.ps-a-yt-modal-frame');
  frame.innerHTML = '<iframe src="https://www.youtube.com/embed/' + encodeURIComponent(videoId)
    + '?autoplay=1&rel=0" frameborder="0" '
    + 'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" '
    + 'allowfullscreen></iframe>';
  document.body.style.overflow = 'hidden';
  modal.classList.add('active');
}

function closeYouTubeModal(){
  var modal = document.getElementById('ps-a-yt-modal');
  if (!modal) return;
  modal.classList.remove('active');
  var frame = modal.querySelector('.ps-a-yt-modal-frame');
  if (frame) frame.innerHTML = '';
  document.body.style.overflow = '';
}

document.addEventListener('click', function(e){
  var yt = e.target.closest('.ps-a-yt');
  if (yt){ e.preventDefault(); openYouTubeModal(yt.getAttribute('data-yt')); return; }
});

document.addEventListener('keydown', function(e){
  if (e.key === 'Escape') closeYouTubeModal();
  if (e.key === 'Enter' || e.key === ' '){
    var active = document.activeElement;
    if (active && active.classList && active.classList.contains('ps-a-yt')){
      e.preventDefault(); openYouTubeModal(active.getAttribute('data-yt'));
    }
  }
});

function gtActive(){ try { return document.cookie.indexOf('googtrans=') !== -1; } catch(e){ return false; } }

function gtForceRetranslate(retries){
  if (!gtActive()) return;
  var combo = document.querySelector('.goog-te-combo');
  if (!combo){ if ((retries || 0) < 6) setTimeout(function(){ gtForceRetranslate((retries || 0) + 1); }, 350); return; }
  var currentVal = combo.value;
  if (!currentVal){ if ((retries || 0) < 6) setTimeout(function(){ gtForceRetranslate((retries || 0) + 1); }, 350); return; }
  combo.value = '';
  combo.dispatchEvent(new Event('change', { bubbles: true }));
  setTimeout(function(){ combo.value = currentVal; combo.dispatchEvent(new Event('change', { bubbles: true })); }, 60);
}

function gtRetranslateDebounced(){
  if (!gtActive()) return;
  clearTimeout(gtDebounceTimer);
  gtDebounceTimer = setTimeout(function(){ gtForceRetranslate(0); }, 180);
}

function injectContent(html){
  ensureEmbedStyles();
  getRoot().innerHTML = html;
  gtRetranslateDebounced();
  setTimeout(function(){ gtForceRetranslate(0); }, 450);
  setTimeout(function(){ gtForceRetranslate(0); }, 1200);
}

function renderIndex(forceFresh){
  fetchArticles(!!forceFresh).then(function(articles){
    if (!articles.length){
      setMeta('Articles | PrivateShift', 'No articles yet.', 'privateshift articles', LIST_URL);
      injectContent('<div class="ps-a-empty"><h1>No articles yet</h1><p>Check back soon for updates.</p><a href="/" class="ps-a-btn">Back to home</a></div>');
      return;
    }
    setMeta(
      'Articles | PrivateShift',
      'Read about PrivateShift updates, easter eggs, changelog, and technology trends',
      'privateshift articles, privateshift blog, privateshift changelog, privateshift easter egg',
      LIST_URL
    );

    var sorted = sortArticles(articles);
    var top3 = sorted.slice(0, 3);

    var html = '';
    html += '<div class="ps-a-head"><h1>Articles</h1><p>Read about PrivateShift updates, easter eggs,
