// Pedras antigas: blocos lavrados e gastos, colunas de tambores com sulcos, arco de pedras encaixadas e pedras em pé.
// Aqui só nasce a forma; o desenho da pedra (relevo, musgo, líquen) vem de matRocha (pedras.js), sem esticar.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { S, dado, ruido } from './terreno.js';
const r3 = (x, y, z, f, s) => (ruido(x * f + s * 3.7, (y + z * .7) * f + s) + ruido(z * f + s * 2.3 + 9, (y - x * .6) * f + 5)) / 2, TAU = Math.PI * 2;
export const TOM = { ruina: [.37, .315, .235], circulo: [.265, .255, .222], lago: [.27, .258, .228] };

// h: altura do pé até onde o limo sobe
const veste = (g, tom, sem, limo = .3) => { g.computeBoundingBox(); const y0 = g.boundingBox.min.y, H = g.boundingBox.max.y - y0; const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = .84 + r3(p.getX(i), p.getY(i), p.getZ(i), .9, sem + 4) * .34; const x = p.getX(i), y = p.getY(i), z = p.getZ(i), m = limo * S(.42, .72, r3(x, y, z, 1.3, sem + 20) + .34 * S(1.3, .2, y - y0) - .10 * S(.2, 1, (y - y0) / H)); c.set(tom.map((v, q) => (v + ([.150, .150, .066][q] - v) * m) * k), i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };

// Bloco de quinas roídas, com lascas arrancadas. 'forma' entorta o que for preciso antes de fechar a luz.
export function bloco(w, h, d, { sem = 1, q = .05, gasta = .035, lasca = 1, tom = TOM.ruina, n = .15, limo, forma } = {}) {
  const tam = [w, h, d], N = tam.map(t => Math.min(26, Math.max(4, Math.round(t / n)))), g0 = new T.BoxGeometry(1, 1, 1, ...N), P = g0.attributes.position;
  const passo = (u, N, t) => { const k = Math.round((u + .5) * N), m = t / 2; return k === 0 ? -m : k === N ? m : k === 1 ? -m + q : k === N - 1 ? m - q : -m + q + (t - 2 * q) * (k - 1) / (N - 2); };
  for (let i = 0; i < P.count; i++) { const v = [P.getX(i), P.getY(i), P.getZ(i)].map((u, k) => passo(u, N[k], tam[k])), c = v.map((u, k) => Math.max(-tam[k] / 2 + q, Math.min(tam[k] / 2 - q, u))), l = Math.hypot(...v.map((u, k) => u - c[k])) || 1; P.setXYZ(i, ...v.map((u, k) => c[k] + (u - c[k]) / l * q)); }
  g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-4); g.computeVertexNormals(); const p = g.attributes.position, no = g.attributes.normal, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), e = [x, y, z].map((u, k) => S(tam[k] / 2 - .20, tam[k] / 2 - .01, Math.abs(u))), quina = Math.max(e[0] * e[1], e[1] * e[2], e[0] * e[2]), cai = (r3(x, y, z, 1.4, sem) - .5) * gasta * 2.6 + (r3(x, y, z, 4.6, sem) - .5) * gasta * 1.5 - quina * lasca * (.02 + .13 * S(.52, .72, r3(x, y, z, 2.3, sem + 7)));
    v.set(x + no.getX(i) * cai, y + no.getY(i) * cai, z + no.getZ(i) * cai); if (forma) forma(v); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return veste(g, tom, sem, limo);
}

// Pedra em pé: larga embaixo, torta, com o alto quebrado de lado. A origem fica no meio, como numa caixa.
export function menir(h, sem, { w = 1.25, d = .74, tom = TOM.circulo } = {}) {
  const R = dado(700 + sem * 31), lado = R() < .5 ? -1 : 1, cai = .28 + R() * .5, afina = .16 + R() * .20, barriga = (R() - .5) * .16, vira = (R() - .5) * .35, corte = .30 + R() * .35;
  return bloco(w, h, d, { sem, tom, limo: .95, q: .10, gasta: .085, lasca: 1.5, n: .165, forma(v) { const t = Math.max(0, v.y / h + .5), k = 1 - afina * t ** 1.7, x = v.x * k + Math.sin(t * 2.6 + sem) * barriga, z = v.z * (1 - .30 * t * t), a = vira * t, u = v.x / w * lado + .5;
    const alto = S(.62, 1, t); v.y -= alto * (Math.max(0, u - .25) * cai + Math.max(0, u - 1 + corte) * cai * .8 + Math.abs(v.z) / d * .12); const f = S(.52, .5, Math.abs(x - barriga * 2 + (ruido(v.y * 1.6 + sem, sem) - .5) * .5) / .07 - .1) * S(.15, .4, t) * .035; // uma fenda antiga, de cima a baixo
    v.x = x * Math.cos(a) + z * Math.sin(a); v.z = -x * Math.sin(a) + z * Math.cos(a); v.z -= Math.sign(v.z) * f; } });
}

// Coluna de tambores empilhados, com sulcos que o tempo apagou em parte. Vai de y = 0 até H; o topo é quase plano, para pisar.
export function coluna(r, H, sem, { capitel = false, tom = TOM.ruina, fundo = false } = {}) {
  const R = dado(900 + sem * 17), F = 14, A = F * 4, alt = H - (capitel ? .46 : 0), nT = Math.max(1, Math.round(alt / (.72 + R() * .16))), linhas = [], hT = alt / nT;
  for (let k = 0; k < nT; k++) { const ox = (R() - .5) * .05, oz = (R() - .5) * .05, gi = (R() - .5) * .10; for (const [t, e] of [[0, .945], [.035, .985], [.10, 1], [.3, 1], [.5, 1], [.7, 1], [.90, 1], [.965, .985], [1, .945]]) linhas.push({ y: (k + t) * hT, r: r * .90 * (1 - .05 * (k + t) / nT) * e, f: 1, ox, oz, gi, b: S(.25, .5, Math.abs(t - .5)) }); }
  if (capitel) for (const [y, e] of [[0, .87], [.05, .93], [.09, .90], [.13, .90], [.22, 1.02], [.25, 1.07], [.27, 1.03], [.30, 1.06], [.42, 1.06], [.46, 1.02]]) linhas.push({ y: alt + y, r: r * e, f: 0, ox: 0, oz: 0, gi: 0, b: .8 });
  const u = linhas.at(-1); for (const e of [.90, .72, .5, .26]) linhas.push({ ...u, y: H, r: u.r * e, f: 0, topo: 1, b: 0 });
  if (fundo) for (const e of [.85, .55, .25, .02]) linhas.unshift({ ...linhas.at(0), y: 0, r: linhas.at(0).r * (e / (linhas.at(0).e || 1)), e, f: 0, topo: 1, b: 0 });
  const p = [], id = []; linhas.forEach((l, j) => { for (let i = 0; i < A; i++) { const a = i / A * TAU + l.gi, c = Math.cos(a), n = Math.sin(a), g1 = r3(c * r, l.y, n * r, 1.5, sem), g2 = r3(c * r, l.y, n * r, 4.5, sem + 3), sulco = Math.sin((i / A * F % 1) * Math.PI), resta = 1 - S(.56, .70, g1); let q = l.r - l.f * r * .12 * sulco ** .7 * (.25 + .75 * resta) - (g1 - .5) * r * .035 - (g2 - .5) * .022; if (!l.topo) q -= l.b * .16 * S(.56, .70, r3(c * r, l.y * 1.5, n * r, 1.9, sem + 11)); else q = Math.min(q, l.r); p.push(l.ox + c * q, l.y + (l.topo ? (g2 - .5) * .05 : 0), l.oz + n * q); } if (j) for (let i = 0; i < A; i++) { const a = (j - 1) * A + i, b = (j - 1) * A + (i + 1) % A; id.push(a, a + A, b, b, a + A, b + A); } });
  p.push(u.ox, H, u.oz); const m = linhas.length * A; for (let i = 0; i < A; i++) id.push(m - A + i, m, m - A + (i + 1) % A);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return veste(g, tom, sem, .55);
}

// Arco inteiro, com o meio do vão em x = 0 e o chão em y = 0: dois pilares de blocos e onze pedras em cunha.
export function arco({ vao = 1.9, alto = 4.6, g: gr = .92, sem = 50, tom = TOM.ruina } = {}) {
  const l = [], R = dado(sem); for (const s of [-1, 1]) { let y = -.35; const base = bloco(gr * 1.34, .55, gr * 1.34, { sem: sem + s, tom, q: .06 }); l.push(base.translate(s * vao, y + .275, 0)); y += .53; const alts = s < 0 ? [.95, .72, .88, .80] : [.78, .92, .70, .95], falta = alto - .30 - y, soma = alts.reduce((a, b) => a + b); alts.forEach((a, i) => { const h = a / soma * falta; l.push(bloco(gr * (1 + (R() - .5) * .05), h, gr * (1 + (R() - .5) * .05), { sem: sem + 10 + i * 3 + s, tom, q: .045 }).rotateY((R() - .5) * .05).translate(s * vao + (R() - .5) * .04, y + h / 2, (R() - .5) * .04)); y += h; }); l.push(bloco(gr * 1.22, .30, gr * 1.18, { sem: sem + 30 + s, tom, q: .04 }).translate(s * vao, y + .15, 0)); }
  const n = 11, da = Math.PI / n; for (let i = 0; i < n; i++) { const meio = (i + .5) * da, chave = i === 5, gr2 = gr * (chave ? 1.22 : 1), sobe = (R() - .5) * .05 + (chave ? .07 : 0); l.push(bloco(vao * da, gr2, gr * (chave ? 1.1 : .97 + R() * .05), { sem: sem + 60 + i, tom, q: .04, lasca: .8, n: .13, forma(v) { const a = meio - v.x / vao * 1.07, q = vao + v.y + sobe; v.x = Math.cos(a) * q; v.y = Math.sin(a) * q + alto; } })); }
  return mergeGeometries(l);
}
