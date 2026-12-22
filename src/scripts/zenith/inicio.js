/* Portada: la semilla, los proyectos en órbita y las tecnologías. */
import { EXT } from "./formas.js";
import { medir, ancho, poner, Esquiva } from "./letras.js";
import { $, $$, raiz, mix, cl, ss, rebote, css, CLARO, AZUL, NAR, PLATA, NOCHE, tinta, calma, W, H, movil, medidas, cv, mano, fondo, nav, esc, mundo, mat, matO, obj, sx, sy, pon, situar, despertar, arrancar } from "./nucleo.js";

/* ---------- Tecnologías: la elegida se ensancha y las demás le hacen sitio ---------- */
const TEC = {
  Python: "El lenguaje con el que más scripts he escrito. Me sirve para probar cosas rápido y para levantar proyectos complejos.",
  SQL: "Preparar consultas es como resolver un puzle. De hecho hay videojuegos enteros sobre eso, y son muy divertidos.",
  Docker: "Me encanta. Aísla las dependencias de proyectos grandes, y la cantidad de imágenes de la comunidad lo hace imprescindible si te gusta trastear.",
  Java: "Al principio lo odié. Con el tiempo le vi la gracia: sigue siendo la base de mucho software útil.",
  TypeScript: "Hoy por hoy es el que más uso. Con React tiene mucho más sentido para mí.",
  React: "Es el foco de muchos de mis proyectos. Me resulta sencillo montar páginas bonitas y con sentido.",
  Django: "Con Django empecé a programar en serio. Fue la base de GameS y le tengo cariño.",
  Linux: "Al principio asustaba. Probé Mint, me enamoré, y luego roté por distros ligeras y especializadas.",
  PHP: "Lo aprendí a las malas, arreglando y ampliando proyectos antiguos que ya funcionaban en alguna empresa.",
  Nginx: "La pieza que pongo delante de mis servidores. Deja el resto del stack respirando tranquilo.",
  Cloudflare: "Me parece genial, sobre todo su plan gratuito. Permite dar los primeros pasos sin gastar apenas nada."
};
let filas = [], elegida = "Python", tecViva = false;
function montarTec() {
  const g = movil ? [["Python", "SQL"], ["Docker", "Java"], ["TypeScript"], ["React", "Django"], ["Linux", "PHP"], ["Nginx", "Cloudflare"]] : [["Python", "SQL", "Docker"], ["TypeScript", "React", "Java"], ["Django", "Linux", "PHP"], ["Nginx", "Cloudflare"]];
  $("tec").innerHTML = g.map(f => `<li>${f.map(k => `<button type="button" id="t-${k}" aria-pressed="${k === elegida}">${k}</button>`).join("")}</li>`).join("");
  $("op").textContent = TEC[elegida]; const w = $("tec").clientWidth;
  filas = g.map((f, i) => { const li = $("tec").children[i], T = f.map(k => k.toUpperCase()), hue = (f.length - 1) * .16, fs = w / (T.reduce((s, t) => s + ancho(t, f.length > 1 ? 88 : 78), 0) + hue); li.style.fontSize = fs + "px"; return { f, T, em: w / fs - hue, b: [...li.children], w: null }; });
  objetivosTec(true);
}
function objetivosTec(ya) {
  for (const r of filas) {
    const j = r.f.indexOf(elegida), suma = (T, w) => T.reduce((s, t) => s + ancho(t, w), 0), busca = (T, em) => { let a = 50, b = 150; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; suma(T, m) > em ? b = m : a = m; } return a; };
    if (j < 0 || r.T.length < 2) { const w = busca(r.T, r.em); r.o = r.T.map(() => w); }
    else { const otros = r.T.filter((_, i) => i !== j), wj = Math.min(150, busca([r.T[j]], r.em - suma(otros, 50))), wo = busca(otros, r.em - ancho(r.T[j], wj)); r.o = r.T.map((_, i) => i === j ? wj : wo); }
    if (ya || calma || !r.w) { r.w = [...r.o]; r.b.forEach((b, i) => poner(b, r.w[i])); }
  }
  tecViva = !ya && !calma;
}
$("tec").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; elegida = b.id.slice(2); for (const x of $$("#tec button")) x.setAttribute("aria-pressed", x === b); $("op").textContent = TEC[elegida]; objetivosTec(); despertar(); });

/* ---------- Nota adhesiva ---------- */
{ const n = $("nota"); let x = 0, y = 0, g = null;
  n.addEventListener("pointerdown", e => { g = [e.clientX - x, e.clientY - y]; n.setPointerCapture(e.pointerId); n.style.setProperty("--r", "1deg"); });
  n.addEventListener("pointermove", e => { if (!g) return; x = e.clientX - g[0]; y = e.clientY - g[1]; n.style.setProperty("--x", x + "px"); n.style.setProperty("--y", y + "px"); });
  const f = () => { g = null; n.style.setProperty("--r", "-5deg"); }; n.addEventListener("pointerup", f); n.addEventListener("pointercancel", f); }

/* ---------- Medidas ---------- */
const nombre = new Esquiva($("nombre")), cierre = new Esquiva($("cierre")), fits = $$(".fit"), paneles = $$(".panel").map(el => ({ el, l: [...el.children].filter(c => !c.classList.contains("vh")), f: [...el.querySelectorAll(".fit")], act: false, t0: 0 }));
const N = paneles.length, hitos = $("hitos"), orb = $("orb");
hitos.innerHTML = paneles.map(() => "<circle r='5'/>").join("");
let K = [], T0, T1, O, tamTexto = "";
function colocar() {
  medidas(); $("marca").textContent = movil ? "Zenith" : "Zenithseed";
  medir([...nombre.textos, ...cierre.textos, ...fits.map(f => f.textContent), ...Object.keys(TEC).map(k => k.toUpperCase())]);
  const an = $("nombre").parentNode, pad = parseFloat(getComputedStyle(an).paddingLeft), col = W - pad * 2;
  nombre.ajustar(col, movil ? H * .44 : H * .72, movil ? 80 : 62, .86); nombre.x = pad;
  cierre.ajustar(col, movil ? H * .4 : H * .7, movil ? 78 : 70, .86); cierre.x = pad;
  for (const f of fits) { const c = f.closest(".panel") ? f.closest(".panel").clientWidth : col; let fs = c / ancho(f.textContent, +f.dataset.w); f.style.fontSize = fs + "px"; poner(f, +f.dataset.w); }
  montarTec();
  const top = e => e.getBoundingClientRect().top + scrollY, tr = $("proyectos");
  T0 = top(tr); T1 = T0 + tr.offsetHeight - H; nombre.y = top($("nombre")); cierre.y = top($("cierre"));
  const ox = movil ? W * .5 : W * .3, oy = movil ? H * .275 : H * .53, os = movil ? Math.min(W * .3, H * .165) : Math.min(W * .165, H * .33);
  O = { x: ox, y: oy, s: os, r: W * .41, anillo: os * 1.5 };
  orb.setAttribute("cx", ox); orb.setAttribute("cy", oy); orb.setAttribute("r", O.anillo);
  for (const p of paneles) { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; }
  const paso = (T1 - T0) / (N - 1), qs = top($("quien")), co = top($("contacto")), fin = raiz.scrollHeight - H;
  const l2 = nombre.lineas[1], hs = movil ? Math.min(W * .33, H * .155) : Math.min(l2.h * 1.02, W * .15);
  const pieY = top(document.querySelector(".pie")), base = nombre.y + nombre.alto; const hm = Math.min(hs, (pieY - base) / 1.75);
  mundo.suelo = Math.max(6, pieY - (movil ? (base + pieY) / 2 : nombre.y + l2.y + l2.h * .52) - (movil ? hm : hs) * .92); const sLogo = movil ? W * .44 / 1.31 : os * .98, cs = movil ? hs * 1.05 : Math.min(cierre.lineas[1].h * .98, W * .15);
  K = [{ y: 0, k: 0, bg: CLARO, x: movil ? W * .5 : pad + col * .6, Y: movil ? (base + pieY) / 2 : nombre.y + l2.y + l2.h * .52, s: movil ? hm : hs },
    ...[[1, AZUL, sLogo], [2, NAR, os], [3, PLATA, os], [4, NOCHE, os]].map(([k, bg, s], i) => { const q = { y: T0 + paso * i, k, bg, x: ox, Y: oy, s }, P = paneles[i]; if (movil) { const libreY = H - P.h - 88, alto = k === 1 ? W * .4 : s * 2.3; if (alto > libreY && k > 1) q.s = Math.max(46, libreY / 2.3); q.Y = 62 + Math.max(libreY * .5, Math.min(oy - 62, libreY * .55)); P.pie = Math.min(H - P.h - 16, q.Y + (k === 1 ? W * .2 : q.s * 1.15) + Math.max(8, (H - q.Y - (k === 1 ? W * .2 : q.s * 1.15) - P.h) * .42)); } return q; }),
    { y: qs - H * .55, k: -1, bg: CLARO, x: ox, Y: oy, s: os },
    { y: co - H * .8, k: -1, bg: CLARO, x: W * .5, Y: H * .5, s: cs },
    { y: fin, k: 0, bg: NAR, x: movil ? W * .5 : pad + col * .62, Y: movil ? (cierre.y - fin) * .52 : cierre.y - fin + cierre.lineas[0].y + cierre.lineas[0].h * .6, s: cs }];
  $$(".parada").forEach(e => e.remove()); paneles.forEach((_, i) => { const d = document.createElement("div"); d.className = "parada"; if (i === N - 1) d.id = "experiencia"; d.style.top = paso * i + "px"; tr.append(d); });
  if (movil) fondo.style.cssText = `inset:auto;left:-30vw;top:0;width:160vw;height:${H + 260}px;border-radius:50% 50% 0 0/130px 130px 0 0;will-change:transform;visibility:hidden`; else fondo.style.cssText = "visibility:hidden";
  topeLinks = top($("enlaces")); topePie = pieY; yAnt = -1;
}
let desvio = 0, aprieta = 1, topeLinks = 0, topePie = 0, nace = 0;

/* ---------- Un fotograma ---------- */
let yAnt = -1, bgAct = "", inkAct = "", yVel = 0, giroScroll = 0;
function cuadro(t, entero) {
  if (entero) yAnt = -1;
  const y = scrollY; yVel = yAnt < 0 ? 0 : y - yAnt; const mov = y !== yAnt;
  let i = 0; while (i < K.length - 2 && y > K[i + 1].y) i++;
  const A = K[i], B = K[i + 1], u = cl((y - A.y) / (B.y - A.y || 1)), hueco = A.k < 0 && B.k < 0;
  /* Fondo: en escritorio el color estalla desde el objeto; en móvil sube como una colina */
  const cr = A.bg === B.bg ? (u > .5 ? 1 : 0) : movil ? ss(.22, .74, u) : ss(.4, .76, u), entre = cr > 0 && cr < 1 && A.bg !== B.bg;
  const bgH = css(cr >= 1 ? B.bg : A.bg); if (bgH !== bgAct) raiz.style.backgroundColor = bgAct = bgH;
  const ink = tinta((movil ? cr > .9 : cr > .55) ? B.bg : A.bg), ic = css(ink); if (ic !== inkAct) raiz.style.setProperty("--ink", inkAct = ic);
  const cambia = tinta(A.bg) !== tinta(B.bg), op = cambia && entre ? (movil ? cl(Math.abs(cr - .9) * 12) : Math.max(1 - ss(0, .2, cr), ss(.82, 1, cr))) : 1;
  pon(nav, "opacity", (i === 0 ? op * Math.max(1 - ss(.03, .1, u), ss(.66, .8, u)) : i === K.length - 2 ? op * Math.max(1 - ss(0, .06, u), ss(.7, .86, u)) : op).toFixed(2)); pon(nav, "pointerEvents", i === 0 && u > .1 && u < .66 ? "none" : ""); pon(orb.parentNode, "opacity", op.toFixed(2)); raiz.classList.toggle("lee", y > T1 + H * .3 && i < K.length - 2 || calma && y > H * .5);
  pon(fondo, "visibility", entre ? "visible" : "hidden");
  if (entre) { pon(fondo, "background", css(B.bg)); if (movil) fondo.style.transform = `translate3d(0,${((1 - cr) * (H + 140) - 135).toFixed(1)}px,0)`; else { const lejos = Math.hypot(Math.max(B.x, W - B.x), Math.max(B.Y, H - B.Y)); fondo.style.clipPath = `circle(${(cr * lejos).toFixed(1)}px at ${B.x}px ${B.Y}px)`; } }
  if (i === 0) pon($("inicio"), "opacity", (1 - (movil ? ss(.34, .52, u) : ss(.26, .42, u))).toFixed(2));

  if (!calma && (mov || paneles.some(p => p.anim))) moverPaneles(y, t);
  if (tecViva) { let q = false; for (const r of filas) r.w.forEach((w, j) => { const d = r.o[j] - w; if (Math.abs(d) > .3) { q = true; r.w[j] = w + d * .2; } else r.w[j] = r.o[j]; poner(r.b[j], r.w[j]); }); tecViva = q; }

  /* Objeto */
  const seg = u < .5 ? A : B, k = seg.k; yAnt = y;
  mundo.libre = k === 0; const visible = k >= 0 && !hueco;
  if (!visible) { pon(cv, "visibility", "hidden"); pon(mano, "visibility", "hidden"); if (i >= K.length - 3) cierre.mover(-9e3, 0, 1, 1); return tecViva; }
  let esc1, x, Y, spin = 0; const cierra = i === K.length - 2 && u >= .5;
  if (cierra) { esc1 = cl(rebote(cl((u - .52) / .34)), 0, 1.15); x = B.x; Y = B.Y + B.y - y; spin = (1 - ss(.5, .95, u)) * -2.6; }     // brota en su sitio, sin cruzar ningún texto
  else if (movil) {                                  // rueda con el dedo: sale por arriba y el siguiente llega desde abajo
    const sal = A.k < 0 ? 1 : ss(.1, .5, u), en = rebote(cl((u - .5) / .4));
    esc1 = 1; x = seg.x; Y = seg === A ? mix(A.Y, -A.s * 1.5, sal) : mix(H + B.s * 1.5, B.Y, en); spin = (seg.Y - Y) / seg.s * .8;
  } else {                                           // se encoge hasta un punto y del punto nace el siguiente
    esc1 = seg === A ? 1 - ss(.16, .46, u) ** 1.4 : cl(rebote(cl((u - .5) / .36)), 0, 1.2); const e = ss(.08, .46, u); x = mix(A.x, B.x, e); Y = mix(A.Y, B.Y, e); spin = seg === A ? ss(.1, .5, u) * 2.6 : (1 - ss(.5, .95, u)) * -2.6;
  }
  let s = seg.s * esc1; const flota = calma ? 0 : Math.sin(t * .9) * s * .03; if (mundo.libre) { x += obj.ox; Y += obj.oy; } x += sx * s * .22; Y += sy * s * .16 + flota;
  if (mundo.libre) {
    const C = i === 0 ? nombre : cierre, S = s; s *= aprieta; if (i === 0) s *= ss(0, .4, t - nace);
    /* Suelo y techo: el párrafo, los enlaces y el menú son paredes */
    const op0 = i === 0 ? 1 - ss(.3, .5, u) : 1, suelo0 = (i === 0 ? topePie : topeLinks) - y - 6; for (let q = 0; q < 2; q++) { s = Math.min(s, C.cabe(Y + y - C.y - s * .04, s)); Y = mix(Y, Math.min(Y, suelo0 - s * .92), op0); if (i !== 0 || u < .04) Y = Math.max(Y, 62 + s * 1.02); }
    const cerca = C.cabe(Y + y - C.y, S) < S * .995, m = s * .93; x = cl(x, (cerca ? C.x : 6) + m, W - (cerca ? C.x : 6) - m);
    x = cl(x + desvio, m, W - m); const q = C.mover(x - C.x, Y + y - C.y - s * .04, s * .91, s * 1);
    if (q.i > 1 && q.d > 1) aprieta = Math.max(.55, aprieta - .05); else aprieta = Math.min(1, aprieta + .012);
    desvio = q.i > .5 || q.d > .5 ? cl(desvio + (q.i - q.d) * .4, -S * 1.5, S * 1.5) : desvio * .92;
  }
  if (s < 5 || Y < -s * 1.6 || Y > H + s * 1.6) { pon(cv, "visibility", "hidden"); pon(mano, "visibility", "hidden"); return true; }
  const E = EXT[k], lado = 2 * E * s; situar(x, Y, lado, s);
  const pose = [[t * .22, .3], [-.32 + Math.sin(t * .6) * .26, .16 + Math.sin(t * .43) * .08], [-.62 + Math.sin(t * .5) * .28, .3], [.52 + Math.sin(t * .4) * .14, .3], [-.62 + Math.sin(t * .45) * .34, .34]][k];
  const quieto = calma ? .4 : 1, frente = k === 1 || k === 3;
  const G = [[0], [0, 1, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]], cm = ss(.4, .6, u);
  const id = i === 0 ? "nombre" : "cierre"; if (k === 0 && esc && !esc.tieneTexto(id)) esc.texto(id, (i === 0 ? nombre : cierre).codigo());
  const ok = esc && esc.dibuja(k, 2 * E * seg.s, { t: calma ? 2 : t, rot: [pose[0] * quieto + obj.gx + sx * (k ? .42 : .8) + (movil ? 0 : spin), pose[1] + obj.gy + sy * .5 - (movil ? spin * (frente ? .55 : 1) : 0)], mat: k === 0 ? mat : G[k], bg: A.bg.map((v, j) => mix(v, B.bg[j], cm)), ink: tinta(seg.bg), texto: id, ola: calma ? .03 : .05 + .16 * (1 - ss(.55, 1, seg === B ? u : 1)) });
  pon(cv, "visibility", ok ? "visible" : "hidden"); return true;
}

function moverPaneles(y, t) {
  const p = cl((y - T0) / (T1 - T0)) * (N - 1), en = ss(T0 - H * .5, T0 - H * .05, y), sal = 1 - ss(T1 + H * .02, T1 + H * .35, y);
  if (!movil) { pon(orb, "opacity", (en * sal).toFixed(2)); pon(hitos, "opacity", (en * sal).toFixed(2)); }
  paneles.forEach((P, j) => {
    let f = j - p; if (j === 0 && y < T0) f = (T0 - y) / H; if (j === N - 1 && y > T1) f = -(y - T1) / H * .9;
    const g = Math.sign(f) * Math.max(0, Math.abs(f) - .16) / .84, ab = Math.abs(g), o = 1 - ss(.08, .4, ab);
    if (movil) {                                     // persianas: cada línea entra y sale por un lado distinto
      const ver = ab < .5; pon(P.el, "visibility", ver ? "visible" : "hidden"); if (!ver) return;
      const y0 = P.pie; pon(P.el, "transform", `translate3d(18px,${Math.round(Math.min(y0, H - P.h - 14))}px,0)`);
      P.l.forEach((l, n) => { const r = ss(.02 + n * .018, .25 + n * .02, ab), d = (n % 2 ? 1 : -1) * (g < 0 ? -1 : 1), x = d * r * (W + 20); l.style.transform = l.classList.contains("fit") ? `translate3d(${x.toFixed(1)}px,0,0) skewX(${(-d * r * 14).toFixed(1)}deg)` : `translate3d(${x.toFixed(1)}px,0,0)`; });
      return;
    }
    /* Escritorio: órbita, y las líneas grandes se estiran al llegar */
    const gi = g * 1.2, cx = O.x + Math.cos(gi) * O.r, cy = O.y + Math.sin(gi) * O.r;
    pon(P.el, "visibility", o < .02 ? "hidden" : "visible"); pon(P.el, "opacity", o.toFixed(2));
    if (o >= .02) P.el.style.transform = `translate(${(cx - W * .11).toFixed(1)}px,${(cy - P.h / 2).toFixed(1)}px) rotate(${(gi * .5).toFixed(3)}rad)`;
    if (o > .3 && !P.act) { P.act = true; P.t0 = t; P.anim = true; } if (o < .05) P.act = false;
    if (P.anim) { let vivo = false; P.f.forEach((l, n) => { const r = cl((t - P.t0 - n * .09) / .6); if (r < 1) vivo = true; const w = +l.dataset.w; poner(l, mix(50, w, cl(rebote(r), 0, 1.15)) > 150 ? 150 : mix(50, w, cl(rebote(r), 0, 1.15))); }); P.anim = vivo; }
    const c = hitos.children[j]; c.setAttribute("cx", O.x + Math.cos(gi) * O.anillo); c.setAttribute("cy", O.y + Math.sin(gi) * O.anillo); c.setAttribute("r", mix(3.5, 8, o).toFixed(1));
  });
}


/* Material de la semilla */
for (const r of $$("[name=mat]")) r.addEventListener("change", () => { matO.fill(0); matO[+r.value] = 1; obj.wx += .22; despertar(); });

arrancar({
  colocar, cuadro,
  lista() {
    const d = location.hash && $(location.hash.slice(1)); if (d) { raiz.style.scrollBehavior = "auto"; scrollTo(0, d.getBoundingClientRect().top + scrollY); raiz.style.scrollBehavior = ""; }   // las medidas cambian al cargar las letras
    if (scrollY < H * .2 && !calma) { obj.oy = 70 + K[0].s - K[0].Y; obj.wx = .12; nace = performance.now() / 1000; }   // la semilla cae atravesando el nombre
  }
}, { logo: true });
