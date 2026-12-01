(function(){
'use strict';

if (window.__PS_OCR_INIT__) return;
window.__PS_OCR_INIT__ = true;

var VERSION = '1.0.0';
var TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
var CACHE_KEY = 'privateshift-ocr-cached';

var SCRIPT_LANGS = {
  'Latin':      ['eng', 'ind', 'spa', 'fra', 'deu', 'por', 'ita', 'vie'],
  'Cyrillic':   ['rus'],
  'Han':        ['chi_sim', 'chi_tra'],
  'HanS':       ['chi_sim'],
  'HanT':       ['chi_tra'],
  'Japanese':   ['jpn', 'eng'],
  'Korean':     ['kor', 'eng'],
  'Arabic':     ['ara'],
  'Devanagari': ['hin'],
  'Thai':       ['tha'],
  'Greek':      ['ell'],
  'Hebrew':     ['heb'],
  'Bengali':    ['ben'],
  'Tamil':      ['tam'],
  'Telugu':     ['tel'],
  'Kannada':    ['kan'],
  'Malayalam':  ['mal'],
  'Gujarati':   ['guj'],
  'Gurmukhi':   ['pan'],
  'Oriya':      ['ori'],
  'Sinhala':    ['sin'],
  'Khmer':      ['khm'],
  'Lao':        ['lao'],
  'Myanmar':    ['mya'],
  'Georgian':   ['kat'],
  'Armenian':   ['hye'],
  'Ethiopic':   ['amh']
};

var state = {
  file: null,
  previewUrl: null,
  mode: 'auto',
  worker: null,
  workerKey: null,
  cachedLangs: {},
  detectedScript: null,
  els: {}
};

var tesseractLoadPromise = null;

function $(id){ return document.getElementById(id); }

function cacheElements(){
  state.els = {
    fileInput: $('fileInput'),
    dropzone: $('dropzone'),
    preview: $('preview'),
    previewImg: $('previewImg'),
    previewName: $('previewName'),
    previewSize: $('previewSize'),
    clearBtn: $('clearBtn'),
    autoInfo: $('autoInfo'),
    manualInfo: $('manualInfo'),
    langGrid: $('langGrid'),
    customLangs: $('customLangs'),
    optGray: $('optGrayscale'),
    offlineBtn: $('offlineBtn'),
    offlineStatus: $('offlineStatus'),
    offlineProgress: $('offlineProgress'),
    offlineFill: $('offlineFill'),
    offlineMsg: $('offlineMsg'),
    offlinePct: $('offlinePct'),
    detectedBadge: $('detectedBadge'),
    runBtn: $('runBtn'),
    progress: $('progress'),
    progressFill: $('progressFill'),
    progressMsg: $('progressMsg'),
    progressPct: $('progressPct'),
    resultCard: $('resultCard'),
    resultText: $('resultText'),
    statChars: $('statChars'),
    statWords: $('statWords'),
    statConf: $('statConf'),
    statTime: $('statTime'),
    copyBtn: $('copyBtn'),
    downloadBtn: $('downloadBtn'),
    toasts: $('toasts')
  };
}

function loadCachedLangs(){
  try {
    var raw = localStorage.getItem(CACHE_KEY);
    if (raw) state.cachedLangs = JSON.parse(raw) || {};
  } catch(e){ state.cachedLangs = {}; }
}

function saveCachedLangs(){
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(state.cachedLangs)); } catch(e){}
}

function toast(msg, type){
  var host = state.els.toasts;
  if (!host) return;
  var el = document.createElement('div');
  el.className = 'toast' + (type ? ' ' + type : '');
  el.textContent = msg;
  host.appendChild(el);
  setTimeout(function(){
    el.style.transition = 'opacity .3s, transform .3s';
    el.style.opacity = '0';
    el.style.transform = 'translateY(10px)';
    setTimeout(function(){ try { el.remove(); } catch(e){} }, 320);
  }, 3200);
}

function fmtBytes(b){
  if (b < 1024) return b + ' B';
  if (b < 1048576) return (b / 1024).toFixed(1) + ' KB';
  return (b / 1048576).toFixed(2) + ' MB';
}

function setProgress(pct, msg){
  var e = state.els;
  if (!e.progress) return;
  e.progress.classList.add('show');
  e.progressFill.style.width = Math.max(0, Math.min(100, pct)) + '%';
  e.progressPct.textContent = Math.round(pct) + '%';
  if (msg) e.progressMsg.textContent = msg;
}

function hideProgress(){
  if (state.els.progress) state.els.progress.classList.remove('show');
}

function setOfflineProgress(pct, msg){
  var e = state.els;
  if (!e.offlineProgress) return;
  e.offlineProgress.classList.add('show');
  e.offlineFill.style.width = Math.max(0, Math.min(100, pct)) + '%';
  e.offlinePct.textContent = Math.round(pct) + '%';
  if (msg) e.offlineMsg.textContent = msg;
}

function hideOfflineProgress(){
  if (state.els.offlineProgress) state.els.offlineProgress.classList.remove('show');
}

function updateCacheBadges(){
  var grid = state.els.langGrid;
  if (!grid) return;
  grid.querySelectorAll('.lang-item-cache').forEach(function(el){
    var lang = el.getAttribute('data-lang');
    if (state.cachedLangs[lang]){
      el.textContent = '✓';
      el.classList.add('cached');
      el.classList.remove('missing');
    } else {
      el.textContent = '—';
      el.classList.remove('cached');
      el.classList.add('missing');
    }
  });
}

async function loadTesseract(){
  if (typeof window.Tesseract !== 'undefined') return window.Tesseract;
  if (tesseractLoadPromise) return tesseractLoadPromise;
  tesseractLoadPromise = new Promise(function(resolve, reject){
    var s = document.createElement('script');
    s.src = TESSERACT_CDN;
    s.async = true;
    s.onload = function(){
      if (typeof window.Tesseract === 'undefined') reject(new Error('Tesseract failed to initialize'));
      else resolve(window.Tesseract);
    };
    s.onerror = function(){ reject(new Error('Failed to load Tesseract from CDN')); };
    document.head.appendChild(s);
  });
  return tesseractLoadPromise;
}

function workerLogger(m){
  var statusMap = {
    'loading tesseract core': 'Loading engine',
    'initializing tesseract': 'Initializing',
    'loading language traineddata': 'Loading language model',
    'initializing api': 'Preparing',
    'recognizing text': 'Recognizing text'
  };
  var pct = 0;
  if (m && typeof m.progress === 'number') pct = m.progress * 100;
  var label = (m && statusMap[m.status]) || (m && m.status) || 'Working...';
  setProgress(pct, label);
}

async function getWorker(langs){
  await loadTesseract();
  var key = langs.join('+');
  if (state.worker && state.workerKey === key) return state.worker;
  if (state.worker){
    try { await state.worker.terminate(); } catch(e){}
    state.worker = null;
    state.workerKey = null;
  }
  var w = await window.Tesseract.createWorker(key, 1, {
    cacheMethod: 'write',
    logger: workerLogger
  });
  state.worker = w;
  state.workerKey = key;
  langs.forEach(function(l){ state.cachedLangs[l] = Date.now(); });
  saveCachedLangs();
  return w;
}

async function detectScript(file){
  try {
    await loadTesseract();
    if (typeof window.Tesseract.detect === 'function'){
      var res = await window.Tesseract.detect(file);
      if (res && res.data) return res.data;
    }
    var w = await window.Tesseract.createWorker('osd', 1, { cacheMethod: 'write' });
    var r = await w.recognize(file);
    var data = r && r.data ? r.data : null;
    try { await w.terminate(); } catch(e){}
    return data;
  } catch(e){
    return null;
  }
}

function mapScriptToLangs(script){
  if (!script) return null;
  var key = String(script).trim();
  if (SCRIPT_LANGS[key]) return SCRIPT_LANGS[key];
  var lower = key.toLowerCase();
  for (var k in SCRIPT_LANGS){
    if (lower.indexOf(k.toLowerCase()) !== -1) return SCRIPT_LANGS[k];
  }
  return null;
}

function preprocess(file, grayscale){
  return new Promise(function(resolve){
    if (!grayscale){ resolve(file); return; }
    var img = new Image();
    var url = URL.createObjectURL(file);
    img.onload = function(){
      var cv = document.createElement('canvas');
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      var ctx = cv.getContext('2d');
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      var d = ctx.getImageData(0, 0, cv.width, cv.height);
      var px = d.data;
      for (var i = 0; i < px.length; i += 4){
        var g = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        g = (g - 128) * 1.15 + 128;
        if (g < 0) g = 0; else if (g > 255) g = 255;
        px[i] = px[i + 1] = px[i + 2] = g;
      }
      ctx.putImageData(d, 0, 0);
      cv.toBlob(function(blob){ resolve(blob || file); }, 'image/png');
    };
    img.onerror = function(){ URL.revokeObjectURL(url); resolve(file); };
    img.src = url;
  });
}

function getSelectedLangs(){
  var grid = state.els.langGrid;
  if (!grid) return [];
  var langs = [];
  grid.querySelectorAll('input[type="checkbox"]:checked').forEach(function(cb){
    langs.push(cb.value);
  });
  var custom = (state.els.customLangs && state.els.customLangs.value || '').trim();
  if (custom){
    custom.split(/[+,\s]+/).forEach(function(c){
      c = c.trim().toLowerCase();
      if (c && langs.indexOf(c) === -1) langs.push(c);
    });
  }
  return langs;
}

function getAllScriptLangs(){
  var acc = [];
  Object.keys(SCRIPT_LANGS).forEach(function(script){
    SCRIPT_LANGS[script].forEach(function(l){
      if (acc.indexOf(l) === -1) acc.push(l);
    });
  });
  return acc;
}

function clearState(){
  var e = state.els;
  if (state.previewUrl){ URL.revokeObjectURL(state.previewUrl); state.previewUrl = null; }
  state.file = null;
  state.detectedScript = null;
  if (e.fileInput) e.fileInput.value = '';
  if (e.preview) e.preview.classList.remove('show');
  if (e.previewImg) e.previewImg.removeAttribute('src');
  if (e.previewName) e.previewName.textContent = '';
  if (e.previewSize) e.previewSize.textContent = '';
  if (e.runBtn) e.runBtn.disabled = true;
  if (e.resultCard) e.resultCard.classList.remove('show');
  if (e.resultText) e.resultText.value = '';
  if (e.detectedBadge) e.detectedBadge.classList.add('hidden');
  hideProgress();
}

function handleFile(file){
  var e = state.els;
  if (!file) return;
  if (!file.type || file.type.indexOf('image/') !== 0){
    toast('File bukan image', 'err'); return;
  }
  if (file.size > 20 * 1048576){
    toast('File terlalu besar — maks 20 MB', 'err'); return;
  }
  if (file.size === 0){
    toast('File kosong', 'err'); return;
  }
  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
  state.previewUrl = URL.createObjectURL(file);
  if (e.previewImg) e.previewImg.src = state.previewUrl;
  if (e.previewName) e.previewName.textContent = file.name;
  if (e.previewSize) e.previewSize.textContent = fmtBytes(file.size);
  if (e.preview) e.preview.classList.add('show');
  state.file = file;
  if (e.runBtn) e.runBtn.disabled = false;
  if (e.resultCard) e.resultCard.classList.remove('show');
  if (e.resultText) e.resultText.value = '';
  if (e.detectedBadge) e.detectedBadge.classList.add('hidden');
  hideProgress();
}

function bindFileInput(){
  var e = state.els;
  if (e.fileInput){
    e.fileInput.addEventListener('change', function(){
      var file = e.fileInput.files && e.fileInput.files[0];
      handleFile(file);
      setTimeout(function(){ e.fileInput.value = ''; }, 0);
    });
  }
  if (e.dropzone){
    e.dropzone.addEventListener('dragover', function(ev){
      ev.preventDefault();
      e.dropzone.classList.add('dragover');
    });
    e.dropzone.addEventListener('dragleave', function(){
      e.dropzone.classList.remove('dragover');
    });
    e.dropzone.addEventListener('drop', function(ev){
      ev.preventDefault();
      e.dropzone.classList.remove('dragover');
      if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0]){
        handleFile(ev.dataTransfer.files[0]);
      }
    });
  }
  document.addEventListener('paste', function(ev){
    if (!ev.clipboardData || !ev.clipboardData.items) return;
    for (var i = 0; i < ev.clipboardData.items.length; i++){
      var item = ev.clipboardData.items[i];
      if (item.type && item.type.indexOf('image/') === 0){
        var f = item.getAsFile();
        if (f){ handleFile(f); return; }
      }
    }
  });
  if (e.clearBtn){
    e.clearBtn.addEventListener('click', clearState);
  }
}

function bindModeSwitch(){
  var e = state.els;
  var btns = document.querySelectorAll('.mode-btn');
  if (!btns.length) return;
  btns.forEach(function(btn){
    btn.addEventListener('click', function(){
      btns.forEach(function(b){ b.classList.remove('active'); });
      btn.classList.add('active');
      state.mode = btn.getAttribute('data-mode');
      if (state.mode === 'auto'){
        if (e.autoInfo) e.autoInfo.style.display = 'block';
        if (e.manualInfo) e.manualInfo.style.display = 'none';
      } else {
        if (e.autoInfo) e.autoInfo.style.display = 'none';
        if (e.manualInfo) e.manualInfo.style.display = 'block';
        updateCacheBadges();
      }
    });
  });
}

function bindLangGrid(){
  var grid = state.els.langGrid;
  if (!grid) return;
  grid.addEventListener('change', function(ev){
    if (ev.target.type !== 'checkbox') return;
    var label = ev.target.closest('.lang-item');
    if (label) label.classList.toggle('active', ev.target.checked);
  });
}

function bindToggles(){
  document.querySelectorAll('.toggle').forEach(function(t){
    t.addEventListener('change', function(){
      var cb = t.querySelector('input[type="checkbox"]');
      if (cb) t.classList.toggle('active', cb.checked);
    });
  });
}

async function runOfflinePreload(){
  var e = state.els;
  if (!e.offlineBtn) return;
  var targetLangs = state.mode === 'auto' ? getAllScriptLangs() : getSelectedLangs();
  if (!targetLangs.length){
    toast('Select at least 1 language first', 'err'); return;
  }
  e.offlineBtn.disabled = true;
  if (e.offlineStatus){
    e.offlineStatus.textContent = 'Downloading ' + targetLangs.length + ' language model(s)...';
    e.offlineStatus.style.color = '';
  }
  setOfflineProgress(0, 'Menyiapkan...');
  var done = 0;
  var failed = [];
  for (var i = 0; i < targetLangs.length; i++){
    var lang = targetLangs[i];
    setOfflineProgress((i / targetLangs.length) * 100, 'Downloading ' + lang + ' (' + (i + 1) + '/' + targetLangs.length + ')');
    try {
      await loadTesseract();
      var w = await window.Tesseract.createWorker(lang, 1, { cacheMethod: 'write' });
      state.cachedLangs[lang] = Date.now();
      try { await w.terminate(); } catch(er){}
      done++;
    } catch(er){
      failed.push(lang);
    }
    saveCachedLangs();
  }
  setOfflineProgress(100, 'Selesai');
  updateCacheBadges();
  e.offlineBtn.disabled = false;
  if (e.offlineStatus){
    if (failed.length){
      e.offlineStatus.textContent = '⚠ Sebagian gagal: ' + failed.join(', ');
      e.offlineStatus.style.color = '#c00';
    } else {
      e.offlineStatus.textContent = '✓ Offline ready: ' + done + ' language model(s) cached';
      e.offlineStatus.style.color = '#0a5225';
    }
  }
  setTimeout(hideOfflineProgress, 1200);
}

async function runOCR(){
  var e = state.els;
  if (!state.file){ toast('Upload image first', 'err'); return; }
  if (typeof window.Tesseract === 'undefined'){
    try { await loadTesseract(); }
    catch(err){ toast('OCR engine not loaded. Check internet.', 'err'); return; }
  }
  var gray = e.optGray ? e.optGray.checked : true;
  e.runBtn.disabled = true;
  e.resultCard.classList.remove('show');
  e.detectedBadge.classList.add('hidden');
  setProgress(0, 'Preparing...');
  var t0 = performance.now();
  try {
    var langs;
    if (state.mode === 'auto'){
      setProgress(2, 'Detecting script...');
      var scriptInfo = await detectScript(state.file);
      var scriptName = scriptInfo && scriptInfo.script ? scriptInfo.script : null;
      state.detectedScript = scriptName;
      langs = mapScriptToLangs(scriptName) || ['eng'];
      if (scriptName){
        e.detectedBadge.textContent = '🌐 Detected script: ' + scriptName + ' → ' + langs.join(', ');
        e.detectedBadge.classList.remove('hidden');
      } else {
        e.detectedBadge.textContent = '⚠ Script detection failed — using English fallback';
        e.detectedBadge.classList.remove('hidden');
      }
    } else {
      langs = getSelectedLangs();
      if (!langs.length) throw new Error('Pilih minimal 1 bahasa');
    }
    setProgress(5, 'Preparing image...');
    var input = await preprocess(state.file, gray);
    setProgress(10, 'Loading OCR engine...');
    var w = await getWorker(langs);
    setProgress(92, 'Recognizing text...');
    var result = await w.recognize(input);
    setProgress(100, 'Done');
    var text = (result && result.data && result.data.text) || '';
    var confidence = (result && result.data && result.data.confidence) || 0;
    var wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    var charCount = text.length;
    var elapsed = ((performance.now() - t0) / 1000).toFixed(2);
    e.resultText.value = text;
    e.statChars.textContent = charCount.toLocaleString();
    e.statWords.textContent = wordCount.toLocaleString();
    e.statConf.textContent = Math.round(confidence) + '%';
    e.statTime.textContent = elapsed + 's';
    e.resultCard.classList.add('show');
    toast('Extracted ' + wordCount + ' words (' + langs.join('+') + ') in ' + elapsed + 's', 'ok');
    setTimeout(hideProgress, 800);
  } catch(err){
    console.error('[OCR]', err);
    var msg = (err && err.message) ? err.message : String(err);
    if (/network|fetch|load/i.test(msg)){
      toast('Failed to load model. Check internet / adblock.', 'err');
    } else {
      toast('OCR failed: ' + msg, 'err');
    }
    hideProgress();
  } finally {
    e.runBtn.disabled = false;
  }
}

function runCopy(){
  var e = state.els;
  var text = e.resultText.value;
  if (!text){ toast('Nothing to copy', 'err'); return; }
  if (navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(function(){
      toast('Copied', 'ok');
    }).catch(function(){
      e.resultText.select();
      try { document.execCommand('copy'); toast('Copied', 'ok'); }
      catch(err){ toast('Copy failed', 'err'); }
    });
  } else {
    e.resultText.select();
    try { document.execCommand('copy'); toast('Copied', 'ok'); }
    catch(err){ toast('Copy failed', 'err'); }
  }
}

function runDownload(){
  var e = state.els;
  var text = e.resultText.value;
  if (!text){ toast('Nothing to download', 'err'); return; }
  var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'ocr-' + Date.now() + '.txt';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1000);
  toast('Downloaded', 'ok');
}

function bindActions(){
  var e = state.els;
  if (e.offlineBtn) e.offlineBtn.addEventListener('click', runOfflinePreload);
  if (e.runBtn) e.runBtn.addEventListener('click', runOCR);
  if (e.copyBtn) e.copyBtn.addEventListener('click', runCopy);
  if (e.downloadBtn) e.downloadBtn.addEventListener('click', runDownload);
  window.addEventListener('beforeunload', function(){
    if (state.worker){ try { state.worker.terminate(); } catch(er){} }
  });
}

function init(){
  var dropzone = $('dropzone');
  if (!dropzone) return;
  cacheElements();
  loadCachedLangs();
  bindFileInput();
  bindModeSwitch();
  bindLangGrid();
  bindToggles();
  bindActions();
  updateCacheBadges();
  if (Object.keys(state.cachedLangs).length && state.els.offlineStatus){
    state.els.offlineStatus.textContent = '✓ ' + Object.keys(state.cachedLangs).length + ' language model(s) cached';
    state.els.offlineStatus.style.color = '#0a5225';
  }
}

window.OCREngine = {
  version: VERSION,
  recognize: async function(file, langs, opts){
    opts = opts || {};
    if (typeof window.Tesseract === 'undefined') await loadTesseract();
    var languageList = Array.isArray(langs) ? langs : [langs || 'eng'];
    var input = await preprocess(file, opts.grayscale !== false);
    var w = await getWorker(languageList);
    var result = await w.recognize(input);
    return result;
  },
  detectScript: function(file){ return detectScript(file); },
  mapScriptToLangs: mapScriptToLangs,
  preloadLanguages: async function(langs){
    var arr = Array.isArray(langs) ? langs : [langs];
    await loadTesseract();
    var failed = [];
    for (var i = 0; i < arr.length; i++){
      try {
        var w = await window.Tesseract.createWorker(arr[i], 1, { cacheMethod: 'write' });
        state.cachedLangs[arr[i]] = Date.now();
        try { await w.terminate(); } catch(er){}
      } catch(er){
        failed.push(arr[i]);
      }
    }
    saveCachedLangs();
    return { cached: Object.keys(state.cachedLangs), failed: failed };
  },
  getCachedLanguages: function(){ return Object.keys(state.cachedLangs); },
  clearCache: function(){
    state.cachedLangs = {};
    saveCachedLangs();
    updateCacheBadges();
  },
  SCRIPT_LANGS: SCRIPT_LANGS
};

if (document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();
