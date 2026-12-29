// Quem aparece na floresta: o bichinho que espia e o espírito da floresta entre as árvores. Nenhum dos dois se mostra inteiro.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilho } from '../mundo/pintura.js';
import { adiante } from './roteiro.js';
import { chaoY } from './floresta.js';
import { S } from '../mundo/terreno.js';
import { criaEspirito } from './espirito.js';
const V = (...a) => new T.Vector3(...a), tubo = (p, r, s = 10, l = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map(q => V(...q))), s, r, l), poe = (g, m, pai) => { const k = new T.Mesh(g, m); pai.add(k); return k; };
const afina = (g, seg, l, f) => { const p = g.attributes.position, c = V(); for (let i = 0; i <= seg; i++) { c.set(0, 0, 0); for (let k = 0; k < l; k++) c.add(V().fromBufferAttribute(p, i * (l + 1) + k)); c.divideScalar(l); for (let k = 0; k <= l; k++) { const n = i * (l + 1) + k, q = V().fromBufferAttribute(p, n).sub(c).multiplyScalar(f(i / seg)).add(c); p.setXYZ(n, q.x, q.y, q.z); } } g.computeVertexNormals(); return g; };
const luzinha = (e, cor, pai, x, y, z) => { const s = new T.Sprite(new T.SpriteMaterial({ map: brilho, color: cor, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); s.scale.setScalar(e); s.position.set(x, y, z); pai.add(s); return s; };

export function criaVultos(floresta, espirito, render) {
  const { cena, toca } = floresta;
  // ---- o que espia: orelhas compridas, rabo de pluma, dois olhos que brilham ----
  const bicho = new T.Group(), mB = new T.MeshStandardMaterial({ color: '#6b5a3e', roughness: 1 }); poe(mergeGeometries([new T.SphereGeometry(.17, 14, 10).scale(.95, 1.25, 1).translate(0, .2, 0), afina(tubo([[0, .1, -.12], [0, .16, -.34], [.04, .4, -.44], [.02, .62, -.36]], .1, 12, 8), 12, 8, t => .35 + Math.sin(t * 2.7) * .9)]), mB, bicho); const cab = new T.Group(); cab.position.set(0, .46, .06); bicho.add(cab);
  poe(mergeGeometries([new T.SphereGeometry(.13, 14, 10).scale(1, .92, 1.05), new T.SphereGeometry(.05, 8, 6).translate(0, -.035, .12), ...[-1, 1].map(s => afina(tubo([[s * .06, .08, 0], [s * .1, .24, -.01], [s * .17, .36, -.06]], .045, 8, 6), 8, 6, t => .6 + Math.sin(t * 3) * .7))]), mB, cab); const oB = [-1, 1].map(s => { poe(new T.SphereGeometry(.024, 8, 6).translate(s * .058, .015, .108), new T.MeshBasicMaterial({ color: '#141008' }), cab); return luzinha(.085, '#d8ffd9', cab, s * .058, .02, .135); });
  const T0 = V(toca.x + .95, 0, toca.z + .35), T1 = V(toca.x - .4, 0, toca.z - .7); T0.y = chaoY(T0.x, T0.z); T1.y = chaoY(T1.x, T1.z); cena.add(bicho);
  // ---- o espírito da floresta: aparece pela metade, sempre com o tronco cobrindo parte do rosto ----
  const porta = floresta.porta[0], vulto = new T.Group(), E = criaEspirito(espirito, 2.75, render); vulto.position.set(porta.x, chaoY(porta.x, porta.z), porta.z); vulto.rotation.y = porta.g; cena.add(vulto); vulto.add(E.raiz); const luz = new T.PointLight('#c4ece0', 0, 4.5, 1.5); vulto.updateMatrixWorld(true); luz.position.copy(vulto.localToWorld(V(1.5, 2.2, .75))); cena.add(luz); /* fora do grupo: a conta de luzes nunca muda, e nada precisa ser refeito quando ele surge */
  return { bicho, vulto, larga: E.larga, move(t, e) {
    // bichinho
    const k = Math.min(1, e.espia), f = Math.max(0, e.espia - 1); bicho.visible = e.espia > .001 && f < .999; if (bicho.visible) { bicho.position.lerpVectors(T0, T1, f); bicho.position.y += Math.abs(Math.sin(f * 6.28)) * .34 - (1 - k) * .55; const g = Math.atan2(e.olho.x - bicho.position.x, e.olho.z - bicho.position.z); bicho.rotation.y = f > .02 ? Math.atan2(T1.x - T0.x, T1.z - T0.z) : g + .25; cab.rotation.set(0, -.25, Math.sin(Math.min(1, Math.max(0, (t - 23.2) * 2)) * 1.571) * .32); const p = t % 2.7 < .12 ? 0 : 1; oB.forEach(o => o.material.opacity = p * k * .9); }
    // espírito: desliza de trás da árvore, inclina a cabeça para falar, pisca devagar
    const v = e.vulto; vulto.visible = v > .001; luz.intensity = v * 2.1; if (vulto.visible) { E.raiz.position.set(-.3 + v * .9, -.16 + Math.sin(t * .8) * .008, -.98); /* reto, de frente para quem olha */ const w = vulto.localToWorld(E.raiz.position.clone()); E.raiz.rotation.set(0, Math.atan2(e.olho.x - w.x, e.olho.z - w.z) - vulto.rotation.y - (1 - v) * .45, 0); const p = Math.min(1, Math.abs(t - 47.7) / .16); const fala = t > 45.4 && t < 48.2 ? Math.max(0, Math.sin((t - 45.4) * 11) * .5 + Math.sin((t - 45.4) * 6.3) * .5) * S(45.4, 45.7, t) * (1 - S(47.7, 48.2, t)) : 0; E.move(t, { v, largo: .9 / 2.75, gesto: e.gesto, fala, cabeca: [.1 + Math.sin(t * .7) * .015, (1 - v) * .35, -e.cabeca * .045], acende: v * .9, olhos: p * v * v }); }
  } };
}
