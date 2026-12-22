/* Tipografía elástica: cada línea llena su ancho usando el eje de anchura de la fuente variable,
   y las líneas del nombre abren hueco cuando la semilla pasa por ellas. */
const EJES = [50, 75, 100, 125, 150], cache = new Map(), clamp = (x, a, b) => Math.min(b, Math.max(a, x));
let caja;
/* Mide de golpe todos los textos que harán falta, para no volver a medir al animar */
export function medir(textos) {
  const nuevos = [...new Set(textos)].filter(t => t && !cache.has(t)); if (!nuevos.length) return;
  caja ||= document.body.appendChild(Object.assign(document.createElement("div"), { ariaHidden: "true", style: "position:absolute;left:0;top:0;visibility:hidden;width:0;height:0;overflow:hidden" }));
  const el = nuevos.map(t => EJES.map(w => { const s = document.createElement("span"); s.textContent = t; s.style.cssText = `position:absolute;white-space:pre;font:900 100px Elastica;font-variation-settings:"wdth" ${w},"wght" 900`; return s; }));
  caja.append(...el.flat()); nuevos.forEach((t, i) => cache.set(t, el[i].map(s => s.getBoundingClientRect().width / 100))); caja.textContent = "";
}
export function ancho(t, w) { const m = cache.get(t); if (!m) return 0; const i = clamp(Math.floor((w - 50) / 25), 0, 3), f = (w - EJES[i]) / 25; return m[i] + (m[i + 1] - m[i]) * f; }
/* Anchura del eje (y estirado residual) para que el texto mida "em" */
export function resolver(t, em) {
  const m = cache.get(t); if (!m) return [100, 1];
  if (em <= m[0]) return [50, em / m[0]]; if (em >= m[4]) return [150, em / m[4]];
  let i = 0; while (em > m[i + 1]) i++; return [EJES[i] + 25 * (em - m[i]) / (m[i + 1] - m[i]), 1];
}
export function poner(el, w, sx = 1, x = 0) {
  w = Math.round(w * 2) / 2; if (el._w !== w) { el.style.fontVariationSettings = `"wdth" ${w},"wght" 900`; el._w = w; }
  const k = `translateX(${x.toFixed(1)}px) scaleX(${sx.toFixed(3)})`; if (el._t !== k) el.style.transform = el._t = k;
}

/* Bloque cuyas líneas esquivan un óvalo */
export class Esquiva {
  constructor(el) {
    this.el = el; this.lineas = [...el.querySelectorAll("[data-l]")].map(e => {
      const t = e.dataset.l; e.textContent = ""; const a = document.createElement("span"), b = document.createElement("span"); e.append(a, b); return { e, t, a, b, k: -1 };
    });
    this.textos = this.lineas.flatMap(({ t }) => [t, ...Array.from(t, (_, i) => [t.slice(0, i), t.slice(i)]).flat()]);
  }
  /* maxAlto: altura total disponible; w: anchura con la que se diseña cada línea */
  ajustar(W, maxAlto, w, alto) {
    this.W = W; const f = this.lineas.map(l => W / ancho(l.t, w)), tot = f.reduce((s, x) => s + x * alto, 0), tope = Math.max(...f);
    let lo = 0, hi = tope; if (tot > maxAlto) { for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; f.reduce((s, x) => s + Math.min(x, m) * alto, 0) > maxAlto ? hi = m : lo = m; } } else lo = tope;
    let y = 0; this.lineas.forEach((l, i) => { l.fs = Math.min(f[i], lo); l.y = y; l.h = l.fs * alto; y += l.h; l.e.style.cssText = `height:${l.h}px;font-size:${l.fs}px;line-height:${l.h}px`; l.k = -1; });
    this.alto = y;
  }
  /* Tamaño máximo de la gota para pasar por la altura cy sin tapar ninguna letra */
  cabe(cy, s) {
    let r = s; for (const l of this.lineas) { const libre = (this.W - ancho(l.t, 50) * l.fs * .94) / 2 / .93, dy = Math.abs(cy - l.y - l.h * .52) - l.fs * .36, k = clamp((s * 1.55 - dy) / (s * .5), 0, 1), p = k * k * (3 - 2 * k); r = Math.min(r, s + (Math.min(s, libre) - s) * p); } return r;
  }
  /* cx, cy en coordenadas del bloque; a, b semiejes */
  mover(cx, cy, a, b) {
    const sol = { i: 0, d: 0 }; for (const l of this.lineas) {
      const cap = l.fs * .36, my = l.y + l.h * .52, dy = Math.max(0, Math.abs(cy - my) - cap), n = l.t.length, W = this.W;
      let m = dy < b ? Math.sqrt(1 - (dy / b) ** 2) : 0; if (cx + a * m < 0 || cx - a * m > W) m = 0;
      if (m < .02) { l.iz = l.de = null; if (l.k !== n) { l.k = n; l.a.textContent = l.t; l.b.textContent = ""; } const [w, s] = resolver(l.t, W / l.fs); poner(l.a, w, s); continue; }
      const min = ancho(l.t, 50) * l.fs * .94, hueco = Math.min(a * m, Math.max(0, W - min) / 2), mez = Math.min(1, m * 2.2);
      const c = clamp(cx, 0, W), corte = [0, n]; for (let q = 2; q <= n - 2; q++) corte.push(q);          // nunca deja una letra suelta
      const coste = q => { const A = q ? ancho(l.t.slice(0, q), 50) * l.fs * .8 : 0, B = q < n ? ancho(l.t.slice(q), 50) * l.fs * .8 : 0; return 3 * Math.max(0, A - (c - a * m)) + 3 * Math.max(0, B - (W - c - a * m)) + Math.abs(ancho(l.t.slice(0, q), 100) / ancho(l.t, 100) - c / W) * W * .25; };
      let k = corte.reduce((x, q) => coste(q) < coste(x) ? q : x, n); if (l.k >= 0 && corte.includes(l.k) && coste(l.k) < coste(k) + l.fs * .22) k = l.k;
      const A = l.t.slice(0, k), B = l.t.slice(k), mA = k ? ancho(A, 50) * l.fs * .76 : 0, mB = k < n ? ancho(B, 50) * l.fs * .76 : 0;
      let iz = clamp(c - hueco, mA, W - mB), de = clamp(c + hueco, iz, W - mB); if (de - iz < 1) de = iz;
      if (k > 0 && k < n) { const nat = W * ancho(A, 100) / (ancho(A, 100) + ancho(B, 100)); iz = nat + (iz - nat) * mez; de = nat + (de - nat) * mez; } else if (k === n) { iz = W + (Math.max(iz, mA) - W) * mez; } else de *= mez;
      if (k > 0) sol.i = Math.max(sol.i, iz - (c - a * m)); if (k < n) sol.d = Math.max(sol.d, c + a * m - de);
      if (l.k !== k) { if (l.k < 0 || l.k === 0 || l.k === n || k === 0 || k === n) l.iz = l.de = null; l.k = k; l.a.textContent = A; l.b.textContent = B; }
      l.iz = l.iz == null ? iz : l.iz + (iz - l.iz) * .6; l.de = l.de == null ? de : l.de + (de - l.de) * .6;                 // se mueven con inercia
      if (k > 0) { const [w, s] = resolver(A, l.iz / l.fs); poner(l.a, w, Math.min(s, 1.35)); }
      if (k < n) { const [w, s] = resolver(B, (W - l.de) / l.fs); poner(l.b, w, Math.min(s, 1.35), l.de); }
    }
    return sol;
  }
  /* Versión en código del texto: es lo que se ve dentro del cristal */
  codigo() {
    const N = 1024, c = document.createElement("canvas"), m = document.createElement("canvas"); c.width = c.height = N; const col = 40, fil = 27; m.width = col; m.height = fil;
    const g = m.getContext("2d", { willReadFrequently: true }); g.fillStyle = "#fff"; g.textBaseline = "middle"; const L = this.lineas.length, h = fil * .92 / L;
    this.lineas.forEach((l, i) => { g.setTransform(1, 0, 0, 1, 0, 0); g.font = "900 100px Elastica"; const w = g.measureText(l.t).width; g.setTransform(col * .98 / w, 0, 0, h / 78, col * .01, fil * .04 + h * (i + .5)); g.fillText(l.t, 0, 4); });
    const d = g.getImageData(0, 0, col, fil).data, x = c.getContext("2d"), G = "01{}<>/=;+[]*#"; x.fillStyle = "#000"; x.fillRect(0, 0, N, N); x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 ${N / fil * 1.05}px ui-monospace,Menlo,Consolas,monospace`;
    for (let j = 0; j < fil; j++) for (let i = 0; i < col; i++) if (d[(j * col + i) * 4 + 3] > 105) x.fillText(G[(i * 7 + j * 13 + (i * j) % 5) % G.length], (i + .5) * N / col, (j + .5) * N / fil);
    return c;
  }
}

/* Titular con marea: cada letra se ensancha cerca del dedo o de la ola y las demás le hacen sitio */
export class Marea {
  constructor(el) { this.el = el; this.lineas = [...el.querySelectorAll("[data-m]")].map(e => { const t = e.dataset.m, L = [...t]; e.textContent = ""; const s = L.map(c => { const x = document.createElement("span"); x.textContent = c === " " ? "\u00a0" : c; e.append(x); return x; }); return { e, t, L: L.map(c => c === " " ? "\u00a0" : c), s }; }); this.textos = this.lineas.flatMap(l => [l.t, ...l.L]); this.amp = 0; }
  ajustar(W, maxAlto, w) { this.W = W; const f = this.lineas.map(l => W / l.L.reduce((s, c) => s + ancho(c, w), 0)); let k = Math.min(1, maxAlto / f.reduce((s, x) => s + x * .84, 0)); this.lineas.forEach((l, i) => { l.fs = f[i] * k; l.e.style.cssText = `font-size:${l.fs}px;height:${l.fs * .84}px;line-height:${l.fs * .84}px`; }); this.mover(0, 0, 0); }
  /* c: posición de la ola de 0 a 1; amp: fuerza */
  mover(c, amp, fila) {
    this.lineas.forEach((l, j) => {
      const n = l.L.length, g = l.L.map((_, i) => { const d = ((i + .5) / n - c - (j - fila) * .06) * 2.6; return Math.exp(-d * d) * 78 * amp; }), em = this.W / l.fs, suma = b => l.L.reduce((s, x, i) => s + ancho(x, clamp(b + g[i], 50, 150)), 0);
      let a = 0, b = 150; for (let q = 0; q < 11; q++) { const m = (a + b) / 2; suma(m) > em ? b = m : a = m; } const k = em / suma(a);
      l.s.forEach((x, i) => { const w = Math.round(clamp(a + g[i], 50, 150)); if (x._w !== w) { x.style.fontVariationSettings = `"wdth" ${w},"wght" 900`; x._w = w; } }); const tr = `scaleX(${k.toFixed(3)})`; if (l._k !== tr) l.e.style.transform = l._k = tr;
    });
  }
}
