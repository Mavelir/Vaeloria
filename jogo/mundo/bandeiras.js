// Bandeiras do vilarejo: pano bordado com franja e borla em mastro de bronze, e a flâmula vermelha em poste de madeira.
// O vento é calculado na placa de vídeo: a ponta de cima fica presa, a rajada desce pelo pano e a borla responde com atraso.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { relevo } from '../efeitos.js';
import { U } from './blocos.js';
import { dado, altura } from './terreno.js';
import { galho, espiral } from './formas.js';
const { sin, cos, PI, abs, max, min, hypot, atan2 } = Math, TAU = PI * 2, V = (x, y, z) => new T.Vector3(x, y, z);
export const PANOS = []; // onde estão, para o som do tecido

// ---------- desenho do bordado: o mesmo traço vira cor, relevo e brilho do fio de ouro ----------
function bordado(w, h, cor, desenha) {
  const faz = modo => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), r = dado(97);
    if (modo === 0) { const g = x.createLinearGradient(0, 0, 0, h), a = new T.Color(cor), t = (k, q) => '#' + a.clone().multiplyScalar(k).lerp(new T.Color('#2a1c14'), q).getHexString(); g.addColorStop(0, t(.42, .18)); g.addColorStop(.07, t(.86, .05)); g.addColorStop(.55, t(1.05, 0)); g.addColorStop(.86, t(.82, .06)); g.addColorStop(1, t(.52, .22)); x.fillStyle = g; x.fillRect(0, 0, w, h); for (const [a0, b0] of [[0, w * .09], [w, w * .91]]) { const s = x.createLinearGradient(a0, 0, b0, 0); s.addColorStop(0, 'rgba(18,8,6,.42)'); s.addColorStop(1, 'rgba(18,8,6,0)'); x.fillStyle = s; x.fillRect(0, 0, w, h); } for (let i = 0; i < 260; i++) { x.fillStyle = r() < .5 ? 'rgba(255,235,210,.035)' : 'rgba(20,6,10,.05)'; x.beginPath(); x.ellipse(r() * w, r() * h, 8 + r() * 46, 14 + r() * 80, 0, 0, 7); x.fill(); } for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(70,46,24,.10)'; x.beginPath(); x.ellipse(r() * w, h - r() ** 2 * h * .16, 4 + r() * 20, 3 + r() * 12, 0, 0, 7); x.fill(); } }
    else { x.fillStyle = modo === 1 ? '#565656' : 'rgb(255,214,0)'; x.fillRect(0, 0, w, h); if (modo === 1) { for (let y = 0; y < h; y += 4) { x.fillStyle = y % 8 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.12)'; x.fillRect(0, y, w, 2); } for (let q = 0; q < w; q += 4) { x.fillStyle = q % 8 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)'; x.fillRect(q, 0, 2, h); } } }
    x.lineCap = x.lineJoin = 'round'; const P = { x, modo, r,
      traco(f, l, cheio) { const vai = (e, c, dx = 0, dy = 0) => { x.save(); x.translate(dx, dy); x.beginPath(); f(x); x.lineWidth = l * e; x.strokeStyle = c; x.stroke(); if (cheio) { x.fillStyle = c; x.fill(); } x.restore(); };
        if (modo === 0) { vai(1.5, 'rgba(14,5,2,.42)', 1.5, 2.5); vai(1, '#8a5d22'); vai(.72, '#b98a3c'); vai(.30, '#efd08a', -.5, -.8); } else if (modo === 1) { vai(1.5, '#303030'); vai(1, '#a8a8a8'); vai(.55, '#f4f4f4'); } else vai(1, 'rgb(255,86,138)'); },
      petala(px, py, a, L, W, nerv = 1) { x.save(); x.translate(px, py); x.rotate(a); const f = x => { x.moveTo(0, 0); x.bezierCurveTo(W, -L * .28, W * .92, -L * .72, 0, -L); x.bezierCurveTo(-W * .92, -L * .72, -W, -L * .28, 0, 0); x.closePath(); }; x.beginPath(); f(x); x.fillStyle = modo === 0 ? '#a87a34' : modo === 1 ? '#9a9a9a' : 'rgb(255,96,128)'; x.fill(); if (modo < 2) { x.save(); x.clip(); for (let i = -9; i < 10; i++) { x.beginPath(); x.moveTo(i * W * .11, 0); x.quadraticCurveTo(i * W * .17, -L * .5, i * W * .02, -L); x.lineWidth = 1.6; x.strokeStyle = modo === 0 ? (i % 2 ? 'rgba(236,204,132,.55)' : 'rgba(92,56,16,.40)') : i % 2 ? '#e4e4e4' : '#707070'; x.stroke(); } x.restore(); } P.traco(f, 4.2); if (nerv) P.traco(x => { x.moveTo(0, -L * .08); x.lineTo(0, -L * .62); }, 2.2); x.restore(); },
      voluta(px, py, R, voltas, a0, s = 1, l = 5) { P.traco(x => { for (let i = 0; i <= 44; i++) { const k = i / 44, a = a0 + s * k * voltas * TAU, q = R * (1 - k * .86); x.lineTo(px + cos(a) * q, py + sin(a) * q); } }, l); },
      folha(px, py, a, L) { P.petala(px, py, a, L, L * .30, 0); } };
    desenha(P, w, h); return c; };
  const t = c => { const k = new T.CanvasTexture(c); k.anisotropy = 8; return k; }, [c, a, o] = [0, 1, 2].map(faz), map = t(c), orm = t(o), alt = t(a); map.colorSpace = T.SRGBColorSpace; const normalMap = relevo(alt, 2.6); normalMap.wrapS = normalMap.wrapT = T.ClampToEdgeWrapping; normalMap.anisotropy = 8; return { map, normalMap, roughnessMap: orm, metalnessMap: orm };
}
// trança dourada correndo por um caminho fechado de pontos
function tranca(P, pts, d) {
  const l = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], L = hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / 3), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; for (let k = 0; k < n; k++) l.push([p[0] + ux * L * k / n, p[1] + uy * L * k / n, -uy, ux]); });
  const voltas = Math.round(l.length * 3 / 26); for (const f of [0, PI]) P.traco(x => { l.forEach(([a, b, nx, ny], i) => { const o = sin(i / l.length * voltas * TAU + f) * d; x.lineTo(a + nx * o, b + ny * o); }); x.closePath(); }, 4.6);
  for (const o of [-d - 8, d + 8]) P.traco(x => { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length; pts.forEach(p => x.lineTo(p[0] - Math.sign(p[0] - cx || 0) * o, p[1] - Math.sign(p[1] - cy) * o)); x.closePath(); }, 2.6);
}
const lotus = folhinhas => (P, w, h) => {
  const X = w / 2; tranca(P, [[34, 38], [w - 34, 38], [w - 34, h - 36], [34, h - 36]], 7);
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const cx = sx > 0 ? 98 : w - 98, cy = sy > 0 ? 104 : h - 122; P.voluta(cx, cy, 30, 1.35, sx > 0 ? PI : 0, sx * sy, 4.6); P.traco(x => { x.moveTo(cx - sx * 30, cy); x.bezierCurveTo(cx - sx * 32, cy + sy * 46, cx - sx * 20, cy + sy * 72, cx - sx * 34, cy + sy * 104); }, 4); P.traco(x => { x.moveTo(cx, cy - sy * 28); x.bezierCurveTo(cx + sx * 40, cy - sy * 34, cx + sx * 62, cy - sy * 20, cx + sx * 88, cy - sy * 34); }, 4); P.folha(cx + sx * 34, cy + sy * 30, sx * sy * 2.3 - (sy > 0 ? 0 : PI) * 0, 26); }
  // haste e volutas com folhas
  const Y = h * .43; P.traco(x => { x.moveTo(X, Y); x.lineTo(X, h * .735); }, 7); for (const s of [-1, 1]) { P.traco(x => { x.moveTo(X, h * .70); x.bezierCurveTo(X + s * 30, h * .66, X + s * 98, h * .665, X + s * 104, h * .60); }, 5); P.voluta(X + s * 78, h * .598, 26, 1.3, s > 0 ? 0 : PI, -s, 5); P.traco(x => { x.moveTo(X, h * .60); x.bezierCurveTo(X + s * 22, h * .565, X + s * 62, h * .56, X + s * 70, h * .52); }, 4.4); P.voluta(X + s * 54, h * .518, 16, 1.2, s > 0 ? 0 : PI, -s, 4); P.folha(X + s * 44, h * .672, s * 2.1, 44); P.folha(X + s * 96, h * .642, s * 1.1, 40); P.folha(X + s * 26, h * .578, s * 2.0, 32); P.folha(X + s * 16, h * .70, s * 2.6, 40); }
  // a flor: pétalas de trás para a frente
  for (const [a, L, W] of [[-1.45, 112, 26], [1.45, 112, 26], [-1.08, 128, 34], [1.08, 128, 34], [-.68, 142, 40], [.68, 142, 40], [-.33, 152, 42], [.33, 152, 42], [0, 160, 44], [-.95, 84, 24], [.95, 84, 24], [-.42, 92, 30], [.42, 92, 30], [0, 100, 32]]) P.petala(X, Y, a, L, W); P.traco(x => { x.ellipse(X, Y + 4, 30, 11, 0, 0, TAU); }, 4, true);
  if (folhinhas) for (const a of [-.62, 0, .62]) P.folha(X + sin(a) * 26, h * .235 - cos(a) * 8, a, 46); else for (const s of [-1, 0, 1]) P.traco(x => { x.ellipse(X + s * 26, h * .235 + abs(s) * 10, 5, 8, 0, 0, TAU); }, 3, true);
  // florzinha de baixo
  const y = h * .825; for (const a of [-1.15, 1.15, -.6, .6, 0]) P.petala(X, y, a, a ? 38 : 48, 12, 0); for (const s of [-1, 1]) P.voluta(X + s * 26, y + 16, 14, 1.2, s > 0 ? PI : 0, s, 3.6);
};
const caracol = (P, w, h) => { const e = (a, b) => [a, b]; const A = e(30, 28), B = e(w - 30, 28), C = e(w / 2, h - 62); tranca(P, [A, B, C], 6); P.voluta(w / 2, h * .33, 74, 2.6, .5, 1, 9); for (const s of [-1, 1]) { P.voluta(w / 2 + s * 122, h * .185, 24, 1.3, s > 0 ? PI : 0, s, 4.4); P.traco(x => { x.moveTo(w / 2 + s * 98, h * .185); x.bezierCurveTo(w / 2 + s * 90, h * .27, w / 2 + s * 112, h * .30, w / 2 + s * 88, h * .37); }, 4); P.folha(w / 2 + s * 96, h * .285, s * 2.4, 34); P.voluta(w / 2 + s * 20, h * .60, 15, 1.2, s > 0 ? PI : 0, s, 3.8); } P.folha(w / 2, h * .70, PI, 56); P.traco(x => { x.moveTo(w / 2, h * .47); x.lineTo(w / 2, h * .70); }, 4); };

// ---------- vento ----------
const VENTO = `
attribute vec2 aS; uniform float uT; uniform vec3 uMed;
float rajB(float t){ return clamp(.34 + .30 * sin(t * .37) + .22 * sin(t * .83 + 1.7) + .16 * sin(t * 1.93 + .6), .03, 1.); }
vec3 ondaB(vec2 q, float t){ float s = q.y, g = rajB(t - s * .55), k = pow(s, 1.35); if (uMed.z < .9) { float pr = 1. - s * s * s; k *= pr; s *= pr; } /* a flâmula é presa também na ponta */ float z = k * (.02 + .30 * g * uMed.z) + s * (.018 + .055 * g) * sin(s * 6.5 - t * (2.1 + .9 * sin(t * .05)) + q.x * 2.2) + s * .022 * sin(q.x * 8. + t * 1.35 - s * 3.) + (.006 + .020 * s) * sin(q.x * 17. + s * 2.); return vec3(s * .045 * g * sin(t * .93 + s * 2.), k * .10 * g * g * uMed.z, z); }`;
const poeVento = (m, chave, borla) => { m.customProgramCacheKey = () => 'bandeira' + chave + (borla ? 'b' : ''); const cola = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { cola?.(s, r); Object.assign(s.uniforms, { uT: U.uT, uMed: m.userData.med, uPivo: m.userData.pivo });
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vS; uniform vec3 uPivo;' + VENTO).replace('#include <begin_vertex>', `#include <begin_vertex>
 vS = aS; vec3 raizB = modelMatrix[3].xyz;
 #ifdef USE_INSTANCING
  raizB = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz;
 #endif
 float tB = uT + raizB.x * 1.37 + raizB.z * .81;
 ${borla ? `{ vec3 d = position - uPivo; float a = clamp((ondaB(vec2(.5, 1.), tB - .42).z - .05) * 1.5 + .07 * sin(tB * 2.7), -.55, .55), b = clamp(ondaB(vec2(.5, 1.), tB - .3).x * 3., -.4, .4); d.yz = mat2(cos(a), -sin(a), sin(a), cos(a)) * d.yz; d.xy = mat2(cos(b), sin(b), -sin(b), cos(b)) * d.xy; transformed = uPivo + ondaB(vec2(.5, 1.), tB) + d; }` : 'transformed += ondaB(aS, tB);'}`);
  if (!borla) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
 { vec3 rB = modelMatrix[3].xyz;
 #ifdef USE_INSTANCING
  rB = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.)).xyz;
 #endif
 float t = uT + rB.x * 1.37 + rB.z * .81; vec3 o = ondaB(aS, t), a = vec3(uMed.x * .03, 0., 0.) + ondaB(aS + vec2(.03, 0.), t) - o, b = vec3(0., -uMed.y * .03, 0.) + ondaB(aS + vec2(0., .03), t) - o; objectNormal = normalize(cross(b, a)); }`); }; return m; };

// frente bordada; atrás, pano liso com a costura pontilhada
function matPanoB(cor, tex, med, chave) {
  const m = new T.MeshStandardMaterial({ ...tex, roughness: 1, metalness: 1, side: T.DoubleSide, normalScale: new T.Vector2(.9, .9) }); m.userData.med = med; m.userData.pivo = { value: V(0, 0, 0) }; m.userData.solto = 1; const uCor = { value: new T.Color(cor) };
  m.onBeforeCompile = s => { s.uniforms.uCor = uCor; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vS; uniform vec3 uCor; float hB(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); } float nB(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hB(i), hB(i + vec2(1., 0.)), f.x), mix(hB(i + vec2(0., 1.)), hB(i + 1.), f.x), f.y); }')
    .replace('#include <map_fragment>', `#include <map_fragment>
 float liso = 0.; { float bo = min(min(vS.x, 1. - vS.x), (1. - vS.y) * 1.4); if (!gl_FrontFacing) { liso = 1.; vec3 c = uCor * (.55 + .30 * nB(vS * vec2(5., 9.)) + .10 * nB(vS * vec2(90., 160.))); c *= .72 + .28 * smoothstep(0., .02, bo - .035); float linha = 1. - smoothstep(.0022, .0048, abs(bo - .062)), tr = step(.42, fract((abs(dFdx(bo)) > -1. ? (vS.x + vS.y * 2.) : 0.) * 26.)); c = mix(c, uCor * 1.6 + .10, linha * tr * .75); diffuseColor.rgb = c; } }
 { vec2 q = vS * uMed2 * 620.; vec2 w = fwidth(q); float k = 1. - smoothstep(.8, 2.6, max(w.x, w.y)); diffuseColor.rgb *= 1. + k * (.10 * sin(q.x) * sin(q.y) + .06 * sin(q.x + q.y)); }`.replace('uMed2', `vec2(${med.value.x.toFixed(3)}, ${med.value.y.toFixed(3)})`))
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .90, liso);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n float ouroB = metalnessFactor; metalnessFactor = mix(metalnessFactor, 0., liso);')
    .replace('#include <opaque_fragment>', `{ vec3 v = normalize(vViewPosition); float g = pow(1. - saturate(abs(dot(normal, v))), 3.); outgoingLight += diffuseColor.rgb * (1. - ouroB) * g * .35; /* penugem */ outgoingLight += diffuseColor.rgb * ouroB * (1. - liso) * .30; }\n#include <opaque_fragment>`); };
  return poeVento(m, chave);
}
const sombra = (med, pivo, borla) => { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); m.userData.med = med; m.userData.pivo = pivo || { value: V(0, 0, 0) }; return poeVento(m, 'som', borla); };
const grade = (na, nb, f, uvDe) => { const p = [], u = [], s = [], id = []; for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { const q = f(i / na, j / nb); p.push(q[0], q[1], q[2] || 0); u.push(...(uvDe ? uvDe(q) : [i / na, 1 - j / nb])); s.push(i / na, q[3] ?? j / nb); if (i < na && j < nb) { const k = j * (na + 1) + i; id.push(k, k + na + 1, k + 1, k + 1, k + na + 1, k + na + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('aS', new T.Float32BufferAttribute(s, 2)); g.setIndex(id); g.computeVertexNormals(); g.computeBoundingSphere(); g.boundingSphere.radius += .5; return g; };

// ---------- peças ----------
const LARG = .86, ALT = 1.42, BICO = .30, TOPO = 2.66;
let feito; function pecasB() {
  if (feito) return feito; const med = { value: V(LARG, ALT + BICO * .6, 1) }, fundo = u => ALT + BICO * (1 - abs(u * 2 - 1));
  const pano = grade(14, 28, (u, v) => [(u - .5) * LARG, TOPO - v * fundo(u), 0]), franja = grade(14, 2, (u, v) => [(u - .5) * LARG, TOPO - fundo(u) + .012 - v * .115, 0, 1 + v * .07]);
  const cf = document.createElement('canvas'); cf.width = 512; cf.height = 64; { const x = cf.getContext('2d'), r = dado(5); for (let i = 0; i < 118; i++) { const a = (i + .5) / 118 * 512, L = 50 + r() * 13, c = 90 + r() * 60; x.strokeStyle = `rgb(${c + 72 | 0},${c + 22 | 0},${c * .42 | 0})`; x.lineWidth = 3.1; x.beginPath(); x.moveTo(a, 0); x.quadraticCurveTo(a + r() * 4 - 2, L * .5, a + r() * 6 - 3, L); x.stroke(); } x.fillStyle = '#a67a34'; x.fillRect(0, 0, 512, 9); } const tf = new T.CanvasTexture(cf); tf.colorSpace = T.SRGBColorSpace; tf.anisotropy = 8; const mFranja = new T.MeshStandardMaterial({ map: tf, alphaTest: .45, side: T.DoubleSide, roughness: .55, metalness: .25 }); mFranja.userData = { med, pivo: { value: V(0, 0, 0) }, solto: 1 }; poeVento(mFranja, 'fr');
  // borla: nó, colar e saia de fios; gira a partir do topo
  const pivo = { value: V(0, TOPO - ALT - BICO, 0) }, y = pivo.value.y, saia = new T.CylinderGeometry(.026, .044, .15, 22, 3, true), ps = saia.attributes.position; for (let i = 0; i < ps.count; i++) { const k = 1 + (i % 2 ? .10 : -.10); ps.setXYZ(i, ps.getX(i) * k, ps.getY(i) - (i % 3) * .004, ps.getZ(i) * k); }
  const borla = mergeGeometries([new T.CylinderGeometry(.006, .006, .06, 6).translate(0, y - .02, 0), new T.SphereGeometry(.030, 14, 10).translate(0, y - .072, 0), new T.TorusGeometry(.024, .008, 8, 16).rotateX(PI / 2).translate(0, y - .100, 0), saia.translate(0, y - .178, 0), new T.CircleGeometry(.040, 16).rotateX(PI / 2).translate(0, y - .240, 0)].map(g => { const q = g.toNonIndexed(); q.deleteAttribute('uv'); return q; })); borla.computeVertexNormals(); borla.setAttribute('aS', new T.Float32BufferAttribute(new Float32Array(borla.attributes.position.count * 2), 2)); const mBorla = new T.MeshStandardMaterial({ color: '#b08438', roughness: .5, metalness: .3, side: T.DoubleSide }); mBorla.userData = { med, pivo, solto: 1 }; poeVento(mBorla, 'bo', true);
  const mBronze = new T.MeshStandardMaterial({ color: '#8d6a3c', metalness: .55, roughness: .42, flatShading: true }), mCouro = new T.MeshStandardMaterial({ color: '#5a3520', roughness: .8 }), mFerro = new T.MeshStandardMaterial({ color: '#4a4744', metalness: .5, roughness: .55 });
  return feito = { med, pano, franja, mFranja, borla, mBorla, mBronze, mCouro, mFerro, sPano: sombra(med), sBorla: sombra(med, pivo, true) };
}
const mats = {}; const matDe = (cor, folhinhas) => mats[cor + folhinhas] ||= matPanoB(cor, bordado(512, 1024, cor, lotus(folhinhas)), pecasB().med, 'pano');

// mastro de bronze em arco com a barra atravessada; jeito 0 termina em caracol, jeito 1 tem um S na junta e bolas nas pontas
export function estandarte(pai, { peca }, cor, jeito) {
  const F = pecasB(), B = F.mBronze, y = TOPO + .06, fac = (pts, a, b, seg) => galho(pts, a, b, 6, seg);
  peca(fac([[-.66, -.4, 0], [-.68, .9, 0], [-.66, 2.0, 0], [-.60, 2.72, 0], [-.36, 3.10, 0], [.02, 3.20, 0], [.34, 3.08, 0]], .048, .026, 22), B, 0, 0, 0, pai);
  peca(espiral(.15, 1.5, .022, 40), B, .36, 2.955, 0, pai); peca(new T.CylinderGeometry(.075, .105, .12, 6), B, -.665, .05, 0, pai); peca(new T.CylinderGeometry(.062, .075, .05, 6), B, -.67, .135, 0, pai);
  for (const [q, a] of [[.62, 0], [1.32, .02], [1.95, .02]]) { peca(new T.CylinderGeometry(.054, .056, .10, 14), F.mCouro, -.675 + a * .5, q, 0, pai, false); for (const s of [-.052, .052]) peca(new T.CylinderGeometry(.058, .058, .014, 6), B, -.675 + a * .5, q + s, 0, pai, false); }
  // barra, bolas e as tiras de couro que penduram no arco
  peca(new T.CylinderGeometry(.020, .020, 1.12, 8).rotateZ(PI / 2), B, .02, y, 0, pai); for (const s of [-1, 1]) { peca(new T.SphereGeometry(jeito ? .042 : .030, 12, 8), B, .02 + s * .57, y, 0, pai, false); peca(new T.CylinderGeometry(.030, .030, .02, 8).rotateZ(PI / 2), B, .02 + s * .535, y, 0, pai, false); }
  for (const x of [-.27, .29]) { const alto = 3.10 - y; peca(new T.BoxGeometry(.05, alto, .012), F.mCouro, x, y + alto / 2, .026, pai, false); peca(new T.BoxGeometry(.05, alto, .012), F.mCouro, x, y + alto / 2, -.026, pai, false); peca(new T.TorusGeometry(.030, .009, 6, 14).rotateY(PI / 2), F.mCouro, x, y, 0, pai, false); peca(new T.BoxGeometry(.062, .044, .010), B, x, y + alto * .45, .036, pai, false); peca(new T.BoxGeometry(.036, .020, .012), F.mCouro, x, y + alto * .45, .037, pai, false); }
  for (let i = 0; i < 7; i++) peca(new T.TorusGeometry(.027, .005, 5, 12).rotateY(PI / 2), B, -.38 + i * .127, y, 0, pai, false);
  if (jeito) { peca(espiral(.12, 1.35, .018, 34), B, -.80, 2.50, 0, pai); const s2 = espiral(.09, 1.3, .016, 30).rotateZ(PI); peca(s2, B, -.80, 2.76, 0, pai, false); }
  const solta = (g, m, d, z = 0) => { const k = new T.Mesh(g, m); k.position.z = z; k.castShadow = k.receiveShadow = true; k.customDepthMaterial = d; k.userData.solto = 1; pai.add(k); return k; }; solta(F.pano, matDe(cor, jeito), F.sPano); solta(F.franja, F.mFranja, F.sPano); solta(F.borla, F.mBorla, F.sBorla); pai.updateWorldMatrix(true, false); PANOS.push(pai.localToWorld(V(0, 1.9, 0)));
}

// ---------- flâmula vermelha no poste de madeira, com a lanterna na ponta ----------
const FL = .78, FA = .98, FY = 2.40; let flam;
export function flamulas(k, postes, { peca, mViga, lanterna, janelas, solido }) {
  if (!flam) { const med = { value: V(FL, FA, .42) }, m = matPanoB('#a32a26', bordado(512, 640, '#a32a26', caracol), med, 'flam'); const g = grade(12, 18, (u, v) => { const w = 1 - v * .93; return [(u - .5) * FL * w, FY - v * FA, 0]; }, q => [q[0] / FL + .5, 1 - (FY - q[1]) / FA]); flam = { med, m, g, s: sombra(med) }; }
  const F = pecasB(), lista = [];
  for (const [x, z, gi] of postes) { const g = new T.Group(); g.position.set(x, altura(x, z), z); g.rotation.y = gi; k.add(g); g.updateMatrixWorld(true); solido(x, z, .11, 99);
    peca(galho([[-.03, -.4, 0], [.02, .7, 0], [-.02, 1.6, 0], [0, 2.62, 0]], .062, .046, 9, 8), mViga, 0, 0, -.09, g); peca(new T.CylinderGeometry(.030, .034, .94, 8).rotateZ(PI / 2), mViga, 0, FY + .055, 0, g); for (const s of [-1, 1]) peca(new T.CylinderGeometry(.038, .038, .03, 8).rotateZ(PI / 2), F.mFerro, s * .455, FY + .055, 0, g, false);
    for (const [q, r] of [[FY + .055, .064], [FY + .17, .060], [.30, .074]]) peca(new T.CylinderGeometry(r, r, .045, 12), F.mFerro, 0, q, -.09, g, false); peca(new T.BoxGeometry(.07, .05, .14), F.mFerro, 0, FY + .055, -.045, g, false);
    peca(new T.ConeGeometry(.052, .10, 8), F.mBronze, 0, 2.66, -.09, g, false); peca(espiral(.13, 1.6, .020, 40), F.mBronze, 0, 2.84, -.09, g);
    for (let i = 0; i < 4; i++) peca(new T.CylinderGeometry(.040, .040, .075, 14, 1, true), flam.liso ||= new T.MeshStandardMaterial({ color: '#8f2723', roughness: .9, side: T.DoubleSide }), -.30 + i * .20, FY + .052, 0, g, false).rotation.z = PI / 2;
    // ilhós, dois elos e a lanterna
    const p = FY - FA; peca(new T.TorusGeometry(.022, .007, 6, 14), F.mBronze, 0, p + .030, .02, g, false); peca(new T.TorusGeometry(.018, .004, 5, 10).scale(.7, 1.2, 1).rotateY(PI / 2), F.mFerro, 0, p - .002, .02, g, false); peca(new T.TorusGeometry(.018, .004, 5, 10).scale(.7, 1.2, 1), F.mFerro, 0, p - .034, .02, g, false); lanterna(0, p - .385, .02, g, 1.05); janelas.push(g.localToWorld(V(0, p - .385, .08))); lista.push(g.matrixWorld.clone()); PANOS.push(g.localToWorld(V(0, 2, 0)));
  }
  const I = new T.InstancedMesh(flam.g, flam.m, lista.length); lista.forEach((m, i) => I.setMatrixAt(i, m)); I.computeBoundingSphere(); I.castShadow = I.receiveShadow = true; I.customDepthMaterial = flam.s; I.userData.solto = 1; k.add(I);
}
