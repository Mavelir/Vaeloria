// A elfa: ossos, montagem do modelo e movimentos feitos por código.
import * as T from 'three';

// nome: [pai, x, y, z] na pose original do modelo (altura total ~1,9; pés em y = -0,952)
export const OSSOS = {
  quadril: [null, 0, 0, .06], coluna: ['quadril', 0, .13, .06], peito: ['coluna', 0, .3, .05],
  pescoco: ['peito', 0, .49, .03], cabeca: ['pescoco', 0, .57, .03], cabelo: ['cabeca', 0, .62, -.06],
  bracoE: ['peito', .15, .385, .04], antebracoE: ['bracoE', .325, .175, .05], maoE: ['antebracoE', .425, .04, .1],
  bracoD: ['peito', -.15, .385, .04], antebracoD: ['bracoD', -.325, .175, .05], maoD: ['antebracoD', -.425, .04, .1],
  coxaE: ['quadril', .1, -.09, .05], canelaE: ['coxaE', .15, -.48, .02], peE: ['canelaE', .21, -.83, -.02],
  coxaD: ['quadril', -.1, -.09, .05], canelaD: ['coxaD', -.095, -.48, .02], peD: ['canelaD', -.115, -.83, -.02],
};
export const NOMES = Object.keys(OSSOS);
// medidas do corpo na pose original; o Liven usa as dele
export const MAVELIR = { total: 1.903, pe: -.952, coxa: .39, canela: .35, sola: .115, quadril: .09, soma: .945, ritmo: 1 };

export function criaOssos(mapa = OSSOS) {
  const o = {};
  for (const n of NOMES) {
    const [pai, x, y, z] = mapa[n], b = o[n] = new T.Bone(); b.name = n;
    if (pai) { const p = mapa[pai]; b.position.set(x - p[1], y - p[2], z - p[3]); o[pai].add(b); } else b.position.set(x, y, z);
  }
  return o;
}

const mistura = (a, b, t) => a + (b - a) * t, trava = (v, a, b) => Math.min(b, Math.max(a, v));
const qAlvo = new T.Vector3();
const POSES = () => Object.fromEntries(NOMES.map(n => [n, [0, 0, 0]]));

export class Elfa {
  constructor(malha, altura = 1.7, corpo = MAVELIR) {
    this.corpo = corpo; ossosEmRodizio(malha.skeleton);
    this.malha = malha; this.ossos = malha.userData.ossos || Object.fromEntries(malha.skeleton.bones.map(b => [b.name, b]));
    this.raiz = new T.Group(); this.raiz.add(malha); this.escala = altura / corpo.total; malha.scale.setScalar(this.escala);
    this.base = this.ossos.quadril.position.clone(); this.fase = 0; this.vel = 0; this.ar = 0; this.magia = 0; this.festa = 0; this.t = 0; this.sento = 0; this.assento = 0;
    this.pose = POSES(); this.mola = { x: 0, z: 0, vx: 0, vz: 0 }; this.giroAntes = 0; this.passo = null; this.mov = null; this.km = 0;
    malha.position.y = -corpo.pe * this.escala; malha.frustumCulled = false; malha.castShadow = true; malha.userData.prepara?.(this.escala);
  }
  // e: { quer, corre, calma e semClipe valem para os movimentos do Mixamo; vel (m/s), noAr, vy, giro (rad), senta (altura do assento em m; 0 = chão; undefined = em pé) }
  anima(dt, e) {
    this.t += dt; const C = this.corpo, t = this.t, s = (a, b, k) => mistura(a, b, 1 - Math.exp(-dt * k));
    this.vel = s(this.vel, e.vel, 10); this.ar = s(this.ar, e.noAr ? 1 : 0, 14);
    this.magia = Math.max(0, this.magia - dt); this.festa = Math.max(0, this.festa - dt);
    const v = this.vel, anda = trava(v / 1.6, 0, 1), corre = trava((v - 2.8) / 2.6, 0, 1), antes = this.fase;
    this.fase += dt * mistura(v * 3.1, v * 2.15, corre) * C.ritmo;
    const clipe = this.mov && !e.semClipe && e.sento === undefined; if (!clipe && !e.noAr && v > .5 && Math.floor(antes / Math.PI) !== Math.floor(this.fase / Math.PI)) this.passo?.(corre);
    const f = this.fase, A = anda * mistura(.48, .82, corre) * (1 - this.ar), P = POSES(), resp = Math.sin(t * 1.9);
    for (const [L, m, d] of [['E', 1, 0], ['D', -1, Math.PI]]) {
      const q = Math.sin(f + d), c = Math.cos(f + d), dobra = Math.max(0, c);
      P['coxa' + L] = [-q * A - corre * anda * .12, 0, 0];
      P['canela' + L] = [anda * (1 - this.ar) * (.12 + dobra * mistura(.75, 1.35, corre) + corre * .15), 0, 0];
      P['pe' + L] = [anda * (1 - this.ar) * (q * .28 - dobra * .1), 0, 0];
      P['braco' + L] = [q * A * mistura(.75, .95, corre), 0, m * (-.40 + anda * .05 + corre * .06 + resp * .012)];
      P['antebraco' + L] = [-(.16 + anda * .16 + corre * 1.05), 0, m * -.05];
      P['mao' + L] = [-.05, 0, 0];
    }
    const quieta = 1 - anda;
    P.quadril = [0, -Math.sin(f) * .1 * anda, 0]; P.coluna = [corre * .17 + anda * .03 + resp * .008 * quieta, Math.sin(f) * .12 * anda, Math.sin(f) * .02 * anda];
    P.peito = [resp * .014 * quieta, Math.sin(f) * .08 * anda, 0]; P.pescoco = [-corre * .08, -Math.sin(f) * .05 * anda, 0];
    P.cabeca = [-corre * .07 + Math.sin(t * .7) * .03 * quieta, Math.sin(t * .43) * .22 * quieta * Math.max(0, Math.sin(t * .19)), Math.sin(t * .5) * .035 * quieta];
    if (this.ar > .01) { // no ar: joelho à frente, braços abertos
      const a = this.ar, sobe = trava((e.vy || 0) / 6, -1, 1), up = Math.max(0, sobe), cai = Math.max(0, -sobe);
      const J = { coxaE: [-.95 + cai * .45, 0, 0], canelaE: [1.15 - cai * .5, 0, 0], coxaD: [.3 - cai * .45, 0, 0], canelaD: [.55, 0, 0], peE: [.35, 0, 0], peD: [.5, 0, 0], bracoE: [-.25 - up * .3, 0, .25 + cai * .55], bracoD: [.2, 0, -.25 - cai * .55], antebracoE: [-.5, 0, 0], antebracoD: [-.4, 0, 0], coluna: [.1, 0, 0] };
      for (const n in J) P[n] = P[n].map((x, i) => mistura(x, J[n][i], a));
    }
    const jeito = (alvo, k) => { for (const n in alvo) P[n] = P[n].map((x, i) => mistura(x, alvo[n][i], k)); };
    let codigo = this.ar; if (this.magia > 0) { const k = Math.sin(trava(1 - this.magia / .55, 0, 1) * Math.PI) ** .6; codigo = Math.max(codigo, k); jeito({ bracoE: [-1.35, 0, .35], bracoD: [-1.35, 0, -.35], antebracoE: [-.25, 0, 0], antebracoD: [-.25, 0, 0], coluna: [.12, 0, 0], cabeca: [-.12, 0, 0] }, k); }
    if (this.festa > 0) { const k = trava(this.festa * 3, 0, 1) * trava((1.7 - this.festa) * 5, 0, 1); codigo = Math.max(codigo, k); const b = Math.sin(t * 13) * .1; jeito({ bracoE: [0, 0, 1.75 + b], bracoD: [0, 0, -1.75 - b], antebracoE: [-.1, 0, .3], antebracoD: [-.1, 0, -.3], coluna: [-.08, 0, 0], cabeca: [-.22, 0, 0] }, k); }
    // sentada: num banco o joelho dobra conforme a altura; no chão as pernas ficam esticadas para a frente
    const sentando = e.senta !== undefined; if (sentando) this.assento = e.senta; this.sento = e.sento ?? s(this.sento, sentando ? 1 : 0, 7); const quadrilAlto = (this.assento + (this.assento > .2 ? .1 : .135) * (C.folga || 1)) / this.escala;
    if (this.sento > .005) { const k = this.sento, calmo = Math.sin(t * .8) * .03;
      if (this.assento > .2) { const c = Math.max(1.08, Math.acos(trava((quadrilAlto - C.canela - C.sola) / C.coxa, -.2, .95))); jeito({ coxaE: [-c, 0, .02], coxaD: [-c, 0, -.02], canelaE: [c - .06, 0, 0], canelaD: [c + .1, 0, 0], peE: [.06, 0, 0], peD: [-.1, 0, 0], bracoE: [-.2, 0, -.5], bracoD: [-.2, 0, .5], antebracoE: [-.5, 0, -.3], antebracoD: [-.5, 0, .3], coluna: [.05 + resp * .01, 0, 0] }, k); }
      else jeito({ coxaE: [-1.6, 0, -.06], coxaD: [-1.6, 0, .06], canelaE: [.12, 0, 0], canelaD: [.12, 0, 0], peE: [-.05 + calmo, 0, 0], peD: [-.05 - calmo, 0, 0], bracoE: [.42, 0, -.3], bracoD: [.42, 0, .3], antebracoE: [-.08, 0, 0], antebracoD: [-.08, 0, 0], maoE: [-.5, 0, 0], maoD: [-.5, 0, 0], coluna: [-.1 + resp * .01, 0, 0] }, k); }
    // o cabelo balança com atraso
    const M = this.mola, gira = trava(Math.atan2(Math.sin(e.giro - this.giroAntes), Math.cos(e.giro - this.giroAntes)) / Math.max(dt, .001), -8, 8); this.giroAntes = e.giro;
    const ax = -v * .035 - trava(e.vy || 0, -8, 8) * .025 * this.ar + Math.sin(f * 2) * .05 * anda + Math.sin(t * 1.3) * .012, az = gira * .03 + Math.sin(f) * .05 * anda, h = Math.min(dt, .033);
    M.vx += ((-ax - M.x) * 90 - M.vx * 11) * h; M.x += M.vx * h; M.vz += ((az - M.z) * 90 - M.vz * 11) * h; M.z += M.vz * h;
    P.cabelo = [trava(M.x, -.15, .32), 0, trava(M.z, -.2, .2)];
    for (const n of NOMES) this.ossos[n].rotation.set(...P[n]);
    // o pé mais baixo encosta no chão
    const alt = L => { const a = P['coxa' + L][0], b = a + P['canela' + L][0]; return -C.quadril - C.coxa * Math.cos(a) - C.canela * Math.cos(b) - C.sola * Math.cos(trava(b + P['pe' + L][0], -.5, .5)); };
    const sobra = -C.soma - Math.min(alt('E'), alt('D')), voo = corre * anda * Math.abs(Math.cos(f)) * .05;
    this.ossos.quadril.position.set(this.base.x, this.base.y + mistura((sobra + voo) * (1 - this.ar), quadrilAlto + C.pe + C.quadril - this.base.y, this.sento), this.base.z);
    // por cima, os movimentos do Mixamo; pulo, magia e festa continuam feitos por código
    if (!clipe) { this.km = 0; if (this.mov && e.semClipe) this.mov.zera(); return; }
    this.km = Math.min(1, this.km + dt / .6); const M2 = this.mov.passo(dt, { ...e, vel: v }), k = this.km * this.km * (3 - 2 * this.km) * (1 - codigo), Qd = this.ossos.quadril; if (k <= 0) return;
    this.mov.j.ossos.forEach((n, i) => this.ossos[n].quaternion.slerp(M2.q[i], k)); Qd.position.lerp(qAlvo.set(this.base.x + M2.p.x, M2.p.y + C.pe, this.base.z + M2.p.z), k);
  }
}

// O modelo original tem uma "gola" cor de pele em volta do pescoço, com borda em degrau. Aqui ela desce até a superfície do pescoço.
const sobe = (a, b, v) => { const t = trava((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function alisaPescoco(malha) {
  const g = malha.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, I = g.index, mat = malha.material;
  const tela = t => { const c = document.createElement('canvas'), m = t.image; c.width = m.width; c.height = m.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0); return x; }, xc = tela(mat.map), W = xc.canvas.width, H = xc.canvas.height, px = xc.getImageData(0, 0, W, H).data;
  const pele = i => { const o = (trava(U.getY(i) * H | 0, 0, H - 1) * W + trava(U.getX(i) * W | 0, 0, W - 1)) * 4; return px[o] > 195 && px[o + 1] > 125 && px[o + 2] > 105 && px[o] - px[o + 1] < 95; };
  const elipse = y => { const k = sobe(.492, .588, y) ** .8; return [mistura(.006, .003, k), mistura(-.011, .0005, k), mistura(.069, .0465, k), mistura(.066, .0525, k)]; }, chave = i => P.getX(i).toFixed(4) + P.getY(i).toFixed(4) + P.getZ(i).toFixed(4), eh = new Set(), peso = new Float32Array(P.count), perto = [];
  for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y > .49 && y < .61 && Math.abs(P.getX(i)) < .11 && Math.abs(P.getZ(i)) < .1) { perto.push(i); if (pele(i)) eh.add(chave(i)); } }
  for (const i of perto) { if (!eh.has(chave(i))) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i), [cx, cz, rx, rz] = elipse(y), u = (x - cx) / rx, v = (z - cz) / rz, d = Math.hypot(u, v) || 1, alto = sobe(.564, .572, y); const w = sobe(.494, .512, y) * (1 - sobe(.584, .604, y)) * (1 - sobe(mistura(1.45, 1.15, alto), mistura(1.65, 1.35, alto), d)); if (w < .01) continue; peso[i] = w;
    P.setXYZ(i, mistura(x, cx + u / d * rx, w), y, mistura(z, cz + v / d * rz, w)); const e = elipse(y + .004), b = elipse(y - .004), sl = ((e[2] - b[2]) + (e[3] - b[3])) / .016; let nx = u / d / rx, nz = v / d / rz; const l = Math.hypot(nx, nz); nx /= l; nz /= l; let a = mistura(N.getX(i), nx, w), c = mistura(N.getY(i), -sl, w), f = mistura(N.getZ(i), nz, w); const q = Math.hypot(a, c, f) || 1; N.setXYZ(i, a / q, c / q, f / q);
    // dobra suave: peito embaixo, pescoço no meio, cabeça em cima
    const cab = sobe(.55, .6, y), pei = 1 - sobe(.488, .545, y), novo = { [NOMES.indexOf('cabeca')]: cab * w, [NOMES.indexOf('peito')]: pei * w, [NOMES.indexOf('pescoco')]: (1 - cab - pei) * w }; for (let k = 0; k < 4; k++) { const o = SI.getComponent(i, k); novo[o] = (novo[o] || 0) + SW.getComponent(i, k) * (1 - w); } const l4 = Object.entries(novo).sort((m, n) => n[1] - m[1]).slice(0, 4), so = l4.reduce((m, n) => m + n[1], 0); for (let k = 0; k < 4; k++) { SI.setComponent(i, k, l4[k] ? +l4[k][0] : 0); SW.setComponent(i, k, l4[k] ? l4[k][1] / so : 0); } }
  P.needsUpdate = N.needsUpdate = SI.needsUpdate = SW.needsUpdate = true;
  // o relevo pintado também desenhava a borda: fica liso nessa área
  if (mat.normalMap) { const x = tela(mat.normalMap), w = x.canvas.width, h = x.canvas.height; x.fillStyle = x.strokeStyle = 'rgb(128,128,255)'; x.lineWidth = 2; for (let t = 0; t < I.count; t += 3) { const q = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]; if (Math.min(...q.map(i => peso[i])) < .2) continue; x.beginPath(); q.forEach((i, k) => x[k ? 'lineTo' : 'moveTo'](U.getX(i) * w, U.getY(i) * h)); x.closePath(); x.fill(); x.stroke(); } const n = new T.CanvasTexture(x.canvas); n.flipY = false; n.anisotropy = 4; n.wrapS = mat.normalMap.wrapS; n.wrapT = mat.normalMap.wrapT; mat.normalMap = n; }
  return peso.reduce((a, b) => a + (b > 0), 0);
}

// A placa de vídeo pode ler os ossos enquanto eles são trocados e rasgar o modelo. Três cópias em rodízio evitam isso.
export function ossosEmRodizio(esq) {
  esq.computeBoneTexture(); const L = esq.boneTexture.image.width, n = 3, T3 = Array.from({ length: n }, () => { const d = new Float32Array(L * L * 4), t = new T.DataTexture(d, L, L, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return [d, t]; });
  let i = 0; const antes = esq.update; esq.update = function () { i = (i + 1) % n; [this.boneMatrices, this.boneTexture] = T3[i]; antes.call(this); };
}
