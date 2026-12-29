// O roteiro da tela inicial, só em dados. Para mudar o ritmo, mexe-se só aqui. Tempo em segundos.
// 0 lua · 9 criatura · 17 arma · 22 aproximação · 26,2 pausa · 27,3 golpe e grito · 31 energia · 35 clarão · 39 nome · 46 menu
export const FIM = 46, CURTA = 33.2, IMPACTO = 27.3, ONDA = 35, NOME = 39; // menu pronto; começo da versão curta; o golpe; o clarão; o nome começa a surgir
export const COR = '#ff2a3c'; // a cor da joia e da magia (rubi): trocar aqui muda tudo
export const JOIA = [0, 3.43, .46], CETRO = [-1.2, 2.3, 1], LUA = [7, 21, -60];

export const TRILHAS = {
  luaX: [[8, 7], [13, -3], [18.6, -20], [22, -20], [27, 7], [30, 7], [36, 1.5], [46, 8.6]], luaY: [[6.6, 54], [12.4, 19], [18.6, 25], [22, 25], [27, 21], [34, 20], [46, 17]], // a lua começa alta, sozinha no quadro; a arma vem do lado dela
  lua: [[1.5, 0], [5, .22], [8, .6], [11, 1], [22, .85], [26.2, .55], [27.3, .55], [27.6, 1], [46, 1]], borda: [[2.2, 0], [5.5, .5], [9.5, 1], [22, .8], [31, 1]], racha: [[27.4, 0], [28, .25], [31, .3], [34.6, 1.3], [36.5, .5], [40, 0]],
  po: [[5, 0], [9, .25], [16, .5], [24, .8], [30, 1]], nevoa: [[7, 0], [13, 1]], santuario: [[8, 0], [15, 1]],
  corpo: [[11, .03], [14.6, .30], [17, .36], [22, .34], [26.5, .42], [27.5, .75], [31, .62], [34.8, .9], [35.4, .10], [37, .10], [39.5, .9], [46, 1]], // quanto da guardiã se vê: só o contorno, depois a pintura
  joia: [[11, 0], [14, .22], [22, .3], [26, .55], [27.25, .35], [27.32, 2.4], [28.4, .9], [31, 1], [34.8, 2.2], [36, 1.2], [40, .85], [46, .8]],
  sangue: [[27.35, .05], [29, .24], [33, .4], [38, 1]], pingos: [[37.4, 0], [39.4, 1]],
  cetro: [[17.0, 0], [18.4, 1.1], [26.2, 1.1], [27.3, .8], [27.5, 1.6], [33, 1.2], [35, 2], [38, 1]], solta: [[17.4, .0], [19, .8], [22, .3], [27.3, .3], [36, 1]], // o brilho do cetro; o pó que se solta dele
  clarao: [[27.27, 0], [27.33, .5], [27.5, 0], [33.4, 0], [34.7, .5], [35, 9], [35.2, 9], [35.55, .45], [36.4, 0]], fundo: [[34.6, 0], [35, 1], [36.6, .9], [38.8, 0]], banho: [[27.3, 0], [27.5, 1], [35, 1], [40, .45]], cacos: [[27.29, 0], [27.3, 1]], treme: [[27.26, 0], [27.34, 1.7], [28.2, .8], [30.2, .5], [31.4, .15], [34.8, .8], [35.6, 0]],
  gira: [[28.6, 0], [31, .35], [34.6, 1]], corre: [[23, 0], [24.4, .055], [27.1, .075], [27.2, 0], [29.8, 0], [29.81, .27], [31.4, .99], [31.41, 0], [31.6, .27], [33.1, .99], [33.11, 0], [33.2, .27], [34.6, .99], [34.61, 0]], fenda: [[27.3, 0], [27.45, 1], [29, .55], [31, .6], [34.8, 1.4], [37, .12], [41, .05]],
  empurra: [[35, 0], [36, 1], [37, .9], [39.4, 0]], junta: [[38.4, 0], [41.6, 1], [43, 1], [45.6, 0]], // as partículas vão com a onda e voltam nas letras
  luz: [[NOME, 0], [41.4, 1]], metal: [[40, 0], [43, 1]], lugar: [[43, 0], [45.6, 1]], // luz nos sulcos; o metal; do centro para o lugar do menu
  // --- o corpo: tudo parte do golpe ---
  tronco: [[26.6, .07], [27.24, .10], [27.42, -.10], [27.72, .06], [28.3, -.14], [30.4, -.12], [32.4, -.06], [34.8, -.10], [36.8, 0]], cabeca: [[26.6, .40], [27.25, .34], [27.44, -.12], [27.72, .08], [28.2, -.20], [30.4, -.17], [32.2, -.06], [34.8, -.16], [37.2, 0]],
  boca: [[27.45, 0], [27.8, 1], [30, .85], [31.2, 0]], contrai: [[27.28, 0], [27.42, .7], [28.1, .15], [30.4, .3], [33, 0]], olho: [[27.4, 0], [27.7, 1.8], [31, .8], [35, 1.8], [39, 1]],
  lanca: [[27.28, 0], [27.45, 1.1], [27.9, .6], [28.5, 1], [30.6, .85], [32.8, .25], [34.8, .75], [37, 0]], // os braços jogados pela dor
  forca: [[0, .42], [22, .50], [26.2, .2], [27.3, 0], [27.6, .1], [28.0, 1.12], [30.8, 1.12], [32.6, .85], [34.4, .95], [35.6, 1.05], [37.4, .7], [40, .30], [46, .26]], abre: [[0, .26], [26.2, .16], [27.28, .05], [27.52, 1.15], [28.0, 1.0], [28.8, .75], [31, .7], [33, .5], [35, 1], [36.4, .95], [39.5, .30], [46, .24]], // as asas: força da batida e quanto ficam abertas
  quebrada: [[27.4, 0], [27.9, 1.4], [30.5, .8], [34, .4], [37, 1]],
  alt: [[9, .72], [27.28, .62], [27.5, .52], [30, .80], [34.9, 1.05], [37.2, 0]], braco: [[27.35, 0], [27.7, .42], [30.2, .30], [33, .12], [35.2, .15], [36.8, 1]],
};
// câmera: tempo, onde está, para onde olha, lente. Uma curva só, sem cortes
export const CAMERA = [
  [0, [.4, 1.5, 17], [2.05, 13.2, 0], 33], [6.4, [.4, 1.5, 17], [2, 12.9, 0], 33], [11.6, [.1, 2.4, 14.6], [0, 5, 0], 37], [14.4, [.9, 4.0, 5.4], [.05, 4.5, .1], 36], [16.6, [.35, 4.15, 3.3], [0, 4.55, .2], 34],
  [19.2, [-1.2, 4.3, 6.4], [-3.0, 6.2, -6], 44], [21.8, [-1.7, 4.5, 6.0], [-3.0, 6.2, -6], 42], [24.2, [-2.5, 4.7, 5.2], [-1.6, 5.3, -2.4], 41], [26.2, [-1.9, 4.4, 5.0], [-.25, 4.55, .1], 39], [27.2, [-1.65, 4.35, 4.8], [-.2, 4.5, .15], 38],
  [28.1, [-.9, 4.15, 5.4], [.02, 4.5, .5], 42], [29.7, [-.75, 4.4, 4.1], [.04, 4.72, .35], 36], [32.6, [.3, 3.4, 8.4], [-.15, 4.3, .4], 45], [35, [0, 3.0, 9.4], [-.3, 4.1, .2], 45], [37.2, [-1.6, 2.9, 7.6], [-.75, 3.8, .2], 42], [41, [-.9, 2.7, 8.8], [-.55, 3.6, 0], 37], [46, [-1.15, 2.9, 7.4], [-1.5, 3.62, 0], 25.5],
];
export const EMPE = { 41: [[-.5, 2.7, 9.6], [-.25, 3.2, 0], 48], 46: [[-.5, 2.9, 9], [-.35, 2.95, 0], 45] }; // janela em pé
export const SONS = [[1.2, 'sopro'], [5.4, 'vidro'], [10.6, 'madeira'], [13.2, 'pedra'], [17.2, 'arma'], [22, 'avanca'], [26.2, 'pausa'], [IMPACTO - .02, 'golpe'], [IMPACTO + .12, 'grito'], [31, 'energia'], [ONDA, 'onda'], [36.7, 'segura'], [NOME, 'tema']];

// o relógio: a cinemática é escrita com calma e passa depressa. [segundo na tela, tempo do roteiro]; para acelerar ou frear um trecho, mexe-se só aqui
const RITMO = [[0, 1.2], [.9, 4.6], [2.3, 10.4], [3.7, 14.8], [4.7, 18], [6.1, 22.4], [7.5, 26.2], [7.95, 27.2], [8.05, 27.3], [8.75, 28.1], [10.1, 30], [11.6, 32.6], [13.1, 35], [13.45, 35.4], [14.5, 37.1], [15.6, 39], [17.1, 41.6], [19.6, 46]], NR = RITMO.length - 1, IR = RITMO.map((p, i) => { const q = k => (RITMO[k + 1][1] - RITMO[k][1]) / (RITMO[k + 1][0] - RITMO[k][0]); if (!i) return q(0); if (i === NR) return 1; const a = q(i - 1), b = q(i); return 2 * a * b / (a + b); });
export const DURA = RITMO[NR][0]; // quantos segundos a abertura leva na tela
export const roteiro = r => { if (r >= DURA) return FIM + r - DURA; if (r <= 0) return RITMO[0][1]; let i = 0; while (r >= RITMO[i + 1][0]) i++; const [a, x] = RITMO[i], [b, y] = RITMO[i + 1], h = b - a, u = (r - a) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * IR[i] + (3 * u2 - 2 * u3) * y + (u3 - u2) * h * IR[i + 1]; };
export const relogio = t => { if (t >= FIM) return DURA + t - FIM; let a = 0, b = DURA; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; roteiro(m) < t ? a = m : b = m; } return (a + b) / 2; };
const PR = []; for (let i = 0; i <= FIM * 10; i++) { const r = relogio(i / 10); PR.push(Math.max(.6, (roteiro(r + .02) - roteiro(Math.max(0, r - .02))) / (Math.min(r, .02) + .02))); } const pressa = t => t >= FIM ? 1 : PR[Math.max(0, t * 10) | 0]; // quantas vezes o roteiro corre mais que o relógio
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
const H = 1 / 60, F = [0], bpmR = t => t < 17 ? 48 : t < 26 ? 60 + 50 * (t - 17) / 9 : t < 27.3 ? 40 : t < 35 ? 112 + 50 * (t - 27.3) / 7.7 : t < 40 ? 72 - 44 * (t - 35) / 5 : 28, bpm = t => bpmR(t) / pressa(t); for (let i = 1; i <= FIM / H + 2; i++) F.push(F[i - 1] + bpm(i * H) / 60 * H);
const ajuste = 1 - F[Math.round(ONDA / H)] % 1; // a onda cai exatamente numa batida
export const fase = t => ajuste + (t >= FIM ? F[Math.round(FIM / H)] + (t - FIM) * 28 / 60 : F[Math.max(0, t / H) | 0] + (t / H % 1) * (bpm(t) / 60 * H));
export const pulso = t => { const f = ((fase(t) % 1) + 1) % 1, b = (x, q) => x < 0 ? 0 : Math.min(1, x / .035) * Math.exp(-Math.max(0, x - .035) * q); return .16 + .84 * Math.min(1, b(f, 9) + .62 * b(f - .24, 7)); };
// as batidas (fortes e fracas) entre dois instantes: cada uma acende um ornamento do cetro
export const batidas = (de, ate) => { const l = []; for (let t = de; t < ate; t += H) { const a = fase(t) % 1, b = fase(t + H) % 1; if (b < a) l.push(t); else if (a < .24 && b >= .24) l.push(t); } return l; };

// o caminho do cetro: vem de longe, por trás. falta: distância da ponta até a joia (negativo: já passou); livre: quanto ainda flutua solto; preso: acompanha o corpo; mao: na mão dela
const vai = (a, b, t) => suave(Math.min(1, Math.max(0, (t - a) / (b - a))));
export function cetro(t) {
  const li = 1 - vai(22.6, 25.8, t), k = Math.min(1, Math.max(0, (t - 17) / 9.2)), c = { rumo: [.34, -.36, .87], luz: valor('cetro', t), livre: li, mao: vai(35.42, 36.9, t), preso: t < IMPACTO ? 0 : 1, rola: t < 27.2 ? (27.2 - Math.max(t, 17)) * .55 : 0, // gira, balança e deriva enquanto flutua
    balanco: [.42 * Math.sin(t * .95), .50 * Math.sin(t * .72 + 1.2)], desvio: [li * Math.sin(t * .8) * 1.0, li * Math.sin(t * 1.15 + .6) * .75, 0] };
  let f = 31 - 30.35 * k ** 1.35; if (t > 26.2) f += Math.exp(-(t - 26.2) * 4) * Math.sin((t - 26.2) * 22) * .04 + .30 * vai(26.55, 27.2, t); if (t > 27.2) { const g = Math.min(1, (t - 27.2) / .17); f = .95 - 2.45 * g * g * (1.6 - .6 * g); if (t > 27.37) f += Math.exp(-(t - 27.37) * 7) * Math.sin((t - 27.37) * 60) * .07; } if (t > 34.98) f -= 4.9 * vai(34.98, 35.4, t); c.falta = f; return c;
}
// as asas: batem como quem tenta voar. O ombro puxa, o meio e as pontas vêm atrasados; a quebrada só consegue uma parte
const HZ = [[0, .75], [22, .9], [26.2, .6], [27.3, .4], [28, 1.55], [30.6, 1.6], [32.8, 1.25], [35, 1.2], [37.2, .8], [40, .5], [46, .30]], hz = t => hzR(t) / pressa(t), hzR = t => { for (let i = 1; i < HZ.length; i++) if (t < HZ[i][0]) { const [a, x] = HZ[i - 1], [b, y] = HZ[i]; return x + (y - x) * (t - a) / (b - a); } return .30; }, W = [0]; for (let i = 1; i <= FIM / H + 2; i++) W.push(W[i - 1] + hz(i * H) * H);
const volta = t => 6.28318 * (t >= FIM ? W[Math.round(FIM / H)] + (t - FIM) * .30 : W[Math.max(0, t / H) | 0] + (t / H % 1) * hz(t) * H), onda = f => Math.sin(f + .38 * Math.sin(f + 1.2)); // desce mais depressa do que sobe
export function asas(t) { const f = volta(t), a = valor('forca', t), o = valor('abre', t), d = Math.max(0, t - IMPACTO), dor = d ? Math.min(1, d * 6) * Math.exp(-Math.max(0, d - 3) * .9) : 0, tr = dor * (Math.sin(t * 37) * .018 + Math.sin(t * 23) * .022), g = f - .35;
  return { boa: [o * .30 + a * .30 * onda(f), o * .42 + a * .46 * onda(f - .55), o * .46 + a * .62 * onda(f - 1.25), a * .34 * Math.cos(f)],
    ma: [o * .10 + a * .09 * onda(g) + tr, o * .15 + a * .14 * onda(g - .7) + tr * 1.4, o * .13 + a * .17 * onda(g - 1.7) + tr * 1.8, a * .10 * Math.cos(g)], impulso: a * Math.sin(f - 3.5), atraso: a * Math.sin(f - 4.6) }; }
{ const q = t => Math.floor((volta(t) - 1.5708) / 6.28318); for (let t = 27.8; t < 38; t += H) if (q(t + H) > q(t)) SONS.push([t, 'asa']); SONS.sort((a, b) => a[0] - b[0]); } // o som de cada batida forte
// o corpo inteiro num instante, com o tremor da dor
export function corpo(t) { const d = Math.max(0, t - IMPACTO), dor = d ? Math.min(1, d * 6) * Math.exp(-Math.max(0, d - 2.6) * 1.1) : 0, v = n => valor(n, t), so = 1 - vai(27, 27.3, t), fl = Math.sin(t * .55) * .045 * (v('alt') > .02 ? 1 : 0) * Math.min(1, v('alt') * 2);
  return { t, dor, lanca: v('lanca'), tronco: v('tronco') + dor * (Math.sin(t * 41) * .008 + Math.sin(t * 23) * .010) + Math.sin(t * .45) * .006, cabeca: v('cabeca') + dor * Math.sin(t * 33) * .022 + Math.sin(t * .31) * .025 * (1 - so * .5), boca: v('boca') * (1 + dor * Math.sin(t * 29) * .08), contrai: v('contrai'), olho: v('olho'), fenda: v('fenda'), corre: v('corre'), alt: v('alt') + fl + asas(t).impulso * .11 * Math.min(1, v('alt') * 2), braco: v('braco') + dor * Math.sin(t * 27) * .02, asas: asas(t), quebrada: v('quebrada') + dor * Math.sin(t * 25) * .15 }; }
