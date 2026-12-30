// Junta tudo: céu, sol, blocos, regiões e bichinhos.
import * as T from 'three';
import { criaColetas } from './coletas.js';
import { criaGente, REDE } from './gente.js';
import { AGUA, LIMITE, LUGARES, sorte, altura } from './terreno.js';
import { brilho } from './pintura.js';
import { U, Oclusao, criaBlocos } from './blocos.js';
import { criaGrama } from './grama.js';
import { criaRegioes } from './regioes.js';
import { degrau } from './morro.js';
import { criaVivos } from './vivos.js';
import { criaFlora } from './flora.js';
import { Bloqueio } from './bloqueio.js';
import { criaLuzinhas } from './luzinhas.js';
export function criaMundo(render) {
  const cena = new T.Scene(), oclusao = new Oclusao(render, cena), reg = criaRegioes(cena, oclusao), blocos = criaBlocos(cena, oclusao, reg.mPedra), grama = criaGrama(cena, U);
  const ceu = new T.Mesh(new T.SphereGeometry(300, 32, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color('#3f86c4') }, b: { value: new T.Color('#ffdfae') }, uT: U.uT }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec3 d; uniform vec3 a,b; uniform float uT; float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);} void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(b,a,pow(y,.55)); vec2 p=v.xz/(y+.18)*1.6+uT*.01; float q=n(p)*.55+n(p*2.1)*.3+n(p*4.3)*.15; c=mix(c,mix(b,vec3(1.),.55),smoothstep(.5,.78,q)*smoothstep(.03,.25,y)*.75); c=mix(vec3(.823,.687,.468),c,smoothstep(.06,.34,y)); /* perto do horizonte o céu é a própria névoa: a serra some nela */ c+=pow(max(dot(v,normalize(vec3(.5,.62,-.42))),0.),90.)*vec3(1.,.85,.55)*.8; gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); ceu.frustumCulled = false; ceu.renderOrder = -1; cena.add(ceu);
  cena.fog = new T.FogExp2('#e2d6bc', .0062); cena.add(new T.HemisphereLight('#d6e4ff', '#8a8656', 1.75)); const sol = new T.DirectionalLight('#ffe0ac', 3), dir = new T.Vector3(.5, .62, -.42).multiplyScalar(60); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 110 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .05; cena.add(sol, sol.target);
  const vivos = criaVivos(cena, reg, blocos); for (let i = 0; i < 42; i++) sorte();
  const vg = new T.BufferGeometry(), vp = new Float32Array(300 * 3); for (let i = 0; i < 300; i++) { const l = LUGARES[[3, 5, 1][i % 3]], x = l.x + sorte() * 34 - 17, z = l.z + sorte() * 34 - 17; vp.set([x, altura(x, z) + .4 + sorte() * 3, z], i * 3); } vg.setAttribute('position', new T.BufferAttribute(vp, 3)); const vagas = new T.Points(vg, new T.PointsMaterial({ map: brilho, size: .17, color: '#ffe88a', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); cena.add(vagas);
  const lista = [], ant = new T.Vector3(); let tapadas = 0;
  const perto = (x, z) => { lista.length = 0; blocos.perto(x, z, lista); flora?.perto(x, z, lista); return reg.perto(x, z, lista); };
  const coletas = criaColetas(cena, reg.itens), flora = criaFlora(cena, { podeFlor: reg.podeFlor, solidos: reg.perto, itens: reg.itens });
  for (const f of reg.depois) f();
  const gente = criaGente(cena), bloqueio = new Bloqueio(); bloqueio.abre().then(b => REDE.b = b).catch(e => console.warn('bloqueio não carregou', e)); let luzinhas = null; gente.pronta.then(M => { if (M) luzinhas = criaLuzinhas(cena, M, f => vivos.acordou?.push(f.p)); });
  return { cena, gente, bloqueio, get luzinhas() { return luzinhas; }, partes: reg.partes, vivos, flora, aguas: reg.aguas, coletas, itens: reg.itens, assentos: reg.assentos, bilhete: reg.bilhete, portaCasa: reg.portaCasa, grama, sol, oclusao, blocos, aberto: true,
    chao(x, z, y) { let h = Math.max(altura(x, z), degrau(x, z)); for (const s of perto(x, z)) if (y > s.top - .35 && s.top > h && Math.hypot(x - s.x, z - s.z) < s.r + .1) h = s.top; return y < 50 ? bloqueio.pisa(x, z, y, h) : h; },
    empurra(p) { for (const s of perto(p.x, p.z)) { if (p.y > s.top - .35 || p.y + 1.5 < s.base) continue; const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), m = s.r + .28; if (d < m && d > .001) { p.x = s.x + dx / d * m; p.z = s.z + dz / d * m; } } gente.empurra(p); bloqueio.move(p, this.chao); { let e = 0; for (const s of perto(p.x, p.z)) if (!(p.y > s.top - .35 || p.y + 1.5 < s.base)) e = Math.max(e, s.r + .28 - Math.hypot(p.x - s.x, p.z - s.z)); bloqueio.confere(p, this.chao, e); } const r = Math.hypot(p.x, p.z); if (r > LIMITE) { p.x *= LIMITE / r; p.z *= LIMITE / r; } },
    tapa(x, y, z) { if (y < altura(x, z) + .22) return true; for (const s of perto(x, z)) if (s.r > .5 && y < s.top && y > s.base && Math.hypot(x - s.x, z - s.z) < s.r + .15) return true; return false; },
    funda: (x, z) => altura(x, z) < AGUA - .75,
    prepara(p) { blocos.anima(p, p, 999); },
    anima(dt, t, p, olho) { coletas.anima(t, p); U.uT.value = t; U.uJog.value.copy(p); grama.anima(dt, p); U.uOlho.value.copy(olho); ceu.position.set(p.x, 0, p.z); oclusao.anima(olho); blocos.anima(p, olho); tapadas = reg.anima(dt, t, olho); flora.anima(olho); const q = 48 / 1536; sol.target.position.set(Math.round(p.x / q) * q, Math.round(p.y / q) * q, Math.round(p.z / q) * q); sol.position.copy(sol.target.position).add(dir);
      gente.anima(dt, t, p, olho); luzinhas?.anima(dt, t, p, olho); vivos.anima(dt, t, p, Math.hypot(p.x - ant.x, p.z - ant.z) / Math.max(dt, .001), olho); ant.copy(p); vagas.material.opacity = .55 + Math.sin(t * 2.2) * .25; vagas.position.y = Math.sin(t * .6) * .25; },
    estat: () => ({ blocosVivos: blocos.estat.vivos, blocosTapados: blocos.estat.tapados, partesTapadas: tapadas }) };
}
