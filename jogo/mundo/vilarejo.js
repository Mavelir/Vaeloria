// O vilarejo em patamares: rochas com beirada de grama, escadarias, casas de telhado curvo,
// árvores grandes, flores, riacho, vendinha, bandeirolas e lanternas.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CASAS, S, dado, ruido, altura, noCaminho, emCasa, LOJAS, CASINHAS } from './terreno.js';
import { PATAMARES, ESCADAS, LAGUINHO, RIACHO, DEGRAU, dentro, naEscada, noRiacho, noFio, cheio } from './morro.js';
import { tela, madeira, texArvore, brilho, pinta, amassa, copa, funde } from './pintura.js';
import { feitoDe } from './superficies.js';
import { matArvore, sombraArvore, U, vida } from './blocos.js';
import { daVila, folhagem } from './arvores.js';
import { fincaArvore } from './mata.js';
import { TUFOS } from './copas.js';
import { CAMADA } from '../efeitos.js';
import { malha, pano, ripa, galho, espiral } from './formas.js';
import { criaEspuma, criaCorrente } from './cascata.js';
import { criaCasas } from './casas.js';
import { flor, matFlor, canteiro } from './flores.js';
import { matRocha, degrauDePedra } from './pedras.js';
import { criaBarranco } from './barranco.js';
import { rocha } from './plantas.js';
import { criaFeira } from './feira.js';
import { criaClareira } from './clareira.js';
import { matPano } from './tecido.js';
const r = dado(2024), entre = (a, b) => a + r() * (b - a), V3 = (...a) => new T.Vector3(...a), C = new T.Color(), C2 = new T.Color(), Y = V3(0, 1, 0), TAU = Math.PI * 2;
const FIM = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
export const TELHAS = { agua: '#5f9a8e', musgo: '#93a262', petroleo: '#5c8794' };

import { estandarte, flamulas } from './bandeiras.js';
import { lanterna as fazLanterna } from './lanterna.js';
export function criaVilarejo(X) {
  const { cena, parte, peca, solido, observa, m, pousos, janelas, chamines, cogumelo, casaNoControle } = X, std = (cor, o) => new T.MeshStandardMaterial({ color: cor, roughness: .85, ...o }), DS = T.DoubleSide;
  const mTelha = {}, telhado = cor => mTelha[cor] ||= feitoDe('telha', TELHAS[cor] || cor, { side: DS });
  const mParede = feitoDe('tabuas', '#c48a62', { side: DS }), mReboco = feitoDe('reboco', '#fff0d2', { side: DS }), mViga = feitoDe('viga', '#9a6a48'), mLaje = feitoDe('laje', '#e4ddcd'), mDeck = feitoDe('viga', '#c39a72'), mMuro = feitoDe('muro', '#fff3de', { side: DS }), mBarril = feitoDe('tabuas', '#c08a5a'), mPano = matPano(), mLuz = std('#ffcf7a', { emissive: '#ff9a35', emissiveIntensity: 1.7 }), mEnf = {}, enfeite = c => mEnf[c] ||= feitoDe('viga', new T.Color(c).lerp(new T.Color('#b98a62'), .35).multiplyScalar(1.25)), mPorta = X.mPorta, mPet = ['#ff9ec4', '#ffd75e', '#ffffff'].map(c => std(c));
  const arcoP = (w, h, d) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - w / 2); s.absarc(0, h - w / 2, w / 2, 0, Math.PI); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
  const lanterna = (x, y, z, pai, e = 1) => fazLanterna(peca, x, y, z, pai, e);

  const K = { std, telhado, mMuro, mBarril, mParede, mReboco, mViga, mLaje, mDeck, mPano, mLuz, enfeite, mPorta, mPet, lanterna, arcoP };

  // ---------- o curso do riacho: altura da água em cada ponto e onde ela começa a cair ----------
  const cv = new T.CatmullRomCurve3([...RIACHO.slice(0, -1), [-4.55, 11.4], [-4.4, 9.4]].map(([x, z]) => V3(x, 0, z))), n = 130, L = cv.getLength(), q = V3(), t = V3(); const ys = []; for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, q); let h = -9; for (let b = 0; b <= 1; b += .05) { const s = Math.max(0, i / n - b / L); cv.getPointAt(s, t); h = Math.max(h, altura(t.x, t.z)); } ys.push(Math.max(LAGUINHO.y - .02, h + .13)); }
  const dec = ys.map((h, i) => i && ys[i - 1] - h > .12), bicas = []; for (let i = 1; i <= n; i++) if (dec[i] && !dec[i - 1]) { cv.getPointAt((i - 1) / n, q); cv.getTangentAt((i - 1) / n, t); const l = Math.hypot(t.x, t.z); bicas.push({ x: q.x, z: q.z, dx: t.x / l, dz: t.z / l }); }

  // ---------- rochas dos patamares, com a grama caindo por cima ----------
  const mRocha = matRocha(), mSeixo = matRocha({ musgo: .6, escala: .62 }), mPiso = matRocha({ musgo: .85, escala: .62, piso: true }), hera = [], margem = [], franja = [], soltas = [];
  PATAMARES.forEach((q, qi) => parte('patamar', 170, k => {
    const P = [], n = q.p.length; let L = 0, falta = 0; for (let i = 0; i < n; i++) { const a = q.p[i], b = q.p[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l; let nx = dz, nz = -dx; if (dentro(q, a[0] + nx * .3 + dx * .1, a[1] + nz * .3 + dz * .1) > 0) { nx = -nx; nz = -nz; } while (falta < l) { P.push({ x: a[0] + dx * falta, z: a[1] + dz * falta, nx, nz, L: L + falta }); falta += .5; } falta -= l; L += l; }
    P.forEach((a, i) => { const b = P[(i + 1) % P.length], c = P[(i + P.length - 1) % P.length], s = Math.hypot(a.nx + b.nx + c.nx, a.nz + b.nz + c.nz); a.mx = (a.nx + b.nx + c.nx) / s; a.mz = (a.nz + b.nz + c.nz) / s; a.topo = altura(a.x - a.mx * .5, a.z - a.mz * .5); a.base = altura(a.x + a.mx * .75, a.z + a.mz * .75) - .3; const e = naEscada(a.x, a.z, 1.55); a.ok = !e && cheio(Math.hypot(a.x, a.z)) > .1 && a.topo - a.base > .5; });
    P.forEach((a, i) => { let fim = 9; if (!a.ok) return; for (let d = 1; d < 4; d++) for (const s of [-d, d]) if (!P[(i + s + P.length * 2) % P.length].ok) fim = Math.min(fim, d); const H = a.topo - a.base; if (fim > 1) X.solido(a.x + a.mx * .24, a.z + a.mz * .24, .52, a.topo); /* a rocha é maciça: não se entra nela, e por cima se pisa até a beirada */ if (fim > 2) { margem.push({ ...a, H, qi }); if (H > 1.5 && ruido(a.L * .23, qi * 7 + 2) > .56 && i % 2 && noRiacho(a.x, a.z) > 1.1) hera.push(a); } });
    const B = criaBarranco(P, qi, bicas); if (!B) return; peca(B.rocha, mRocha, 0, 0, 0, k); if (B.raizes) peca(B.raizes, mRocha, 0, 0, 0, k, false); franja.push(...B.franja); soltas.push(...B.soltas);
  }, 20));

  // ---------- escadarias ----------
  parte('escadas', 130, k => ESCADAS.forEach((e, ei) => { const n = DEGRAU(e); for (let i = 0; i < n; i++) { const a = (i + .5) / n * e.l; let q = 0; while (q < 23 && e.s[q + 1] < a) q++; const f = (a - e.s[q]) / (e.s[q + 1] - e.s[q]), x = e.p[q][0] + (e.p[q + 1][0] - e.p[q][0]) * f, z = e.p[q][1] + (e.p[q + 1][1] - e.p[q][1]) * f, y = e.de + (i + 1) / n * (e.ate - e.de), g = degrauDePedra(2.45 + r() * .35, e.l / n, i + ei * 40); peca(g, mPiso, x, y, z, k).rotation.y = Math.atan2(e.p[q + 1][0] - e.p[q][0], e.p[q + 1][1] - e.p[q][1]) + entre(-.04, .04); } }), 14);

  // ---------- chalés, um formato para cada ----------
  const { portaCasa, bilhete } = criaCasas(X, K);

  // ---------- árvores grandes, moitas floridas, hera e flores ----------
  const tArv = texArvore(), O = new T.Object3D(), planta = (geo, mat, l, sombra, alcance, nome) => { if (!l.length) return; const k = new T.InstancedMesh(geo, mat, l.length); l.forEach((a, i) => { O.position.set(a.x, a.y, a.z); O.rotation.set(a.inc || 0, a.g || 0, 0, 'YXZ'); O.scale.setScalar(a.e || 1); O.updateMatrix(); k.setMatrixAt(i, O.matrix); if (a.cor) k.setColorAt(i, C.set(a.cor)); }); k.name = nome; if (nome === 'flores' || nome === 'cachos' || nome === 'hera') k.layers.set(CAMADA.miudos); k.computeBoundingSphere(); k.castShadow = sombra; if (sombra && mat.userData.arv) k.customDepthMaterial = sombraArvore(); k.receiveShadow = true; cena.add(k); X.longe(k, alcance); return k; };
  const semeia = (qual, l, nome, op, extra = [], corte = 13) => { if (l.length) canteiro(cena, l, [[flor(qual, 0, ...extra), matFlor({ ...op, lod: [0, corte] }), 0, corte + 4.2], [flor(qual, 1, ...extra), matFlor({ ...op, lod: [corte, 54] }, false), corte - 4.2, 58.5]], nome); };
  const grandes = [[-9.4, 31, 1.15], [9.2, 31.5, 1.2], [-23.6, 15.2, .95], [26.5, 14.2, 1], [-26.6, -8.2, 1.05], [27.2, -6.8, 1], [-17.6, -25.6, 1.1], [18.2, -25.4, 1.12], [10.6, 23.4, .82], [-6.9, 25.2, .8]].filter(([x, z]) => !emCasa(x, z, 3.6)).map(([x, z, e]) => { solido(x, z, .62 * e, 99); return { x, y: altura(x, z) - .22, z, e, g: r() * TAU, cor: C.setHSL(.30 + r() * .13, .34, .78 + r() * .12).getStyle() }; });
  { const l = daVila(); TUFOS.vila = l.tufos; for (const a of grandes) fincaArvore({ ...a, gi: a.g, vila: 1 }); planta(l[0], matArvore({ abre: 1 }), grandes, true, 190, 'grandes'); }
  const bolas = [[0, .55, 0, .72], [.6, .42, .2, .5], [-.55, .45, -.1, .52]], moita = folhagem(bolas, 17, .54, 31)[0];
  const moitas = [], canteiros = [[], [], [], []], podeFlor = (x, z) => noCaminho(x, z) > .95 && Math.hypot(x + 9.2, z + 2.9) > 2.1 && !naEscada(x, z, 1.75) && noRiacho(x, z) > .35 && LOJAS.concat(CASINHAS).every(b => Math.hypot(x - b[0], z - b[1]) > b[3] + .3) && CASAS.every(c => Math.hypot(x - c.x, z - c.z) > 3.5 * c.e) && Math.hypot(x, z) < 38, poeMoita = (x, z, e = 1) => { if (podeFlor(x, z)) moitas.push({ x, y: altura(x, z) - .05, z, e: e * entre(.75, 1.2), g: r() * TAU, cor: ['#dba0b4', '#b7a2cc', '#f1e8e2', '#c9728a'][(ruido(x * .16, z * .16 + 5) * 7.9 | 0) % 4] }); };
  const poeFlor = (t, x, z, e = 1) => { if (podeFlor(x, z)) canteiros[t].push({ x, y: altura(x, z) - .03, z, e: e * entre(.75, 1.2), g: r() * TAU, cor: C.setHSL(0, 0, entre(.85, 1)).getStyle() }); };
  margem.forEach((a, i) => { const s = ruido(a.L * .2, a.qi * 11 + 6), t = Math.min(3, ruido(a.L * .13 + 7, a.qi * 5) * 4 | 0); if (i % 5 === 0 && s > .42) poeMoita(a.x + a.mx * 1.35, a.z + a.mz * 1.35); if (i % 7 === 3 && s < .56) poeMoita(a.x - a.mx * 1.15, a.z - a.mz * 1.15, .8); if (r() < .62) { const o = r() < .5 ? entre(.95, 1.7) : -entre(.6, 1.6); poeFlor(t, a.x + a.mx * o + entre(-.2, .2), a.z + a.mz * o + entre(-.2, .2)); } });
  for (const c of CASAS) { const gi = Math.atan2(-c.x, -c.z), P = (x, z) => [c.x + (Math.cos(gi) * x + Math.sin(gi) * z) * c.e, c.z + (-Math.sin(gi) * x + Math.cos(gi) * z) * c.e]; for (const s of [-1, 1]) { poeMoita(...P(s * (c.forma === 'longa' ? 4.3 : 3), 3), 1.05); for (let i = 0; i < 5; i++) poeFlor(r() * 4 | 0, ...P(s * (entre(2.5, 3.5) + (c.forma === 'longa' ? .9 : 0)), entre(3.3, 5))); } }
  for (const [x, z, , R, ax = 0, az = 0] of LOJAS.concat(CASINHAS)) { const gi = Math.atan2(ax - x, az - z), P = (a, b) => [x + Math.cos(gi) * a + Math.sin(gi) * b, z - Math.sin(gi) * a + Math.cos(gi) * b]; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) poeFlor(r() * 4 | 0, ...P(s * (entre(2.8, 3.6) + Math.max(0, R - 3) * 1.1), entre(1, 2.6))); }
  X.depois.push(() => { for (const a of moitas) solido(a.x, a.z, .46 * a.e, a.y + .85 * a.e); });
  planta(moita, matArvore({ lod: [0, 80], abre: 1 }, false), moitas.map(a => ({ ...a, cor: '#c3e6bd' })), true, 88, 'moitas'); semeia('ramo', moitas, 'cachos', { vento: .05, topo: 1.01 }, [bolas], 11);
  { // hera pendurada nas rochas
    for (let i = 0; i < 20; i++) for (let k = 0; k < 5; k++) r(); // mantém o sorteio do resto do vilarejo
    semeia('hera', hera.map(a => ({ x: a.x + a.mx * .56, y: a.topo + .02, z: a.z + a.mz * .56, g: Math.atan2(a.mx, a.mz), e: entre(.8, 1.25), cor: r() && '#ffffff' })), 'hera', { vento: .02, pe: -2 }, [], 12);
  }
  semeia('beirada', franja, 'beirada', { vento: .012, topo: .3 }, [], 11);
  { const g = [4, 1].map(d => { const g = rocha(52, { det: d, cortes: 12, musgo: 0, tons: ['#77705f', '#ab9f87'] }); g.deleteAttribute('uv'); return g; }); canteiro(cena, soltas, [[g[0], mSeixo, 0, 9], [g[1], mSeixo, 9, 40]], 'soltas'); }
  ['lavanda', 'girassol', 'papoula', 'malva'].forEach((q, i) => semeia(q, canteiros[i], 'flores', { vento: .06, topo: 1 }));
  parte('cogumelinhos', 60, k => { for (const [x, z, R, h, cor] of [[4.7, 6.9, .52, .95, '#d6aaa4'], [5.5, 7.5, .4, .7, '#c08a80'], [5.2, 6.1, .28, .45, '#d6aaa4'], [-.9, 7.6, .44, .62, '#c48f58'], [-1.6, 7.2, .3, .42, '#c48f58'], [3.4, 15.4, .45, .8, '#d6aaa4'], [4.1, 15.1, .3, .5, '#c08a80'], [-10.8, 14.6, .42, .7, '#c48f58'], [8.6, -9.9, .4, .66, '#c48f58'], [-9.3, -10.6, .46, .8, '#d6aaa4']]) if (!naEscada(x, z, 1.5)) cogumelo(k, x, z, R, altura(x, z) + h, cor); });

  // ---------- riacho, quedas e laguinho ----------
  parte('riacho', 90, k => {
    // onde a água bate: o fim de cada trecho em pé
    const bate = ys.map(() => 0), quedas = []; for (let i = 1; i <= n; i++) if (dec[i] && !dec.slice(i + 1, i + 5).some(Boolean)) { cv.getPointAt(Math.min(1, (i + 1) / n), q); cv.getTangentAt(i / n, t); let topo = i; while (topo > 1 && dec[topo]) topo--; quedas.push({ alto: ys[topo] - ys[Math.min(n, i + 1)], x: q.x, y: ys[Math.min(n, i + 1)], z: q.z, dx: t.x, dz: t.z, larg: .46 }); for (let j = i; j <= n; j++) bate[j] = Math.max(bate[j], Math.exp(-(j - i) / n * L * 1.6)); }
    const fio = ys.map((_, i) => { cv.getPointAt(i / n, q); cv.getTangentAt(i / n, t); return { x: q.x, y: (ys[Math.max(0, i - 1)] + ys[i] + ys[Math.min(n, i + 1)]) / 3, z: q.z, tx: t.x, tz: t.z, bate: bate[i], larg: .56 + Math.sin(i * .3) * .05 }; }), [corre, noEspelho, batidas] = criaCorrente(fio, LAGUINHO.y, LAGUINHO.z); k.add(corre, noEspelho); X.aguas.push(corre); const l = LAGUINHO;
    const d = new T.CircleGeometry(l.r + .25, 40).rotateX(-Math.PI / 2), D = peca(d, new T.ShaderMaterial({ transparent: true, uniforms: { uT: U.uT }, vertexShader: 'varying vec3 w; varying vec2 l; void main(){ l=position.xz; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: `varying vec3 w; varying vec2 l; uniform float uT; void main(){ float d=distance(l,vec2(0.,1.35)); vec3 n=normalize(vec3(sin(l.x*5.+uT*1.6)*.06,1.,sin(l.y*6.-uT*1.3)*.06)),v=normalize(cameraPosition-w); float f=pow(1.-max(dot(n,v),0.),3.); vec3 c=mix(vec3(.08,.38,.42),vec3(.50,.72,.74),.15+f*.6); float o=smoothstep(.82,1.,sin(d*13.-uT*5.))*smoothstep(2.4,.2,d); c+=o*.35+smoothstep(.55,.1,d+sin(uT*9.+l.x*20.)*.07)*.6; c+=smoothstep(1.8,2.1,length(l))*.12; gl_FragColor=vec4(c,.88);\n${FIM}}` }), l.x, l.y, l.z, k, false); const ult = quedas.at(-1); D.userData = { solto: 1, alcance: 45, espelho: 13, queda: V3(ult.x, l.y, ult.z) }; X.aguas.push(D); for (const w of quedas) { const e = criaEspuma(w === ult ? { ...w, y: l.y } : w); k.add(e); X.aguas.push(e); }
    const TONS = [['#6f6c66', '#a19c91'], ['#77705f', '#ab9f87'], ['#5e6162', '#8d908c'], ['#7d6a58', '#a8937b']], seixo = (x, z, e, sem, gi, det = 6) => { const s = Math.abs(sem) % 9, g = rocha(s + 40, { det, cortes: 11 + s % 4 * 2, musgo: 0, gasta: .07, tam: [1, .60 + s % 3 * .08, .72 + s % 4 * .08], tons: TONS[s % 4] }); g.deleteAttribute('uv'); peca(g, mSeixo, x, altura(x, z) + e * .16, z, k).rotation.set(s % 3 * .08 - .08, gi, 0); k.children.at(-1).scale.setScalar(e); };
    // as pedras que partem a queda, cada uma com seus respingos
    batidas.forEach((o, i) => { const g = rocha(63 + i * 5, { det: 8, cortes: 9, musgo: 0, gasta: .12, tam: [1.05, .72, 1], tons: ['#3f3b33', '#6a6356'] }); g.deleteAttribute('uv'); const e = o.r * 1.15, f = -.14; const K = peca(g, mSeixo, o.x + o.dx * f, o.y - e * .30, o.z + o.dz * f, k); K.scale.set(e * 1.25, e * .9, e * 2.2); K.rotation.set(.22, Math.atan2(o.dx, o.dz), .12 - i * .1); /* comprida para trás: nasce da parede */ const s = criaEspuma({ x: o.x + o.dx * (f + e * 1.6), y: o.y + e * .42, z: o.z + o.dz * (f + e * 1.6), dx: o.dx, dz: o.dz, larg: e * .7, so: [0, 46, 6] }); k.add(s); X.aguas.push(s); });
    for (let i = 0; i < 17; i++) { const a = i / 17 * TAU + 1.75, R = l.r + .32 + r() * .16, x = l.x + Math.cos(a) * R, z = l.z + Math.sin(a) * R, e = entre(.24, .42); if (z > l.z + 1.75) continue; seixo(x - Math.cos(a) * .10, z - Math.sin(a) * .10, e * (i % 3 ? .92 : 1.25), i, r() * 6); }
    { const R = dado(77); for (let i = 0; i < 54; i++) { const a = R() * TAU, d = l.r + (R() < .4 ? -.02 - R() * .22 : .1 + R() * .5), x = l.x + Math.cos(a) * d, z = l.z + Math.sin(a) * d; if (z < l.z + 1.7) seixo(x, z, .06 + R() ** 2 * .15, i, R() * 6, 3); } } for (const [x, z, e] of [[-5.75, 18.7, .5], [-4.3, 18.8, .42], [-5, 19.25, .62], [-5.6, 16.6, .3], [-4.3, 16.5, .28], [-5.1, 10.4, .3], [-3.7, 10.3, .34]]) seixo(x, z, e * 1.1, x * 7 | 0, x * 9);
    for (const [x, z, R] of [[-5.3, 8, .24], [-4.9, 7.5, .19], [-3.4, 8.3, .22], [-3.7, 7.6, .16]]) { const v = peca(flor('vitoria', R, R > .2), matFlor({ lod: [0, 40] }), x, l.y + .012, z, k, false); v.rotation.y = r() * 6; v.userData.solto = 1; }
    { const x = -4.8, z = 13.7, y = altura(-2.9, 13.1), g = new T.Group(); g.position.set(x, y, z); g.rotation.y = Math.atan2(-6, 2.4) + Math.PI / 2; k.add(g); for (let i = -4; i <= 4; i++) peca(new T.BoxGeometry(.27, .08, 1.5), mDeck, i * .29, .1 - i * i * .004, 0, g).rotation.z = -i * .02; for (const s of [-.62, .62]) peca(ripa([[-1.35, -.02, s], [0, .06, s], [1.35, -.02, s]], [0, 0, 1], .12, .14), mViga, 0, 0, 0, g); solido(x, z, 1.05, y + .13); }
  }, 16);

  // ---------- feirinha e lojinhas ----------
  criaFeira(X, K); criaClareira(X, K);

  // ---------- postes com flâmula, estandartes, cercas e varais de bandeirinhas ----------
  const postes = []; ESCADAS.forEach((e, i) => { for (const [f, s] of i === 0 ? [[.02, 1], [.36, -1], [.72, 1]] : i === 1 ? [[.05, 1], [.5, -1], [.97, 1], [.97, -1]] : [[.02, i === 2 ? 1 : -1], [.98, i === 2 ? -1 : 1]]) { const q = Math.min(23, f * 24 | 0), a = e.p[q], b = e.p[q + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); postes.push([a[0] + (b[1] - a[1]) / l * 1.72 * s, a[1] - (b[0] - a[0]) / l * 1.72 * s, Math.atan2(-(b[0] - a[0]), -(b[1] - a[1]))]); } });
  parte('postes', 85, k => flamulas(k, postes, { peca, mViga, lanterna, janelas, solido }));
  parte('estandartes', 85, k => { [[4.7, 11.5, '#2c5560', 1], [-3.4, 20.2, '#5b2f63', 0], [3.3, 20.1, '#285236', 1], [-9.2, -13.4, '#5b2f63', 0], [2.2, -9.1, '#285236', 1]].forEach(([x, z, cor, jeito]) => { if (naEscada(x, z, 1.5)) return; const g = new T.Group(); g.position.set(x, altura(x, z), z); g.rotation.y = Math.atan2(-x, -z); k.add(g); g.updateMatrixWorld(true); const p = g.localToWorld(V3(-.67, 0, 0)); solido(p.x, p.z, .10, 99); estandarte(g, { peca }, cor, jeito); }); });
  parte('cercas', 60, k => { const g = []; PATAMARES.forEach((q, qi) => { const l = margem.filter(a => a.qi === qi && (qi === 1 ? a.z < 27 && (a.x > 3.4 || a.x < -7) : qi === 0 ? a.z < 25 && (a.x > 14.5 || a.x < -15) : a.z > -24 && Math.abs(a.x) > 11)); let u = null; l.forEach((a, i) => { if (i % 2) return; const x = a.x - a.mx * .32, z = a.z - a.mz * .32, y = altura(a.x - a.mx * .5, a.z - a.mz * .5), h = .72 + r() * .14; if (noRiacho(x, z) < .5 || naEscada(x, z, 2)) { u = null; return; } g.push(new T.CylinderGeometry(.045, .06, h + .2, 5).rotateZ(entre(-.06, .06)).translate(x, y + h / 2 - .05, z)); if (u && Math.hypot(x - u[0], z - u[2]) < 1.8) for (const b of [.3, .58]) { const A = V3(u[0], u[1] + b, u[2]), B = V3(x, y + b + entre(-.04, .04), z), d = A.distanceTo(B); g.push(new T.CylinderGeometry(.028, .034, d + .14, 5).applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, B.clone().sub(A).normalize())).translate(...A.add(B).multiplyScalar(.5).toArray())); } u = [x, y, z]; }); }); if (g.length) peca(mergeGeometries(g), mViga, 0, 0, 0, k); });
  const some = (m, a, b) => { m.customProgramCacheKey = () => 'some' + a + b; m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{ float d=length(vViewPosition); if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=smoothstep(${a.toFixed(2)},${b.toFixed(2)},d)) discard; }`); }; return m; }, mBand = some(std('#fff', { vertexColors: true, side: DS, roughness: .9 }), 1.5, 2.8), mFio = some(std('#6b4a32'), .9, 1.8); mBand.userData.solto = mFio.userData.solto = 1;
  parte('bandeirinhas', 70, k => { const p = [], c = [], u = [], id = [], cores = ['#c8423a', '#f1c453', '#3c9488', '#f6ead0', '#8f74e0'].map(q => new T.Color(q)), topo = altura(0, 0) + 3.55, H = (x, z, h) => V3(x, altura(x, z) + h, z); let n = 0; for (const [A, B] of [[H(8.7, -.95, 2.8), V3(.3, topo, .1)], [V3(-.3, topo, .1), H(-8.1, 1.4, 2.8)], [V3(0, topo, .3), H(4.75, 11.4, 3)], [V3(.2, topo, -.2), H(2.3, -9, 3)], [H(8.7, -.95, 3.5), H(4.75, 11.4, 3.6)]]) { const L = A.distanceTo(B), N = Math.round(L / .42), P = i => { const f = i / N, v = A.clone().lerp(B, f); v.y -= Math.sin(f * Math.PI) * L * .075; return v; }, fio = Array.from({ length: 15 }, (_, i) => P(i / 14 * N)); peca(new T.TubeGeometry(new T.CatmullRomCurve3(fio), 18, .009, 3), mFio, 0, 0, 0, k, false); for (let i = 0; i < N; i++) { const a = P(i + .12), b = P(i + .88), m = a.clone().lerp(b, .5), k0 = p.length / 3, q = cores[n++ % 5]; m.y -= .3; m.x += .03; p.push(...a.toArray(), ...m.toArray(), ...b.toArray()); for (let j = 0; j < 3; j++) { c.push(q.r, q.g, q.b); u.push(0, 0); } id.push(k0, k0 + 1, k0 + 2); } } peca(malha(p, u, id, c), mBand, 0, 0, 0, k); });
  return { podeFlor, portaCasa, bilhete, mPoco: telhado('musgo', '#c8742f') };
}
