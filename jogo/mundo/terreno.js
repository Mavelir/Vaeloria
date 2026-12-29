// Forma do mundo aberto: relevo, trilhas e regiões. Tudo é função de (x, z), então o mapa pode crescer.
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
];
export const [VILA, CIRCULO, LAGO, COGUMELOS, RUINAS, VALE] = LUGARES, RAIO_LAGO = 22;
export const CASAS = [[90, 21, 1.28, '#8f4a32', 1], [57, 20, 1, '#5f7a3c'], [123, 20, .95, '#4f6f7c'], [181, 20, 1.05, '#a06a35'], [246, 20, 1, '#5f7a3c'], [299, 20, .92, '#8f4a32'], [2, 20, 1.02, '#4f6f7c']].map(([a, d, e, telha, familia]) => ({ x: Math.cos(a * Math.PI / 180) * d, z: Math.sin(a * Math.PI / 180) * d, e, telha, familia }));
export const TRILHAS = [[0, 0, 26, 17], [26, 17, 62, 38], [62, 38, 97, 74], [0, 0, -23, 18], [-23, 18, -50, 40], [-50, 40, -78, 68], [0, 0, -22, -16], [-22, -16, -58, -38], [-58, -38, -84, -66], [0, 0, 30, -21], [30, -21, 77, -50], [0, 0, 0, -30], [0, -30, 14, -74], [14, -74, 8, -122], ...CASAS.map(c => [0, 0, c.x * .84, c.z * .84])];
export const noCaminho = (x, z) => { let d = Math.hypot(x, z) - 6; for (const [a, b, c, e] of TRILHAS) { const u = c - a, v = e - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - u * t, z - b - v * t)); } return Math.max(0, d) + (ruido(x * .5, z * .5) - .5) * 1.2; };
const perto = (l, x, z) => Math.hypot(x - l.x, z - l.z);
export function altura(x, z) {
  const r = Math.hypot(x, z); let h = .3 + ruido(x * .045 + 9, z * .045 + 3) * 2 + ruido(x * .13, z * .13) * .45 + Math.max(0, ruido(x * .016 + 20, z * .016 + 5) - .38) * 17 * S(38, 80, r);
  h += (.7 + ruido(x * .1, z * .1) * .25 - h) * S(42, 27, r); h += (1.6 - h) * S(24, 13, perto(RUINAS, x, z)); h += (1.4 - h) * S(22, 12, perto(COGUMELOS, x, z)); h += (2 - h) * S(46, 30, perto(CIRCULO, x, z)); h += 11 * S(34, 7, perto(CIRCULO, x, z)); h += (.1 + ruido(x * .2, z * .2) * .5 - h) * S(34, 14, perto(VALE, x, z));
  const l = perto(LAGO, x, z); h += (1 - h) * S(RAIO_LAGO + 14, RAIO_LAGO + 3, l); h += (-2.4 - h) * S(RAIO_LAGO + 3, RAIO_LAGO - 5, l); h += (.75 - h) * S(4.6, 2.7, l);
  return h + (r > 190 ? ((r - 190) / 10) ** 2 * 3 : 0);
}
export const emCasa = (x, z, folga) => CASAS.some(c => Math.hypot(x - c.x, z - c.z) < folga);
export const livre = (x, z, folga = 0) => LUGARES.every(l => Math.hypot(x - l.x, z - l.z) > l.limpo + folga);
