// O esqueleto do anjo: ossos com nome, pesos por região e as poses. Medidas no espaço do modelo (y 0,35 = joia; 0,70 = olhos).
import * as T from 'three';
const S = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
// nome: [pai, x, y, z]
export const OSSOS = {
  raiz: [null, 0, -.30, 0], quadril: ['raiz', 0, -.21, .02], coluna: ['quadril', 0, -.12, .02], peito: ['coluna', 0, .13, .01], respira: ['peito', 0, .36, .04], pescoco: ['peito', 0, .495, .02], cabeca: ['pescoco', 0, .565, .035], mandibula: ['cabeca', 0, .660, .07],
  bracoD: ['peito', -.150, .440, .0], cotoveloD: ['bracoD', -.262, .305, .065], antebracoD: ['bracoD', -.262, .305, .065], maoD: ['antebracoD', -.418, .352, .278],
  bracoE: ['peito', .170, .425, -.005], antebracoE: ['bracoE', .315, .228, .055], maoE: ['antebracoE', .440, .108, .140],
  asaB1: ['peito', .08, .47, -.12], asaB2: ['asaB1', .38, .78, -.08], asaB3: ['asaB2', .62, .30, .10], asaM1: ['peito', -.08, .47, -.14], asaM2: ['asaM1', -.36, .52, -.12], asaM3: ['asaM2', -.52, .05, 0],
  saiaD: ['quadril', -.16, .02, .03], saiaC: ['quadril', 0, .02, .06], saiaE: ['quadril', .16, .02, .03], mantoD: ['peito', -.17, .40, -.10], mantoE: ['peito', .17, .40, -.10],
};
const NOMES = Object.keys(OSSOS), N = Object.fromEntries(NOMES.map((n, i) => [n, i]));
export function criaEsqueleto(G) {
  const B = {}; for (const n of NOMES) { const [pai, x, y, z] = OSSOS[n], b = B[n] = new T.Bone(), p = pai && OSSOS[pai]; b.name = n; b.position.set(x - (p ? p[1] : 0), y - (p ? p[2] : 0), z - (p ? p[3] : 0)); b.userData.base = b.position.clone(); (pai ? B[pai] : G).add(b); }
  G.updateMatrixWorld(true); return { B, esq: new T.Skeleton(NOMES.map(n => B[n])) };
}
const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), P = n => new T.Vector3(...OSSOS[n].slice(1));
const trecho = (p, q, x, y, z) => { a.subVectors(q, p); b.set(x, y, z).sub(p); const h = b.dot(a) / a.lengthSq(); return [h, c.copy(b).addScaledVector(a, -Math.min(1, Math.max(0, h))).length()]; }; // quanto andou no osso; distância até ele
const oD = P('bracoD'), cD = P('antebracoD'), oE = P('bracoE'), cE = P('antebracoE'), mE = P('maoE'), pontaE = new T.Vector3(.545, -.012, .170); // a ponta dos dedos
// de quem é cada ponto. qual: corpo, saia, manto, asaB, asaM; pele: quanto é rosto; ante: quanto acompanha o antebraço direito
function dono(qual, x, y, z, pele, ante) {
  const w = {}, soma = (n, v) => { if (v > .001) w[n] = (w[n] || 0) + v; };
  if (qual === 'asaB' || qual === 'asaM') { const X = Math.abs(x), m = qual === 'asaM', u = Math.max(m ? S(.22, .52, X) : S(.26, .60, X), S(m ? .22 : .10, -.18, y)) /* embaixo, a asa inteira pende como uma peça só */, v = m ? S(.30, -.28, y) : S(.42, -.20, y); soma(qual + 1, 1 - u); soma(qual + 2, u * (1 - v)); soma(qual + 3, u * v); return w; }
  let resto = 1; const toma = (n, v) => { v = Math.min(1, Math.max(0, v)); soma(n, resto * v); resto *= 1 - v; };
  if (qual === 'corpo') {
    if (ante > 0) { if (ante >= .5) { soma('antebracoD', 2 * ante - 1); soma('cotoveloD', 2 - 2 * ante); resto = 0; } else { soma('cotoveloD', 2 * ante); resto = 1 - 2 * ante; } }
    let [h, d] = trecho(cE, mE, x, y, z); const [h2, d2] = trecho(mE, pontaE, x, y, z), f = Math.max(S(-.16, .16, h) * (1 - S(.060, .095, d)) * S(.21, .27, x + (h > .5 ? .1 : 0)), h2 > 0 ? 1 - S(.085, .12, d2) : 0), mao = S(-.14, .14, h2); toma('maoE', f * mao); toma('antebracoE', f);
    [h, d] = trecho(oE, cE, x, y, z); toma('bracoE', S(.05, .55, h) * (1 - S(.055, .115, d))); [h, d] = trecho(oD, cD, x, y, z); toma('bracoD', S(.05, .55, h) * (1 - S(.055, .115, d)));
    const boca = pele * S(.651, .638, y) * S(.560, .612, y) * (z > .05 ? 1 : 0); toma('mandibula', boca); toma('cabeca', S(.525, .575, y)); toma('pescoco', S(.465, .530, y)); // o rosto inteiro é um bloco só
    toma('respira', .75 * Math.exp(-((x / .13) ** 2 + ((y - .33) / .12) ** 2)) * S(-.02, .08, z));
  }
  if (qual === 'manto') { const k = .92 * S(.36, -.30, y), l = S(-.14, .14, x); toma('mantoE', k * l); if (resto > 0 && l < 1) toma('mantoD', k * (1 - l) / Math.max(1e-4, 1 - k * l)); }
  else { const k = .92 * S(.02, -.62, y), e = S(.0, .20, x), d = S(.0, .20, -x); const sobra = resto; if (k > 0) { soma('saiaE', sobra * k * e); soma('saiaD', sobra * k * d); soma('saiaC', sobra * k * (1 - e - d)); resto = sobra * (1 - k); } }
  toma('peito', S(.02, .27, y)); toma('coluna', S(-.24, .06, y)); soma('quadril', resto); return w;
}
// troca uma malha comum por uma com pele: cada ponto fica com até quatro ossos
export function pele(m, G, esq, qual) {
  const g = m.geometry, p = g.attributes.position, aM = g.attributes.aM, aV = g.attributes.aV, I = new Uint8Array(p.count * 4), W = new Float32Array(p.count * 4), v = new T.Vector3(), M = new T.Matrix4().copy(G.matrixWorld).invert().multiply(m.matrixWorld);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); const L = Object.entries(dono(qual, v.x, v.y, v.z, qual === 'corpo' && aM ? Math.min(1, aM.getZ(i)) : 0, aV ? aV.getX(i) : 0)).sort((x, y) => y[1] - x[1]).slice(0, 4), t = L.reduce((s, l) => s + l[1], 0); L.forEach(([n, k], j) => { I[i * 4 + j] = N[n]; W[i * 4 + j] = k / t; }); }
  g.setAttribute('skinIndex', new T.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); return comOssos(m, esq);
}
export function comOssos(m, esq, pai = m.parent, mat = m.material) { const s = new T.SkinnedMesh(m.geometry, mat); s.frustumCulled = false; s.boundingSphere = new T.Sphere(new T.Vector3(), 3); if (pai === m.parent) { s.position.copy(m.position); s.quaternion.copy(m.quaternion); s.scale.copy(m.scale); pai.remove(m); } pai.add(s); s.updateWorldMatrix(true, false); s.bind(esq, s.matrixWorld.clone()); return s; }
// a pose de um instante. e vem de corpo(t) em roteiro.js; nada aqui fica parado: respiração, pano e mãos seguem sempre
const q = new T.Quaternion();
export function posa(B, e, eixo, giro, esc) {
  const t = e.t, s = (f, k = 0) => Math.sin(t * f + k), r = s(.9), ar = .5 + .5 * r, L = e.lanca, gira = (n, x, y, z) => B[n].rotation.set(x, y, z), solto = Math.min(1, e.alt * 2), i = e.asas.impulso, i2 = e.asas.atraso;
  B.raiz.position.y = B.raiz.userData.base.y + e.alt / esc; gira('raiz', .012 * s(.5, 1) * solto, .02 * s(.23) * solto, .012 * s(.42) * solto);
  gira('coluna', e.tronco * .45, .008 * s(.37), .006 * s(.29, 2)); gira('peito', e.tronco * .55 - .008 * r - .02 * i * solto, .010 * s(.33, 1), 0); const inf = 1 + .022 * ar - .06 * e.contrai + .03 * L; B.respira.scale.set(inf, 1 + .010 * ar, inf + .02 * ar);
  gira('pescoco', e.cabeca * .35 + .006 * r, .015 * s(.31), .010 * s(.27, 1)); gira('cabeca', e.cabeca * .65, .030 * s(.31, -.4), .018 * s(.24, 1.6)); B.mandibula.position.y = B.mandibula.userData.base.y - .0085 * e.boca; gira('mandibula', .055 * e.boca, 0, 0);
  // braços: jogados para trás no golpe, abertos no grito; no resto, soltos, com o peso das mãos atrasado
  const tr = e.dor * Math.sin(t * 31) * .012; gira('bracoE', -.10 * L + .012 * s(.55), -.10 * L, .17 * L + .018 * s(.61) + .03 * i * solto + tr); gira('antebracoE', -.16 * L, .07 * L + .02 * s(.52, 1), .09 * L + .022 * s(.61, -.6) + tr); gira('maoE', .05 * s(.7, .4) - .08 * L, .04 * s(.45), .05 * s(.61, -1.2) + .10 * L);
  const fora = 1 - e.braco; gira('bracoD', -.06 * L * fora, .08 * L * fora, -.10 * L * fora - .010 * s(.57, .8) * fora - tr); const g = fora * giro; B.antebracoD.quaternion.setFromAxisAngle(eixo, g + .012 * s(.5, .5) * fora); B.cotoveloD.quaternion.setFromAxisAngle(eixo, g * .5); gira('maoD', .05 * s(.66) * fora, 0, .05 * s(.58, 1) * fora);
  // asas: três ossos em cada uma, o de fora sempre atrasado
  for (const [k, l] of [['B', 1], ['M', -1]]) { const w = k === 'B' ? e.asas.boa : e.asas.ma; gira('asa' + k + 1, 0, -w[3] * .4 * l, w[0] * l); gira('asa' + k + 2, 0, -w[3] * .5 * l, (w[1] - w[0]) * l); gira('asa' + k + 3, 0, -w[3] * .4 * l, (w[2] - w[1]) * l); }
  // pano: balança sozinho e responde ao corpo, com atraso
  const v = .5 + .5 * solto; ['saiaD', 'saiaC', 'saiaE'].forEach((n, k) => gira(n, -.7 * e.tronco + (.022 * s(.8, k * 1.3) + .012 * s(1.7, k * 2.1)) * v + .05 * i2 * solto, 0, .018 * s(.63, k * 1.1) * v + (k - 1) * .05 * L)); gira('mantoD', .05 * L + (.03 * s(.7, .5) + .015 * s(1.5)) * v + .07 * i2 * solto, 0, -.03 * L - .012 * s(.5)); gira('mantoE', .05 * L + (.03 * s(.74, 1.9) + .015 * s(1.4, 1)) * v + .07 * i2 * solto, 0, .03 * L + .012 * s(.53, 1));
}
