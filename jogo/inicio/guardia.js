// A guardiã, PROVISÓRIA: só o que já foi definido (imponente, sem olho, uma asa quebrada, a joia no coração).
// O corpo é uma silhueta e some na névoa; quando houver a arte dela, troca-se este arquivo e o resto da cena continua igual.
import * as T from 'three';
import { eli, cone, fio, junta, tira, funda, esculpe } from '../escultura.js';
import { JOIA } from './roteiro.js';
import { R } from './cenario.js';

function veste(mat, u, forca = 1) { // relevo de pedra viva e veios que levam a luz da joia pelo corpo
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, { uN: u.uN, uCor: u.uCor, uJoia: u.uJoia, uLua: u.uLua, uAnel: u.uAnel });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL; varying vec3 vMu; varying vec2 vQ;').replace('#include <project_vertex>', '#include <project_vertex>\nvQ=position.xy;vec4 mu=vec4(transformed,1.);\n#ifdef USE_INSTANCING\n mu=instanceMatrix*mu;\n#endif\n vL=mu.xyz; vMu=(modelMatrix*mu).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL; varying vec3 vMu; varying vec2 vQ; uniform sampler2D uN; uniform vec3 uCor; uniform float uJoia,uLua,uAnel; vec3 tri(vec3 p, vec3 n){ n=pow(abs(n),vec3(3.)); n/=n.x+n.y+n.z; return texture2D(uN,p.zy).rgb*n.x+texture2D(uN,p.xz).rgb*n.y+texture2D(uN,p.xy).rgb*n.z; }`)
      .replace('#include <color_fragment>', forca < .1 ? `#include <color_fragment>\n { float ba=sin((vQ.x*3.-abs(vQ.y)*1.5)*42.+sin(vQ.x*19.)*1.5); float me=smoothstep(.05,.012,abs(vQ.y)); diffuseColor.rgb*=.72+.34*ba*smoothstep(.0,.2,abs(vQ.y))+me*1.2+.35*smoothstep(.55,1.,vQ.x); }` : '#include <color_fragment>')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n vec3 eN=normalize(cross(dFdx(vL),dFdy(vL))); vec3 g1=tri(vL*.23,eN), g2=tri(vL*.7+.3,eN); float al=(g1.r*.7+g2.b*.22)*${(.10 * forca).toFixed(3)}; { vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float de=dot(sx,r1)*faceDirection; vec3 gr=sign(de)*(dFdx(al)*r1+dFdy(al)*r2); normal=normalize(abs(de)*normal-gr); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n { float d=distance(vMu,vec3(${JOIA.join()})); vec3 e2=normalize(cross(dFdx(vL),dFdy(vL))); float v=1.-abs(2.*tri(vL*.13+.17,e2).g-1.), w=1.-abs(2.*tri(vL*.31+.6,e2).r-1.); float veia=(pow(v,34.)*.8+pow(w,40.)*.4)*${forca < 1 ? '.3' : '1.'}; float al2=uJoia*2.1; totalEmissiveRadiance+=uCor*veia*uJoia*exp(-d*d/(al2*al2+.2))*2.2; float be=pow(1.-abs(dot(normalize(vViewPosition),normal)),3.5); totalEmissiveRadiance+=(vec3(.30,.42,.41)*uLua*smoothstep(1.5,6.,vMu.y)*.32+uCor*uAnel*.18)*be; }`); };
  return mat;
}
const V = (x, y, z) => new T.Vector3(x, y, z);

export function criaGuardia(cena, u) {
  const G = new T.Group(); cena.add(G); const pele = veste(new T.MeshStandardMaterial({ color: '#20292a', roughness: .72, metalness: .12 }), u), pena = veste(new T.MeshStandardMaterial({ color: '#202a2d', roughness: .55, metalness: .15, side: T.DoubleSide }), u, .05), cru = new T.MeshStandardMaterial({ color: '#b9b6a4', roughness: .8, emissive: '#1a2422' });
  const malha = (f, cx, h) => { const m = esculpe(f, cx, h), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(m.p instanceof Float32Array ? m.p : new Float32Array(m.p), 3)); g.setAttribute('normal', new T.BufferAttribute(m.N, 3)); g.setIndex(m.t); return g; };
  // tronco: peito largo com o vão das costelas; embaixo ele se abre e some na névoa
  const dobras = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283 + .2, r = 1.15 + (i % 3) * .16; return fio([[Math.sin(a) * .42, 2.5, Math.cos(a) * .34 - .12], [Math.sin(a) * .74, 1.5, Math.cos(a) * .62 - .2], [Math.sin(a) * r, .5, Math.cos(a) * r - .25], [Math.sin(a) * r * 1.5, -.3, Math.cos(a) * r * 1.5 - .3]], [.12, .19, .25, .3]); });
  const base = junta(.42, eli(0, 3.42, -.08, .92, .92, .68), cone([0, 2.75, -.1], [0, 1.4, -.22], .56, .72), cone([0, 1.4, -.22], [0, -.4, -.3], .72, 1.5), eli(.82, 3.98, -.2, .5, .4, .42, [0, 0, -.35]), eli(-.82, 3.98, -.2, .5, .4, .42, [0, 0, .35]), cone([0, 4, -.05], [0, 4.75, .22], .42, .28));
  const vao = eli(0, 3.42, .72, .4, .5, .42), oco = tira(.12, base, vao), costelas = []; for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const y = 3.86 - k * .27; costelas.push(fio([[s * .52, y + .07, .42], [s * .38, y - .02, .66], [s * .17, y - .09, .76], [s * .07, y - .15, .76]], [.075, .062, .045, .022])); }
  const tronco = (x, y, z) => { let d = oco(x, y, z); for (const f of dobras) if (y < 3 && f.longe(x, y, z) < d + .2) d = funda(d, f(x, y, z), .16); return d; };
  const corpo = new T.Mesh(malha(tronco, [-2.4, -.3, -2.6, 2.4, 4.9, 2], .07), pele); G.add(corpo); corpo.add(new T.Mesh(malha((x, y, z) => { let d = 1e3; for (const f of costelas) d = Math.min(d, f(x, y, z)); return d; }, [-.68, 2.72, .3, .68, 4.08, .9], .026), pele));
  // cabeça: um rosto liso, sem olho. A crista só dá o contorno
  const cab = new T.Group(); cab.position.set(0, 4.72, .2); G.add(cab);
  const rosto = junta(.2, eli(0, .28, .16, .3, .36, .42, [.25, 0, 0]), cone([0, .2, .38], [0, -.1, .78], .23, .1), cone([0, -.15, -.05], [0, .15, .05], .27, .28)), crista = []; for (const s of [-1, 1]) { crista.push(fio([[s * .2, .36, .3], [s * .22, .58, -.12], [s * .13, .74, -.62]], [.06, .075, .02])); } crista.push(fio([[0, .4, .3], [0, .58, -.05], [0, .74, -.55], [0, .9, -1.18]], [.24, .25, .15, .015]));
  cab.add(new T.Mesh(malha((x, y, z) => { let d = rosto(x, y, z); for (const f of crista) if (f.longe(x, y, z) < d + .12) d = funda(d, f(x, y, z), .1); return d; }, [-.8, -.6, -1.3, .8, 1.35, 1.1], .042), pele));

  // penas: uma lâmina só, repetida
  const lamina = (() => { const p = [], id = [], n = 9; for (let i = 0; i <= n; i++) { const t = i / n, w = (t < .12 ? t / .12 * .6 + .4 : 1) * (1 - Math.max(0, t - .72) ** 2 * 11) * .5, c = -t * t * .12; p.push(t, -Math.max(.02, w) * .62, c - .05, t, 0, c + .035, t, Math.max(.02, w), c - .05); if (i < n) { const a = i * 3; id.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g; })();
  const penas = (pai, lista) => { const m = new T.InstancedMesh(lamina, pena, lista.length), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); lista.forEach(([x, y, z, ang, comp, larg, vira = 0], i) => m.setMatrixAt(i, M.compose(V(x, y, z), q.setFromEuler(e.set(vira, 0, ang, 'ZYX')), V(comp, larg, 1)))); m.frustumCulled = false; pai.add(m); return m; };
  const osso = (pai, a, b, r1, r2) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r2, r1, d.length(), 9, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (R() - .5) * .16; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); const m = new T.Mesh(g, pele); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); pai.add(m); const j = new T.Mesh(new T.SphereGeometry(r1 * 1.12, 10, 8), pele); j.position.copy(a); pai.add(j); return m; };
  const alea = (a, b) => a + (b - a) * R();
  // fileira de penas ao longo de um osso (ao longo de +x), abrindo de um ângulo a outro
  const fileira = (comp, n, a0, a1, c0, c1, l0, l1, z, some = 0) => Array.from({ length: n }, (_, i) => { const k = (i + .5) / n; return R() < some ? null : [comp * k, -.02, z + (i % 2) * .018, a0 + (a1 - a0) * k + alea(-.03, .03), (c0 + (c1 - c0) * k) * alea(.94, 1.05) * (some ? alea(.35, .95) : 1), l0 + (l1 - l0) * k, alea(-.12, .12)]; }).filter(Boolean);
  function asa(lado, quebrada) {
    const A = new T.Group(), om = new T.Group(), co = new T.Group(), pu = new T.Group(); A.position.set(lado * .95, 4.02, -.38); if (lado < 0) A.scale.x = -1; G.add(A); A.add(om); om.add(co); co.add(pu); const H = 1.95, F = 2.5, M = 1.5; co.position.x = H; pu.position.x = F;
    osso(om, V(0, 0, 0), V(H, 0, 0), .24, .17);
    // o ângulo das penas é medido no próprio osso; por isso muda de um osso para o outro
    penas(om, [...fileira(H, 6, -2.65, -2.45, 1.5, 2.1, .5, .52, -.06), ...fileira(H, 8, -2.4, -2.2, .7, .85, .34, .34, .07), ...fileira(H, 9, -2.1, -1.95, .34, .4, .24, .24, .15)]);
    if (!quebrada) {
      osso(co, V(0, 0, 0), V(F, 0, 0), .18, .12); osso(pu, V(0, 0, 0), V(M, 0, 0), .125, .03);
      penas(co, [...fileira(F, 12, -1.98, -1.22, 2.35, 3.3, .5, .52, -.05), ...fileira(F, 13, -1.8, -1.2, 1.25, 1.6, .36, .38, .06), ...fileira(F, 15, -1.6, -1.15, .55, .7, .25, .25, .14)]);
      penas(pu, [...fileira(M, 9, -.92, -.06, 3.4, 2.7, .5, .36, -.05), ...fileira(M, 8, -.9, -.18, 1.6, 1.1, .36, .28, .06), ...fileira(M, 9, -.85, -.25, .65, .42, .24, .2, .13)]);
      return { A, om, co, pu };
    }
    // a quebra: o osso termina em lascas; o resto da asa pende dele e quase não tem penas
    const Q = 1.05, cai = new T.Group(); cai.position.set(Q + .2, -.3, -.03); co.add(cai); osso(co, V(0, 0, 0), V(Q, 0, 0), .18, .145);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, c = new T.Mesh(new T.ConeGeometry(.05, alea(.26, .62), 5), cru); c.position.set(Q + .13, Math.cos(a) * .085, Math.sin(a) * .085); c.rotation.z = -1.57 + alea(-.35, .35); c.rotation.y = alea(-.3, .3); co.add(c); const e = c.clone(); e.position.set(-.08, Math.cos(a) * .08, Math.sin(a) * .08); e.rotation.z = 1.57 + alea(-.4, .4); cai.add(e); }
    for (const [y, z] of [[.05, .05], [-.04, -.05]]) { const g = new T.TubeGeometry(new T.CatmullRomCurve3([V(Q - .05, y, z), V(Q + .16, y - .1, z), V(Q + .2, -.3 + y, z)]), 10, .016, 5); co.add(new T.Mesh(g, pele)); } osso(cai, V(0, 0, 0), V(1.35, 0, 0), .13, .1); osso(cai, V(1.35, 0, 0), V(2.35, .28, 0), .1, .025);
    penas(co, [...fileira(.78, 4, -2.05, -1.9, 2, 2, .5, .5, -.05, .2), ...fileira(.8, 5, -1.85, -1.7, 1, .95, .36, .36, .06, .12), ...fileira(.8, 5, -1.6, -1.5, .5, .4, .24, .24, .14)]);
    penas(cai, [...fileira(1.35, 7, -1.05, -.7, 1.8, 2.1, .42, .44, -.05, .5), ...fileira(1.35, 7, -.95, -.6, .8, .95, .3, .32, .06, .35), ...fileira(2.2, 9, -.8, -.25, 1.7, 1.1, .36, .28, -.02, .5)]);
    return { A, om, co, cai };
  }
  const boa = asa(1, false), ma = asa(-1, true);

  // a joia: uma pedra lapidada presa atrás das costelas
  const gema = new T.Mesh((() => { const g = new T.OctahedronGeometry(.2, 1).toNonIndexed(); g.scale(.82, 1.35, .7); g.computeVertexNormals(); return g; })(), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 n; varying vec3 v; void main(){ vec4 q=modelViewMatrix*vec4(position,1.); n=normalMatrix*normal; v=-q.xyz; gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec3 n; varying vec3 v; uniform vec3 uCor; uniform float uJoia; void main(){ vec3 a=normalize(n),b=normalize(v); float k=abs(dot(a,b)), f=pow(1.-k,2.), c=pow(max(0.,dot(reflect(-b,a),normalize(vec3(-.4,.8,.5)))),18.); gl_FragColor=vec4(uCor*(.015+uJoia*(.7+1.9*k*k))+mix(uCor,vec3(1.),.6)*(uJoia*pow(k,6.)*1.9+c*(.05+uJoia*.8)+f*.03),1.); }' })); gema.position.set(...JOIA); G.add(gema);
  return { G, cab, gema, boa, ma, pele, pena,
    // e: { asa, cabeca, pulso (0..1), joia }
    move(t, e) {
      const r = Math.sin(t * .9), a = e.asa; corpo.scale.set(1 + r * .006, 1 + r * .004, 1 + r * .012); cab.rotation.set(.3 + r * .012 + e.cabeca * .16, -e.cabeca * .3 + Math.sin(t * .23) * .02, e.cabeca * .06); cab.position.y = 4.72 + r * .012;
      boa.A.rotation.y = .32 - a * .1; boa.om.rotation.z = 1.02 + r * .012 + a * .10; boa.co.rotation.z = -.86 + a * .13; boa.pu.rotation.z = -.62 + a * .17 + Math.sin(t * .6) * .012;
      // a quebrada tenta acompanhar e para no meio
      const q = Math.min(a, .55), tr = a > .2 ? Math.sin(t * 9) * .006 * Math.min(1, a) : 0; ma.A.rotation.y = .26; ma.om.rotation.z = .88 + r * .010 + q * .09 + tr; ma.co.rotation.z = -.62 + q * .08; ma.cai.rotation.z = -1.42 - q * .05 + Math.sin(t * .7) * .025 - tr * 2; ma.cai.rotation.y = .2;
      gema.rotation.y = Math.sin(t * .35) * .5; gema.scale.setScalar(1 + e.pulso * .07 * Math.min(1, e.joia));
    } };
}
