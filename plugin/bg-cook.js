(function(_0xroot) {
    'use strict';

    var _0xdefaults = {
        quality: 0.5,
        format: 'png',
        publicPath: 'cdn',
        onProgress: null,
        deviceCapability: 'auto',
        aiMaxDimension: { high: 1024, medium: 1024, low: 512 },
        edgeCorrection: {
            high: { radius: 2, blend: 0.7, feather: 1.5 },
            medium: { radius: 1, blend: 0.6, feather: 1.0 },
            low: { radius: 1, blend: 0.4, feather: 0.5 }
        },
        artifactRemoval: {
            enabled: true,
            colorTolerance: 30,
            edgeSmoothing: true,
            objectPreservation: true
        },
        processingMode: 'progressive'
    };

    function _0xgetEnv() {
        if (typeof window !== 'undefined' && typeof document !== 'undefined') return 'browser';
        if (typeof process !== 'undefined' && process.versions && process.versions.node) return 'node';
        return 'unknown';
    }

    function _0xgetCapability() {
        if (_0xgetEnv() !== 'node') {
            var _0xc = navigator.hardwareConcurrency || 2;
            var _0xm = navigator.deviceMemory || 4;
            if (_0xc >= 4 && _0xm >= 8) return 'high';
            if (_0xc >= 2 && _0xm >= 4) return 'medium';
            return 'low';
        }
        try {
            var _0xos = require('os');
            var _0xcores = _0xos.cpus().length;
            var _0xmem = _0xos.totalmem() / 1073741824;
            if (_0xcores >= 4 && _0xmem >= 8) return 'high';
            if (_0xcores >= 2 && _0xmem >= 4) return 'medium';
            return 'low';
        } catch (_0xe) {
            return 'medium';
        }
    }

    function _0xcreateCanvas(_0xw, _0xh) {
        if (_0xgetEnv() === 'browser') {
            var _0xc = document.createElement('canvas');
            _0xc.width = _0xw;
            _0xc.height = _0xh;
            return _0xc;
        }
        try {
            var _0xcanvas = require('canvas');
            return _0xcanvas.createCanvas(_0xw, _0xh);
        } catch (_0xe) {
            throw new Error('Node.js requires "canvas" package');
        }
    }

    function _0xcanvasToBlob(_0xcanvas, _0xtype, _0xquality) {
        if (typeof _0xcanvas.toBlob === 'function') {
            return new Promise(function(_0xresolve, _0xreject) {
                _0xcanvas.toBlob(function(_0xblob) {
                    if (_0xblob) _0xresolve(_0xblob);
                    else _0xreject(new Error('Failed to convert canvas to blob'));
                }, _0xtype, _0xquality);
            });
        }
        if (typeof _0xcanvas.convertToBlob === 'function') {
            return _0xcanvas.convertToBlob({ type: _0xtype, quality: _0xquality });
        }
        if (typeof _0xcanvas.toBuffer === 'function') {
            return Promise.resolve(_0xcanvas.toBuffer(_0xtype, { quality: _0xquality }));
        }
        throw new Error('Canvas does not support blob conversion');
    }

    function _0xloadImage(_0xsource) {
        if (_0xgetEnv() === 'browser') {
            if (_0xsource instanceof Blob || _0xsource instanceof File) {
                return createImageBitmap(_0xsource);
            }
            throw new Error('Invalid image source in browser');
        }
        var _0xloadImage = require('canvas').loadImage;
        var _0xfs = require('fs');
        if (Buffer.isBuffer(_0xsource)) return _0xloadImage(_0xsource);
        if (typeof _0xsource === 'string') {
            var _0xbuffer = _0xfs.readFileSync(_0xsource);
            return _0xloadImage(_0xbuffer);
        }
        throw new Error('Invalid image source in Node.js');
    }

    function _0xresizeImage(_0ximage, _0xmaxDim) {
        var _0xw = _0ximage.width;
        var _0xh = _0ximage.height;
        if (Math.max(_0xw, _0xh) > _0xmaxDim) {
            if (_0xw > _0xh) {
                _0xh = Math.round(_0xh * _0xmaxDim / _0xw);
                _0xw = _0xmaxDim;
            } else {
                _0xw = Math.round(_0xw * _0xmaxDim / _0xh);
                _0xh = _0xmaxDim;
            }
        }
        var _0xcanvas = _0xcreateCanvas(_0xw, _0xh);
        var _0xctx = _0xcanvas.getContext('2d');
        _0xctx.drawImage(_0ximage, 0, 0, _0xw, _0xh);
        return _0xcanvasToBlob(_0xcanvas, 'image/webp', 0.8);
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

    function _0xsmoothEdges(_0ximageData, _0xradius, _0xblend) {
        var _0xdata = _0ximageData.data;
        var _0xwidth = _0ximageData.width;
        var _0xheight = _0ximageData.height;
        var _0xresult = new ImageData(new Uint8ClampedArray(_0xdata), _0xwidth, _0xheight);
        
        for (var _0xy = _0xradius; _0xy < _0xheight - _0xradius; _0xy++) {
            for (var _0xx = _0xradius; _0xx < _0xwidth - _0xradius; _0xx++) {
                var _0xidx = (_0xy * _0xwidth + _0xx) * 4;
                var _0xalpha = _0xdata[_0xidx + 3];
                
                if (_0xalpha > 10 && _0xalpha < 245) {
                    var _0xsum = 0;
                    var _0xcount = 0;
                    
                    for (var _0xdy = -_0xradius; _0xdy <= _0xradius; _0xdy++) {
                        for (var _0xdx = -_0xradius; _0xdx <= _0xradius; _0xdx++) {
                            var _0xnIdx = ((_0xy + _0xdy) * _0xwidth + (_0xx + _0xdx)) * 4;
                            _0xsum += _0xdata[_0xnIdx + 3];
                            _0xcount++;
                        }
                    }
                    
                    var _0xsmoothed = Math.round(_0xsum / _0xcount);
                    _0xresult.data[_0xidx + 3] = Math.round(_0xalpha * (1 - _0xblend) + _0xsmoothed * _0xblend);
                }
            }
        }
        
        return _0xresult;
    }

    function _0xpreserveObjects(_0xoriginalImage, _0xmaskImage) {
        var _0xorigData = _0xoriginalImage.data;
        var _0xmaskData = _0xmaskImage.data;
        var _0xwidth = _0xoriginalImage.width;
        var _0xheight = _0xoriginalImage.height;
        var _0xresult = new ImageData(new Uint8ClampedArray(_0xmaskData), _0xwidth, _0xheight);
        
        var _0xobjectThreshold = 50;
        var _0xwindowSize = 5;
        
        for (var _0xy = _0xwindowSize; _0xy < _0xheight - _0xwindowSize; _0xy++) {
            for (var _0xx = _0xwindowSize; _0xx < _0xwidth - _0xwindowSize; _0xx++) {
                var _0xidx = (_0xy * _0xwidth + _0xx) * 4;
                var _0xmaskAlpha = _0xmaskData[_0xidx + 3];
                
                if (_0xmaskAlpha < 100) {
                    var _0xhasObject = false;
                    var _0xobjectPixels = 0;
                    
                    for (var _0xdy = -_0xwindowSize; _0xdy <= _0xwindowSize; _0xdy++) {
                        for (var _0xdx = -_0xwindowSize; _0xdx <= _0xwindowSize; _0xdx++) {
                            var _0xnIdx = ((_0xy + _0xdy) * _0xwidth + (_0xx + _0xdx)) * 4;
                            var _0xorigAlpha = _0xorigData[_0xnIdx + 3];
                            
                            if (_0xorigAlpha > 200) {
                                _0xobjectPixels++;
                            }
                        }
                    }
                    
                    if (_0xobjectPixels > _0xobjectThreshold) {
                        _0xhasObject = true;
                    }
                    
                    if (_0xhasObject) {
                        var _0xrestoreFactor = _0xobjectPixels / ((_0xwindowSize * 2 + 1) * (_0xwindowSize * 2 + 1));
                        _0xresult.data[_0xidx + 3] = Math.round(_0xmaskAlpha + (255 - _0xmaskAlpha) * _0xrestoreFactor * 0.5);
                    }
                }
            }
        }
        
        return _0xresult;
    }

    function _0xprocessInWorker(_0ximageData, _0xoriginalWidth, _0xoriginalHeight, _0xformat, _0xdeviceCapability, _0xedgeConfig, _0xartifactConfig) {
        return new Promise(function(_0xresolve, _0xreject) {
            if (_0xgetEnv() === 'browser') {
                var _0xworkerCode = [
                    'self.onmessage = function(e) {',
                    '    var data = e.data;',
                    '    if (data.type === "process") {',
                    '        try {',
                    '            self.postMessage({ type: "progress", stage: "artifact", message: "Removing artifacts..." });',
                    '            var processed = data.imageData;',
                    '            if (data.artifactConfig.enabled) {',
                    '                processed = removeArtifacts(processed, data.bgColor, data.artifactConfig.colorTolerance);',
                    '            }',
                    '            self.postMessage({ type: "progress", stage: "edge", message: "Smoothing edges..." });',
                    '            processed = smoothEdges(processed, data.edgeConfig.radius, data.edgeConfig.blend);',
                    '            if (data.artifactConfig.objectPreservation && data.originalImageData) {',
                    '                self.postMessage({ type: "progress", stage: "preserve", message: "Preserving objects..." });',
                    '                processed = preserveObjects(data.originalImageData, processed);',
                    '            }',
                    '            self.postMessage({ type: "progress", stage: "upscale", message: "Upscaling..." });',
                    '            var upscaled = upscale(processed, data.originalWidth, data.originalHeight, data.deviceCapability);',
                    '            self.postMessage({ type: "progress", stage: "encode", message: "Encoding..." });',
                    '            var canvas = new OffscreenCanvas(data.originalWidth, data.originalHeight);',
                    '            var ctx = canvas.getContext("2d");',
                    '            ctx.putImageData(upscaled, 0, 0);',
                    '            canvas.convertToBlob({ type: "image/" + data.format, quality: 0.92 }).then(function(blob) {',
                    '                self.postMessage({ type: "complete", blob: blob });',
                    '            }).catch(function(err) {',
                    '                self.postMessage({ type: "error", message: "Failed to encode: " + err.message });',
                    '            });',
                    '        } catch (err) {',
                    '            self.postMessage({ type: "error", message: "Worker error: " + err.message });',
                    '        }',
                    '    }',
                    '};',
                    '',
                    'function removeArtifacts(imageData, bgColor, tolerance) {',
                    '    var data = imageData.data;',
                    '    var width = imageData.width;',
                    '    var height = imageData.height;',
                    '    var result = new ImageData(new Uint8ClampedArray(data), width, height);',
                    '    for (var y = 0; y < height; y++) {',
                    '        for (var x = 0; x < width; x++) {',
                    '            var idx = (y * width + x) * 4;',
                    '            var r = data[idx];',
                    '            var g = data[idx + 1];',
                    '            var b = data[idx + 2];',
                    '            var a = data[idx + 3];',
                    '            if (a < 10) continue;',
                    '            var dist = Math.sqrt(Math.pow(r - bgColor.r, 2) + Math.pow(g - bgColor.g, 2) + Math.pow(b - bgColor.b, 2));',
                    '            if (dist < tolerance && a < 200) {',
                    '                var fade = dist / tolerance;',
                    '                result.data[idx + 3] = Math.round(a * fade);',
                    '            }',
                    '        }',
                    '    }',
                    '    return result;',
                    '}',
                    '',
                    'function smoothEdges(imageData, radius, blend) {',
                    '    var data = imageData.data;',
                    '    var width = imageData.width;',
                    '    var height = imageData.height;',
                    '    var result = new ImageData(new Uint8ClampedArray(data), width, height);',
                    '    for (var y = radius; y < height - radius; y++) {',
                    '        for (var x = radius; x < width - radius; x++) {',
                    '            var idx = (y * width + x) * 4;',
                    '            var alpha = data[idx + 3];',
                    '            if (alpha > 10 && alpha < 245) {',
                    '                var sum = 0;',
                    '                var count = 0;',
                    '                for (var dy = -radius; dy <= radius; dy++) {',
                    '                    for (var dx = -radius; dx <= radius; dx++) {',
                    '                        var nIdx = ((y + dy) * width + (x + dx)) * 4;',
                    '                        sum += data[nIdx + 3];',
                    '                        count++;',
                    '                    }',
                    '                }',
                    '                var smoothed = Math.round(sum / count);',
                    '                result.data[idx + 3] = Math.round(alpha * (1 - blend) + smoothed * blend);',
                    '            }',
                    '        }',
                    '    }',
                    '    return result;',
                    '}',
                    '',
                    'function preserveObjects(originalImage, maskImage) {',
                    '    var origData = originalImage.data;',
                    '    var maskData = maskImage.data;',
                    '    var width = originalImage.width;',
                    '    var height = originalImage.height;',
                    '    var result = new ImageData(new Uint8ClampedArray(maskData), width, height);',
                    '    var threshold = 50;',
                    '    var windowSize = 5;',
                    '    for (var y = windowSize; y < height - windowSize; y++) {',
                    '        for (var x = windowSize; x < width - windowSize; x++) {',
                    '            var idx = (y * width + x) * 4;',
                    '            var maskAlpha = maskData[idx + 3];',
                    '            if (maskAlpha < 100) {',
                    '                var objectPixels = 0;',
                    '                for (var dy = -windowSize; dy <= windowSize; dy++) {',
                    '                    for (var dx = -windowSize; dx <= windowSize; dx++) {',
                    '                        var nIdx = ((y + dy) * width + (x + dx)) * 4;',
                    '                        if (origData[nIdx + 3] > 200) objectPixels++;',
                    '                    }',
                    '                }',
                    '                if (objectPixels > threshold) {',
                    '                    var restoreFactor = objectPixels / ((windowSize * 2 + 1) * (windowSize * 2 + 1));',
                    '                    result.data[idx + 3] = Math.round(maskAlpha + (255 - maskAlpha) * restoreFactor * 0.5);',
                    '                }',
                    '            }',
                    '        }',
                    '    }',
                    '    return result;',
                    '}',
                    '',
                    'function upscale(imageData, targetWidth, targetHeight, deviceCapability) {',
                    '    var data = imageData.data;',
                    '    var width = imageData.width;',
                    '    var height = imageData.height;',
                    '    if (width === targetWidth && height === targetHeight) return imageData;',
                    '    if (deviceCapability === "low") return imageData;',
                    '    var upscaled = new ImageData(new Uint8ClampedArray(targetWidth * targetHeight * 4), targetWidth, targetHeight);',
                    '    var xRatio = width / targetWidth;',
                    '    var yRatio = height / targetHeight;',
                    '    for (var y = 0; y < targetHeight; y++) {',
                    '        for (var x = 0; x < targetWidth; x++) {',
                    '            var srcX = x * xRatio;',
                    '            var srcY = y * yRatio;',
                    '            var x0 = Math.floor(srcX);',
                    '            var y0 = Math.floor(srcY);',
                    '            var x1 = Math.min(x0 + 1, width - 1);',
                    '            var y1 = Math.min(y0 + 1, height - 1);',
                    '            var dx = srcX - x0;',
                    '            var dy = srcY - y0;',
                    '            var idx00 = (y0 * width + x0) * 4;',
                    '            var idx01 = (y0 * width + x1) * 4;',
                    '            var idx10 = (y1 * width + x0) * 4;',
                    '            var idx11 = (y1 * width + x1) * 4;',
                    '            var destIdx = (y * targetWidth + x) * 4;',
                    '            for (var c = 0; c < 4; c++) {',
                    '                var v00 = data[idx00 + c];',
                    '                var v01 = data[idx01 + c];',
                    '                var v10 = data[idx10 + c];',
                    '                var v11 = data[idx11 + c];',
                    '                var v0 = v00 * (1 - dx) + v01 * dx;',
                    '                var v1 = v10 * (1 - dx) + v11 * dx;',
                    '                var v = v0 * (1 - dy) + v1 * dy;',
                    '                upscaled.data[destIdx + c] = Math.round(v);',
                    '            }',
                    '        }',
                    '    }',
                    '    return upscaled;',
                    '}'
                ].join('\n');
                
                var _0xblob = new Blob([_0xworkerCode], { type: 'application/javascript' });
                var _0xurl = URL.createObjectURL(_0xblob);
                var _0xworker = new Worker(_0xurl);
                
                _0xworker.onmessage = function(_0xe) {
                    if (_0xe.data.type === 'complete') {
                        _0xworker.terminate();
                        URL.revokeObjectURL(_0xurl);
                        _0xresolve(_0xe.data.blob);
                    } else if (_0xe.data.type === 'progress') {
                        if (typeof _0xprogressCallback === 'function') {
                            _0xprogressCallback(_0xe.data.stage, _0xe.data.message);
                        }
                    } else if (_0xe.data.type === 'error') {
                        _0xworker.terminate();
                        URL.revokeObjectURL(_0xurl);
                        _0xreject(new Error(_0xe.data.message));
                    }
                };
                
                _0xworker.onerror = function(_0xe) {
                    _0xworker.terminate();
                    URL.revokeObjectURL(_0xurl);
                    _0xreject(new Error('Worker error: ' + _0xe.message));
                };
                
                _0xworker.postMessage({
                    type: 'process',
                    imageData: _0ximageData,
                    originalWidth: _0xoriginalWidth,
                    originalHeight: _0xoriginalHeight,
                    format: _0xformat,
                    deviceCapability: _0xdeviceCapability,
                    edgeConfig: _0xedgeConfig,
                    artifactConfig: _0xartifactConfig,
                    bgColor: _0xartifactConfig.bgColor || { r: 255, g: 255, b: 255 }
                });
            } else {
                try {
                    var _0xWorker = require('worker_threads').Worker;
                    var _0xworker = new _0xWorker(_0xworkerCode, { eval: true });
                    
                    _0xworker.on('message', function(_0xmsg) {
                        if (_0xmsg.type === 'complete') {
                            _0xworker.terminate();
                            _0xresolve(_0xmsg.blob);
                        } else if (_0xmsg.type === 'progress') {
                            if (typeof _0xprogressCallback === 'function') {
                                _0xprogressCallback(_0xmsg.stage, _0xmsg.message);
                            }
                        } else if (_0xmsg.type === 'error') {
                            _0xworker.terminate();
                            _0xreject(new Error(_0xmsg.message));
                        }
                    });
                    
                    _0xworker.on('error', function(_0xe) {
                        _0xworker.terminate();
                        _0xreject(new Error('Worker error: ' + _0xe.message));
                    });
                    
                    _0xworker.postMessage({
                        type: 'process',
                        imageData: _0ximageData,
                        originalWidth: _0xoriginalWidth,
                        originalHeight: _0xoriginalHeight,
                        format: _0xformat,
                        deviceCapability: _0xdeviceCapability,
                        edgeConfig: _0xedgeConfig,
                        artifactConfig: _0xartifactConfig,
                        bgColor: _0xartifactConfig.bgColor || { r: 255, g: 255, b: 255 }
                    });
                } catch (_0xe) {
                    _0xresolve(null);
                }
            }
        });
    }

    return class BgCooker {
        constructor(_0xoptions = {}) {
            this.options = Object.assign({}, _0xdefaults, _0xoptions);
            this.deviceInfo = {
                cpuCores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : 2,
                deviceMemory: typeof navigator !== 'undefined' ? navigator.deviceMemory : 4,
                capability: _0xgetCapability(),
                platform: typeof navigator !== 'undefined' ? navigator.platform : 'unknown'
            };
            this.environment = _0xgetEnv();
            this.removeBackground = null;
            
            if (this.options.deviceCapability === 'auto') {
                this.options.deviceCapability = this.deviceInfo.capability;
            }
            
            this.options.publicPath = this._0xresolvePublicPath(this.options.publicPath);
        }

        _0xresolvePublicPath(_0xpath) {
            if (_0xpath === 'cdn' || !_0xpath) return null;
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
            if (!this.removeBackground) {
                this._0xreportProgress('init', 'Loading AI engine...');
                this.removeBackground = await this._0xloadAI();
            }
            return this;
        }

        async _0xloadAI() {
            if (typeof window !== 'undefined' && window.imglyRemoveBackground) {
                return window.imglyRemoveBackground;
            }
            try {
                var _0xmodule = await import('https://esm.sh/@imgly/background-removal@1.4.5');
                return _0xmodule.removeBackground || _0xmodule.default;
            } catch (_0xe) {
                try {
                    var _0xmodule = await import('https://cdn.skypack.dev/@imgly/background-removal@1.4.5');
                    return _0xmodule.removeBackground || _0xmodule.default;
                } catch (_0xe) {
                    throw new Error('Failed to load @imgly/background-removal');
                }
            }
        }

        async process(_0ximage) {
            if (!this.removeBackground) await this.init();
            
            var _0xoriginalImage = await _0xloadImage(_0ximage);
            var _0xorigWidth = _0xoriginalImage.width;
            var _0xorigHeight = _0xoriginalImage.height;
            
            this._0xreportProgress('compress', 'Compressing image...');
            var _0xcompressed = await _0xresizeImage(_0ximage, this.options.quality * 2048);
            
            var _0xmaxDim = this.options.aiMaxDimension[this.options.deviceCapability];
            this._0xreportProgress('prepare', 'Preparing for AI (max ' + _0xmaxDim + 'px)...');
            var _0xresized = await _0xresizeImage(_0xcompressed, _0xmaxDim);
            
            this._0xreportProgress('ai', 'Removing background...');
            var _0xaiOptions = {
                publicPath: this.options.publicPath || undefined,
                output: { format: 'image/png', quality: 0.9 },
                progress: function(_0xstage, _0xcurrent, _0xtotal) {
                    var _0xpercent = Math.round(_0xcurrent / _0xtotal * 100);
                    this._0xreportProgress('ai-detail', _0xstage + ': ' + _0xpercent + '%');
                }.bind(this)
            };
            
            var _0xresult = await this.removeBackground(_0xresized, _0xaiOptions);
            var _0xresultImage = await _0xloadImage(_0xresult);
            
            this._0xreportProgress('analyze', 'Analyzing background color...');
            var _0xresultCanvas = _0xcreateCanvas(_0xresultImage.width, _0xresultImage.height);
            var _0xresultCtx = _0xresultCanvas.getContext('2d');
            _0xresultCtx.drawImage(_0xresultImage, 0, 0);
            var _0xresultImageData = _0xresultCtx.getImageData(0, 0, _0xresultImage.width, _0xresultImage.height);
            
            var _0xbgColor = _0xgetDominantBgColor(_0xresultImageData);
            this.options.artifactRemoval.bgColor = _0xbgColor;
            
            this._0xreportProgress('correct', 'Correcting edges and removing artifacts...');
            var _0xedgeConfig = this.options.edgeCorrection[this.options.deviceCapability];
            
            var _0xorigCanvas = _0xcreateCanvas(_0xorigWidth, _0xorigHeight);
            var _0xorigCtx = _0xorigCanvas.getContext('2d');
            _0xorigCtx.drawImage(_0xoriginalImage, 0, 0);
            var _0xorigImageData = _0xorigCtx.getImageData(0, 0, _0xorigWidth, _0xorigHeight);
            
            var _0xfinalBlob = await _0xprocessInWorker(
                _0xresultImageData,
                _0xorigWidth,
                _0xorigHeight,
                this.options.format,
                this.options.deviceCapability,
                _0xedgeConfig,
                this.options.artifactRemoval
            );
            
            this._0xreportProgress('complete', 'Done!');
            return _0xfinalBlob;
        }

        _0xreportProgress(_0xstage, _0xmessage) {
            if (typeof this.options.onProgress === 'function') {
                this.options.onProgress(_0xstage, _0xmessage);
            }
        }

        getDeviceInfo() {
            return this.deviceInfo;
        }

        destroy() {
            this.removeBackground = null;
        }

        static isSupported() {
            return this.environment !== 'browser' || (typeof Worker !== 'undefined' && typeof createImageBitmap !== 'undefined');
        }

        static getDeviceInfo() {
            return {
                cpuCores: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency : 2,
                deviceMemory: typeof navigator !== 'undefined' ? navigator.deviceMemory : 4,
                capability: _0xgetCapability(),
                platform: typeof navigator !== 'undefined' ? navigator.platform : 'unknown'
            };
        }

        static get version() {
            return '2.0.0';
        }

        static get environment() {
            return _0xgetEnv();
        }
    };
})(typeof self !== 'undefined' ? self : this);
