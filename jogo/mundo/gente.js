// Moradores e criaturas do vilarejo e da feirinha. RASCUNHO: sem nome, sem história, sem fala, esperando aprovação.
// Os corpos foram esculpidos na oficina (oficina/gente) e chegam prontos em arte/gente.bin.
import * as T from 'three';
import { Elfa, criaOssos } from '../elfa.js';
import { altura, BARRACAS, LOJAS, CASINHAS, CLAREIRA, dado } from './terreno.js';
import { GLSL_TRAMA } from './tecido.js';
const PERTO = 7.5, LONGE = 62, { sin, cos, abs, atan2, hypot, PI, min, max } = Math, ang = a => atan2(sin(a), cos(a)), r = dado(515), entre = (a, b) => a + r() * (b - a);

const CORTE = `
varying vec3 vPb, vNb; flat varying float vMat; uniform vec4 uOlho, uBoca, uSobr; uniform vec3 uIris, uPano, uPelo, uCorSobr; uniform vec2 uOlha; uniform float uPisca, uGota; ${GLSL_TRAMA}
float rugo, relv, felpa;
vec3 amassaN(vec3 P, vec3 N, float h){ vec3 a = dFdx(P), b = dFdy(P), u = cross(b, N), v = cross(N, a); float d = dot(a, u); vec3 g = sign(d) * (dFdx(h) * u + dFdy(h) * v); return normalize(abs(d) * N - g); }`;
const PINTA = `{ int M = int(vMat + .5); vec3 c = diffuseColor.rgb; vec2 q = planoDe(vPb, vNb); float longe = length(vViewPosition), k = 1. - smoothstep(3., 9., longe); rugo = .9; relv = 0.; felpa = 0.;
  if (M == 0) { float g = tn(q * 420.), m = tn(q * 60.); c *= .95 + .07 * g * k + .05 * m; rugo = .60; relv = g * .00008; felpa = .22;
    if (vPb.z > uBoca.z && abs(vPb.x) < uBoca.y * 1.25) { float u = vPb.x / uBoca.y, y = vPb.y - uBoca.x - u * u * uBoca.w * .9, t = 1. - u * u, l = smoothstep(uBoca.w * 1.9 * t + .0006, uBoca.w * 1.2 * t, abs(y + uBoca.w * .25)) * step(0., t); c = mix(c, c * vec3(.86, .56, .52), l * .75); c = mix(c, c * vec3(.30, .16, .14), exp(-pow(y / .0011, 2.)) * smoothstep(1.15, .75, abs(u))); rugo = mix(rugo, .42, l); }
    float t = (abs(vPb.x) - uSobr.x) / (uSobr.y - uSobr.x); if (vPb.z > uSobr.w && t > -.1 && t < 1.1) { float y = vPb.y - uSobr.z - .0062 * sin(.55 + clamp(t, 0., 1.) * 2.1), e = .0046 * (1.05 - t * .72); float f = smoothstep(e, e * .35, abs(y) + tn(vec2(vPb.x * 900. + y * 700., y * 260.)) * .0022) * smoothstep(-.1, .06, t) * smoothstep(1.1, .9, t); c = mix(c, uCorSobr, f * .9); } }
  else if (M == 1) { vec2 t = trama(q, 1150.); c *= uPano * (.80 + .34 * t.x) * (.86 + .24 * t.y); relv = t.x * .00055 * k; rugo = .96; felpa = .35; }
  else if (M == 2) { float s = tn(vec2(q.x * 420., q.y * 16.)) * .6 + tn(vec2(q.x * 1100., q.y * 30.)) * .4 * k + .2 * (1. - k); c *= uPelo * (.50 + .92 * s); relv = s * .0011 * k; rugo = .52; felpa = .5; }
  else if (M == 3) { float g = tn(q * 330.) * .5 + tn(q * 90.) * .5; c *= .74 + .5 * g; relv = g * .0006 * k; rugo = .66; }
  else if (M == 4) { vec2 d = vec2(vPb.x - uOlho.x * sign(vPb.x), vPb.y - uOlho.y) / uOlho.w, e = d - uOlha; float R = length(e), I = uGota, a = atan(e.y, e.x); vec3 w = c * mix(vec3(.94, .86, .82), vec3(1.), smoothstep(1., .4, abs(d.x))); vec3 i = uIris * (.55 + .75 * tn(vec2(a * 7., R * 5.))) * (1.25 - .7 * smoothstep(.0, I, R) + .5 * smoothstep(.1, -.4, e.y)); i = mix(vec3(.012), i, smoothstep(I * .42, I * .48, R)); i *= 1. - .75 * smoothstep(I * .82, I, R); c = mix(i, w, smoothstep(I - .02, I + .05, R)); c *= 1. - .55 * smoothstep(-.05, .62, d.y); c += smoothstep(.13, .07, length(e - vec2(-.17, .20))) * .85 + smoothstep(.07, .03, length(e - vec2(.16, -.15))) * .25; float s = d.y - mix(1.4, -.75, uPisca); c = mix(c, mix(uPelo * vec3(.05, .03, .02), vec3(.42, .24, .16), smoothstep(.0, .22, s)), smoothstep(-.06, .0, s)); rugo = mix(.18, .7, smoothstep(-.06, 0., s)); }
  else if (M == 5) { rugo = .34; }
  else if (M == 6) { float s = tn(vec2(q.x * 380., q.y * 95.)) * .6 + tn(vec2(q.x * 900., q.y * 240.)) * .4 * k + .2 * (1. - k); c *= uPelo * (.52 + .92 * s); relv = s * .0016 * k; rugo = .92; felpa = 1.1; }
  else if (M == 7) { float s = tn(vec2(q.x * 210., q.y * 38.)) * .65 + tn(q * 520.) * .35; c *= uPelo * (.50 + .95 * s); relv = s * .0020 * k; rugo = .95; }
  else if (M == 8) { float s = tn(q * 190.); c *= uPano * (.72 + .5 * s); relv = s * .0006 * k; rugo = .74; felpa = .5; }
  else { float s = tn(q * 110.) * .6 + tn(q * 420.) * .4; c *= uPelo * (.74 + .46 * s); relv = s * .0008 * k; rugo = .58; }
  diffuseColor.rgb = c; }`;
function material(rosto, o = {}) {
  const u = { uOlho: { value: new T.Vector4(...rosto.olho) }, uBoca: { value: new T.Vector4(...rosto.boca) }, uSobr: { value: new T.Vector4(rosto.sobr[0], rosto.sobr[1], rosto.sobr[2], rosto.sobr[4] ?? 9) }, uIris: { value: new T.Color(o.iris || rosto.iris) }, uPano: { value: new T.Color(...(o.pano || [1, 1, 1])) }, uPelo: { value: new T.Color(...(o.pelo || [1, 1, 1])) }, uCorSobr: { value: new T.Color(o.sobr || '#2a1c14') }, uOlha: { value: new T.Vector2() }, uPisca: { value: 0 }, uGota: { value: rosto.sobr[4] > 1 ? .66 : .57 } };
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }); m.customProgramCacheKey = () => 'gente'; m.userData.u = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPb, vNb; flat varying float vMat;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPb = position; vNb = normal; vMat = color.a * 15.;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + CORTE).replace('#include <color_fragment>', '#include <color_fragment>\n' + PINTA).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rugo;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (relv > 0.) normal = amassaN(-vViewPosition, normal, relv);')
      .replace('#include <opaque_fragment>', '{ float g = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 2.5); outgoingLight += diffuseColor.rgb * g * felpa * .55; }\n#include <opaque_fragment>'); };
  return m;
}
async function abre() {
  const b = await (await fetch(new URL('../arte/gente.bin', import.meta.url))).arrayBuffer(), n = new DataView(b).getUint32(0, true), dir = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), z = 4 + n, M = {};
  for (const d of dir) { d.geo = d.lods.map(l => { const g = new T.BufferGeometry(), p = new Uint16Array(b, z + l.p, l.n * 3), P = new Float32Array(l.n * 3), c = new Uint8Array(b, z + l.c, l.n * 4), C = new Float32Array(l.n * 4); for (let i = 0; i < p.length; i++) P[i] = l.mi[i % 3] + p[i] / 65535 * (l.ma[i % 3] - l.mi[i % 3]); for (let i = 0; i < C.length; i++) C[i] = i % 4 === 3 ? c[i] / 255 : (c[i] / 255) ** 2;
      g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, z + l.N, l.n * 3), 3, true)); g.setAttribute('color', new T.BufferAttribute(C, 4)); g.setAttribute('skinIndex', new T.BufferAttribute(new Uint8Array(b, z + l.s, l.n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Uint8Array(b, z + l.w, l.n * 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b, z + l.i, l.t), 1)); return g; }); M[d.nome] = d; }
  return M;
}
class Morador {
  constructor(d, o) {
    const mat = material(d.rosto, o), ossos = criaOssos(d.ossos), malha = new T.SkinnedMesh(d.geo[0], mat), esq = new T.Skeleton(Object.keys(d.ossos).map(n => ossos[n])); malha.add(ossos.quadril); malha.updateMatrixWorld(true); malha.bind(esq); malha.receiveShadow = true;
    this.e = new Elfa(malha, o.alto || d.corpo.total, d.corpo); this.u = mat.userData.u; malha.userData.ossos = ossos;
    const bola = new T.Sphere(new T.Vector3(0, d.corpo.total * .5, 0), d.corpo.total * .75); malha.boundingSphere = bola; malha.frustumCulled = true;
    this.geo = d.geo; this.malha = malha; this.o = o; this.R = o.R || .3; this.p = new T.Vector3(o.x, 0, o.z); this.giro = this.casa = o.giro || 0; this.vel = 0; this.i = 0; this.para = entre(0, 5); this.pisca = entre(1, 4); this.t = entre(0, 50); this.vira = 0; this.sobe = 0; this.aceno = 0; this.espera = 0; this.mimo = entre(3, 9); this.acum = 0; this.chao(); this.raiz = this.e.raiz;
  }
  chao() { this.p.y = this.o.y ?? altura(this.p.x, this.p.z) + (this.o.sobe || 0); }
  vive(dt, jog, d) {
    const o = this.o, s = (a, b, k) => a + (b - a) * (1 - Math.exp(-dt * k)), dx = jog.x - this.p.x, dz = jog.z - this.p.z, ve = d < 5.5; this.t += dt; let alvo = 0, quer = this.casa;
    if (o.rota) { if (this.para > 0) { this.para -= dt; quer = this.giro; } else { const a = o.rota[this.i], x = a[0] - this.p.x, z = a[1] - this.p.z, D = hypot(x, z); if (D < .35) { this.i = (this.i + 1) % o.rota.length; if (a[2]) this.para = a[2] * entre(.6, 1.4); quer = this.giro; } else { quer = atan2(x, z); alvo = d < 1.7 ? 0 : (o.passo || .95) * max(0, cos(ang(quer - this.giro))); } } }
    const chega = d < 2.6 && (!o.rota || alvo === 0 || d < 1.7); if (chega && !o.fixo) quer = atan2(dx, dz); if (!o.rota && !o.fixo) quer = this.casa + max(-.9, min(.9, chega ? ang(quer - this.casa) : 0));
    this.giro += ang(quer - this.giro) * (1 - Math.exp(-dt * 4)); this.vel = s(this.vel, alvo, 5); if (this.vel > .02) { this.p.x += sin(this.giro) * this.vel * dt; this.p.z += cos(this.giro) * this.vel * dt; this.chao(); }
    this.e.anima(dt, { vel: this.vel, noAr: false, vy: 0, giro: this.giro, senta: o.senta }); const B = this.e.ossos; this.raiz.position.copy(this.p); this.raiz.rotation.y = this.giro;
    // olha para quem chega, acena uma vez e volta ao que fazia
    const yw = ve ? ang(atan2(dx, dz) - this.giro) : sin(this.t * .31) * .35, a = abs(yw) < 1.5 ? max(-.95, min(.95, yw)) : 0; this.vira = s(this.vira, a * .85, 4); const cy = this.p.y + this.u.uOlho.value.y * this.e.escala + (o.senta ? -.4 : 0); this.sobe = s(this.sobe, ve ? max(-.45, min(.45, atan2(jog.y + 1.45 - cy, max(.6, d)))) : 0, 4); B.cabeca.rotation.y += this.vira * .7; B.pescoco.rotation.y += this.vira * .3; B.cabeca.rotation.x -= this.sobe * .8; B.cabeca.rotation.z += sin(this.t * .6) * .03;
    this.u.uOlha.value.set(max(-.22, min(.22, (a - this.vira) * .7)), max(-.16, min(.16, this.sobe * .25)));
    this.pisca -= dt; if (this.pisca < -.17) this.pisca = entre(1.6, 5); this.u.uPisca.value = this.pisca < 0 ? sin(-this.pisca / .17 * PI) : 0;
    this.espera -= dt; if (d < 3.4 && this.espera < 0 && abs(yw) < 1.2 && this.vel < .3) { this.aceno = 1.9; this.espera = 45; } const mistura = (n, x, y, z, k) => { const q = B[n].rotation; q.set(q.x + (x - q.x) * k, q.y + (y - q.y) * k, q.z + (z - q.z) * k); };
    if (this.aceno > 0) { this.aceno -= dt; const k = min(1, this.aceno * 4) * min(1, (1.9 - this.aceno) * 4); mistura('bracoD', -.35, 0, -1.25, k); mistura('antebracoD', -.5, 0, -.95 + sin(this.t * 11) * .28, k); B.cabeca.rotation.x += sin(min(1, 1.9 - this.aceno) * PI) * .16; }
    else if (!o.rota && !o.senta) { this.mimo -= dt; if (this.mimo < -2.6) this.mimo = entre(4, 11); if (this.mimo < 0) { const k = min(1, -this.mimo * 2.2) * min(1, (2.6 + this.mimo) * 2.2); mistura('bracoE', -.62, 0, -.42, k); mistura('antebracoE', -1.15 + sin(this.t * 3.4) * .12, 0, -.25, k); mistura('bracoD', -.5, 0, .40, k * .8); mistura('antebracoD', -1.0 + sin(this.t * 3.1 + 1) * .12, 0, .28, k * .8); B.cabeca.rotation.x += .22 * k; } }
  }
}
export function criaGente(cena) {
  const l = [], g = { l, pronta: null, empurra(p) { for (const m of l) { if (!m.raiz.visible) continue; const dx = p.x - m.p.x, dz = p.z - m.p.z, d = hypot(dx, dz), R = m.R + .27; if (d < R && d > .001 && abs(p.y - m.p.y) < 1.6) { p.x = m.p.x + dx / d * R; p.z = m.p.z + dz / d * R; } } },
    anima(dt, t, jog, olho) { let n = 0; for (const m of l) { const d = hypot(jog.x - m.p.x, jog.z - m.p.z), D = hypot(olho.x - m.p.x, olho.z - m.p.z); m.raiz.visible = D < LONGE; if (!m.raiz.visible) continue; const perto = D < PERTO; if (m.perto !== perto) { m.perto = perto; m.malha.geometry = m.geo[perto ? 0 : 1]; } m.acum += dt; if (D > 26 && (n++ + (t * 60 | 0)) % 3) continue; m.vive(min(.1, m.acum), jog, d); m.acum = 0; } } };
  // lugar de cada um: a partir do meio de uma barraca ou loja (a = para o lado, b = para a frente)
  const em = (lista, tipo, a, b, cx = 0, cz = 0, vira = 0) => { const [x, z] = lista.find(q => q[2] === tipo), gi = atan2(cx - x, cz - z); return { x: x + cos(gi) * a + sin(gi) * b, z: z - sin(gi) * a + cos(gi) * b, giro: gi + vira }; }, B = (t, a, b, v) => em(BARRACAS, t, a, b, CLAREIRA.x, CLAREIRA.z, v), Lj = (t, a, b, v) => em(LOJAS.concat(CASINHAS), t, a, b, 0, 0, v), roda = (cx, cz, R, n, sentido, pausa) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI * sentido; return [cx + cos(a) * R, cz + sin(a) * R, i % 3 ? 0 : pausa]; });
  const QUEM = [
    ['elfoAnciao', { ...B('velas', 0, -.35), sobe: .07 }], ['elfaTecela', { ...B('tecidos', 0, -.25), sobe: .06 }], ['elfaTecela', { ...B('paes', 0, -.25), sobe: .06, alto: 1.68, pano: [1.35, .92, .72], pelo: [1.9, 1.25, .8], iris: '#7a5a34', sobr: '#5a3a22' }], ['elfoFerreiro', { ...B('ceramica', 0, -.2), sobe: .06, alto: 1.80, pano: [1.1, 1.15, 1.25], pelo: [2.4, 1.8, 1.3], sobr: '#4a3220' }],
    ['raposa', { ...B('frutas', 2.35, 1.5, -.3), R: .26 }], ['raposa', { ...B('flores', 2.2, 1.55, -.2), alto: 1.02, pelo: [.85, .92, 1.05], pano: [1.5, .8, .75], R: .25 }], ['galhinho', { ...B('brinquedos', -1.0, 1.75, .15), R: .24 }], ['cogumelo', { ...B('pocoes', 1.2, 2.35, -.2), R: .26 }],
    ['cogumelo', { rota: roda(CLAREIRA.x, CLAREIRA.z, 4.9, 12, 1, 5), passo: .55, alto: .7, pelo: [1.05, 1.5, 1.2], R: .24 }], ['elfaTecela', { rota: roda(CLAREIRA.x, CLAREIRA.z, 5.5, 10, -1, 7), passo: .9, alto: 1.66, pano: [.95, 1.0, 1.55], pelo: [2.6, 1.9, 1.1], iris: '#5f7f8f', sobr: '#6a4a2a' }],
    // vilarejo
    ['elfoFerreiro', { ...Lj('ferraria', 1.25, 2.15), alto: 1.78 }], ['elfaTecela', { ...Lj('tecelaria', .95, 3.15, -.25), alto: 1.67, pano: [1.25, .8, .95], iris: '#7a5a34' }], ['elfoAnciao', { ...Lj('livraria', .35, 2.75, .2), alto: 1.72, pano: [1.35, 1.0, .75] }], ['cogumelo', { ...Lj('toca', .7, 3.4, .3), pelo: [.9, .95, .8] }], ['galhinho', { x: -6.9, z: 7.4, giro: 1.0, alto: 1.0, R: .24 }], ['raposa', { rota: [[5.5, 1.2, 4], [10, .7], [15.2, .9, 5], [10, .3], [5.6, -.4], [4.1, -3.9, 3], [5.6, -.4]], passo: .95, R: .26, pano: [.9, 1.0, 1.4] }], ['elfoFerreiro', { rota: [[-5.6, .3, 5], [-10, -.3], [-16.2, -.5, 5], [-10, -.8], [-5.7, -.8], [-4.4, -3.8, 4], [-5.7, -.8]], alto: 1.74, pano: [.8, 1.05, .95], pelo: [3.4, 2.3, 1.4], iris: '#55708a', sobr: '#6a4c30' }], ['cogumelo', { rota: [[1.2, -5.6, 4], [1.0, -12], [.6, -20, 6], [.4, -12]], passo: .55, alto: .82, pelo: [1.0, 1.7, 1.9] }],
  ];
  g.pronta = abre().then(M => { for (const [n, o] of QUEM) { if (o.rota) [o.x, o.z] = o.rota[0]; const m = new Morador(M[n], o); l.push(m); cena.add(m.raiz); } }).catch(e => console.warn('moradores não carregaram', e));
  return g;
}
