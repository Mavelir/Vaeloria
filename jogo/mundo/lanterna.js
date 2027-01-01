// Lanterna de vidro e bronze: seis janelas em arco com rendilhado, teto em cúpula com volutas, argola e uma vela dentro. É a casa das Luzinhas.
import * as T from 'three';
import { SOL_GLSL } from './ceu.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { espiral } from './formas.js';
import { tela } from './pintura.js';
import { U } from './blocos.js';
const { sin, cos, PI } = Math, FIM = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const LARES = [];
let P; function pecas() {
  if (P) return P; const R = .125, H = .25, l = [], poe = (g, x = 0, y = 0, z = 0) => { const q = (g.index ? g.toNonIndexed() : g).translate(x, y, z); q.deleteAttribute('uv'); l.push(q); }, hex = (a, b, h, y) => poe(new T.CylinderGeometry(a, b, h, 6), 0, y, 0);
  hex(.146, .150, .018, -.137); hex(.120, .146, .022, -.157); hex(.060, .112, .030, -.183); hex(.026, .050, .030, -.212); poe(new T.SphereGeometry(.020, 8, 6), 0, -.236, 0); poe(new T.ConeGeometry(.012, .035, 6).rotateX(PI), 0, -.266, 0);
  hex(.150, .146, .016, .133); hex(.158, .158, .010, .146); poe(new T.LatheGeometry([[.152, .150], [.146, .172], [.118, .202], [.078, .226], [.042, .242], [.030, .262], [.036, .272], [.020, .286], [.006, .296]].map(p => new T.Vector2(...p)), 6));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; poe(new T.CylinderGeometry(.0085, .0085, H + .02, 5), sin(a) * R * 1.03, 0, cos(a) * R * 1.03); poe(new T.SphereGeometry(.013, 6, 5), sin(a) * R * 1.05, -.112, cos(a) * R * 1.05); poe(espiral(.030, 1.35, .0052, 14).rotateY(-PI / 2).rotateX(-.5).translate(0, .182, .150).rotateY(a)); poe(new T.ConeGeometry(.010, .040, 5).rotateX(.35).translate(0, .172, .172).rotateY(a)); }
  poe(new T.TorusGeometry(.030, .006, 6, 16), 0, .322, 0); poe(new T.TorusGeometry(.014, .004, 5, 10), 0, .358, 0); const bronze = mergeGeometries(l); bronze.computeVertexNormals();
  // o rendilhado de cada janela é recortado no desenho
  const renda = tela(128, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#a07a42'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.moveTo(13, h - 14); x.lineTo(13, 92); x.bezierCurveTo(13, 46, 46, 34, 64, 15); x.bezierCurveTo(82, 34, 115, 46, 115, 92); x.lineTo(115, h - 14); x.closePath(); x.fill(); x.globalCompositeOperation = 'source-over'; x.strokeStyle = '#c39a58'; x.lineWidth = 5; x.lineCap = 'round'; for (const s of [-1, 1]) for (const [cy, q, R0] of [[70, 1, 15], [h - 40, -1, 15]]) { x.beginPath(); for (let i = 0; i < 30; i++) { const k = i / 29, a = (s > 0 ? 0 : PI) - s * q * k * 8, r = R0 * (1 - k * .8); x.lineTo(64 + s * 34 + cos(a) * r, cy + sin(a) * r); } x.stroke(); } x.lineWidth = 4; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#c39a58'; x.beginPath(); x.arc(64, 22, 7, 0, 7); x.fill(); }, null, 256); renda.anisotropy = 4;
  const janelas = mergeGeometries(Array.from({ length: 6 }, (_, i) => new T.PlaneGeometry(R * 1.0, H).translate(0, 0, R * .895).rotateY((i + .5) / 6 * 2 * PI))), vidro = new T.CylinderGeometry(R * .96, R * .96, H * .98, 6, 1, true), vela = mergeGeometries([new T.CylinderGeometry(.021, .024, .070, 10).translate(0, -.092, 0), new T.CylinderGeometry(.045, .050, .010, 10).translate(0, -.126, 0)]), chama = new T.SphereGeometry(.011, 8, 8).scale(1, 2.1, 1).translate(0, -.034, 0);
  const mBronze = new T.MeshStandardMaterial({ color: '#8a6838', metalness: .55, roughness: .40 }), mRenda = new T.MeshStandardMaterial({ map: renda, alphaTest: .5, side: T.DoubleSide, metalness: .5, roughness: .45 }), mVela = new T.MeshStandardMaterial({ color: '#f0dfb8', emissive: '#c87a30', emissiveIntensity: .55, roughness: .7 }), mChama = new T.MeshStandardMaterial({ color: '#fff2c8', emissive: '#ffb54a', emissiveIntensity: 2.6 });
  const mVidro = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: U.uT }, vertexShader: 'varying vec3 w,n; varying vec2 u; varying float f; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=mat3(modelMatrix)*normal; u=uv; f=p.x*.7+p.z*.9; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 w,n; varying vec2 u; varying float f; uniform float uT; void main(){ vec3 v=normalize(cameraPosition-w),N=normalize(n); float fr=pow(max(0.,1.-abs(dot(v,N))),2.5),x=abs(fract(u.x*6.)-.5),luz=exp(-(x*x*14.+pow(u.y-.36,2.)*7.))*(.88+.08*sin(uT*5.3+f*3.)+.05*sin(uT*11.7+f)); vec3 R=reflect(-v,N); float s=pow(max(dot(R,${SOL_GLSL}),0.),40.); vec3 c=vec3(1.,.60,.22)*luz*1.15+vec3(.78,.86,.88)*fr*.55+vec3(1.,.94,.8)*s; gl_FragColor=vec4(c,clamp(.10+luz*.42+fr*.35+s,0.,.85));\n${FIM}}` });
  return P = { bronze, janelas, vidro, vela, chama, mBronze, mRenda, mVela, mChama, mVidro };
}
export function lanterna(peca, x, y, z, pai, e = 1) {
  const F = pecas(), p = (g, m, s) => { const k = peca(g, m, x, y, z, pai, s); k.scale.setScalar(e); return k; }; p(F.bronze, F.mBronze, true); p(F.janelas, F.mRenda, false); p(F.vela, F.mVela, false); p(F.chama, F.mChama, false); p(F.vidro, F.mVidro, false);
  const casa = new T.Object3D(); casa.position.set(x, y, z); casa.userData.e = e; pai.add(casa); LARES.push(casa);
}
