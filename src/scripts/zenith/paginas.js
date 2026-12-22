/* Blog, artículos y documentación. */
import { EXT } from "./formas.js";
import { medir, ancho, poner, Marea } from "./letras.js";
import { $, $$, raiz, mix, cl, ss, NG, calma, W, H, movil, medidas, cv, mano, nav, esc, obj, pon, situar, despertar, arrancar } from "./nucleo.js";

const caja = document.querySelector(".vista"), logoTxt = $("marca"), M = [...caja.querySelectorAll(".marea")].map(e => new Marea(e)); let tope = 150, mareaT = 0, toque = null, inicial = () => {};
function colocar() {
  medidas(); logoTxt.textContent = movil ? "Zenith" : "Zenithseed";
  const F = [...caja.querySelectorAll(".fit")]; medir([...M.flatMap(m => m.textos), ...F.map(f => f.textContent), "ZENITHSEED", caja.dataset.lee || ""]);
  if (caja.dataset.lee) { const hay = (logoTxt.nextElementSibling.getBoundingClientRect().left - logoTxt.getBoundingClientRect().left - 14) / parseFloat(getComputedStyle(logoTxt).fontSize); tope = 150; while (tope > 50 && ancho(caja.dataset.lee, tope) > hay) tope -= 2; }   // sin tocar el menú
  for (const m of M) { const p = m.el.parentElement, c = getComputedStyle(p); m.ajustar(p.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight), H * (m.el.closest(".cab") ? .56 : .5), 84); }
  for (const f of F) { const c = f.parentElement.clientWidth; f.style.fontSize = Math.min(c / ancho(f.textContent, +f.dataset.w), H * .3) + "px"; poner(f, +f.dataset.w); }
  mareaT = performance.now() / 1000; ya = "";
}
let ya = "";
function cuadro(t) {
  const y = scrollY; let vivo = false;
  /* La marea recorre los titulares al entrar, sigue al scroll y al dedo */
  for (const m of M) { const r = m.el.getBoundingClientRect(); if (r.bottom < -50 || r.top > H + 50) continue; let c, amp, fila = 0; if (toque && toque.y > r.top - 40 && toque.y < r.bottom + 40) { c = toque.x; amp = 1; fila = (toque.y - r.top) / r.height * m.lineas.length - .5; } else { const e = cl((t - mareaT) / 1.5), q = (H - r.top) / (H + r.height); c = m.el.closest(".cab") ? mix(-.4, .3, ss(0, 1, e)) + y / H * 1.2 : mix(1.15, -.15, q); amp = calma ? 0 : m.el.closest(".cab") ? .85 : .9; if (e < 1) vivo = true; }
    m.c = m.c == null ? c : m.c + (c - m.c) * .16; m.a = m.a == null ? amp : m.a + (amp - m.a) * .16; m.f = m.f == null ? fila : m.f + (fila - m.f) * .2; if (Math.abs(m.c - c) + Math.abs(m.a - amp) > .004) vivo = true; m.mover(m.c, m.a, m.f); }
  /* Leer estira la palabra del menú */
  const lee = caja.dataset.lee; if (lee) { const p = cl(y / Math.max(1, caja.offsetHeight - H * 1.4)), k = lee + Math.round(p * 100); if (k !== ya) { ya = k; logoTxt.textContent = lee; logoTxt.style.fontVariationSettings = `"wdth" ${50 + p * (tope - 50)},"wght" 900`; } }
  const cab = caja.querySelector(".cab"), cr = cab.getBoundingClientRect(), dentro = cr.bottom > 50, cs = getComputedStyle(cab), bandas = [...caja.querySelectorAll(".banda:not([hidden]),.sigue,.doc,.lectura,.cab")]; let f = "#dfdde2", c = "#17121d"; for (const b of bandas) { const r = b.getBoundingClientRect(); if (r.top <= 31 && r.bottom > 31) { const s = getComputedStyle(b); f = s.backgroundColor; c = s.color; } }
  pon(nav, "background", f); pon(nav, "color", c); 
  const k = cab.dataset.objeto; if (k && dentro && esc) {
    const hr = cab.querySelector('.hueco').getBoundingClientRect(), s = Math.min(hr.width, hr.height) / 2.36, x = hr.left + hr.width / 2, Y = hr.top + hr.height / 2, bg = cs.backgroundColor.match(/[\d.]+/g).map(v => v / 255).slice(0, 3); situar(x, Y, 2 * EXT[k] * s, s);
    const G = { 2: [0, 0, 1], 3: [1, 0, 0] }, ok = esc.dibuja(+k, 2 * EXT[k] * s, { t: calma ? 2 : t, rot: [(k === "2" ? -.5 : .5) + Math.sin(t * .5) * .3 + obj.gx + y * .004, .3 + obj.gy], mat: G[k], bg, ink: NG, texto: "" }); pon(cv, "visibility", ok ? "visible" : "hidden"); return true;
  }
  pon(cv, "visibility", "hidden"); pon(mano, "visibility", "hidden"); return vivo;
}
addEventListener("pointermove", e => { { toque = { x: (e.clientX - 20) / (W - 40), y: e.clientY }; despertar(); } }, { passive: true }); addEventListener("pointerdown", e => { { toque = { x: (e.clientX - 20) / (W - 40), y: e.clientY }; despertar(); } }, { passive: true });
for (const ev of ["pointerup", "pointercancel"]) addEventListener(ev, e => { if (e.pointerType !== "mouse") { toque = null; despertar(); } }); document.documentElement.addEventListener("pointerleave", () => { toque = null; despertar(); });
/* Filtro del blog: /blog?cat=tech y /blog?cat=juegos siguen funcionando */
{ const B = $$(".filtro [data-cat]"), filtra = c => { for (const b of B) b.setAttribute("aria-pressed", b.dataset.cat === c); for (const b of $$(".banda")) b.hidden = c && b.dataset.cat !== c; colocar(); despertar(); };
  for (const b of B) b.addEventListener("click", () => { filtra(b.dataset.cat); history.replaceState(null, "", b.dataset.cat ? "?cat=" + b.dataset.cat : location.pathname); });
  if (B.length) inicial = () => { const c = new URLSearchParams(location.search).get("cat"); if (B.some(b => b.dataset.cat === c)) filtra(c); }; }
/* Índice de la documentación */
function indice() {
  const c = caja.querySelector(".ind"); if (!c) return; const a = [...c.querySelectorAll("a")]; let act = a[0]; for (const x of a) if ($(x.dataset.ir).getBoundingClientRect().top < H * .42) act = x; if (innerHeight + scrollY > raiz.scrollHeight - 8) act = a[a.length - 1];
  for (const x of a) if (x === act) { if (!x.hasAttribute("aria-current")) { x.setAttribute("aria-current", "true"); if (c.scrollWidth > c.clientWidth) c.scrollTo({ left: x.offsetLeft - 60, behavior: calma ? "auto" : "smooth" }); } } else x.removeAttribute("aria-current");
}
addEventListener("scroll", indice, { passive: true });
for (const a of $$("[data-ir]")) a.addEventListener("click", e => { e.preventDefault(); $(a.dataset.ir).scrollIntoView({ behavior: calma ? "auto" : "smooth" }); });
for (const c of $$(".cod")) { const b = document.createElement("button"); b.type = "button"; b.textContent = "Copiar"; b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(c.querySelector("pre").textContent); b.textContent = "Copiado"; } catch { b.textContent = "No se pudo"; } setTimeout(() => b.textContent = "Copiar", 1600); }); c.append(b); }
/* Recorrido de una petición */
if ($("mapa")) { const N2 = ["NAVEGADOR", "NGINX", "DJANGO", "REDIS", "MYSQL", "IGDB", "ALLKEYSHOP"], R = { "Buscar un juego": { NAVEGADOR: "React envía la búsqueda", NGINX: "la pasa al backend", DJANGO: "recibe la petición", REDIS: "ya tiene el catálogo en memoria" }, "Apuntar una partida": { NAVEGADOR: "envías el tiempo y la nota", NGINX: "la pasa al backend", DJANGO: "comprueba tu JWT", MYSQL: "guarda la sesión" }, "Ver ofertas": { NAVEGADOR: "abres la ficha del juego", NGINX: "la pasa al backend", DJANGO: "agrupa los resultados", ALLKEYSHOP: "da los precios" }, "Actualizar el catálogo": { DJANGO: "pide los datos por páginas", IGDB: "responde con los juegos", REDIS: "los guarda para después" } };
  $("mapa").innerHTML = N2.map(n => `<div class="nodo" data-n="${n}"><span>${n}</span><small></small></div>`).join(""); $("rutas").innerHTML = Object.keys(R).map((k, i) => `<button type="button" id="ruta-${i}" aria-pressed="false">${k}</button>`).join(""); let rel = [];
  const va = b => { rel.forEach(clearTimeout); rel = []; for (const x of $("rutas").children) x.setAttribute("aria-pressed", x === b); const r = R[b.textContent]; for (const n of $("mapa").children) n.classList.remove("on"); Object.keys(r).forEach((k, i) => rel.push(setTimeout(() => { const n = $("mapa").querySelector(`[data-n=${k}]`); n.classList.add("on"); n.lastElementChild.textContent = r[k]; }, calma ? 0 : 120 + i * 260))); };
  $("rutas").addEventListener("click", e => { const b = e.target.closest("button"); b && va(b); }); va($("rutas").children[0]); }
/* Rutas de la API */
if ($("api")) { const A = { JUEGOS: [["GET", "/api/juegos/", "Lista por páginas"], ["GET", "/api/juegos/{id}/", "Ficha de un juego"], ["GET", "/api/juegos/buscar/", "Búsqueda avanzada"], ["GET", "/api/juegos/{id}/precios/", "Precios del juego"], ["POST", "/api/juegos/{id}/favorito/", "Añadir a favoritos"]], BIBLIOTECA: [["GET", "/api/biblioteca/", "Mis juegos"], ["POST", "/api/biblioteca/", "Añadir un juego"], ["PUT", "/api/biblioteca/{id}/", "Cambiar su estado"], ["DELETE", "/api/biblioteca/{id}/", "Quitarlo"], ["GET", "/api/biblioteca/estadisticas/", "Estadísticas"]], ACTIVIDAD: [["GET", "/api/actividad/", "Historial"], ["POST", "/api/actividad/", "Registrar una sesión"], ["GET", "/api/actividad/hoy/", "Sesiones de hoy"], ["GET", "/api/actividad/graficas/", "Datos para gráficas"]], PRECIOS: [["GET", "/api/precios/{id}/", "Precios actuales"], ["GET", "/api/precios/{id}/historial/", "Historial"], ["GET", "/api/precios/ofertas/", "Mejores ofertas"], ["POST", "/api/precios/{id}/alerta/", "Crear una alerta"]], COMENTARIOS: [["GET", "/api/comentarios/{juego_id}/", "Leer comentarios"], ["POST", "/api/comentarios/", "Publicar uno"], ["PUT", "/api/comentarios/{id}/", "Editarlo"], ["DELETE", "/api/comentarios/{id}/", "Borrarlo"], ["POST", "/api/comentarios/{id}/like/", "Me gusta"]], USUARIOS: [["GET", "/api/usuarios/perfil/", "Mi perfil"], ["PUT", "/api/usuarios/perfil/", "Actualizarlo"], ["GET", "/api/usuarios/recomendaciones/", "Recomendaciones"], ["GET", "/api/usuarios/notificaciones/", "Notificaciones"]] };
  const g = $("grupos"), pinta = k => { $("api").innerHTML = A[k].map(([m, r, d]) => `<div class="r"><b>${m}</b><code>${r}</code><span>${d}</span></div>`).join(""); for (const b of g.children) b.setAttribute("aria-pressed", b.textContent === k); }; g.innerHTML = Object.keys(A).map(k => `<button type="button" id="api-${k.toLowerCase()}">${k}</button>`).join(""); g.addEventListener("click", e => { const b = e.target.closest("button"); b && pinta(b.textContent); }); pinta("JUEGOS"); }

/* Visor de imágenes de los artículos */
{ const d = $("visor"); if (d) { const g = d.querySelector("img"); document.addEventListener("click", e => { if (e.target.matches(".lectura figure img")) { g.src = e.target.currentSrc || e.target.src; g.alt = e.target.alt; g.classList.remove("grande"); d.showModal(); } else if (e.target === g) g.classList.toggle("grande"); else if (d.open) d.close(); }); } }

const cab0 = caja.querySelector(".cab").dataset.objeto;
arrancar({ colocar, cuadro, lista() { inicial(); indice(); } }, cab0 ? { solo: +cab0 } : {});
