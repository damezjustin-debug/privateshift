(function(){
'use strict';

if (window.__BGCOOK_V2__) return;
window.__BGCOOK_V2__ = true;

var IMGLY_CDN = [
  'https://esm.sh/@imgly/background-removal@1.5.5?bundle',
  'https://cdn.jsdelivr.net/npm/@imgly/background-removal@1.5.5/+esm',
  'https://esm.run/@imgly/background-removal@1.5.5'
];
var IMGLY_VERSION = '1.5.5';
var MODEL_PATH = 'https://staticimgly.com/@imgly/background-removal-data/' + IMGLY_VERSION + '/dist/';
var MAX_INPUT = 2560;
var DEFAULT_AI_DIM = 512;
var DEFAULT_EDGE = 0.65;
var DEFAULT_DECON = 0.55;
var DEFAULT_LIGHT = 0.45;

var removeBackgroundFn = null;
var loadPromise = null;

function importWithTimeout(url, ms) {
  return Promise.race([
    import(url),
    new Promise(function(_, rej) {
      setTimeout(function() { rej(new Error('timeout')); }, ms);
    })
  ]);
}

async function loadImgly() {
  if (removeBackgroundFn) return removeBackgroundFn;
  if (loadPromise) return loadPromise;

  loadPromise = (async function() {
    for (var i = 0; i < IMGLY_CDN.length; i++) {
      try {
        var mod = await importWithTimeout(IMGLY_CDN[i], 20000);
        var fn = mod.removeBackground || (mod.default && mod.default.removeBackground) || mod.default;
        if (typeof fn === 'function') {
          removeBackgroundFn = fn;
          return fn;
        }
      } catch (e) {}
    }
    throw new Error('Failed to load AI engine from any CDN');
  })();

  return loadPromise;
}

function loadImage(src) {
  return new Promise(function(res, rej) {
    var img = new Image();
    img.onload = function() { res(img); };
    img.onerror = function() { rej(new Error('Image decode failed')); };
    if (src instanceof Blob) {
      img.src = URL.createObjectURL(src);
    } else {
      img.src = src;
    }
  });
}

function canvasToBlob(cv, mime, q) {
  return new Promise(function(res, rej) {
    cv.toBlob(function(b) {
      if (b) res(b);
      else rej(new Error('Canvas encode failed'));
    }, mime, q);
  });
}

function supportsWebP() {
  try {
    var c = document.createElement('canvas');
    c.width = 1;
    c.height = 1;
    return c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
  } catch (e) {
    return false;
  }
}

function downscale(srcCanvas, maxDim) {
  var sw = srcCanvas.width;
  var sh = srcCanvas.height;
  var ratio = Math.min(maxDim / sw, maxDim / sh, 1);
  var w = Math.max(1, Math.round(sw * ratio));
  var h = Math.max(1, Math.round(sh * ratio));
  var cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  var ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(srcCanvas, 0, 0, w, h);
  return cv;
}

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function refineEdges(origData, maskData, W, H, opts) {
  var od = origData.data;
  var md = maskData.data;
  var radius = 4;
  var edgeStrength = opts.edgeStrength;
  var deconStrength = opts.deconStrength;
  var lightStrength = opts.lightStrength;
  var stats = { refined: 0, lightCorrected: 0, deconApplied: 0 };

  for (var y = radius; y < H - radius; y++) {
    for (var x = radius; x < W - radius; x++) {
      var idx = (y * W + x) * 4;
      var alpha = md[idx + 3];
      if (alpha < 14 || alpha > 241) continue;

      var fgR = 0, fgG = 0, fgB = 0, fgN = 0;
      var bgR = 0, bgG = 0, bgB = 0, bgN = 0;

      for (var dy = -radius; dy <= radius; dy++) {
        for (var dx = -radius; dx <= radius; dx++) {
          var ni = ((y + dy) * W + (x + dx)) * 4;
          var na = md[ni + 3];
          if (na > 240) {
            fgR += od[ni];
            fgG += od[ni + 1];
            fgB += od[ni + 2];
            fgN++;
          } else if (na < 15) {
            bgR += od[ni];
            bgG += od[ni + 1];
            bgB += od[ni + 2];
            bgN++;
          }
        }
      }

      if (fgN < 3 || bgN < 3) continue;

      fgR /= fgN;
      fgG /= fgN;
      fgB /= fgN;
      bgR /= bgN;
      bgG /= bgN;
      bgB /= bgN;

      var pr = od[idx];
      var pg = od[idx + 1];
      var pb = od[idx + 2];

      var dfg = Math.abs(pr - fgR) + Math.abs(pg - fgG) + Math.abs(pb - fgB);
      var dbg = Math.abs(pr - bgR) + Math.abs(pg - bgG) + Math.abs(pb - bgB);

      var newAlpha = alpha / 255;
      if (dfg < dbg) {
        var boost = (1 - dfg / (dfg + dbg + 1)) * edgeStrength;
        newAlpha = newAlpha + (1 - newAlpha) * boost * 0.6;
      } else {
        var reduce = (1 - dbg / (dfg + dbg + 1)) * edgeStrength;
        newAlpha = newAlpha * (1 - reduce * 0.6);
      }
      newAlpha = newAlpha < 0 ? 0 : newAlpha > 1 ? 1 : newAlpha;

      var cr = pr;
      var cg = pg;
      var cb = pb;

      if (lightStrength > 0) {
        var fgLum = 0.299 * fgR + 0.587 * fgG + 0.114 * fgB;
        var bgLum = 0.299 * bgR + 0.587 * bgG + 0.114 * bgB;
        var lumDiff = fgLum - bgLum;
        if (lumDiff < -15) {
          var lightBoost = Math.min(1, -lumDiff / 80) * lightStrength;
          cr = pr + (fgR - pr) * lightBoost * 0.4;
          cg = pg + (fgG - pg) * lightBoost * 0.4;
          cb = pb + (fgB - pb) * lightBoost * 0.4;
          stats.lightCorrected++;
        }
      }

      if (deconStrength > 0 && newAlpha > 0.1 && newAlpha < 0.9) {
        var invA = 1 / newAlpha;
        var uR = (cr - (1 - newAlpha) * bgR) * invA;
        var uG = (cg - (1 - newAlpha) * bgG) * invA;
        var uB = (cb - (1 - newAlpha) * bgB) * invA;
        uR = clamp255(uR);
        uG = clamp255(uG);
        uB = clamp255(uB);
        cr = cr * (1 - deconStrength) + uR * deconStrength;
        cg = cg * (1 - deconStrength) + uG * deconStrength;
        cb = cb * (1 - deconStrength) + uB * deconStrength;
        stats.deconApplied++;
      }

      od[idx] = clamp255(cr);
      od[idx + 1] = clamp255(cg);
      od[idx + 2] = clamp255(cb);
      md[idx + 3] = Math.round(newAlpha * 255);
      stats.refined++;
    }
  }

  return stats;
}

async function processImage(file, opts) {
  var img = await loadImage(file);
  var W = img.naturalWidth;
  var H = img.naturalHeight;

  if (W > MAX_INPUT || H > MAX_INPUT) {
    var ratio = Math.min(MAX_INPUT / W, MAX_INPUT / H);
    W = Math.round(W * ratio);
    H = Math.round(H * ratio);
  }

  var origCanvas = document.createElement('canvas');
  origCanvas.width = W;
  origCanvas.height = H;
  origCanvas.getContext('2d').drawImage(img, 0, 0, W, H);

  var aiDim = opts.aiDimension || DEFAULT_AI_DIM;
  var smallCanvas = downscale(origCanvas, aiDim);
  var smallBlob = await canvasToBlob(smallCanvas, 'image/png');

  var removeBackground = await loadImgly();

  if (opts.onProgress) opts.onProgress(0.05, 'Preparing AI engine...');

  var aiBlob = await removeBackground(smallBlob, {
    publicPath: MODEL_PATH,
    debug: false,
    progress: function(key, cur, tot) {
      if (opts.onProgress && tot > 0) {
        opts.onProgress(0.05 + (cur / tot) * 0.55, 'Loading model ' + Math.round(cur / tot * 100) + '%');
      }
    }
  });

  if (opts.onProgress) opts.onProgress(0.62, 'Upscaling mask...');

  var maskImg = await loadImage(aiBlob);
  var maskCanvas = document.createElement('canvas');
  maskCanvas.width = W;
  maskCanvas.height = H;
  var mctx = maskCanvas.getContext('2d');
  mctx.imageSmoothingEnabled = true;
  mctx.imageSmoothingQuality = 'high';
  mctx.drawImage(maskImg, 0, 0, W, H);

  var origData = origCanvas.getContext('2d').getImageData(0, 0, W, H);
  var maskData = mctx.getImageData(0, 0, W, H);

  var stats = { refined: 0, lightCorrected: 0, deconApplied: 0 };

  if (opts.onProgress) opts.onProgress(0.72, 'Refining edges...');

  if (opts.refine !== false) {
    stats = refineEdges(origData, maskData, W, H, {
      edgeStrength: opts.edgeStrength != null ? opts.edgeStrength : DEFAULT_EDGE,
      deconStrength: opts.deconStrength != null ? opts.deconStrength : DEFAULT_DECON,
      lightStrength: opts.lightStrength != null ? opts.lightStrength : DEFAULT_LIGHT
    });
  }

  if (opts.onProgress) opts.onProgress(0.92, 'Encoding output...');

  var finalCanvas = document.createElement('canvas');
  finalCanvas.width = W;
  finalCanvas.height = H;
  var fctx = finalCanvas.getContext('2d');
  var finalData = fctx.createImageData(W, H);
  var fd = finalData.data;
  var od = origData.data;
  var md = maskData.data;
  for (var i = 0; i < fd.length; i += 4) {
    fd[i] = od[i];
    fd[i + 1] = od[i + 1];
    fd[i + 2] = od[i + 2];
    fd[i + 3] = md[i + 3];
  }
  fctx.putImageData(finalData, 0, 0);

  var useWebP = supportsWebP() && opts.format !== 'png';
  var mime = useWebP ? 'image/webp' : 'image/png';
  var quality = useWebP ? (opts.quality != null ? opts.quality : 0.85) : undefined;
  var outBlob = await canvasToBlob(finalCanvas, mime, quality);

  if (opts.onProgress) opts.onProgress(1, 'Done');

  return {
    blob: outBlob,
    canvas: finalCanvas,
    width: W,
    height: H,
    stats: stats,
    format: useWebP ? 'webp' : 'png'
  };
}

window.BgCooker = function(opts) {
  opts = opts || {};
  this.options = opts;
  this.onProgress = opts.onProgress || null;
  this._ready = false;
};

window.BgCooker.prototype.init = async function() {
  await loadImgly();
  this._ready = true;
  return this;
};

window.BgCooker.prototype.process = async function(file) {
  if (!this._ready) await this.init();
  var self = this;
  var result = await processImage(file, {
    aiDimension: self.options.aiDimension || DEFAULT_AI_DIM,
    edgeStrength: self.options.edgeStrength,
    deconStrength: self.options.deconStrength,
    lightStrength: self.options.lightStrength,
    quality: self.options.quality,
    format: self.options.format,
    refine: self.options.refine,
    onProgress: function(p, msg) {
      if (self.onProgress) self.onProgress('progress', msg, p);
    }
  });
  return result.blob;
};

window.BgCooker.processFull = async function(file, opts) {
  return processImage(file, opts || {});
};

window.BgCooker.isSupported = function() {
  return typeof WebAssembly !== 'undefined' && typeof Worker !== 'undefined';
};

window.BgCooker.version = '2.0.0';

})();
