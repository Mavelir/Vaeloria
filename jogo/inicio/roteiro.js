// O roteiro da tela inicial, só em dados. Para mudar o ritmo, mexe-se só aqui. Tempo em segundos.
export const FIM = 39, CURTA = 28.6, ONDA = 29.5, NOME = 32; // menu pronto; começo da versão curta; onda; o nome começa a surgir
export const COR = '#37e39a'; // a cor da joia (esmeralda, sugestão): trocar aqui muda tudo
export const JOIA = [0, 3.42, .62], CETRO = [-1.15, 0, 2.7], LUA = [7, 21, -60];

export const TRILHAS = {
  luaY: [[7.4, 54], [13.6, 21]], // a lua começa alta, sozinha no quadro; a câmera desce dela até a guardiã
  lua: [[1.5, 0], [5, .22], [8, .6], [11, 1], [17, 1], [24, .7], [31, .9], [39, 1]], borda: [[2.2, 0], [5.5, .5], [9.5, 1]],
  po: [[5, 0], [9, .25], [16, .5], [24, .8], [29, 1]], nevoa: [[7, 0], [13, 1]],
  joia: [[17.2, 0], [18.8, .16], [21, .34], [25, .7], [28.6, 1], [29.1, .5], [29.5, .5], [29.62, 2.6], [31.5, 1.5], [36, .85], [39, .8]],
  asa: [[25, 0], [28.6, 1], [29.5, 1.1], [30.2, 1.7], [35, 1]], cabeca: [[25.4, 0], [27.6, 1], [33, 1], [37, .35]],
  cetro: [[24.6, 0], [25.6, .3], [29, 1]], solta: [[28.6, 0], [31, 1]], // o brilho do cetro; o pó que se solta dele
  clarao: [[29.95, 0], [30.1, .7], [31.1, 0]], treme: [[29.5, 0], [29.7, 1], [31.2, 0]],
  empurra: [[29.5, 0], [30.6, 1], [31.6, .9], [33.6, 0]], junta: [[31.2, 0], [34.6, 1], [36, 1], [38.6, .0]], // as partículas vão com a onda e voltam nas letras
  luz: [[NOME, 0], [34.4, 1]], metal: [[33, 0], [36, 1]], lugar: [[36, 0], [38.6, 1]], // luz nos sulcos; o metal; do centro para o lugar do menu
};
// câmera: tempo, onde está, para onde olha, lente. Uma curva só, sem cortes
export const CAMERA = [
  [0, [.4, 1.5, 17], [2.05, 13.2, 0], 33], [7, [.4, 1.5, 17], [2, 12.9, 0], 33], [13.4, [.2, 1.6, 16.4], [1.1, 6, 0], 37], [16.8, [-1, 2, 14.2], [.2, 5, 0], 38],
  [19.8, [-4.9, 5.1, 5.4], [-3, 5.25, -.4], 40], [22.4, [-3.2, 4.7, 5.6], [-.7, 4.75, 0], 36], [24.6, [-.4, 3.6, 6.2], [0, 3.95, .4], 34],
  [26.8, [-1.5, 2.5, 7.6], [-.95, 2.35, 2], 34], [29.4, [-.9, 2.5, 9.6], [-.35, 2.9, 1], 37], [31.4, [-1, 2.3, 13.4], [-.2, 3.7, 0], 46], [35, [-1.3, 2.2, 14.4], [-.6, 4.1, 0], 45], [39, [-2.6, 2.1, 15.4], [-3.3, 4.2, 0], 42],
];
export const EMPE = { 31.4: [[-.3, 2.3, 15.5], [0, 3.6, 0], 54], 35: [[0, 2.2, 16.5], [0, 3.8, 0], 56], 39: [[0, 2.1, 17], [0, 3.5, 0], 58] }; // celular em pé
export const SONS = [[2.2, 'sopro'], [5.4, 'vidro'], [11.6, 'madeira'], [14.2, 'pedra'], [19.4, 'madeira'], [29.02, 'cala'], [ONDA, 'onda'], [NOME, 'tema']];

const suave = k => k * k * (3 - 2 * k);
export const valor = (n, t) => { const L = TRILHAS[n]; if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * suave((t - a) / (b - a)); } return L[L.length - 1][1]; };
// passa pelos pontos sem parar em nenhum
const pega = (k, c) => c < 3 ? k[1][c] : c < 6 ? k[2][c - 3] : k[3];
export function camera(t, emPe, out) {
  const K = emPe ? CAMERA.map(k => EMPE[k[0]] ? [k[0], ...EMPE[k[0]]] : k) : CAMERA, n = K.length - 1; t = Math.min(K[n][0], Math.max(0, t)); let i = 0; while (i < n - 1 && t >= K[i + 1][0]) i++;
  const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n, i + 2)], h = c[0] - b[0], u = (t - b[0]) / h, u2 = u * u, u3 = u2 * u;
  for (let q = 0; q < 7; q++) { const x = pega(b, q), y = pega(c, q), r = (y - x) / h, r0 = i ? (x - pega(a, q)) / (b[0] - a[0]) : 0, r1 = i < n - 1 ? (pega(d, q) - y) / (d[0] - c[0]) : 0, m = (p, s) => p * s <= 0 ? 0 : 2 * p * s / (p + s); out[q] = (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * m(r0, r) + (3 * u2 - 2 * u3) * y + (u3 - u2) * h * m(r, r1); }
  return out;
}
// o coração: um relógio só para a luz, o som e o cetro. Batida dupla, de 26 para 44 por minuto; no menu, 28
const H = 1 / 60, F = [0], bpm = t => t < 17 ? 26 : t < 29.5 ? 26 + 18 * (t - 17) / 12.5 : t < 33 ? 44 - 16 * (t - 29.5) / 3.5 : 28; for (let i = 1; i <= FIM / H + 2; i++) F.push(F[i - 1] + bpm(i * H) / 60 * H);
const ajuste = 1 - F[Math.round(ONDA / H)] % 1; // a onda cai exatamente numa batida
export const fase = t => ajuste + (t >= FIM ? F[Math.round(FIM / H)] + (t - FIM) * 28 / 60 : F[Math.max(0, t / H) | 0] + (t / H % 1) * (bpm(t) / 60 * H));
export const pulso = t => { const f = ((fase(t) % 1) + 1) % 1, b = (x, q) => x < 0 ? 0 : Math.min(1, x / .035) * Math.exp(-Math.max(0, x - .035) * q); return .16 + .84 * Math.min(1, b(f, 9) + .62 * b(f - .24, 7)); };
// as batidas (fortes e fracas) entre dois instantes: cada uma acende um ornamento do cetro
export const batidas = (de, ate) => { const l = []; for (let t = de; t < ate; t += H) { const a = fase(t) % 1, b = fase(t + H) % 1; if (b < a) l.push(t); else if (a < .24 && b >= .24) l.push(t); } return l; };
