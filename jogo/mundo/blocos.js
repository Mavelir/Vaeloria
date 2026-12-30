// Mundo aberto em blocos: nascem perto da Mavelir e somem longe (streaming), com
// frustum culling (por bloco), occlusion culling (consulta à placa de vídeo) e LOD com troca suave.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LADO, S, dado, ruido, altura, noCaminho, livre, ocupa } from './terreno.js';
import { beira, noRiacho, RIACHO, LAGUINHO } from './morro.js';
import { CAMADA, relevo, sssFolha } from '../efeitos.js';
import { texChao, pinta, amassa } from './pintura.js';
import { samambaia, margaridas } from './plantas.js';
import { atlas, daMata, folhagem, VENTO, DETALHE } from './arvores.js';
import { texTronco } from '../abertura/bosque.js';
import { texRelva } from './grama.js';
import { flor, matFlor } from './flores.js';
import { texRocha, GLSL_ROCHA } from './pedras.js';
export const BLOCO = 32, LOD = [24, 62, 150], ALCANCE = 150, FIM = 140; // antes do último bloco, chão e árvores se desfazem na névoa
export const U = { uT: { value: 0 }, uJog: { value: new T.Vector3() }, uAlt: { value: null }, uOlho: { value: new T.Vector3() } };

// vento, folhas soltas que acompanham a personagem e troca de LOD pontilhada
export function vida(mat, op = {}) {
  mat.customProgramCacheKey = () => 'vida' + JSON.stringify(op);
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); const [a, b] = op.lod || [0, 0];
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT; uniform vec3 uJog,uOlho; uniform sampler2D uAlt; varying float vLonge; ${op.solta ? 'attribute vec4 aG;' : ''}${op.solta ? 'attribute vec3 aC;' : ''} ${op.arv ? 'attribute vec4 aV;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 raizI=vec3(0.);
      #ifdef USE_INSTANCING
        raizI=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;
      #endif
      vLonge=distance(raizI.xz,uOlho.xz);
      ${op.arv ? VENTO : ''}
      ${op.vento ? `{ float f=uT*1.5+raizI.x*.35+raizI.z*.27; float q=${op.vento.toFixed(3)}*smoothstep(${(op.pe || 0).toFixed(2)},${((op.pe || 0) + (op.topo || 5)).toFixed(2)},position.y); transformed.x+=sin(f+position.y*.5)*q; transformed.z+=cos(f*.8+position.x)*q*.7; }` : ''}
      ${op.solta ? `{ const float L=46.; vec2 rel=mod(aG.xy-uJog.xz+L*.5,L)-L*.5,w=uJog.xz+rel; vec4 t=texture2D(uAlt,w/${LADO.toFixed(1)}+.5); float q=fract(aG.w*17.3),e=aG.z*step(q,t.b)*(1.-smoothstep(L*.34,L*.5,length(rel))); float a=aG.w; vec3 p=position*e; ${op.solta === 'cai' ? 'float k=fract(q*9.7+uT*(.05+.03*q)); a+=uT*(.7+q); float b=uT*(1.5+q)+q*40.; p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz; p.y+=6.5*(1.-k); p.xz+=vec2(sin(uT*.8+q*30.),cos(uT*.6+q*50.))*.5*(1.-k); { float pt=smoothstep(.7,2.,distance(vec3(w.x,t.r+6.5*(1.-k),w.y),uOlho)); p=mix(vec3(0.,-9.,0.),p,step(.35,pt)); }' : 'float b=(q-.5)*.5; p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz; p.y=max(p.y,0.)+.015;'} float c=cos(a),n=sin(a); p.xz=mat2(c,n,-n,c)*p.xz; transformed=vec3(w.x,t.r,w.y)+p; vColor*=aC; }` : ''}`);
    if (op.lod) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLonge;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); ${b ? `if(r<smoothstep(${(b - 4).toFixed(1)},${(b + 4).toFixed(1)},vLonge)) discard;` : ''} ${a ? `if(r>=smoothstep(${(a - 4).toFixed(1)},${(a + 4).toFixed(1)},vLonge)) discard;` : ''} }`);
    if (op.arv) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      float folhaV=step(vMapUv.x,.5); { vec2 tx=vMapUv*1024.,dx=dFdx(tx),dy=dFdy(tx); diffuseColor.a*=1.+.28*max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))); } /* de longe a copa não rareia */ ${op.det ? 'float pertoC=0.; vec2 detUv,detN=vec2(0.); ' + DETALHE : ''}`);
    if (op.det) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', T.ShaderChunk.normal_fragment_maps.replaceAll('mapN.xy *= normalScale;', 'mapN.xy *= normalScale; mapN.xy += detN * 1.1;'));
    if (op.folha) sssFolha(s); if (op.folha && op.arv) s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb*vec3(.95,1.08,.40)', 'diffuseColor.rgb*folhaV*vec3(.95,1.08,.40)');
    if (op.folha) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
  };
  return mat;
}

// folhas e casca no mesmo desenho; perto tem relevo, longe não precisa
export const matArvore = (op = {}, relevo = true) => { const { map, normalMap } = atlas(), m = vida(new T.MeshStandardMaterial({ map, normalMap: relevo ? normalMap : null, vertexColors: true, alphaTest: .42, side: T.DoubleSide, roughness: .92 }), { arv: 1, folha: 1, ...(relevo && { det: 1 }), ...op }); m.userData.arv = 1; return m; };
let mSom; export const sombraArvore = () => mSom ||= vida(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: atlas().map, alphaTest: .42 }), { arv: 1 }); // a sombra balança junto

// Occlusion culling: desenha uma caixa invisível e pergunta à placa se algum ponto dela apareceu.
// A resposta chega um ou dois quadros depois. Para nada piscar nas quinas, a caixa cresce conforme a câmera anda
// e a resposta só vale enquanto a câmera não passou do que essa folga cobre.
const caixaG = new T.BoxGeometry(1, 1, 1), fru = new T.Frustum(), mFru = new T.Matrix4(), caixaM = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide });
export class Oclusao {
  constructor(render, cena) { this.gl = render.getContext(); this.ok = !!this.gl.createQuery; this.cena = cena; this.l = new Set(); this.ligada = true; }
  vigia(alvo, caixa, perto = 34) {
    const gl = this.gl, m = new T.Mesh(caixaG, caixaM); caixa.getSize(m.scale); caixa.getCenter(m.position); m.renderOrder = 50; m.layers.set(CAMADA.caixas); const v = { alvo, m, caixa, perto, q: null, espera: false, visto: 0, tapado: false, folga: 0, vale: null, tam: m.scale.clone(), raio: m.scale.length() / 2, p: new T.Vector3(), g: new T.Quaternion(), pp: new T.Vector3(), gp: new T.Quaternion(), fp: 0 };
    m.onBeforeRender = (r, c, cam) => { this.cam = cam; v.visto = this.quadro; if (this.ok && !v.espera) { v.q ||= gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, v.q); v.abre = true; v.pp.copy(cam.position); v.gp.copy(cam.quaternion); v.fp = v.folga; } }; m.onAfterRender = () => { if (v.abre) { gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); v.abre = false; v.espera = true; } };
    this.cena.add(m); this.l.add(v); return v;
  }
  larga(v) { this.cena.remove(v.m); if (v.q) this.gl.deleteQuery(v.q); this.l.delete(v); }
  anima(olho) {
    const gl = this.gl, ant = this.quadro || 0, cam = this.cam, PERTO = 3; this.quadro = ant + 1; // PERTO: a quina mais próxima que pode tapar a vista
    this.passo = Math.max((this.passo || 0) * .55, this.olhoA ? Math.min(1.2, this.olhoA.distanceTo(olho)) : 0); (this.olhoA ||= new T.Vector3()).copy(olho);
    if (cam) { cam.updateMatrixWorld(); fru.setFromProjectionMatrix(mFru.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); }
    for (const v of this.l) {
      if (v.espera && gl.getQueryParameter(v.q, gl.QUERY_RESULT_AVAILABLE)) { v.tapado = !gl.getQueryParameter(v.q, gl.QUERY_RESULT); v.espera = false; v.p.copy(v.pp); v.g.copy(v.gp); v.vale = v.fp; }
      const d = v.caixa.distanceToPoint(olho); v.m.visible = v.ligado !== false; v.folga = this.passo < .004 ? 0 : Math.min(24, this.passo * 2.6 * (d + v.raio) / PERTO); v.m.scale.copy(v.tam).addScalar(v.folga * 2);
      if (!this.ligada || v.visto < ant || d < v.perto + v.folga) v.tapado = false;
      else if (v.tapado && cam) { if (v.p.distanceTo(olho) * (d + v.raio) / PERTO > v.vale + .02) v.tapado = false; /* andou mais do que a folga cobre */
        else if (v.g.angleTo(cam.quaternion) > .003) for (let i = 0; i < 4; i++) if (fru.planes[i].distanceToPoint(v.m.position) < v.raio + v.folga) { v.tapado = false; break; } /* girou, e parte dela estava fora da tela */ }
    }
  }
}

export function criaBlocos(cena, oclusao, mPedra) {
  const blocos = new Map(), o = new T.Object3D(), cor = new T.Color(), chao = texChao(); chao.repeat.set(12, 12);
  const mArv = [[0, LOD[0]], [LOD[0], LOD[1]], [LOD[1], FIM]].map((lod, i) => matArvore({ lod }, !i));
  const mTerra = new T.MeshStandardMaterial({ vertexColors: true, map: chao, normalMap: relevo(chao, 2.2), roughness: 1 }), mFlor = vida(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .7 }), { vento: .05, topo: .5, folha: 1, lod: [0, 48] });
  const relva = texRelva(); mTerra.customProgramCacheKey = () => 'terra'; mTerra.onBeforeCompile = s => { s.uniforms.uRelva = { value: relva }; s.uniforms.uRocha = { value: texRocha() }; s.uniforms.uT = U.uT; s.uniforms.uOlho = U.uOlho; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW; varying vec3 vP3,vN3;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xz; vP3=position; vN3=normal;'); // ruído procedural: manchas, terra remexida e sombra de nuvem passando
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP3,vN3; vec3 inclina; float ing;${GLSL_ROCHA}\nvarying vec2 vW; uniform float uT; uniform sampler2D uRelva; uniform vec3 uOlho; float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float ate(vec2 p,vec2 a,vec2 b){ vec2 k=p-a,q=b-a; return length(k-q*clamp(dot(k,q)/dot(q,q),0.,1.)); }
      vec3 seixo(vec2 p){ vec2 i=floor(p),f=fract(p); float m=9.,n=9.,id=0.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y),c=i+g; vec2 k=g+.5+(vec2(hh(c),hh(c+5.7))-.5)*.7-f; float a=hh(c+9.1)*3.14; k=mat2(cos(a),sin(a),-sin(a),cos(a))*k; k.y*=1.35; float d=length(k); if(d<m){ n=m; m=d; id=hh(c+2.3); } else n=min(n,d); } return vec3(smoothstep(.02,.12,n-m)*smoothstep(.66,.54,m),sqrt(max(0.,1.-m*m*2.2)),id); } /* x: é pedra, y: altura, z: qual */ float rr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y); }`).replace('#include <clipping_planes_fragment>', `{ float d=distance(vW,uOlho.xz); if(d>112.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<smoothstep(112.,146.,d)) discard; }`).replace('#include <color_fragment>', `#include <color_fragment>\n{ float a=rr(vW*.75)*.5+rr(vW*2.1+7.)*.3+rr(vW*6.3)*.2; diffuseColor.rgb*=.74+a*.52; float te=smoothstep(.0,.12,diffuseColor.r-diffuseColor.g); { float re=(texture2D(uRelva,vW*.8).r*.72+texture2D(uRelva,mat2(.8,.6,-.6,.8)*vW*.47).r*.28)/${relva.userData.media.toFixed(3)}; { vec3 nl=normalize(vN3); float la=smoothstep(.88,.70,nl.y); if(la>0.){ float px=nl.x*nl.x/(nl.x*nl.x+nl.z*nl.z+.0001); re=mix(re,mix(texture2D(uRelva,vec2(vW.x,vP3.y)*.8).r,texture2D(uRelva,vec2(vW.y,vP3.y)*.8).r,px)/${relva.userData.media.toFixed(3)},la); } } /* na ladeira o desenho não estica */ diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.42,.50,.42),vec3(1.58,1.50,1.42),clamp((re-1.)*.85+.5,0.,1.)),(1.-te)*.95); } /* folhinhas pintadas */ diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.1,.92),te*smoothstep(.62,.72,rr(vW*4.7+3.))*.55); { vec3 N=normalize(vN3); ing=smoothstep(.86,.68,max(N.y,abs(normalize(cross(dFdx(vP3),dFdy(vP3))).y))+(a-.5)*.16); inclina=vec3(0.); if(ing>0.){ vec3 dx=dFdx(vP3),dy=dFdy(vP3),g2; vec3 w=lados(N); vec2 q=rocha3(vP3,dx,dy,w,.42,inclina),q2=rocha3(vP3.zxy+3.7,dx.zxy,dy.zxy,w.zxy,1.93,g2); inclina+=g2.yzx; float h=q.x*.55+q2.x*.45; float cam=vP3.y*1.9+(rr(vW*1.3)-.5)*1.5+(q.x-.5)*1.3,ff=abs(fract(cam)-.5); float sul=smoothstep(.20,.5,ff)*smoothstep(.25,.6,rr(vW*2.+vP3.y)); inclina.y+=(fract(cam)-.5)*.9*smoothstep(.5,.38,ff); vec3 pd=mix(vec3(.105,.083,.060),vec3(.385,.315,.235),smoothstep(.25,.75,h))*(1.-.5*sul)*mix(vec3(.84,.92,1.04),vec3(1.1,1.,.86),q.y); pd=mix(pd,mix(vec3(.045,.065,.018),vec3(.15,.19,.06),h),smoothstep(.74,.96,N.y+(q.y-.5)*.75+inclina.y*.12)*.8); diffuseColor.rgb=mix(diffuseColor.rgb,pd,ing); } } if(vW.x<-1.&&vW.x>-8.&&vW.y>6.&&vW.y<19.6){ float d=distance(vW,vec2(${LAGUINHO.x.toFixed(2)},${LAGUINHO.z.toFixed(2)}))-${LAGUINHO.r.toFixed(2)}; ${RIACHO.slice(1).map((b, i) => 'd=min(d,ate(vW,vec2(' + RIACHO[i].map(v => v.toFixed(2)) + '),vec2(' + b.map(v => v.toFixed(2)) + '))-.55);').join(' ')} float lei=smoothstep(.16,-.02,d+(rr(vW*5.)-.5)*.22); if(lei>0.){ // leito: seixos e terra molhada
        vec3 g=seixo(vW*4.6),p=seixo(vW*11.+3.); vec3 ch=mix(vec3(.045,.032,.018),vec3(.095,.068,.040),rr(vW*9.)); vec3 k1=mix(mix(vec3(.10,.095,.080),vec3(.205,.175,.130),fract(g.z*7.)),mix(vec3(.13,.080,.050),vec3(.085,.095,.075),fract(g.z*13.)),step(.6,fract(g.z*3.7))),k2=mix(vec3(.075,.062,.048),vec3(.17,.14,.105),p.z); ch=mix(ch,k2*(.35+.75*p.y),p.x); ch=mix(ch*(1.-.45*smoothstep(.85,.55,1.-g.y)),k1*(.25+.95*g.y)*(.8+.4*rr(vW*31.)),g.x*step(.30,g.z)); diffuseColor.rgb=mix(diffuseColor.rgb,ch,lei); } } float n=rr(vW*.028+uT*vec2(.022,.013))*.65+rr(vW*.07+uT*.03)*.35; diffuseColor.rgb*=1.-.24*smoothstep(.52,.68,n); }`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(ing>0.) normal=normalize(mix(normal,normalize(vNormal)+(viewMatrix*vec4(inclina*1.2,0.)).xyz,ing));'); };
  const arv = daMata();
  const arb = folhagem([[0, .42, 0, .56], [.48, .32, .2, .42], [-.42, .33, -.1, .44], [.05, .3, -.42, .4]], 15, .56, 77, [[1, 1], [3, 1.6]]), mArb = [[0, LOD[0]], [LOD[0], LOD[1]]].map((lod, i) => matArvore({ lod }, !i));
  const pedra = [2, 0].map(d => amassa(new T.IcosahedronGeometry(.6, d), .7));

  // chão da mata: samambaias e troncos caídos
  const feto = samambaia(), tufo = margaridas(), tx = texTronco(128, 256), mTronco = new T.MeshStandardMaterial({ ...tx, vertexColors: true, roughness: 1 }), caido = (() => { const g = new T.CylinderGeometry(.2, .27, 2.6, 12, 8).rotateZ(1.571), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 1 + (ruido(x * 3 + 5, p.getY(i) * 6 + p.getZ(i) * 6) - .5) * .35; p.setXYZ(i, x, p.getY(i) * k + Math.sin(x * 1.4) * .05, p.getZ(i) * k + Math.sin(x) * .1); u.setXY(i, u.getX(i) * 2, u.getY(i) * 1.4); } const a = new T.Color('#b9a28a'), b = new T.Color('#7f9148'); return pinta(g, (c, x, y, z, i) => c.copy(a).lerp(b, S(.2, .8, n.getY(i) + (ruido(x * 3, z * 5 + 4) - .5) * .8))); })();
  const mMata = [[0, 13], [13, 48]].map((lod, i) => matFlor({ vento: .05, topo: .5, lod }, !i)), tons = ['#f3ede2', '#cf8fa0', '#d9b45a', '#9a8bbf', '#c97a56'];
  const v1 = new T.Color('#5d7f35'), v2 = new T.Color('#86a048'), terra = new T.Color('#a07f54'), areia = new T.Color('#b5a273'), rocha = new T.Color('#7e7c70'), frio = new T.Color('#4f6b66'), leito = new T.Color('#86683f');
  function chaoG(x0, z0, n) { // quadrado do terreno, com saia para não abrir frestas entre níveis
    const p = [], nn = [], u = [], c = [], id = [], m = n + 3, e = 1; for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) { const a = Math.min(n, Math.max(0, i)), b = Math.min(n, Math.max(0, j)), x = x0 + a / n * BLOCO, z = z0 + b / n * BLOCO, h = altura(x, z), dx = altura(x + e, z) - altura(x - e, z), dz = altura(x, z + e) - altura(x, z - e), l = Math.hypot(dx, 2 * e, dz), ny = 2 * e / l; p.push(x, h - (a !== i || b !== j ? 1.6 : 0), z); nn.push(-dx / l, ny, -dz / l); u.push(a / n, b / n); cor.lerpColors(v1, v2, ruido(x * .16, z * .16)); cor.lerp(frio, S(26, 8, Math.hypot(x - 8, z + 128)) * .8); cor.lerp(terra, S(1.9, .7, noCaminho(x, z)) * .92); if (ny < .84) { const a1 = altura(x + .3, z) - altura(x - .3, z), a2 = altura(x, z + .3) - altura(x, z - .3); cor.lerp(rocha, S(.84, .64, Math.max(ny, .6 / Math.hypot(a1, .6, a2)))); } cor.lerp(areia, S(.35, -.1, h)); if (x < 0 && x > -9 && z > 5 && z < 20) cor.lerp(leito, S(.5, .05, noRiacho(x, z)) * .95); c.push(cor.r, cor.g, cor.b); }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const k = j * m + i; id.push(k, k + m, k + 1, k + 1, k + m, k + m + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(id); return g;
  }
  function nasce(i, j) {
    const r = dado(i * 7349 + j * 9151 + 77), x0 = i * BLOCO, z0 = j * BLOCO, g = new T.Group(), solidos = [], niveis = [[], [], []], b = { i, j, g, solidos, niveis, cx: x0 + BLOCO / 2, cz: z0 + BLOCO / 2 }, malha = (geo, m, l, ns, f, sombra) => { if (!l.length) return; const k = new T.InstancedMesh(geo, m, l.length); l.forEach((a, q) => { f(a); o.updateMatrix(); k.setMatrixAt(q, o.matrix); if (a.cor) k.setColorAt(q, a.cor); }); k.computeBoundingSphere(); k.castShadow = sombra; k.receiveShadow = true; if (sombra && m.userData.arv) k.customDepthMaterial = sombraArvore(); g.add(k); ns.forEach(n => niveis[n].push(k)); };
    (Math.abs(i + .5) < 1 && Math.abs(j + .5) < 1 ? [56, 40, 16] : [32, 12, 5]).forEach((n, k) => { const t = new T.Mesh(chaoG(x0, z0, n), mTerra); t.receiveShadow = true; t.userData.chao = 1; g.add(t); niveis[k].push(t); }); let min = 99, max = -99; { const p = niveis[1][0].geometry.attributes.position; for (let k = 0; k < p.count; k++) { min = Math.min(min, p.getY(k)); max = Math.max(max, p.getY(k)); } }
    const ts = [r() * 3 | 0, r() * 3 | 0], la = [[], [], []], lb = [], lp = [], lf = [], ls = [], lt = [], lg = [];
    for (let a = 0; a < 6; a++) for (let c = 0; c < 6; c++) { const x = x0 + (a + r()) * BLOCO / 6, z = z0 + (c + r()) * BLOCO / 6, d = Math.hypot(x, z), s = r(), mata = .1 + S(.34, .6, ruido(x * .021 + 3, z * .021 + 8)) * .62 + S(185, 200, d) * .3, y = altura(x, z), t = r(), e = .85 + r() * .8, gi = r() * 6.28; if (d > 236 || !livre(x, z) || noCaminho(x, z) < 2.9 || y < .1) continue; if (s < mata) { la[ts[t > .7 ? 1 : 0]].push({ x, y: y - .1, z, e, gi, cor: (t > .955 ? cor.set('#ffc25a') : cor.setHSL(.2 + r() * .07, .35, .74 + r() * .2)).clone() }); solidos.push({ x, z, r: .42 * e, top: 99, base: -9 }); } else if (s < mata + .2) { const b = { x, y, z, e: .6 + r() * .6, gi, cor: cor.setHSL(.23 + r() * .08, .4, .72).clone() }; lb.push(b); solidos.push({ x, z, r: .52 * b.e, top: y + .8 * b.e, base: -9 }); } }
    for (let k = 0; k < 5; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, e = .35 + r() ** 3 * 2.2, y = altura(x, z), gi = r() * 6; if (Math.hypot(x, z) > 215 || !livre(x, z) || noCaminho(x, z) < 1.8 || y < 0) continue; lp.push({ x, y: y + .1 * e, z, e, gi }); if (e > .42) solidos.push({ x, z, r: .55 * e, top: y + .5 * e, base: -9 }); }
    for (let k = 0; k < 120; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, y = altura(x, z), e = .45 + r() * .45, gi = r() * 6; if (y < .1 || noCaminho(x, z) < 1 || ocupa(x, z, 5) || beira(x, z) < .9 || ruido(x * .14 + 5, z * .14) < .5) continue; lf.push({ x, y: y - .02, z, e, gi, cor: cor.set(tons[ruido(x * .07, z * .07 + 9) * 9.9 % 5 | 0]).clone() }); }
    const mt = (x, z) => S(.34, .6, ruido(x * .021 + 3, z * .021 + 8)); for (let k = 0; k < 44; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, y = altura(x, z), e = .7 + r() * .9, gi = r() * 6; if (r() > .34 + mt(x, z) || y < .1 || !livre(x, z) || noCaminho(x, z) < 1.2 || ruido(x * .11 + 40, z * .11) < .42 || Math.hypot(x, z) > 215) continue; ls.push({ x, y: y - .03, z, e, gi, cor: cor.setScalar(.8 + r() * .35).clone() }); }
    for (let k = 0; k < 16; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, y = altura(x, z), e = .8 + r() * .7, gi = r() * 6; if (y < .1 || !livre(x, z) || noCaminho(x, z) < 1 || r() < mt(x, z) * .6 || Math.hypot(x, z) > 215) continue; lg.push({ x, y: y - .03, z, e, gi, cor: cor.setScalar(.85 + r() * .25).clone() }); }
    for (let k = 0; k < 2; k++) { const x = x0 + 2 + r() * (BLOCO - 4), z = z0 + 2 + r() * (BLOCO - 4), gi = r() * 6, e = .8 + r() * .6, ux = Math.cos(gi), uz = -Math.sin(gi), y = altura(x, z); if (r() > mt(x, z) * .8 || y < .2 || !livre(x, z, 1.5) || noCaminho(x, z) < 3.4 || Math.hypot(x, z) > 205 || Math.abs(altura(x + ux * 1.3 * e, z + uz * 1.3 * e) - altura(x - ux * 1.3 * e, z - uz * 1.3 * e)) > .5 || solidos.some(s => Math.hypot(s.x - x, s.z - z) < 1.9 * e)) continue; lt.push({ x, y: y + .13 * e, z, e, gi }); for (const q of [-.9, 0, .9]) solidos.push({ x: x + ux * q * e, z: z + uz * q * e, r: .34 * e, top: y + .36 * e, base: -9 }); }
    const pe = a => { o.position.set(a.x, a.y, a.z); o.rotation.set(0, a.gi, 0); o.scale.setScalar(a.e); }; la.forEach((l, t) => arv[t].forEach((geo, n) => malha(geo, mArv[n], l, [n], pe, n < 2))); arb.forEach((geo, n) => malha(geo, mArb[n], lb, [n], pe, !n)); malha(pedra[0], mPedra, lp, [0], pe, true); malha(pedra[1], mPedra, lp, [1], pe, false); malha(flor('mata', 0), mMata[0], lf, [0], pe, false); malha(flor('mata', 1), mMata[1], lf, [0, 1], pe, false); if (lf.length) for (const n of [-1, -2]) g.children.at(n).layers.set(CAMADA.miudos); malha(feto, mFlor, ls, [0, 1], pe, false); if (ls.length) g.children.at(-1).layers.set(CAMADA.miudos); malha(tufo, mFlor, lg, [0], pe, false); if (lg.length) g.children.at(-1).layers.set(CAMADA.miudos); malha(caido, mTronco, lt, [0, 1], pe, true);
    cena.add(g); b.v = oclusao.vigia(g, new T.Box3(new T.Vector3(x0 - 2, min - 1, z0 - 2), new T.Vector3(x0 + BLOCO + 2, max + (la.some(l => l.length) ? 13 : 2), z0 + BLOCO + 2))); return b;
  }
  const morre = b => { b.g.traverse(m => { if (m.userData.chao) m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); }); cena.remove(b.g); oclusao.larga(b.v); };
  const fila = []; let ui = 1e9, uj = 1e9;
  return { blocos, estat: { vivos: 0, tapados: 0 },
    anima(p, olho, limite = 1) {
      const ci = Math.floor(p.x / BLOCO), cj = Math.floor(p.z / BLOCO); if (ci !== ui || cj !== uj) { ui = ci; uj = cj; fila.length = 0; const n = Math.ceil(ALCANCE / BLOCO); for (let i = ci - n; i <= ci + n; i++) for (let j = cj - n; j <= cj + n; j++) { const d = Math.hypot((i + .5) * BLOCO - p.x, (j + .5) * BLOCO - p.z); if (d < ALCANCE && Math.abs(i + .5) * BLOCO < 240 && Math.abs(j + .5) * BLOCO < 240 && !blocos.has(i + ',' + j)) fila.push([d, i, j]); } fila.sort((a, b) => a[0] - b[0]); for (const [k, b] of blocos) if (Math.hypot(b.cx - p.x, b.cz - p.z) > ALCANCE + BLOCO) { morre(b); blocos.delete(k); } }
      while (limite-- > 0 && fila.length) { const [, i, j] = fila.shift(); blocos.set(i + ',' + j, nasce(i, j)); }
      let tap = 0; for (const b of blocos.values()) { b.g.visible = !b.v.tapado; tap += b.v.tapado; const d = Math.hypot(b.cx - olho.x, b.cz - olho.z), a = d - 22.7, z = d + 22.7, liga = [a < LOD[0] + 4, a < LOD[1] + 4 && z > LOD[0] - 4, z > LOD[1] - 4], tn = d < 40 ? 0 : d < 84 ? 1 : 2; const todas = new Set(b.niveis.flat()); for (const m of todas) m.visible = m.userData.chao ? b.niveis[tn].includes(m) : b.niveis.some((l, n) => liga[n] && l.includes(m)); }
      this.estat.vivos = blocos.size; this.estat.tapados = tap;
    },
    perto(x, z, saida) { const i = Math.floor(x / BLOCO), j = Math.floor(z / BLOCO); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const b = blocos.get(i + a + ',' + (j + c)); if (b) for (const s of b.solidos) if (Math.abs(s.x - x) < 9 && Math.abs(s.z - z) < 9) saida.push(s); } return saida; } };
}
