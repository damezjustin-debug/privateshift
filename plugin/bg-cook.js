!function(t, e) {
  "function" == typeof define && define.amd ? define([], e) :
  "object" == typeof module && module.exports ? module.exports = e() :
  t.BgCooker = e()
}("undefined" != typeof self ? self : this, function() {
  const t = {
    quality: .5, format: "png", publicPath: "cdn", onProgress: null, deviceCapability: "auto",
    aiMaxDimension: { high: 1024, medium: 1024, low: 512 },
    edgeCorrection: {
      high: { radius: 1, blend: .6 }, medium: { radius: 1, blend: .6 }, low: { radius: 1, blend: .4 }
    },
    artifactRemoval: { enabled: !0, colorTolerance: 25, edgeFeathering: !0 },
    objectPreservation: { enabled: !0, restoreStrength: .45 }
  };

  function e() {
    return "undefined" != typeof window && "undefined" != typeof document ? "browser" :
      "undefined" != typeof process && process.versions && process.versions.node ? "node" : "unknown"
  }

  function n() {
    if ("node" !== e()) {
      const t = navigator.hardwareConcurrency || 2, e = navigator.deviceMemory || 4;
      return t >= 4 && e >= 8 ? "high" : t >= 2 && e >= 4 ? "medium" : "low"
    }
    try {
      const t = require("os"), e = t.cpus().length, n = t.totalmem() / 1073741824;
      return e >= 4 && n >= 8 ? "high" : e >= 2 && n >= 4 ? "medium" : "low"
    } catch (t) { return "medium" }
  }

  function a() {
    if ("node" !== e()) return {
      cpuCores: navigator.hardwareConcurrency || 2, deviceMemory: navigator.deviceMemory || 4,
      capability: n(), platform: navigator.platform, userAgent: navigator.userAgent
    };
    try {
      const t = require("os");
      return {
        cpuCores: t.cpus().length, deviceMemory: Math.round(t.totalmem() / 1073741824),
        capability: n(), platform: t.platform(), arch: t.arch()
      }
    } catch (t) {
      return { cpuCores: 2, deviceMemory: 4, capability: "medium", platform: "unknown", arch: "unknown" }
    }
  }

  function o(t, n) {
    if ("browser" === e()) {
      const e = document.createElement("canvas");
      return e.width = t, e.height = n, e
    }
    try {
      const { createCanvas: e } = require("canvas");
      return e(t, n)
    } catch (t) {
      throw new Error('Node.js environment requires "canvas" package. Install with: npm install canvas')
    }
  }

  function r(t, e, n) {
    if ("function" == typeof t.toBlob) return new Promise((a, o) => {
      t.toBlob(t => { t ? a(t) : o(new Error("Failed to convert canvas to blob")) }, e, n)
    });
    if ("function" == typeof t.convertToBlob) return t.convertToBlob({ type: e, quality: n });
    if ("function" == typeof t.toBuffer) {
      const a = t.toBuffer(e, { quality: n });
      return Promise.resolve(a)
    }
    throw new Error("Canvas does not support toBlob, convertToBlob, or toBuffer")
  }

  async function i(t) {
    if ("browser" === e()) {
      if (t instanceof Blob || t instanceof File) return await createImageBitmap(t);
      throw new Error("Invalid image source in browser")
    }
    const { loadImage: e } = require("canvas"), n = require("fs");
    if (Buffer.isBuffer(t)) return await e(t);
    if ("string" == typeof t) { const a = n.readFileSync(t); return await e(a) }
    throw new Error("Invalid image source in Node.js")
  }

  async function s(t, e, n, a) {
    const i = o(e, n);
    return i.getContext("2d").putImageData(t, 0, 0), await r(i, "image/" + a, .92)
  }

  function detectDominantBgColor(t) {
    const e = t.data, n = t.width, a = t.height, o = {};
    let r = 0, g = 0, i = 0, s = 0;
    const l = 8;
    for (let t = 0; t < e.length; t += 4 * l) {
      const n = e[t], a = e[t + 1], l = e[t + 2], c = e[t + 3];
      if (c < 30) continue;
      const u = Math.round(n / 20) * 20 + "," + Math.round(a / 20) * 20 + "," + Math.round(l / 20) * 20;
      o[u] = (o[u] || 0) + 1
    }
    let c = null, u = 0;
    for (const t in o) o[t] > u && (u = o[t], c = t);
    if (c) {
      const t = c.split(",").map(t => parseInt(t));
      r = t[0], g = t[1], i = t[2]
    } else {
      for (let t = 0; t < e.length; t += 4) {
        const n = e[t + 3];
        if (n < 30) { r += e[t], g += e[t + 1], i += e[t + 2], s++ }
      }
      s > 0 && (r = Math.round(r / s), g = Math.round(g / s), i = Math.round(i / s))
    }
    return { r: r || 255, g: g || 255, b: i || 255 }
  }

  // ============================================================
  // WORKER BODY (sama untuk browser dan Node.js)
  // ============================================================
  const WORKER_BODY = `
    self.onmessage = function(e) {
      const { type, imageData, originalWidth, originalHeight, format, deviceCapability,
              edgeConfig, artifactConfig, preservationConfig, originalImageData } = e.data;
      if (type === 'process') {
        try {
          self.postMessage({ type: 'progress', stage: 'correct', message: 'Correcting edges...' });
          const corrected = edgeCorrection(imageData, edgeConfig);

          self.postMessage({ type: 'progress', stage: 'upscale', message: 'Upscaling to original resolution...' });
          const upscaled = upscale(corrected, originalWidth, originalHeight, deviceCapability);

          let finalImage = upscaled;
          if (artifactConfig && artifactConfig.enabled) {
            self.postMessage({ type: 'progress', stage: 'artifact', message: 'Removing artifacts...' });
            finalImage = removeArtifacts(finalImage, artifactConfig);
          }
          if (preservationConfig && preservationConfig.enabled && originalImageData) {
            self.postMessage({ type: 'progress', stage: 'preserve', message: 'Preserving objects...' });
            finalImage = preserveObjects(finalImage, originalImageData, preservationConfig);
          }

          self.postMessage({ type: 'progress', stage: 'encode', message: 'Encoding output...' });

          const canvas = new OffscreenCanvas(finalImage.width, finalImage.height);
          const ctx = canvas.getContext('2d');
          ctx.putImageData(finalImage, 0, 0);

          canvas.convertToBlob({ type: 'image/' + format, quality: 0.92 }).then(blob => {
            self.postMessage({ type: 'complete', blob: blob });
          }).catch(err => {
            self.postMessage({ type: 'error', message: 'Failed to encode output: ' + err.message });
          });
        } catch (err) {
          self.postMessage({ type: 'error', message: 'Worker error: ' + err.message });
        }
      }
    };

    function edgeCorrection(imageData, config) {
      const { data, width, height } = imageData;
      const corrected = new ImageData(new Uint8ClampedArray(data), width, height);
      const { radius, blend } = config;
      for (let y = radius; y < height - radius; y++) {
        for (let x = radius; x < width - radius; x++) {
          const idx = (y * width + x) * 4;
          const alpha = data[idx + 3];
          if (alpha > 10 && alpha < 245) {
            let sum = 0, count = 0;
            for (let dy = -radius; dy <= radius; dy++) {
              for (let dx = -radius; dx <= radius; dx++) {
                const nIdx = ((y + dy) * width + (x + dx)) * 4;
                sum += data[nIdx + 3]; count++;
              }
            }
            const smoothed = Math.round(sum / count);
            corrected.data[idx + 3] = Math.round(alpha * (1 - blend) + smoothed * blend);
          }
        }
      }
      return corrected;
    }

    function upscale(imageData, targetWidth, targetHeight, deviceCapability) {
      const { data, width, height } = imageData;
      if (width === targetWidth && height === targetHeight) return imageData;
      if (deviceCapability === 'low') return imageData;

      const upscaled = new ImageData(new Uint8ClampedArray(targetWidth * targetHeight * 4), targetWidth, targetHeight);
      const xRatio = width / targetWidth;
      const yRatio = height / targetHeight;

      for (let y = 0; y < targetHeight; y++) {
        for (let x = 0; x < targetWidth; x++) {
          const srcX = x * xRatio, srcY = y * yRatio;
          const x0 = Math.floor(srcX), y0 = Math.floor(srcY);
          const x1 = Math.min(x0 + 1, width - 1), y1 = Math.min(y0 + 1, height - 1);
          const dx = srcX - x0, dy = srcY - y0;
          const idx00 = (y0 * width + x0) * 4, idx01 = (y0 * width + x1) * 4;
          const idx10 = (y1 * width + x0) * 4, idx11 = (y1 * width + x1) * 4;
          const destIdx = (y * targetWidth + x) * 4;
          for (let c = 0; c < 4; c++) {
            const v00 = data[idx00 + c], v01 = data[idx01 + c];
            const v10 = data[idx10 + c], v11 = data[idx11 + c];
            const v0 = v00 * (1 - dx) + v01 * dx;
            const v1 = v10 * (1 - dx) + v11 * dx;
            upscaled.data[destIdx + c] = Math.round(v0 * (1 - dy) + v1 * dy);
          }
        }
      }
      return upscaled;
    }

    function removeArtifacts(imageData, config) {
      const { data, width, height } = imageData;
      const { colorTolerance, edgeFeathering, bgColor } = config;
      const result = new ImageData(new Uint8ClampedArray(data), width, height);
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4;
          const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
          if (a < 5 || a > 250) continue;
          const dist = Math.sqrt(
            Math.pow(r - bgColor.r, 2) + Math.pow(g - bgColor.g, 2) + Math.pow(b - bgColor.b, 2)
          );
          if (dist < colorTolerance) {
            const fade = edgeFeathering ? (dist / colorTolerance) : 0;
            result.data[idx + 3] = Math.round(a * fade);
          } else if (dist < colorTolerance * 1.5 && edgeFeathering) {
            const fade = 1 - ((dist - colorTolerance) / (colorTolerance * 0.5));
            result.data[idx + 3] = Math.round(a * (1 - fade * 0.3));
          }
        }
      }
      return result;
    }

    function preserveObjects(resultImage, originalImage, config) {
      const rData = resultImage.data;
      const oData = originalImage.data;
      const width = resultImage.width, height = resultImage.height;
      const result = new ImageData(new Uint8ClampedArray(rData), width, height);
      const { restoreStrength } = config;
      const windowSize = 3, threshold = 0.3;
      for (let y = windowSize; y < height - windowSize; y++) {
        for (let x = windowSize; x < width - windowSize; x++) {
          const idx = (y * width + x) * 4;
          const resultAlpha = rData[idx + 3];
          if (resultAlpha > 200) continue;
          let neighborCount = 0, highAlphaCount = 0;
          for (let dy = -windowSize; dy <= windowSize; dy++) {
            for (let dx = -windowSize; dx <= windowSize; dx++) {
              if (dx === 0 && dy === 0) continue;
              const nIdx = ((y + dy) * width + (x + dx)) * 4;
              neighborCount++;
              if (rData[nIdx + 3] > 200) highAlphaCount++;
            }
          }
          const ratio = highAlphaCount / neighborCount;
          if (ratio > threshold) {
            const restore = Math.round(255 * restoreStrength * ratio);
            result.data[idx + 3] = Math.min(255, Math.max(resultAlpha, restore));
          }
        }
      }
      return result;
    }
  `;

  return class {
    constructor(n = {}) {
      try {
        this.options = { ...t, ...n };
        this.deviceInfo = a();
        this.environment = e();
        this.removeBackground = null;
        "auto" === this.options.deviceCapability && (this.options.deviceCapability = this.deviceInfo.capability);
        this.options.publicPath = function(t) {
          if ("cdn" === t || !t) return null;
          if (t.startsWith("http://") || t.startsWith("https://")) return t;
          if ("browser" === e() && "undefined" != typeof window && window.location)
            try { return new URL(t, window.location.href).href } catch (e) { return t }
          return t
        }(this.options.publicPath)
      } catch (e) {
        console.warn("BgCooker constructor warning:", e.message);
        this.options = { ...t };
        this.deviceInfo = a();
        this.environment = e();
        this.removeBackground = null
      }
    }

    async init() {
      return this.removeBackground || (
        this._reportProgress("init", "Loading AI engine..."),
        this.removeBackground = await async function() {
          if ("undefined" != typeof window && window.imglyRemoveBackground) return window.imglyRemoveBackground;
          try {
            const t = await import("https://esm.sh/@imgly/background-removal@1.4.5");
            return t.removeBackground || t.default
          } catch (t) {
            try {
              const t = await import("https://cdn.skypack.dev/@imgly/background-removal@1.4.5");
              return t.removeBackground || t.default
            } catch (t) {
              try {
                const t = await import("https://unpkg.com/@imgly/background-removal@1.4.5/dist/esm/index.js");
                return t.removeBackground || t.default
              } catch (t) {
                if ("undefined" != typeof window && window.imglyRemoveBackground) return window.imglyRemoveBackground;
                throw new Error("Failed to load @imgly/background-removal. Please load it manually.")
              }
            }
          }
        }()
      ), this
    }

    async process(t) {
      this.removeBackground || await this.init();
      const n = await i(t), a = n.width, c = n.height;

      this._reportProgress("compress", "Compressing image (50% quality)...");
      const d = await async function(t, e) {
        const n = await i(t), a = o(n.width, n.height);
        return a.getContext("2d").drawImage(n, 0, 0), await r(a, "image/webp", e)
      }(t, this.options.quality);

      const g = this.options.aiMaxDimension[this.options.deviceCapability];
      this._reportProgress("prepare", "Preparing for AI (max " + g + "px)...");

      const h = await async function(t, e) {
        const n = await i(t);
        let a = n.width, s = n.height;
        Math.max(a, s) > e && (a > s ? (s = Math.round(s / a * e), a = e) : (a = Math.round(a / s * e), s = e));
        const c = o(a, s);
        return c.getContext("2d").drawImage(n, 0, 0, a, s), await r(c, "image/webp", .8)
      }(d, g);

      this._reportProgress("ai", "Removing background...");
      const u = {
        publicPath: this.options.publicPath || void 0,
        output: { format: "image/png", quality: .9 },
        progress: (t, e, n) => {
          const a = Math.round(e / n * 100);
          this._reportProgress("ai-detail", t + ": " + a + "%")
        }
      };

      const l = await this.removeBackground(h, u);

      this._reportProgress("correct", "Correcting edges...");
      const p = await i(l), m = o(p.width, p.height).getContext("2d");
      m.drawImage(p, 0, 0);

      const f = m.getImageData(0, 0, p.width, p.height),
        y = this.options.edgeCorrection[this.options.deviceCapability];

      // ===================================================================
      // FIX #1: Tambah parameter ke-10 (P) untuk progress callback
      // FIX #2: preservationConfig pakai `l`, originalImageData pakai `m`
      // FIX #3: progress callback pakai `P` (bukan `l`)
      // ===================================================================
      const w = await function(t, n, a, o, r, i, c, l, m, P) {
        return new Promise((d, g) => {
          if ("browser" === e()) {
            const blobUrl = URL.createObjectURL(new Blob([WORKER_BODY], { type: "application/javascript" }));
            const worker = new Worker(blobUrl);
            let done = !1;

            worker.onmessage = ev => {
              if (done) return;
              if ("complete" === ev.data.type) {
                done = !0; worker.terminate(); URL.revokeObjectURL(blobUrl); d(ev.data.blob);
              } else if ("progress" === ev.data.type) {
                "function" == typeof P && P(ev.data.stage, ev.data.message);
              } else if ("error" === ev.data.type) {
                done = !0; worker.terminate(); URL.revokeObjectURL(blobUrl);
                // FIX #4: Fallback ke synchronous processing jika worker error
                s(t, n, a, o).then(d).catch(g);
              }
            };
            worker.onerror = ev => {
              if (done) return;
              done = !0; worker.terminate(); URL.revokeObjectURL(blobUrl);
              s(t, n, a, o).then(d).catch(g);
            };
            try {
              worker.postMessage({
                type: "process", imageData: t, originalWidth: n, originalHeight: a,
                format: o, deviceCapability: r, edgeConfig: i, artifactConfig: c,
                preservationConfig: l, originalImageData: m  // FIX: l & m, bukan m & p
              })
            } catch (err) {
              done = !0; worker.terminate(); URL.revokeObjectURL(blobUrl);
              s(t, n, a, o).then(d).catch(g);
            }
          } else {
            // ==========================================================
            // FIX #5: Node.js worker pakai polyfill untuk self, ImageData,
            //         dan OffscreenCanvas yang tidak tersedia di Node.js
            // ==========================================================
            try {
              const { Worker: WorkerClass } = require("worker_threads");
              const nodePolyfills = `
                const __parentPort = require('worker_threads').parentPort;
                const { ImageData: __NodeImageData, createCanvas: __nodeCreateCanvas } = require('canvas');
                const { Blob: __NodeBlob } = require('buffer');

                // Polyfill 'self' (Web Worker global)
                if (typeof self === 'undefined') {
                  globalThis.self = {
                    _onmessage: null,
                    get onmessage() { return this._onmessage; },
                    set onmessage(fn) { this._onmessage = fn; },
                    postMessage: function(msg) { __parentPort.postMessage(msg); }
                  };
                  __parentPort.on('message', function(data) {
                    if (self._onmessage) self._onmessage({ data: data });
                  });
                }

                // Polyfill ImageData
                if (typeof ImageData === 'undefined') {
                  globalThis.ImageData = __NodeImageData;
                }

                // Polyfill OffscreenCanvas menggunakan node-canvas
                if (typeof OffscreenCanvas === 'undefined') {
                  globalThis.OffscreenCanvas = class OffscreenCanvas {
                    constructor(w, h) {
                      this._canvas = __nodeCreateCanvas(w, h);
                      this.width = w;
                      this.height = h;
                    }
                    getContext(type, opts) { return this._canvas.getContext(type, opts); }
                    convertToBlob(options) {
                      options = options || {};
                      const t = options.type || 'image/png';
                      const q = options.quality != null ? options.quality : 0.92;
                      const buf = this._canvas.toBuffer(t, { quality: q });
                      return Promise.resolve(new __NodeBlob([buf], { type: t }));
                    }
                  };
                }
              `;
              const worker = new WorkerClass(nodePolyfills + "\n" + WORKER_BODY, { eval: !0 });
              let done = !1;

              worker.on("message", msg => {
                if (done) return;
                if ("complete" === msg.type) {
                  done = !0; worker.terminate();
                  if (msg.blob) d(msg.blob);
                  else s(msg.imageData, msg.width, msg.height, o).then(d).catch(g);
                } else if ("progress" === msg.type) {
                  "function" == typeof P && P(msg.stage, msg.message);
                } else if ("error" === msg.type) {
                  done = !0; worker.terminate();
                  // FIX: fallback ke synchronous processing
                  s(t, n, a, o).then(d).catch(g);
                }
              });

              worker.on("error", err => {
                if (done) return;
                done = !0; worker.terminate();
                // FIX: fallback ke synchronous processing
                s(t, n, a, o).then(d).catch(g);
              });

              try {
                worker.postMessage({
                  type: "process", imageData: t, originalWidth: n, originalHeight: a,
                  format: o, deviceCapability: r, edgeConfig: i, artifactConfig: c,
                  preservationConfig: l, originalImageData: m
                })
              } catch (err) {
                done = !0; worker.terminate();
                s(t, n, a, o).then(d).catch(g);
              }
            } catch (err) {
              // Jika worker_threads / canvas tidak tersedia → fallback
              s(t, n, a, o).then(d).catch(g);
            }
          }
        })
      }(
        f, a, c, this.options.format, this.options.deviceCapability, y,
        {
          enabled: this.options.artifactRemoval.enabled,
          colorTolerance: this.options.artifactRemoval.colorTolerance,
          edgeFeathering: this.options.artifactRemoval.edgeFeathering,
          bgColor: detectDominantBgColor(f)
        },
        {
          enabled: this.options.objectPreservation.enabled,
          restoreStrength: this.options.objectPreservation.restoreStrength
        },
        f,
        (t, e) => this._reportProgress(t, e)
      );

      return this._reportProgress("complete", "Done!"), w
    }

    _reportProgress(t, e) {
      "function" == typeof this.options.onProgress && this.options.onProgress(t, e)
    }

    getDeviceInfo() { return this.deviceInfo }
    destroy() { this.removeBackground = null }
    static isSupported() { return "browser" !== e() || "undefined" != typeof Worker && "undefined" != typeof createImageBitmap }
    static getDeviceInfo() { return a() }
    static get version() { return "1.0.4" }
    static get environment() { return e() }
  }
});
