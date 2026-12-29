// O esqueleto do espírito da floresta: 22 ossos, quanto cada ponto da pele obedece a cada um, e os movimentos da cena.
import * as T from 'three';
const V = (...a) => new T.Vector3(...a), S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// [nome, osso de que depende, x, y, z] no modelo de altura 1; os pares levam E (esquerda dele) e D
const TRONCO = [['quadril', null, 0, .5, 0], ['coluna', 'quadril', 0, .565, 0], ['peito', 'coluna', 0, .665, 0], ['pescoco', 'peito', 0, .785, -.01], ['cabeca', 'pescoco', 0, .83, -.01], ['queixo', 'cabeca', 0, .846, .015]];
const PARES = [['ombro', 'peito', .055, .745, 0], ['braco', 'ombro', .118, .712, 0], ['antebraco', 'braco', .158, .6, 0], ['mao', 'antebraco', .17, .47, 0], ['dedos', 'mao', .163, .408, 0], ['coxa', 'quadril', .058, .47, 0], ['canela', 'coxa', .075, .25, 0], ['pe', 'canela', .078, .055, -.01]];
export const LISTA = [...TRONCO, ...[['E', 1], ['D', -1]].flatMap(([l, s]) => PARES.map(([n, p, x, y, z]) => [n + l, ['peito', 'quadril'].includes(p) ? p : p + l, x * s, y, z]))];
const NUM = Object.fromEntries(LISTA.map(([n], i) => [n, i])), NB = LISTA.length;
const LIM = [[.33, .131], [.45, .126], [.52, .122], [.6, .105], [.66, .096], [.72, .11]], limite = y => { if (y <= LIM[0][0]) return LIM[0][1]; for (let i = 1; i < LIM.length; i++) if (y <= LIM[i][0]) { const [a, p] = LIM[i - 1], [b, q] = LIM[i]; return p + (q - p) * (y - a) / (b - a); } return .11; };
// divide um ponto entre os ossos: do tronco para as pontas, cada osso passa adiante a parte que não é dele
function reparte(x, y, z, W, o, noBraco) {
  const a = Math.abs(x), l = x >= 0 ? 'E' : 'D', da = (n, v) => { W[o + NUM[n]] += v; }, corre = (nomes, cortes, total) => { let r = total; for (let i = 0; i < nomes.length; i++) { const passa = i < cortes.length ? cortes[i] : 0; da(nomes[i], r * (1 - passa)); r *= passa; } };
  const pad = S(.185, .195, a) * S(.635, .655, y), soltas = y < .6 ? noBraco : S(-.01, .012, a - limite(y)), braco = soltas * (1 - S(.66, .735, y)) * (1 - pad), yy = y - S(.172, .182, a) * .07;
  corre(['braco' + l, 'antebraco' + l, 'mao' + l, 'dedos' + l], [1 - S(.572, .628, yy), 1 - S(.452, .49, yy), 1 - S(.39, .425, yy)], braco); const resto = 1 - braco;
  const ombro = Math.max(pad, S(.075, .13, a) * S(.66, .71, y) * (1 - S(.9, .91, y))) * resto; da('ombro' + l, ombro); const t = resto - ombro;
  const perna = (1 - S(.4, .49, y)) * S(.018, .045, a) * t; corre(['coxa' + l, 'canela' + l, 'pe' + l], [1 - S(.222, .282, y), 1 - S(.042, .075, y)], perna);
  const cab = S(.775, .83, y + Math.min(.06, Math.max(-.03, z)) * .6) * (y > .9 ? 1 : 1 - S(.082, .1, a)), qx = cab * (1 - S(.815, .827, y)) * S(.02, .045, z) * (1 - S(.032, .05, a)), tr = t - perna;
  da('queixo', tr * qx); da('cabeca', tr * (cab - qx)); corre(['quadril', 'coluna', 'peito', 'pescoco'], [S(.505, .585, y), S(.6, .71, y), S(.765, .81, y) * (1 - S(.06, .09, a))], tr * (1 - cab));
}
// põe em cada ponto do modelo o quanto ele obedece a cada osso (vai junto quando a malha é arredondada)
export function pesos(geo) {
  const P = geo.attributes.position, I = geo.index.array, n = P.count, W = new Float32Array(n * NB), k = new Map(), eu = new Int32Array(n), pai = Int32Array.from({ length: n }, (_, i) => i), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  for (let i = 0; i < n; i++) { const s = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`; if (!k.has(s)) k.set(s, i); eu[i] = k.get(s); pai[raiz(i)] = raiz(eu[i]); }
  for (let t = 0; t < I.length; t += 3) { pai[raiz(I[t])] = raiz(I[t + 1]); pai[raiz(I[t + 1])] = raiz(I[t + 2]); }
  const partes = new Map(); for (let i = 0; i < n; i++) { const r = raiz(i); partes.has(r) ? partes.get(r).push(i) : partes.set(r, [i]); } const corpo = [...partes.values()].reduce((a, b) => a.length > b.length ? a : b);
  // braço é só o que se alcança pela pele a partir do cotovelo: a saia, que quase encosta na mão, fica de fora
  const viz = Array.from({ length: n }, () => []), perto = i => Math.abs(P.getX(i)) - limite(P.getY(i)) > -.016 && P.getY(i) < .66, br = new Uint8Array(n), fila = []; for (let t = 0; t < I.length; t += 3) for (let c = 0; c < 3; c++) { const a = eu[I[t + c]], b = eu[I[t + (c + 1) % 3]]; viz[a].push(b); viz[b].push(a); }
  for (const i of corpo) { const e = eu[i], x = Math.abs(P.getX(e)), y = P.getY(e); if (!br[e] && x > .145 && y > .52 && y < .6) { br[e] = 1; fila.push(e); } } while (fila.length) for (const j of viz[fila.pop()]) if (!br[j] && perto(j)) { br[j] = 1; fila.push(j); }
  for (let i = 0; i < n; i++) reparte(P.getX(i), P.getY(i), P.getZ(i), W, i * NB, br[eu[i]]);
  // amacia a passagem de um osso para o outro ao longo da pele
  for (let v = 0; v < 3; v++) { const N = new Float32Array(n * NB), q = new Float32Array(n); for (let t = 0; t < I.length; t += 3) for (let c = 0; c < 3; c++) { const a = eu[I[t + c]], b = eu[I[t + (c + 1) % 3]]; for (const [x, y] of [[a, b], [b, a]]) { q[x]++; for (let j = 0; j < NB; j++) N[x * NB + j] += W[y * NB + j]; } } const A = W.slice(); for (const i of corpo) { const e = eu[i]; if (q[e]) for (let j = 0; j < NB; j++) W[i * NB + j] = A[e * NB + j] * .5 + N[e * NB + j] / q[e] * .5; } }
  // cogumelo, galho e raiz solta são rígidos: seguem inteiros o ponto do corpo onde estão presos
  for (const L of partes.values()) { if (L === corpo) continue; let d = 9, m = 0; for (const i of L) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); for (const j of corpo) { const e = (P.getX(j) - x) ** 2 + (P.getY(j) - y) ** 2 + (P.getZ(j) - z) ** 2; if (e < d) { d = e; m = j; } } } const w = W.slice(m * NB, m * NB + NB); for (const i of L) W.set(w, i * NB); }
  geo.setAttribute('_osso', new T.BufferAttribute(W, NB)); return geo;
}
// de 22 pesos por ponto para os 4 maiores, que é o que a placa de vídeo usa
export function prende(g) {
  const W = g.attributes._osso.array, n = g.attributes.position.count, id = new Uint8Array(n * 4), pe = new Float32Array(n * 4); for (let i = 0; i < n; i++) { let s = 0; for (let c = 0; c < 4; c++) { let m = 0, b = 0; for (let j = 0; j < NB; j++) { const v = W[i * NB + j]; if (v > m) { m = v; b = j; } } id[i * 4 + c] = b; pe[i * 4 + c] = m; s += m; W[i * NB + b] = 0; } for (let c = 0; c < 4; c++) pe[i * 4 + c] /= s || 1; }
  g.deleteAttribute('_osso'); g.setAttribute('skinIndex', new T.BufferAttribute(id, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(pe, 4)); return g;
}
export function esqueleto(malha) {
  const o = {}; for (const [n, p, x, y, z] of LISTA) { const b = new T.Bone(), q = LISTA.find(l => l[0] === p); b.name = n; b.position.set(x - (q ? q[2] : 0), y - (q ? q[3] : 0), z - (q ? q[4] : 0)); b.userData.p = b.position.clone(); o[n] = b; (p ? o[p] : malha).add(b); }
  malha.updateMatrixWorld(true); const esq = new T.Skeleton(LISTA.map(l => o[l[0]])); malha.bind(esq); return { o, esq };
}
const quadro = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * S(a, b, t); } return L[L.length - 1][1]; };
// a perna acha sozinha o ângulo da coxa e do joelho para o pé ficar onde foi plantado
const a = V(), b = V(), c = V(), f = V(), q1 = new T.Quaternion(), q2 = new T.Quaternion();
function perna(o, l, dx, dy, dz) { const cx = o['coxa' + l], ca = o['canela' + l], pe = o['pe' + l], u1 = ca.userData.p, u2 = pe.userData.p, L1 = u1.length(), L2 = u2.length(), qd = o.quadril.position.clone().sub(o.quadril.userData.p); a.copy(u1).add(u2).add(b.set(dx, dy, dz)).sub(qd); const D = Math.min(L1 + L2 - 1e-4, a.length()); a.normalize(); const e = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - e * e)); f.set(l === 'E' ? .25 : -.25, 0, 1); f.addScaledVector(a, -f.dot(a)).normalize(); c.copy(a).multiplyScalar(e).addScaledVector(f, h); b.copy(a).multiplyScalar(D).sub(c).normalize(); q1.setFromUnitVectors(f.copy(u1).normalize(), c.clone().normalize()); q2.setFromUnitVectors(f.copy(u2).normalize(), b); cx.quaternion.copy(q1); ca.quaternion.copy(q1.clone().invert().multiply(q2)); pe.quaternion.copy(q2.clone().invert()); }
/* t: tempo; v: quanto já saiu de trás da árvore (0 a 1); largo: quanto ele anda de lado, no tamanho do modelo; cabeca: olhar; fala e gesto: 0 a 1 */
export function anima({ o }, t, { v = 1, largo = 0, cabeca = [0, 0, 0], fala = 0, gesto = 0, peso = 1 } = {}) {
  const r = Math.sin(t * 1.25), lento = Math.sin(t * .55), anda = Math.sin(Math.PI * v) * peso, bal = Math.sin(v * Math.PI * 4) * anda;
  // passos de lado: a perna de fora abre, planta; a outra acompanha
  const X = v * largo, pes = { E: 0, D: 0 }, alto = { E: 0, D: 0 }; for (const [l, ini] of [['E', 0], ['D', .5]]) { const c = Math.min(1.9999, v * 2), n = Math.floor(c), k = Math.min(1, Math.max(0, (c - n - ini) / .5)); pes[l] = (n + S(0, 1, k)) * largo / 2; alto[l] = Math.sin(Math.PI * k) * .02 * (v < 1 ? 1 : 0); }
  o.quadril.position.copy(o.quadril.userData.p); o.quadril.position.y += -.006 - anda * .008 + r * .0012 * peso; o.quadril.position.x += (lento * .005 * (1 - anda) + bal * .004) * peso;
  perna(o, 'E', pes.E - X, alto.E, 0); perna(o, 'D', pes.D - X, alto.D, 0);
  o.coluna.rotation.set(.03 + r * .008, lento * .015, -bal * .035); o.peito.rotation.set(.02 - r * .022 - gesto * .03, lento * .02 - gesto * .07, -bal * .03); o.pescoco.rotation.set(.03 + cabeca[0] * .35, cabeca[1] * .35, cabeca[2] * .4); o.cabeca.rotation.set(cabeca[0] * .65 + r * .008 + fala * .02, cabeca[1] * .65 - o.peito.rotation.y - o.coluna.rotation.y, cabeca[2] * .6); o.queixo.rotation.set(fala * .11, 0, 0);
  for (const [l, s] of [['E', 1], ['D', -1]]) { const g = l === 'E' ? gesto : gesto * .12, d = s > 0 ? 0 : 1.3, w = Math.sin(t * .8 + d) * .025 * peso;
    o['ombro' + l].rotation.set(0, 0, s * (.018 + r * .018 + g * .05)); o['braco' + l].rotation.set(-.05 + w - g * .22 + bal * s * .07, -s * g * .25, s * (.05 + anda * .1 + g * .26)); o['antebraco' + l].rotation.set(-.2 + w * 1.4 - anda * .12 - g * .95, 0, s * g * .95); o['mao' + l].rotation.set(-.05 + Math.sin(t * .9 + d) * .05 - g * .3, s * g * .5, -s * (.05 - g * .42)); o['dedos' + l].rotation.set(-.12 + Math.sin(t * 1.1 + d) * .1 + g * .2, 0, -s * (.16 + Math.sin(t * .7 + d) * .12 - g * .45)); }
}
