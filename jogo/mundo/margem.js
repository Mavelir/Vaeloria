// A margem do lago: taboas na água rasa, folhas de nenúfar boiando, seixos na linha d'água e troncos caídos.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LAGO, AGUA, RAIO_LAGO, S, dado, ruido, altura, noCaminho } from './terreno.js';
import * as P from './plantas.js';
import { nervura } from './nervura.js';
import { pedraSolta } from './pedras.js';
const TAU = Math.PI * 2, entrada = Math.atan2(-LAGO.z, -LAGO.x), longeDaEntrada = a => Math.abs(Math.atan2(Math.sin(a - entrada), Math.cos(a - entrada)));

export function criaMargem({ mTronco, poe, mPlanta, solido, vida }) {
  const R = dado(8080), e = (a, b) => a + R() * (b - a), mAlta = nervura(vida(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .85 }), { vento: .10, topo: 1.6, folha: 1 })), mFolha = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .38 }); mFolha.userData.mole = true;
  // taboas: moitas em manchas, onde a água é rasa
  const tab = [[], []]; for (let i = 0; i < 1500 && tab[0].length + tab[1].length < 150; i++) { const a = R() * TAU, d = e(RAIO_LAGO - 5, RAIO_LAGO + 4), x = LAGO.x + Math.cos(a) * d, z = LAGO.z + Math.sin(a) * d, y = altura(x, z); if (longeDaEntrada(a) < .30 || y > AGUA + .10 || y < AGUA - .55 || ruido(x * .19 + 7, z * .19 + 3) < .53) continue; tab[i % 2].push({ x, y: y - .04, z, e: e(.8, 1.3), g: R() * TAU, i: e(-.05, .05), t: R() }); }
  tab.forEach((l, k) => poe(P.taboa(k + 1), mAlta, l, 72, true));
  // nenúfares: em jangadas, longe da passagem de pedras
  const nen = [[], []]; for (let k = 0, t = 0; k < 9 && t < 300; t++) { const a = R() * TAU, d = e(12, RAIO_LAGO - 2), cx = LAGO.x + Math.cos(a) * d, cz = LAGO.z + Math.sin(a) * d; if (longeDaEntrada(a) < .24 || altura(cx, cz) > AGUA - .45 || nen[0].concat(nen[1]).some(p => Math.hypot(p.x - cx, p.z - cz) < 5)) continue; k++; for (let j = 0, n = 4 + R() * 4 | 0; j < n; j++) { const b = j * 2.4 + R(), q = .75 * Math.sqrt(j) * 1.05, x = cx + Math.cos(b) * q, z = cz + Math.sin(b) * q; if (altura(x, z) > AGUA - .25) continue; nen[R() < .45 ? 0 : 1].push({ x, y: AGUA + .012, z, e: e(.75, 1.2), g: R() * TAU, t: R() }); } }
  nen.forEach((l, k) => poe(P.nenufar(k + 1, !k), mFolha, l, 90, false));
  // seixos lisos: mais juntos onde a onda bate
  const sei = [[], [], []]; for (let i = 0; i < 9000 && sei[0].length < 430; i++) { const a = R() * TAU, d = e(RAIO_LAGO - 3.5, RAIO_LAGO + 6), x = LAGO.x + Math.cos(a) * d, z = LAGO.z + Math.sin(a) * d, y = altura(x, z), h = y - AGUA; if (h > .42 || h < -.35 || ruido(x * .42 + 21, z * .42) < .36 + R() * .30) continue; const m = .018 + R() ** 3.4 * .19; sei[i % 3].push({ x, y: y + m * .12, z, e: m, g: R() * TAU, i: e(-.2, .2), j: e(-.2, .2), t: h < .07 ? -1.2 : R() }); }
  sei.forEach((l, k) => poe(P.seixo(k), pedraSolta(), l, 32, false, true));
  // dois troncos que caíram da margem para dentro d'água
  let n = 0; for (let t = 0; t < 200 && n < 2; t++) { const a = R() * TAU, bx = Math.cos(a), bz = Math.sin(a); if (longeDaEntrada(a) < .7) continue; let d = RAIO_LAGO + 5; while (d > 16 && altura(LAGO.x + bx * d, LAGO.z + bz * d) > AGUA) d -= .1; const x = LAGO.x + bx * (d + .4), z = LAGO.z + bz * (d + .4), g = -a + Math.PI + e(-.5, .5), yA = altura(x - Math.cos(g) * 1.9, z + Math.sin(g) * 1.9) + .13, j = Math.asin((AGUA - .02 - yA) / 4.6), y = yA - .10 + 2 * Math.sin(j); if (noCaminho(x, z) < 4) continue; n++; poe(P.tronco(n), mTronco, [{ x, y, z, e: 1, g, j, t: .9 }], 100, true); for (let q = -1.8; q <= 2.4; q += .5) solido({ x: x + Math.cos(g) * q, z: z - Math.sin(g) * q, r: .26, top: y + .26 + q * Math.sin(j), base: -9 }); }
}
