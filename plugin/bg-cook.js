(function(_0x1a, _0x2b) {
  if (typeof define === 'function' && define.amd) {
    define([], _0x2b);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = _0x2b();
  } else {
    var _0x1c = typeof self !== 'undefined' ? self : (typeof globalThis !== 'undefined' ? globalThis : this);
    if (_0x1c) _0x1c.BgCooker = _0x2b();
  }
}(typeof self !== 'undefined' ? self : this, function() {
  'use strict';

  var _0xdefaults = {
    quality: 0.5,
    format: 'png',
    publicPath: 'cdn',
    onProgress: null,
    deviceCapability: 'auto',
    aiMaxDimension: { high: 1024, medium: 1024, low: 512 },
    edgeCorrection: {
      high: { radius: 1, blend: 0.6 },
      medium: { radius: 1, blend: 0.6 },
      low: { radius: 1, blend: 0.4 }
    },
    artifactRemoval: {
      enabled: true,
      colorTolerance: 30,
      edgeSmoothing: true
    }
  };

  function _0xgetEnv() {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') return 'browser';
    if (typeof process !== 'undefined' && process.versions && process.versions.node) return 'node';
    return 'unknown';
  }

  function _0xgetCapability() {
    if (_0xgetEnv() !== 'node') {
      var _0xc = (typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 2;
      var _0xm = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 4;
      if (_0xc >= 4 && _0xm >= 8) return 'high';
      if (_0xc >= 2 && _0xm >= 4) return 'medium';
      return 'low';
    }
    try {
      var _0xos = require('os');
      var _0xcores = _0xos.cpus().length;
      var _0xmem = Math.round(_0xos.totalmem() / 1073741824);
      if (_0xcores >= 4 && _0xmem >= 8) return 'high';
      if (_0xcores >= 2 && _0xmem >= 4) return 'medium';
      return 'low';
    } catch (_0xe) {
      return 'medium';
    }
  }

  function _0xgetDeviceInfo() {
    var _0xc = 2, _0xm = 4, _0xp = 'unknown', _0xu = 'unknown';
    if (_0xgetEnv() !== 'node') {
      try {
        if (typeof navigator !== 'undefined') {
          _0xc = navigator.hardwareConcurrency || 2;
          _0xm = navigator.deviceMemory || 4;
          _0xp = navigator.platform || 'unknown';
          _0xu = navigator.userAgent || 'unknown';
        }
      } catch (_0xe) {}
    } else {
      try {
        var _0xos = require('os');
        _0xc = _0xos.cpus().length;
        _0xm = Math.round(_0xos.totalmem() / 1073741824);
        _0xp = _0xos.platform();
      } catch (_0xe) {}
    }
    return {
      cpuCores: _0xc,
      deviceMemory: _0xm,
      capability: _0xgetCapability(),
      platform: _0xp,
      userAgent: _0xu
    };
  }

  function _0xcreateCanvas(_0xw, _0xh) {
    if (_0xgetEnv() === 'browser') {
      var _0xc = document.createElement('canvas');
      _0xc.width = _0xw;
      _0xc.height = _0xh;
      return _0xc;
    }
    try {
      var _0xmod = require('canvas');
      return _0xmod.createCanvas(_0xw, _0xh);
    } catch (_0xe) {
      throw new Error('Node.js requires "canvas" package');
    }
  }

  function _0xcanvasToBlob(_0xcanvas, _0xtype, _0xquality) {
    if (typeof _0xcanvas.toBlob === 'function') {
      return new Promise(function(_0xresolve, _0xreject) {
        _0xcanvas.toBlob(function(_0xblob) {
          if (_0xblob) _0xresolve(_0xblob);
          else _0xreject(new Error('BgCooker: canvas.toBlob returned null'));
        }, _0xtype, _0xquality);
      });
    }
    if (typeof _0xcanvas.convertToBlob === 'function') {
      return _0xcanvas.convertToBlob({ type: _0xtype, quality: _0xquality });
    }
    if (typeof _0xcanvas.toBuffer === 'function') {
      try {
        return Promise.resolve(_0xcanvas.toBuffer(_0xtype, { quality: _0xquality }));
      } catch (_0xe) {
        return Promise.reject(new Error('BgCooker: toBuffer failed: ' + _0xe.message));
      }
    }
    return Promise.reject(new Error('BgCooker: canvas does not support blob conversion'));
  }

  function _0xloadImage(_0xsource) {
    if (_0xgetEnv() === 'browser') {
      if (typeof createImageBitmap !== 'function') {
        return new Promise(function(_0xresolve, _0xreject) {
          var _0ximg = new Image();
          _0ximg.onload = function() { _0xresolve(_0ximg); };
          _0ximg.onerror = function() { _0xreject(new Error('BgCooker: failed to load image')); };
          _0ximg.src = URL.createObjectURL(_0xsource);
        });
      }
      if (_0xsource instanceof Blob || _0xsource instanceof File) {
        return createImageBitmap(_0xsource);
      }
      if (_0xsource instanceof ImageBitmap || _0xsource instanceof HTMLImageElement) {
        return Promise.resolve(_0xsource);
      }
      return Promise.reject(new Error('BgCooker: invalid image source'));
    }
    try {
      var _0xmod = require('canvas');
      var _0xfs = require('fs');
      if (Buffer.isBuffer(_0xsource)) return _0xmod.loadImage(_0xsource);
      if (typeof _0xsource === 'string') {
        var _0xbuf = _0xfs.readFileSync(_0xsource);
        return _0xmod.loadImage(_0xbuf);
      }
      return Promise.reject(new Error('BgCooker: invalid source in Node.js'));
    } catch (_0xe) {
      return Promise.reject(new Error('BgCooker: Node.js load failed: ' + _0xe.message));
    }
  }

  function _0xresizeImage(_0xsource, _0xmaxDim) {
    return _0xloadImage(_0xsource).then(function(_0ximg) {
      var _0xw = _0ximg.width;
      var _0xh = _0ximg.height;
      if (Math.max(_0xw, _0xh) > _0xmaxDim) {
        if (_0xw > _0xh) {
          _0xh = Math.round(_0xh * _0xmaxDim / _0xw);
          _0xw = _0xmaxDim;
        } else {
          _0xw = Math.round(_0xw * _0xmaxDim / _0xh);
          _0xh = _0xmaxDim;
        }
      }
      var _0xc = _0xcreateCanvas(_0xw, _0xh);
      var _0xctx = _0xc.getContext('2d');
      _0xctx.drawImage(_0ximg, 0, 0, _0xw, _0xh);
      return _0xcanvasToBlob(_0xc, 'image/webp', 0.8);
    });
  }

  function _0ximageDataToBlob(_0ximageData, _0xw, _0xh, _0xformat) {
    try {
      var _0xc = _0xcreateCanvas(_0xw, _0xh);
      var _0xctx = _0xc.getContext('2d');
      _0xctx.putImageData(_0ximageData, 0, 0);
      return _0xcanvasToBlob(_0xc, 'image/' + _0xformat, 0.92);
    } catch (_0xe) {
      return Promise.reject(new Error('BgCooker: imageData conversion failed: ' + _0xe.message));
    }
  }

  function _0xgetDominantBgColor(_0ximageData) {
    var _0xdata = _0ximageData.data;
    var _0xcolors = {};
    var _0xstep = 10;
    for (var _0xi = 0; _0xi < _0xdata.length; _0xi += 4 * _0xstep) {
      var _0xr = _0xdata[_0xi];
      var _0xg = _0xdata[_0xi + 1];
      var _0xb = _0xdata[_0xi + 2];
      var _0xa = _0xdata[_0xi + 3];
      if (_0xa < 50) continue;
      var _0xkey = Math.round(_0xr / 10) + ',' + Math.round(_0xg / 10) + ',' + Math.round(_0xb / 10);
      _0xcolors[_0xkey] = (_0xcolors[_0xkey] || 0) + 1;
    }
    var _0xdominant = null;
    var _0xmaxCount = 0;
    for (var _0xkey in _0xcolors) {
      if (_0xcolors[_0xkey] > _0xmaxCount) {
        _0xmaxCount = _0xcolors[_0xkey];
        _0xdominant = _0xkey;
      }
    }
    if (_0xdominant) {
      var _0xparts = _0xdominant.split(',');
      return {
        r: parseInt(_0xparts[0]) * 10,
        g: parseInt(_0xparts[1]) * 10,
        b: parseInt(_0xparts[2]) * 10
      };
    }
    return { r: 255, g: 255, b: 255 };
  }

  function _0xremoveArtifacts(_0ximageData, _0xbgColor, _0xtolerance) {
    var _0xdata = _0ximageData.data;
    var _0xwidth = _0ximageData.width;
    var _0xheight = _0ximageData.height;
    var _0xresult = new ImageData(new Uint8ClampedArray(_0xdata), _0xwidth, _0xheight);
    for (var _0xy = 0; _0xy < _0xheight; _0xy++) {
      for (var _0xx = 0; _0xx < _0xwidth; _0xx++) {
        var _0xidx = (_0xy * _0xwidth + _0xx) * 4;
        var _0xr = _0xdata[_0xidx];
        var _0xg = _0xdata[_0xidx + 1];
        var _0xb = _0xdata[_0xidx + 2];
        var _0xa = _0xdata[_0xidx + 3];
        if (_0xa < 10) continue;
        var _0xcolorDist = Math.sqrt(
          Math.pow(_0xr - _0xbgColor.r, 2) +
          Math.pow(_0xg - _0xbgColor.g, 2) +
          Math.pow(_0xb - _0xbgColor.b, 2)
        );
        if (_0xcolorDist < _0xtolerance && _0xa < 200) {
          var _0xfadeFactor = _0xcolorDist / _0xtolerance;
          _0xresult.data[_0xidx + 3] = Math.round(_0xa * _0xfadeFactor);
        }
      }
    }
    return _0xresult;
  }

  function _0xbuildWorkerSource() {
    return [
      'self.onmessage = function(e) {',
      '  var payload = e.data;',
      '  if (!payload || payload.type !== "process") return;',
      '  try {',
      '    self.postMessage({ type: "progress", stage: "correct", message: "Correcting edges..." });',
      '    var corrected = edgeCorrection(payload.imageData, payload.edgeConfig);',
      '    if (payload.artifactConfig && payload.artifactConfig.enabled) {',
      '      self.postMessage({ type: "progress", stage: "artifact", message: "Removing artifacts..." });',
      '      corrected = removeArtifacts(corrected, payload.artifactConfig.bgColor, payload.artifactConfig.colorTolerance);',
      '    }',
      '    self.postMessage({ type: "progress", stage: "upscale", message: "Upscaling..." });',
      '    var upscaled = upscale(corrected, payload.originalWidth, payload.originalHeight, payload.deviceCapability);',
      '    self.postMessage({ type: "progress", stage: "encode", message: "Encoding..." });',
      '    var outCanvas = new OffscreenCanvas(payload.originalWidth, payload.originalHeight);',
      '    var outCtx = outCanvas.getContext("2d");',
      '    outCtx.putImageData(upscaled, 0, 0);',
      '    outCanvas.convertToBlob({ type: "image/" + payload.format, quality: 0.92 }).then(function(outBlob) {',
      '      self.postMessage({ type: "complete", blob: outBlob });',
      '    }).catch(function(encErr) {',
      '      self.postMessage({ type: "error", message: "Encode failed: " + encErr.message });',
      '    });',
      '  } catch (workerErr) {',
      '    self.postMessage({ type: "error", message: "Worker error: " + workerErr.message });',
      '  }',
      '};',
      '',
      'function edgeCorrection(imageData, config) {',
      '  var data = imageData.data;',
      '  var width = imageData.width;',
      '  var height = imageData.height;',
      '  var corrected = new ImageData(new Uint8ClampedArray(data), width, height);',
      '  var radius = config.radius;',
      '  var blend = config.blend;',
      '  for (var y = radius; y < height - radius; y++) {',
      '    for (var x = radius; x < width - radius; x++) {',
      '      var idx = (y * width + x) * 4;',
      '      var alpha = data[idx + 3];',
      '      if (alpha > 10 && alpha < 245) {',
      '        var sum = 0;',
      '        var count = 0;',
      '        for (var dy = -radius; dy <= radius; dy++) {',
      '          for (var dx = -radius; dx <= radius; dx++) {',
      '            var nIdx = ((y + dy) * width + (x + dx)) * 4;',
      '            sum += data[nIdx + 3];',
      '            count++;',
      '          }',
      '        }',
      '        var smoothed = Math.round(sum / count);',
      '        corrected.data[idx + 3] = Math.round(alpha * (1 - blend) + smoothed * blend);',
      '      }',
      '    }',
      '  }',
      '  return corrected;',
      '}',
      '',
      'function removeArtifacts(imageData, bgColor, tolerance) {',
      '  var data = imageData.data;',
      '  var width = imageData.width;',
      '  var height = imageData.height;',
      '  var result = new ImageData(new Uint8ClampedArray(data), width, height);',
      '  for (var y = 0; y < height; y++) {',
      '    for (var x = 0; x < width; x++) {',
      '      var idx = (y * width + x) * 4;',
      '      var r = data[idx];',
      '      var g = data[idx + 1];',
      '      var b = data[idx + 2];',
      '      var a = data[idx + 3];',
      '      if (a < 10) continue;',
      '      var dist = Math.sqrt(Math.pow(r - bgColor.r, 2) + Math.pow(g - bgColor.g, 2) + Math.pow(b - bgColor.b, 2));',
      '      if (dist < tolerance && a < 200) {',
      '        var fade = dist / tolerance;',
      '        result.data[idx + 3] = Math.round(a * fade);',
      '      }',
      '    }',
      '  }',
      '  return result;',
      '}',
      '',
      'function upscale(imageData, targetWidth, targetHeight, deviceCapability) {',
      '  var data = imageData.data;',
      '  var width = imageData.width;',
      '  var height = imageData.height;',
      '  if (width === targetWidth && height === targetHeight) return imageData;',
      '  if (deviceCapability === "low") return imageData;',
      '  var upscaled = new ImageData(new Uint8ClampedArray(targetWidth * targetHeight * 4), targetWidth, targetHeight);',
      '  var xRatio = width / targetWidth;',
      '  var yRatio = height / targetHeight;',
      '  for (var y = 0; y < targetHeight; y++) {',
      '    for (var x = 0; x < targetWidth; x++) {',
      '      var srcX = x * xRatio;',
      '      var srcY = y * yRatio;',
      '      var x0 = Math.floor(srcX);',
      '      var y0 = Math.floor(srcY);',
      '      var x1 = Math.min(x0 + 1, width - 1);',
      '      var y1 = Math.min(y0 + 1, height - 1);',
      '      var dx = srcX - x0;',
      '      var dy = srcY - y0;',
      '      var idx00 = (y0 * width + x0) * 4;',
      '      var idx01 = (y0 * width + x1) * 4;',
      '      var idx10 = (y1 * width + x0) * 4;',
      '      var idx11 = (y1 * width + x1) * 4;',
      '      var destIdx = (y * targetWidth + x) * 4;',
      '      for (var c = 0; c < 4; c++) {',
      '        var v00 = data[idx00 + c];',
      '        var v01 = data[idx01 + c];',
      '        var v10 = data[idx10 + c];',
      '        var v11 = data[idx11 + c];',
      '        var v0 = v00 * (1 - dx) + v01 * dx;',
      '        var v1 = v10 * (1 - dx) + v11 * dx;',
      '        var v = v0 * (1 - dy) + v1 * dy;',
      '        upscaled.data[destIdx + c] = Math.round(v);',
      '      }',
      '    }',
      '  }',
      '  return upscaled;',
      '}'
    ].join('\n');
  }

  function _0xprocessInWorker(_0ximageData, _0xorigW, _0xorigH, _0xformat, _0xcapability, _0xedgeConfig, _0xartifactConfig, _0xonProgress) {
    return new Promise(function(_0xresolve, _0xreject) {
      var _0xfallback = function() {
        _0ximageDataToBlob(_0ximageData, _0xorigW, _0xorigH, _0xformat)
          .then(_0xresolve)
          .catch(function(_0xe) {
            _0xreject(new Error('BgCooker: fallback encoding failed: ' + _0xe.message));
          });
      };

      if (_0xgetEnv() === 'browser') {
        if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') {
          _0xfallback();
          return;
        }
        var _0xsource = _0xbuildWorkerSource();
        var _0xblob = new Blob([_0xsource], { type: 'application/javascript' });
        var _0xurl = URL.createObjectURL(_0xblob);
        var _0xworker;
        try {
          _0xworker = new Worker(_0xurl);
        } catch (_0xe) {
          URL.revokeObjectURL(_0xurl);
          _0xfallback();
          return;
        }
        var _0xsettled = false;
        var _0xcleanup = function() {
          if (_0xworker) {
            try { _0xworker.terminate(); } catch (_0xe) {}
          }
          try { URL.revokeObjectURL(_0xurl); } catch (_0xe) {}
        };
        _0xworker.onmessage = function(_0xe) {
          var _0xmsg = _0xe.data;
          if (!_0xmsg) return;
          if (_0xmsg.type === 'complete') {
            if (_0xsettled) return;
            _0xsettled = true;
            _0xcleanup();
            _0xresolve(_0xmsg.blob);
          } else if (_0xmsg.type === 'progress') {
            if (typeof _0xonProgress === 'function') {
              try { _0xonProgress(_0xmsg.stage, _0xmsg.message); } catch (_0xe) {}
            }
          } else if (_0xmsg.type === 'error') {
            if (_0xsettled) return;
            _0xsettled = true;
            _0xcleanup();
            _0xfallback();
          }
        };
        _0xworker.onerror = function(_0xe) {
          if (_0xsettled) return;
          _0xsettled = true;
          _0xcleanup();
          _0xfallback();
        };
        try {
          _0xworker.postMessage({
            type: 'process',
            imageData: _0ximageData,
            originalWidth: _0xorigW,
            originalHeight: _0xorigH,
            format: _0xformat,
            deviceCapability: _0xcapability,
            edgeConfig: _0xedgeConfig,
            artifactConfig: _0xartifactConfig
          });
        } catch (_0xe) {
          if (_0xsettled) return;
          _0xsettled = true;
          _0xcleanup();
          _0xfallback();
        }
      } else {
        var _0xsource = _0xbuildWorkerSource();
        try {
          var _0xwt = require('worker_threads');
          var _0xworker = new _0xwt.Worker(_0xsource, { eval: true });
          var _0xsettled = false;
          var _0xcleanup = function() {
            try { _0xworker.terminate(); } catch (_0xe) {}
          };
          _0xworker.on('message', function(_0xmsg) {
            if (!_0xmsg) return;
            if (_0xmsg.type === 'complete') {
              if (_0xsettled) return;
              _0xsettled = true;
              _0xcleanup();
              _0xresolve(_0xmsg.blob);
            } else if (_0xmsg.type === 'progress') {
              if (typeof _0xonProgress === 'function') {
                try { _0xonProgress(_0xmsg.stage, _0xmsg.message); } catch (_0xe) {}
              }
            } else if (_0xmsg.type === 'error') {
              if (_0xsettled) return;
              _0xsettled = true;
              _0xcleanup();
              _0xfallback();
            }
          });
          _0xworker.on('error', function(_0xe) {
            if (_0xsettled) return;
            _0xsettled = true;
            _0xcleanup();
            _0xfallback();
          });
          _0xworker.postMessage({
            type: 'process',
            imageData: _0ximageData,
            originalWidth: _0xorigW,
            originalHeight: _0xorigH,
            format: _0xformat,
            deviceCapability: _0xcapability,
            edgeConfig: _0xedgeConfig,
            artifactConfig: _0xartifactConfig
          });
        } catch (_0xe) {
          _0xfallback();
        }
      }
    });
  }

  function _0xloadAIEngine(_0xtimeout, _0xsources) {
    return new Promise(function(_0xresolve, _0xreject) {
      if (typeof window !== 'undefined' && window.imglyRemoveBackground) {
        _0xresolve(window.imglyRemoveBackground);
        return;
      }
      var _0xidx = 0;
      var _0xtimer = null;
      var _0xsettled = false;
      var _0xlastError = 'none';

      var _0xtryNext = function() {
        if (_0xsettled) return;
        if (_0xidx >= _0xsources.length) {
          _0xsettled = true;
          if (_0xtimer) clearTimeout(_0xtimer);
          _0xreject(new Error('BgCooker: all AI sources failed. Last error: ' + _0xlastError));
          return;
        }
        var _0xsrc = _0xsources[_0xidx];
        _0xidx++;
        import(_0xsrc).then(function(_0xmod) {
          if (_0xsettled) return;
          var _0xfn = _0xmod.removeBackground || _0xmod.default;
          if (typeof _0xfn !== 'function') {
            _0xtryNext();
            return;
          }
          _0xsettled = true;
          if (_0xtimer) clearTimeout(_0xtimer);
          _0xresolve(_0xfn);
        }).catch(function(_0xe) {
          _0xlastError = _0xe.message;
          _0xtryNext();
        });
      };

      _0xtimer = setTimeout(function() {
        if (_0xsettled) return;
        _0xsettled = true;
        _0xreject(new Error('BgCooker: AI engine load timeout after ' + _0xtimeout + 'ms'));
      }, _0xtimeout);

      _0xtryNext();
    });
  }

  class BgCooker {
    constructor(_0xoptions) {
      try {
        this.options = Object.assign({}, _0xdefaults, _0xoptions || {});
        this.deviceInfo = _0xgetDeviceInfo();
        this.environment = _0xgetEnv();
        this.removeBackground = null;
        this._0xinitialized = false;
        if (this.options.deviceCapability === 'auto') {
          this.options.deviceCapability = this.deviceInfo.capability;
        }
        this.options.publicPath = this._0xresolvePublicPath(this.options.publicPath);
      } catch (_0xe) {
        throw new Error('BgCooker constructor failed: ' + _0xe.message);
      }
    }

    _0xresolvePublicPath(_0xpath) {
      if (_0xpath === 'cdn' || !_0xpath) return null;
      if (typeof _0xpath !== 'string') return null;
      if (_0xpath.startsWith('http://') || _0xpath.startsWith('https://')) return _0xpath;
      if (this.environment === 'browser' && typeof window !== 'undefined' && window.location) {
        try {
          return new URL(_0xpath, window.location.href).href;
        } catch (_0xe) {
          return _0xpath;
        }
      }
      return _0xpath;
    }

    async init() {
      if (this._0xinitialized && this.removeBackground) return this;
      this._0xreportProgress('init', 'Loading AI engine...');
      try {
        this.removeBackground = await _0xloadAIEngine(
          this.options.aiLoadTimeout || 15000,
          this.options.aiSources || [
            'https://esm.sh/@imgly/background-removal@1.4.5',
            'https://cdn.skypack.dev/@imgly/background-removal@1.4.5',
            'https://unpkg.com/@imgly/background-removal@1.4.5/dist/esm/index.js'
          ]
        );
        this._0xinitialized = true;
        this._0xreportProgress('init', 'AI engine ready');
      } catch (_0xe) {
        throw new Error('BgCooker init failed: ' + _0xe.message);
      }
      return this;
    }

    async process(_0ximage) {
      if (!this.removeBackground) await this.init();

      var _0xoriginalImg;
      try {
        _0xoriginalImg = await _0xloadImage(_0ximage);
      } catch (_0xe) {
        throw new Error('BgCooker: failed to load input image: ' + _0xe.message);
      }
      var _0xorigW = _0xoriginalImg.width;
      var _0xorigH = _0xoriginalImg.height;

      this._0xreportProgress('compress', 'Compressing image...');
      var _0xcompressed;
      try {
        _0xcompressed = await _0xresizeImage(_0ximage, this.options.quality * 2048);
      } catch (_0xe) {
        throw new Error('BgCooker: compression failed: ' + _0xe.message);
      }

      var _0xmaxDim = this.options.aiMaxDimension[this.options.deviceCapability];
      if (!_0xmaxDim) _0xmaxDim = 1024;
      this._0xreportProgress('prepare', 'Preparing for AI (max ' + _0xmaxDim + 'px)...');
      var _0xresized;
      try {
        _0xresized = await _0xresizeImage(_0xcompressed, _0xmaxDim);
      } catch (_0xe) {
        throw new Error('BgCooker: resize failed: ' + _0xe.message);
      }

      this._0xreportProgress('ai', 'Removing background...');
      var _0xaiResult;
      try {
        _0xaiResult = await this.removeBackground(_0xresized, {
          publicPath: this.options.publicPath || undefined,
          output: { format: 'image/png', quality: 0.9 },
          progress: function(_0xstage, _0xcur, _0xtot) {
            var _0xpct = _0xtot > 0 ? Math.round(_0xcur / _0xtot * 100) : 0;
            this._0xreportProgress('ai-detail', _0xstage + ': ' + _0xpct + '%');
          }.bind(this)
        });
      } catch (_0xe) {
        throw new Error('BgCooker: AI removal failed: ' + _0xe.message);
      }

      this._0xreportProgress('correct', 'Correcting edges...');
      var _0xresultImg;
      try {
        _0xresultImg = await _0xloadImage(_0xaiResult);
      } catch (_0xe) {
        throw new Error('BgCooker: failed to load AI result: ' + _0xe.message);
      }

      var _0xresultCanvas = _0xcreateCanvas(_0xresultImg.width, _0xresultImg.height);
      var _0xresultCtx = _0xresultCanvas.getContext('2d');
      _0xresultCtx.drawImage(_0xresultImg, 0, 0);
      var _0xresultData;
      try {
        _0xresultData = _0xresultCtx.getImageData(0, 0, _0xresultImg.width, _0xresultImg.height);
      } catch (_0xe) {
        throw new Error('BgCooker: failed to extract image data: ' + _0xe.message);
      }

      var _0xbgColor = _0xgetDominantBgColor(_0xresultData);
      var _0xedgeConfig = this.options.edgeCorrection[this.options.deviceCapability];
      var _0xartifactConfig = Object.assign({}, this.options.artifactRemoval, { bgColor: _0xbgColor });

      var _0xfinalBlob;
      try {
        _0xfinalBlob = await _0xprocessInWorker(
          _0xresultData,
          _0xorigW,
          _0xorigH,
          this.options.format,
          this.options.deviceCapability,
          _0xedgeConfig,
          _0xartifactConfig,
          function(_0xstage, _0xmsg) {
            this._0xreportProgress(_0xstage, _0xmsg);
          }.bind(this)
        );
      } catch (_0xe) {
        throw new Error('BgCooker: post-processing failed: ' + _0xe.message);
      }

      this._0xreportProgress('complete', 'Done!');
      return _0xfinalBlob;
    }

    _0xreportProgress(_0xstage, _0xmessage) {
      if (typeof this.options.onProgress === 'function') {
        try {
          this.options.onProgress(_0xstage, _0xmessage);
        } catch (_0xe) {}
      }
    }

    getDeviceInfo() {
      return this.deviceInfo;
    }

    destroy() {
      this.removeBackground = null;
      this._0xinitialized = false;
    }

    static isSupported() {
      if (_0xgetEnv() === 'node') return true;
      return typeof Worker !== 'undefined' &&
             typeof OffscreenCanvas !== 'undefined' &&
             typeof createImageBitmap !== 'undefined';
    }

    static getDeviceInfo() {
      return _0xgetDeviceInfo();
    }

    static get version() {
      return '2.1.1';
    }

    static get environment() {
      return _0xgetEnv();
    }
  }

  return BgCooker;
}));
