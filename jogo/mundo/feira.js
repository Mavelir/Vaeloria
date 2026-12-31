// As barracas da feirinha (na clareira da floresta) e as lojas e casinhas em volta da fonte.
import * as T from 'three';
import { altura, BARRACAS, LOJAS, CASINHAS, CLAREIRA } from './terreno.js';
import { funde } from './pintura.js';
import { malha, pano } from './formas.js';
import { formasNovas } from './casinhas.js';
import { criaKit } from './kit.js';
import { lojasNovas } from './lojas.js';
import { barracasNovas } from './barracas.js';
const V3 = (...a) => new T.Vector3(...a);

export function criaFeira(X, K) {
  const { cena, parte, peca, solido, janelas, casaNoControle } = X, { lanterna, mMuro, mBarril } = K, m = { ...X.m, mPedra: mMuro, mTab: mBarril };
  // listras: superfície (a, b) pintada em faixas, com barrado de ondas na frente
  const toldo = (f, cores, faixas, onda = 1, nb = 8) => { const p = [], c = [], u = [], id = [], C = cores.map(q => new T.Color(q)); for (let i = 0; i < faixas; i++) for (let q = 0; q < 4; q++) { const k = C[i % C.length], a0 = (i + q / 4) / faixas, a1 = (i + (q + 1) / 4) / faixas, k0 = p.length / 3; for (let b = 0; b <= nb; b++) for (const a of [a0, a1]) { p.push(...f(a, b / nb)); u.push(0, 0); c.push(k.r, k.g, k.b); } for (const [a, s] of [[a0, q / 4], [a1, (q + 1) / 4]]) { const v = f(a, 1), w = f(a, .97); p.push(v[0] + (v[0] - w[0]) * .2, v[1] - (onda ? .1 + .2 * Math.sin(Math.PI * s) ** .7 : .02), v[2] + (v[2] - w[2]) * .2); u.push(0, 0); c.push(k.r * .88, k.g * .88, k.b * .88); } for (let b = 0; b <= nb; b++) { const z = k0 + b * 2; id.push(z, z + 2, z + 1, z + 1, z + 2, z + 3); } } return malha(p, u, id, c); };
  // pinta uma peça para usar o material de pano (cor por ponto)
  const corado = (g, cor, s = 0) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color(); for (let i = 0; i < p.count; i++) { typeof cor === 'function' ? cor(k, p.getX(i), p.getY(i), p.getZ(i)) : k.set(cor).multiplyScalar(.9 + .1 * Math.sin(p.getX(i) * 30 + s) + .06 * Math.sin(p.getY(i) * 5 + s)); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
  const barril = (g, x, z) => { peca(new T.LatheGeometry([[.01, 0], [.27, 0], [.36, .4], [.27, .8], [.01, .8]].map(a => new T.Vector2(...a)), 14), m.mTab, x, 0, z, g); for (const b of [.18, .62]) peca(new T.TorusGeometry(.325, .02, 5, 16).rotateX(1.571), m.mOuro, x, b, z, g, false); };
  const monta = (x, z, g, cx = 0, cz = 0) => { const y = altura(x, z); g.position.set(x, y, z); g.rotation.y = Math.atan2(cx - x, cz - z); g.updateMatrixWorld(true); const W = (a, b, c) => g.localToWorld(V3(a, b, c)); return { y, W, sol: (a, c, R, h, d) => { const w = W(a, 0, c); return solido(w.x, w.z, R, y + h, d === undefined ? -9 : y + d); }, luz: (a, b, c) => { lanterna(a, b, c, g, 1.15); janelas.push(W(a, b, c + .06)); } }; };

  // ---------- casinhas de gente, as cinco lojas da fonte e as oito barracas da clareira ----------
  const CS = formasNovas(X, K, { m, corado, barril }), kit = criaKit(X, K, { toldo }), LJ = lojasNovas(X, K, kit);
  const ergue = (x, z, t, alvo, f, alcance) => { const g = new T.Group(), b = [new T.Group(), new T.Group()]; g.add(...b); const M = monta(x, z, g, ...alvo); if (alcance === 100) { const sol = M.sol; M.sol = (...q) => { sol(...q).so = 1; }; } /* nas barracas, quem segura a Mavelir é só a malha fina; os cilindros ficam para a câmera e os bichos */ f(M, b, g); b.forEach(k => { k.userData.chao = 0; funde(k); }); cena.add(g); casaNoControle(g, b, alcance); };
  for (const [x, z, t] of CASINHAS) ergue(x, z, t, [0, 0], (M, b) => CS[t]({ a: b[0], b, W: M.W, sol: M.sol }));
  // nas lojas, a miudeza fica num grupo à parte, que só é desenhado de perto
  const comMiudos = (f, longe = 30) => (M, b, g) => { const p = new T.Group(); p.position.copy(g.position); p.rotation.copy(g.rotation); f({ a: b[0], l: b[1], p, W: M.W, sol: M.sol }); p.updateMatrixWorld(true); p.traverse(o => { /* coisa pequena já tem a sombra de contato; não precisa entrar na sombra do sol */ if (o.isMesh && o.castShadow) { const q = o.geometry; q.boundingSphere || q.computeBoundingSphere(); if (q.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < .2) o.castShadow = false; } }); parte('miudos', longe, k => { k.userData.chao = M.y; k.add(p); }, 16, 9); };
  for (const [x, z, t, , ax = 0, az = 0] of LOJAS) ergue(x, z, t, [ax, az], comMiudos(LJ[t]));
  const BA = barracasNovas(X, kit, { toldo });
  for (const [x, z, t] of BARRACAS) ergue(x, z, t, [CLAREIRA.x, CLAREIRA.z], comMiudos(BA[t], 25), 100);
  // cada barraca oferece uma luz quente ao rodízio de luzes do mundo (brinquedos e poções marcam as suas)
  for (const [x, z, t] of BARRACAS) if (!['brinquedos', 'pocoes'].includes(t)) { const g = Math.atan2(CLAREIRA.x - x, CLAREIRA.z - z), q = V3(x + Math.sin(g) * 1.15, altura(x, z) + 1.8, z + Math.cos(g) * 1.15); X.luzes?.push(Object.assign(q, { cor: '#ffb56a', f: 1.6 })); }
}
