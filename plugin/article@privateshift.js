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
var gtRetryCount = 0;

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

function fetchArticles(){
  if (cache) return Promise.resolve(cache);
  if (pending) return pending;
  pending = fetch(DATA_URL, { cache: 'default' })
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(data){
      cache = Array.isArray(data) ? data : [];
      return cache;
    })
    .catch(function(e){ pending = null; throw e; });
  return pending;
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

function showLoading(msg){
  getRoot().innerHTML = '<div class="ps-a-loading">' + esc(msg || 'Loading…') + '</div>';
  gtRetranslateDebounced();
}

function showError(msg){
  getRoot().innerHTML = '<div class="ps-a-empty"><h1>Failed to load</h1><p>' + esc(msg) + '</p><button class="ps-a-btn" id="ps-a-retry">Retry</button><a href="/" class="ps-a-btn ps-a-btn-ghost">Home</a></div>';
  var btn = document.getElementById('ps-a-retry');
  if (btn) btn.addEventListener('click', function(){ location.reload(); });
  gtRetranslateDebounced();
}

function renderIndex(){
  showLoading('Loading articles…');
  fetchArticles().then(function(articles){
    if (!articles.length){
      setMeta('Articles | PrivateShift', 'No articles yet.', 'privateshift articles', LIST_PATH);
      injectContent('<div class="ps-a-empty"><h1>No articles yet</h1><p>Check back soon for updates.</p><a href="/" class="ps-a-btn">Back to home</a></div>');
      return;
    }
    setMeta(
      'Articles | PrivateShift',
      'Read about PrivateShift updates, easter eggs, changelog, and guides.',
      'privateshift articles, privateshift blog, privateshift changelog, privateshift easter egg, privateshift guide',
      LIST_PATH
    );

    var sorted = sortArticles(articles);
    var top3 = sorted.slice(0, 3);

    var html = '';
    html += '<div class="ps-a-head">';
    html += '<h1>Articles</h1>';
    html += '<p>Read about PrivateShift updates, easter eggs, changelog, and guides.</p>';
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
    showError('Could not load articles: ' + e.message);
  });
}

function renderDetail(slug){
  showLoading('Loading article…');
  fetchArticles().then(function(){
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
    showError('Could not load article: ' + e.message);
  });
}

function handleRoute(){
  var path = window.location.pathname.replace(/\/+$/, '');
  if (path === LIST_PATH || path === ''){
    renderIndex();
    return;
  }
  var m = path.match(/^\/article\/([^/]+)$/);
  if (m){
    var slug = m[1];
    try { slug = decodeURIComponent(slug); } catch(e){}
    renderDetail(slug);
    return;
  }
  renderIndex();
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
  navigate: navigate,
  slugify: slugify
};

})();
