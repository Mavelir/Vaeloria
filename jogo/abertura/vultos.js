// Quem aparece na floresta: o coelho à beira da trilha e o espírito da floresta entre as árvores, que nunca se mostra inteiro.
import * as T from 'three';
import { adiante } from './roteiro.js';
import { chaoY } from './floresta.js';
import { S } from '../mundo/terreno.js';
import { criaEspirito } from './espirito.js';
import { Coelho, sombrinha } from '../mundo/bichos.js';
const V = (...a) => new T.Vector3(...a);

export function criaVultos(floresta, espirito, render, bichos) {
  const { cena } = floresta;
  // ---- o coelho: pasta à beira da trilha, percebe quem chega, fica em pé olhando e foge aos pulos ----
  const C = new Coelho(bichos, .60), bicho = C.raiz, P0 = adiante(24.8, 2.35, -.30), P1 = adiante(25.5, 5.0, 3.7), sb = sombrinha(.30), rumoF = Math.atan2(P1.x - P0.x, P1.z - P0.z), distF = Math.hypot(P1.x - P0.x, P1.z - P0.z), SALTOS = 6, FOGE = 24.95, DURA = .27; let antes = 0; C.malha.castShadow = false; { const m = C.malha.material; m.emissive.set('#8a7a66'); m.emissiveMap = m.map; m.emissiveIntensity = .55; /* um resto de sol encontra o pelo dele */ } bicho.rotation.order = 'YXZ'; cena.add(bicho, sb);
  // ---- o espírito da floresta: aparece pela metade, sempre com o tronco cobrindo parte do rosto ----
  const porta = floresta.porta[0], vulto = new T.Group(), E = criaEspirito(espirito, 2.75, render); vulto.position.set(porta.x, chaoY(porta.x, porta.z), porta.z); vulto.rotation.y = porta.g; cena.add(vulto); vulto.add(E.raiz); const luz = new T.PointLight('#c4ece0', 0, 4.5, 1.5); vulto.updateMatrixWorld(true); luz.position.copy(vulto.localToWorld(V(1.5, 2.2, .75))); cena.add(luz); /* fora do grupo: a conta de luzes nunca muda, e nada precisa ser refeito quando ele surge */
  return { bicho, vulto, larga: E.larga, move(t, e) {
    // coelho
    const dt = Math.min(.05, Math.abs(t - antes)); antes = t; bicho.visible = sb.visible = t > 15 && t < FOGE + SALTOS * DURA; if (bicho.visible) { const f = Math.max(0, t - FOGE) / DURA, no = f <= 0, p = f % 1, anda = no ? 0 : (Math.floor(f) + S(0, 1, p) * .3 + p * .7) / SALTOS * distF, x = P0.x + Math.sin(rumoF) * anda, z = P0.z + Math.cos(rumoF) * anda, y = chaoY(x, z), nota = t > 22.7, para = Math.atan2(e.olho.x - x, e.olho.z - z), g0 = para + .75, ang = a => Math.atan2(Math.sin(a), Math.cos(a)), g = g0 + ang(rumoF - g0) * S(FOGE - .22, FOGE + .10, t);
      bicho.position.set(x, y + (no ? 0 : Math.sin(p * Math.PI) * .26), z); bicho.rotation.y = g; sb.position.set(x, y + .025, z); sb.material.opacity = .55 - (no ? 0 : Math.sin(p * Math.PI) * .25);
      C.move(dt, no ? -1 : p, { come: !nota ? 1 : 0, alerta: nota && t < FOGE - .15 ? 1 : 0, corre: t > FOGE - .15 ? 1 : 0, vira: nota && t < FOGE - .1 ? Math.max(-.9, Math.min(.9, ang(para - g))) : 0, sobe: nota ? .16 : 0, tomba: S(23.5, 23.8, t) * (1 - S(24.5, 24.7, t)) * .34 }); }
    // espírito: desliza de trás da árvore, inclina a cabeça para falar, pisca devagar
    const v = e.vulto; vulto.visible = v > .001; luz.intensity = v * 2.1; if (vulto.visible) { E.raiz.position.set(-.3 + v * .9, -.16 + Math.sin(t * .8) * .008, -.98); /* reto, de frente para quem olha */ const w = vulto.localToWorld(E.raiz.position.clone()); E.raiz.rotation.set(0, Math.atan2(e.olho.x - w.x, e.olho.z - w.z) - vulto.rotation.y - (1 - v) * .45, 0); const p = Math.min(1, Math.abs(t - 47.7) / .16); const fala = t > 45.4 && t < 48.2 ? Math.max(0, Math.sin((t - 45.4) * 11) * .5 + Math.sin((t - 45.4) * 6.3) * .5) * S(45.4, 45.7, t) * (1 - S(47.7, 48.2, t)) : 0; E.move(t, { v, largo: .9 / 2.75, gesto: e.gesto, fala, cabeca: [.1 + Math.sin(t * .7) * .015, (1 - v) * .35, -e.cabeca * .045], acende: v * .9, olhos: p * v * v }); }
  } };
}
