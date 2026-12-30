// Mundo aberto em blocos: nascem perto da Mavelir e somem longe (streaming), com
// frustum culling (por bloco), occlusion culling (consulta à placa de vídeo) e LOD com troca suave.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LADO, S, dado, ruido, altura, noCaminho, livre, ocupa } from './terreno.js';
import { beira } from './morro.js';
import { CAMADA, relevo, sssFolha } from '../efeitos.js';
import { texChao, pinta, amassa } from './pintura.js';
import { samambaia, margaridas } from './plantas.js';
import { atlas, daMata, folhagem, VENTO, DETALHE } from './arvores.js';
import { texTronco } from '../abertura/bosque.js';
export const BLOCO = 32, LOD = [24, 62, 150], ALCANCE = 150, FIM = 140; // antes do último bloco, chão e árvores se desfazem na névoa
export const U = { uT: { value: 0 }, uJog: { value: new T.Vector3() }, uAlt: { value: null }, uOlho: { value: new T.Vector3() } };

// vento, grama que acompanha a personagem e troca de LOD pontilhada
export function vida(mat, op = {}) {
  mat.customProgramCacheKey = () => 'vida' + JSON.stringify(op);
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); const [a, b] = op.lod || [0, 0];
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT; uniform vec3 uJog,uOlho; uniform sampler2D uAlt; varying float vLonge; ${op.grama || op.solta ? 'attribute vec4 aG;' : ''}${op.solta ? 'attribute vec3 aC;' : ''} ${op.arv ? 'attribute vec4 aV;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 raizI=vec3(0.);
      #ifdef USE_INSTANCING
        raizI=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz;
      #endif
      vLonge=distance(raizI.xz,uOlho.xz);
      ${op.arv ? VENTO : ''}
      ${op.vento ? `{ float f=uT*1.5+raizI.x*.35+raizI.z*.27; float q=${op.vento.toFixed(3)}*smoothstep(${(op.pe || 0).toFixed(2)},${((op.pe || 0) + (op.topo || 5)).toFixed(2)},position.y); transformed.x+=sin(f+position.y*.5)*q; transformed.z+=cos(f*.8+position.x)*q*.7; }` : ''}
      ${op.grama ? `{ const float L=46.; vec2 rel=mod(aG.xy-uJog.xz+L*.5,L)-L*.5; vec2 w=uJog.xz+rel; vec4 t=texture2D(uAlt,w/${LADO.toFixed(1)}+.5);
        float e=aG.z*t.g*(1.-smoothstep(L*.32,L*.5,length(rel))); float c=cos(aG.w),n=sin(aG.w); vec3 p=vec3(position.x*c-position.z*n,position.y,position.x*n+position.z*c)*e*1.1;
        float q=position.y*position.y; p.x+=sin(uT*1.7+w.x*.32+w.y*.2)*.16*q*e; p.z+=cos(uT*1.3+w.y*.3)*.1*q*e; vec2 f=w-uJog.xz; float d=length(f)+.01,j=step(abs(uJog.y-t.r),1.); p.xz+=f/d*q*.5*e*(1.-smoothstep(.2,1.1,d))*j; p.y*=1.-.55*(1.-smoothstep(.2,.9,d))*j;
        transformed=vec3(w.x,t.r-.03,w.y)+p; }` : ''}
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
  mTerra.customProgramCacheKey = () => 'terra'; mTerra.onBeforeCompile = s => { s.uniforms.uT = U.uT; s.uniforms.uOlho = U.uOlho; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xz;'); // ruído procedural: manchas, terra remexida e sombra de nuvem passando
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vW; uniform float uT; uniform vec3 uOlho; float hh(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float rr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y); }`).replace('#include <clipping_planes_fragment>', `{ float d=distance(vW,uOlho.xz); if(d>112.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<smoothstep(112.,146.,d)) discard; }`).replace('#include <color_fragment>', `#include <color_fragment>\n{ float a=rr(vW*.75)*.5+rr(vW*2.1+7.)*.3+rr(vW*6.3)*.2; diffuseColor.rgb*=.74+a*.52; float te=smoothstep(.0,.12,diffuseColor.r-diffuseColor.g); diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.1,.92),te*smoothstep(.62,.72,rr(vW*4.7+3.))*.55); float n=rr(vW*.028+uT*vec2(.022,.013))*.65+rr(vW*.07+uT*.03)*.35; diffuseColor.rgb*=1.-.24*smoothstep(.52,.68,n); }`); };
  const arv = daMata();
  const arb = folhagem([[0, .42, 0, .56], [.48, .32, .2, .42], [-.42, .33, -.1, .44], [.05, .3, -.42, .4]], 15, .56, 77, [[1, 1], [3, 1.6]]), mArb = [[0, LOD[0]], [LOD[0], LOD[1]]].map((lod, i) => matArvore({ lod }, !i));
  const pedra = [2, 0].map(d => amassa(new T.IcosahedronGeometry(.6, d), .7));
  const petala = []; for (let i = 0; i < 6; i++) petala.push(pinta(new T.CircleGeometry(.055, 5).scale(1, 1.7, 1).translate(0, .095, 0).rotateX(-1.1).rotateY(i * Math.PI / 3).translate(0, .4, 0), c => c.setRGB(1, 1, 1)));
  // chão da mata: samambaias e troncos caídos
  const feto = samambaia(), tufo = margaridas(), tx = texTronco(128, 256), mTronco = new T.MeshStandardMaterial({ ...tx, vertexColors: true, roughness: 1 }), caido = (() => { const g = new T.CylinderGeometry(.2, .27, 2.6, 12, 8).rotateZ(1.571), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), k = 1 + (ruido(x * 3 + 5, p.getY(i) * 6 + p.getZ(i) * 6) - .5) * .35; p.setXYZ(i, x, p.getY(i) * k + Math.sin(x * 1.4) * .05, p.getZ(i) * k + Math.sin(x) * .1); u.setXY(i, u.getX(i) * 2, u.getY(i) * 1.4); } const a = new T.Color('#b9a28a'), b = new T.Color('#7f9148'); return pinta(g, (c, x, y, z, i) => c.copy(a).lerp(b, S(.2, .8, n.getY(i) + (ruido(x * 3, z * 5 + 4) - .5) * .8))); })();
  const flor = mergeGeometries([...petala, pinta(new T.SphereGeometry(.05, 6, 4).translate(0, .42, 0), c => c.set('#ffc53a')), pinta(new T.CylinderGeometry(.012, .016, .4, 3).translate(0, .2, 0), c => c.set('#4e7a2c'))]), tons = ['#ffffff', '#ff9ec4', '#ffd75e', '#b9a2ff', '#ff8b5e'];
  const v1 = new T.Color('#5d7f35'), v2 = new T.Color('#86a048'), terra = new T.Color('#a07f54'), areia = new T.Color('#b5a273'), rocha = new T.Color('#7e7c70'), frio = new T.Color('#4f6b66');
  function chaoG(x0, z0, n) { // quadrado do terreno, com saia para não abrir frestas entre níveis
    const p = [], nn = [], u = [], c = [], id = [], m = n + 3, e = 1; for (let j = -1; j <= n + 1; j++) for (let i = -1; i <= n + 1; i++) { const a = Math.min(n, Math.max(0, i)), b = Math.min(n, Math.max(0, j)), x = x0 + a / n * BLOCO, z = z0 + b / n * BLOCO, h = altura(x, z), dx = altura(x + e, z) - altura(x - e, z), dz = altura(x, z + e) - altura(x, z - e), l = Math.hypot(dx, 2 * e, dz), ny = 2 * e / l; p.push(x, h - (a !== i || b !== j ? 1.6 : 0), z); nn.push(-dx / l, ny, -dz / l); u.push(a / n, b / n); cor.lerpColors(v1, v2, ruido(x * .16, z * .16)); cor.lerp(frio, S(26, 8, Math.hypot(x - 8, z + 128)) * .8); cor.lerp(terra, S(1.9, .7, noCaminho(x, z)) * .92); cor.lerp(rocha, S(.84, .64, ny)); cor.lerp(areia, S(.35, -.1, h)); c.push(cor.r, cor.g, cor.b); }
    for (let j = 0; j < m - 1; j++) for (let i = 0; i < m - 1; i++) { const k = j * m + i; id.push(k, k + m, k + 1, k + 1, k + m, k + m + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(id); return g;
  }
  function nasce(i, j) {
    const r = dado(i * 7349 + j * 9151 + 77), x0 = i * BLOCO, z0 = j * BLOCO, g = new T.Group(), solidos = [], niveis = [[], [], []], b = { i, j, g, solidos, niveis, cx: x0 + BLOCO / 2, cz: z0 + BLOCO / 2 }, malha = (geo, m, l, ns, f, sombra) => { if (!l.length) return; const k = new T.InstancedMesh(geo, m, l.length); l.forEach((a, q) => { f(a); o.updateMatrix(); k.setMatrixAt(q, o.matrix); if (a.cor) k.setColorAt(q, a.cor); }); k.computeBoundingSphere(); k.castShadow = sombra; k.receiveShadow = true; if (sombra && m.userData.arv) k.customDepthMaterial = sombraArvore(); g.add(k); ns.forEach(n => niveis[n].push(k)); };
    (Math.abs(i + .5) < 1 && Math.abs(j + .5) < 1 ? [56, 40, 16] : [32, 12, 5]).forEach((n, k) => { const t = new T.Mesh(chaoG(x0, z0, n), mTerra); t.receiveShadow = true; t.userData.chao = 1; g.add(t); niveis[k].push(t); }); let min = 99, max = -99; { const p = niveis[1][0].geometry.attributes.position; for (let k = 0; k < p.count; k++) { min = Math.min(min, p.getY(k)); max = Math.max(max, p.getY(k)); } }
    const ts = [r() * 3 | 0, r() * 3 | 0], la = [[], [], []], lb = [], lp = [], lf = [], ls = [], lt = [], lg = [];
    for (let a = 0; a < 6; a++) for (let c = 0; c < 6; c++) { const x = x0 + (a + r()) * BLOCO / 6, z = z0 + (c + r()) * BLOCO / 6, d = Math.hypot(x, z), s = r(), mata = .1 + S(.34, .6, ruido(x * .021 + 3, z * .021 + 8)) * .62 + S(185, 200, d) * .3, y = altura(x, z), t = r(), e = .85 + r() * .8, gi = r() * 6.28; if (d > 236 || !livre(x, z) || noCaminho(x, z) < 2.9 || y < .1) continue; if (s < mata) { la[ts[t > .7 ? 1 : 0]].push({ x, y: y - .1, z, e, gi, cor: (t > .955 ? cor.set('#ffc25a') : cor.setHSL(.2 + r() * .07, .35, .74 + r() * .2)).clone() }); solidos.push({ x, z, r: .42 * e, top: 99, base: -9 }); } else if (s < mata + .2) lb.push({ x, y, z, e: .6 + r() * .6, gi, cor: cor.setHSL(.23 + r() * .08, .4, .72).clone() }); }
    for (let k = 0; k < 5; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, e = .35 + r() ** 3 * 2.2, y = altura(x, z), gi = r() * 6; if (Math.hypot(x, z) > 215 || !livre(x, z) || noCaminho(x, z) < 1.8 || y < 0) continue; lp.push({ x, y: y + .1 * e, z, e, gi }); if (e > .9) solidos.push({ x, z, r: .55 * e, top: y + .5 * e, base: -9 }); }
    for (let k = 0; k < 120; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, y = altura(x, z), e = .45 + r() * .45, gi = r() * 6; if (y < .1 || noCaminho(x, z) < 1 || ocupa(x, z, 5) || beira(x, z) < .9 || ruido(x * .14 + 5, z * .14) < .5) continue; lf.push({ x, y: y - .02, z, e, gi, cor: cor.set(tons[ruido(x * .07, z * .07 + 9) * 9.9 % 5 | 0]).clone() }); }
    const mt = (x, z) => S(.34, .6, ruido(x * .021 + 3, z * .021 + 8)); for (let k = 0; k < 44; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, y = altura(x, z), e = .7 + r() * .9, gi = r() * 6; if (r() > .34 + mt(x, z) || y < .1 || !livre(x, z) || noCaminho(x, z) < 1.2 || ruido(x * .11 + 40, z * .11) < .42 || Math.hypot(x, z) > 215) continue; ls.push({ x, y: y - .03, z, e, gi, cor: cor.setScalar(.8 + r() * .35).clone() }); }
    for (let k = 0; k < 16; k++) { const x = x0 + r() * BLOCO, z = z0 + r() * BLOCO, y = altura(x, z), e = .8 + r() * .7, gi = r() * 6; if (y < .1 || !livre(x, z) || noCaminho(x, z) < 1 || r() < mt(x, z) * .6 || Math.hypot(x, z) > 215) continue; lg.push({ x, y: y - .03, z, e, gi, cor: cor.setScalar(.85 + r() * .25).clone() }); }
    for (let k = 0; k < 2; k++) { const x = x0 + 2 + r() * (BLOCO - 4), z = z0 + 2 + r() * (BLOCO - 4), gi = r() * 6, e = .8 + r() * .6, ux = Math.cos(gi), uz = -Math.sin(gi), y = altura(x, z); if (r() > mt(x, z) * .8 || y < .2 || !livre(x, z, 1.5) || noCaminho(x, z) < 3.4 || Math.hypot(x, z) > 205 || Math.abs(altura(x + ux * 1.3 * e, z + uz * 1.3 * e) - altura(x - ux * 1.3 * e, z - uz * 1.3 * e)) > .5 || solidos.some(s => Math.hypot(s.x - x, s.z - z) < 1.9 * e)) continue; lt.push({ x, y: y + .13 * e, z, e, gi }); for (const q of [-.9, 0, .9]) solidos.push({ x: x + ux * q * e, z: z + uz * q * e, r: .34 * e, top: y + .36 * e, base: -9 }); }
    const pe = a => { o.position.set(a.x, a.y, a.z); o.rotation.set(0, a.gi, 0); o.scale.setScalar(a.e); }; la.forEach((l, t) => arv[t].forEach((geo, n) => malha(geo, mArv[n], l, [n], pe, n < 2))); arb.forEach((geo, n) => malha(geo, mArb[n], lb, [n], pe, !n)); malha(pedra[0], mPedra, lp, [0], pe, true); malha(pedra[1], mPedra, lp, [1], pe, false); malha(flor, mFlor, lf, [0, 1], pe, false); if (lf.length) g.children.at(-1).layers.set(CAMADA.miudos); malha(feto, mFlor, ls, [0, 1], pe, false); if (ls.length) g.children.at(-1).layers.set(CAMADA.miudos); malha(tufo, mFlor, lg, [0], pe, false); if (lg.length) g.children.at(-1).layers.set(CAMADA.miudos); malha(caido, mTronco, lt, [0, 1], pe, true);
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

export function criaGrama(cena) {
  const N = 512, dados = new Uint16Array(N * N * 4), hf = T.DataUtils.toHalfFloat, um = hf(1); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + .5) / N - .5) * LADO, z = ((j + .5) / N - .5) * LADO; if (Math.hypot(x, z) > 236) continue; const h = altura(x, z), k = (j * N + i) * 4; dados[k] = hf(h); dados[k + 1] = hf(S(.8, 2, noCaminho(x, z)) * S(-.05, .3, h) * (ocupa(x, z, 4.4) || beira(x, z) < 1.3 || Math.hypot(x + 4.4, z - 8.7) < 2.3 ? 0 : 1) * (.5 + ruido(x * .3, z * .3) * .8)); dados[k + 2] = hf((ocupa(x, z, 4.2) || Math.hypot(x, z) < 5 || h < 0 ? 0 : 1) * (.45 + S(.34, .6, ruido(x * .021 + 3, z * .021 + 8)) * .55)); /* folhas secas: mais onde a mata fecha */ dados[k + 3] = um; }
  const at = new T.DataTexture(dados, N, N, T.RGBAFormat, T.HalfFloatType); at.minFilter = at.magFilter = T.LinearFilter; at.needsUpdate = true; U.uAlt.value = at; const r = dado(5);
  const lam = [], cor = [], ig = [], nor = []; for (let b = 0; b < 4; b++) { const a = b * 1.57 + r(), q = .08 + r() * .26, x = Math.cos(a) * q, z = Math.sin(a) * q, h = .7 + r() * .5, w = .034, dx = Math.cos(a + 1.5) * w, dz = Math.sin(a + 1.5) * w, i = lam.length / 3, cx = Math.cos(a) * .18, cz = Math.sin(a) * .18; lam.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x - dx * .7 + cx * .4, h * .55, z - dz * .7 + cz * .4, x + dx * .7 + cx * .4, h * .55, z + dz * .7 + cz * .4, x + cx, h, z + cz); for (const k of [[.13, .21, .05], [.13, .21, .05], [.27, .41, .11], [.27, .41, .11], [.5, .62, .2]]) { cor.push(...k); nor.push(0, 1, 0); } ig.push(i, i + 1, i + 2, i + 1, i + 3, i + 2, i + 2, i + 3, i + 4); }
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(lam, 3)); g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ig); const q = 12500, ga = new Float32Array(q * 4); for (let i = 0; i < q; i++) ga.set([r() * 46, r() * 46,   .2 + r() * .22, r() * 6.28], i * 4); g.setAttribute('aG', new T.InstancedBufferAttribute(ga, 4)); g.instanceCount = q;
  const m = new T.Mesh(g, vida(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9 }), { grama: 1, folha: 1 })); m.frustumCulled = false; m.receiveShadow = true; m.layers.set(CAMADA.miudos); cena.add(m); return m;
}
