// O acabamento das miudezas: vidro com líquido, madeira envernizada, sombra de contato, poça de luz, fio fino e chão gasto.
// Tudo opaco ou em uma camada só, para caber num navegador: a refração e o reflexo são calculados na própria peça.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dado, altura } from './terreno.js';
import { tela } from './pintura.js';
import { galho, malha, pano } from './formas.js';
import { sup } from './superficies.js';
import { U } from './blocos.js';
const PI = Math.PI, TAU = PI * 2, DS = T.DoubleSide, { sin, cos, abs, min, max, hypot, round } = Math, V2 = l => l.map(p => new T.Vector2(...p));

// o que se vê refletido embaixo de um telhado: a faixa clara do lado de fora, o chão escuro e um resto de luz de lanterna
export const REFLEXO = `vec3 reflexo(vec3 w){ float a=atan(w.x,w.z),f=smoothstep(-.10,.10,w.y)*smoothstep(.72,.42,w.y)*(.45+.55*smoothstep(-.1,.35,sin(a*3.+.7)+.35*sin(a*7.)));
  return mix(vec3(.050,.042,.034),vec3(.095,.090,.085),smoothstep(-.4,.6,w.y))+vec3(.80,.86,.82)*f+vec3(1.,.55,.20)*.22*smoothstep(.72,.95,w.y); }`;
export const mundo = 'mat3(transpose(viewMatrix))';

// ---------- vidro: parede fina, líquido que escurece no meio e clareia na borda, bolhas e luz atravessando ----------
export const mVidro = new T.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .14, transparent: true }); mVidro.userData.ordem = -2;
mVidro.customProgramCacheKey = () => 'vidro';
mVidro.onBeforeCompile = s => { s.uniforms.uT = U.uT;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aG; attribute vec2 uv; varying vec4 vG; varying vec2 vR; varying vec3 vD;'.replace('attribute vec2 uv; ', '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvG=vec4(mat3(modelMatrix)*(position-aG.xyz),aG.w); vR=uv; vD=mat3(modelMatrix)*position+modelMatrix[3].xyz-cameraPosition;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vG; varying vec2 vR; varying vec3 vD; uniform float uT; ${REFLEXO} float acaso(vec3 p){ return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*45758.5); }`)
    .replace('#include <color_fragment>', 'vec3 tom=vColor; diffuseColor.rgb=vec3(.9);')
    .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition),W=normalize(vD); float nv=max(dot(normal,V),0.),R=max(vR.x,.004); mat3 iv=${mundo};
      vec3 rf=iv*reflect(-V,normal),dentro=iv*refract(-V,normal,.72); float luz=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,vec3(.333)),raso=1.-nv;
      float dy=vG.y-vG.w-raso*raso*R*.10,liq=smoothstep(.0012,-.0012,dy);
      // quanto mais líquido no caminho do olhar, mais funda a cor
      float fundo=nv*max(R,.024)*30.; vec3 c=pow(tom,vec3(.42+fundo*.72)); vec3 L=vec3(0.);
      #if NUM_DIR_LIGHTS > 0
        L=directionalLights[0].direction;
      #endif
      float passa=pow(max(dot(normal,-L)*.5+.5,0.),2.)*.55+max(0.,-dentro.y)*.10; vec3 fora=reflexo(normalize(vec3(-dentro.x,dentro.y*.4+.12,-dentro.z)))*.42;
      vec3 x=c*(luz*.62+passa*.55+fora+.05)+tom*c*.16*(.4+.6*nv);
      // bolhas presas no líquido, subindo devagar, vistas mais para dentro do vidro
      vec3 q=vG.xyz+dentro*R*.55; q.y-=uT*.0035; vec3 cel=floor(q/.0105),o=fract(q/.0105)-.5; float ac=acaso(cel+floor(R*900.)); vec3 ds=o-(vec3(acaso(cel+3.),acaso(cel+7.),acaso(cel+11.))-.5)*.5; float rb=.09+ac*.7*.16,bo=step(.80,ac)*(smoothstep(rb,rb*.75,length(ds.xy))-.72*smoothstep(rb*.72,rb*.4,length(ds.xy)));
      x+=c*bo*.9*nv; x+=mix(tom,vec3(.9),.35)*exp(-abs(dy)/.0011)*.30;
      vec3 vazio=mix(vec3(.050,.060,.055),tom,.10)*(luz+.55)+tom*.05; float a=mix(.24+.55*raso*raso,.965,liq); x=mix(vazio,x,liq);
      // olhando de cima, através do vidro vazio aparece o tampo do líquido, com a beirada clara e o reflexo
      if(vG.w>0.&&dy>0.&&W.y<-.01){ vec2 h=vG.xz+W.xz*(vG.y-vG.w)/-W.y; float e=length(h)/max(vR.y,.004),k=smoothstep(1.02,.97,e)*(1.-liq); vec3 cs=pow(tom,vec3(.74)),t=cs*(luz*(.86+.20*e)+.10)+mix(tom,vec3(.9),.30)*smoothstep(.80,.97,e)*.16*(luz+.5)+reflexo(vec3(W.x,-W.y,W.z))*(.045+.55*pow(1.+W.y,4.)); x=mix(x,t,k); a=mix(a,.97,k); }
      // parede grossa: risco escuro logo antes da borda clara
      x*=mix(.50,1.,smoothstep(.04,.30,nv)); a=max(a,smoothstep(.42,.12,nv)*.72);
      vec3 br=reflexo(rf)*(.045+.80*pow(raso,3.6))+reflectedLight.directSpecular; x+=br; a=clamp(a+dot(br,vec3(.4)),0.,1.);
      outgoingLight=x; diffuseColor.a=a; }\n#include <opaque_fragment>`); };
// g: forma; nivel: altura do líquido (−1 = só vidro). Guarda em cada ponto o eixo do frasco, o nível e o raio
const envidra = (g, cor, nivel, boca = 1) => { const p = g.attributes.position, n = p.count, C = new Float32Array(n * 3), G = new Float32Array(n * 4), u = g.attributes.uv, k = new T.Color(cor); for (let i = 0; i < n; i++) { C.set([k.r, k.g, k.b], i * 3); G[i * 4 + 3] = nivel; u.setXY(i, hypot(p.getX(i), p.getZ(i)), boca); } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('aG', new T.BufferAttribute(G, 4)); return g; };

// ---------- madeira pintada: o veio aparece na tinta, a quina descasca e o verniz reflete ----------
const veio = sup("viga"); export const mVerniz = new T.MeshStandardMaterial({ map: veio.map, normalMap: veio.normalMap, vertexColors: true, roughness: .5 }); mVerniz.normalScale.set(.45, .45);
mVerniz.customProgramCacheKey = () => 'verniz'; mVerniz.onBeforeCompile = s => { s.uniforms.uMedia = { value: veio.media };
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uMedia; float gasta; ${REFLEXO}`)
    .replace('#include <map_fragment>', '').replace('#include <color_fragment>', `{ vec4 t=texture2D(map,vMapUv*vec2(.9,.6)); float g=dot(t.rgb,vec3(.333))/uMedia,m=dot(texture2D(map,vMapUv.yx*vec2(.43,.37)+.21).rgb,vec3(.333))/uMedia; float luz=dot(vColor,vec3(.333)); gasta=smoothstep(1.16,1.30,m+(g-1.)*.45)*step(.02,luz); diffuseColor.rgb=vColor*mix(1.,g,.42); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.25,.14)*g,gasta*.80); }`)
    .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(.34+(1.-texture2D(map,vMapUv).a)*.8+gasta*.45,.2,1.);')
    .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float f=.035+.42*pow(max(0.,1.-dot(normal,V)),4.); outgoingLight+=reflexo(${mundo}*reflect(-V,normal))*f*(1.-gasta*.85); }\n#include <opaque_fragment>`); };
const vernizes = new Map(); export const verniz = c => { if (!vernizes.has(c)) { const m = new T.MeshStandardMaterial({ color: c }); m.userData.junta = mVerniz; vernizes.set(c, m); } return vernizes.get(c); };
// brilho de borda para cera, casca de fruta e louça
export const lustra = (m, chave, f0 = .03, f1 = .34) => { m.customProgramCacheKey = () => chave; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${REFLEXO}`).replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); outgoingLight+=reflexo(${mundo}*reflect(-V,normal))*(${f0.toFixed(3)}+${f1.toFixed(3)}*pow(max(0.,1.-abs(dot(normal,V))),4.)); }\n#include <opaque_fragment>`); }; return m; };

// ---------- sombra de contato e poça de luz: multiplicam o que está embaixo, numa folha só ----------
const mToque = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.SrcAlphaFactor, uniforms: { uT: U.uT },
  vertexShader: 'varying vec2 u; varying vec3 c; varying float z; void main(){ u=uv; c=color; vec4 v=modelViewMatrix*vec4(position,1.); z=-v.z; gl_Position=projectionMatrix*v; }',
  fragmentShader: 'varying vec2 u; varying vec3 c; varying float z; uniform float uT; void main(){ float d=max(0.,1.-length(u)),k=smoothstep(26.,18.,z); if(c.r>0.){ gl_FragColor=vec4(c*d*d*k*(.94+.06*sin(uT*7.3+c.g*90.)*sin(uT*3.1)),1.); } else gl_FragColor=vec4(vec3(0.),1.-c.b*smoothstep(0.,.75,d)*k); }' });
mToque.userData.mole = 1; mToque.userData.ordem = -3;

// ---------- fio fino: nunca fica menor que um pontinho da tela, só mais transparente ----------
const mFio = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, side: DS, uniforms: {}, vertexShader: 'varying float a; varying vec3 c; void main(){ c=color; vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.),q=projectionMatrix*modelViewMatrix*vec4(position+normal*.05,1.); vec2 s=vec2(1.7778,1.),d=normalize((q.xy/q.w-p.xy/p.w)*s+1e-6); float w=uv.y*projectionMatrix[1][1]/p.w,m=max(w,.00105); a=w/m; p.xy+=vec2(-d.y,d.x)/s*uv.x*m*p.w; gl_Position=p; }', fragmentShader: 'varying float a; varying vec3 c; void main(){ gl_FragColor=vec4(c,a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
mFio.userData.mole = 1; mFio.userData.ordem = -1;

// ---------- chão gasto: terra batida e musgo com a beira falhada, em cima do terreno ----------
let mTerra; const terraDe = () => mTerra ||= (() => { const R = dado(303), n = 256, t = tela(n * 2, (c, w, h) => { for (const [o, tons] of [[0, ['#5a4632', '#6d563d', '#4a3a2a', '#7b664b']], [n, ['#4c5a30', '#5d6c3a', '#3f4c28', '#6f7c48']]]) { for (let i = 0; i < 1500; i++) { const q = R() * TAU, d = R() ** .62 * 112 * (.78 + .22 * sin(q * 5 + o) * sin(q * 3 + 1)), r0 = 2 + R() * 9 * (1 - d / 150); c.globalAlpha = .10 + .5 * (1 - d / 125); c.fillStyle = tons[R() * 4 | 0]; c.beginPath(); c.ellipse(o + n / 2 + sin(q) * d, n / 2 + cos(q) * d, r0, r0 * (.5 + R() * .5), R() * 6, 0, TAU); c.fill(); } for (let i = 0; i < 260; i++) { const q = R() * TAU, d = R() ** .5 * 104; c.globalAlpha = .55; c.fillStyle = o ? (i % 2 ? '#7f8d50' : '#38441f') : i % 2 ? '#8a7558' : '#3a2c1e'; c.fillRect(o + n / 2 + sin(q) * d, n / 2 + cos(q) * d, 1.5 + R() * 2, 1.5 + R() * 2); } } }, null, n); t.generateMipmaps = true;
  const m = new T.MeshStandardMaterial({ color: '#bcb9a8', map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); m.customProgramCacheKey = () => 'terra'; m.userData.mole = 1; m.userData.ordem = -4; return m; })();

export function criaAcabamento({ sim, grupo, r, F, cor, M }) {
  const entre = (a, b) => a + r() * (b - a), kk = new T.Color();
  const folha = (g, m, p, c, us) => { const o = sim(malha(p, us, [0, 1, 2, 0, 2, 3], [].concat(...F(4, () => c))), m, g, false); o.geometry.deleteAttribute('normal'); o.geometry.computeVertexNormals(); return o; };
  const Q = [-1, -1, 1, -1, 1, 1, -1, 1];
  // peça pousada: mancha escura macia embaixo dela
  const pousa = (g, x, y, z, R, f = .62, Rz = R) => folha(g, mToque, [x - R, y + .0015, z + Rz, x + R, y + .0015, z + Rz, x + R, y + .0015, z - Rz, x - R, y + .0015, z - Rz], [0, 0, f], Q);
  // canto comprido (prateleira com parede): escurece da quina para fora. ey, ez: para onde a sombra se abre
  const canto = (g, x0, x1, y, z, ey, ez, f = .6) => folha(g, mToque, ey ? [x0, y, z, x1, y, z, x1, y + ey, z, x0, y + ey, z] : [x0, y, z, x1, y, z, x1, y, z + ez, x0, y, z + ez], [0, 0, f], ey > 0 || ez > 0 && !ey ? [0, 0, 0, 0, 0, 1, 0, 1] : [0, 0, 0, 0, 0, 1, 0, 1]);
  // luz de vela, lanterna ou fogo pintada em cima do tampo (deitada) ou na parede do fundo (em pé)
  const poca = (g, x, y, z, R, f = 1, pe = 0) => { const c = [1.9 * f, .92 * f, .30 * f]; return folha(g, mToque, pe ? [x - R, y - R, z, x + R, y - R, z, x + R, y + R, z, x - R, y + R, z] : [x - R, y + .002, z + R, x + R, y + .002, z + R, x + R, y + .002, z - R, x - R, y + .002, z - R], c, Q); };
  const linha = (g, a, b, R = .0009, c = '#d8cba8') => { kk.set(c); const d = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize(), G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute([...a, ...a, ...b, ...b], 3)); G.setAttribute('normal', new T.Float32BufferAttribute([].concat(...F(4, () => d.toArray())), 3)); G.setAttribute('uv', new T.Float32BufferAttribute([-1, R, 1, R, 1, R, -1, R], 2)); G.setAttribute('color', new T.Float32BufferAttribute([].concat(...F(4, () => [kk.r * .5, kk.g * .5, kk.b * .5])), 3)); G.setIndex([0, 1, 2, 0, 2, 3]); return sim(G, mFio, g, false); };

  // ---------- frascos: doze perfis, com rolha, lacre, pano ou bola de vidro, e rótulo gasto ----------
  const PERFIL = {
    balao: { p: [[.004, 0], [.040, .002], [.066, .022], [.076, .052], [.066, .084], [.038, .106], [.021, .122], [.019, .165], [.026, .172], [.025, .180], [.017, .180]], n: .104 },
    botica: { p: [[.004, 0], [.044, .002], [.050, .010], [.050, .100], [.046, .118], [.026, .134], [.024, .152], [.032, .158], [.031, .168], [.022, .168]], n: .117, r: [.0508, .024, .088] },
    cone: { p: [[.004, 0], [.066, .002], [.073, .010], [.060, .044], [.034, .108], [.021, .134], [.020, .164], [.029, .172], [.027, .178], [.018, .178]], n: .108 },
    cabaca: { p: [[.004, 0], [.044, .002], [.062, .022], [.064, .042], [.048, .070], [.030, .084], [.034, .098], [.040, .112], [.032, .130], [.019, .144], [.018, .176], [.025, .182], [.017, .186]], n: .121 },
    fina: { p: [[.004, 0], [.026, .002], [.030, .010], [.030, .130], [.026, .152], [.013, .176], [.012, .225], [.019, .231], [.018, .239], [.011, .239]], n: .152, r: [.0308, .040, .110] },
    quadrada: { p: [[.004, 0], [.046, .002], [.052, .010], [.052, .100], [.047, .114], [.024, .124], [.019, .146], [.027, .152], [.026, .162], [.017, .162]], n: .108, lados: 4 },
    facetada: { p: [[.004, 0], [.040, .002], [.058, .016], [.062, .052], [.050, .082], [.024, .100], [.021, .128], [.030, .136], [.028, .144], [.018, .144]], n: .088, lados: 7 },
    torta: { p: [[.004, 0], [.042, .002], [.064, .024], [.066, .050], [.046, .088], [.024, .120], [.017, .160], [.016, .196], [.022, .203], [.014, .206]], n: .104, torto: 1 },
    larga: { p: [[.004, 0], [.056, .002], [.066, .012], [.068, .060], [.060, .080], [.050, .088], [.054, .096], [.053, .104], [.044, .104]], n: .084, r: [.0692, .016, .056], tampa: 'pano' },
    ampola: { p: [[.003, 0], [.020, .003], [.032, .020], [.034, .034], [.024, .056], [.011, .078], [.009, .104], [.014, .109], [.009, .112]], n: .064 },
    moringa: { p: [[.004, 0], [.048, .002], [.074, .022], [.078, .050], [.062, .084], [.030, .110], [.020, .128], [.019, .156], [.027, .163], [.017, .168]], n: .096, alca: 1 },
    tubo: { p: [[.003, 0], [.010, .003], [.0135, .012], [.0135, .120], [.018, .124], [.012, .126]], n: .104 },
  };
  const TIPO = Object.keys(PERFIL), JOIA = { ambar: '#c8741c', esmeralda: '#2c8a50', safira: '#2f66a6', violeta: '#74449a', rubi: '#a23434', leite: '#b9b394' }, feitas = new Map();
  const formaDe = (t, c, fina) => { const k = t + c + fina; if (feitas.has(k)) return feitas.get(k); const D = PERFIL[t], ns = D.lados ? D.lados * (fina ? 4 : 2) : t === 'tubo' || t === 'ampola' ? 9 : fina ? 18 : 11, pts = new T.SplineCurve(V2(D.p)).getPoints(round(D.p.length * (fina ? 1.9 : 1.15))).map(q => new T.Vector2(max(.002, q.x), max(0, q.y))), g = new T.LatheGeometry(pts, ns), p = g.attributes.position;
    if (D.lados) { for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), a = Math.atan2(x, z) + PI / D.lados, w = TAU / D.lados, b = ((a % w) + w) % w - w / 2, f = 1 + (min(D.lados < 5 ? 1.02 : 1.10, cos(w / 2) / cos(b) * 1.14) - 1) * T.MathUtils.smoothstep(hypot(x, z), .026, .044); p.setXYZ(i, x * f, y, z * f); } g.computeVertexNormals(); }
    g.rotateY(PI); if (D.torto) for (let i = 0; i < p.count; i++) { const y = p.getY(i), d = max(0, y - .07); p.setX(i, p.getX(i) + d * d * 3.2 - d * d * d * 9); }
    /* largura do frasco na altura do líquido */ const j = D.p.findIndex(q => q[1] > D.n), [A, B] = [D.p[j - 1], D.p[j]], boca = (A[0] + (B[0] - A[0]) * (D.n - A[1]) / (B[1] - A[1])) * (D.lados ? 1.06 : 1); const l = [envidra(g, JOIA[c] || c, D.n, boca)]; if (D.alca) l.push(envidra(galho([[.026, .146, 0], [.070, .150, 0], [.092, .112, 0], [.074, .070, 0]], .0062, .0050, 6, fina ? 10 : 6), JOIA[c] || c, -1)); if (D.alca) { const u = l[1].attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, .006, 1); } const G = l.length > 1 ? mergeGeometries(l) : l[0]; feitas.set(k, G); return G; };
  // folha de rótulos: pergaminho manchado, beira rasgada e um desenho por quadro
  let mRot; const rotulos = () => mRot ||= (() => { const R = dado(77), m = new T.MeshStandardMaterial({ side: DS, roughness: 1, alphaTest: .5, map: tela(512, (c, w, h) => { for (let i = 0; i < 8; i++) { const x = i % 4 * 128, y = (i >> 2) * 128; c.save(); c.translate(x, y); c.beginPath(); for (let k = 0; k <= 40; k++) { const q = k / 40 * 4, s = q | 0, f = q - s, e = 7 + R() * 5 + (R() > .9 ? 8 : 0), a = 8 + f * 112, [X, Y] = [[a, e], [128 - e, a], [128 - a, 128 - e], [e, 128 - a]][s % 4]; k ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); c.clip(); c.fillStyle = ['#cdb98a', '#c2ab7a', '#d2c29a', '#b89f70'][i % 4]; c.fillRect(0, 0, 128, 128); for (let k = 0; k < 60; k++) { c.fillStyle = `rgba(${R() > .5 ? '90,55,25' : '240,225,185'},${.04 + R() * .10})`; c.beginPath(); c.arc(R() * 128, R() * 128, 4 + R() * 22, 0, TAU); c.fill(); } c.strokeStyle = 'rgba(70,40,18,.55)'; c.lineWidth = 2; c.strokeRect(17, 17, 94, 94);
    c.strokeStyle = c.fillStyle = 'rgba(58,32,16,.88)'; c.lineWidth = 4; c.lineCap = 'round'; c.translate(64, 50); const L = (...p) => { c.beginPath(); p.forEach((q, j) => j ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); }, O = (X, Y, q, a = 0, b = TAU) => { c.beginPath(); c.arc(X, Y, q, a, b); };
    [() => { O(0, 0, 18, .6, 5.2); c.stroke(); O(9, 0, 13, 1.1, 5.2); c.stroke(); }, () => { O(0, 0, 9); c.fill(); for (let k = 0; k < 8; k++) L([sin(k * PI / 4) * 14, cos(k * PI / 4) * 14], [sin(k * PI / 4) * 22, cos(k * PI / 4) * 22]); }, () => { c.beginPath(); c.moveTo(0, 22); c.quadraticCurveTo(-22, 0, 0, -22); c.quadraticCurveTo(22, 0, 0, 22); c.stroke(); L([0, 24], [0, -12]); }, () => { c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(24, 6, 14, 22, 0, 22); c.bezierCurveTo(-14, 22, -24, 6, 0, -22); c.fill(); }, () => { for (let k = 0; k < 3; k++) L([sin(k * PI / 3) * 20, cos(k * PI / 3) * 20], [-sin(k * PI / 3) * 20, -cos(k * PI / 3) * 20]); }, () => { L([-18, 16], [0, -20], [18, 16], [-18, 16]); O(0, 5, 5); c.fill(); }, () => { c.beginPath(); c.moveTo(-22, 0); c.quadraticCurveTo(0, -20, 22, 0); c.quadraticCurveTo(0, 20, -22, 0); c.stroke(); O(0, 0, 6); c.fill(); }, () => { c.beginPath(); c.moveTo(-4, 22); c.bezierCurveTo(-26, 8, 22, 0, 0, -22); c.stroke(); O(0, 4, 21, 3.6, 5.6); c.stroke(); }][i]();
    c.lineWidth = 2.4; for (let j = 0; j < 2; j++) { c.beginPath(); for (let k = 0; k <= 16; k++) c.lineTo(-34 + k * 4.2, 36 + j * 12 + (R() - .5) * 6); c.stroke(); } c.restore(); } }, null, 256) }); m.customProgramCacheKey = () => 'rotulo'; m.userData.mole = 1; return m; })();
  const rotulo = (g, R, y0, y1, i, giro = 0, larg = 1.5) => { const x = i % 4 / 4, y = 1 - (i >> 2) / 2, o = sim(pano(6, 2, (u, v) => { const a = (u - .5) * larg + giro, e = R + (v > .9 && u > .8 ? .003 : .0007); return [sin(a) * e, y1 + (y0 - y1) * v, cos(a) * e]; }), rotulos(), g, false), q = o.geometry.attributes.uv; for (let k = 0; k < q.count; k++) q.setXY(k, x + q.getX(k) / 4, y - .5 + q.getY(k) / 2); return o; };
  // um frasco pousado. tampa: rolha, lacre, pano, bola ou nada
  const frasco = (g, t, x, y, z, c, { e = 1, tampa, rot = -1, fina = 1, giro = entre(-.5, .5), sombra = 1 } = {}) => { const D = PERFIL[t], q = grupo(g, x, y, z, giro), H = D.p.at(-1)[1], b = D.p.at(-1)[0], K = tampa || D.tampa || 'rolha', X = D.torto ? (d => d * d * 3.2 - d * d * d * 9)(H - .07) : 0; q.scale.setScalar(e); sim(formaDe(t, c, fina), mVidro, q, false);
    if (K === 'rolha' || K === 'lacre') { const h = entre(.018, .032); sim(new T.CylinderGeometry(b * 1.16, b * .92, h + .012, fina ? 9 : 6), cor(['#a9814f', '#96703f', '#b7925e'][r() * 3 | 0]), q, false, X, H + h / 2 - .008, 0).rotation.set(entre(-.08, .08), 0, entre(-.08, .08) - (D.torto ? .35 : 0)); if (K === 'lacre') { const L = verniz(['#6e2a24', '#5a3a62', '#3f5a48'][r() * 3 | 0]); sim(new T.LatheGeometry(V2([[b * 1.45, -.010], [b * 1.55, -.002], [b * 1.35, .012], [b * 1.2, h + .004], [b * .7, h + .009], [.001, h + .009]]), 10), L, q, false, X, H, 0); for (const a of [.4, 2.3, 4.4]) sim(new T.CapsuleGeometry(.0038, entre(.008, .026), 2, 5), L, q, false, X + sin(a) * b * 1.5, H - entre(.012, .020), cos(a) * b * 1.5); } }
    if (K === 'pano') { const c1 = cor(['#a89468', '#8a5a4a', '#74805c'][r() * 3 | 0]), R = b * 1.22; c1.side = DS; sim(pano(18, 5, (u, v) => { const a = u * TAU, f = v < .4 ? v / .4 : 1, w = max(0, v - .55) / .45; return [sin(a) * (R * f + w * (.012 + .007 * sin(a * 7))), H + .010 * (1 - f * f) + .002 - max(0, v - .4) * .055, cos(a) * (R * f + w * (.012 + .007 * sin(a * 7)))]; }), M.corDS(['#a89468', '#8a5a4a', '#74805c'][r() * 3 | 0]), q, false); sim(new T.TorusGeometry(R * 1.02, .0026, 4, 14).rotateX(PI / 2), cor('#6b4f30'), q, false, 0, H - .012, 0); }
    if (K === 'bola') sim(envidra(new T.SphereGeometry(b * 1.35, 10, 8), JOIA[c] || c, -1), mVidro, q, false, X, H + b * 1.05, 0);
    if (rot >= 0) { if (D.r) rotulo(q, ...D.r, rot % 8, -giro * .6); else { /* sem parede reta, o rótulo vai pendurado no gargalo */ const s = grupo(q, 0, 0, 0, -giro * .6), R0 = max(...D.p.map(v => v[0])) + .004; linha(s, [b * .8, H - .022, 0], [.004, H * .62, R0], .0012, '#a78b5c'); linha(s, [-b * .8, H - .022, 0], [.004, H * .62, R0], .0012, '#a78b5c'); const o = rotulo(s, .001, 0, .042, rot % 8, 0, .001), p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const u = i % 7 / 6 - .5, v = (i / 7 | 0) / 2; p.setXYZ(i, .004 + u * .042, H * .62 - v * .044, R0 + .001 + abs(u) * .004); } o.geometry.computeVertexNormals(); } }
    if (sombra) pousa(g, x, y, z, max(...D.p.slice(0, 5).map(v => v[0])) * e * 1.75, .72); return q; };
  // suporte de ferro: argola em três pernas, com o frasco em cima e a vela embaixo
  const suporte = (g, x, y, z, c, e = 1) => { const q = grupo(g, x, y, z, .3); q.scale.setScalar(e); sim(new T.TorusGeometry(.046, .0042, 5, 18).rotateX(PI / 2), M.ferro, q, false, 0, .150, 0); F(3, i => { const a = i / 3 * TAU; sim(galho([[sin(a) * .046, .150, cos(a) * .046], [sin(a) * .058, .08, cos(a) * .058], [sin(a) * .070, .006, cos(a) * .070], [sin(a) * .084, .004, cos(a) * .084]], .0042, .0036, 5, 8), M.ferro, q, false); }); frasco(q, 'balao', 0, .128, 0, c, { tampa: 'nada', sombra: 0 }); pousa(g, x, y, z, .11 * e, .55); return q; };
  // estante de ferro com tubos
  const tubos = (g, x, y, z, cs, giro = 0) => { const q = grupo(g, x, y, z, giro), L = cs.length * .042 + .03; for (const s of [-1, 1]) { sim(galho([[s * L / 2, 0, .034], [s * L / 2, .10, .012], [s * L / 2, .128, 0], [s * L / 2, .10, -.012], [s * L / 2, 0, -.034]], .0038, .0038, 5, 10), M.ferro, q, false); } for (const h of [.034, .098]) for (const d of [-.0165, .0165]) sim(new T.CylinderGeometry(.0026, .0026, L, 5).rotateZ(PI / 2), M.ferro, q, false, 0, h, d); cs.forEach((c, i) => frasco(q, 'tubo', (i - (cs.length - 1) / 2) * .042, .014, 0, c, { sombra: 0, giro: 0 })); pousa(q, 0, 0, 0, L * .62, .5, .055); return q; };

  // remendo de chão: segue o terreno. tipo 0 terra, 1 musgo. W leva a peça ao mundo; y0 é a altura da barraca
  const remendo = (g, W, y0, x, z, R, tipo = 0, f = 1) => { const n = 6, a = r() * TAU, o = sim(pano(n, n, (u, v) => { const X = x + (u - .5) * 2 * R * cos(a) - (v - .5) * 2 * R * sin(a), Z = z + (u - .5) * 2 * R * sin(a) + (v - .5) * 2 * R * cos(a), w = W(X, 0, Z); return [X, altura(w.x, w.z) - y0 + .014, Z]; }), terraDe(), g, false), q = o.geometry.attributes.uv, N = o.geometry.attributes.normal; for (let i = 0; i < q.count; i++) q.setX(i, (q.getX(i) + tipo) / 2); for (let i = 0; i < N.count; i++) if (N.getY(i) < 0) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); o.material.side = DS; return o; };
  // pedrinhas e folhas caídas em volta de um ponto
  const seixos = (g, W, y0, x, z, R0, R1, n) => F(n, () => { const a = r() * TAU, d = entre(R0, R1), X = x + sin(a) * d, Z = z + cos(a) * d, w = W(X, 0, Z), e = entre(.014, .036), o = sim(new T.IcosahedronGeometry(e, 0), cor(['#8b857a', '#777168', '#99907f', '#6c6a5c'][r() * 4 | 0]), g, false, X, altura(w.x, w.z) - y0 + e * .25, Z); o.scale.set(1.2, .6, .9); o.rotation.y = a; });
  const caidas = (W, y0, x, z, R0, R1, n, cs = ['#8a6234', '#9c7a3c', '#74502c', '#6f6a35']) => F(n, i => { const a = r() * TAU, d = entre(R0, R1), X = x + sin(a) * d, Z = z + cos(a) * d, w = W(X, 0, Z); return [X, altura(w.x, w.z) - y0 + .018 + r() * .012, Z, entre(.032, .062), r() * 6, entre(-1.75, -1.40), cs[i % cs.length]]; });
  return { pousa, canto, poca, linha, frasco, suporte, tubos, rotulo, remendo, seixos, caidas, verniz, TIPO, JOIA };
}
