// O meio da feirinha: mastro com lanternas e bandeirinhas até cada barraca, bancos de tronco e lenha.
import * as T from 'three';
import { altura, BARRACAS, CLAREIRA, dado } from './terreno.js';
import { galho, espiral, malha } from './formas.js';
import { amassa } from './pintura.js';
export function criaClareira(X, K) {
  const { parte, peca, solido, janelas, pousos, assentos, m } = X, { mViga, mPano, mMuro, lanterna, mBarril } = K, r = dado(311), V3 = (...a) => new T.Vector3(...a), { x: cx, z: cz } = CLAREIRA, y0 = altura(cx, cz), ALTO = 5.1, M = Math.sin;
  parte('mastro', 90, k => {
    peca(galho([[0, -.4, 0], [.06, 1.6, .03], [-.05, 3.4, 0], [0, ALTO + .3, 0]], .16, .09, 10, 10), mViga, cx, y0, cz, k); solido(cx, cz, .62, 99); peca(espiral(.2, 1.5, .03, 26), m.mOuro, cx, y0 + ALTO + .52, cz, k, false); pousos.push(V3(cx, y0 + ALTO + .8, cz));
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, e = .17 + r() * .07; const p = peca(amassa(new T.IcosahedronGeometry(e, 2).toNonIndexed(), .05), mMuro, cx + Math.cos(a) * .52, altura(cx + Math.cos(a) * .52, cz) + .06, cz + M(a) * .52, k); p.rotation.set(r() * 6, r() * 6, 0); p.scale.y = .7; }
    // cordas: caem em barriga até o alto de cada barraca
    const p = [], c = [], u = [], id = [], cor = ['#a04a3c', '#c9a659', '#4a7268', '#dccfae', '#665482'].map(q => new T.Color(q)); let n = 0; const topo = V3(cx, y0 + ALTO, cz);
    BARRACAS.forEach(([x, z], b) => { const f = .80, B = V3(cx + (x - cx) * f, altura(x, z) + 2.62, cz + (z - cz) * f), L = topo.distanceTo(B), at = t => topo.clone().lerp(B, t).add(V3(0, -M(t * Math.PI) * L * .085, 0)), pts = Array.from({ length: 13 }, (_, i) => at(i / 12)), d = B.clone().sub(topo).setY(0).normalize();
      peca(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 24, .009, 4), mViga, 0, 0, 0, k, false);
      const N = Math.round(L / .34); for (let i = 1; i < N; i++) { if (i % 5 === 3) { const q = at(i / N); lanterna(q.x, q.y - .34, q.z, k, 1.1); janelas.push(V3(q.x, q.y - .34, q.z)); continue; } const a = at((i - .33) / N), e = at((i + .33) / N), q = cor[(i + b) % 5], w = M(i * 2.3 + b) * .05; for (const v of [a, e, V3((a.x + e.x) / 2 - d.z * w, (a.y + e.y) / 2 - .25, (a.z + e.z) / 2 + d.x * w)]) { p.push(v.x, v.y, v.z); u.push(0, 0); c.push(q.r, q.g, q.b); } id.push(n, n + 1, n + 2); n += 3; } });
    peca(malha(p, u, id, c), mPano, 0, 0, 0, k, false);
  }, 16);
  // troncos para sentar, perto do meio mas fora da passagem
  parte('troncos', 70, k => { for (const a of [1.018, -2.123, 1.75, -1.42]) { const x = cx + Math.cos(a) * 3.1, z = cz + M(a) * 3.1, y = altura(x, z), g = new T.Group(); g.position.set(x, y - .08, z); g.rotation.y = -a + 1.571; k.add(g); peca(galho([[-.85, .27, 0], [0, .3, .03], [.85, .26, 0]], .24, .21, 12, 8), mBarril, 0, 0, 0, g); for (const s of [-.86, .86]) { const t = peca(new T.CircleGeometry(.225, 16), mViga, s, .265, 0, g, false); t.rotation.y = s > 0 ? 1.571 : -1.571; } for (const s of [-.5, 0, .5]) solido(x - M(a) * s, z + Math.cos(a) * s, .28, y + .5); assentos.push({ x, z, y, h: .42, eixo: [M(a), -Math.cos(a)], meio: .5 }); } });
}
