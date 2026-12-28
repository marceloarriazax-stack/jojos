// Arnés de pruebas: carga index.html en Node con un navegador de mentira (sin pantalla)
// y deja usar el juego desde las pruebas. Uso: node arnes.js index.html pruebas.js
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const [, , HTML, PRUEBAS] = process.argv;
const html = fs.readFileSync(HTML, 'utf8');
const errores = [];

// objeto que acepta cualquier cosa (audio, conexiones, etc.)
const U = new Proxy(function () { }, {
  get: (t, p) => p === Symbol.toPrimitive ? () => 0 : p === 'then' ? undefined : p === 'length' ? 0 : U,
  apply: () => U, construct: () => U, set: () => true, has: () => true,
});

function ctx2d(cv) {
  const st = { fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, font: '10px sans-serif', lineWidth: 1, globalCompositeOperation: 'source-over', imageSmoothingEnabled: false, textAlign: 'left', textBaseline: 'alphabetic', filter: 'none', shadowBlur: 0, shadowColor: '#000' };
  const imgData = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) });
  const f = {
    getImageData: (x, y, w, h) => imgData(w, h), createImageData: (w, h) => imgData(w.width || w, w.height || h),
    measureText: s => ({ width: String(s).length * 6, actualBoundingBoxAscent: 7, actualBoundingBoxDescent: 2 }),
    createLinearGradient: () => ({ addColorStop() { } }), createRadialGradient: () => ({ addColorStop() { } }),
    createPattern: () => ({}), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), isPointInPath: () => false,
    canvas: cv,
    drawImage: (img) => { if (img == null) throw new TypeError('drawImage sin imagen'); },
  };
  return new Proxy(st, {
    get: (t, p) => p in f ? f[p] : p in t ? t[p] : (typeof p === 'string' ? () => { } : undefined),
    set: (t, p, v) => { t[p] = v; return true; },
  });
}

class ClassList { constructor() { this.s = new Set(); } add(...c) { c.forEach(x => this.s.add(x)); } remove(...c) { c.forEach(x => this.s.delete(x)); } toggle(c, f) { const on = f === undefined ? !this.s.has(c) : !!f; on ? this.s.add(c) : this.s.delete(c); return on; } contains(c) { return this.s.has(c); } }
class El {
  constructor(tag, id) {
    this.tagName = (tag || 'div').toUpperCase(); this.id = id || ''; this.style = new Proxy({}, { get: (t, p) => p === 'setProperty' ? (k, v) => { t[k] = v; } : t[p] ?? '', set: (t, p, v) => { t[p] = v; return true; } });
    this.classList = new ClassList(); this.dataset = {}; this.children = []; this.childNodes = this.children; this._h = {}; this.textContent = ''; this.value = ''; this.checked = false;
    this.width = 300; this.height = 150; this.offsetWidth = 900; this.offsetHeight = 500; this.clientWidth = 900; this.clientHeight = 500; this.scrollTop = 0; this.disabled = false;
    this.parentNode = null; this.files = [];
  }
  set innerHTML(v) { this._html = String(v); } get innerHTML() { return this._html || ''; }
  addEventListener(t, f) { (this._h[t] = this._h[t] || []).push(f); } removeEventListener() { }
  appendChild(c) { if (c && typeof c === 'object') { if (c.parentNode && c.parentNode !== this && c.parentNode.removeChild) c.parentNode.removeChild(c); this.children.push(c); c.parentNode = this; } return c; } removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); if (c) c.parentNode = null; return c; } remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  get firstChild() { return this.children[0] || null; } get lastChild() { return this.children[this.children.length - 1] || null; } get firstElementChild() { return this.firstChild; } get lastElementChild() { return this.lastChild; } get childElementCount() { return this.children.length; }
  insertBefore(c) { return this.appendChild(c); } append(...c) { c.forEach(x => typeof x === 'object' && this.appendChild(x)); } prepend(...c) { this.append(...c); } replaceChildren() { this.children.length = 0; }
  setAttribute(k, v) { this[k] = v; } getAttribute(k) { return this[k] ?? null; } removeAttribute(k) { delete this[k]; } hasAttribute(k) { return k in this; }
  querySelector() { return new El('div'); } querySelectorAll() { return []; } closest() { return null; } contains() { return false; } matches() { return false; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 900, bottom: 500, width: 900, height: 500, x: 0, y: 0 }; }
  focus() { } blur() { } click() { (this._h.click || []).forEach(f => f({ preventDefault() { }, stopPropagation() { }, target: this })); if (this.onclick) this.onclick({ preventDefault() { }, stopPropagation() { }, target: this }); }
  scrollIntoView() { } scrollTo() { } requestFullscreen() { return Promise.resolve(); } setPointerCapture() { } releasePointerCapture() { }
  getContext() { return this._c || (this._c = ctx2d(this)); } toDataURL() { return 'data:image/png;base64,AAAA'; } toBlob(cb) { cb && cb(null); }
  cloneNode() { return new El(this.tagName); }
}
const ids = {};
const document = {
  getElementById: id => ids[id] || (ids[id] = new El('div', id)), createElement: t => new El(t), createElementNS: (n, t) => new El(t), createTextNode: t => ({ textContent: t }),
  body: new El('body'), documentElement: new El('html'), head: new El('head'), hidden: false, visibilityState: 'visible', fullscreenElement: null,
  addEventListener() { }, removeEventListener() { }, querySelector: () => new El('div'), querySelectorAll: () => [], exitFullscreen: () => Promise.resolve(),
};
let rafCb = null;
class Img { constructor() { this.width = 16; this.height = 16; this.complete = false; this.naturalWidth = 16; this.naturalHeight = 16; } set src(v) { this._s = v; this.complete = true; setTimeout(() => this.onload && this.onload(), 0); } get src() { return this._s; } addEventListener(t, f) { if (t === 'load') this.onload = f; } decode() { return Promise.resolve(); } }
const store = new Map();
const localStorage = { getItem: k => store.has(k) ? store.get(k) : null, setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k), clear: () => store.clear(), key: i => [...store.keys()][i] ?? null, get length() { return store.size; } };
const win = {
  document, localStorage, sessionStorage: localStorage, Image: Img, HTMLCanvasElement: El, AudioContext: U, webkitAudioContext: U, OffscreenCanvas: undefined,
  navigator: { userAgent: 'node', maxTouchPoints: 0, vibrate() { }, onLine: true, clipboard: { writeText: () => Promise.resolve() }, serviceWorker: undefined, getGamepads: () => [] },
  location: { hostname: 'localhost', search: '', hash: '', href: 'http://localhost/', protocol: 'http:', reload() { } },
  innerWidth: 900, innerHeight: 500, devicePixelRatio: 1, screen: { orientation: { lock: () => Promise.reject(), addEventListener() { } } },
  matchMedia: () => ({ matches: false, addEventListener() { }, addListener() { } }), addEventListener() { }, removeEventListener() { },
  requestAnimationFrame: f => { rafCb = f; return 1; }, cancelAnimationFrame() { }, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() { },
  performance: { now: () => Date.now() }, console: { log() { }, info() { }, warn() { }, error: (...a) => errores.push('console.error: ' + a.join(' ')) },
  alert() { }, confirm: () => true, prompt: () => null, open() { }, fetch: () => Promise.reject(new Error('sin red')), Blob: class { }, URL: { createObjectURL: () => 'blob:x', revokeObjectURL() { } },
  FileReader: class { readAsText() { } }, Peer: undefined, TextEncoder, TextDecoder, structuredClone: global.structuredClone, Math, JSON, Date, Promise, Map, Set, WeakMap, Uint8Array, Uint8ClampedArray, Float32Array, Int16Array, Uint16Array, Uint32Array, Int32Array, ArrayBuffer, Symbol, Object, Array, Number, String, Boolean, Error, TypeError, RegExp, isNaN, parseInt, parseFloat, Intl,
};
win.window = win; win.self = win; win.globalThis = win; win.top = win;
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ctx = vm.createContext(win);
// el juego entero vive dentro de un bloque { ... }: se agrega una puerta para mirar adentro
const main = scripts[scripts.length - 1].replace(/\}\s*$/, '\nglobalThis.__ev = c => eval(c);\n}');
let T0 = 0;
function frames(n, dt = 16.7) { for (let i = 0; i < n; i++) { const f = rafCb; rafCb = null; if (!f) break; T0 += dt; try { f(T0); } catch (e) { errores.push('frame: ' + (e && e.stack || e)); break; } } }
process.on('uncaughtException', e => { errores.push('excepción: ' + (e && e.stack || e)); });
const resultados = [];
const api = {
  ev: c => ctx.__ev(c), frames, errores, store, ids,
  ok(nombre, cond, detalle) { resultados.push({ nombre, ok: !!cond, detalle: detalle || '' }); },
  limpiar() { errores.length = 0; },
};
async function main_() {
  try { for (const sc of scripts.slice(0, -1)) vm.runInContext(sc, ctx); vm.runInContext(main, ctx, { filename: 'index.html' }); }
  catch (e) { errores.push('al cargar: ' + (e && e.stack || e)); }
  await new Promise(r => setTimeout(r, 20));
  const pruebas = require(path.resolve(PRUEBAS));
  try { await pruebas(api); } catch (e) { resultados.push({ nombre: 'prueba interrumpida', ok: false, detalle: String(e && e.stack || e) }); }
  process.stdout.write(JSON.stringify({ resultados, errores }) + '\n');
}
main_();
