(function(){
'use strict';
if (window.__PS_NY_INIT__) return;
window.__PS_NY_INIT__ = true;

var CURSOR_URL = '/easter/cursor.png';
var KEYWORD = 'newyear';
var FW_SESSION_KEY = 'ps_ny_fw_seen';
var MAX_BUFFER = 32;
var NY_THEME_COLOR = '#7a0f0f';
var NY_LOGO_TEXT = 'PrivateShift [NewYear]';

function onReady(fn){
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fn, {once:true});
  } else {
    fn();
  }
}

function createCanvas(z){
  var c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:'+z;
  document.body.appendChild(c);
  var ctx = c.getContext('2d');
  function resize(){
    var dpr = window.devicePixelRatio || 1;
    c.width = Math.floor(window.innerWidth * dpr);
    c.height = Math.floor(window.innerHeight * dpr);
  }
  resize();
  window.addEventListener('resize', resize);
  return {
    canvas: c, ctx: ctx, resize: resize,
    destroy: function(){
      window.removeEventListener('resize', resize);
      try { c.remove(); } catch(e){}
    }
  };
}

var FW_COLORS = ['#ff3b3b', '#ffd23f', '#ffffff', '#ff8a00', '#ffe066', '#ff6b6b'];

function playFireworks(){
  var sys = createCanvas(999998);
  var ctx = sys.ctx;
  var W, H;
  function updateDims(){ W = sys.canvas.width; H = sys.canvas.height; }
  updateDims();
  window.addEventListener('resize', updateDims);

  var particles = [];
  var rockets = [];
  var start = performance.now();
  var DURATION = 5000;
  var lastSpawn = 0;

  function burst(x, y){
    var n = 50 + Math.floor(Math.random()*40);
    var col = FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)];
    for (var i=0;i<n;i++){
      var angle = (Math.PI*2*i/n) + (Math.random()*0.3 - 0.15);
      var speed = 2 + Math.random()*4;
      particles.push({
        x: x, y: y,
        vx: Math.cos(angle)*speed,
        vy: Math.sin(angle)*speed,
        life: 1,
        decay: 0.012 + Math.random()*0.008,
        color: col,
        size: 2 + Math.random()*2
      });
    }
  }

  function spawnRocket(){
    var sx = Math.random()*W;
    var sy = H + 10;
    var tx = W*0.15 + Math.random()*W*0.7;
    var ty = H*0.15 + Math.random()*H*0.35;
    rockets.push({ sx:sx, sy:sy, tx:tx, ty:ty, t0:performance.now(), dur: 500 + Math.random()*400 });
  }

  function frame(t){
    var elapsed = t - start;
    var fade = elapsed > DURATION - 800 ? Math.max(0, (DURATION - elapsed)/800) : 1;
    ctx.clearRect(0, 0, W, H);

    if (elapsed < DURATION - 1000 && t - lastSpawn > 160){
      spawnRocket();
      lastSpawn = t;
    }

    for (var i=rockets.length-1;i>=0;i--){
      var r = rockets[i];
      var p = (t - r.t0) / r.dur;
      if (p >= 1){ burst(r.tx, r.ty); rockets.splice(i, 1); continue; }
      var x = r.sx + (r.tx - r.sx) * p;
      var y = r.sy + (r.ty - r.sy) * p;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.fillStyle = '#ffe066';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ffd23f';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }

    for (var j=particles.length-1;j>=0;j--){
      var p2 = particles[j];
      p2.x += p2.vx;
      p2.y += p2.vy;
      p2.vy += 0.05;
      p2.vx *= 0.99;
      p2.life -= p2.decay;
      if (p2.life <= 0){ particles.splice(j, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p2.life * fade;
      ctx.fillStyle = p2.color;
      ctx.shadowBlur = 12;
      ctx.shadowColor = p2.color;
      ctx.beginPath();
      ctx.arc(p2.x, p2.y, p2.size, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }

    if (elapsed < DURATION){
      requestAnimationFrame(frame);
    } else {
      window.removeEventListener('resize', updateDims);
      sys.destroy();
    }
  }
  requestAnimationFrame(frame);
}

function playClickBurst(px, py){
  var sys = createCanvas(999997);
  var ctx = sys.ctx;
  var W, H;
  function updateDims(){ W = sys.canvas.width; H = sys.canvas.height; }
  updateDims();
  window.addEventListener('resize', updateDims);

  var dpr = window.devicePixelRatio || 1;
  var x0 = px * dpr;
  var y0 = py * dpr;
  var particles = [];
  for (var i=0;i<44;i++){
    var angle = (Math.PI*2*i/44) + (Math.random()*0.3 - 0.15);
    var speed = 2 + Math.random()*4;
    particles.push({
      x: x0, y: y0,
      vx: Math.cos(angle)*speed,
      vy: Math.sin(angle)*speed,
      life: 1, decay: 0.022,
      color: FW_COLORS[Math.floor(Math.random()*FW_COLORS.length)],
      size: 2 + Math.random()*2
    });
  }

  var start = performance.now();
  var DURATION = 1100;

  function frame(t){
    var elapsed = t - start;
    if (elapsed > DURATION){
      window.removeEventListener('resize', updateDims);
      sys.destroy();
      return;
    }
    ctx.clearRect(0, 0, W, H);
    for (var i=particles.length-1;i>=0;i--){
      var p = particles[i];
      p.x += p.vx; p.y += p.vy;
      p.vy += 0.08; p.vx *= 0.97;
      p.life -= p.decay;
      if (p.life <= 0){ particles.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.shadowBlur = 15;
      ctx.shadowColor = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function hasSeenFireworks(){
  try { return sessionStorage.getItem(FW_SESSION_KEY) === '1'; } catch(e){ return false; }
}
function markFireworksSeen(){
  try { sessionStorage.setItem(FW_SESSION_KEY, '1'); } catch(e){}
}

onReady(function(){
  if (!hasSeenFireworks()){
    markFireworksSeen();
    setTimeout(playFireworks, 1200);
  }
});

document.addEventListener('click', function(e){
  if (window.__PS_NY_ACTIVE__) playClickBurst(e.clientX, e.clientY);
}, true);

document.addEventListener('touchstart', function(e){
  if (window.__PS_NY_ACTIVE__){
    for (var i=0;i<e.touches.length;i++){
      var t = e.touches[i];
      playClickBurst(t.clientX, t.clientY);
    }
  }
}, {passive:true, capture:true});

var barEl = null;
function ensureBar(){
  if (barEl) return barEl;
  barEl = document.createElement('div');
  barEl.id = 'ps-ny-loading-bar';
  barEl.style.cssText = [
    'position:fixed','top:0','left:0','height:4px','width:0%',
    'z-index:1000000','pointer-events:none','opacity:0',
    'transition:width 0.35s ease-out, opacity 0.35s ease-out',
    'background:linear-gradient(90deg, #ff3b3b 0%, #ffd23f 50%, #ff8a00 100%)',
    'box-shadow:0 0 12px rgba(255,210,63,0.9)'
  ].join(';');
  document.body.appendChild(barEl);
  return barEl;
}
function setProgress(pct){
  var b = ensureBar();
  b.style.opacity = '1';
  b.style.width = pct + '%';
  clearTimeout(b._hideTimer);
  if (pct >= 100){
    b._hideTimer = setTimeout(function(){
      b.style.opacity = '0';
      setTimeout(function(){ if (b.style.opacity === '0') b.style.width = '0%'; }, 350);
    }, 280);
  }
}
function pulseProgress(){
  setProgress(12);
  setTimeout(function(){ setProgress(48); }, 140);
  setTimeout(function(){ setProgress(76); }, 420);
  setTimeout(function(){ setProgress(100); }, 780);
}

window.addEventListener('ps:navigate', function(){
  if (window.__PS_NY_ACTIVE__) pulseProgress();
});
window.addEventListener('ps:route', function(){
  if (window.__PS_NY_ACTIVE__) pulseProgress();
});

var cursorState = 'loading';
var cursorImg = new Image();
cursorImg.onload = function(){
  cursorState = 'ok';
  if (window.__PS_NY_ACTIVE__) applyCursor();
  console.log('[PS NY] cursor loaded from ' + CURSOR_URL + ' (' + cursorImg.width + 'x' + cursorImg.height + ')');
  if (cursorImg.width > 128 || cursorImg.height > 128){
    console.warn('[PS NY] cursor image > 128px, browser may reject it. Use 32x32 or 64x64 PNG.');
  }
};
cursorImg.onerror = function(){
  cursorState = 'fallback';
  console.warn('[PS NY] cursor NOT found at ' + CURSOR_URL + '. Put cursor.png (32x32 PNG) there, or the fallback cursor will be used.');
  if (window.__PS_NY_ACTIVE__) applyCursor();
};
cursorImg.src = CURSOR_URL;

function applyCursor(){
  var old = document.getElementById('ps-ny-cursor-style');
  if (old) old.remove();
  var css;
  if (cursorState === 'ok'){
    css = 'html, body, html body, html body *, html body *::before, html body *::after {' +
          'cursor: url("' + CURSOR_URL + '") 4 4, url("' + CURSOR_URL + '"), auto !important;' +
          '}';
  } else {
    css = 'html, body, html body, html body * {' +
          'cursor: crosshair !important;' +
          '}';
  }
  var s = document.createElement('style');
  s.id = 'ps-ny-cursor-style';
  s.textContent = css;
  document.head.appendChild(s);
}

function updateBrowserTheme(){
  var metas = document.querySelectorAll('meta[name="theme-color"]');
  if (metas.length === 0){
    var m = document.createElement('meta');
    m.name = 'theme-color';
    m.content = NY_THEME_COLOR;
    document.head.appendChild(m);
    return;
  }
  for (var i=0; i<metas.length; i++){
    metas[i].setAttribute('content', NY_THEME_COLOR);
  }
}

function updateLogo(){
  var el = document.getElementById('tag-logo');
  if (el){ el.textContent = NY_LOGO_TEXT; return true; }
  var brandSpans = document.querySelectorAll('.ps-brand > span:not(.ps-brand-mark)');
  for (var i=0; i<brandSpans.length; i++){
    if (brandSpans[i].textContent.trim() === 'PrivateShift'){
      brandSpans[i].id = 'tag-logo';
      brandSpans[i].textContent = NY_LOGO_TEXT;
      return true;
    }
  }
  console.warn('[PS NY] #tag-logo not found. Add id="tag-logo" to your logo text span.');
  return false;
}

var NY_CSS = [
  'body.ps-ny-active .ps-header{background:linear-gradient(135deg,#2b0800 0%,#7a0f0f 45%,#b5121b 100%) !important;border-bottom-color:#ffd23f !important}',
  'body.ps-ny-active .ps-header .ps-brand,body.ps-ny-active .ps-header .ps-donate,body.ps-ny-active .ps-header .ps-lang{background:rgba(0,0,0,0.25) !important;color:#ffe066 !important;border-color:#ffd23f !important}',
  'body.ps-ny-active .ps-header .ps-brand-mark{background:#ffd23f !important;color:#b5121b !important}',
  'body.ps-ny-active .ps-header .ps-brand:hover,body.ps-ny-active .ps-header .ps-donate:hover,body.ps-ny-active .ps-header .ps-lang:hover{background:#ffd23f !important;color:#b5121b !important}',
  'body.ps-ny-active .ps-header .ps-brand:hover span,body.ps-ny-active .ps-header .ps-donate:hover span,body.ps-ny-active .ps-header .ps-donate:hover i{color:#b5121b !important}',
  'body.ps-ny-active .ps-footer{background:linear-gradient(135deg,#2b0800 0%,#7a0f0f 100%) !important;border-top-color:#ffd23f !important;color:#ffe066 !important}',
  'body.ps-ny-active .ps-footer a{color:#ffe066 !important}',
  'body.ps-ny-active .ps-tagline strong{background:linear-gradient(135deg,#ff3b3b,#ffd23f) !important;color:#2b0800 !important;border-color:#ffd23f !important}',
  'body.ps-ny-active .ps-cat:hover,body.ps-ny-active .ps-tool:hover,body.ps-ny-active .ps-chip:hover,body.ps-ny-active .ps-sr-item:hover{background:linear-gradient(135deg,#ffe066 0%,#ffb84d 100%) !important;color:#2b0800 !important}',
  'body.ps-ny-active .ps-process,body.ps-ny-active .ps-btn-p{background:linear-gradient(135deg,#ff3b3b 0%,#ffd23f 100%) !important;color:#2b0800 !important;border-color:#2b0800 !important}',
  'body.ps-ny-active .ps-process:hover:not(:disabled),body.ps-ny-active .ps-btn-p:hover:not(:disabled){box-shadow:5px 5px 0 #2b0800 !important}',
  'body.ps-ny-active .ps-icb{background:linear-gradient(135deg,#b5121b 0%,#ff3b3b 100%) !important;color:#ffe066 !important;border-color:#ffd23f !important}',
  'body.ps-ny-active ::-webkit-scrollbar{width:14px;height:14px}',
  'body.ps-ny-active ::-webkit-scrollbar-track{background:linear-gradient(180deg,#1a0000 0%,#2b0800 100%)}',
  'body.ps-ny-active ::-webkit-scrollbar-thumb{background:linear-gradient(180deg,#ff3b3b 0%,#ffd23f 50%,#ff8a00 100%);border-radius:8px;border:2px solid #1a0000;box-shadow:0 0 6px rgba(255,210,63,0.6)}',
  'body.ps-ny-active ::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#ff5c5c 0%,#ffe066 50%,#ffa733 100%)}',
  'body.ps-ny-active *{scrollbar-color:#ff3b3b #1a0000;scrollbar-width:thin}'
].join('\n');

var styleInjected = false;
function activateTheme(){
  if (window.__PS_NY_ACTIVE__) return;
  window.__PS_NY_ACTIVE__ = true;

  if (!styleInjected){
    var s = document.createElement('style');
    s.id = 'ps-ny-theme';
    s.textContent = NY_CSS;
    document.head.appendChild(s);
    styleInjected = true;
  }

  document.body.classList.add('ps-ny-active');

  if (cursorState !== 'loading') applyCursor();
  else cursorImg.addEventListener('load', function(){ if (window.__PS_NY_ACTIVE__) applyCursor(); });

  updateBrowserTheme();
  updateLogo();

  setTimeout(playFireworks, 80);
  setTimeout(pulseProgress, 200);
}

function isTypingInField(el){
  if (!el) return false;
  var tag = (el.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  if (el.isContentEditable) return true;
  return false;
}

var buffer = '';
document.addEventListener('keydown', function(e){
  if (isTypingInField(e.target)) return;
  if (!e.key || e.key.length !== 1) return;
  buffer += e.key.toLowerCase();
  if (buffer.length > MAX_BUFFER) buffer = buffer.slice(-MAX_BUFFER);
  if (buffer.slice(-KEYWORD.length) === KEYWORD){
    buffer = '';
    activateTheme();
  }
});

window.addEventListener('ps:route', function(){
  if (window.__PS_NY_ACTIVE__){
    setTimeout(applyCursor, 100);
    setTimeout(updateLogo, 100);
  }
});

})();
