(function(){
'use strict';
if (window.__PS_ARTICLES_INIT__) return;
window.__PS_ARTICLES_INIT__ = true;

var DATA_URL = '/articles.json';
var ROOT_ID = 'ps-articles-root';
var LIST_PATH = '/article';
var cache = null;
var pending = null;
var gtDebounceTimer = null;

function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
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

function tryParse(s){
  try { return JSON.parse(s); } catch (e) { return undefined; }
}

function extractErrorInfo(err, source){
  var msg = err && err.message ? err.message : String(err);
  var posM = msg.match(/position\s+(\d+)/i);
  var lineM = msg.match(/line\s+(\d+)/i);
  var colM = msg.match(/column\s+(\d+)/i);
  var pos = posM ? parseInt(posM[1], 10) : -1;
  var line = lineM ? parseInt(lineM[1], 10) : -1;
  var col = colM ? parseInt(colM[1], 10) : -1;

  if ((pos < 0) && (line > 0) && (col > 0) && source){
    var lines = source.split('\n');
    var acc = 0;
    for (var i = 0; i < line - 1 && i < lines.length; i++) acc += lines[i].length + 1;
    pos = acc + (col - 1);
  }

  var snippet = '';
  var hint = '';
  if (pos >= 0 && pos <= source.length){
    var start = Math.max(0, pos - 60);
    var end = Math.min(source.length, pos + 60);
    snippet = source.substring(start, end);
    if (start > 0) snippet = '…' + snippet;
    if (end < source.length) snippet = snippet + '…';

    var before = source.substring(Math.max(0, pos - 5), pos);
    var after = source.substring(pos, Math.min(source.length, pos + 10));

    if (/\}\s*$/.test(before) && /^\s*\{/.test(after)){
      hint = 'Missing comma (,). Add "," between the closing "}" and the next opening "{".';
    } else if (/\}\s*$/.test(before) && /^\s*"/.test(after)){
      hint = 'Missing comma (,). Add "," after the closing "}".';
    } else if (/\]\s*$/.test(before) && /^\s*[\[{]/.test(after)){
      hint = 'Missing comma (,). Add "," after the closing "]".';
    } else if (/"\s*$/.test(before) && /^\s*"/.test(after)){
      hint = 'Missing comma (,). Add "," between the two values.';
    } else if (/,\s*$/.test(before) && /^\s*[}\]]/.test(after)){
      hint = 'Trailing comma. Remove the "," before the closing bracket.';
    } else if (/^\s*[a-zA-Z]/.test(after) && /[:{]\s*$|[{,]\s*$/.test(before)){
      hint = 'Property names and string values must be wrapped in double quotes ("key": "value").';
    } else if (/'/.test(after) || /'\s*$/.test(before)){
      hint = 'Single quotes (\') are not allowed. Use double quotes (").';
    }
  }

  return {
    message: msg,
    position: pos,
    line: line,
    column: col,
    snippet: snippet,
    hint: hint
  };
}

function parseJSONLoose(raw){
  var original = String(raw || '');
  if (original.charCodeAt(0) === 0xFEFF) original = original.slice(1);

  var direct = tryParse(original);
  if (direct !== undefined){
    return { ok: true, data: direct, repaired: false };
  }

  var origError = null;
  try { JSON.parse(original); } catch (e) { origError = e; }

  var s = original;
  var repaired = false;

  if (/\/\/|\/\*/.test(s)){
    var noComment = s
      .replace(/(^|\n)\s*\/\/[^\n]*/g, '$1')
      .replace(/\/\*[\s\S]*?\*\//g, '');
    if (noComment !== s){ s = noComment; repaired = true; }
  }

  var noTrail = s.replace(/,(\s*[}\]])/g, '$1');
  if (noTrail !== s){ s = noTrail; repaired = true; }

  var withComma = s.replace(/([}\]])(\s*)([{\[])/g, '$1,$3');
  if (withComma !== s){ s = withComma; repaired = true; }

  var withKeyComma = s.replace(/("(?:[^"\\]|\\.)*")\s*\n(\s*"[^"\n]*"\s*:)/g, '$1,\n$2');
  if (withKeyComma !== s){ s = withKeyComma; repaired = true; }

  var withClosingComma = s.replace(/("(?:[^"\\]|\\.)*")\s*\n(\s*\})/g, '$1\n$2');
  if (withClosingComma !== s){ s = withClosingComma; repaired = true; }

  var attempt = tryParse(s);
  if (attempt !== undefined){
    return { ok: true, data: attempt, repaired: repaired, repairedSource: s };
  }

  var info = extractErrorInfo(origError, original);
  return { ok: false, error: origError, info: info, repairedSource: s };
}

function parseArticle(text){
  if (!text) return '';
  var s = String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  var media = [];
  s = s.replace(/\[([^\]]+)\]/g, function(_, content){
    media.push(content);
    return '\u0000M' + (media.length - 1) + '\u0000';
  });
  s = s.split('/n').join('<br>');
  s = s.replace(/\r\n|\r|\n/g, '<br>');
  s = s.replace(/\*([^*\n]+)\*/g, '<strong>$1</strong>');
  s = s.replace(/_([^_\n]+)_/g, '<em>$1</em>');
  s = s.replace(/\u0000M(\d+)\u0000/g, function(_, idx){
    var c = media[parseInt(idx, 10)];
    var lo = String(c).toLowerCase();
    if (/\.(jpe?g|png|gif|webp|svg|bmp)$/i.test(lo)){
      var src = safeSrc(c);
      if (!src) return esc(c);
      return '<img src="' + esc(src) + '" loading="lazy" decoding="async" alt="">';
    }
    if (/\.(mp4|webm|ogg|mov)$/i.test(lo)){
      var vsrc = safeSrc(c);
      if (!vsrc) return esc(c);
      return '<video controls preload="none" playsinline><source src="' + esc(vsrc) + '"></video>';
    }
    return '<a href="' + esc(safeHref(c)) + '" target="_blank" rel="noopener noreferrer">' + esc(c) + '</a>';
  });
  var lines = s.split(/<br\s*\/?>/i);
  var out = [];
  for (var i = 0; i < lines.length; i++){
    var ln = lines[i].trim();
    if (!ln) continue;
    if (/^\s*<(img|video)/i.test(ln)) out.push(ln);
    else out.push('<p>' + ln + '</p>');
  }
  return out.join('');
}

function previewText(text){
  return String(text || '')
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/[*_]/g, '')
    .replace(/\/n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 160);
}

function parseDate(v){
  if (!v) return 0;
  var t = Date.parse(v);
  return isNaN(t) ? 0 : t;
}

function sortArticles(articles){
  var copy = articles.slice();
  var hasDates = copy.some(function(a){ return !!parseDate(a.date); });
  if (hasDates){
    copy.sort(function(a, b){ return parseDate(b.date) - parseDate(a.date); });
  }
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
      if (!result.ok){
        var err = new Error('JSON_PARSE_ERROR');
        err.detail = result.info;
        throw err;
      }
      cache = Array.isArray(result.data) ? result.data : [];
      if (result.repaired){
        console.warn('[PS Articles] articles.json had syntax issues and was auto-repaired at runtime. Fix the source file to prevent future breakage.');
        console.log('[PS Articles] Repaired version (only for debugging):');
        console.log(result.repairedSource);
      }
      return cache;
    });

  if (!forceFresh){
    pending = p;
    p.catch(function(){ pending = null; });
  }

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
  if (!r){
    r = document.createElement('main');
    r.id = ROOT_ID;
    r.className = 'ps-a-main';
    document.body.appendChild(r);
  }
  return r;
}

function gtActive(){
  try { return document.cookie.indexOf('googtrans=') !== -1; } catch(e){ return false; }
}

function gtForceRetranslate(retries){
  if (!gtActive()) return;
  var combo = document.querySelector('.goog-te-combo');
  if (!combo){
    if ((retries || 0) < 6){
      setTimeout(function(){ gtForceRetranslate((retries || 0) + 1); }, 350);
    }
    return;
  }
  var currentVal = combo.value;
  if (!currentVal){
    if ((retries || 0) < 6){
      setTimeout(function(){ gtForceRetranslate((retries || 0) + 1); }, 350);
    }
    return;
  }
  combo.value = '';
  combo.dispatchEvent(new Event('change', { bubbles: true }));
  setTimeout(function(){
    combo.value = currentVal;
    combo.dispatchEvent(new Event('change', { bubbles: true }));
  }, 60);
}

function gtRetranslateDebounced(){
  if (!gtActive()) return;
  clearTimeout(gtDebounceTimer);
  gtDebounceTimer = setTimeout(function(){ gtForceRetranslate(0); }, 180);
}

function injectContent(html){
  var root = getRoot();
  root.innerHTML = html;
  gtRetranslateDebounced();
  setTimeout(function(){ gtForceRetranslate(0); }, 450);
  setTimeout(function(){ gtForceRetranslate(0); }, 1200);
}

function ensureErrorCSS(){
  if (document.getElementById('ps-a-error-css')) return;
  var style = document.createElement('style');
  style.id = 'ps-a-error-css';
  style.textContent = [
    '.ps-a-error-detail{margin:20px 0;padding:16px;background:#fff;border:2px solid #e5484d;border-radius:8px;text-align:left}',
    '.ps-a-error-detail>p{margin:0 0 10px;font-size:13px;color:#111;line-height:1.6}',
    '.ps-a-error-detail>p:last-child{margin-bottom:0}',
    '.ps-a-error-detail strong{color:#e5484d;font-weight:900}',
    '.ps-a-error-detail pre{margin:10px 0;padding:12px;background:#111;color:#e6f956;border-radius:6px;font-family:ui-monospace,"SF Mono",Menlo,Monaco,monospace;font-size:12px;line-height:1.5;overflow-x:auto;white-space:pre-wrap;word-break:break-all}',
    '.ps-a-error-hint{margin-top:12px;padding:10px 12px;background:#e6f956;border:1px solid #111;border-radius:6px;font-size:12.5px;font-weight:700;color:#111;line-height:1.5}',
    '.ps-a-error-msg{font-family:ui-monospace,"SF Mono",Menlo,Monaco,monospace;font-size:11.5px;color:#666;margin-top:6px;padding:8px 10px;background:#f5f6f5;border-radius:4px;word-break:break-word;text-align:left}'
  ].join('\n');
  document.head.appendChild(style);
}

function showLoading(msg){
  getRoot().innerHTML = '<div class="ps-a-loading">' + esc(msg || 'Loading…') + '</div>';
  gtRetranslateDebounced();
}

function showError(msg, detail){
  ensureErrorCSS();
  var html = '<div class="ps-a-empty">';
  html += '<h1>Failed to load articles</h1>';
  html += '<p>' + esc(msg) + '</p>';

  if (detail){
    html += '<div class="ps-a-error-detail">';
    if (detail.line > 0 && detail.column > 0){
      html += '<p><strong>Error at line ' + detail.line + ', column ' + detail.column + '</strong></p>';
    }
    if (detail.snippet){
      html += '<pre>' + esc(detail.snippet) + '</pre>';
    }
    if (detail.hint){
      html += '<div class="ps-a-error-hint">💡 ' + esc(detail.hint) + '</div>';
    }
    if (detail.message){
      html += '<div class="ps-a-error-msg">' + esc(detail.message) + '</div>';
    }
    html += '</div>';
  }

  html += '<button class="ps-a-btn" id="ps-a-retry" type="button">Retry</button>';
  html += '<a href="/" class="ps-a-btn ps-a-btn-ghost">Home</a>';
  html += '</div>';

  getRoot().innerHTML = html;
  var btn = document.getElementById('ps-a-retry');
  if (btn) btn.addEventListener('click', function(){
    cache = null;
    pending = null;
    var path = window.location.pathname.replace(/\/+$/, '');
    if (path === LIST_PATH || path === ''){
      renderIndex(true);
    } else {
      var m = path.match(/^\/article\/([^/]+)$/);
      if (m){
        var slug = m[1];
        try { slug = decodeURIComponent(slug); } catch(e){}
        renderDetail(slug, true);
      } else {
        renderIndex(true);
      }
    }
  });
  gtRetranslateDebounced();
}

function renderIndex(forceFresh){
  showLoading('Loading articles…');
  fetchArticles(!!forceFresh).then(function(articles){
    if (!articles.length){
      setMeta('Articles | PrivateShift', 'No articles yet.', 'privateshift articles', LIST_PATH);
      injectContent('<div class="ps-a-empty"><h1>No articles yet</h1><p>Check back soon for updates.</p><a href="/" class="ps-a-btn">Back to home</a></div>');
      return;
    }
    setMeta(
      'Articles | PrivateShift',
      'Read about PrivateShift updates, easter eggs, changelog, and technology trends',
      'privateshift articles, privateshift blog, privateshift changelog, privateshift easter egg, privateshift technology trends',
      LIST_PATH
    );

    var sorted = sortArticles(articles);
    var top3 = sorted.slice(0, 3);

    var html = '';
    html += '<div class="ps-a-head">';
    html += '<h1>Articles</h1>';
    html += '<p>Read about PrivateShift updates, easter eggs, changelog, and technology trends.</p>';
    html += '</div>';

    html += '<div class="ps-a-search">';
    html += '<input type="search" id="ps-a-search-input" placeholder="Search articles…" autocomplete="off" aria-label="Search articles">';
    html += '</div>';

    if (top3.length){
      html += '<section class="ps-a-top">';
      html += '<h2 class="ps-a-section-title">Top 3 Recent</h2>';
      html += '<div class="ps-a-top-grid">';
      top3.forEach(function(a, i){
        var sl = slugify(a.title);
        html += '<a href="' + LIST_PATH + '/' + esc(sl) + '" class="ps-a-top-card" data-nav>';
        html += '<span class="ps-a-top-badge">#' + (i + 1) + '</span>';
        html += '<h3>' + esc(a.title) + '</h3>';
        html += '<p>' + esc(previewText(a.article).slice(0, 100)) + '…</p>';
        html += '</a>';
      });
      html += '</div>';
      html += '</section>';
    }

    html += '<section class="ps-a-all">';
    html += '<h2 class="ps-a-section-title">All Articles</h2>';
    html += '<div class="ps-a-grid" id="ps-a-grid">';
    sorted.forEach(function(a){
      var sl = slugify(a.title);
      var kws = String(a.keywords || '').split(',').slice(0, 2).map(function(k){ return k.trim(); }).filter(Boolean);
      html += '<a href="' + LIST_PATH + '/' + esc(sl) + '" class="ps-a-card" data-nav data-title="' + esc(a.title.toLowerCase()) + '" data-kw="' + esc(String(a.keywords || '').toLowerCase()) + '">';
      html += '<h3>' + esc(a.title) + '</h3>';
      if (kws.length) html += '<p>' + esc(kws.join(' · ')) + '</p>';
      html += '<span class="ps-a-arrow">Read →</span>';
      html += '</a>';
    });
    html += '</div>';
    html += '<div class="ps-a-noresult" id="ps-a-noresult" hidden>No articles match your search.</div>';
    html += '</section>';

    injectContent(html);

    var input = document.getElementById('ps-a-search-input');
    var grid = document.getElementById('ps-a-grid');
    var noRes = document.getElementById('ps-a-noresult');
    if (input && grid){
      input.addEventListener('input', function(){
        var q = this.value.trim().toLowerCase();
        var cards = grid.querySelectorAll('.ps-a-card');
        var visible = 0;
        for (var i = 0; i < cards.length; i++){
          var card = cards[i];
          var t = card.getAttribute('data-title') || '';
          var k = card.getAttribute('data-kw') || '';
          var match = !q || t.indexOf(q) !== -1 || k.indexOf(q) !== -1;
          card.style.display = match ? '' : 'none';
          if (match) visible++;
        }
        if (noRes) noRes.hidden = visible > 0;
      });
    }
  }).catch(function(e){
    if (e && e.detail){
      showError('articles.json contains invalid JSON that could not be auto-repaired.', e.detail);
    } else {
      showError('Could not load articles: ' + (e && e.message ? e.message : String(e)));
    }
  });
}

function renderDetail(slug, forceFresh){
  showLoading('Loading article…');
  fetchArticles(!!forceFresh).then(function(){
    var art = findArticle(slug);
    if (!art){
      setMeta('Article not found | PrivateShift', 'The article you are looking for does not exist.', 'privateshift', LIST_PATH);
      injectContent('<div class="ps-a-empty"><h1>Article not found</h1><p>This article doesn\'t exist or has been removed.</p><a href="' + LIST_PATH + '" class="ps-a-btn" data-nav>← All articles</a></div>');
      return;
    }
    setMeta(
      art.title + ' | PrivateShift',
      previewText(art.article) || ('Read "' + art.title + '" on PrivateShift.'),
      art.keywords || 'privateshift article',
      LIST_PATH + '/' + slug
    );

    var kws = String(art.keywords || '').split(',').map(function(k){ return k.trim(); }).filter(Boolean);
    var kwHtml = kws.map(function(k){ return '<span class="ps-a-kw">' + esc(k) + '</span>'; }).join('');

    var html = '';
    html += '<a href="' + LIST_PATH + '" class="ps-a-back" data-nav>← All articles</a>';
    html += '<article class="ps-a-article">';
    html += '<h1 class="ps-a-title">' + esc(art.title) + '</h1>';
    if (kwHtml) html += '<div class="ps-a-kws">' + kwHtml + '</div>';
    html += '<div class="ps-a-body">' + parseArticle(art.article) + '</div>';
    html += '</article>';

    injectContent(html);
    window.scrollTo(0, 0);
  }).catch(function(e){
    if (e && e.detail){
      showError('articles.json contains invalid JSON that could not be auto-repaired.', e.detail);
    } else {
      showError('Could not load article: ' + (e && e.message ? e.message : String(e)));
    }
  });
}

function handleRoute(){
  var path = window.location.pathname.replace(/\/+$/, '');
  if (path === LIST_PATH || path === ''){
    renderIndex(false);
    return;
  }
  var m = path.match(/^\/article\/([^/]+)$/);
  if (m){
    var slug = m[1];
    try { slug = decodeURIComponent(slug); } catch(e){}
    renderDetail(slug, false);
    return;
  }
  renderIndex(false);
}

function navigate(path){
  if (window.location.pathname === path) return;
  window.history.pushState({}, '', path);
  handleRoute();
  if (path !== LIST_PATH) window.scrollTo({ top: 0, behavior: 'auto' });
}

document.addEventListener('click', function(e){
  var a = e.target.closest('a[data-nav]');
  if (!a) return;
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
  var href = a.getAttribute('href');
  if (!href || href.indexOf('/article') !== 0) return;
  e.preventDefault();
  navigate(href);
});

window.addEventListener('popstate', handleRoute);

function init(){ handleRoute(); }

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

window.PSArticles = {
  refresh: function(){ cache = null; pending = null; handleRoute(); },
  refreshHard: function(){ cache = null; pending = null; renderIndex(true); },
  navigate: navigate,
  slugify: slugify,
  parseJSONLoose: parseJSONLoose
};

})();
