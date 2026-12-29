// O vestido comprido, a capa rasgada e as penas longas do anjo, e a pintura que cobre tudo.
// A arte de referência é projetada no modelo como a luz de um projetor parado em frente ao anjo; onde a frente não alcança, fica a cor média do lugar.
import * as T from 'three';
import { R } from './cenario.js';
const LARG = 864, ALTO = 1152, F = 2.5, olho = new T.PerspectiveCamera(25.5, 1, .1, 60); olho.position.set(-1.15, 2.9, 7.4); olho.lookAt(-1.5, 3.62, 0); olho.updateMatrixWorld(true); olho.updateProjectionMatrix();
const largo = olho.clone(); largo.fov = 2 * Math.atan(Math.tan(25.5 * Math.PI / 360) * F) * 180 / Math.PI; largo.updateProjectionMatrix(); largo.updateMatrixWorld(true);
const v = new T.Vector3(), trava = (x, a, b) => Math.min(b, Math.max(a, x));
export const naArte = p => { v.copy(p).project(olho); return [143 + 327 * v.x, 353 - 312 * v.y]; };
export const noMundo = (px, py, z) => { v.set((px - 143) / 327, (353 - py) / 312, .5).unproject(olho).sub(olho.position); return olho.position.clone().addScaledVector(v, (z - olho.position.z) / v.z); };
const linha = (L, y) => { if (y <= L[0][0]) return L[0].slice(1); for (let i = 1; i < L.length; i++) if (y <= L[i][0]) { const a = L[i - 1], b = L[i], k = (y - a[0]) / (b[0] - a[0]); return a.slice(1).map((q, j) => q + (b[j + 1] - q) * k); } return L.at(-1).slice(1); };
function malha(n, m, f, fecha) { // n colunas, m linhas; f(i/n, j/m) devolve [Vector3, rasgo]
  const p = [], g = [], id = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const [q, r] = f(fecha && i === n ? 0 : i / n, j / m); p.push(q.x, q.y, q.z); g.push(0, r, 0, 0); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; id.push(a, b, a + 1, b, b + 1, a + 1); }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('aM', new T.Float32BufferAttribute(g, 4)); G.setIndex(id); G.computeVertexNormals(); return G;
}
const onda = (a, s) => Math.sin(a * 11 + s) * .5 + Math.sin(a * 17 + s * 2.3) * .3 + Math.sin(a * 29 + s * .7) * .2;
// lado esquerdo e direito de cada pano, medidos na arte: [altura, esquerda, direita]
const SAIA = [[425, 400, 506], [500, 372, 540], [560, 352, 560], [700, 322, 602], [850, 286, 636], [950, 256, 662], [1015, 214, 698], [1050, 160, 738]];
// o cetro e a mão pintados na arte: o que está atrás deles não pode herdar o desenho [altura, centro, meia largura]
const CABO = [[70, 185, 90], [290, 190, 80], [330, 200, 52], [370, 212, 50], [440, 212, 50], [470, 214, 32], [700, 236, 30], [900, 258, 28], [1110, 280, 24]];
const CAPA = [[300, 340, 530], [450, 300, 590], [600, 262, 612], [720, 228, 645], [850, 165, 695], [955, 116, 744]];
export function vestido() {
  const dente = Array.from({ length: 97 }, () => R()); dente[96] = dente[0];
  return malha(192, 70, (a, k) => { const y = 425 + 625 * k, [e, d] = linha(SAIA, y), A = noMundo(e, y, 0), B = noMundo(d, y, 0), an = a * 6.28318, rx = (B.x - A.x) / 2, rz = rx * (.80 - .12 * k) + .10 * (1 - k), f = 1 + onda(an, 1.3) * (.012 + .075 * k * k), q = trava((k - .90) / .10, 0, 1);
    const p = new T.Vector3((A.x + B.x) / 2 + Math.sin(an) * rx * f, Math.max(.02 + .05 * Math.abs(onda(an, 4)) * q, A.y), .05 + Math.cos(an) * rz * f); const i = a * 96 % 96, u = dente[i | 0] * (1 - i % 1) + dente[(i | 0) + 1] * (i % 1); return [p, trava((k - .965 - .03 * (1 - u)) * 26, 0, 1)]; }, true);
}
export function capa() {
  const dente = Array.from({ length: 60 }, () => R() ** 1.6); return malha(110, 60, (a, k) => { const y = 300 + 655 * k, [e, d] = linha(CAPA, y), z = -.30 - .10 * k - .16 * Math.sin(a * Math.PI), f = Math.sin(a * 40) * .5 + Math.sin(a * 23 + 1) * .5, p = noMundo(e + (d - e) * a, y, z); p.z += f * .05 * k; const i = a * 58, u = dente[i | 0] * (1 - i % 1) + dente[(i | 0) + 1] * (i % 1); return [p, trava((k - .985 + u * .15) * 9, 0, 1)]; });
}
// uma folha de penas atrás da asa: segue a profundidade da asa e leva as pontas longas da arte
export function penas(asa, lado) {
  const pt = asa.geometry.attributes.position, L = new Map(), cel = 24, q = new T.Vector3(); for (let i = 0; i < pt.count; i += 2) { q.fromBufferAttribute(pt, i).applyMatrix4(asa.matrixWorld); const [x, y] = naArte(q), k = (x / cel | 0) + ',' + (y / cel | 0), o = L.get(k); if (!o || q.z < o[2]) L.set(k, [x, y, q.z]); } const P = [...L.values()];
  const X0 = lado > 0 ? 540 : 20, X1 = lado > 0 ? 862 : 300, Y0 = lado > 0 ? 135 : 262, Y1 = lado > 0 ? 855 : 975, borda = lado > 0 ? [[135, 560], [290, 545], [420, 640], [600, 735], [760, 745], [975, 760]] : [[262, 170], [330, 330], [420, 300], [600, 208], [690, 180], [760, 150], [975, 138]];
  return malha(44, 84, (a, k) => { const y = Y0 + (Y1 - Y0) * k, [b] = linha(borda, y), x = lado > 0 ? b + (X1 - b) * a : X0 + (b - X0) * a; let s = 0, z = 0; for (const o of P) { const w = 1 / ((o[0] - x) ** 2 + (o[1] - y) ** 2 + 500) ** 2; s += w; z += o[2] * w; } z = Math.min(z / s, -.02) - .05; return [noMundo(x, y, z), 0]; });
}
// onde cada ponto do modelo cai na arte, e se a arte consegue vê-lo
export function projeta(render, cena, malhas) {
  const N = 768, rt = new T.WebGLRenderTarget(N, N, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }), md = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), b = new Uint8Array(N * N * 4), antes = render.getRenderTarget(), cc = render.getClearColor(new T.Color()), ca = render.getClearAlpha(), fundo = cena.background, tm = render.toneMapping;
  cena.overrideMaterial = md; cena.background = null; render.toneMapping = T.NoToneMapping; render.setRenderTarget(rt); render.setClearColor(0xffffff, 1); render.clear(); render.render(cena, largo); render.readRenderTargetPixels(rt, 0, 0, N, N, b); cena.overrideMaterial = null; cena.background = fundo; render.toneMapping = tm; render.setRenderTarget(antes); render.setClearColor(cc, ca); rt.dispose(); md.dispose();
  const perto = largo.near, longe = largo.far, prof = i => { const d = b[i] / 255 * (255 / 256) + b[i + 1] / 255 * (255 / 256) / 256 + b[i + 2] / 255 * (255 / 256) / 65536 + b[i + 3] / 255 / 16777216; return perto * longe / (longe - (longe - perto) * Math.min(d, 1)); };
  const p = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3(), d = new T.Vector3(); for (const m of malhas) { const g = m.geometry, A = g.attributes.position, B = g.attributes.normal, o = new Float32Array(A.count * 3); nm.getNormalMatrix(m.matrixWorld);
    for (let i = 0; i < A.count; i++) { p.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld); const [x, y] = naArte(p); o[i * 3] = x / LARG; o[i * 3 + 1] = (y * .98 + 40) / ALTO; /* a arte atual é um pouco mais baixa que a usada para medir */ d.copy(olho.position).sub(p); const dist = -v.copy(p).applyMatrix4(largo.matrixWorldInverse).z; n.fromBufferAttribute(B, i).applyMatrix3(nm).normalize(); const face = Math.abs(n.dot(d.normalize())); v.copy(p).project(largo); const X = Math.round((v.x * .5 + .5) * N - .5), Y = Math.round((v.y * .5 + .5) * N - .5); let ve = 0; for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = X + a, yy = Y + c; if (xx >= 0 && yy >= 0 && xx < N && yy < N && prof((yy * N + xx) * 4) > dist - .07) ve++; } o[i * 3 + 2] = Math.min(1, ve / 3) * trava((face - .06) / .22, 0, 1); if (m !== malhas[0]) { const Y = y * .98 + 40, [cx, raio] = linha(CABO, Y); if (Y > 60) o[i * 3 + 2] *= trava((Math.abs(x - cx) - raio) / 14, 0, 1); const h = trava(((x - 590) * 165 + (Y - 440) * 160) / (165 * 165 + 160 * 160), 0, 1); o[i * 3 + 2] *= trava((Math.hypot(x - 590 - 165 * h, Y - 440 - 160 * h) - 34) / 14, 0, 1); } }
    g.setAttribute('aP', new T.BufferAttribute(o, 3)); }
}
