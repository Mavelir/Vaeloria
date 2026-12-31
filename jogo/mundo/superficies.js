// As superfícies das casas: tábuas, vigas, reboco, enxaimel, pedra, telha, chapéu de cogumelo, telhado de grama e tronco.
// Cada uma nasce de um campo de alturas, de onde saem a cor, o relevo e a aspereza (guardada no canal alfa da cor).
import * as T from 'three';
import { dado, S } from './terreno.js';
import { coberturas } from './coberturas.js';
const mix = (a, b, k) => a + (b - a) * k, trava = v => v < 0 ? 0 : v > 1 ? 1 : v, N = 512, M = N - 1;

// ---------- ruído que emenda nas bordas ----------
export const nuvem = (w, h, px, py, s, o) => {
  const out = new Float32Array(w * h); let a = .5, tot = 0;
  for (let k = 0; k < o; k++, px *= 2, py *= 2, a *= .5) { const R = dado(s * 77 + k), g = Float32Array.from({ length: px * py }, R), X = new Int32Array(w), U = new Float32Array(w); tot += a; for (let x = 0; x < w; x++) { const f = x / w * px; X[x] = f; const t = f - X[x]; U[x] = t * t * (3 - 2 * t); }
    for (let y = 0; y < h; y++) { const f = y / h * py, j = f | 0, t = f - j, v = t * t * (3 - 2 * t), A = j * px, B = (j + 1) % py * px; for (let x = 0; x < w; x++) { const i = X[x], i1 = (i + 1) % px, u = U[x], p = g[A + i], q = g[B + i], c = p + (g[A + i1] - p) * u; out[y * w + x] += a * (c + (q + (g[B + i1] - q) * u - c) * v); } } }
  for (let i = 0; i < out.length; i++) out[i] /= tot; return out;
};
const bancos = {}, banco = (n, f) => bancos[n] ||= f();
const manchas = () => banco('manchas', () => nuvem(N, N, 4, 4, 1, 5)), grao = () => banco('grao', () => nuvem(N, N, 40, 40, 2, 3)), veio = () => banco('veio', () => nuvem(N, N, 44, 3, 3, 3)), largas = () => banco('largas', () => nuvem(N, N, 3, 3, 4, 4));
const em = (a, x, y) => a[(y & M) * N + (x & M)];

// alturas + cor → textura de cor (com aspereza no alfa) e mapa de normais
function superficie(w, h, alt, cor, forca, op) {
  const H = new Float32Array(w * h), c = new Uint8Array(w * h * 4), n = new Uint8Array(w * h * 4), k = [0, 0, 0, 1]; let soma = 0;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) H[i] = alt(x, y, i);
  for (let y = 0, i = 0; y < h; y++) { const a = ((y + h - 1) % h) * w, b = ((y + 1) % h) * w, L = y * w; for (let x = 0; x < w; x++, i++) { const o = i * 4; cor(k, x, y, i, H[i]); soma += k[0] + k[1] + k[2]; for (let q = 0; q < 4; q++) c[o + q] = trava(k[q]) * 255; const gx = (H[L + (x ? x - 1 : w - 1)] - H[L + (x + 1 < w ? x + 1 : 0)]) * forca, gy = (H[a + x] - H[b + x]) * forca, l = 1 / Math.sqrt(gx * gx + gy * gy + 1); n[o] = (gx * l * .5 + .5) * 255; n[o + 1] = (gy * l * .5 + .5) * 255; n[o + 2] = (l * .5 + .5) * 255; n[o + 3] = 255; } }
  const tx = (d, srgb) => { const t = new T.DataTexture(d, w, h); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: tx(c, 1), normalMap: tx(n), media: soma / (w * h * 3), ...op };
}

const RECEITAS = {
  // tábuas em pé: larguras diferentes, emendas, nós, pregos e madeira gasta pelo tempo
  tabuas() {
    const R = dado(21), V = veio(), G = manchas(), F = grao(), L = [0]; while (L.at(-1) < N - 40) L.push(L.at(-1) + 44 + R() * 26 | 0); L[L.length - 1] = N; const T0 = L.slice(1).map((b, i) => ({ a: L[i], b, t: R(), ox: R() * N | 0, oy: R() * N | 0, h: R() * .16, junta: R() * N | 0, tem: R() > .35, kx: mix(L[i], b, .3 + R() * .4), ky: R() * N, kr: 5 + R() * 6, cinza: R() })), Q = new Uint8Array(N); T0.forEach((t, i) => Q.fill(i, t.a, t.b)); const no = new Float32Array(N * N), dj = (y, j) => { const d = Math.abs(y - j); return Math.min(d, N - d); };
    return superficie(N, N, (x, y, i) => { const t = T0[Q[x]], torto = (em(G, 9, y + t.oy) - .5) * 3, d = Math.min(x - t.a, t.b - 1 - x) + torto * .4, dy = (dj(y, t.ky)) / 2.1, kd = Math.hypot(x - t.kx, dy) / t.kr, puxa = Math.exp(-kd * kd * .35) * 9 * Math.sign(x - t.kx); let v = em(V, x + t.ox + puxa, y + t.oy); if (kd < 1.5) v = mix(.5 + .3 * Math.sin(kd * 13), v, S(.9, 1.5, kd)) - S(.55, 0, kd) * .25; no[i] = v; let h = .48 + t.h + (v - .5) * .62 + (em(F, x, y) - .5) * .10; h *= S(-.6, 3.4, d); if (t.tem) { const e = dj(y, t.junta); h *= S(0, 2.6, e); const pr = Math.min(Math.hypot(x - mix(t.a, t.b, .28), e - 13), Math.hypot(x - mix(t.a, t.b, .72), e - 13)); if (pr < 3.4) h = .66 - pr * .03; else if (pr < 4.6) h -= .2; } return h; },
      (k, x, y, i, h) => { const t = T0[Q[x]], g = S(.42, .68, em(G, x + t.ox, y + t.oy) + t.cinza * .22 - .06), s = (.24 + h * .74) * (.80 + t.t * .30) * (.84 + no[i] * .32), e = t.tem ? dj(y, t.junta) : 99, pr = Math.min(Math.hypot(x - mix(t.a, t.b, .28), e - 13), Math.hypot(x - mix(t.a, t.b, .72), e - 13)); k[0] = s * mix(1.12, 1.02, g); k[1] = s * mix(.97, 1.04, g); k[2] = s * mix(.86, 1.08, g); if (pr < 3.6) { k[0] = .20; k[1] = .18; k[2] = .17; } k[3] = pr < 3.6 ? .55 : .98 - S(.5, .8, h) * .2; }, 5.5, { modo: 'caixa', passo: 1.8 });
  },
  // uma viga só: veios compridos, rachaduras e marcas de machado
  viga() {
    const V = veio(), G = manchas(), F = grao(), A = largas(), r = banco('racha', () => nuvem(N, N, 9, 2, 8, 4));
    return superficie(N, N, (x, y, i) => { const p = (A[i] - .5) * 26, v = em(V, x * .55 + p, y), c = Math.abs(em(r, x + p * .6, y) * 2 - 1), f = S(.05, .0, c) * S(.46, .6, G[i]); return .5 + (v - .5) * .6 + (A[i] - .5) * .5 + (F[i] - .5) * .12 - f * .34; },
      (k, x, y, i, h) => { const s = .30 + h * .82, g = S(.48, .66, G[i]); k[0] = s * mix(1.07, 1.01, g); k[1] = s * mix(.98, 1.02, g); k[2] = s * mix(.90, 1.04, g); k[3] = .97 - S(.5, .8, h) * .22; }, 5, { modo: 'fibra', passo: [.62, 2.1] });
  },
  // prancha: uma tábua só, com o desenho em arco dos anéis, nós, rachas na ponta e o risco da serra
  prancha() {
    const V = veio(), G = manchas(), F = grao(), A = largas(), R = dado(64), r = banco('racha', () => nuvem(N, N, 9, 2, 8, 4)), nos = Array.from({ length: 5 }, () => [R() * N, R() * N, 7 + R() * 9]), an = new Float32Array(N * N), K = Math.PI * 2 * 21 / N, roda = d => d > N / 2 ? d - N : d < -N / 2 ? d + N : d;
    return superficie(N, N, (x, y, i) => { let w = (A[i] - .5) * 120 + (G[i] - .5) * 16, no = 0; for (const [a, b, q] of nos) { const dx = roda(x - a), dy = roda(y - b) / 3.1, d = Math.hypot(dx, dy) / q, e = Math.exp(-d * d * .32); w += e * 11 * Math.sign(dx || 1); if (d < 1.15) no = Math.max(no, S(1.15, .8, d) * (.7 + .3 * Math.sin(d * 15))); } const an0 = .5 + .5 * Math.sin((x + w) * K), anel = an0 * an0 * (3 - 2 * an0), v = em(V, x + w * .5, y), c = Math.abs(em(r, x + w * .4, y) * 2 - 1), f = S(.055, .0, c) * S(.50, .62, G[i]), se = Math.sin((y + x * .06) * Math.PI * 2 * 64 / N) * .018 * S(.45, .6, A[i]); an[i] = no > .3 ? -no : anel; return .5 + (anel - .5) * .10 + (v - .5) * .34 + (F[i] - .5) * .16 - f * .38 + no * .10 + se; },
      (k, x, y, i, h) => { const q = an[i], no = Math.max(0, -q), s = (.56 + h * .40 + (A[i] - .5) * .32) * (q >= 0 ? .93 + q * .09 : 1 - no * .42), g = S(.48, .66, G[i]); k[0] = s * mix(1.09, 1.02, g); k[1] = s * mix(.97, 1.02, g); k[2] = s * mix(.86, 1.02, g); k[3] = .98 - S(.52, .76, h) * .34; }, 7, { modo: 'fibra', passo: [.62, 2.1] });
  },
  // reboco à mão: ondas da colher, grão de areia, trincas finas e escorridos
  reboco() {
    const G = manchas(), F = grao(), A = largas(), col = banco('colher', () => nuvem(N, N, 7, 11, 12, 3)), t = banco('trinca', () => nuvem(N, N, 3, 3, 14, 5)), esc = banco('escorre', () => nuvem(N, N, 26, 2, 15, 3)), tr = i => S(.018, 0, Math.abs(t[i] * 2 - 1)) * S(.52, .6, A[i]);
    return superficie(N, N, (x, y, i) => .5 + (Math.abs(col[i] * 2 - 1) - .25) * .42 + (G[i] - .5) * .5 + (F[i] - .5) * .26 - tr(i) * .3,
      (k, x, y, i, h) => { const s = .90 + (h - .5) * .30 - tr(i) * .30, m = S(.5, .7, G[i]), e = S(.54, .70, esc[i]) * S(.42, .6, A[i]); k[0] = s * (1.06 - m * .07 - e * .13); k[1] = s * (1.02 - m * .10 - e * .16); k[2] = s * (.97 - m * .17 - e * .22); k[3] = .96; }, 3.4, { modo: 'caixa', passo: 2.7 });
  },
  // parede de barro com o madeiramento à vista
  enxaimel() {
    const V = veio(), G = manchas(), F = grao(), A = largas(), col = banco('colher', () => nuvem(N, N, 7, 11, 12, 3)), q = N / 2, B = new Float32Array(2);
    const pau = (x, y) => { const w = (em(A, x, y) - .5) * 14, hv = Math.min(y, N - y), vt = Math.min(x, Math.abs(x - q), N - x), yy = y / N, lado = x < q ? x : N - x, xd = 24 + (q - 48) * (yy * N - 30) / (N - 60), dg = Math.abs(lado - xd) * .90; let d = 15 - hv + w * .3, o = 1; if (15 - vt + w * .3 > d) { d = 15 - vt + w * .3; o = 0; } if (d < 0 && 12 - dg + w * .3 > d) { d = 12 - dg + w * .3; o = 2; } B[0] = d; B[1] = o; };
    const fio = (x, y, o) => o === 1 ? em(V, y * .7, x) : o === 2 ? em(V, (x < q ? x : N - x) - y * .45, y) : em(V, x * .7, y);
    return superficie(N, N, (x, y, i) => { pau(x, y); const d = B[0]; return d > 0 ? .62 + S(0, 3.5, d) * .2 + (fio(x, y, B[1]) - .5) * .5 : .44 + (Math.abs(col[i] * 2 - 1) - .25) * .26 + (G[i] - .5) * .3 + (F[i] - .5) * .16 - S(-5, 0, d) * .16; },
      (k, x, y, i, h) => { pau(x, y); const d = B[0]; if (d > 0) { const v = fio(x, y, B[1]), s = (.40 + v * .95) * (.62 + S(0, 4, d) * .38); k[0] = .46 * s; k[1] = .305 * s; k[2] = .205 * s; k[3] = .9; } else { const m = S(.48, .7, G[i]), s = (.80 + (h - .44) * .4) * (1 - S(-9, 0, d) * .30); k[0] = .97 * s * (1 - m * .06); k[1] = .885 * s * (1 - m * .10); k[2] = .72 * s * (1 - m * .16); k[3] = .96; } }, 4.5, { modo: 'mantem' });
  },
  // parede de pedras encaixadas, com argamassa funda e musgo nas juntas
  muro() {
    const R = dado(33), gx = 7, gy = 12, cw = N / gx, ch = N / gy, P = Array.from({ length: gx * gy }, (_, i) => ({ x: ((i % gx) + .5 + ((i / gx | 0) % 2) * .5 + (R() - .5) * .52) * cw, y: ((i / gx | 0) + .5 + (R() - .5) * .42) * ch, t: R(), h: R(), q: R(), a: R() - .5, b: R() - .5 })), G = manchas(), F = grao(), A = largas(), id = new Uint8Array(N * N), bo = new Float32Array(N * N);
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const X = x + (A[i] - .5) * 26, Y = y + (G[i] - .5) * 20, ci = Math.floor(X / cw), cj = Math.floor(Y / ch); let f1 = 1e9, f2 = 1e9, q = 0; for (let b = -1; b < 2; b++) for (let a = -2; a < 2; a++) { const n = ((cj + b + gy) % gy) * gx + (ci + a + gx * 2) % gx, p = P[n]; let dx = Math.abs(X - p.x), dy = Math.abs(Y - p.y); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; dx /= cw; dy /= ch; const d = Math.sqrt(Math.sqrt(dx * dx * dx * dx + dy * dy * dy * dy)); if (d < f1) { f2 = f1; f1 = d; q = n; } else if (d < f2) f2 = d; } id[i] = q; bo[i] = f2 - f1; }
    const lasca = i => Math.abs(em(G, i * 3 & M, (i >> 9) * 3) * 2 - 1);
    return superficie(N, N, (x, y, i) => { const p = P[id[i]], e = S(.05, .26, bo[i]); return mix(.16 + F[i] * .14, .5 + p.h * .16 + (x - p.x) / cw * p.a * .16 + (y - p.y) / ch * p.b * .16 + (G[i] - .5) * .42 + (F[i] - .5) * .22 - S(.05, 0, lasca(i)) * .1, e); },
      (k, x, y, i, h) => { const p = P[id[i]], e = S(.06, .15, bo[i]), s = (.46 + p.t * .24) * (.72 + h * .52), m = S(.50, .64, A[i]) * (1 - S(.12, .42, bo[i]) * .72), l = S(.60, .68, G[(i * 5 + 777) % (N * N)]) * .45; const r = [s * mix(1.02, 1.14, p.q), s * mix(1.0, 1.02, p.q), s * mix(.97, .84, p.q)], j = .30 + F[i] * .16; k[0] = mix(j * 1.04, mix(r[0], .62, l), e); k[1] = mix(j * .96, mix(r[1], .62, l), e); k[2] = mix(j * .82, mix(r[2], .52, l), e); k[0] = mix(k[0], .24 + F[i] * .10, m * .62); k[1] = mix(k[1], .30 + F[i] * .12, m * .62); k[2] = mix(k[2], .13 + F[i] * .06, m * .62); k[3] = .95 - e * S(.55, .8, h) * .2; }, 7, { modo: 'caixa', passo: 2.3 });
  },
  // pedra lisa de degrau e soleira
  laje() {
    const G = manchas(), F = grao(), A = largas(), t = banco('trinca', () => nuvem(N, N, 3, 3, 14, 5)), tr = i => S(.03, 0, Math.abs(t[i] * 2 - 1)) * S(.46, .54, G[i]);
    return superficie(N, N, (x, y, i) => .5 + (G[i] - .5) * .7 + (F[i] - .5) * .34 - tr(i) * .3, (k, x, y, i, h) => { const s = .46 + h * .42 - tr(i) * .2, m = S(.54, .66, A[i]) * .4, l = S(.62, .7, em(G, x * 3, y * 3)) * .4; k[0] = mix(mix(s * 1.03, .74, l), .34, m); k[1] = mix(mix(s, .73, l), .37, m); k[2] = mix(mix(s * .93, .62, l), .20, m); k[3] = .93; }, 5, { modo: 'caixa', passo: 1.9 });
  },
  // telhas de madeira em escama: cada uma com seu tom, a ponta gasta, a sombra da de cima e musgo.
  // A barra enfeitada fica na beira (v = 0). Alfa acima de .5 é telha, que recebe a cor da casa.
  telha() {
    const W = N, H = 1024, R = dado(55), n = 12, lin = 14, lh = (H - 60) / lin, lw = W / n, P = Array.from({ length: n * (lin + 2) }, () => ({ t: R(), h: R(), o: R() * N | 0, c: (R() - .5) * 9, d: R() > .86 ? R() * 12 : 0, v: R() })), G = manchas(), F = grao(), V = veio(), A = largas(), fx = 92, r = [0, 0, 0, 0, 0];
    // r = [telha, distância até a ponta, distância do lado, altura dentro da telha, deslocamento do veio]
    const acha = (x, Y) => { for (let j = Math.max(0, (Y / lh | 0) - 2); j <= lin + 1; j++) { const X = (x + (j % 2) * lw / 2) % W, c = X / lw | 0, s = X / lw - c, p = P[j * n + c], q = s * (1 - s) * 4, fim = (j + 1) * lh + lh * .34 * (Math.sqrt(q) - .5) + p.c - p.d * S(.2, .6, s + p.v * .3); if (Y <= fim) { r[0] = j * n + c; r[1] = fim - Y; r[2] = Math.min(s, 1 - s) * lw; r[4] = p.o; return; } } r[0] = 0; r[1] = 0; r[2] = 9; };
    const faixa = (x, y) => { const m = Math.abs(((x / (W / 8)) % 1) * 2 - 1), zz = 26 + m * 40; return Math.abs(y - zz); };
    return superficie(W, H, (x, y) => { if (y < fx) { const b = Math.min(y, fx - y); return .62 + S(8, 12, b) * -.12 + (em(V, y * .7, x) - .5) * .3 + S(6, 2, faixa(x, y)) * .22; } acha(x, H - y); const p = P[r[0]]; return .28 + S(lh * 1.5, 0, r[1]) * .42 + p.h * .10 + (em(V, x * 1.3 + r[4], y * 1.4 + r[4]) - .5) * .34 - S(3, 0, r[2]) * .30 - S(4, 0, r[1]) * .10; },
      (k, x, y, i, h) => { const f = em(F, x, y); if (y < fx) { const v = em(V, y * .7, x), z = S(5.5, 3.5, faixa(x, y)), b = Math.min(y, fx - y), s = (.55 + v * .75) * (.62 + S(0, 12, b) * .38) * (.9 + f * .2); k[0] = mix(.52 * s, .74, z * .75); k[1] = mix(.27 * s, .57, z * .75); k[2] = mix(.15 * s, .28, z * .75); k[3] = .40 - z * .12; return; } acha(x, H - y); const p = P[r[0]], v = em(V, x * 1.3 + r[4], y * 1.4 + r[4]), sm = S(lh * 1.02, lh * .58, r[1]), s = (.62 + p.t * .36) * (.72 + v * .5) * mix(.40, 1, sm) * (.72 + S(0, 4, r[2]) * .28) * (1 + S(9, 1, r[1]) * .16), m = S(.52, .66, em(A, x, y >> 1) + (f - .5) * .16) * .55, g = S(.66, .95, p.v) * .5; k[0] = mix(s * mix(.98, 1.10, g), .62 * (.6 + f * .5), m); k[1] = mix(s, .66 * (.6 + f * .5), m); k[2] = mix(s * mix(1, .86, g), .34 * (.6 + f * .5), m); k[3] = .5 + .5 * (.92 - S(.6, .8, h) * .14); }, 6, { modo: 'mantem', telha: 1 });
  },
  // pele do cogumelo: raias finas, bordas mais escuras e verrugas claras em relevo
  chapeu() {
    const R = dado(71), G = manchas(), F = grao(), A = largas(), D = Array.from({ length: 46 }, () => [R() * N, 200 + R() * (N - 230), 5 + R() ** 2 * 17, R() * 6]), W = new Float32Array(N * N); for (const [a, b, r, s] of D) for (let j = -r * 1.6 | 0; j <= r * 1.6; j++) for (let i = -r * 1.4 | 0; i <= r * 1.4; i++) { const x = (a + i + N) & M, y = b + j | 0, g = Math.atan2(j, i), q = 1 - Math.hypot(i / .8, j / 1.15) / (r * (1 + .13 * Math.sin(g * 3 + s) + .09 * Math.sin(g * 5 + s * 2))); if (q > 0 && y >= 0 && y < N) W[y * N + x] = Math.max(W[y * N + x], q); }
    return superficie(N, N, (x, y, i) => { const v = S(0, .14, W[i]); return .4 + (G[i] - .5) * .3 + (F[i] - .5) * .10 + v * (.30 + (F[i] - .5) * .5 + (G[i] - .5) * .3); }, (k, x, y, i, h) => { const v = S(0, .10, W[i]), t = y / N, s = .74 + (G[i] - .5) * .55 + (F[i] - .5) * .16 + (em(veio(), x, 9) - .5) * .22, b = S(.0, .5, 1 - Math.abs(t - .5) * 2), e = S(.0, .0001, W[i]) * S(.12, 0, W[i]) * .25; const q = S(.52, .7, A[i]) * .3; k[0] = mix(s * mix(.62, .80, b), .86 * (.8 + F[i] * .3), v) * (1 - e); k[1] = mix(s * mix(.21, .33, b) + q * .07, .80 * (.8 + F[i] * .3), v) * (1 - e); k[2] = mix(s * mix(.15, .20, b), .66 * (.8 + F[i] * .3), v) * (1 - e); k[3] = mix(.62, .95, v); }, 5, { modo: 'mantem', vezes: [2, 1] });
  },
  // telhado de grama: tufos em camadas, capim seco e trevos
  grama() {
    const R = dado(81), G = manchas(), F = grao(), H = new Float32Array(N * N), K = new Float32Array(N * N); for (let i = 0; i < 9000; i++) { const x0 = R() * N, y0 = R() * N, L = 9 + R() * 17, d = (R() - .5) * 8, z = .2 + i / 9000 * .6 + R() * .15, t = R(); for (let s = 0; s < L; s++) { const f = s / L, x = x0 + d * f * f, y = y0 - s; for (let w = 0; w < (f < .6 ? 2 : 1); w++) { const q = ((y | 0) & M) * N + ((x + w | 0) & M), h = z * (.55 + f * .5); H[q] = h; K[q] = t; } } }
    return superficie(N, N, (x, y, i) => H[i] + (F[i] - .5) * .1, (k, x, y, i, h) => { const s = .20 + h * .62, a = S(.80, .98, K[i]), g = S(.4, .68, G[i]); k[0] = s * mix(mix(.66, .80, g), 1.14, a); k[1] = s * mix(mix(.90, .86, g), .96, a); k[2] = s * mix(.36, .54, a); k[3] = 1; }, 3.2, { modo: 'mantem', vezes: [1.4, 2] });
  },
  tronco() {
    const G = manchas(), F = grao(), V = veio(), A = largas(), p = banco('placa', () => nuvem(N, N, 15, 4, 91, 3)), a = i => Math.min(1, Math.abs(em(p, (i & M) + (A[i] - .5) * 40, i >> 9) * 2 - 1) * 4.2);
    return superficie(N, N, (x, y, i) => a(i) * .56 + (V[i] - .5) * .34 + (F[i] - .5) * .16 + G[i] * .16, (k, x, y, i, h) => { const s = .20 + h * .62, m = S(.54, .68, A[i]) * .55; k[0] = mix(s * 1.02, .30 + h * .12, m); k[1] = mix(s * .82, .33 + h * .14, m); k[2] = mix(s * .64, .16 + h * .06, m); k[3] = .98; }, 6, { modo: 'mantem', vezes: [2.6, 1.6] });
  },
};
Object.assign(RECEITAS, coberturas({ N, superficie, em, veio, manchas, grao, largas, banco, nuvem, mix }));
const prontas = {}; export const sup = n => prontas[n] ||= Object.assign(RECEITAS[n](), { nome: n });

// Um material de casa. Ao juntar as peças, `funde` refaz o encaixe da textura em metros reais e reaproveita um material por superfície.
const feitos = new Map();
export const feitoDe = (nome, cor = '#fff', op = {}) => { const s = sup(nome), m = new T.MeshStandardMaterial({ color: cor, map: s.map, normalMap: s.normalMap, roughness: .95, ...op }); m.userData.sup = s; return m; };
export const daCasa = m => { const s = m.userData.sup, k = s.nome + m.side; if (feitos.has(k)) return feitos.get(k); const n = new T.MeshStandardMaterial({ map: s.map, normalMap: s.normalMap, side: m.side, vertexColors: true, roughness: 1 }); n.userData.sup = s;
  // na sombra quase não há luz de lado, e o relevo sumia: aqui o céu aberto ilumina mais um lado da ranhura que o outro
  n.customProgramCacheKey = () => 'casa' + s.modo + (s.telha || 0); n.onBeforeCompile = q => { q.uniforms.uMedia = { value: s.media };
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute float alt; varying float vAlt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvAlt = alt;');
    // manchas largas quebram a repetição; perto do chão a parede fica úmida e suja de terra
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlt; uniform float uMedia;').replace('#include <roughnessmap_fragment>', s.telha ? 'float roughnessFactor = sampledDiffuseColor.a > .5 ? sampledDiffuseColor.a * 2. - 1. : sampledDiffuseColor.a * 2.;' : 'float roughnessFactor = sampledDiffuseColor.a;')
      .replace('#include <color_fragment>', s.telha ? 'diffuseColor.rgb *= mix( vec3( 1. ), vColor, step( .5, sampledDiffuseColor.a ) ); if ( ! gl_FrontFacing ) { float q = vMapUv.y * 11., b = fract( q ); diffuseColor.rgb = vec3( .22, .125, .070 ) * ( .8 + .4 * fract( floor( q ) * .618 ) ) * smoothstep( 0., .07, b ) * smoothstep( 1., .96, b ) * ( .8 + sampledDiffuseColor.g * .5 ); }' : `diffuseColor.rgb *= vColor; { float g = dot( texture2D( map, vMapUv * .137 + .31 ).rgb, vec3( .3333 ) ), l = g / ( uMedia * uMedia ); ${s.modo === 'mantem' ? '' : 'diffuseColor.rgb *= mix( 1., clamp( l, .72, 1.2 ), .5 );'} float sujo = smoothstep( .95, -.05, vAlt + ( l - 1. ) * .5 ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .50, .47, .33 ), sujo * .72 ); }`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= clamp( 1. + 1.15 * dot( normal - nonPerturbedNormal, mat3( viewMatrix ) * vec3( .48, .62, .62 ) ), .45, 1.7 );'); };
  feitos.set(k, n); return n; };

const _a = new T.Vector3(), _b = new T.Vector3(), _c = new T.Vector3();
// encaixa a textura na peça, em metros. g: geometria sem índice, ainda no lugar de origem; f: escala da peça; r: sorteio
export function veste(g, o, s, f, r) {
  if (o.geometry.userData.uvPronto) return; // peça curva que já traz o desenho encaixado
  if (s.modo === 'mantem') { if (s.vezes) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * s.vezes[0], u.getY(i) * s.vezes[1]); } return; }
  const p = g.attributes.position, tipo = o.geometry.type, fibra = s.modo === 'fibra', [px, py] = fibra ? s.passo : [s.passo, s.passo], ou = r(), ov = r(); if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(p.count * 2), 2)); const u = g.attributes.uv; g.computeBoundingBox(); const t = g.boundingBox.getSize(_a).clone().multiply(f), redondo = tipo === 'LatheGeometry' || tipo === 'CylinderGeometry' && !(fibra && t.y < t.x * .6);
  if (tipo === 'TorusGeometry') { const q = o.geometry.parameters, R = q.radius * f.x; for (let i = 0; i < u.count; i++) { const a = u.getX(i), b = u.getY(i); u.setXY(i, b * Math.max(.3, q.tube * f.x * 6.28 / px) + ou, a * R * q.arc / py + ov); } return; }
  if (fibra && !redondo && !['BoxGeometry', 'ExtrudeGeometry', 'CylinderGeometry'].includes(tipo)) { for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + ou, u.getY(i) + ov); return; }
  const volta = Math.max(1, Math.round(Math.PI * Math.max(t.x, t.z) / px)), eixo = fibra ? (t.x > t.y && t.x > t.z ? 0 : t.z > t.y ? 2 : 1) : 1;
  for (let i = 0; i < p.count; i += 3) { _a.fromBufferAttribute(p, i); _b.fromBufferAttribute(p, i + 1).sub(_a); _c.fromBufferAttribute(p, i + 2).sub(_a); _b.cross(_c); const nx = Math.abs(_b.x), ny = Math.abs(_b.y), nz = Math.abs(_b.z), d = nx > ny && nx > nz ? 0 : ny > nz ? 1 : 2;
    for (let k = i; k < i + 3; k++) { const q = [p.getX(k) * f.x, p.getY(k) * f.y, p.getZ(k) * f.z]; if (redondo && d !== 1) { u.setXY(k, u.getX(k) * volta, q[1] / py + ov); continue; } let a, b; if (d === eixo) { a = (d + 1) % 3; b = (d + 2) % 3; } else { b = eixo; a = 3 - d - eixo; } u.setXY(k, q[a] / px + ou, q[b] / py + ov); } }
}
