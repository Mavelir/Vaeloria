// Lenha: toras com casca rachada e achas partidas ao meio ou em quatro, com os anéis e a fibra da madeira à mostra.
// Uma folha só guarda os três desenhos: casca à esquerda, fibra partida no meio e dois cortes de serra à direita.
import * as T from 'three';
import { nuvem } from './superficies.js';
import { dado, S } from './terreno.js';
import { malha } from './formas.js';
const { sin, cos, abs, min, max, hypot, atan2, exp } = Math, PI = Math.PI, TAU = PI * 2, W = 1024, H = 512, mix = (a, b, k) => a + (b - a) * k;
let mat; export const mLenha = () => mat ||= (() => {
  const A = nuvem(512, 512, 14, 4, 131, 4), B = nuvem(512, 512, 52, 18, 132, 3), C = nuvem(512, 512, 3, 3, 133, 4), V = nuvem(256, 512, 34, 3, 134, 4), G = nuvem(256, 256, 5, 5, 135, 4), alt = new Float32Array(W * H), c = new Uint8Array(W * H * 4), n = new Uint8Array(W * H * 4);
  const R = dado(77), rachas = [0, 1].map(() => Array.from({ length: 4 }, (_, i) => [i * 1.6 + R() * .9, .35 + R() * .6, .012 + R() * .016])), k = [0, 0, 0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x; let h;
    if (x < 512) { const i = y * 512 + x, f = S(.17, .02, abs(A[i] * 2 - 1)), b = B[i], l = S(.58, .70, C[i]) * (1 - f), s = (.62 + (b - .5) * .95 + (A[i] - .5) * .3) * (1 - f * .62); h = .55 + (b - .5) * .7 - f * .62; k[0] = mix(.56, .55, l) * s + l * .06; k[1] = mix(.425, .55, l) * s + l * .06; k[2] = mix(.325, .40, l) * s + l * .03; }
    else if (x < 768) { const i = y * 256 + x - 512, v = V[i], j = C[(y >> 1) * 512 + ((x * 2) & 511)], f = S(.05, .0, abs(V[(i + 91) % V.length] * 2 - 1)) * S(.48, .6, j), s = (.70 + (v - .5) * .95) * (1 - f * .55), q = S(.45, .68, j); h = .5 + (v - .5) * .95 - f * .5; k[0] = s * mix(1.10, .96, q); k[1] = s * mix(.84, .66, q); k[2] = s * mix(.58, .42, q); }
    else { const t = y >> 8, X = (x - 768 - 128) / 128, Y = ((y & 255) - 128) / 128, i = (y & 255) * 256 + x - 768, g = G[t ? G.length - 1 - i : i] - .5, r = hypot(X - .06 * (1 - t * 2), Y + .05) * (1 + g * .22), a = atan2(Y, X); let f = 0; for (const [b, L, e] of rachas[t]) { const d = abs(atan2(sin(a - b - g * .5), cos(a - b - g * .5))) * r; f = max(f, S(e * (1.1 - r / L), 0, d) * S(L, L * .8, r) * S(.02, .08, r)); }
      const an = .5 + .5 * sin(r * TAU * 11 + g * 5), anel = an * an, serra = .5 + .5 * sin((X * .9 + Y * .4) * 95 + g * 9), cn = S(.62, .34, r + g * .2), casca = S(.895, .925, hypot(X, Y) + g * .05); let s = (.80 - anel * .17 + g * .28 + (serra - .5) * .06) * (1 - f * .72); h = .5 + (1 - anel) * .10 + serra * .05 + g * .2 - f * .55;
      k[0] = s * mix(1.05, .90, cn); k[1] = s * mix(.84, .62, cn); k[2] = s * mix(.60, .40, cn); if (casca) { const b = .34 + g * .5; k[0] = mix(k[0], b * 1.02, casca); k[1] = mix(k[1], b * .76, casca); k[2] = mix(k[2], b * .58, casca); h -= casca * .25; } }
    alt[o] = h; for (let q = 0; q < 3; q++) c[o * 4 + q] = min(1, max(0, k[q])) * 255; c[o * 4 + 3] = 255; }
  const pa = x => x < 512 ? [0, 511] : x < 768 ? [512, 767] : [768, 1023]; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [a, b] = pa(x), o = y * W + x, gx = (alt[y * W + max(a, x - 1)] - alt[y * W + min(b, x + 1)]) * 3.4, gy = (alt[max(0, y - 1) * W + x] - alt[min(H - 1, y + 1) * W + x]) * 3.4, l = 1 / Math.sqrt(gx * gx + gy * gy + 1); n.set([(gx * l * .5 + .5) * 255, (gy * l * .5 + .5) * 255, (l * .5 + .5) * 255, 255], o * 4); }
  const tx = (d, srgb) => { const t = new T.DataTexture(d, W, H); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  const m = new T.MeshStandardMaterial({ map: tx(c, 1), normalMap: tx(n), vertexColors: true, roughness: .94 }); m.userData.junta = m; m.customProgramCacheKey = () => 'lenha';
  // embaixo de um telhado quase não há luz de lado: o céu aberto acende um lado de cada ranhura
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= clamp( 1. + 1.25 * dot( normal - nonPerturbedNormal, mat3( viewMatrix ) * vec3( .48, .62, .62 ) ), .45, 1.7 );'); };
  return m;
})();

// uma peça deitada no eixo z. tipo 0: tora inteira, 1: meia, 2: quarto. q: sorteio próprio
export function acha(R, L, tipo, q) {
  const p = [], u = [], c = [], id = [], tom = .84 + q() * .30, cinza = q() * .10, corte = q() > .5 ? 1 : 0, oy = q(), ox = q(), fino = R < .04, nz = 4, fase = [q() * 9, q() * 9, q() * 9], torto = (q() - .5) * .10 * R / .06, gira = tipo ? 0 : q() * TAU;
  const raio = tipo === 2 ? R * 1.62 : tipo ? R * 1.24 : R, meio = tipo === 2 ? [0, -raio * .56] : tipo ? [0, -raio * .42] : [0, 0], abre = tipo === 2 ? PI / 4 : PI / 2, ns = tipo ? (fino ? 5 : 8) : fino ? 9 : 14;
  const gordo = a => 1 + .050 * sin(a * 2 + fase[0]) + .035 * sin(a * 3 + fase[1]) + .018 * sin(a * 7 + fase[2]), desvio = k => torto * (1 - (k * 2 - 1) ** 2), Z = k => (k - .5) * L, sombra = y => .66 + .40 * S(-R, R * .7, y);
  const poe = (x, y, z, U, V, t) => { p.push(x, y, z); u.push(U, V); const s = tom * t * sombra(y); c.push(s * (1 - cinza * .5), s, s * (1 + cinza)); return p.length / 3 - 1; };
  const grade = (na, f, vira) => { const k0 = p.length / 3; for (let j = 0; j <= nz + 2; j++) for (let i = 0; i <= na; i++) f(i / na, j === 0 ? 0 : j === nz + 2 ? 1 : .035 + (j - 1) / nz * .93, j === 0 || j === nz + 2); for (let j = 0; j < nz + 2; j++) for (let i = 0; i < na; i++) { const a = k0 + j * (na + 1) + i, b = a + na + 1; vira ? id.push(a, b, a + 1, b, b + 1, a + 1) : id.push(a, a + 1, b, b, a + 1, b + 1); } };
  // casca: por fora, com a beirada do corte um pouco gasta
  const A = s => tipo ? PI / 2 + abre - s * abre * 2 : gira - s * TAU, pt = (a, e) => [cos(a) * raio * gordo(a) * e + meio[0], sin(a) * raio * gordo(a) * e + meio[1]];
  grade(ns, (s, k, fim) => { const [x, y] = pt(A(s), fim ? .955 : 1); poe(x + desvio(k), y, Z(k), .004 + s * .492 * (tipo === 2 ? .45 : tipo ? .6 : 1) + (tipo ? ox * .19 : 0), .02 + k * .96 * min(1, L / .42) + oy * (1 - min(1, L / .42)) * .9, 1); }, 1);
  // lados partidos: fibra clara, um pouco irregular
  const lado = (P, Q) => grade(2, (s, k) => { const m = s === .5 ? (sin(k * 9 + fase[1]) * .05 + sin(k * 23 + fase[2]) * .025) * R : 0, dx = Q[0] - P[0], dy = Q[1] - P[1], l = hypot(dx, dy); poe(P[0] + dx * s - dy / l * m + desvio(k), P[1] + dy * s + dx / l * m, Z(k), .504 + (ox * .4 + s * .55) * .24, .02 + k * .96, 1.02); });
  if (tipo === 1) lado(pt(PI, .985), pt(0, .985)); if (tipo === 2) { const X = [meio[0], meio[1]], a = pt(PI / 2 + abre, .985), b = pt(PI / 2 - abre, .985); lado(a, X); lado(X, b); }
  // cortes de serra: os anéis ficam em volta do miolo verdadeiro da tora
  for (const f of [0, 1]) { const U = (x, y) => [.875 + (x - meio[0]) / raio * .1165 * (f ? 1 : -1), (corte ? .75 : .25) + (y - meio[1]) / raio * .233], z = Z(f), m = tipo ? [0, tipo === 2 ? raio * .12 : meio[1] + raio * .45] : [0, 0], ce = poe(...m, z + (f ? 1 : -1) * .0015, ...U(...m), 1.05), k0 = p.length / 3, bo = Array.from({ length: ns + 1 }, (_, i) => pt(A(i / ns), .955)); if (tipo === 2) bo.push([...meio]); for (const [x, y] of bo) poe(x, y, z, ...U(x, y), 1); const N = bo.length; for (let i = 0; i < (tipo ? N : N - 1); i++) { const a = k0 + i, b = k0 + (i + 1) % N; f ? id.push(ce, b, a) : id.push(ce, a, b); } }
  const g = malha(p, u, id, c); g.userData.uvPronto = 1; return g;
}
