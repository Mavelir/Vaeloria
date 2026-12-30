// O morro do vilarejo: patamares com beirada de pedra, escadarias e o leito do riacho.
// Tudo é medida pura (sem desenho), para o chão, a grama, os bichos e a câmera concordarem.
const S = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, BASE = .72;
const curva = (l, n = 5) => { const o = []; l.forEach((_, i) => { const a = l[(i + l.length - 1) % l.length], b = l[i], c = l[(i + 1) % l.length], d = l[(i + 2) % l.length]; for (let k = 0; k < n; k++) { const f = k / n; o.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f))); } }); return o; };
export const PATAMARES = [
  [2, [[-9.5, 12.6], [-7, 11.6], [-4.4, 10.9], [-1.8, 9.3], [1, 9], [4.5, 8.5], [8.4, 9.6], [11.5, 11.8], [14.5, 13.6], [18, 15.7], [22.5, 18.6], [27, 22.2], [33, 28], [36, 38], [20, 46], [0, 48], [-20, 46], [-33, 38], [-29, 27.7], [-23, 22.7], [-18, 18.8], [-13.4, 15.2]]],
  [2.3, [[-7.6, 18], [-4.6, 17], [0, 17.3], [4.5, 16.6], [9, 17.6], [13, 20.4], [15.5, 25], [17.5, 32], [16, 42], [0, 45], [-14, 42], [-15.5, 32], [-13, 25], [-10.6, 20.6]]],
  [1.25, [[-3.4, -10.4], [-6.5, -11.3], [-10.5, -12.9], [-15, -16.1], [-20, -20.2], [-27, -26], [-27, -36], [-12, -42], [-4.6, -38], [-3.4, -28], [-3, -18]]],
  [1.25, [[3.6, -10.8], [7.5, -11.6], [12, -14.2], [17, -17.6], [22, -21], [28, -26], [28, -36], [14, -42], [6.6, -38], [4.6, -28], [3.5, -18]]],
].map(([h, l]) => { const p = curva(l), x = p.map(a => a[0]), z = p.map(a => a[1]); return { h, p, cx: [Math.min(...x) - 1, Math.max(...x) + 1, Math.min(...z) - 1, Math.max(...z) + 1] }; });
export const ESCADAS = [[[2.6, 5.4], [3, 7.1], [2, 9], [.7, 10.9]], [[.1, 13], [-1.5, 14.7], [-1.3, 16.8], [0, 18.9]], [[-4.5, -8.3], [-5.5, -10.2], [-6.5, -12.3]], [[4.7, -8.6], [5.8, -10.5], [6.9, -12.6]]].map((l, i) => { const p = []; for (let k = 0; k <= 24; k++) { const u = k / 24 * (l.length - 1), a = Math.min(l.length - 2, u | 0), f = u - a, A = l[Math.max(0, a - 1)], B = l[a], C = l[a + 1], D = l[Math.min(l.length - 1, a + 2)]; p.push([0, 1].map(q => .5 * (2 * B[q] + (C[q] - A[q]) * f + (2 * A[q] - 5 * B[q] + 4 * C[q] - D[q]) * f * f + (3 * B[q] - A[q] - 3 * C[q] + D[q]) * f * f * f))); } const s = [0]; for (let k = 1; k <= 24; k++) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); const [de, ate] = [[BASE, BASE + 2], [BASE + 2, BASE + 4.3], [BASE, BASE + 1.25], [BASE, BASE + 1.25]][i]; return { p, s, l: s[24], de, ate }; });
export const LAGUINHO = { x: -4.4, z: 8.7, r: 1.9, y: BASE - .16 }, RIACHO = [[-5, 18.6], [-5, 17], [-5.3, 15.4], [-4.6, 13.6], [-5, 12.2], [-4.4, 10.9]];
const reta = (x, z, a, b) => { const u = b[0] - a[0], v = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1))); return [Math.hypot(x - a[0] - u * t, z - a[1] - v * t), t]; };
// distância até a beirada: positiva dentro
export function dentro(q, x, z) { if (x < q.cx[0] || x > q.cx[1] || z < q.cx[2] || z > q.cx[3]) return -9; let d = 9801, c = false; const L = q.p; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const xi = L[i][0], zi = L[i][1], xj = L[j][0], zj = L[j][1]; if (zi > z !== zj > z && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; const u = xi - xj, v = zi - zj, p = x - xj, o = z - zj; let t = (p * u + o * v) / (u * u + v * v || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const g = p - u * t, h = o - v * t, k = g * g + h * h; if (k < d) d = k; } d = Math.sqrt(d); return c ? d : -d; }
export function naEscada(x, z, folga = 2) { for (const e of ESCADAS) { const C = e.cx ||= [Math.min(...e.p.map(a => a[0])), Math.max(...e.p.map(a => a[0])), Math.min(...e.p.map(a => a[1])), Math.max(...e.p.map(a => a[1]))]; if (x < C[0] - folga || x > C[1] + folga || z < C[2] - folga || z > C[3] + folga) continue; let m = folga, h = 0; for (let k = 0; k < 24; k++) { const [d, t] = reta(x, z, e.p[k], e.p[k + 1]); if (d < m) { m = d; h = (e.s[k] + (e.s[k + 1] - e.s[k]) * t) / e.l; } } if (m < folga) return [m, e.de + (e.ate - e.de) * h, h, e]; } return null; }
export const DEGRAU = e => Math.round((e.ate - e.de) / .168);
// altura do degrau de pedra em que se pisa
export function degrau(x, z) { if (Math.hypot(x, z) > 22) return -9; const q = naEscada(x, z, 1.3); if (!q || q[2] < .001 || q[2] > .999) return -9; const n = DEGRAU(q[3]); return q[3].de + Math.ceil(q[2] * n) / n * (q[3].ate - q[3].de); }
export const noRiacho = (x, z) => { let d = Math.hypot(x - LAGUINHO.x, z - LAGUINHO.z) - LAGUINHO.r; for (let i = 1; i < RIACHO.length; i++) d = Math.min(d, reta(x, z, RIACHO[i - 1], RIACHO[i])[0] - .55); return d; };
export const noFio = (x, z) => { let d = 99; for (let i = 1; i < RIACHO.length; i++) d = Math.min(d, reta(x, z, RIACHO[i - 1], RIACHO[i])[0]); return d; }; // só o fio de água, sem o laguinho
export const cheio = r => 1 - S(33, 50, r);
// quanto o morro soma ao chão liso da praça
export function morro(h, x, z) {
  const r = Math.hypot(x, z); if (r > 50) return h; const k = cheio(r); let m = 0; for (const q of PATAMARES) { const d = dentro(q, x, z); if (d > -.3) m += q.h * S(-.12, .22, d); } h += m * k;
  if (r < 24) { const e = naEscada(x, z, 1.9); if (e) h += (e[1] - .24 * S(0, .05, e[2]) * S(1, .95, e[2]) - h) * S(1.75, 1.2, e[0]); if (z > 6 && x < -1 && x > -8) { const w = noRiacho(x, z); h -= S(.35, -.35, w) * (Math.hypot(x - LAGUINHO.x, z - LAGUINHO.z) < LAGUINHO.r + .4 ? .55 : .24); } }
  return h;
}
// perto de uma beirada a grama não nasce e o passo é barrado
export const beira = (x, z) => Math.hypot(x, z) > 48 ? 9 : Math.min(...PATAMARES.map(q => Math.abs(dentro(q, x, z))));
