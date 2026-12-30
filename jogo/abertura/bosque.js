// Peças do bosque da abertura: superfícies por ruído procedural, cogumelos gigantes, árvores cor-de-rosa, pedras, céu e sombra suave.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { tela, pinta, copa } from '../mundo/pintura.js';
import { dado, ruido, S } from '../mundo/terreno.js';
const V = (...a) => new T.Vector3(...a), mix = (a, b, k) => a + (b - a) * k, trava = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ---------- ruído que emenda nas bordas ----------
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974634777) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const rp = (x, y, px, py, s) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), i0 = ((i % px) + px) % px, j0 = ((j % py) + py) % py, i1 = (i0 + 1) % px, j1 = (j0 + 1) % py; return mix(mix(hash(i0, j0, s), hash(i1, j0, s), u), mix(hash(i0, j1, s), hash(i1, j1, s), u), v); };
const fbm = (u, v, px, py, s, o = 4) => { let r = 0, a = .5, t = 0; for (let k = 0; k < o; k++) { r += a * rp(u * px, v * py, px, py, s + k); t += a; a *= .5; px *= 2; py *= 2; } return r / t; };

// uma superfície inteira sai de um campo de alturas: cor, relevo (mapa de normais) e aspereza
function superficie(w, h, H, cor, forca, aspero) {
  const c = new Uint8Array(w * h * 4), n = new Uint8Array(w * h * 4), r = new Uint8Array(w * h * 4), k = [0, 0, 0];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, o = i * 4, a = H[i]; cor(k, x / w, y / h, a, i); c[o] = trava(k[0]) * 255; c[o + 1] = trava(k[1]) * 255; c[o + 2] = trava(k[2]) * 255; c[o + 3] = 255;
    const gx = (H[y * w + (x + w - 1) % w] - H[y * w + (x + 1) % w]) * forca, gy = (H[((y + h - 1) % h) * w + x] - H[((y + 1) % h) * w + x]) * forca, l = 1 / Math.sqrt(gx * gx + gy * gy + 1); n[o] = (gx * l * .5 + .5) * 255; n[o + 1] = (gy * l * .5 + .5) * 255; n[o + 2] = (l * .5 + .5) * 255; n[o + 3] = 255; r[o + 1] = trava(aspero(a, i)) * 255; r[o + 3] = 255; }
  const tx = (d, srgb) => { const t = new T.DataTexture(d, w, h); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: tx(c, 1), normalMap: tx(n), roughnessMap: tx(r) };
}
const campo = (w, h, f) => { const H = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] = f(x / w, y / h); return H; };
// chão: terra, folhas caídas, gravetos e pedrinhas
export function texTerra(n = 512) {
  const R = dado(17), H = campo(n, n, (u, v) => fbm(u, v, 5, 5, 3, 5) * .5), M = new Float32Array(n * n * 3).fill(-1);
  const carimba = (cx, cy, rx, ry, g, alt, tom, dentro) => { const c = Math.cos(g), s = Math.sin(g), r = Math.ceil(Math.max(rx, ry)) + 1; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const a = (i * c + j * s) / rx, b = (-i * s + j * c) / ry, k = dentro(a, b); if (k <= 0) continue; const q = ((cy + j + n) % n) * n + (cx + i + n) % n; H[q] = Math.max(H[q], .32 + alt * k + H[q] * .2); M[q * 3] = tom[0]; M[q * 3 + 1] = tom[1]; M[q * 3 + 2] = tom[2]; } };
  for (let i = 0; i < 230; i++) { const r = 2 + R() ** 3 * 11, t = .55 + R() * .35; carimba(R() * n | 0, R() * n | 0, r, r * (.6 + R() * .35), R() * 3, .10 + r * .032, [t, t * .97, t * .9], (a, b) => Math.sqrt(Math.max(0, 1 - a * a - b * b))); }
  for (let i = 0; i < 620; i++) { const l = 7 + R() * 9, t = R(), cor = t < .2 ? [.72, .52, .34] : t < .7 ? [.58 + R() * .16, .46, .30] : [.52, .53 + R() * .06, .34]; carimba(R() * n | 0, R() * n | 0, l * .42, l, R() * 6.28, .10 + R() * .16, cor, (a, b) => { const w = 1 - Math.abs(b) ** 1.6; return Math.abs(a) < w ? .55 + .45 * Math.abs(a) / Math.max(w, .1) - (Math.abs(a) < .09 ? .25 : 0) : 0; }); }
  for (let i = 0; i < 60; i++) carimba(R() * n | 0, R() * n | 0, 1.4 + R(), 14 + R() * 22, R() * 3, .28, [.52, .42, .32], (a, b) => 1 - a * a - b * b > 0 ? Math.sqrt(1 - a * a) : 0);
  return superficie(n, n, H, (k, u, v, a, i) => { const s = .62 + a * .5, q = fbm(u, v, 9, 9, 31, 3); if (M[i * 3] >= 0) { const l = .78 + (a - .4) * .6; k[0] = M[i * 3] * l; k[1] = M[i * 3 + 1] * l; k[2] = M[i * 3 + 2] * l; } else { k[0] = s * (.94 + q * .12); k[1] = s * .95; k[2] = s * (.92 - q * .08); } }, 7, (a, i) => .97 - S(.42, .2, a) * .42 - (M[i * 3] >= 0 ? .12 : 0));
}
// casca: placas compridas com fendas fundas
export const texTronco = (w = 256, h = 512) => { const H = campo(w, h, (u, v) => { const d = fbm(u, v, 4, 4, 5, 3) - .5, a = Math.abs(rp((u + d * .10) * 11, v * 5, 11, 5, 9) * 2 - 1), b = Math.abs(rp((u + d * .16) * 23, v * 9, 23, 9, 12) * 2 - 1), t = Math.abs(rp(u * 6 + d * 3, (v + d * .2) * 13, 6, 13, 15) * 2 - 1); return trava(Math.min(1, a * 2.6) * .55 + Math.min(1, b * 2) * .2 + Math.min(1, t * 6) * .1 + fbm(u, v, 24, 32, 21, 3) * .2); }); return superficie(w, h, H, (k, u, v, a) => { const q = fbm(u, v, 5, 7, 44, 3), s = .14 + a * .62; k[0] = s * (1.02 + q * .12); k[1] = s * (.86 + q * .12); k[2] = s * (.70 + q * .1); }, 7, a => .98 - S(.6, 1, a) * .22); };
// pedra: grão, manchas de líquen e rachaduras
export const texPedra = (n = 256) => { const H = campo(n, n, (u, v) => { const c = Math.abs(fbm(u, v, 4, 4, 61, 4) * 2 - 1); return trava(fbm(u, v, 6, 6, 71, 5) * .87 + Math.min(1, c * 14) * .13); }); return superficie(n, n, H, (k, u, v, a) => { const l = S(.58, .66, fbm(u, v, 7, 7, 83, 3)), s = .42 + a * .5; k[0] = mix(s, .78, l * .7); k[1] = mix(s, .80, l * .7); k[2] = mix(s * .98, .62, l * .7); }, 6, a => .95 - S(.55, .25, a) * .35); };

// ---------- sombra suave: quanto mais longe do que faz a sombra, mais macia a borda ----------
const SOMBRA = T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', 'float sombraDura(') + `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  float getShadow( sampler2D m, vec2 t, float forca, float b, float raio, vec4 c ) { vec3 p = c.xyz / c.w; p.z += b; if ( p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1. || p.z > 1. ) return 1.; float g = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ) * 6.283, z = 0., n = 0.;
    for ( int i = 0; i < 4; i ++ ) { float a = g + float( i ) * 2.39996; float d = unpackRGBAToDepth( texture2D( m, p.xy + vec2( cos( a ), sin( a ) ) * sqrt( ( float( i ) + .5 ) / 4. ) * 9. / t.x ) ); if ( d < p.z ) { z += d; n += 1.; } } if ( n < .5 ) return 1.;
    float w = clamp( ( p.z - z / n ) * 95., 1.3, 11. ) / t.x, s = 0.; for ( int i = 0; i < 8; i ++ ) { float a = g + float( i ) * 2.39996; s += step( p.z, unpackRGBAToDepth( texture2D( m, p.xy + vec2( cos( a ), sin( a ) ) * sqrt( ( float( i ) + .5 ) / 8. ) * w ) ) ); } return mix( 1., s / 8., forca ); }
#endif`;
export const macia = s => { s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', SOMBRA); };
// dispersão de luz: o sol que atravessa folhas e chapéus finos
export const atravessa = (s, cor, forca = 1) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
  #if NUM_DIR_LIGHTS > 0
  { float cn = dot( geometryNormal, directLight.direction ), at = pow( saturate( dot( geometryViewDir, - directLight.direction ) ), 4. ); reflectedLight.directDiffuse += diffuseColor.rgb * vec3( ${cor} ) * directLight.color * ( saturate( - cn ) * ${(.12 * forca).toFixed(3)} + at * ${(.42 * forca).toFixed(3)} ); }
  #endif`); };

// ---------- galhos, raízes e troncos ----------
export const tubo = (pts, r0, r1, seg = 9, lados = 7, uvY = 1.2) => { const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), g = new T.TubeGeometry(c, seg, 1, lados), p = g.attributes.position, u = g.attributes.uv, q = V(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, q); const r = typeof r1 === 'function' ? r1(i / seg) * r0 : mix(r0, r1, i / seg); for (let k = 0; k <= lados; k++) { const n = i * (lados + 1) + k; p.setXYZ(n, q.x + (p.getX(n) - q.x) * r, q.y + (p.getY(n) - q.y) * r, q.z + (p.getZ(n) - q.z) * r); u.setXY(n, u.getY(n), u.getX(n) * uvY); } } g.computeVertexNormals(); return g; };
// uma copa cheia feita de vários tufos, em vez de uma bola só
export const tufos = (x, y, z, r, rr, n = 5, chato = .6) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + rr() * 1.2, d = i ? r * (.5 + rr() * .45) : 0; return [x + Math.cos(a) * d, y + (rr() - .4) * r * chato, z + Math.sin(a) * d, r * (i ? .42 + rr() * .24 : .62)]; });

// ---------- árvore cor-de-rosa: raízes espalhadas, tronco curto e copa em camadas ----------
const folhinha = (x, a, b, g, w, h, cor) => { x.save(); x.translate(a, b); x.rotate(g); x.fillStyle = cor; x.beginPath(); x.moveTo(0, -h); x.quadraticCurveTo(w, 0, 0, h); x.quadraticCurveTo(-w, 0, 0, -h); x.fill(); x.restore(); };
export const texRosa = () => { const R = dado(5); return tela(256, x => { for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 88, cx = 128 + Math.cos(a) * r, cy = 128 + Math.sin(a) * r, l = 58 + i * .5 + R() * 14; for (let k = 0; k < 6; k++) { const g = k * 1.047 + a; folhinha(x, cx + Math.sin(g) * 9, cy - Math.cos(g) * 9, g, 6 + R() * 3, 13 + R() * 6, `hsl(${342 + R() * 26} ${7 + R() * 12}% ${l + 4 + R() * 10}%)`); } } }); };
export function arvoreRosa(sem) {
  const rr = dado(sem), partes = [], blocos = [], pontas = [], r = .33, topo = 2.5, eixo = y => [Math.sin(y * .9 + sem) * .13 * S(0, 2, y), Math.cos(y * .7 + sem) * .11 * S(0, 2, y)];
  const t = new T.CylinderGeometry(r * .62, r, topo, 18, 14, true).translate(0, topo / 2, 0), p = t.attributes.position, u = t.attributes.uv; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), b = Math.max(0, 1 - y / .95), k = 1 + b * b * (.9 + .5 * Math.cos(a * 7 + sem)) + Math.sin(a * 5 + y * 2.2) * .07 + Math.sin(a * 9 - y * 3) * .04, [cx, cz] = eixo(y); p.setXYZ(i, p.getX(i) * k + cx, y - .1, p.getZ(i) * k + cz); u.setXY(i, u.getX(i) * 2, y * .5); } t.computeVertexNormals(); partes.push(t);
  for (let i = 0; i < 9; i++) { const a = i * .698 + rr() * .35, c = Math.cos(a), n = Math.sin(a), l = 1 + rr() * .9, w = (rr() - .5) * .9; partes.push(tubo([[c * .2, .34, n * .2], [c * .5, .12, n * .5], [c * (.5 + l * .5) - n * w * .4, .045, n * (.5 + l * .5) + c * w * .4], [c * (.5 + l) - n * w, -.1, n * (.5 + l) + c * w]], .13, .022, 10, 6)); }
  const N = 9; for (let i = 0; i < N; i++) { const a = i * 2.39996 + sem, y = topo * (.66 + .34 * i / N) - .1, l = 1.7 + rr() * .9 - i * .04, so = .55 + i * .16 + rr() * .3, c = Math.cos(a), n = Math.sin(a), [x, z] = eixo(y), f = [x + c * l, y + so, z + n * l]; partes.push(tubo([[x, y, z], [x + c * l * .35 - n * .14, y + so * .55, z + n * l * .35 + c * .14], [x + c * l * .7 + n * .12, y + so * .72, z + n * l * .7 - c * .12], f], .135 - i * .006, .03, 9, 6));
    for (const s of [-1, 1]) { const g = a + s * (.55 + rr() * .3), m = .8 + rr() * .5, q = [f[0] - c * l * .35, f[1] - so * .24, f[2] - n * l * .35], h = [q[0] + Math.cos(g) * m, q[1] + .25 + rr() * .3, q[2] + Math.sin(g) * m]; partes.push(tubo([q, [mix(q[0], h[0], .5), mix(q[1], h[1], .6), mix(q[2], h[2], .5)], h], .05, .015, 5, 5)); blocos.push(...tufos(h[0], h[1] + .12, h[2], .62, rr, 4, .5)); pontas.push(h); }
    blocos.push(...tufos(f[0], f[1] + .16, f[2], .8, rr, 5, .5)); pontas.push(f); }
  blocos.push(...tufos(eixo(topo)[0], topo + 1.75, eixo(topo)[1], 1.05, rr, 7, .7));
  return { casca: mergeGeometries(partes), folha: copa(blocos, 11, .30, 1), pontas };
}

// ---------- pedras: três formatos, com musgo no alto ----------
export function pedra(sem, musgo = 1, det = 4) {
  let g = new T.IcosahedronGeometry(1, det); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-4); const p = g.attributes.position, d = V(), corta = [0, 1, 2, 3, 4].map(i => { const r = dado(sem * 9 + i); return V(r() - .5, r() * .7 - .1, r() - .5).normalize(); });
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let k = 1 + (ruido(d.x * 1.7 + d.y + sem * 5, d.z * 1.7 - d.y + 20) - .5) * .5 + (ruido(d.x * 5 + d.y * 3 + sem, d.z * 5 + d.y * 2 + 60) - .5) * .13; for (const c of corta) { const e = d.dot(c) * k; if (e > .74) k *= mix(1, .74 / e, .85); } p.setXYZ(i, d.x * k, d.y * k * .68, d.z * k * .86); }
  g.computeVertexNormals(); g = g.toNonIndexed(); const q = g.attributes.position, nn = g.attributes.normal, uv = new Float32Array(q.count * 2); for (let i = 0; i < q.count; i += 3) { const x = Math.abs(nn.getX(i) + nn.getX(i + 1) + nn.getX(i + 2)), y = Math.abs(nn.getY(i) + nn.getY(i + 1) + nn.getY(i + 2)), z = Math.abs(nn.getZ(i) + nn.getZ(i + 1) + nn.getZ(i + 2)); for (let k = i; k < i + 3; k++) uv.set(y >= x && y >= z ? [q.getX(k), q.getZ(k)] : x >= z ? [q.getZ(k), q.getY(k)] : [q.getX(k), q.getY(k)], k * 2); } g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const a = new T.Color('#8d9086'), b = new T.Color('#5f7d34'); return pinta(g, (c, x, y, z, i) => { const m = S(.25, .75, nn.getY(i) + (ruido(x * 4 + 7, z * 4 + y * 3) - .5) * .9) * musgo; c.copy(a).lerp(b, m).multiplyScalar(.75 + .35 * ruido(x * 3 + 2, z * 3 + y * 2)); });
}

// ---------- cogumelos: um molde por espécie, com chapéu, lâminas e pé numa peça só ----------
// "parte": 0 chapéu, 1 lâminas, 2 pé, 3 verruga branca. O desenho fino (manchas, pintas, lâminas) é ruído na placa de vídeo.
const ESPECIES = {
  azul: { R: .60, pe: .86, H: .17, p: [2.3, .8], bico: .07, r: [.075, .13], onda: .09, chapeu: ['#6b7d78', '#4f6f69'], haste: ['#2f3a36', '#8d9a8b'], lam: '#8fb3a4' },
  sino: { R: .24, pe: .62, H: .46, p: [2.4, .62], bico: 0, r: [.05, .075], onda: .03, chapeu: ['#5d7a72', '#86a092'], haste: ['#33423d', '#97a594'], lam: '#9cc2b0' },
  vermelho: { R: .44, pe: .70, H: .33, p: [2, .52], bico: 0, r: [.062, .125], onda: .03, chapeu: ['#7a2015', '#a3452c'], haste: ['#cfc3a6', '#f4ecd8'], lam: '#f3e6c6', verrugas: 46, anel: 1 },
  marrom: { R: .47, pe: .52, H: .29, p: [2.2, .56], bico: 0, r: [.13, .19], onda: .05, chapeu: ['#5a3018', '#a56a38'], haste: ['#b79a70', '#e9dcc0'], lam: '#d9c48c' },
  creme: { R: .30, pe: .95, H: .20, p: [2.1, .6], bico: .03, r: [.035, .05], onda: .05, chapeu: ['#b98f5e', '#efe0c2'], haste: ['#cdbfa2', '#f3ead6'], lam: '#eadcb8' },
};
export function cogumelo(nome, sem = 1) {
  const E = ESPECIES[nome], R = dado(sem * 31 + 7), { H, pe } = E, sobe = H * .28, alto = q => pe + H * (1 - q ** E.p[0]) ** E.p[1] + E.bico * Math.exp(-q * q * 16), lathe = (l, seg) => new T.LatheGeometry(l.map(([x, y]) => new T.Vector2(Math.max(x, .0005), y)), seg);
  const marca = (g, parte) => { g.setAttribute('parte', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(parte), 1)); g.deleteAttribute('uv'); return g; }, c1 = new T.Color(), c2 = new T.Color(), entre = (a, b, k, c) => c.copy(c1.set(a)).lerp(c2.set(b), k);
  const q = [1, .985, .95, .9, .82, .72, .6, .46, .32, .2, .1, 0], capa = marca(pinta(lathe([[E.R * .965, pe - .024], [E.R * .995, pe - .014], ...q.map(k => [E.R * k, alto(k)])], 44), (c, x, y, z) => entre(E.chapeu[1], E.chapeu[0], S(.95, .15, Math.hypot(x, z) / E.R), c)), 0);
  const lam = marca(pinta(lathe([0, .2, .45, .7, .9, 1].map(k => [mix(E.r[0] * .9, E.R * .965, k), pe - .024 + sobe * (1 - k) ** 1.3]), 44), c => c.set(E.lam)), 1);
  const haste = marca(pinta(lathe([0, .06, .16, .32, .5, .7, .88, 1].map(k => [mix(E.r[1], E.r[0], k ** .6) * (1 + (k > .03 && k < .2 ? .22 : 0) + (k === 1 ? .35 : 0)), -.08 + (pe + sobe * .9 + .06) * k]), 16), (c, x, y) => entre(E.haste[0], E.haste[1], S(-.02, pe * .75, y), c)), 2), partes = [capa, lam, haste];
  if (E.anel) partes.push(marca(pinta(lathe([[.17, pe * .60], [.135, pe * .67], [.075, pe * .73]], 26), c => c.set('#f2e7cd')), 2));
  for (let i = 0; i < (E.verrugas || 0); i++) { const k = Math.sqrt((i + .6) / E.verrugas) * .95, a = i * 2.39996, e = (.020 + R() * .022) * (1.25 - k * .6), g = new T.IcosahedronGeometry(e, 1), n = V(Math.cos(a) * k, .55 + (1 - k), Math.sin(a) * k).normalize(); g.scale(1 + R() * .5, .5, 1 + R() * .3).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), n)).translate(Math.cos(a) * k * E.R, alto(k) + e * .12, Math.sin(a) * k * E.R); partes.push(marca(pinta(mergeVertices((g.deleteAttribute('normal'), g.deleteAttribute('uv'), g)), c => c.set('#d9cbb0')), 3)); partes.at(-1).computeVertexNormals(); }
  const g = mergeGeometries(partes.map(p => p.index ? p : mergeVertices(p))), p = g.attributes.position, f = R() * 6, cx = (R() - .5) * .22, cz = (R() - .5) * .22;
  // aba ondulada e pé torto: nenhum fica perfeito
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), k = Math.min(1, Math.hypot(x, z) / E.R), w = 1 + (Math.sin(a * 3 + f) * .6 + Math.sin(a * 5 - f * 2) * .4) * E.onda * k; if (y > pe * .8) y += (Math.sin(a * 2 + f) * .6 + Math.sin(a * 5 + f) * .4) * E.onda * E.R * k * k; const h = Math.max(0, y); p.setXYZ(i, x * w + cx * h * h, y, z * w + cz * h * h); }
  return g;
}
// orelhas-de-pau: meia-lua presa no tronco
export const orelha = () => { const g = new T.SphereGeometry(1, 22, 10, 0, Math.PI).scale(.5, .13, .42), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) p.setY(i, y * .35); } g.computeVertexNormals(); g.deleteAttribute('uv'); g.setAttribute('parte', new T.Float32BufferAttribute(Array.from({ length: p.count }, (_, i) => p.getY(i) < -.004 ? 1 : 0), 1)); const a = new T.Color('#e9c48a'), b = new T.Color('#8a4f25'); return pinta(g, (c, x, y, z) => c.copy(b).lerp(a, S(.18, .5, Math.hypot(x, z)))); };
export function matCogumelo(luz) { // luz: { uLuz, uDia } compartilhados; acende = quanto as lâminas brilham no escuro
  return (acende, U) => { const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, side: T.DoubleSide }); m.customProgramCacheKey = () => 'cogu' + acende; m.onBeforeCompile = s => { Object.assign(s.uniforms, U, luz); macia(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float parte; uniform float uV,uF; varying float vPa; varying vec3 vPo; varying float vSe;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPa=parte; vPo=position; vSe=instanceMatrix[3].x*1.7+instanceMatrix[3].z; { float k=.012*uF*position.y*position.y; transformed.x+=sin(uV*.7+vSe)*k; transformed.z+=cos(uV*.5+vSe)*k; }');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vPa,vSe; varying vec3 vPo; uniform float uLuz; uniform vec3 uDia;
      float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
      float r3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1)),f.x),f.y),f.z); }
      float pintas(vec3 p){ vec3 i=floor(p),f=fract(p)-.5; float a=h3(i+7.),b=h3(i+19.),c=h3(i+33.); return smoothstep(.17,.09,length(f-(vec3(a,b,c)-.5)*.5)/(.35+b))*step(.55,c); }
      float gAlt; float eLam;`).replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 q=vPo+vSe; float a=r3(q*5.),b=r3(q*13.),c=r3(q*34.); gAlt=a*.4+b*.3+c*.45; eLam=0.; vec3 k=diffuseColor.rgb;
        if(vPa<.5){ k*=.62+a*.75; k=mix(k,k*vec3(.62,.70,.82),smoothstep(.42,.72,b*.6+a*.4)*${acende > 0 ? '.75' : '.25'}); k*=.86+c*.28; ${acende > 0 ? 'float s=max(pintas(q*vec3(13.,7.,13.)),pintas(q*vec3(27.,12.,27.)+5.)*.8); k*=.72+.5*r3(vec3(q.x*60.,q.y*12.,q.z*60.)); k=mix(k,vec3(.80,1.,.95),s*.9); eLam=.07+s*.6;' : ''} }
        else if(vPa<1.5){ float g=atan(vPo.z,vPo.x)*${acende > 0 ? '15.' : '19.'}, w=fwidth(g), l=mix(.5+.5*cos(g*2.),.5,smoothstep(.5,1.6,w)); l=mix(l,.5,.35); k*=.5+.6*l; gAlt=l*.6; eLam=(.35+.75*l)*smoothstep(-.1,.4,vPo.y); }
        else if(vPa<2.5){ float v=r3(vec3(q.x*30.,q.y*3.,q.z*30.)); k*=.38+v*.75+a*.25; k=mix(k,k*vec3(.55,.75,.9),smoothstep(.45,.75,b)*.6); gAlt=v*.8+c*.2; eLam=${acende > 0 ? '.16*smoothstep(.2,.9,vPo.y)' : '0.'}; } else gAlt*=.6;
        diffuseColor.rgb=k; }`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vPa<.5?mix(.26,.62,gAlt):.82;').replace('#include <normal_fragment_maps>', `
      { vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float d=dot(sx,r1)*faceDirection; vec2 dh=vec2(dFdx(gAlt),dFdy(gAlt))*.022*smoothstep(14.,3.,vViewPosition.z); normal=normalize(abs(d)*normal-sign(d)*(dh.x*r1+dh.y*r2)); }`).replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*(uLuz*eLam*${acende.toFixed(2)}+(vPa>.5&&vPa<1.5?uDia:vec3(0.)));`);
    atravessa(s, '1.,.95,.85', .8); }; return m; };
}

// ---------- céu: um panorama em HDR feito por conta (sol, nuvens, estrelas), que também ilumina as coisas ----------
export function criaCeu(render, SOL) {
  const u = { uB: { value: 0 }, uN: { value: new T.Color() }, uT: { value: 0 }, uS: { value: SOL }, uH: { value: 1 } }, m = new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec3 d; uniform float uB,uT,uH; uniform vec3 uN,uS;
    float h(vec2 p){ p=fract(p*vec2(.1031,.103)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*37.3); } float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return r(p)*.5+r(p*2.1+3.)*.27+r(p*4.3+9.)*.15+r(p*9.1)*.08; }
    void main(){ vec3 v=normalize(d); float y=max(v.y,0.),s=max(dot(v,uS),0.); vec3 dia=mix(vec3(1.15,1.02,.72),vec3(.22,.50,.86),pow(y,.55)); vec2 p=v.xz/(y+.22)*1.5+uT*.004; float n=smoothstep(.46,.78,fb(p)),n2=fb(p+uS.xz*.12); dia=mix(dia,mix(vec3(1.5,1.32,1.02),vec3(.66,.68,.72),smoothstep(.3,.75,n2)),n*.85); dia+=vec3(1.,.82,.5)*(pow(s,7.)*.8+pow(s,60.)*3.+smoothstep(.9994,.9998,s)*60.);
      vec3 noi=mix(vec3(.045,.10,.13),vec3(.012,.030,.062),pow(y,.6)); noi=mix(noi,vec3(.06,.11,.14),n*.6); vec2 e=floor(v.xz/(y+.3)*90.); noi+=step(.9965,h(e))*(1.-n)*vec3(.5,.7,.8)*smoothstep(.1,.5,y)*(.6+.4*sin(uT*2.+h(e+3.)*50.)); noi+=vec3(.35,.55,.7)*(pow(s,18.)*.4+smoothstep(.9991,.9995,s)*3.);
      vec3 c=mix(dia,noi,uB); if(v.y<0.&&uH<.5) c=mix(mix(vec3(.16,.19,.08),vec3(.01,.025,.025),uB),c,.12); c=mix(c,uN,uH*smoothstep(.62,.05,v.y)); gl_FragColor=vec4(c,1.); }` });
  const dome = new T.Mesh(new T.SphereGeometry(90, 40, 24), m); dome.frustumCulled = false; dome.renderOrder = 3;
  // o mesmo céu, assado para luz de ambiente e reflexos: um de dia, um de noite
  const pm = new T.PMREMGenerator(render), sc = new T.Scene(), copia = new T.Mesh(dome.geometry, m); sc.add(copia); const assa = b => { u.uB.value = b; u.uH.value = 0; u.uN.value.set(0, 0, 0); return pm.fromScene(sc, .03, .1, 200); }, dia = assa(0), noite = assa(1); u.uB.value = 0; u.uH.value = 1; pm.dispose();
  return { dome, dia: dia.texture, noite: noite.texture, move(t, b, nevoa, olho) { u.uT.value = t; u.uB.value = b; u.uN.value.copy(nevoa); dome.position.copy(olho); }, larga() { dia.dispose(); noite.dispose(); m.dispose(); dome.geometry.dispose(); } };
}
