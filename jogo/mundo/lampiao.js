// O poste de cristal: um cajado de madeira torta, abraçado por peças douradas que seguram um cristal transparente aceso por dentro.
import * as T from 'three';
import { SOL_GLSL } from './ceu.js';
import { U } from './blocos.js';
import { feitoDe } from './superficies.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
const FIM = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const CRISTAL_Y = 2.98, CRISTAL_X = .98;

// tubo que afina, com a fibra da madeira correndo no comprimento
function cabo(curva, raio, partes, lados) {
  const g = new T.TubeGeometry(curva, partes, 1, lados), p = g.attributes.position, u = g.attributes.uv, L = curva.getLength(), c = V(0, 0, 0);
  for (let i = 0; i <= partes; i++) { curva.getPointAt(i / partes, c); const r = raio(i / partes); for (let k = 0; k <= lados; k++) { const v = i * (lados + 1) + k, a = k / lados * Math.PI * 2, no = 1 + .10 * Math.sin(a * 3 + i * .5) + .07 * Math.sin(a * 2 - i * .8); p.setXYZ(v, c.x + (p.getX(v) - c.x) * r * no, c.y + (p.getY(v) - c.y) * r * no, c.z + (p.getZ(v) - c.z) * r * no); u.setXY(v, k / lados * .5, i / partes * L * .55); } }
  g.computeVertexNormals(); return g;
}

// cristal lapidado: seis lados, cinta no meio e duas pontas. aB marca as arestas para elas pegarem luz
let gCri; function lapidado() {
  if (gCri) return gCri; const p = [], b = [], aro = (y, r, g) => Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + g; return [Math.cos(a) * r * (1 + .08 * Math.sin(i * 2.4)), y, Math.sin(a) * r * (1 + .08 * Math.cos(i * 1.7))]; }), A = aro(.10, .165, 0), B = aro(-.12, .150, .10), C = aro(.27, .095, .06), topo = [.01, .40, .005], pe = [-.012, -.47, .008];
  const tri = (a, c, d, e) => { p.push(...a, ...c, ...d); b.push(...e); }; for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; tri(C[i], topo, C[j], [1, 0, 0, 0, 1, 0, 0, 0, 1]); for (const [U0, D0] of [[C, A], [A, B]]) { tri(D0[i], U0[i], U0[j], [1, 1, 0, 0, 1, 0, 0, 1, 1]); tri(D0[i], U0[j], D0[j], [1, 0, 1, 0, 0, 1, 0, 1, 1]); } tri(B[j], pe, B[i], [1, 0, 0, 0, 1, 0, 0, 0, 1]); }
  gCri = new T.BufferGeometry(); gCri.setAttribute('position', new T.Float32BufferAttribute(p, 3)); gCri.setAttribute('aB', new T.Float32BufferAttribute(b, 3)); gCri.computeVertexNormals(); return gCri;
}
let mCri; const materialCristal = () => mCri ||= new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: U.uT },
  vertexShader: 'attribute vec3 aB; varying vec3 l,n,b,o; varying float fase; void main(){ l=position; n=normal; b=aB; fase=modelMatrix[3].x*1.7+modelMatrix[3].z; o=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  // o raio de luz dobra ao entrar em cada face; quanto mais perto ele passa do eixo, mais claro: é a luz morando dentro
  fragmentShader: `varying vec3 l,n,b,o; varying float fase; uniform float uT; float h(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5); } float ru(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y),f.z); }
    void main(){ vec3 V=normalize(l-o),N=normalize(n); bool dentro=dot(N,V)>0.; if(dentro) N=-N; float nv=abs(dot(N,V)),fr=pow(1.-nv,2.6); vec3 r=refract(V,N,.70);
      float pulsa=.88+.12*sin(uT*1.3+fase)+.05*sin(uT*3.7+fase*2.); vec2 d2=r.xz; float s=max(0.,-dot(l.xz,d2)/max(dot(d2,d2),.02)); vec3 q=l+r*min(s,.5); float d=length(q.xz),alto=exp(-pow(abs(q.y+.02)*3.4,2.)),nucleo=exp(-d*d*1500.)*alto,aura=exp(-d*d*150.)*exp(-pow(abs(q.y+.02)*2.5,2.));
      float veu=0.; for(int i=1;i<4;i++){ vec3 k=l+r*float(i)*.055; veu+=smoothstep(.52,.80,ru(k*vec3(17.,7.,17.)+vec3(0.,-uT*.10,fase))); } veu/=3.; // véus e fiapos de luz lá dentro
      float a=min(b.x,min(b.y,b.z)),larg=fwidth(a),aresta=1.-smoothstep(larg*.6,larg*1.9+.012,a); vec3 R=reflect(V,N); float brilho=pow(max(dot(R,${SOL_GLSL}),0.),50.);
      vec3 c=vec3(.10,.52,.50)*(.35+.5*fr)+vec3(.20,.95,.84)*aura*.52*pulsa+vec3(.95,1.05,.92)*nucleo*1.25*pulsa+vec3(.45,1.,.90)*veu*.40*(.35+aura)+vec3(.70,1.,.94)*aresta*(.34+.30*aura)+vec3(.85,.95,.88)*fr*.35+vec3(1.,.96,.85)*brilho*1.2;
      float al=.10+.32*fr+.42*aura*pulsa+nucleo*.8+.25*veu*aura+aresta*.38+brilho; if(dentro) al*=.55; gl_FragColor=vec4(c,clamp(al,0.,.96));\n${FIM}}` });

let G; function pecas() {
  if (G) return G; const curva = new T.CatmullRomCurve3([V(0, -.3, 0), V(.05, .7, .02), V(-.05, 1.7, -.02), V(.0, 2.7, .02), V(.10, 3.35, 0), V(.42, 3.80, 0), V(.82, 3.80, .01), V(CRISTAL_X, 3.58, 0)]), raio = t => .108 - .050 * t + .035 * Math.exp(-t * 14), junto = (t, g) => { const c = curva.getPointAt(t), d = curva.getTangentAt(t); return g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d)).translate(c.x, c.y, c.z); };
  const l = [], anel = (t, h, folga) => { const r = raio(t) * folga; l.push(junto(t, new T.LatheGeometry([[r * .98, -h / 2], [r * 1.20, -h / 2], [r * 1.24, -h / 2 + .012], [r * 1.10, -h / 2 + .026], [r * 1.10, h / 2 - .026], [r * 1.24, h / 2 - .012], [r * 1.20, h / 2], [r * .98, h / 2]].map(a => new T.Vector2(...a)), 14))); };
  anel(.115, .17, 1.12); anel(.40, .09, 1.12); anel(.70, .15, 1.12); // braçadeiras
  { const c = junto(.70, new T.OctahedronGeometry(.045).scale(1, 1.5, .6).translate(0, 0, raio(.70) * 1.30)); l.push(c); }
  // um ramo dourado que sobe enrolado na madeira, com folhas
  { const pts = [], fora = V(0, 0, 0); for (let i = 0; i <= 44; i++) { const t = .42 + i / 44 * .27, c = curva.getPointAt(t), d = curva.getTangentAt(t), a = i / 44 * Math.PI * 5; fora.set(Math.cos(a), 0, Math.sin(a)); fora.addScaledVector(d, -fora.dot(d)).normalize(); pts.push(c.addScaledVector(fora, raio(t) * 1.10 + .008)); } const e = new T.CatmullRomCurve3(pts); l.push(new T.TubeGeometry(e, 88, .0105, 5)); for (let i = 1; i < 9; i++) { const t = i / 9, c = e.getPointAt(t), d = e.getTangentAt(t), o = curva.getPointAt(.42 + t * .27), n = c.clone().sub(o).normalize(), f = new T.SphereGeometry(.03, 6, 5).scale(.62, 1.5, .28), m = new T.Matrix4().makeBasis(d.clone().cross(n).normalize(), d, n); l.push(f.translate(0, .04, 0).applyMatrix4(m).translate(c.x, c.y, c.z)); } }
  // a ponta: luva dourada que veste a madeira, argola, coroa e quatro garras que mordem o cristal
  const topo = 3.58, y = CRISTAL_Y, luva = junto(.965, new T.LatheGeometry([[.060, -.15], [.082, -.15], [.086, -.13], [.072, -.11], [.070, .05], [.084, .07], [.060, .11], [.02, .125], [0, .125]].map(a => new T.Vector2(...a)), 12)); l.push(luva);
  l.push(new T.CylinderGeometry(.014, .014, topo - y - .40, 6).translate(CRISTAL_X, (topo + y + .48) / 2, 0)); l.push(new T.SphereGeometry(.050, 10, 8).translate(CRISTAL_X, topo - .02, 0));
  // braço dourado em voluta: sai da madeira e segura a coroa do cristal
  { const c = new T.CatmullRomCurve3([V(.05, 2.98, 0), V(.20, 3.05, 0), V(.40, 3.24, 0), V(.62, 3.42, 0), V(.80, 3.42, 0), V(CRISTAL_X - .06, y + .385, 0)]); l.push(new T.TubeGeometry(c, 26, .017, 6)); const pts = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * Math.PI * 3.3, r = .13 * (1 - i / 32); pts.push(V(.42 + Math.sin(a) * r * .9 + .02, 3.10 + Math.cos(a) * r, 0)); } l.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .012, 5)); l.push(new T.SphereGeometry(.024, 8, 6).translate(...pts.at(-1).toArray())); } l.push(new T.TorusGeometry(.030, .009, 6, 14).translate(CRISTAL_X, y + .475, 0));
  l.push(new T.LatheGeometry([[.0, .455], [.022, .45], [.034, .42], [.060, .395], [.085, .36], [.098, .32], [.102, .30], [.090, .30], [.074, .345], [.03, .375]].map(a => new T.Vector2(...a)), 12).translate(CRISTAL_X, y, 0));
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .3, k = (r, h) => V(CRISTAL_X + Math.cos(a) * r, y + h, Math.sin(a) * r); l.push(new T.TubeGeometry(new T.CatmullRomCurve3([k(.092, .31), k(.135, .25), k(.182, .12), k(.176, .0), k(.158, -.05)]), 10, .0095, 5)); l.push(new T.SphereGeometry(.016, 6, 5).translate(...k(.157, -.055).toArray())); }
  l.push(new T.ConeGeometry(.034, .10, 8).rotateX(Math.PI).translate(CRISTAL_X, y - .50, 0)); l.push(new T.TorusGeometry(.032, .009, 6, 12).rotateX(Math.PI / 2).translate(CRISTAL_X, y - .445, 0)); // gota de baixo
  // pé: sapata de pedra presa por um aro
  return G = { pau: cabo(curva, raio, 34, 9), ouro: l, pe: new T.LatheGeometry([[0, .16], [.16, .16], [.20, .12], [.225, 0], [.24, -.25]].map(a => new T.Vector2(...a)), 9) };
}
let mPau; export function lampiao(g, { peca, halo, mOuro, mPedra }) {
  mPau ||= feitoDe('viga', '#8d6a4b'); const { pau, ouro, pe } = pecas(); peca(pau, mPau, 0, 0, 0, g); ouro.forEach(o => peca(o, mOuro, 0, 0, 0, g)); peca(pe, mPedra, 0, 0, 0, g);
  const c = new T.Mesh(lapidado(), materialCristal()); c.position.set(CRISTAL_X, CRISTAL_Y, 0); c.renderOrder = 2; c.userData.solto = 1; g.add(c); halo('#5fe8d0', 1.5, CRISTAL_X, CRISTAL_Y, 0, g, .22);
}
