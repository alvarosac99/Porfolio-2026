/* Lo común a todas las páginas: medidas, objeto que se arrastra y bucle de dibujo. */
export const $ = i => document.getElementById(i), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement;
export const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const rebote = x => 1 + 2.9 * (x - 1) ** 3 + 1.9 * (x - 1) ** 2;                      // entra y se pasa un poco
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), css = c => `rgb(${c.map(v => Math.round(v * 255)).join()})`;
export const CLARO = hex("#dfdde2"), AZUL = hex("#0061ff"), NAR = hex("#ff7a42"), PLATA = hex("#c3c0c9"), NOCHE = hex("#1a1520"), BL = hex("#ffffff"), NG = hex("#17121d");
export const tinta = bg => bg === AZUL || bg === NOCHE ? BL : NG;
export const calma = matchMedia("(prefers-reduced-motion:reduce)").matches;
export let W = innerWidth, H = innerHeight, movil = W <= 760;
export function medidas() { W = raiz.clientWidth; H = innerHeight; movil = W <= 760; raiz.classList.toggle("movil", movil); raiz.classList.toggle("calma", calma); }

export const cv = $("gl"), mano = $("mano"), fondo = $("tinta"), nav = $("nav");
export let esc; let pagina;

/* ---------- Mano: arrastrar, lanzar y girar ---------- */
export const obj = { ox: 0, oy: 0, vx: 0, vy: 0, gx: 0, gy: 0, wx: 0, wy: 0 }; let ag = null, mx = 0, my = 0; export let sx = 0, sy = 0;
mano.addEventListener("pointerdown", e => { ag = { x: e.clientX, y: e.clientY, ox: obj.ox, oy: obj.oy, px: e.clientX, py: e.clientY }; mano.setPointerCapture(e.pointerId); despertar(); });
mano.addEventListener("pointermove", e => {
  if (!ag) return; const dx = e.clientX - ag.px, dy = e.clientY - ag.py; ag.px = e.clientX; ag.py = e.clientY;
  if (mundo.libre) { obj.vx = dx; obj.vy = dy; obj.ox = ag.ox + e.clientX - ag.x; obj.oy = Math.min(ag.oy + e.clientY - ag.y, scrollY < H * .3 ? mundo.suelo : 1e4); }
  obj.wx = dx * .011; obj.wy = -dy * .011;
});
const suelta = () => ag = null; mano.addEventListener("pointerup", suelta); mano.addEventListener("pointercancel", suelta);
addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX / W - .5; my = e.clientY / H - .5; } }, { passive: true });
export const mundo = { suelo: 1e4, libre: false }, mat = [1, 0, 0], matO = [1, 0, 0];

function fisica() {
  for (let j = 0; j < 3; j++) mat[j] += (matO[j] - mat[j]) * .1;
  sx += (mx - sx) * .08; sy += (my - sy) * .08;
  for (const k in obj) if (!Number.isFinite(obj[k])) obj[k] = 0; if (!Number.isFinite(sx + sy)) sx = sy = mx = my = 0;
  if (!ag || !mundo.libre) { obj.vx = (obj.vx - obj.ox * .022) * .9; obj.vy = (obj.vy - obj.oy * .022) * .9; obj.ox += obj.vx; obj.oy += obj.vy; if (scrollY < H * .3 && obj.oy > mundo.suelo) { obj.oy = mundo.suelo; if (obj.vy > 0) obj.vy *= -.42; } }
  obj.gx += obj.wx; obj.gy += obj.wy; obj.wx *= .95; obj.wy *= .93;
  if (!ag) { obj.wx -= Math.sin(obj.gx) * .0035; obj.wy -= obj.gy * .009; }
}

export const pon = (el, k, v) => { if (el["_" + k] !== v) el.style[k] = el["_" + k] = v; };
export function situar(x, Y, lado, s) {
  const L = Math.round(lado); if (cv._L !== L) { cv._L = L; cv.style.width = cv.style.height = L + "px"; }
  cv.style.transform = `translate3d(${(x - L / 2).toFixed(1)}px,${(Y - L / 2).toFixed(1)}px,0)`;
  mano.style.transform = `translate3d(${(x - s).toFixed(1)}px,${(Y - s).toFixed(1)}px,0) scale(${(s / 50).toFixed(3)})`; pon(mano, "visibility", calma ? "hidden" : "visible");
}

/* ---------- Bucle: solo trabaja si hay algo que mover, y adapta la nitidez al aparato ---------- */
let rid = 0, ult = 0, med = 0, muestras = 0, espera = 1, acum = 0;
function bucle(ms) {
  rid = 0; const d = ult ? Math.min(100, ms - ult) : 16; ult = ms;
  acum += d; let n = 0; while (acum >= 16 && n++ < 4) { fisica(); acum -= 16.67; } if (n > 4) acum = 0;
  const vivo = pagina.cuadro(ms / 1000); esc && esc.siguiente();
  if (vivo && cv._visibility === "visible" && !window.__prueba) { med += d; if (++muestras === 30) { med /= 30; if (espera > 0) espera--; else if (med > 24 && esc.calidad(.82)) espera = 1; med = muestras = 0; } } else med = muestras = 0;
  if (vivo || esc && esc.siguiente()) despertar(); else ult = 0;
}
export function despertar() { if (pagina && !rid && !document.hidden) { if (calma) { for (let j = 0; j < 3; j++) mat[j] = matO[j]; pagina.cuadro(2, true); return; } rid = requestAnimationFrame(bucle); } }
addEventListener("scroll", despertar, { passive: true }); document.addEventListener("visibilitychange", () => { ult = 0; despertar(); });
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (pagina && (raiz.clientWidth !== W || Math.abs(innerHeight - H) > 130)) { pagina.colocar(); despertar(); } }, 140); });


/* Cada página trae su propio colocar() y su cuadro(t); la escena solo se carga si hace falta */
export async function arrancar(p, { logo = false, solo } = {}) {
  const muestra = raiz.lang === "vi" ? "ÁẾ" : "Á";          // el vietnamita trae sus letras en otro archivo
  await Promise.race([Promise.all([document.fonts.load("900 40px Elastica", muestra), document.fonts.load("450 17px Texto", muestra)]), new Promise(r => setTimeout(r, 3000))]);
  pagina = p; p.colocar();
  if (logo || solo != null) {
    const [{ crearEscena }, L] = await Promise.all([import("./escena.js"), logo ? import("./logo.json") : null]);
    esc = crearEscena(cv, L && L.default, solo);
  }
  p.lista && p.lista();
  if (calma && esc) { const it = setInterval(() => { esc.siguiente(); if (p.cuadro(2, true) && cv._visibility === "visible") clearInterval(it); }, 120); }
  despertar();
}
