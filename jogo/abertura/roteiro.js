// O roteiro da abertura, só em dados: quando cada coisa acontece. Os outros módulos leem daqui.
// Tempo em segundos. Cada trilha é uma lista de [tempo, valor]; entre dois pontos o valor muda com suavidade.
export const CORTE = 59.6, FIM = 61.2; // corte seco para o escuro; fim da floresta

export const TRILHAS = {
  passo: [[12.2, 0], [14, .95], [27.6, .95], [29, .5], [31, .45], [33, .85], [36.4, .75], [38.6, .3], [40.6, 0]], // velocidade, m/s
  lado: [[4, .1], [9.6, -.06], [12, 0], [15.6, 0], [17.2, .5], [19, .42], [20.6, -.3], [21.9, .12], [23.2, .10], [24.8, .13], [25.9, -.16], [26.6, -.18], [27.6, 0], [32.6, 0], [34, .56], [35.4, .6], [36.2, .1], [37.4, -.62], [39.4, -.55], [41, 0], [46, .012], [48.8, .012], [49.6, -.03], [52.2, -.02], [53.4, -.24], [58, -.3]], // para onde vira a cabeça (+ é esquerda)
  alto: [[4, .72], [9.2, .64], [11.2, -.34], [12.6, -.3], [14.4, -.05], [16, -.06], [17.2, -.34], [19, -.28], [20.6, .32], [21.2, .24], [22.6, -.20], [24.8, -.34], [25.8, -.20], [27.4, -.04], [32.6, -.03], [34, -.24], [35.4, -.24], [36.2, -.03], [37.4, .16], [39.4, .2], [41, .02], [46, .075], [48.8, .075], [49.8, -.46], [52, -.44], [53.2, .05], [59, .1]], // olhar para cima e para baixo
  lente: [[0, 56], [21.8, 56], [23.4, 40], [24.8, 38], [26.9, 56], [41, 56], [46.4, 31], [48.9, 30], [49.9, 52], [53, 52], [59.5, 63]], // abertura da câmera
  foco: [[0, 1], [5.6, .9], [8.6, 0], [50, 0], [50.8, .45], [52, .4], [53, 0], [56.6, .05], [59.4, 1]], // imagem da floresta desfocada
  nitido: [[0, 7], [15.6, 7], [17.2, 1.5], [19, 1.5], [20.4, 8], [21.4, 8], [22.6, 4.8], [24.7, 2.8], [25.8, 4.6], [27, 7], [41, 7], [43.5, 6.3], [49.6, 6.3], [50.4, 1.9], [52, 1.9], [54, 8], [60, 8]], cine: [[0, .25], [11, .25], [13, .4], [15.6, .4], [17.2, .95], [19, .95], [20.4, .5], [22.2, .85], [25, .85], [27, .4], [41, .4], [44, .9], [49.6, .9], [52, .9], [54, .3], [60, .3]], // onde a lente foca (metros) e quanto desfoca o resto
  mao: [[0, .75], [13.2, .75], [14.6, .28], [38.6, .28], [41, .75], [49.8, .75], [50.7, .16], [52.4, .2], [53, .8]], // mãos e objeto desfocados
  aperta: [[50.3, 0], [50.75, 1], [52.2, .9], [53.5, .5]], simbolo: [[50.7, 0], [50.95, 1], [51.3, .8], [52, 0]],
  vento: [[0, 1], [33.6, 1], [34.8, 0], [52, 0], [54, .15], [59, 1.6]], bicho: [[0, 1], [33.2, 1], [34.4, .05], [59, 0]], // vento e sons da floresta
  sombra: [[0, 0], [12.5, 0], [20, .28], [28, .62], [36, .88], [44, 1]], // o ar escurece e a névoa fecha enquanto ela anda; os cogumelos acendem junto
  frio: [[0, 0], [33, 0], [40, .4], [49, .5], [53, .7], [59, 1]], tensao: [[0, 0], [33.5, 0], [41, .4], [50, .5], [58.8, 1]], // a luz esfria; o grave cresce
  torce: [[36.2, 0], [39.6, 1], [48, .8], [59, 1.3]], // a árvore que se mexe sem vento
  // o coelho: pasta à beira da trilha; 22.7 percebe quem chega e fica em pé; 24.8 foge para o mato (em vultos.js)
  vulto: [[41.2, 0], [43.4, 1], [49.6, 1], [50.6, 0]], cabeca: [[44, 0], [45.8, 1], [48.6, .7]], gesto: [[44.7, 0], [46.3, 1], [47.9, 1], [49.4, 0]], // a mão que ele ergue ao falar
  ruina: [[53, 0], [57.4, 1]], onda: [[50.8, 0], [51.1, .16], [51.8, .03], [53, .08], [56.5, .4], [59.4, 1]], abafa: [[0, 0], [55.8, 0], [58.4, 1]],
};
// pose de cada mão e a hora em que ela chega lá
export const MAOS = {
  D: [[0, 'fora'], [10.4, 'fora'], [11.6, 'mostra'], [13.4, 'mostra'], [14.6, 'leva'], [48.9, 'leva'], [49.9, 'perto'], [52.3, 'perto'], [53.4, 'leva']],
  E: [[0, 'fora'], [6, 'fora'], [7.5, 'sol'], [9.2, 'sol'], [10.6, 'baixa'], [16.2, 'baixa'], [17.3, 'flor'], [18.9, 'flor'], [20, 'baixa'], [49.3, 'baixa'], [50.2, 'cobre'], [52.2, 'cobre'], [53.3, 'baixa']],
};
// falas: DOC, texto do documento
export const FALAS = [
  { t: 27.8, ate: 30, voz: 'primeira', txt: 'Você demorou.' },
  { t: 31.4, ate: 35, voz: 'segunda', txt: 'Eu não deveria ter encontrado você.' },
  { t: 45.4, ate: 48.8, voz: 'vulto', txt: 'Ah… então começou.' },
];
export const SONS = [[2.4, 'pio'], [6.8, 'pio'], [9.9, 'pano'], [15, 'pio'], [17.4, 'sino'], [19.6, 'pio'], [22.6, 'pio'], [25, 'fuga'], [36.6, 'madeira'], [38.2, 'madeira'], [42, 'madeira'], [50.6, 'aperto'], [50.9, 'simbolo'], [53.4, 'pedra'], [55, 'pedra'], [56.3, 'pedra'], [55.5, 'risada']];

const suave = k => k * k * (3 - 2 * k);
export const valor = (nome, t) => { const L = TRILHAS[nome]; if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const [a, x] = L[i - 1], [b, y] = L[i]; return x + (y - x) * suave((t - a) / (b - a)); } return L[L.length - 1][1]; };
export const pose = (lado, t) => { const L = MAOS[lado]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) return [L[i - 1][1], L[i][1], suave(Math.max(0, (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0])))]; const u = L[L.length - 1][1]; return [u, u, 1]; };
// distância andada até o tempo t (soma das velocidades, guardada uma vez)
const D = [0], H = 1 / 30; for (let i = 1; i <= FIM / H + 2; i++) D.push(D[i - 1] + valor('passo', i * H) * H);
export const andou = t => { const q = Math.min(D.length - 2, Math.max(0, t / H)), i = q | 0; return D[i] + (D[i + 1] - D[i]) * (q - i); };
// a trilha no chão: ponto e direção a cada distância
export const trilha = s => ({ x: Math.sin(s * .17) * 1.5 + Math.sin(s * .06) * 1.2, z: -s }), rumo = s => { const a = trilha(s - .6), b = trilha(s + .6); return Math.atan2(-(b.x - a.x), -(b.z - a.z)); };
// ponto do cenário visto de um momento do filme: "tantos metros à frente e ao lado (+ é direita)"
export const adiante = (t, frente, lado) => { const s = andou(t), p = trilha(s), g = rumo(s); return { x: p.x - Math.sin(g) * frente + Math.cos(g) * lado, z: p.z - Math.cos(g) * frente - Math.sin(g) * lado, g }; };
