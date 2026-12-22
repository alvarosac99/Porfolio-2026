/* Motor de los objetos: mallas reales con suavizado por hardware (MSAA) a la resolución de la pantalla.
   El material se calcula por píxel: reflejos de un estudio con focos, refracción dentro del cristal y plástico. */
import { EXT } from "./formas.js";

/* ---------- Geometría ---------- */
const malla = () => ({ p: [], n: [], i: [] });
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
function rejilla(m, nu, nv, f, vuelta) {
  const b = m.p.length / 4; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [p, n] = f(i / nu, j / nv, i, j); m.p.push(...p.map(x => Math.round(x * 2e4) / 2e4)); m.n.push(...n); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; vuelta ? m.i.push(a, c, a + 1, a + 1, c, c + 1) : m.i.push(a, a + 1, c, a + 1, c + 1, c); }
}
function caja(m, c, h, r, id) {
  const S = 7, cortes = k => { const a = []; for (let i = 0; i <= S; i++) a.push(-h[k] + r * (1 - Math.cos(i / S * Math.PI / 2)) * 0 - 0 + r * i / S); for (let i = 0; i <= S; i++) a.push(h[k] - r + r * i / S); return a; };
  for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
    const u = (e + 1) % 3, v = (e + 2) % 3, U = cortes(u), Vv = cortes(v);
    rejilla(m, U.length - 1, Vv.length - 1, (a, b, i, j) => {
      const q = [0, 0, 0]; q[e] = s * h[e]; q[u] = U[i]; q[v] = Vv[j];
      const k = q.map((x, t) => Math.min(h[t] - r, Math.max(-h[t] + r, x)));
      /* reparte los puntos del canto por ángulo para que la curva sea perfecta */
      const d = q.map((x, t) => { const z = (x - k[t]) / r; return t === e ? z : Math.tan(z * Math.PI / 4); }), n = norm(d);
      return [[...k.map((x, t) => c[t] + x + n[t] * r), id], n];
    }, s < 0);
  }
}
const mezcla = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function semilla() {
  const f = (x, y, z) => { const g = y * .9, c = Math.cos(g), s = Math.sin(g), X = x * c + z * s, Z = -x * s + z * c, l = Math.hypot(X, Z), t = Math.min(1, Math.max(0, (l - .06) / .44)); return smin(Math.hypot(X, y + .24, Z) - .68, Math.hypot(X, y - .62, Z) - .16, .95) + .024 * Math.cos(Math.atan2(Z, X) * 8) * t * t * (3 - 2 * t); };
  const m = malla(); rejilla(m, 144, 96, (u, v) => {
    const a = u * Math.PI * 2, b = v * Math.PI, d = [Math.sin(b) * Math.cos(a), -Math.cos(b), Math.sin(b) * Math.sin(a)]; let lo = .2, hi = 1.3;
    for (let i = 0; i < 26; i++) { const q = (lo + hi) / 2; f(d[0] * q, d[1] * q - .1, d[2] * q) > 0 ? hi = q : lo = q; }
    const p = [d[0] * lo, d[1] * lo - .1, d[2] * lo], e = .002, g = [0, 1, 2].map(k => { const A = [...p], B = [...p]; A[k] += e; B[k] -= e; return f(...A) - f(...B); });
    return [[...p, 0], norm(g)];
  }, true); return m;
}
function tuerca() {
  const m = malla(), H = .36, R = .88, Rh = .47, cono = z => .885 + (H - Math.abs(z)) * 1.75, P6 = Math.PI / 3;
  for (let s = 0; s < 6; s++) {
    const m0 = s * P6, hex = t => R / Math.cos(t), en = (u, z) => { const t = (u - .5) * P6, r = Math.min(hex(t), cono(z)); return [t, r]; }, dir = t => [Math.cos(m0 + t), Math.sin(m0 + t)];
    /* costado plano hasta la curva exacta del chaflán, y luego el cono */
    const corte = t => Math.min(H, Math.max(0, H - (hex(t) - .885) / 1.75)), c0 = dir(0);
    rejilla(m, 48, 2, (u, v) => { const t = (u - .5) * P6, z = corte(t) * (v * 2 - 1), d = dir(t), r = hex(t); return [[d[0] * r, d[1] * r, z, 0], [c0[0], c0[1], 0]]; });
    for (const k of [1, -1]) rejilla(m, 48, 3, (u, v) => { const t = (u - .5) * P6, z = mezcla(corte(t), H, v), d = dir(t), r = Math.min(hex(t), cono(z)); return [[d[0] * r, d[1] * r, k * z, 0], norm([d[0] * .5, d[1] * .5, k * .87])]; }, k < 0);
    for (const k of [1, -1]) rejilla(m, 48, 3, (u, v) => { const [t, r] = en(u, H), d = dir(t), a = r + (Rh + .045 - r) * v; return [[d[0] * a, d[1] * a, k * H, 1], [0, 0, k]]; }, k < 0);
    for (const k of [1, -1]) rejilla(m, 24, 4, (u, v) => { const t = (u - .5) * P6, d = dir(t), a = Rh + .045 * (1 - v), z = H - .045 * v; return [[d[0] * a, d[1] * a, k * z, 2], norm([-d[0], -d[1], k])]; }, k < 0);
    rejilla(m, 24, 90, (u, v) => { const t = (u - .5) * P6, z = (H - .045) * (1 - 2 * v), an = m0 + t, f = z * 46 + an, a = Rh - .012 + .016 * Math.sin(f), c = Math.cos(f) * .62, d = dir(t); return [[d[0] * a, d[1] * a, z, 3], norm([-d[0], -d[1], c])]; });
  }
  return m;
}
function construir(LOGO, solo) {
  const cruz = malla(); caja(cruz, [0, 0, 0], [.92, .33, .27], .1, 0); caja(cruz, [0, 0, 0], [.33, .92, .27], .1, 0);
  const srv = malla(); for (let i = 0; i < 3; i++) caja(srv, [0, (i - 1) * .56, 0], [.98, .225, .6], .075, i);
  if (solo != null) return solo === 2 ? [null, null, cruz] : [null, null, null, srv];   // las páginas de documentación solo usan una pieza
  const bin = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const v = new Int16Array(bin(LOGO.v)), n = new Int8Array(bin(LOGO.n)), lg = { p: Float32Array.from(v, (x, i) => i % 4 === 3 ? x : x / 16000), n: new Float32Array(n.length / 4 * 3), i: new Uint16Array(bin(LOGO.i)) };
  for (let i = 0; i < n.length / 4; i++) for (let k = 0; k < 3; k++) lg.n[i * 3 + k] = n[i * 4 + k] / 127;
  return [semilla(), lg, cruz, srv, tuerca()];
}

/* ---------- Sombreadores ---------- */
const VS = `#version 300 es
in vec4 aP;in vec3 aN;uniform vec2 uRot;uniform float uE,uT,uOla;centroid out vec3 vP,vN,vW;flat out float vId;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){vec3 p=aP.xyz,n=aN;if(uOla>0.){float f=p.x*2.3-uT*1.5;p.z+=uOla*sin(f);n=normalize(vec3(n.x-uOla*2.3*cos(f)*n.z,n.y,n.z));}
  vP=p;vN=n;vId=aP.w;p.xz*=R(-uRot.x);p.yz*=R(-uRot.y);vW=p;float w=(6.-p.z)/6.;gl_Position=vec4(p.xy/uE,-p.z*.4*w,w);}`;
const FS = `precision highp float;centroid in vec3 vP,vN,vW;flat in float vId;out vec4 sal;
uniform vec2 uRot;uniform float uT;uniform vec3 uW,uBg,uInk;uniform sampler2D uTex;
#define S(a,b,x) smoothstep(a,b,x)
const vec3 NARANJA=vec3(1.,.478,.259);
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 aM(vec3 v){v.xz*=R(-uRot.x);v.yz*=R(-uRot.y);return v;}
vec3 aO(vec3 v){v.yz*=R(uRot.y);v.xz*=R(uRot.x);return v;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float foco(vec3 d,vec3 c,vec2 t,float s){vec3 u=normalize(cross(c,vec3(0.,1.,.01))),v=cross(u,c);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/z);return S(t.x+s,t.x-s,q.x)*S(t.y+s,t.y-s,q.y);}
/* Estudio: ciclorama, línea de horizonte y cinco focos. Es lo que reflejan todos los materiales */
vec3 estudio(vec3 d){float y=d.y;
#if FORMA==1
  vec3 c=mix(vec3(.02,.12,.5),vec3(.97,.985,1.05),S(-.42,.02,y));c=mix(c,vec3(.36,.56,1.),.8*S(.32,.5,y)*S(.92,.7,y));c*=1.-.35*S(.3,-.5,d.x)*S(.2,.9,d.z);
#else
  vec3 c=mix(uBg*.14,max(uBg*1.06,vec3(.52,.5,.57)),S(-.28,.62,y));c*=1.-.84*S(.24,0.,abs(y+.07));
#endif
  c+=vec3(1.6)*foco(d,normalize(vec3(-.55,.75,.6)),vec2(.42,.2),.035);
  c+=vec3(1.2,1.22,1.3)*foco(d,normalize(vec3(.95,.15,.35)),vec2(.1,.8),.03);
  c+=vec3(.75)*foco(d,normalize(vec3(-.95,-.05,.42)),vec2(.045,.9),.02);
  c+=vec3(.6)*foco(d,normalize(vec3(.35,.92,.1)),vec2(.7,.05),.03);
#if FORMA==4
  c+=vec3(.62,.62,.68)*S(.55,-.75,d.x+d.y*-.7)*S(.1,.85,d.z);
#endif
  return c+NARANJA*.62*S(-.2,-.95,y);}
vec3 fondo(vec2 q){vec2 uv=.5+q*.4;vec2 b=S(vec2(0.),vec2(.02),uv)*S(vec2(1.),vec2(.98),uv);return mix(uBg,uInk,texture(uTex,clamp(uv,0.,1.)).r*b.x*b.y);}
#if FORMA==0
float cuerpo(vec3 p){return smin(length(p-vec3(0.,-.24,0.))-.685,length(p-vec3(0.,.62,0.))-.165,.95);}
#endif
void main(){
  vec3 v=normalize(vW-vec3(0.,0.,6.)),n=normalize(vN),p=vP,c=vec3(0.),W=uW,tinte=NARANJA;float ao=1.;
#if FORMA==1
  if(vId>1.5)ao=.12;else if(vId>.5){W=vec3(0.,0.,1.);tinte=mix(vec3(.24,.49,1.),vec3(.95,.97,1.),S(-.45,.45,p.y));}
#endif
#if FORMA==2
  /* Hoyo del centro: se busca el fondo de la esfera por dentro */
  if(n.z>.9&&length(p.xy)<.245){vec3 d=aO(v),o=p-vec3(0.,0.,.62);float b=dot(o,d),h=b*b-dot(o,o)+.1764;if(h>0.){float t=-b+sqrt(h);vec3 q=o+d*t;float e=S(.245,.232,length(p.xy));n=normalize(mix(n,-normalize(q),e));ao=mix(1.,.72+.28*S(.42,.36,length(q.xy)+.18),e);}}
  ao*=mix(.72,1.,S(0.,.16,max(max(abs(p.x),abs(p.y))-.33,0.)+(n.z>.5?1.:0.)));
#endif
#if FORMA==3
  ao=mix(.55,1.,S(-.1,.5,n.y+1.-step(vId,1.5)*0.));
#endif
#if FORMA==4
  float l=length(p.xy);if(vId>.5&&vId<1.5)n=normalize(n+vec3(p.xy/l*(sin(l*210.)*.02+sin(l*62.)*.03+sin(l*27.)*.02),0.));
  if(vId>2.5)ao=mix(.35,1.,S(0.,.32,abs(p.z)));
#endif
  vec3 nw=aM(n);float nv=max(dot(-v,nw),0.),fr=pow(1.-nv,5.);vec3 rf=reflect(v,nw),er=estudio(rf);
#if FORMA!=2&&FORMA!=3
  if(W.y>.01)c+=W.y*er*ao*mix(vec3(.94,.93,.97),vec3(1.),fr);
#endif
#if FORMA<3
  if(W.z>.01){float df=.5+.5*dot(nw,normalize(vec3(-.45,.8,.5)));
    c+=W.z*(tinte*(.38+.76*df*df)*ao+tinte*vec3(1.,.5,.4)*.16*pow(1.-nv,2.)+er*(.05+.6*fr)*ao+vec3(.42)*foco(rf,normalize(vec3(-.55,.75,.6)),vec2(.36,.16),.03)+vec3(.2)*foco(rf,normalize(vec3(.95,.15,.35)),vec2(.07,.7),.03));}
#endif
#if FORMA==0
  if(W.x>.01){vec3 dd=refract(aO(v),n,1./1.36),q=p-n*.02;float s=.03;
    for(int i=0;i<14;i++){float h=-cuerpo(q+dd*s);if(h<.0015)break;s+=h;}
    vec3 pe=q+dd*s;vec2 e=vec2(.004,-.004);vec3 ne=-normalize(e.xyy*cuerpo(pe+e.xyy)+e.yyx*cuerpo(pe+e.yyx)+e.yxy*cuerpo(pe+e.yxy)+e.xxx*cuerpo(pe+e.xxx)),dx=refract(dd,ne,1.36);if(dot(dx,dx)<.01)dx=reflect(dd,ne);
    pe=aM(pe);dx=aM(dx);float z=max(-dx.z,.25),g=(pe.z+1.1)/z;vec2 h=pe.xy+dx.xy*g*.42,ds=dx.xy*.012;
    vec3 k=vec3(fondo(h-ds).r,fondo(h).g,fondo(h+ds).b);k=mix(estudio(dx)*.9,k,S(0.,.3,-dx.z));
    k*=mix(vec3(1.),vec3(.88,.87,.92),clamp(s*.5,0.,1.))*mix(.36,1.,S(0.,.42,nv));c+=W.x*(k+er*(.08+.85*fr));}
#endif
#if FORMA==3
  {vec3 ct=vec3(0.,(vId-1.)*.56,0.),hh=vec3(.955,.2,.575),d=refract(aO(v),n,1./1.42),q=clamp(p-ct,-hh+.002,hh-.002);vec3 k=vec3(0.);float peso=1.,rec=0.;
   for(int i=0;i<3;i++){vec3 t=(sign(d)*hh-q)/(abs(d)+1e-5)*sign(d+1e-6);t=abs(t);float m=min(t.x,min(t.y,t.z));rec+=m;q+=d*m;vec3 ne=t.x<=m+1e-5?vec3(-sign(d.x),0.,0.):t.y<=m+1e-5?vec3(0.,-sign(d.y),0.):vec3(0.,0.,-sign(d.z));
     vec3 dx=refract(d,ne,1.42);float f=.06+.94*pow(1.-abs(dot(d,ne)),5.);if(dot(dx,dx)<.01)f=1.;else k+=peso*(1.-f)*mix(estudio(aM(dx)),uBg*1.12,.72);
     peso*=f;d=reflect(d,ne);if(peso<.03)break;}
   k+=peso*uBg*.9;k*=exp(-rec*vec3(.075,.07,.045));c+=k*mix(.5,1.,S(0.,.35,nv))+er*(.09+.85*fr);}
  if(p.z>.52)for(int j=0;j<2;j++){float on=.45+.55*step(.35,fract(sin(floor(uT*3.+vId*7.+float(j)*3.)*91.7)*43.7)),g=length(p.xy-vec2(-.76+float(j)*.2,(vId-1.)*.56));
    c=mix(c,vec3(1.,.42,.16)*(.6+on),S(.056,.05,g));c+=vec3(1.,.4,.15)*.2*on*S(.22,.04,g);}
#endif
  c=c/(1.+max(c-.84,0.)*.5);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;sal=vec4(clamp(c,0.,1.),1.);}`;

export function crearEscena(cv, LOGO, solo) {
  const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false, powerPreference: "high-performance" }); if (!gl) return null;
  const par = gl.getExtension("KHR_parallel_shader_compile"), geo = construir(LOGO, solo), orden = solo != null ? [solo] : [0, 1, 2, 3, 4]; let P, hechas, viva = true, escala = 1, textos, vacia;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  function programa(i) {
    const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, `#version 300 es\n#define FORMA ${i}\n` + FS); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, "aP"); gl.bindAttribLocation(p, 1, "aN"); gl.linkProgram(p);
    const g = geo[i], b = (t, d) => { const o = gl.createBuffer(); gl.bindBuffer(t, o); gl.bufferData(t, d, gl.STATIC_DRAW); return o; };
    return { p, f, u: {}, ok: false, vp: b(gl.ARRAY_BUFFER, new Float32Array(g.p)), vn: b(gl.ARRAY_BUFFER, new Float32Array(g.n)), ix: b(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.i)), n: g.i.length };
  }
  const listo = o => { if (o.ok) return true; if (par && !window.__prueba && !gl.getProgramParameter(o.p, par.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) { if (!gl.isContextLost() && !o.mal) console.error(gl.getShaderInfoLog(o.f), gl.getProgramInfoLog(o.p)); o.mal = true; return false; } return o.ok = true; };
  const textura = min => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [["MIN_FILTER", min], ["MAG_FILTER", "LINEAR"], ["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"]]) gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + a], gl[b]); return t; };
  function arrancar() { textos = new Map(); P = []; P[orden[0]] = programa(orden[0]); hechas = 1; gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enable(gl.DEPTH_TEST); vacia = textura("LINEAR"); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); }
  arrancar(); if (window.__prueba) console.log('muestras', gl.getParameter(gl.SAMPLES));
  cv.addEventListener("webglcontextlost", e => { e.preventDefault(); viva = false; }); cv.addEventListener("webglcontextrestored", () => { viva = true; escala = Math.max(.6, escala * .8); arrancar(); });
  return {
    siguiente() { const a = P[orden[hechas - 1]]; if (viva && hechas < orden.length && (listo(a) || a.mal)) { const f = orden[hechas++]; P[f] = programa(f); } return hechas < orden.length; },
    calidad(k) { const e = Math.min(1, Math.max(.5, escala * k)), c = Math.abs(e - escala) > .01; escala = e; return c; },
    texto(id, lienzo) { if (!viva) return; const t = textos.get(id) || textura("LINEAR_MIPMAP_LINEAR"); textos.set(id, t); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lienzo); gl.generateMipmap(gl.TEXTURE_2D); const a = gl.getExtension("EXT_texture_filter_anisotropic"); a && gl.texParameterf(gl.TEXTURE_2D, a.TEXTURE_MAX_ANISOTROPY_EXT, 8); },
    tieneTexto: id => textos.has(id),
    dibuja(f, lado, o) {
      if (!viva) return false; const q = P[f]; if (!q || !listo(q)) return false;
      const n = Math.round(Math.min(1600, lado * Math.min(devicePixelRatio || 1, 3) * escala) / 16) * 16; if (cv.width !== n) cv.width = cv.height = n;
      gl.viewport(0, 0, n, n); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(q.p); const u = k => q.u[k] === undefined ? q.u[k] = gl.getUniformLocation(q.p, k) : q.u[k];
      gl.bindBuffer(gl.ARRAY_BUFFER, q.vp); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, q.vn); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.ix);
      gl.uniform1f(u("uE"), EXT[f]); gl.uniform1f(u("uT"), o.t); gl.uniform1f(u("uOla"), o.ola || 0); gl.uniform2f(u("uRot"), o.rot[0], o.rot[1]); gl.uniform3fv(u("uW"), o.mat); gl.uniform3fv(u("uBg"), o.bg); gl.uniform3fv(u("uInk"), o.ink);
      gl.bindTexture(gl.TEXTURE_2D, textos.get(o.texto) || vacia); gl.uniform1i(u("uTex"), 0); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0); return true;
    }
  };
}
