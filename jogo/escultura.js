// Argila digital: cada forma é uma função de distância; as formas se fundem e depois ganham pele.
// Serve para o Liven e, mais tarde, para os outros personagens.
import * as T from 'three';
const lim = v => v < 0 ? 0 : v > 1 ? 1 : v;
export const passa = (a, b, v) => { const t = lim((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const esf = (a, b, c, r) => (x, y, z) => Math.hypot(x - a, y - b, z - c) - r;
export function eli(a, b, c, rx, ry, rz, giro) {
  const m = giro && new T.Matrix4().makeRotationFromEuler(new T.Euler(...giro)).transpose().elements;
  return (x, y, z) => { x -= a; y -= b; z -= c; if (m) { const X = m[0] * x + m[4] * y + m[8] * z, Y = m[1] * x + m[5] * y + m[9] * z; z = m[2] * x + m[6] * y + m[10] * z; x = X; y = Y; } const k = Math.hypot(x / rx, y / ry, z / rz), q = Math.hypot(x / (rx * rx), y / (ry * ry), z / (rz * rz)); return q < 1e-6 ? -Math.min(rx, ry, rz) : k * (k - 1) / q; };
}
export function cone(p, q, r1, r2 = r1) { const [a, b, c] = p, u = q[0] - a, v = q[1] - b, w = q[2] - c, n = u * u + v * v + w * w; return (x, y, z) => { x -= a; y -= b; z -= c; const h = lim((x * u + y * v + z * w) / n); return Math.hypot(x - u * h, y - v * h, z - w * h) - (r1 + (r2 - r1) * h); }; }
export const funda = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const junta = (k, ...f) => (x, y, z) => { let d = f[0](x, y, z); for (let i = 1; i < f.length; i++) d = funda(d, f[i](x, y, z), k); return d; };
export const tira = (k, a, b) => (x, y, z) => -funda(-a(x, y, z), b(x, y, z), k);
// fio grosso que afina: mecha de cabelo, dedo, manga
export function fio(pts, raios) { const s = pts.slice(1).map((p, i) => cone(pts[i], p, raios[i], raios[i + 1])), c = pts.reduce((m, p) => m.map((v, i) => v + p[i] / pts.length), [0, 0, 0]), R = Math.max(...pts.map((p, i) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) + raios[i])); const f = (x, y, z) => { let d = 1e9; for (const g of s) { const v = g(x, y, z); if (v < d) d = v; } return d; }; f.longe = (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - R; return f; }
export const maco = (k, base, fios) => (x, y, z) => { let d = base(x, y, z); for (const f of fios) if (f.longe(x, y, z) < d + k) d = funda(d, f(x, y, z), k); return d; };

// tira a pele da forma (surface nets), pulando os blocos vazios
export function esculpe(f, [x0, y0, z0, x1, y1, z1], h) {
  const B = 6, nx = Math.ceil((x1 - x0) / h / B) * B + 1, ny = Math.ceil((y1 - y0) / h / B) * B + 1, nz = Math.ceil((z1 - z0) / h / B) * B + 1, sx = nx * ny, g = new Float32Array(nx * ny * nz).fill(1), meio = B * h / 2, raio = meio * 1.7321 * 1.35 + h;
  for (let k = 0; k < nz - 1; k += B) for (let j = 0; j < ny - 1; j += B) for (let i = 0; i < nx - 1; i += B) { const d = f(x0 + i * h + meio, y0 + j * h + meio, z0 + k * h + meio), cheio = Math.abs(d) < raio; if (!cheio && d > 0) continue; for (let c = 0; c <= B; c++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const n = i + a + (j + b) * nx + (k + c) * sx; if (cheio) g[n] = f(x0 + (i + a) * h, y0 + (j + b) * h, z0 + (k + c) * h); else if (g[n] === 1) g[n] = d; } }
  const id = new Int32Array(nx * ny * nz).fill(-1), p = [], t = [], c = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const n = i + j * nx + k * sx; let m = 0; for (let q = 0; q < 8; q++) { c[q] = g[n + (q & 1) + (q >> 1 & 1) * nx + (q >> 2) * sx]; if (c[q] < 0) m |= 1 << q; } if (!m || m === 255) continue; let X = 0, Y = 0, Z = 0, w = 0; for (let a = 0; a < 8; a++) for (const e of [1, 2, 4]) { const b = a | e; if (b === a || (c[a] < 0) === (c[b] < 0)) continue; const u = c[a] / (c[a] - c[b]); X += (a & 1) + (e === 1 ? u : 0); Y += (a >> 1 & 1) + (e === 2 ? u : 0); Z += (a >> 2) + (e === 4 ? u : 0); w++; } id[n] = p.length / 3; p.push(x0 + (i + X / w) * h, y0 + (j + Y / w) * h, z0 + (k + Z / w) * h); }
  const face = (a, b, c, d, v) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; v ? t.push(a, b, c, a, c, d) : t.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const n = i + j * nx + k * sx, s = g[n] < 0; if (s !== g[n + 1] < 0) face(id[n], id[n - nx], id[n - nx - sx], id[n - sx], s); if (s !== g[n + nx] < 0) face(id[n], id[n - sx], id[n - sx - 1], id[n - 1], s); if (s !== g[n + sx] < 0) face(id[n], id[n - 1], id[n - 1 - nx], id[n - nx], s); }
  const N = new Float32Array(p.length), e = h * .6; for (let i = 0; i < p.length; i += 3) { let x = p[i], y = p[i + 1], z = p[i + 2]; for (let q = 0; q < 2; q++) { const d = f(x, y, z), a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; if (!q) { const s = Math.max(-h * .5, Math.min(h * .5, d)) * .8; x -= a / l * s; y -= b / l * s; z -= c / l * s; } } p[i] = x; p[i + 1] = y; p[i + 2] = z; }
  return { p, N, t };
}
// junta várias partes esculpidas em uma malha só, com cor e pesos dos ossos em cada ponto
export function monta(partes, nomes) {
  const p = [], n = [], c = [], si = [], sw = [], id = [], k = new T.Color();
  for (const q of partes) { const m = esculpe(q.f, q.caixa, q.h), b = p.length / 3; for (let i = 0; i < m.p.length; i += 3) { const x = m.p[i], y = m.p[i + 1], z = m.p[i + 2], N = [m.N[i], m.N[i + 1], m.N[i + 2]]; p.push(x, y, z); n.push(...N); q.cor(k, x, y, z, N); c.push(k.r, k.g, k.b); const w = q.peso(x, y, z).filter(a => a[1] > .004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((a, b) => a + b[1], 0); for (let a = 0; a < 4; a++) { si.push(w[a] ? nomes.indexOf(w[a][0]) : 0); sw.push(w[a] ? w[a][1] / s : 0); } } for (const i of m.t) id.push(i + b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('skinIndex', new T.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(sw, 4)); g.setIndex(id); return g;
}
