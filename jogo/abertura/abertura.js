// Quem dirige a floresta: lê o roteiro e move câmera, maosP, luz, som e legendas no tempo certo.
import * as T from 'three';
import { valor, andou, trilha, rumo, FALAS, SONS, CORTE, FIM } from './roteiro.js';
import { criaFloresta, chaoY } from './floresta.js';
import { criaVultos } from './vultos.js';
import { carregaMaos, criaMaos } from './maos.js';
import { carregaEspirito } from './espirito.js';
import { carregaBichos } from '../mundo/bichos.js';
import { criaLente } from './lente.js';
import { criaVozes, carregaFalas } from './vozes.js';
import { CAMADA } from '../efeitos.js';
import { calmo as balanco } from '../ajustes.js';
const $ = i => document.getElementById(i), ALTURA = 1.58, PASSADA = .64; let calmo = 1;
let maosP; export const adianta = () => maosP ||= (carregaFalas(), Promise.all([carregaMaos(), carregaEspirito(), carregaBichos()])); // baixa as maosP enquanto a pessoa ainda está na tela inicial

export async function criaAbertura(render, efeitos) {
  calmo = balanco();
  const vozes = criaVozes(), [arte, espirito, bichos] = await adianta(), floresta = await criaFloresta(render, efeitos), vultos = criaVultos(floresta, espirito, render, bichos), maos = criaMaos(arte), lente = criaLente(render), cam = new T.PerspectiveCamera(56, 1, .06, 130), u = lente.u; cam.layers.enable(CAMADA.caixas); cam.layers.enable(CAMADA.miudos); let quadro = 0; const pinta = para => { efeitos.desenha(floresta.cena, cam, { aguas: floresta.aguas, sol: floresta.sol, raio: floresta.raio, foco: valor('nitido', t), cine: valor('cine', t), perto: 0, sat: .86, neblina: floresta.cena.fog.density, frio: valor('sombra', t) * .22, longe: [16, 60], dt: quadro, t, para }); }; let t = 0, pisou = 0, legenda = null, rel = 0, parou = false;
  // prepara as cores e sombras na placa de vídeo antes da primeira imagem, para não engasgar
  const some = [], corta = [], ensaio = c => c.traverse(o => { if (!o.visible) { some.push(o); o.visible = true; } if (o.frustumCulled) { corta.push(o); o.frustumCulled = false; } }); ensaio(floresta.cena); ensaio(maos.cena);
  render.setRenderTarget(efeitos.rt); cam.layers.enable(CAMADA.agua); await render.compileAsync(floresta.cena, cam); cam.layers.disable(CAMADA.agua); render.setRenderTarget(lente.rtM); await render.compileAsync(maos.cena, maos.cam); render.render(maos.cena, maos.cam); lente.u.uEscuro.value = 0; lente.desenha(pinta, maos.cena, maos.cam); lente.u.uEscuro.value = 1; efeitos.corta(); render.setRenderTarget(null); some.forEach(o => o.visible = false); corta.forEach(o => o.frustumCulled = true); // um ensaio com tudo à vista, no escuro
  const legendas = () => { const f = FALAS.find(f => t >= f.t && t < f.ate); if (f === legenda) return; legenda = f; const l = $('legenda'); l.className = f ? 'on ' + f.voz : ''; if (f) l.textContent = f.txt; };
  const A = { get t() { return t; }, floresta, vultos, maos, cam, lente, vozes,
    // põe tudo no lugar de um instante do filme; serve para rodar e para conferir qualquer momento
    monta(dt) {
      const s = andou(t), v = valor('passo', t), fase = s / PASSADA * Math.PI, p = trilha(s), g = rumo(s), resp = Math.sin(t * 1.5), am = Math.min(1, v / .9) * calmo, retrato = innerWidth < innerHeight;
      const olho = cam.position.set(p.x, chaoY(p.x, p.z) + ALTURA + Math.abs(Math.sin(fase)) * .032 * am + resp * .006, p.z), l = Math.cos(fase) * .02 * am; olho.x += Math.cos(g) * l; olho.z -= Math.sin(g) * l; const susto = t > 50.7 && t < 59.6 ? Math.sin(t * 23) * .0016 * valor('onda', t) * calmo * 6 : 0;
      cam.rotation.set(valor('alto', t) + Math.sin(fase * 2) * .0045 * am + resp * .003 + susto, g + valor('lado', t) + Math.sin(t * .37) * .012 + Math.cos(fase) * .004 * am, Math.cos(fase) * .0065 * am + susto * .7, 'YXZ'); cam.fov = valor('lente', t) + (retrato ? 14 : 0); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const e = { olho }; for (const k of ['sombra', 'vento', 'torce', 'frio', 'ruina', 'vulto', 'cabeca', 'gesto']) e[k] = valor(k, t); floresta.px(render.domElement.height / 760); floresta.move(dt, t, e, olho); vultos.move(t, e);
      maos.cam.aspect = cam.aspect; maos.cam.fov = retrato ? 66 : 50; maos.cam.updateProjectionMatrix(); maos.move(t, fase, Math.min(1, v / .9), resp); /* os braços balançam sempre por inteiro; só a câmera respeita 'reduzir animações' */ const f = e.sombra; maos.sol.intensity = 2.1 - f * 1.75; maos.beira.intensity = 2 - f * 1.1; maos.beira.color.setRGB(1 - f * .72, .7 + f * .12, .28 + f * .47); maos.luz.intensity = 1.7 - f * .95; maos.luz.color.copy(floresta.amb.color); maos.sol.color.copy(floresta.sol.color);
      u.uFoco.value = valor('foco', t); u.uMao.value = valor('mao', t); u.uOnda.value = valor('onda', t) * calmo; u.uT.value = t; u.uEscuro.value = t < 4.4 || t >= CORTE ? 1 : Math.max(0, 1 - (t - 4.4) / 2.6) ** 1.5;
      const c = $('palpebras'), q = t < 4.8 ? 'fechadas' : t < 5.7 ? 'meio' : t < 6 ? 'fechadas' : ''; if (c.className !== q) c.className = q;
    },
    // devolve true quando a floresta acaba
    passo(dt) {
      quadro = dt; const a = t; t += dt; const s = andou(t); if ((s / PASSADA | 0) !== pisou) { pisou = s / PASSADA | 0; vozes?.toca('passo'); } for (const [q, nome] of SONS) if (a < q && t >= q) vozes?.toca(nome); for (const f of FALAS) if (a < f.t && t >= f.t) vozes?.diz(f.txt, f.voz); if (a < CORTE && t >= CORTE) vozes?.corta(); if ((rel -= dt) < 0) { rel = .08; if (t < CORTE) vozes?.ambiente(t); }
      legendas(); A.monta(dt); A.desenha(); return t >= FIM;
    },
    desenha() { lente.desenha(pinta, maos.cena, maos.cam); },
    vai(q) { quadro = 0; efeitos.corta(); t = q; pisou = andou(t) / PASSADA | 0; legendas(); A.monta(.016); A.desenha(); },
    larga(comSom) { if (parou) return; parou = true; legenda = null; $('legenda').className = ''; $('palpebras').className = ''; efeitos.corta(); floresta.larga(); vultos.larga(); lente.larga(); maos.cena.traverse(o => { if (o.isMesh && !o.isSkinnedMesh) { o.geometry.dispose(); o.material.dispose(); } }); if (comSom) vozes?.larga(); } };
  return A;
}
