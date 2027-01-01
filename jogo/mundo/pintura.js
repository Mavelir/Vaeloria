// Texturas desenhadas e peças de geometria usadas no mundo todo.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sorte, ruido, dado } from './terreno.js';
import { relevo } from '../efeitos.js';
import { veste, daCasa } from './superficies.js';
export const tela = (w, f, rep, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; if (rep) { x.wrapS = x.wrapT = T.RepeatWrapping; x.repeat.set(...rep); } return x; };
const casca = (x, t, c1, c2) => { x.fillStyle = c1; x.fillRect(0, 0, t, t); for (let i = 0; i < 260; i++) { x.strokeStyle = sorte() > .45 ? c2 : 'rgba(255,225,180,.10)'; x.lineWidth = 1 + sorte() * 4; const a = sorte() * t, b = sorte() * t, l = 20 + sorte() * 70; const p = a + sorte() * 10 - 5, q = a + sorte() * 10 - 5, r = a + sorte() * 6 - 3; for (const d of [0, -t]) { /* o risco que sai por baixo volta por cima: sem emenda */ x.beginPath(); x.moveTo(a, b + d); x.bezierCurveTo(p, b + d + l * .3, q, b + d + l * .6, r, b + d + l); x.stroke(); } } };
export const texCasca = (c1, c2, rep) => tela(256, (x, t) => casca(x, t, c1, c2), rep);
let neutra; export const madeira = (cor, o) => new T.MeshStandardMaterial({ color: cor, roughness: .85, map: neutra ||= tela(256, (x, t) => casca(x, t, '#e6e2dc', 'rgba(45,32,24,.42)'), [1, 1]), ...o });
const folha = (x, a, b, g, w, h, cor) => { x.save(); x.translate(a, b); x.rotate(g); x.fillStyle = cor; x.beginPath(); x.moveTo(0, -h); x.bezierCurveTo(w, -h * .5, w, h * .4, 0, h); x.bezierCurveTo(-w, h * .4, -w, -h * .5, 0, -h); x.fill(); x.strokeStyle = 'rgba(255,255,200,.22)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, -h * .85); x.lineTo(0, h * .9); x.stroke(); x.restore(); };
// metade esquerda: folhas; metade direita: casca. Assim a árvore inteira sai em um desenho só.
export const texArvore = () => tela(512, x => { x.save(); x.beginPath(); x.rect(256, 0, 256, 256); x.clip(); x.translate(256, 0); casca(x, 256, '#7d5d42', 'rgba(40,24,14,.45)'); x.restore(); for (let i = 0; i < 95; i++) { const a = sorte() * 6.28, r = Math.sqrt(sorte()) * 88; folha(x, 128 + Math.cos(a) * r, 128 + Math.sin(a) * r, sorte() * 6.28, 9 + sorte() * 5, 17 + sorte() * 8, `hsl(${84 + sorte() * 26} ${42 + sorte() * 18}% ${(45 + sorte() * 30 + i * .12) * .62}%)`); } }, null, 256);
export const texChao = () => tela(256, (x, t) => { x.fillStyle = '#c9c9c9'; x.fillRect(0, 0, t, t); for (let i = 0; i < 2600; i++) { const v = 150 + sorte() * 105 | 0; x.fillStyle = `rgba(${v},${v},${v},.35)`; x.beginPath(); x.ellipse(sorte() * t, sorte() * t, 1 + sorte() * 4, .6 + sorte() * 1.6, sorte() * 3, 0, 7); x.fill(); } }, [1, 1]);
export const brilho = tela(128, (x, t) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.2, 'rgba(255,250,235,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, t, t); });
export const pinta = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new T.Color(); for (let i = 0; i < p.count; i++) { f(k, p.getX(i), p.getY(i), p.getZ(i), i); c.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
export const amassa = (g, q, e = 1.7) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + (ruido(x * e + y * 1.3 + 40, z * e - y + 17) - .5) * q; p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; };
export function copa(blocos, porBloco, tam, atlas = .5) {
  const p = [], n = [], u = [], id = [], v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), q = new T.Vector3(), cy = blocos.reduce((s, k) => s + k[1], 0) / blocos.length;
  for (const [x, y, z, r] of blocos) for (let i = 0; i < porBloco; i++) {
    const o = Math.acos(1 - 2 * (i + .5) / porBloco), w = i * 2.39996 + x; v.set(Math.sin(o) * Math.cos(w), Math.cos(o), Math.sin(o) * Math.sin(w)); const c = v.clone().multiplyScalar(r * (.72 + sorte() * .3)).add(q.set(x, y, z));
    a.set(sorte() - .5, sorte() - .5, sorte() - .5).cross(v).normalize(); b.crossVectors(v, a).normalize(); b.addScaledVector(v, sorte() * .8 - .4); const t = tam * (.75 + sorte() * .5), N = c.clone().sub(q.set(0, cy - 1.2, 0)).normalize().lerp(v, .45).normalize(), k = p.length / 3;
    for (const [s, m] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(c.x + (a.x * s + b.x * m) * t, c.y + (a.y * s + b.y * m) * t, c.z + (a.z * s + b.z * m) * t); n.push(N.x, N.y, N.z); u.push((s * .46 + .5) * atlas, m * .46 + .5); } id.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(id); return g;
}
// junta as peças paradas de um grupo: a cor vai para os vértices, então tudo que usa a mesma
// textura (ou nenhuma) vira um desenho só
const comuns = new Map(), comum = m => {
  if (m.userData.junta) return m.userData.junta;
  if (m.userData.sup) return daCasa(m);
  if (!m.isMeshStandardMaterial || m.transparent || m.alphaTest || Object.hasOwn(m, 'customProgramCacheKey') || m.emissiveMap || (m.emissive.getHex() && !m.userData.brilho)) return null;
  const metal = m.metalness > .2, k = [m.map?.uuid, m.side, metal, m.userData.brilho].join(); if (!comuns.has(k)) { const n = new T.MeshStandardMaterial({ map: m.map, normalMap: m.map?.image?.getContext && m.map.wrapS === T.RepeatWrapping ? relevo(m.map) : null, side: m.side, vertexColors: true, roughness: metal ? .42 : m.map ? .92 : .8, metalness: metal ? .5 : 0 }); if (m.userData.brilho) { n.emissive.set('#fff'); n.emissiveIntensity = .55; n.roughness = .2; n.customProgramCacheKey = () => 'brilho'; n.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor;'); }; } comuns.set(k, n); } return comuns.get(k);
};
const _e = new T.Vector3(), rv = dado(515);
// uma cópia leve de um grupo já fundido: pontos vizinhos viram um só, e os triângulos que somem saem. Só para ver de longe
export function alivia(grupo, cela = .026) {
  const r = new T.Group(); for (const o of grupo.children) { if (!o.isMesh) continue; const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, q = new Map(), id = [], T3 = [0, 0, 0], N = p.count, F = Math.floor; if (g.index) continue;
    for (let i = 0; i < N; i += 3) { for (let k = 0; k < 3; k++) { const v = i + k, a = F(p.getX(v) / cela) + 900, b = F(p.getY(v) / cela) + 900, c = F(p.getZ(v) / cela) + 900, s = (n.getX(v) > 0 ? 1 : 0) + (n.getY(v) > 0 ? 2 : 0) + (n.getZ(v) > 0 ? 4 : 0), w = u ? (F(u.getX(v) * 6) & 15) * 16 + (F(u.getY(v) * 6) & 15) : 0, h = ((a * 1800 + b) * 1800 + c) * 2048 + s * 256 + w; let e = q.get(h); if (e === undefined) q.set(h, e = v); T3[k] = e; } if (T3[0] !== T3[1] && T3[1] !== T3[2] && T3[0] !== T3[2]) id.push(...T3); }
    // junta só os pontos usados
    const novo = new Map(), l = []; const ix = id.map(v => { let e = novo.get(v); if (e === undefined) { novo.set(v, e = l.length); l.push(v); } return e; }), G = new T.BufferGeometry(); for (const k in g.attributes) { const a = g.attributes[k], t = a.itemSize, d = new a.array.constructor(l.length * t); l.forEach((v, i) => { for (let j = 0; j < t; j++) d[i * t + j] = a.array[v * t + j]; }); G.setAttribute(k, new T.BufferAttribute(d, t, a.normalized)); } G.setIndex(ix); if (!ix.length) continue;
    const m = new T.Mesh(G, o.material); m.receiveShadow = true; m.castShadow = false; m.renderOrder = o.renderOrder; r.add(m); }
  return r;
}
export function funde(grupo) {
  grupo.updateMatrixWorld(true); const inv = grupo.matrixWorld.clone().invert(), por = new Map(), tira = [];
  grupo.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || o.userData.solto) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), m0 = o.material, m = comum(m0), n = g.attributes.position.count, s = m0.userData.sup, M = inv.clone().multiply(o.matrixWorld); let tom = 1; if (s) { veste(g, o, s, _e.setFromMatrixScale(M), rv); if (s.modo === 'fibra') tom = .84 + rv() * .32; /* cada viga com seu tom */ } g.applyMatrix4(M);
    if (g.attributes.aG) { const a = g.attributes.aG, u = g.attributes.uv, k = _e.setFromMatrixScale(M).y; for (let i = 0; i < n; i++) { _e.fromBufferAttribute(a, i).applyMatrix4(M); a.setXYZW(i, _e.x, _e.y, _e.z, a.getW(i) * k); u.setXY(i, u.getX(i) * k, u.getY(i) * k); } } // o eixo e o nível do frasco acompanham a peça
    if (m) { const c = new Float32Array(n * 3), v = m0.vertexColors && g.attributes.color; for (let i = 0; i < n; i++) c.set(v ? [v.getX(i) * m0.color.r, v.getY(i) * m0.color.g, v.getZ(i) * m0.color.b] : [m0.color.r * tom, m0.color.g * tom, m0.color.b * tom], i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); } if (s) { const a = new Float32Array(n), p = g.attributes.position, y0 = grupo.userData.chao; for (let i = 0; i < n; i++) a[i] = y0 === undefined ? 9 : p.getY(i) - y0; g.setAttribute('alt', new T.BufferAttribute(a, 1)); } const cor = m || m0.vertexColors; for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aG', 'aC'].includes(k) && !(k === 'alt' && s) && !(k === 'aV' && m0.userData.arv) && !(k === 'color' && cor)) g.deleteAttribute(k); if (m && !m.map) g.deleteAttribute('uv'); g.clearGroups(); g.morphAttributes = {}; const c = (m || m0).uuid, e = por.get(c) || por.set(c, { m: m || m0, s: false, l: [] }).get(c); e.s ||= o.castShadow; e.l.push(g); tira.push(o); });
  tira.forEach(o => { o.parent.remove(o); }); for (const { m, s, l } of por.values()) { const k = new T.Mesh(mergeGeometries(l), m); k.castShadow = s; k.receiveShadow = true; k.renderOrder = m.userData.ordem || 0; grupo.add(k); } return grupo;
}
