// As mãos de quem caminha e o que ela carrega. Só os braços existem aqui: não há corpo nem rosto para mostrar.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { alcanca } from './alcance.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { brilho, amassa } from '../mundo/pintura.js';
import { tela } from '../ferramentas.js';
import { pose, valor } from './roteiro.js';
// punho, direção dos dedos, lado da palma, cotovelo, quanto os dedos fecham e abrem. x é direita, y é cima, -z é para a frente; vale para a mão direita e, espelhado no papel, para a esquerda
const POSES = {
  D: { fora: { p: [.3, -.52, -.2], f: [-.3, .1, -.9], n: [-.4, .85, 0], c: .75, a: 0 }, mostra: { p: [.2, -.225, -.33], f: [-.62, .16, -.75], n: [-.3, .9, .28], c: .74, a: 0 }, leva: { p: [.235, -.272, -.35], f: [-.5, .2, -.82], n: [-.45, .85, .2], c: .78, a: 0 }, perto: { p: [.19, -.175, -.34], f: [-.72, .12, -.66], n: [-.18, .84, .5], c: .72, a: 0 } },
  E: { fora: { p: [-.3, -.55, -.15], f: [.2, -.2, -.9], n: [.7, -.4, 0], c: .4, a: 0 }, sol: { p: [-.13, -.1, -.4], f: [.2, .95, -.16], n: [.12, -.14, -1], c: .13, a: 1 }, baixa: { p: [-.31, -.36, -.27], f: [.12, -.25, -.95], n: [.8, -.5, 0], c: .4, a: 0 }, flor: { p: [-.17, -.16, -.4], f: [.12, -.2, -.96], n: [.35, -.9, .1], c: .22, a: .6 }, cobre: { p: [-.17, -.2, -.37], f: [.78, .1, -.58], n: [.42, .5, .5], c: .55, a: .2 } },
};
// andando: o braço vai de trás (-1), passa ao lado do corpo (0) e chega à frente (+1). A direita carrega o objeto, então abre um pouco menos
const ANDA = {
  D: { tras: { p: [.31, -.47, -.06], f: [-.1, -.55, -.8], n: [-.95, .2, .1], c: .8 }, meio: { p: [.285, -.35, -.29], f: [-.2, -.1, -.95], n: [-.85, .5, .1], c: .79 }, frente: { p: [.2, -.185, -.42], f: [-.38, .34, -.85], n: [-.72, .66, .2], c: .78 } },
  E: { tras: { p: [-.31, -.49, -.03], f: [.05, -.7, -.7], n: [.98, 0, .1], c: .3 }, meio: { p: [-.285, -.36, -.29], f: [.12, -.25, -.95], n: [.95, -.25, 0], c: .38 }, frente: { p: [-.185, -.165, -.42], f: [.3, .3, -.9], n: [.9, -.1, .3], c: .5 } },
};
const LIVRE = { baixa: 1, leva: 1 }; // só balança quando a mão não está ocupada
const V = a => new T.Vector3(...a), mix = (a, b, k) => a + (b - a) * k, mixV = (a, b, k) => V(a).lerp(V(b), k), DEDOS = ['Index', 'Middle', 'Ring', 'Pinky'];

// curva que passa pelos três pontos do balanço
const arco = (S, k, g) => V(S.meio[k]).addScaledVector(V(S.frente[k]).sub(V(S.tras[k])), g / 2).addScaledVector(V(S.frente[k]).add(V(S.tras[k])).multiplyScalar(.5).sub(V(S.meio[k])), g * g);

export async function carregaMaos() {
  const tx = u => new T.TextureLoader().loadAsync(u).then(t => { t.flipY = false; t.anisotropy = 4; return t; }), [glb, cor, rel] = await Promise.all([new GLTFLoader().loadAsync('arte/maos.glb'), tx('arte/maos-cor.jpg'), tx('arte/maos-relevo.jpg')]); cor.colorSpace = T.SRGBColorSpace; return { glb, cor, rel };
}
export function criaMaos({ glb, cor, rel }) {
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .02, 3), corpo = new T.Group(); cena.add(corpo); let malha; glb.scene.traverse(o => { if (o.isSkinnedMesh) malha = o; }); corpo.add(glb.scene);
  // as marcas azuis da pele acendem de leve junto com o símbolo
  const u = { uMarca: { value: .25 } }; malha.material = new T.MeshStandardMaterial({ map: cor, normalMap: rel, roughness: .82 }); malha.material.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uMarca;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uMarca * smoothstep(.12, .4, min(diffuseColor.g, diffuseColor.b) - diffuseColor.r);'); }; malha.frustumCulled = false;
  const O = Object.fromEntries(malha.skeleton.bones.map(b => [b.name, b]));
  const luz = new T.HemisphereLight('#dfeccb', '#4a4630', 1.7), sol = new T.DirectionalLight('#ffe2a6', 2.1), beira = new T.DirectionalLight('#ffd890', 2.2); sol.position.set(-.6, 1.4, -.5); beira.position.set(.8, .6, -1); cena.add(luz, sol, beira);
  // o objeto: escuro, gasto, sem forma clara. O símbolo só aparece quando ela aperta
  const obj = new T.Group(); O.RightHand.add(obj); obj.position.set(-.135, -.052, .004); obj.rotation.set(.1, .5, .12);
  const gb = new T.IcosahedronGeometry(.039, 9); gb.deleteAttribute('uv'); gb.deleteAttribute('normal'); const pedra = new T.Mesh(amassa(amassa(mergeVertices(gb, 1e-5), .5, 38), .1, 150).scale(1.35, .74, 1), new T.MeshStandardMaterial({ color: '#2e2a27', roughness: .5, metalness: .15 })); obj.add(pedra); pedra.updateMatrixWorld(); const raio = new T.Raycaster();
  // fibras gastas enroladas em volta: seguem a superfície
  const colado = (d, folga) => { raio.set(d.clone().multiplyScalar(.2), d.clone().negate()); const h = raio.intersectObject(pedra)[0]; return (h ? .2 - h.distance : .04) + folga; }; obj.updateMatrixWorld(); const inv = new T.Group(); for (const [ax, az] of [[.35, .2], [-.5, 1.1]]) { const pts = [], q = new T.Quaternion().setFromEuler(new T.Euler(ax, 0, az)); pedra.matrixWorld.identity(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, d = new T.Vector3(Math.cos(a) * .12, Math.sin(a), Math.cos(a)).normalize().applyQuaternion(q); pts.push(d.clone().multiplyScalar(colado(d, .0006))); } obj.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 70, .0026, 6, true), new T.MeshStandardMaterial({ color: '#7a6240', roughness: .9 }))); }
  const marca = new T.MeshBasicMaterial({ transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, map: tela(256, 256, x => { x.lineCap = 'round'; for (const [w, c] of [[26, 'rgba(255,196,110,.16)'], [15, 'rgba(255,214,140,.4)'], [6, '#fff4d8']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.arc(128, 128, 62, -.9, 3.6); x.stroke(); x.beginPath(); x.moveTo(128, 40); x.bezierCurveTo(150, 96, 106, 150, 128, 214); x.stroke(); x.beginPath(); x.arc(128, 126, 22, 2.2, 5.4); x.stroke(); } }) });
  const pg = new T.PlaneGeometry(1.95, 1.95, 18, 18), pp = pg.attributes.position; for (let i = 0; i < pp.count; i++) { const d = new T.Vector3(pp.getX(i), -1, pp.getY(i)).normalize(), v = d.clone().multiplyScalar(colado(d, .0012)); pp.setXYZ(i, v.x, v.y, v.z); } marca.side = T.DoubleSide; const sinal = new T.Mesh(pg, marca); obj.add(sinal); const aura = new T.Sprite(new T.SpriteMaterial({ map: brilho, color: '#ffcf86', transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, depthTest: false })); aura.scale.setScalar(.26); aura.position.set(0, -.04, 0); obj.add(aura); const clarao = new T.PointLight('#ffce85', 0, .6, 1.6); clarao.position.set(0, -.09, 0); obj.add(clarao);
  const lados = [['D', 'Right', 1], ['E', 'Left', -1]].map(([l, n, m]) => ({ l, m, s: [O[n + 'Arm'], O[n + 'ForeArm'], O[n + 'Hand']], dedos: DEDOS.map(d => [1, 2, 3].map(k => O[n + 'Hand' + d + k])), dedao: [1, 2, 3].map(k => O[n + 'HandThumb' + k]), o: { n: V([0, -1, 0]), p: V([0, 0, -1]), m: V([-m, 0, 0]) } }));
  for (const L of lados) L.s[0].position.set(L.m * .235, -.33, .04); const eixo = (x, y, z, a) => new T.Quaternion().setFromAxisAngle(V([x, y, z]).normalize(), a);
  return { cena, cam, luz, sol, beira, move(t, fase, vel, resp) {
    const ap = valor('aperta', t), si = valor('simbolo', t); corpo.position.set(Math.sin(fase) * .006 * vel, Math.abs(Math.cos(fase)) * -.007 * vel + resp * .003, 0); corpo.rotation.z = Math.sin(fase) * .012 * vel; corpo.rotation.y = Math.cos(fase) * .035 * vel; const anda = Math.min(1, vel * 1.5) ** 2 * (3 - 2 * Math.min(1, vel * 1.5));
    for (const L of lados) { const [a, b, k] = pose(L.l, t), A = POSES[L.l][a], B = POSES[L.l][b], p = mixV(A.p, B.p, k), S = ANDA[L.l], livre = anda * ((LIVRE[a] || 0) * (1 - k) + (LIVRE[b] || 0) * k), g = Math.cos(fase + (L.m > 0 ? 0 : Math.PI)) * (.5 + .5 * vel) * (L.m > 0 ? .9 : 1), h1 = Math.cos(fase - .45 + (L.m > 0 ? 0 : Math.PI)) * (.5 + .5 * vel); p.lerp(arco(S, 'p', g), livre); /* o pulso chega um pouco depois do braço */ const palma = mixV(A.n, B.n, k).normalize().lerp(arco(S, 'n', h1).normalize(), livre), dedo = mixV(A.f, B.f, k).normalize().lerp(arco(S, 'f', h1).normalize(), livre), polo = V([L.m * .7, -1, .25]).lerp(V([L.m * .4, -.8, .75]), livre); p.x += Math.sin(t * .9 + L.m) * .002; if (L.m > 0) p.x += Math.sin(t * 61) * .0012 * ap;
      alcanca(L.s, L.o, p, polo, palma, dedo); let c = mix(mix(A.c, B.c, k), g > 0 ? mix(S.meio.c, S.frente.c, g) : mix(S.meio.c, S.tras.c, -g), livre) + Math.sin(t * 1.3 + L.m) * .015; const e = mix(A.a, B.a, k); if (L.m > 0) c += ap * .24;
      L.dedos.forEach((d, i) => { const f = c * (1 + i * .05) + (e > .5 ? Math.sin(t * 1.1 + i) * .05 : 0); [1, 1.15, .7].forEach((w, q) => { d[q].quaternion.setFromAxisAngle(V([0, 0, L.m]), f * w); }); d[0].quaternion.multiply(eixo(0, 1, 0, L.m * -(1.5 - i) * .13 * e)); });
      const h = L.m > 0 ? .72 + ap * .2 : c * 1.1; L.dedao[0].quaternion.copy(eixo(1, 0, 0, h * .55)).multiply(eixo(0, 0, L.m, h * .12)); for (const q of [1, 2]) L.dedao[q].quaternion.copy(eixo(0, -L.m * .8, L.m * .6, h * .42)); }
    marca.opacity = si; aura.material.opacity = si * .2; clarao.intensity = si * .06; u.uMarca.value = .25 + si * 1.6;
  } };
}
