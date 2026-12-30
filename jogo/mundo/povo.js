// Os personagens que têm forma própria: sapo do laguinho, jovem elfo, texugo padeiro, cervo (ainda sem nome) e o Guardião de Musgo com a criança.
import * as T from 'three';
import { Morador, material, abre } from './gente.js';
const { sin, cos, abs, min, max, PI, exp } = Math, AQUI = import.meta.url, passa = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const carrega = (n, cor) => new Promise((ok, x) => new T.TextureLoader().load(new URL('../arte/' + n, AQUI).href, t => { t.flipY = false; t.anisotropy = 4; if (cor) t.colorSpace = T.SRGBColorSpace; ok(t); }, undefined, x));

// material da pintura: pálpebras que descem por cima do olho pintado, papo que infla e um brilho de borda para pelo e pano
function pintura(d, mapa, relevo, u, osso) {
  const m = new T.MeshStandardMaterial({ map: mapa, normalMap: relevo, normalScale: new T.Vector2(d.nome === 'elfo' ? .55 : 1, d.nome === 'elfo' ? .55 : 1), roughness: .84, side: T.DoubleSide }); m.userData.u = u; m.customProgramCacheKey = () => 'pintura' + (d.papo ? 1 : 0);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPb; uniform vec4 uPapo; uniform float uSopro;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPb = position;' + (d.papo ? ' transformed += objectNormal * uSopro * exp(-dot(position - uPapo.xyz, position - uPapo.xyz) / (uPapo.w * uPapo.w * .35)) * step(.0, position.z);' : ''));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPb; uniform vec4 uO1, uO2; uniform vec3 uPalp; uniform float uPisca, uZO;')
      .replace('#include <map_fragment>', `#include <map_fragment>
 if (uPisca > .01 && vPb.z > uZO) { vec4 o = vPb.x < (uO1.x + uO2.x) * .5 ? uO1 : uO2; vec2 e = (vPb.xy - o.xy) / o.zw; float r = length(e), s = e.y - mix(1.15, -.95, uPisca); float k = smoothstep(1., .86, r) * smoothstep(-.05, .03, s); diffuseColor.rgb = mix(diffuseColor.rgb, uPalp * (.78 + .30 * e.y + .1 * sin(e.y * 16.)) * (1. - .7 * smoothstep(.10, .0, s)), k); }`)
      .replace('#include <opaque_fragment>', '{ float g = pow(1. - saturate(abs(dot(normal, normalize(vViewPosition)))), 3.); outgoingLight += diffuseColor.rgb * g * .30; }\n#include <opaque_fragment>'); };
  return m;
}
const uni = d => ({ uO1: { value: new T.Vector4(...d.olhos[0]) }, uO2: { value: new T.Vector4(...d.olhos[1]) }, uPalp: { value: new T.Color(d.palpebra) }, uPisca: { value: 0 }, uZO: { value: d.zOlho }, uPapo: { value: new T.Vector4(...(d.papo || [0, 0, 0, 1])) }, uSopro: { value: 0 }, uOlho: { value: new T.Vector4(...(d.rosto?.olho || [0, 0, 0, .03])) }, uOlha: { value: new T.Vector2() } });

export async function criaPovo(gente) {
  const [P, ...tex] = await Promise.all([abre('../arte/povo.bin'), ...['sapo', 'elfo', 'texugo'].flatMap(n => ['1', '2'].flatMap(k => [carrega(`povo-${n}-cor${k}.webp`, 1), carrega(`povo-${n}-relevo${k}.webp`)]))]);
  ['sapo', 'elfo', 'cabecaTexugo'].forEach((n, i) => { const d = P[n], [c1, r1, c2, r2] = tex.slice(i * 4, i * 4 + 4); d.mats = () => { const u = uni(d), l = [pintura(d, c1, r1, u), pintura(d, c2, r2, u)]; return l; }; });
  return { ...gente, ...P };
}
// respiração que não para: peito e ombros sobem devagar
const respira = (m, B, r, k) => { const v = sin(m.t * r); B.peito.rotation.x += v * k; B.cabeca.rotation.x -= v * k * .7; B.bracoE.rotation.z += v * k * .6; B.bracoD.rotation.z -= v * k * .6; return v; };
const vai = (B, n, x, y, z, k = 1) => { const q = B[n].rotation; q.set(q.x + (x - q.x) * k, q.y + (y - q.y) * k, q.z + (z - q.z) * k); };

export const FEITIO = {
  // o papo incha, a cabeça balança ouvindo a água; a mão livre conversa e o cajado fica firme
  sapo(m) { m.o.quieto = 1; m.fala = 0; m.depois = (dt, jog, d, B, s) => { const u = m.mats[0].userData.u; u.uSopro.value = .026 * max(0, sin(m.t * 2.1)) ** 2 * (.5 + .5 * sin(m.t * .37)); respira(m, B, 1.4, .012); m.fala = s(m.fala, d < 3.4 ? 1 : 0, 2.2); vai(B, 'bracoE', 0, 0, 0); vai(B, 'antebracoE', 0, 0, 0); vai(B, 'maoE', 0, 0, 0); vai(B, 'bracoD', -.10 * m.fala, .0, .04 * sin(m.t * 1.1)); vai(B, 'antebracoD', -.32 * m.fala * (.6 + .4 * sin(m.t * 2.3)), .22 * sin(m.t * 1.7) * m.fala, 0); vai(B, 'maoD', .22 * sin(m.t * 2.3 + 1) * m.fala, 0, 0); B.cabeca.rotation.z += .05 * sin(m.t * .8); B.coluna.rotation.z += .018 * sin(m.t * .55); }; },
  elfo(m) { m.o.quieto = 1; m.depois = (dt, jog, d, B) => { respira(m, B, 1.7, .010); }; },
  // o padeiro sova o ar com as patas, sacode a farinha e fareja quem chega
  texugo(m, M) {
    const c = M.cabecaTexugo, l = c.mats(), g = new T.Mesh(c.geo[0], l[0]), o = m.d.ossos, base = ['quadril', 'coluna', 'peito', 'pescoco', 'cabeca']; g.position.set(0, -o.cabeca[2], -o.cabeca[3]); g.castShadow = g.receiveShadow = true; m.e.ossos.cabeca.add(g); const u = l[0].userData.u, troca = m.troca; m.troca = p => { troca.call(m, p); g.geometry = c.geo[p ? 0 : 1]; g.material = l[p ? 0 : 1]; };
    m.faro = 0; m.depois = (dt, jog, d, B, s) => { u.uPisca.value = m.u.uPisca.value; respira(m, B, 1.6, .016); m.faro = s(m.faro, d < 4 ? 1 : .25, 2); B.cabeca.rotation.x += sin(m.t * 9) * .022 * m.faro * max(0, sin(m.t * .9)); B.cabeca.rotation.z += sin(m.t * .7) * .05; B.quadril.rotation.z += sin(m.t * .8) * .02; }; },
  // o cervo leva a cesta no braço esquerdo; ela pende sempre para baixo e balança com o passo
  cervo(m, M) {
    m.o.quieto = 1; const g = new T.Mesh(M.cesta.geo[0], material(M.cesta.rosto)), v = new T.Vector3(), a = { x: 0, vx: 0, z: 0, vz: 0 }, e = m.e.escala; g.scale.setScalar(e); g.castShadow = true; m.raiz.add(g); const troca = m.troca; m.troca = p => { troca.call(m, p); g.geometry = M.cesta.geo[p ? 0 : 1]; }; let giro = m.giro; m.oferta = 0;
    m.depois = (dt, jog, d, B, s) => { respira(m, B, 1.3, .010); m.oferta = s(m.oferta, d < 3 ? 1 : 0, 2); const f = m.oferta; vai(B, 'bracoE', -.30 - f * .22, 0, -.36); vai(B, 'antebracoE', -1.18 + f * .22 + sin(m.t * 1.3) * .02, 0, -.10); vai(B, 'maoE', .1, 0, 0); vai(B, 'bracoD', -.12 * f, 0, .42, .8); vai(B, 'antebracoD', -.75 * f - .12, 0, .1); B.cabelo.rotation.x += sin(m.t * 1.6) * .05; B.cabelo.rotation.z += sin(m.t * 1.1) * .04;
      B.maoE.updateWorldMatrix(true, false); m.raiz.updateWorldMatrix(false, false); v.setFromMatrixPosition(B.maoE.matrixWorld); m.raiz.worldToLocal(v); g.position.copy(v); g.position.y += .012; const h = min(dt, .033), gi = (m.giro - giro) / max(dt, .001); giro = m.giro; a.vx += ((-m.vel * .18 + sin(m.e.fase * 2) * .10 * min(1, m.vel) - a.x) * 40 - a.vx * 3.2) * h; a.x += a.vx * h; a.vz += ((gi * .05 + sin(m.t * 1.2) * .015 - a.z) * 40 - a.vz * 3.2) * h; a.z += a.vz * h; g.rotation.set(max(-.4, min(.4, a.x)), m.vira * .1, max(-.4, min(.4, a.z))); }; },
  // parece um rochedo até alguém chegar: a respiração cresce, a cabeça levanta e os olhos se abrem devagar
  guardiao(m, M, cena) {
    m.o.quieto = m.o.fixo = 1; m.o.senta = 0; m.acorda = 0; const c = new Morador(M.crianca, { x: 0, z: 0, y: 0, alto: .86, cabeca: 1.34, senta: .45, quieto: 1, fixo: 1 }), e = m.e.escala; m.crianca = c; m.e.ossos.peito.add(c.raiz); for (const n of ['coxaE', 'coxaD']) c.e.ossos[n].scale.setScalar(.84); c.e.ossos.cabeca.position.y *= .45; for (const n of ['bracoE', 'bracoD']) c.e.ossos[n].scale.setScalar(.90); const troca = m.troca; m.troca = p => { troca.call(m, p); c.troca(p); };
    m.depois = (dt, jog, d, B, s) => { const quer = d < 8.5 ? 1 : 0; m.acorda += (quer - m.acorda) * (1 - exp(-dt * (quer ? .75 : .30))); const w = m.acorda, a = passa(.12, .75, w), r = sin(m.t * .75);
      m.u.uPisca.value = max(m.u.uPisca.value, 1 - a * .92); m.u.uBrilho.value = a * .9; B.peito.rotation.x += .20 * (1 - w) + r * .018; B.coluna.rotation.x += .16 * (1 - w); B.pescoco.rotation.x += .16 * (1 - w); B.cabeca.rotation.x += .30 * (1 - w) - r * .014 - .10 * w; B.cabeca.rotation.y *= w; B.pescoco.rotation.y *= w; B.cabeca.rotation.z += .05 * sin(m.t * .4) * w;
      const f = 1 - .25 * w; vai(B, 'bracoE', -.42 * f, 0, -.18); vai(B, 'bracoD', -.42 * f, 0, .18); vai(B, 'antebracoE', -.55 * f - r * .012, 0, -.32); vai(B, 'antebracoD', -.55 * f - r * .012, 0, .32); vai(B, 'coxaE', -1.42, 0, .30); vai(B, 'coxaD', -1.42, 0, -.30); vai(B, 'canelaE', .22, 0, 0); vai(B, 'canelaD', .22, 0, 0);
      // a criança: sentada no ombro, encostada na cabeça dele, cochilando
      const C = c.e.ossos; c.t += dt; c.e.anima(dt, { vel: 0, noAr: false, vy: 0, giro: 0, senta: .45 }); c.raiz.scale.setScalar(1 / e); c.raiz.position.set(.245, .405 - .50 / e, -.060); c.raiz.rotation.set(0, .10, 0); const R = sin(c.t * 1.5); C.cabeca.rotation.set(.16 + R * .015, .10, .34); C.pescoco.rotation.set(.08, 0, .16); C.coluna.rotation.set(-.02, 0, .10); C.peito.rotation.x = R * .02; vai(C, 'bracoE', -.30, 0, -.42); vai(C, 'antebracoE', -.75, 0, -.5); vai(C, 'bracoD', -.10, 0, .1); vai(C, 'antebracoD', -.35, 0, .3); vai(C, 'coxaE', -1.42, 0, .06); vai(C, 'coxaD', -1.42, 0, -.06); vai(C, 'canelaE', 1.30 + sin(c.t * .9) * .05, 0, 0); vai(C, 'canelaD', 1.36 - sin(c.t * .9) * .05, 0, 0); c.u.uPisca.value = d < 3.2 && sin(c.t * .5) > .55 ? .35 : 1; }; },
};
export function nasce(nome, M, o) { const d = M[nome], m = new Morador(d, { alto: d.alto, ...o }); if (d.mats) m.u = { ...m.mats[0].userData.u }; FEITIO[nome]?.(m, M); return m; }
