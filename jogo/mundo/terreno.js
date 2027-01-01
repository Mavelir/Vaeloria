// Forma do mundo aberto: relevo, trilhas e regiões. Tudo é função de (x, z), então o mapa pode crescer.
import { morro } from './morro.js';
export const LADO = 480, LIMITE = 212, AGUA = -.35;
export const S = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const dado = semente => () => { semente = (semente + 0x6D2B79F5) | 0; let t = Math.imul(semente ^ semente >>> 15, 1 | semente); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const sorte = dado(7);
const hash = (x, z) => { let h = Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export const ruido = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };

// Regiões. Os nomes são provisórios: o documento ainda não define nenhum.
export const LUGARES = [
  { id: 'vila', nome: 'O Vilarejo', x: 0, z: 0, r: 30, limpo: 30 },
  { id: 'circulo', nome: 'Círculo de Pedra', x: -88, z: -72, r: 14, limpo: 11 },
  { id: 'lago', nome: 'Lago Quieto', x: 96, z: -62, r: 27, limpo: 25 },
  { id: 'cogumelos', nome: 'Clareira dos Cogumelos', x: -82, z: 74, r: 14, limpo: 11 },
  { id: 'ruinas', nome: 'Ruínas do Arco', x: 104, z: 78, r: 16, limpo: 13 },
  { id: 'vale', nome: 'Vale Frio', x: 8, z: -128, r: 22, limpo: 12 },
  { id: 'feira', nome: 'Feirinha da Clareira', x: 53.5, z: -35.5, r: 15, limpo: 13 },
];
export const [VILA, CIRCULO, LAGO, COGUMELOS, RUINAS, VALE, CLAREIRA] = LUGARES, RAIO_LAGO = 22;
// x, z, tamanho, formato, telhado, enfeite
export const CASAS = [[0, 26.6, 1.2, 'familia', 'agua', '#c8742f'], [19.6, 20.6, 1, 'torre', 'musgo', '#c8742f'], [-17, 22.6, .98, 'longa', 'petroleo', '#b8564a'], [-20.8, -.6, 1, 'cogumelo', 'musgo', '#c98a35'], [-9.8, -19.4, 1, 'arvore', 'agua', '#b8564a'], [10.6, -19, 1, 'torrinha', 'petroleo', '#c8742f'], [21, 1, 1, 'sobrado', 'agua', '#c98a35']].map(([x, z, e, forma, telha, enfeite]) => ({ x, z, e, forma, telha, enfeite, familia: forma === 'familia' }));
export const TRILHAS = [[0, 0, 26, 17], [26, 17, 62, 38], [62, 38, 97, 74], [0, 0, -23, 18], [-23, 18, -50, 40], [-50, 40, -78, 68], [-8.5, -8.2, -22, -16], [-22, -16, -58, -38], [-58, -38, -84, -66], [0, 0, 30, -21], [30, -21, 77, -50], [0, 0, 0, -30], [0, -30, 14, -74], [14, -74, 8, -122], [0, 0, 2.7, 5.6], [2.7, 5.6, 2, 9], [2, 9, .6, 11.4], [.6, 11.4, -1.4, 14.6], [-1.4, 14.6, 0, 19], [0, 19, 0, 22.4], [.6, 11.8, 9, 13.6], [9, 13.6, 16.6, 18], [.2, 12.4, -4.7, 13.7], [-4.7, 13.7, -14.4, 19.6], [0, 0, -17, -.4], [0, 0, 17.2, .8], [0, 0, -6.4, -12], [-6.4, -12, -8.4, -16], [0, 0, 6.8, -12.4], [6.8, -12.4, 9, -15.6], [0, 0, -8.5, -8.2]];
const TR = Float64Array.from(TRILHAS.flatMap(([a, b, c, e]) => [a, b, c - a, e - b, (c - a) ** 2 + (e - b) ** 2]));
export const noCaminho = (x, z) => { let m = 1e9; for (let i = 0; i < TR.length; i += 5) { const p = x - TR[i], q = z - TR[i + 1], u = TR[i + 2], v = TR[i + 3]; let t = (p * u + q * v) / TR[i + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t; const g = p - u * t, h = q - v * t, k = g * g + h * h; if (k < m) m = k; } return Math.max(0, Math.min(Math.sqrt(x * x + z * z) - 6, Math.sqrt((x - 53.5) ** 2 + (z + 35.5) ** 2) - 5.8, Math.sqrt(m))) + (ruido(x * .5, z * .5) - .5) * 1.2; };
const perto = (l, x, z) => Math.hypot(x - l.x, z - l.z);
// a margem do lago faz enseadas e pontas; só fica no lugar onde começa a passagem de pedras
const margem = (x, z, l) => { const c = (x - LAGO.x) / l, n = (z - LAGO.z) / l, g = 1 - S(.86, .985, c * -.840 + n * .542); return g * Math.max(-3.4, Math.min(3, (ruido(c * 1.7 + 31, n * 1.7 + 12) - .5) * 9 + (ruido(c * 5 + 8, n * 5 + 3) - .5) * 2.6)) + (ruido(x * .45, z * .45) - .5) * .9 * S(16, 20, l); };
// quanto a beira é rasa: perto de .3 é praia, acima de 1 é barranco
const praia = (x, z, l) => { const c = (x - LAGO.x) / l, n = (z - LAGO.z) / l; return (.30 + .85 * Math.max(S(.36, .60, ruido(c * 2.1 + 57, n * 2.1 + 40)), .55 * S(.93, .99, c * -.840 + n * .542))); };
export function altura(x, z) {
  const r = Math.hypot(x, z); let h = .3 + ruido(x * .045 + 9, z * .045 + 3) * 2 + ruido(x * .13, z * .13) * .45 + Math.max(0, ruido(x * .016 + 20, z * .016 + 5) - .38) * 17 * S(38, 80, r);
  h += (.7 + ruido(x * .1, z * .1) * .25 - h) * S(42, 27, r); h += (1.6 - h) * S(24, 13, perto(RUINAS, x, z)); h += (1.4 - h) * S(22, 12, perto(COGUMELOS, x, z)); h += (1.15 + ruido(x * .16, z * .16) * .16 - h) * S(26, 14, perto(CLAREIRA, x, z)); h += (2 - h) * S(46, 30, perto(CIRCULO, x, z)); h += 11 * S(34, 7, perto(CIRCULO, x, z)); h += (.1 + ruido(x * .2, z * .2) * .5 - h) * S(34, 14, perto(VALE, x, z));
  const l0 = perto(LAGO, x, z), l = l0 > 11 && l0 < 42 ? l0 - margem(x, z, l0) : l0, lp = l0 > 11 && l0 < 42 ? 21.55 + (l - 21.55) * praia(x, z, l0) : l; h += (1 - h) * S(RAIO_LAGO + 14, RAIO_LAGO + 3, l); h += (-2.4 - h) * S(RAIO_LAGO + 3, RAIO_LAGO - 5, lp); h += (.75 - h) * S(4.6, 2.7, l0);
  h = morro(h, x, z); return h + (r > 190 ? ((r - 190) / 10) ** 2 * 3 : 0);
}
export const emCasa = (x, z, folga) => CASAS.some(c => Math.hypot(x - c.x, z - c.z) < folga);
// a feirinha: oito barracas em roda, na clareira da trilha do lago [x, z, o que vende]
export const BARRACAS = ['frutas', 'velas', 'tecidos', 'paes', 'flores', 'ceramica', 'brinquedos', 'pocoes'].map((t, i) => { const a = -.5527 + (i < 4 ? 1 : -1) * (.62 + (i % 4) * .634), R = 8.5; return [+(CLAREIRA.x + Math.cos(a) * R).toFixed(2), +(CLAREIRA.z + Math.sin(a) * R).toFixed(2), t]; });
// em volta da fonte: lojas e casinhas de gente [x, z, formato, raio, e para onde a frente olha (sem isso, olha para a fonte)]
export const LOJAS = [[21.8, 8.8, 'padaria', 3.7, 12.8, 13.3], [-14.7, -6, 'botica', 4.2], [15.8, -5.6, 'ferraria', 4.3], [-14.7, 6.2, 'tecelaria', 4.2], [14.5, 5.2, 'livraria', 3.8]], CASINHAS = [[-23.4, 9.2, 'toca', 3.2], [23.6, -9.4, 'colmo', 2.9], [29.6, 7.6, 'chale', 2.8], [-21.6, -10, 'colmo2', 2.9]];
export const FEIRA = [...BARRACAS.map(b => [b[0], b[1], 2.5]), ...[...LOJAS, ...CASINHAS].map(l => [l[0], l[1], l[3]])];
export const ocupa = (x, z, folga) => emCasa(x, z, folga) || FEIRA.some(f => Math.hypot(x - f[0], z - f[1]) < f[2]);
// onde cada construção fica na pintura do mapa (tecla R): o vilarejo e a clareira da feirinha saem um pouco maiores que o resto
export const PAPEL = { vila: (x, z) => [672 + x * 4.6, 428 + z * 3.25], feira: (x, z) => [854 + (x - CLAREIRA.x) * 4.5, 377 + (z - CLAREIRA.z) * 3.2] };
// clareiras abertas pelas alterações: { x, z, r, tudo } — "tudo" tira também as árvores; sem isso, só grama e flores
export const LIMPAS = [], limpo = (x, z, arvore) => LIMPAS.some(l => (l.tudo || !arvore) && Math.hypot(x - l.x, z - l.z) < l.r);
export const RESERVA = []; // chão já tomado pelas plantas e pedras de cada lugar: [x, z, raio]
export const livre = (x, z, folga = 0) => LUGARES.every(l => Math.hypot(x - l.x, z - l.z) > l.limpo + folga) && RESERVA.every(a => Math.hypot(x - a[0], z - a[1]) > a[2]);
