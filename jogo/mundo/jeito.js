// O jeito das coisas vivas: números simples que o mundo editável pode mudar sem mexer no código. [valor de sempre, menor, maior, o que faz]
export const JEITOS = {
  luzinhas: { seguir: [1, 0, 1, '1 = as curiosas voam até a Mavelir; 0 = nunca vão atrás dela'], acordar: [1, 0, 2, '0 = dormem sempre; 1 = acordam quando alguém chega; 2 = sempre acordadas'], quantas: [1, 0, 1, 'parte delas que aparece'], tamanho: [1, .4, 2], brilho: [1, 0, 2.5], raio: [1, .3, 8, 'quão longe da lanterna elas voam'] },
  coelhos: { quantos: [1, 0, 1], medo: [1, 0, 3, '0 = não fogem dela'] }, passaros: { quantos: [1, 0, 1], medo: [1, 0, 3, '0 = não fogem dela'], bando: [1, 0, 1, 'o bando alto no céu'] }, borboletas: { quantas: [1, 0, 1], tamanho: [1, .4, 2.5] },
  ar: { fumaca: [1, 0, 1, 'das chaminés'], folhas: [1, 0, 1, 'folhas caindo'], poeira: [1, 0, 1, 'pontinhos no sol'], nevoa: [1, 0, 1, 'da cachoeira'], vagalumes: [1, 0, 1] },
  sons: { geral: [1, 0, 2], passaros: [1, 0, 3], agua: [1, 0, 3], folhas: [1, 0, 3], fogo: [1, 0, 3], sapos: [1, 0, 3], grilos: [1, 0, 3] },
  mavelir: { andar: [1, .6, 1.5], correr: [1, .6, 1.8], pulo: [1, .5, 1.6] },
};
export const JEITO = {}; export const voltaJeito = () => { for (const [n, l] of Object.entries(JEITOS)) { const q = JEITO[n] ||= {}; for (const [k, v] of Object.entries(l)) q[k] = v[0]; } }; voltaJeito();
export const poeJeito = (de, v) => { for (const [k, x] of Object.entries(v)) { const L = JEITOS[de]?.[k]; if (L && Number.isFinite(+x)) JEITO[de][k] = Math.min(L[2], Math.max(L[1], +x)); } };
