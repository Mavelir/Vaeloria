// O despertar da Mavelir: do rosto dormindo até ela ficar de pé e a câmera virar a do jogo. Medo quieto, sem susto exagerado.
import * as T from 'three';
import { NOMES } from '../elfa.js';
import { alcanca } from './alcance.js';
const V = (x, y, z) => new T.Vector3(x, y, z), su = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const traj = (L, t) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) return mix(L[i - 1][1], L[i][1], su(L[i - 1][0], L[i][0], t)); return L[L.length - 1][1]; };
// ---- roteiro do quarto, em segundos depois da floresta ----
export const ACORDA = 5.6, DURA = 33;
const R = {
  imagem: [[2.6, 0], [4.9, 1]], // a tela clareia
  ritmo: [[0, 1.85], [9, 1.75], [13, 1.05], [16.5, .55], [33, .32]], folego: [[0, 1], [10, 1], [14, .8], [17, .45], [33, .3]], // respirações por segundo e tamanho
  // olhar: para a esquerda dela é positivo; para cima é negativo
  lado: [[7.6, 0], [8, .55], [9, .6], [9.5, -.5], [10.6, -.42], [11.4, 0], [15.6, .06], [16.9, 0], [17.4, -1.05], [21.4, -1], [23.6, -.95], [25, -.35], [27, -.3], [29, 0]], cima: [[7.6, 0], [8.2, .18], [9.8, .22], [11.6, .02], [14.6, .12], [17.4, .2], [22, .2], [25, .12], [28, 0]],
  mao: [[9.9, 0], [11.2, 1], [21.2, 1], [23, .85], [24.6, 0]], // mão no peito
  brilho: [[0, .25], [15.8, .25], [16.6, 1.35], [20, .9], [24, .8], [30, 1]],
  luz: [[0, .6], [16, .6], [24, .74], [32.5, 1.12]],
  senta: [[21.3, 0], [23.4, 1]], borda: [[24, 0], [25.9, 1]], pe: [[26.7, 0], [28.3, 1]],
};
// planos de câmera: [tempo, posição, para onde olha]; "corte" muda de plano de uma vez
const PLANOS = [
  { de: 0, k: [[0, [-2.66, 1.33, -1.74], [-3.0, .84, -2.04]], [5.6, [-2.72, 1.27, -1.79], [-3.01, .85, -2.045]], [7.6, [-2.73, 1.255, -1.8], [-3.01, .85, -2.045]], [10.2, [-2.52, 1.42, -1.66], [-2.93, .84, -2.03]], [16.8, [-2.47, 1.4, -1.62], [-2.93, .85, -2.03]]] },
  { de: 17.7, k: [[17.7, [-2.93, 1.0, -.36], [-3.09, .84, -1.7]], [21.2, [-2.96, .98, -.42], [-3.09, .85, -1.7]]] },
  { de: 21.2, k: [[21.2, [-1.75, 1.36, -.95], [-2.82, .92, -2.05]], [23.4, [-1.62, 1.42, -.78], [-2.5, 1.22, -2.0]], [25.9, [-1.35, 1.45, -.2], [-2.38, 1.22, -1.4]], [27.6, [-1.0, 1.55, .62], [-1.95, 1.22, -.95]]] },
];
const cam = t => { const P = PLANOS.filter(p => t >= p.de).pop().k; let i = 1; while (i < P.length - 1 && t > P[i][0]) i++; const [a, p, l] = P[i - 1], [b, q, m] = P[i], k = su(a, b, t); return { p: V(...p).lerp(V(...q), k), l: V(...l).lerp(V(...m), k), i: PLANOS.findLastIndex(p => t >= p.de) }; };

export function criaDespertar({ elfa, rosto, sala, fim, vozes, som }) {
  const O = elfa.ossos, C = elfa.corpo, esc = elfa.escala, B = [O.bracoD, O.antebracoD, O.maoD], BE = [O.bracoE, O.antebracoE, O.maoE], palmaD = V(.77, -.64, 0), palmaE = V(-.77, -.64, 0), oD = { n: palmaD, p: V(0, 0, -1), m: V(-.5, -.75, .3) }, oE = { n: palmaE, p: V(0, 0, -1), m: V(.5, -.75, .3) };
  const Qd = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0))), giro = g => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), g), pega = () => ({ q: NOMES.map(n => O[n].quaternion.clone()), h: O.quadril.position.clone() }), poe = (a, b, k) => { NOMES.forEach((n, i) => O[n].quaternion.slerpQuaternions(a.q[i], b.q[i], k)); O.quadril.position.lerpVectors(a.h, b.h, k); };
  const cob = sala.cobre, cp = cob.position.clone(); let t = 0, fase = 0, puxou = -1; const D = { get t() { return t; }, cam: { p: V(0, 0, 0), l: V(0, 0, 0) }, corta: false, plano: 0,
    pose(dt) {
      const a = traj(R.senta, t), b = traj(R.borda, t), c = traj(R.pe, t), fo = traj(R.folego, t), re = Math.sin(fase * 6.283) * .5 + .5, m = traj(R.mao, t);
      elfa.anima(dt, { vel: 0, noAr: false, vy: 0, giro: 0, senta: 0, sento: a }); const P1 = pega(); let P2; if (b > 0) { elfa.anima(0, { vel: 0, noAr: false, vy: 0, giro: 0, senta: .6, sento: 1 }); P2 = pega(); poe(P1, P2, b); } if (c > 0) { const v = Math.sin(c * 3.1416) * .75; elfa.vel = v; elfa.anima(0, { vel: v, noAr: false, vy: 0, giro: 0, sento: 0 }); elfa.vel = 0; if (dt) elfa.fase += dt * v * 3; const P3 = pega(); poe(P2, P3, c); }
      // onde está o quadril e para onde o corpo aponta
      const q = Qd.clone().slerp(giro(Math.PI / 2), a); if (b > 0) q.slerp(giro(.25), b); if (c > 0) q.slerp(giro(fim.giro), c); const H = V(-2.47, .755, -2.05); H.y += Math.sin(a * 3.14) * .02 - a * .02; H.lerp(V(-2.32, .72, -1.4), b); H.y += Math.sin(b * 3.14) * .04; const alto = (O.quadril.position.y - C.pe) * esc; H.lerp(V(fim.x, alto, fim.z), c); elfa.raiz.quaternion.copy(q); elfa.raiz.position.copy(H).sub(V(0, alto, O.quadril.position.z * esc).applyQuaternion(q)).add(V(0, 0, O.quadril.position.z * esc).applyQuaternion(q));
      // respiração curta: o peito sobe, os ombros acompanham; ao se sentar as costas ficam um pouco curvadas
      O.peito.rotation.x -= re * fo * .05; O.coluna.rotation.x += re * fo * .02 + a * (1 - c) * .16; O.peito.position.z = zP + (re * fo) * .014; O.pescoco.rotation.x += re * fo * .02 + (1 - a) * .1; if (a < 1) O.cabelo.rotation.x = mix(-.55, O.cabelo.rotation.x, a);
      // mão: descansa na barriga e depois procura o peito
      elfa.raiz.updateMatrixWorld(true); if (a < 1 || m > .01) { const pe = O.peito.matrixWorld, L = (x, y, z) => V(x, y, z - .035).multiplyScalar(.893 / esc).applyMatrix4(pe), dir = (x, y, z) => V(x, y, z).transformDirection(pe), gu = B.map(o => o.quaternion.clone()); alcanca(B, oD, L(mix(-.1, -.118, m), mix(-.2, .05, m), mix(.215, .176, m) + re * fo * .008), dir(-1, -.35, -.1), dir(.1, 0, -1), dir(1, mix(-.15, .35, m), -.12)); const sol = Math.min(1, Math.max(1 - a, m * 1.6)); if (sol < 1) B.forEach((o, i) => o.quaternion.slerp(gu[i], 1 - sol)); if (a < 1) { const ge = BE.map(o => o.quaternion.clone()); alcanca(BE, oE, L(.2, -.36, .02), dir(1, 0, -.4), dir(-.2, 0, -1), dir(0, -1, 0)); BE.forEach((o, i) => o.quaternion.slerp(ge[i], a)); } }
      // cobertor: acompanha o corpo e escorrega para os pés quando ela se senta
      const s = su(.05, .75, a); { const ky = mix(1.62, 1, s) + re * fo * .015; cob.scale.set(1 - s * .5, ky, 1); cob.position.set(cp.x + .13 + s * .29, cp.y + .61 * (1 - ky) + .04, cp.z); } if (a >= 1 && cob.visible) sala.colchao(false);
    },
    rosto(dt) { // olhos: abrem de uma vez, ficam parados, depois procuram
      const abre = t < ACORDA ? 1 : Math.max(0, 1 - (t - ACORDA) / .11); rosto.dorme = t < ACORDA; const suspiro = su(13.6, 14, t) * (1 - su(14.7, 15.2, t)); rosto.v.p = Math.max(abre, suspiro); if (t > ACORDA && t < 9) rosto.pisca = 1.2; if (t > ACORDA && t < 12.5) { rosto.prox = .4; rosto.salto = [Math.sin(t * 31) * .03, Math.sin(t * 23) * .02]; } rosto.mira = [traj(R.lado, t), traj(R.cima, t)]; rosto.cara = t < ACORDA ? 'calma' : t < 12.6 ? 'medo' : t < 21 ? 'pensa' : t < 25 ? 'duvida' : 'pensa'; rosto.anima(dt); },
    // devolve true quando a câmera do jogo já assumiu
    passo(dt, terceira) {
      t += dt; const r = traj(R.ritmo, t), f0 = fase; if (t > 1.2) fase += dt * r; if (Math.floor(fase) !== Math.floor(f0) || puxou < 0 && t > 1.2) { puxou = 1; const d = 1 / r, v = traj(R.folego, t) * .55; if (v > .17) { vozes?.toca('puxa', d * .42, v); setTimeout(() => t < DURA && vozes?.toca('solta', d * .5, v), d * 480); } } if (t >= ACORDA && t - dt < ACORDA) som('coracao'); if (t > 21.3 && t - dt <= 21.3) som('pisa'); if (t > 27.4 && t - dt <= 27.4) som('pisa');
      sala.est.brilho = traj(R.brilho, t); const c = cam(t), solta = su(27.4, 32.4, t); D.corta = c.i !== D.plano; D.plano = c.i; const treme = Math.sin(fase * 6.283) * .003 * traj(R.folego, t); D.cam.p.copy(c.p); D.cam.p.y += treme; D.cam.l.copy(c.l); if (solta > 0) { // contorna a Mavelir em arco, recuando, até o lugar da câmera do jogo
        const X = fim.x, Z = fim.z, po = p => [Math.hypot(p.x - X, p.z - Z), Math.atan2(p.x - X, p.z - Z)], [r0, g0] = po(D.cam.p); let [r1, g1] = po(terceira.p); if (g1 > g0) g1 -= 6.28319; const g = mix(g0, g1, solta), rr = mix(r0, r1, solta) + Math.sin(solta * 3.1416) * .25; D.cam.p.set(X + Math.sin(g) * rr, mix(D.cam.p.y, terceira.p.y, solta), Z + Math.cos(g) * rr); D.cam.l.lerp(terceira.l, su(0, .7, solta)); } return t >= DURA;
    }, imagem: () => traj(R.imagem, t), luz: () => traj(R.luz, t), vai(q) { t = q; fase = q * 1.3; if (q < 23.4) { sala.colchao(true); } },
    larga() { cob.scale.set(1, 1, 1); cob.position.copy(cp); O.peito.position.z = zP; rosto.mira = null; } }; const zP = O.peito.position.z; return D;
}
