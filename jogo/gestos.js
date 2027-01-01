// O que ela faz por cima dos movimentos prontos: o corpo de quem corre e os gestos de quem está parada.
// P é a pose: P.q (giro de cada osso em relação ao pai) e P.p (lugar do quadril). E é o lado esquerdo dela (+x), D o direito; ela olha para +z.
import * as T from 'three';

const trava = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, S = (a, b, v) => { const t = trava((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, { sin, cos, PI } = Math;
const EX = new T.Vector3(1, 0, 0), EZ = new T.Vector3(0, 0, 1), e1 = new T.Euler(), a1 = new T.Quaternion(), a2 = new T.Quaternion(), H0 = new T.Quaternion(), W = new T.Quaternion(), Wi = new T.Quaternion(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), v5 = new T.Vector3();
const inclina = q => { v1.set(0, 1, 0).applyQuaternion(q); return Math.atan2(v1.z, v1.y); };
const junta = (q, x, y, z, k) => q.slerp(a1.setFromEuler(e1.set(x, y, z)), k);
// gira o osso n em volta de um eixo do corpo inteiro (mundo = giro do pai desse osso)
const noMundo = (q, pai, giro) => { Wi.copy(pai).invert(); q.premultiply(pai).premultiply(giro).premultiply(Wi); };

// ---------- correndo: tronco firme, braços dobrados ao lado do corpo, cabeça para a frente ----------
export function correndo(P, I, wc, wd, curva) {
  const Q = P.q, H = Q[I.quadril]; H0.copy(H); H.premultiply(a1.setFromAxisAngle(EX, -(inclina(H) - mix(.05, .10, wd)) * .8 * wc));
  a2.copy(H).invert().multiply(H0); for (const L of ['E', 'D']) Q[I['coxa' + L]].premultiply(a2); // as pernas ficam como estavam
  W.copy(H).multiply(Q[I.coluna]).multiply(Q[I.peito]); const d = (inclina(W) - mix(.12, .25, wd)) * wc; a2.setFromAxisAngle(EX, -d * .55).premultiply(a1.setFromAxisAngle(EZ, -curva * .6 * wc)); noMundo(Q[I.coluna], H, a2);
  W.copy(H).multiply(Q[I.coluna]); a2.setFromAxisAngle(EX, -d * .45).premultiply(a1.setFromAxisAngle(EZ, -curva * .4 * wc)); noMundo(Q[I.peito], W, a2);
  // o passo de cada perna dá o balanço do braço do outro lado
  const pz = L => { v1.set(0, -1, 0).applyQuaternion(a1.copy(H).multiply(Q[I['coxa' + L]])); return v1.z; }, s = trava((pz('E') - pz('D')) * .62, -1, 1);
  for (const [L, m] of [['E', 1], ['D', -1]]) { const t = s * m, frente = Math.max(0, -t), k = .92 * wc; junta(Q[I['braco' + L]], t * mix(.58, .78, wd) + .14, 0, m * -.34, k); junta(Q[I['antebraco' + L]], -(1.22 + frente * .42 - Math.max(0, t) * .10), 0, m * -(.50 + frente * .22), k); junta(Q[I['mao' + L]], -.10, 0, m * .05, k * .8); }
  W.copy(H).multiply(Q[I.coluna]).multiply(Q[I.peito]); Wi.copy(W).multiply(Q[I.pescoco]).multiply(Q[I.cabeca]); const c = (inclina(Wi) - .03) * wc; noMundo(Q[I.pescoco], W, a2.setFromAxisAngle(EX, -c * .6)); W.multiply(Q[I.pescoco]); noMundo(Q[I.cabeca], W, a2.setFromAxisAngle(EX, -c * .4));
}

// ---------- mãos que vão a um lugar: ombro e cotovelo se dobram para alcançar ----------
// alvo: ponto em relação ao osso "de" (na pose dele); cotovelo: para que lado ele aponta
function alcanca(P, I, O, L, de, alvo, cotovelo, k, mao) {
  if (k < .001) return; const cadeia = { quadril: ['quadril'], coluna: ['quadril', 'coluna'], peito: ['quadril', 'coluna', 'peito'], cabeca: ['quadril', 'coluna', 'peito', 'pescoco', 'cabeca'] }, vai = (l, p, q) => { q.identity(); p.set(0, 0, 0); for (const n of l) { if (n !== 'quadril') p.add(v1.copy(O[n].position).applyQuaternion(q)); q.multiply(P.q[I[n]]); } };
  vai(cadeia[de], v2, W); v2.add(v1.set(...alvo).applyQuaternion(W)); vai(cadeia.peito, v3, W); v3.add(v1.copy(O['braco' + L].position).applyQuaternion(W));
  const r1 = O['antebraco' + L].position, r2 = O['mao' + L].position, l1 = r1.length(), l2 = r2.length(); v2.sub(v3); const d = trava(v2.length(), Math.abs(l1 - l2) + .02, l1 + l2 - .003); v2.normalize(); const ca = trava((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  v4.set(...cotovelo).applyQuaternion(W); v4.addScaledVector(v2, -v4.dot(v2)).normalize(); v5.copy(v2).multiplyScalar(d); v4.multiplyScalar(Math.sqrt(1 - ca * ca) * l1).addScaledVector(v2, ca * l1); v5.sub(v4).normalize(); v4.normalize();
  Wi.copy(W).invert(); a1.setFromUnitVectors(v1.copy(r1).normalize(), v4.applyQuaternion(Wi)); const B = P.q[I['braco' + L]], A = P.q[I['antebraco' + L]], M = P.q[I['mao' + L]]; W.multiply(a1); Wi.copy(W).invert(); a2.setFromUnitVectors(v1.copy(r2).normalize(), v5.applyQuaternion(Wi)); B.slerp(a1, k); A.slerp(a2, k); if (mao) junta(M, ...mao, k);
}
const olha = (P, I, y, x, z = 0, k = 1) => { const g = (n, f) => P.q[I[n]].multiply(a1.setFromEuler(e1.set(x * f * k, y * f * k, z * f * k))); g('peito', .16); g('pescoco', .34); g('cabeca', .5); };
const tronco = (P, I, x, y, z) => { P.q[I.coluna].multiply(a1.setFromEuler(e1.set(x * .5, y * .5, z * .5))); P.q[I.peito].multiply(a1.setFromEuler(e1.set(x * .5, y * .5, z * .5))); };
// passa o peso para um lado: o quadril anda e os pés ficam no chão
const peso = (P, I, O, lado, sobe = 0) => { const l = O.coxaE.position.distanceTo(O.peE.position) || .8; P.p.x += lado; P.p.y += sobe; a2.setFromAxisAngle(EZ, -lado / .74); for (const L of ['E', 'D']) { W.copy(P.q[I.quadril]); noMundo(P.q[I['coxa' + L]], W, a2); P.q[I['pe' + L]].multiply(a1.setFromAxisAngle(EZ, lado / .74)); } };

// cada gesto: quanto dura e o que faz no instante t (segundos). k entra e sai macio
export const GESTOS = {
  olhaEmVolta: { dura: 6.4, f(P, I, O, t, k) { const g = S(.2, 1.1, t) - 2 * S(2.3, 3.5, t) + S(5.0, 6.1, t), c = sin(t * 1.3) * .5 + .5; peso(P, I, O, -g * .022 * k); tronco(P, I, .02 * k, g * .12 * k, 0); olha(P, I, g * .56, -.10 * c * S(1, 2, t) * (1 - S(5, 6, t)), g * .05, k); } },
  ajeitaCabelo: { dura: 4.6, f(P, I, O, t, k) { const u = S(.9, 3.3, t), sobe = S(0, .8, t) * (1 - S(3.4, 4.4, t)), z = mix(.050, .020, u); peso(P, I, O, .016 * k); olha(P, I, .20, .10, -.20 * sobe, k); alcanca(P, I, O, 'D', 'cabeca', [mix(-.150, -.175, u), mix(.13, -.19, u), z + .02], [-1, -.35, -.1], sobe, [-.1, .2, .35]); } },
  arrumaBolsa: { dura: 4.4, f(P, I, O, t, k) { const s = S(0, .7, t) * (1 - S(3.5, 4.3, t)), m = sin(t * 7) * S(.9, 1.3, t) * (1 - S(2.9, 3.3, t)); tronco(P, I, .09 * k, .16 * k, -.05 * k); olha(P, I, .34, .46, 0, k); alcanca(P, I, O, 'E', 'quadril', [.235, .045 + m * .008, .09], [.8, .1, -.9], s, [.1, 0, .1]); alcanca(P, I, O, 'D', 'quadril', [.13, .075 - m * .010, .175], [-.8, -.2, -.3], s, [0, .3, 0]); } },
  espreguica: { dura: 5.0, f(P, I, O, t, k) { const s = S(.1, 1.5, t) * (1 - S(3.3, 4.7, t)), tr = s > .9 ? sin(t * 23) * .004 : 0, x = sin(S(1.5, 3.2, t) * PI * 2) * .10 * s; for (const [L, m] of [['E', 1], ['D', -1]]) alcanca(P, I, O, L, 'peito', [m * (mix(.22, .25, s)) + x * .5 + tr, mix(.05, .70, s), mix(.20, -.03, s)], [m, -.1, .1], S(0, .8, t) * (1 - S(4.0, 4.9, t)), [.2, 0, m * .25]); tronco(P, I, -.15 * s, 0, -x); olha(P, I, 0, -.30 * s, x * .6, 1); P.p.y += .016 * s; for (const L of ['E', 'D']) P.q[I['pe' + L]].multiply(a1.setFromAxisAngle(EX, .16 * s)); } },
  borboleta: { dura: 9.5, ponto: 1, f(P, I, O, t, k) { const s = S(1.6, 2.7, t) * (1 - S(7.4, 8.4, t)), v = sin(t * 1.4) * .010, sai = S(7.0, 8.6, t), chega = 1 - S(.2, 2.6, t); tronco(P, I, .03 * k, -.06 * k, 0); olha(P, I, mix(-.10, .20, chega) - sai * .20, mix(.16, -.10, chega) - sai * .30, .07 * s, k); alcanca(P, I, O, 'D', 'peito', [-.10, .12 + v, .33], [-.9, -.8, .1], s, [-.35, 0, .2]); } },
  balancaPes: { dura: 6.0, f(P, I, O, t, k) { const s = sin(t * 2.5) * k, m = S(0, .9, t) * (1 - S(5.0, 5.9, t)); for (const [L, x] of [['E', 1], ['D', -1]]) alcanca(P, I, O, L, 'quadril', [x * .035, .09 + (x > 0) * .03, -.235], [x, .1, -.7], m, [0, 0, 0]); P.p.y += Math.max(0, s) * .020; P.p.z += s * .020; a2.setFromAxisAngle(EX, -s * .03); for (const L of ['E', 'D']) { W.copy(P.q[I.quadril]); noMundo(P.q[I['coxa' + L]], W, a2); P.q[I['pe' + L]].multiply(a1.setFromAxisAngle(EX, Math.max(0, s) * .20 - Math.min(0, s) * -.10)); } olha(P, I, sin(t * .9) * .30, -.12, sin(t * 1.25) * .07, k); } },
};
// tirar a bússola do bolso e segurá-la diante do peito, com as duas palmas para cima
export function comBussola(P, I, O, b) {
  const { bolso, segura, y = 0 } = b; alcanca(P, I, O, 'D', 'quadril', [-.205, -.015, .085], [-.8, .2, -.7], bolso * (1 - segura * .2), [0, 0, .1]); if (segura < .001) return;
  tronco(P, I, .03 * segura, 0, 0); olha(P, I, 0, .20, 0, segura); alcanca(P, I, O, 'D', 'peito', [-.075, y, .290], [-.9, -1, -.2], segura, [-1.1, -1.5, .1]); alcanca(P, I, O, 'E', 'peito', [.075, y, .290], [.9, -1, -.2], segura, [-1.1, 1.5, -.1]);
}
export function gesto(P, I, O, nome, t) { const G = GESTOS[nome]; G.f(P, I, O, t, S(0, .7, t) * (1 - S(G.dura - .8, G.dura - .05, t))); }
