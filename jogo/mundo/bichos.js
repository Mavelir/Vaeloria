// Os bichos de modelo próprio: o coelho, com ossos e pulo de verdade, e a fadinha que dá corpo às Luzinhas.
import * as T from 'three';
import { abre } from './gente.js';
import { brilho } from './pintura.js';
const { sin, cos, abs, min, max, PI, exp } = Math, AQUI = import.meta.url, dura = (a, b, v) => { const t = min(1, max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, sino = (p, c, l) => exp(-(((p - c) / l) ** 2));
const imagem = (n, cor) => new Promise((ok, x) => new T.TextureLoader().load(new URL('../arte/' + n, AQUI).href, t => { t.flipY = false; t.anisotropy = 4; if (cor) t.colorSpace = T.SRGBColorSpace; ok(t); }, undefined, x));
let indo; export const carregaBichos = () => indo ||= Promise.all([abre('../arte/bichos.bin'), imagem('coelho-cor.webp', 1), imagem('coelho-relevo.webp'), imagem('fadinha-cor1.webp', 1), imagem('fadinha-cor2.webp', 1)]).then(([M, c, r, f1, f2]) => { M.coelho.tex = [c, r]; M.fadinha.tex = [f1, f2]; return M; });

export class Coelho {
  constructor(M, alto = .46, tom) {
    const d = M.coelho, B = {}, w = {}; for (const [n, [pai, ...p]] of Object.entries(d.ossos)) { const b = B[n] = new T.Bone(); b.name = n; w[n] = p; if (pai) { B[pai].add(b); b.position.set(...p.map((v, i) => v - w[pai][i])); } else b.position.set(...p); }
    const m = new T.MeshStandardMaterial({ map: d.tex[0], normalMap: d.tex[1], roughness: .96, side: T.DoubleSide }); if (tom) m.color.set(tom); m.customProgramCacheKey = () => 'coelho';
    // pelo: a beirada clareia contra a luz, como penugem
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '{ float g = pow(1. - saturate(abs(dot(normal, normalize(vViewPosition)))), 2.6); outgoingLight += diffuseColor.rgb * g * .42; }\n#include <opaque_fragment>'); };
    const malha = this.malha = new T.SkinnedMesh(d.geo[0], m); malha.add(B.quadril); malha.updateMatrixWorld(true); malha.bind(new T.Skeleton(Object.keys(d.ossos).map(n => B[n]))); malha.boundingSphere = new T.Sphere(new T.Vector3(), .85); malha.castShadow = malha.receiveShadow = true;
    this.geo = d.geo; this.B = B; this.base = B.quadril.position.clone(); this.fuc = B.focinho.position.clone(); this.e = alto / .95; malha.scale.setScalar(this.e); malha.position.y = -d.chao * this.e; this.raiz = new T.Group(); this.raiz.add(malha);
    this.t = Math.random() * 60; this.k = { come: 0, alerta: 0, limpa: 0, corre: 0, vira: 0, sobe: 0, tomba: 0 }; this.or = [{ x: 0, a: 0, t: 1 }, { x: 0, a: 0, t: 2 }];
  }
  troca(perto) { this.malha.geometry = this.geo[perto ? 0 : 1]; }
  // salto: 0 a 1 no ar, ou -1 no chão; quer: { come, alerta, limpa, corre, vira, sobe, tomba }
  move(dt, salto, quer = {}) {
    const k = this.k, B = this.B, t = this.t += dt; for (const n in k) k[n] += ((quer[n] || 0) - k[n]) * (1 - exp(-dt * (n === 'alerta' ? 7 : n === 'come' || n === 'limpa' ? 4 : 8)));
    const ar = salto >= 0, p = ar ? salto : 0, f = ar ? dura(0, .06, p) : 0, c = ar ? 0 : k.come, a = ar ? 0 : max(k.alerta, k.limpa * .8), l = ar ? 0 : k.limpa, r = 1 + k.corre * .35;
    const est = sino(p, .24, .20) * f * r, junta = sino(p, .84, .22) * f * r, dobra = sino(p, .20, .16) * f, alcanca = sino(p, .66, .24) * f * r, x = (n, v) => { B[n].rotation.x = v; };
    B.quadril.position.copy(this.base); B.quadril.position.y -= .035 * a + .045 * c; B.quadril.position.z -= .02 * a; x('quadril', -cos(p * PI) * .19 * f * r - .84 * a + .14 * c); x('coluna', -.14 * est + .16 * junta - .02 * a + .10 * c); x('peito', -.08 * est + .10 * junta + .16 * c + .06 * l);
    const resp = 1 + .014 * sin(t * 6.4); B.coluna.scale.set(resp, resp, 1);
    const masca = c * dura(.2, .6, sin(t * .9)), vira = k.vira * (1 - c * .7); x('pescoco', .16 * f * cos(p * PI) + .48 * a + .78 * c); B.pescoco.rotation.y = vira * .4; B.cabeca.rotation.set(.12 * f * cos(p * PI) + .38 * a - .12 * c - k.sobe * .8 + .02 * sin(t * 1.3) + l * (.22 + .12 * sin(t * 9)), vira * .6, k.tomba + .04 * sin(t * .7) * (1 - f), 'YXZ');
    const cheira = dura(.1, .5, sin(t * 1.7) + .3 * a) * (1 - f); B.focinho.position.copy(this.fuc); B.focinho.position.y += (.0045 * sin(t * 21) * cheira + .005 * sin(t * 15) * masca); B.focinho.rotation.x = .10 * sin(t * 15) * masca;
    [['E', 1], ['D', -1]].forEach(([L, s], i) => { const o = this.or[i], g = l * sin(t * 9 + i * .5);
      // pulo: a coxa desce, a canela continua apontando para trás e para baixo, e o pé acompanha a linha da perna; depois tudo volta para baixo do corpo
      const E = min(1.08, est); x('coxa' + L, .88 * E - .40 * junta + .86 * a - .30 * c); x('canela' + L, -.80 * E - .30 * junta - .04 * a + .20 * c); x('pe' + L, 1.55 * E + .62 * junta - .04 * c);
      x('braco' + L, .55 * dobra - .95 * alcanca + .62 * a + .10 * c - 1.17 * l + .12 * g); x('antebraco' + L, -.95 * dobra + .10 * alcanca - .50 * a - .60 * l - .85 * c + .18 * g); x('mao' + L, .55 * dobra - .30 * alcanca + 1.05 * a - .4 * l + .36 * c); B['braco' + L].rotation.z = -s * .28 * l;
      // cada orelha tem vida própria: giros curtos, deitam para trás na corrida
      if ((o.t -= dt) < 0) { o.t = .5 + Math.random() * 3.4; o.a = Math.random() < .5 ? (Math.random() - .35) * .55 : 0; } o.x += (o.a - o.x) * (1 - exp(-dt * 14)); const q = B['orelha' + L].rotation; q.set(-.10 * f - .85 * k.corre + .10 * a - .42 * c + o.x * .5 + .10 * f * sin(p * PI * 2), s * o.x * 1.1, -s * (.06 * a - .10 * c + .12 * k.corre)); B['ponta' + L].rotation.x = -.12 * f * r + .10 * f * cos(p * PI * 2) - .18 * k.corre + o.x * .3; });
    B.rabo.rotation.set(-.30 * f - .25 * a + .05 * sin(t * 5) * c, .16 * sin(t * 13) * dura(.75, .95, sin(t * .53)), 0);
  }
}
// manchinha de sombra para lugares onde a sombra do sol é fixa
export const sombrinha = (r = .3) => { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: brilho, color: '#000', transparent: true, opacity: .5, depthWrite: false })); m.position.y = .02; return m; };
