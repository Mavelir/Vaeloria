// Árvores: tronco com raízes, galhos que engrossam na junta e copa de raminhos com vãos de luz.
// Tudo sai em um desenho só por árvore. O atributo aV diz ao vento quanto cada ponto se mexe:
// x = peso do galho, y = fase do galho, z = peso da folha, w = fase da folha.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dado, S } from './terreno.js';
import { nuvem } from './superficies.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), mix = (a, b, k) => a + (b - a) * k, trava = v => v < 0 ? 0 : v > 1 ? 1 : v, TAU = Math.PI * 2;

// ---------- desenho: raminhos à esquerda (dois modelos), casca à direita ----------
const LA = 1024, BX = 528, BW = 480; // a casca ocupa 480 pontos e emenda nela mesma; as beiradas repetem para não vazar
function raminho(c, n, R) { // cor e relevo do mesmo raminho, lado a lado
  const risco = (x0, y0, x1, y1, w) => { c.strokeStyle = '#5a4a30'; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); n.strokeStyle = 'rgb(128,128,255)'; n.lineWidth = w; n.beginPath(); n.moveTo(x0, y0); n.lineTo(x1, y1); n.stroke(); };
  const fs = [], poe = (x, y, g, l) => fs.push([x, y, g + (R() - .5) * .5, l * (.8 + R() * .4)]), P = t => [256 + Math.sin(t * 2.4 + R() * .1) * 16, 500 - t * 430];
  for (let i = 0; i < 10; i++) risco(...P(i / 10), ...P((i + 1) / 10), 7 - i * .5);
  for (let i = 0; i < 12; i++) { const t = .07 + i / 13, s = i % 2 ? 1 : -1, [x, y] = P(t), a = s * (.95 - t * .35 + R() * .25), l = (205 - Math.abs(t - .36) * 190) * (.85 + R() * .25), ex = x + Math.sin(a) * l, ey = y - Math.cos(a) * l * .8; risco(x, y, ex, ey, 3); for (let k = 1; k <= 6; k++) { const q = k / 6; poe(mix(x, ex, q), mix(y, ey, q), a + (k % 2 ? .75 : -.75) * (1 - q * .85), 47); } }
  for (let i = 0; i < 9; i++) { const t = .2 + i / 11, [x, y] = P(t); poe(x, y, (i % 2 ? .8 : -.8) * (1 - t * .5), 50); } poe(...P(1), 0, 56);
  for (let i = fs.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [fs[i], fs[j]] = [fs[j], fs[i]]; }
  fs.forEach(([x, y, g, l], i) => { const alto = i / fs.length, w = l * (.30 + R() * .07), H = 78 + R() * 24, s = 38 + R() * 14, L = 27 + alto * 21 + R() * 8; // as de baixo ficam na sombra das de cima
    for (const [z, m] of [[c, 0], [n, 1]]) { z.save(); z.translate(x, y); z.rotate(g); for (const d of [-1, 1]) { z.beginPath(); z.moveTo(0, 0); z.bezierCurveTo(d * w * 1.15, -l * .28, d * w * .95, -l * .72, 0, -l); z.lineTo(0, 0); if (m) { const k = .42 * d, X = Math.cos(g) * k + Math.sin(g) * .12, Y = Math.sin(g) * k - Math.cos(g) * .12; z.fillStyle = `rgb(${128 + X * 127 | 0},${128 + Y * 127 | 0},${Math.sqrt(1 - X * X - Y * Y) * 127 + 128 | 0})`; } else { const q = z.createLinearGradient(0, 0, 0, -l); q.addColorStop(0, `hsl(${H} ${s}% ${L * .72}%)`); q.addColorStop(1, `hsl(${H - 7} ${s}% ${L * (d > 0 ? 1.12 : .96)}%)`); z.fillStyle = q; } z.fill(); }
      if (!m) { z.strokeStyle = `hsl(${H - 10} ${s}% ${L * 1.45}% / .6)`; z.lineWidth = 1.3; z.beginPath(); z.moveTo(0, 0); z.lineTo(0, -l * .92); z.stroke(); } z.restore(); } });
}
let pronto; export function atlas() {
  if (pronto) return pronto; const tela = () => { const c = document.createElement('canvas'); c.width = 512; c.height = LA; return c.getContext('2d', { willReadFrequently: true }); }, c = tela(), n = tela(), R = dado(909); for (const y of [0, 512]) { for (const z of [c, n]) { z.save(); z.beginPath(); z.rect(4, y + 4, 504, 504); z.clip(); z.translate(0, y); } raminho(c, n, R); c.restore(); n.restore(); }
  const a = c.getImageData(0, 0, 512, LA).data, b = n.getImageData(0, 0, 512, LA).data, cor = new Uint8Array(LA * LA * 4), nor = new Uint8Array(LA * LA * 4), so = [0, 0, 0]; let q = 0; for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { so[0] += a[i]; so[1] += a[i + 1]; so[2] += a[i + 2]; q++; } so.forEach((v, i) => { so[i] = v / q; });
  // casca: placas compridas, fendas fundas, trincas atravessadas e manchas de líquen
  const W = BW, d1 = nuvem(W, LA, 5, 9, 1, 3), d2 = nuvem(W, LA, 5, 9, 9, 3), F = nuvem(W, LA, 80, 22, 5, 3), G = nuvem(W, LA, 60, 60, 7, 2), M = nuvem(W, LA, 4, 6, 6, 4), H = new Float32Array(W * LA);
  const placas = (px, py, sem) => { const Q = dado(sem), P = Float32Array.from({ length: px * py * 3 }, Q); return (x, y) => { const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0, ax = 0, ay = 0, bx = 0, by = 0; for (let m = -1; m < 2; m++) for (let n = -1; n < 2; n++) { const k = (((j + m) % py + py) % py * px + ((i + n) % px + px) % px) * 3, X = i + n + .15 + P[k] * .7 - x, Y = j + m + .1 + P[k + 1] * .8 - y, d = X * X + Y * Y; if (d < a) { b = a; bx = ax; by = ay; a = d; ax = X; ay = Y; id = P[k + 2]; } else if (d < b) { b = d; bx = X; by = Y; } } const dx = Math.abs(ax - bx), dy = Math.abs(ay - by); sai[0] = Math.sqrt(b) - Math.sqrt(a) + .26 * S(.35, .8, dy / (dx + dy + 1e-4)); /* trinca deitada é mais rasa que sulco em pé */ sai[1] = id; return sai; }; }, sai = [0, 0], G1 = placas(15, 7, 11), G2 = placas(34, 15, 12);
  for (let y = 0, i = 0; y < LA; y++) for (let x = 0; x < W; x++, i++) { const u = d1[i] - .5, v = d2[i] - .5; let [e, id] = G1(x / W * 15 + u * 1.7, y / LA * 7 + v * 1.8); const grande = S(-.10, .42, e - (F[i] - .5) * .4); [e] = G2(x / W * 34 + u * 3.8, y / LA * 15 + v * 3); const menor = S(-.10, .40, e - (F[i] - .5) * .3); H[i] = grande * (.42 + id * .16) + menor * (.08 + grande * .16) + (F[i] - .5) * .36 + (G[i] - .5) * .14 + .06; }
  for (let y = 0; y < LA; y++) for (let x = 0; x < LA; x++) { const o = (y * LA + x) * 4;
    if (x < 512) { const i = (y * 512 + x) * 4, v = a[i + 3]; for (let k = 0; k < 3; k++) { cor[o + k] = v > 8 ? a[i + k] : so[k]; nor[o + k] = v > 8 ? b[i + k] : k === 2 ? 255 : 128; } cor[o + 3] = v; nor[o + 3] = 255; continue; }
    const u = ((x - BX) % W + W) % W, L = y * W, i = L + u, h = H[i], gx = (H[L + (u + W - 1) % W] - H[L + (u + 1) % W]) * 4.2, gy = (H[((y + LA - 1) % LA) * W + u] - H[((y + 1) % LA) * W + u]) * 4.2, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), s = .15 + trava(h) * .36, m = M[i], li = S(.60, .70, m) * S(.45, .7, h) * .4;
    cor[o] = trava(mix(s * (1.02 + m * .10), .43, li)) * 255; cor[o + 1] = trava(mix(s * (.76 + m * .14), .45, li)) * 255; cor[o + 2] = trava(mix(s * (.54 + m * .16), .33, li)) * 255; cor[o + 3] = 255; nor[o] = (gx * l * .5 + .5) * 255; nor[o + 1] = (gy * l * .5 + .5) * 255; nor[o + 2] = (l * .5 + .5) * 255; nor[o + 3] = 255; }
  const tx = (d, srgb) => { const t = new T.DataTexture(d, LA, LA); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  return pronto = { map: tx(cor, 1), normalMap: tx(nor) };
}

// ---------- madeira ----------
const uCasca = k => (BX + k * BW) / LA;
// um pedaço de madeira ao longo de uma curva; vento(t) dá o peso e a fase naquele ponto
function madeira(curva, raio, seg, lados, vento, op = {}) {
  const g = new T.TubeGeometry(curva, seg, 1, lados), p = g.attributes.position, nn = g.attributes.normal, u = g.attributes.uv, c = new Float32Array(p.count * 3), a = new Float32Array(p.count * 4), q = V(), L = curva.getLength(), v0 = op.v0 || 0, inteira = op.tronco;
  for (let i = 0; i <= seg; i++) { const t = i / seg; curva.getPointAt(t, q); const r = raio(t), [w, f] = vento(t); for (let k = 0; k <= lados; k++) { const n = i * (lados + 1) + k, x = p.getX(n) - q.x, y = p.getY(n) - q.y, z = p.getZ(n) - q.z; let e = r; if (inteira) { const an = Math.atan2(z, x), b = Math.min(1, Math.max(0, 1 - (q.y - .12) / 1.15)); e *= 1 + b * b * (.95 + .7 * Math.cos(an * 5 + inteira)) + (Math.sin(an * 3 + q.y * 1.1 + inteira) * .05 + Math.sin(an * 7 - q.y * 1.7) * .03); } p.setXYZ(n, q.x + x * e, q.y + y * e, q.z + z * e);
    const roda = k / lados; u.setXY(n, uCasca(inteira ? roda * op.voltas : v0 % .5 + (1 - Math.abs(roda * 2 - 1)) * Math.min(.5, .12 + r * 1.3)), t * L / 2.7 + v0); const s = op.luz(q.y), mu = inteira ? S(1.5, .1, q.y) * (.4 + .6 * S(-.3, .6, Math.sin(Math.atan2(z, x) + inteira))) : 0; c.set([s * mix(1, .80, mu), s * mix(1, .96, mu), s * mix(1, .74, mu)], n * 3); a.set([w, f, 0, 0], n * 4); } }
  if (inteira) { g.computeVertexNormals(); for (let i = 0; i <= seg; i++) { const m = i * (lados + 1), k = m + lados; q.set(nn.getX(m) + nn.getX(k), nn.getY(m) + nn.getY(k), nn.getZ(m) + nn.getZ(k)).normalize(); nn.setXYZ(m, q.x, q.y, q.z); nn.setXYZ(k, q.x, q.y, q.z); } }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('aV', new T.BufferAttribute(a, 4)); if (!inteira || op.voltas < 2) return g;
  // tronco grosso: a casca dá duas voltas, uma em cada metade, cada qual com seu trecho do desenho
  return mergeGeometries([0, 1].map(h => { const m = g.clone(), w = m.attributes.uv, ix = []; for (let i = 0; i < w.count; i++) w.setX(i, w.getX(i) - h * BW / LA); const id = g.index.array; for (let i = 0; i < id.length; i += 6) if (((i / 6 % lados) >= lados / 2 ? 1 : 0) === h) ix.push(...id.slice(i, i + 6)); m.setIndex(ix); return m; }));
}

// ---------- folhas ----------
// tufos: [x, y, z, raio, peso, fase]. Cada raminho nasce dentro do tufo e aponta para fora, um pouco caído
function raminhos(tufos, quantos, tam, R) {
  let cy = 0, r = 0; for (const t of tufos) cy += t[1] / tufos.length; for (const t of tufos) r = Math.max(r, Math.hypot(t[0], t[1] - cy, t[2]) + t[3]); const l = [], v = V(), q = V();
  for (const [x, y, z, rt, w = 0, f = 0] of tufos) for (let i = 0; i < quantos; i++) { const o = Math.acos(1 - 1.86 * (i + .5) / quantos), an = i * 2.39996 + x * 3 + z; v.set(Math.sin(o) * Math.cos(an), Math.cos(o), Math.sin(o) * Math.sin(an)); const d = V(R() - .5, R() - .5, R() - .5).multiplyScalar(1.7).addScaledVector(v, .85); d.y -= .22; d.normalize(); const c = V(x, y, z).addScaledVector(v, rt * (.30 + R() * .38)), n = v.clone().addScaledVector(d, -v.dot(d)).normalize(), a = V().crossVectors(d, n), t = tam * (.78 + R() * .44), ponta = q.copy(c).addScaledVector(d, t * .6), fora = Math.hypot(ponta.x, ponta.y - cy, ponta.z) / r, N = ponta.clone().sub(V(0, cy - r * .35, 0)).normalize().lerp(v, .5).normalize();
    const lum = (.58 + .62 * S(.25, .95, fora)) * (.80 + .20 * S(-.6, .7, v.y)) * (.88 + R() * .24); l.push({ c, d, a, N, t, w, f, lp: R(), cel: R() < .5 ? 0 : .5, cor: [lum * (.94 + R() * .16), lum, lum * (.80 + R() * .2)] }); }
  return l;
}
function folhas(lista, passo = 1, esc = 1) {
  const p = [], n = [], u = [], c = [], a = [], id = []; for (let i = 0; i < lista.length; i += passo) { const { c: o, d, a: s, N, t, w, f, lp, cel, cor } = lista[i], k = p.length / 3, L = t * esc, B = L * .5; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(o.x + s.x * x * B + d.x * y * L, o.y + s.y * x * B + d.y * y * L, o.z + s.z * x * B + d.z * y * L); n.push(N.x, N.y, N.z); u.push((x * .49 + .5) * .5, cel + .5 * (.985 - y * .965)); const e = .72 + y * .28; c.push(cor[0] * e, cor[1] * e, cor[2] * e); a.push(w, f, .15 + y * .85, lp); } id.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('aV', new T.Float32BufferAttribute(a, 4)); g.setIndex(id); return g;
}
// só folhas, para arbustos e copas avulsas; niveis: [[passo, escala], …]
export const folhagem = (tufos, quantos, tam, sem, niveis = [[1, 1]]) => { const l = raminhos(tufos, quantos, tam, dado(sem)); return niveis.map(([p, e]) => folhas(l, p, e)); };

// ---------- a árvore inteira, com um esqueleto só para todos os níveis de detalhe ----------
// op: { sem, alt, r, ponta, torto, ramos, de, ate, longo(t), sobe(t), filhos, tufo, folhas, tam, topo, niveis }
export function arvore(op) {
  const R = dado(op.sem), eixo = Array.from({ length: 6 }, (_, i) => { const t = i / 5, y = t * op.alt; return V(Math.sin(y * .75 + op.sem) * op.torto * S(0, .3, t), y - .95 * (1 - t) ** 3, Math.cos(y * .6 + op.sem * 2) * op.torto * S(0, .3, t)); }), tronco = new T.CatmullRomCurve3(eixo), rT = t => mix(op.r, op.ponta, t ** .8), gal = [], tuf = [];
  for (let i = 0; i < op.ramos; i++) { const k = op.ramos > 1 ? i / (op.ramos - 1) : 0, t = mix(op.de, op.ate, k), o = tronco.getPointAt(t), an = i * 2.39996 + op.sem, l = op.longo(k) * (.86 + R() * .28), so = op.sobe(k) * (.85 + R() * .3), D = V(Math.cos(an), 0, Math.sin(an)), P = V(-D.z, 0, D.x), at = (a, b, c) => o.clone().addScaledVector(D, l * a).addScaledVector(P, l * c).add(V(0, so * b, 0)), z = (R() - .5) * .34, r = rT(t) * .56, f = R(), peso = l / 2.6, cur = new T.CatmullRomCurve3([at(0, 0, 0), at(.22, .16, z * .3), at(.62, .56, z), at(1, 1, z * .4)]);
    gal.push({ cur, raio: s => r * (.20 + .80 * (1 - s) ** .9) * (1 + .75 * Math.max(0, 1 - s / .14) ** 2), vento: s => [peso * s ** 1.5, f], filho: 0, l }); const F = cur.getPointAt(1); tuf.push([F.x, F.y + op.tufo * .18, F.z, op.tufo * (.92 + R() * .25), peso, f]);
    for (let j = 0; j < op.filhos; j++) { const s = .42 + j / op.filhos * .42, b = cur.getPointAt(s), lado = j % 2 ? 1 : -1, g = an + lado * (.65 + R() * .45), m = l * (.52 - j * .05) * (.85 + R() * .3), e = V(b.x + Math.cos(g) * m, b.y + so * .30 + m * .22, b.z + Math.sin(g) * m), rf = r * (.62 - s * .32), w0 = peso * s ** 1.5; gal.push({ cur: new T.CatmullRomCurve3([b, V(mix(b.x, e.x, .5), mix(b.y, e.y, .36), mix(b.z, e.z, .5)), e]), raio: q => rf * (1 - q * .72) * (1 + .5 * Math.max(0, 1 - q / .2) ** 2), vento: q => [mix(w0, peso * 1.05, q), f], filho: 1 }); tuf.push([e.x, e.y + op.tufo * .12, e.z, op.tufo * (.72 + R() * .25), peso * 1.05, f]); } }
  const C = tronco.getPointAt(1); for (const [x, y, z, e] of op.topo) tuf.push([C.x + x, C.y + y, C.z + z, e, .35, .5]);
  const pe = Math.min(...tuf.map(t => t[1] - t[3])), luz = y => mix(1, .52, S(pe - .6, pe + 1.6, y)) * mix(.62, 1, S(-.1, .7, y)), lista = raminhos(tuf, op.folhas, op.tam, R);
  const feitas = op.niveis.map(n => mergeGeometries([madeira(tronco, rT, n.seg, n.lados, () => [0, 0], { tronco: op.sem + 1, voltas: n.lados % 4 || op.r < .5 ? 1 : 2, luz }), ...gal.filter(g => g.filho ? n.filhos : n.ramos).map((g, i) => madeira(g.cur, g.raio, g.filho ? n.filhos[0] : n.ramos[0], g.filho ? n.filhos[1] : n.ramos[1], g.vento, { luz, v0: i * .37 % 1 })), folhas(lista, n.passo, n.esc)])); feitas.tufos = tuf.map(t => [t[0], t[1] - .05, t[2], t[3] * .55 + op.tam * .82]); /* até onde as folhas chegam */ return feitas;
}
const PERTO = { seg: 14, lados: 16, ramos: [6, 6], filhos: [3, 4], passo: 1, esc: 1 }, MEIO = { seg: 5, lados: 8, ramos: [3, 4], filhos: null, passo: 3, esc: 1.6 }, LONGE = { seg: 2, lados: 4, ramos: null, filhos: null, passo: 8, esc: 2.35 };
// a mata: larga, alta e baixa
export const daMata = () => [
  { sem: 3, alt: 6.1, r: .33, ponta: .11, torto: .22, ramos: 7, de: .56, ate: .96, longo: k => 2.35 - k * .75, sobe: k => .85 + k * .75, filhos: 2, tufo: .92, folhas: 13, tam: 1.12, topo: [[0, .7, 0, 1], [.7, .25, .4, .75], [-.6, .3, -.5, .8]] },
  { sem: 8, alt: 8.1, r: .32, ponta: .08, torto: .16, ramos: 11, de: .46, ate: .97, longo: k => 1.62 - k * .85, sobe: k => .55 + k * .35, filhos: 1, tufo: .86, folhas: 13, tam: 1.05, topo: [[0, .5, 0, .8], [.1, 1.1, -.1, .6]] },
  { sem: 14, alt: 4.5, r: .36, ponta: .13, torto: .30, ramos: 7, de: .58, ate: .97, longo: k => 2.7 - k * .9, sobe: k => .55 + k * .75, filhos: 2, tufo: .88, folhas: 13, tam: 1.12, topo: [[0, .7, 0, .95], [.8, .4, -.4, .7], [-.7, .4, .5, .75]] }
].map(o => arvore({ ...o, niveis: [PERTO, MEIO, LONGE] }));
// a árvore grande do vilarejo
export const daVila = () => arvore({ sem: 21, alt: 8.4, r: .60, ponta: .20, torto: .38, ramos: 9, de: .43, ate: .97, longo: k => 3.7 - k * 1.3, sobe: k => 1.9 + k * .7, filhos: 3, tufo: 1.18, folhas: 12, tam: 1.5, topo: [[0, 1, 0, 1.4], [1, .5, .7, 1.1], [-1, .5, -.6, 1.1], [.3, .4, -1.1, 1]], niveis: [{ seg: 18, lados: 20, ramos: [8, 8], filhos: [4, 5], passo: 1, esc: 1 }] });

// ---------- vento ----------
// a rajada é uma onda que atravessa a mata: tronco devagar, galhos um pouco mais, folhas tremendo soltas
export const VENTO = `{ vec2 D=vec2(.83,.558),L=D;
  #ifdef USE_INSTANCING
    L=normalize(vec2(dot(instanceMatrix[0].xz,D),dot(instanceMatrix[2].xz,D)));
  #endif
  float o=dot(raizI.xz,D),fs=fract(sin(dot(raizI.xz,vec2(12.98,78.23)))*43758.5)*6.283,ra=.5+.5*sin(o*.085-uT*.62+sin(dot(raizI.xz,vec2(-.558,.83))*.06+uT*.11)*1.4); ra*=ra*(.72+.28*sin(o*.23-uT*1.5));
  float h=max(position.y,0.)/9.,b=h*h; transformed.xz+=L*b*(.16*ra+.045*sin(uT*.7+fs))+vec2(-L.y,L.x)*b*.035*sin(uT*.52+fs*2.);
  float g=aV.y*6.283+fs; transformed.y+=aV.x*(.035+.12*ra)*sin(uT*1.3+g); transformed.xz+=L*aV.x*((.03+.09*ra)*sin(uT*1.05+g*1.7)+.07*ra);
  float q=aV.w*6.283+fs; transformed+=vec3(sin(uT*(3.6+aV.w*2.)+q),sin(uT*(4.6+aV.w*2.2)+q*1.7),cos(uT*(4.1-aV.w)+q))*aV.z*(.014+.055*ra); }`;

// folhas e galhos finos entre a câmera e a Mavelir (ou colados na câmera) se desfazem; o tronco fica
export const ABRE = `{ vec4 pw=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    pw=instanceMatrix*pw;
  #endif
  vec3 P=(modelMatrix*pw).xyz-uOlho,B=uJog+vec3(0.,1.05,0.)-uOlho; float l=length(B),t=clamp(dot(P,B)/(l*l+.01),0.,.9); vSome=l>9.?0.:step(.015,aV.x+aV.z)*max(1.-smoothstep(.75,1.35,distance(P,B*t)),1.-smoothstep(1.,1.7,length(P))); }`;

// de perto, a casca ganha uma segunda camada mais fina: fibras, lascas e grão. Some em poucos metros.
export const DETALHE = `if(vMapUv.x>.5){ pertoC=smoothstep(11.,3.,vViewPosition.z>0.?vViewPosition.z:9e3); if(pertoC>0.){ const vec2 E=vec2(${(BX / LA).toFixed(6)},0.),M=vec2(${(BW / LA).toFixed(6)},1.); vec2 b=(vMapUv-E)/M,k=vec2(3.,2.),gx=dFdx(vMapUv)*k,gy=dFdy(vMapUv)*k,q=b*k+vec2(.37,.19); detUv=fract(q)*M+E;
  vec3 d=textureGrad(map,detUv,gx,gy).rgb; detN=(textureGrad(normalMap,detUv,gx,gy).xy*2.-1.)*pertoC; vec2 k2=vec2(9.,7.); vec3 d2=textureGrad(map,fract(b*k2+.61)*M+E,dFdx(vMapUv)*k2,dFdy(vMapUv)*k2).rgb; float l=dot(d,vec3(.35,.5,.15))/.085,l2=dot(d2,vec3(.35,.5,.15))/.085; diffuseColor.rgb*=mix(1.,clamp(.45+.55*l,.4,1.5)*clamp(.68+.32*l2,.6,1.3),pertoC); } }`;
