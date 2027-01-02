// Alterações do mundo escritas em dados: pôr, construir, copiar, esconder, abrir clareira e mudar o céu.
// O mundo editável guarda a lista como rascunho; o mundo principal lê só o que já foi aprovado (arte/alteracoes.json).
// Cada alteração pode ser posta, trocada ou tirada com o jogo aberto, e barra a Mavelir como qualquer outra coisa.
import * as T from 'three';
import { AGUA, LUGARES, CASAS, LOJAS, CASINHAS, BARRACAS, LIMPAS, LIMITE, dado, altura, noCaminho } from './terreno.js';
import { JEITOS, poeJeito, voltaJeito } from './jeito.js';
import { QUEM_E, CORPOS } from './gente.js';
import { degrau, naEscada } from './morro.js';
import { brilho, funde, alivia } from './pintura.js';
import { feitoDe } from './superficies.js';
import { vida, sombraArvore, matArvore, LOD } from './blocos.js';
import { daVila } from './arvores.js';
import { matRocha, pedraSolta } from './pedras.js';
import { nervura } from './nervura.js';
import { matSamambaia } from './samambaia.js';
import { cogumelo, matCogumelo } from './cogumelos.js';
import { menir, coluna, arco, bloco } from './antigas.js';
import { lampiao, CRISTAL_X, CRISTAL_Y } from './lampiao.js';
import { lanterna } from './lanterna.js';
import { estandarte } from './bandeiras.js';
import { riscador, C, N } from './bloqueio.js';
import { texTronco } from '../abertura/bosque.js';
import * as P from './plantas.js';
const TAU = Math.PI * 2, RAD = Math.PI / 180, L = C * N, { floor, min, max, hypot, round, abs } = Math, trava = (v, a, b) => min(b, max(a, +v || 0)), piso = (x, z) => max(altura(x, z), degrau(x, z));

// ---------- do que as coisas são feitas ----------
const DS = T.DoubleSide, FEITOS = {
  madeira: c => feitoDe('prancha', c || '#977458'), tabuas: c => feitoDe('tabuas', c || '#b98458'), viga: c => feitoDe('viga', c || '#8d6a4b'), tronco: c => feitoDe('tronco', c || '#ffffff'),
  pedra: c => feitoDe('muro', c || '#fff3de', { side: DS }), laje: c => feitoDe('laje', c || '#d3cbbb'), tijolo: c => feitoDe('tijolo', c || '#ffffff', { side: DS }), reboco: c => feitoDe('reboco', c || '#fff0d2', { side: DS }),
  telha: c => feitoDe('telha', c || '#b8664a', { side: DS }), ardosia: c => feitoDe('ardosia', c || '#8b8a86', { side: DS }), palha: c => feitoDe('palha', c || '#dacfba', { side: DS }), musgo: c => feitoDe('grama', c || '#ffffff', { side: DS }),
  tecido: c => liso(c || '#8a3f38', { roughness: 1, side: DS }), couro: c => liso(c || '#6b452c', { roughness: .7 }), metal: c => liso(c || '#6f7275', { metalness: .6, roughness: .45 }), ouro: c => liso(c || '#b08a3c', { metalness: .5, roughness: .4 }), liso: c => liso(c || '#b9a184'),
  cristal: c => { const m = liso(c || '#7fb7c8', { roughness: .2 }); m.emissive.set(c || '#7fb7c8'); m.emissiveIntensity = .55; m.userData.brilho = 1; return m; }, luz: c => { const m = liso(c || '#ffd98a', { roughness: .6 }); m.emissive.set(c || '#ffd98a'); m.emissiveIntensity = 1.5; return m; },
  vidro: c => liso(c || '#bcd6d2', { transparent: true, opacity: .34, roughness: .1, depthWrite: false }), agua: c => liso(c || '#4f8f92', { transparent: true, opacity: .72, roughness: .08, depthWrite: false }),
};
const liso = (c, o) => new T.MeshStandardMaterial({ color: c, roughness: .85, ...o });
export const MATERIAIS = Object.keys(FEITOS);

// ---------- formas para construir. Medidas em metros; a posição é o centro da forma ----------
const prisma = (w, h, d) => { const s = new T.Shape(); s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(0, h / 2); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2); };
const pano = (w, h) => { const g = new T.PlaneGeometry(w, h, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / w, y = .5 - p.getY(i) / h; p.setZ(i, Math.sin(x * 19 + y * 2) * .035 * min(1, w) * (.3 + y)); } g.computeVertexNormals(); return g; };
const caixa = (w, h, d) => { const b = min(w, h, d) * .07; if (b < .004) return new T.BoxGeometry(w, h, d); const s = new T.Shape(), x = w / 2 - b, y = h / 2 - b; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSegments: 1, bevelThickness: b, bevelSize: b }).translate(0, 0, b - d / 2); };
const FORMAS = {
  caixa: ([w = 1, h = 1, d = 1]) => caixa(w, h, d), cilindro: ([a = .5, b = a, h = 1]) => new T.CylinderGeometry(b, a, h, 20), cone: ([r = .5, h = 1]) => new T.CylinderGeometry(.001, r, h, 20),
  esfera: ([x = .5, y = x, z = x]) => new T.SphereGeometry(1, 22, 16).scale(x, y, z), meiaesfera: ([r = .5, h = r]) => new T.SphereGeometry(1, 22, 10, 0, TAU, 0, TAU / 4).scale(r, h, r), anel: ([r = .5, e = .08]) => new T.TorusGeometry(r, e, 10, 32).rotateX(TAU / 4), arco: ([r = .8, e = .1]) => new T.TorusGeometry(r, e, 10, 24, Math.PI),
  prisma: ([w = 1, h = .6, d = 1]) => prisma(w, h, d), pano: ([w = 1, h = 1]) => pano(w, h), rocha: ([x = .5, y = x, z = x]) => { const g = P.rocha(3 + round(x * 10) % 5, { musgo: .5, cortes: 13, det: 4 }); g.computeBoundingBox(); const t = g.boundingBox.getSize(new T.Vector3()); return g.scale(2 * x / t.x, 2 * y / t.y, 2 * z / t.z); },
};
export const NOMES_FORMAS = [...Object.keys(FORMAS), 'haste'];

// ---------- coisas prontas ----------
let mPl, mSa, mPeV, mVi, mCt, mRo; const planta = () => mPl ||= nervura(vida(new T.MeshStandardMaterial({ vertexColors: true, side: DS, roughness: .82 }), { vento: .05, topo: 1, folha: 1, lod: [0, 46] })), pedra = () => pedraSolta({ userData: { musgo: .4 } }), antiga = () => mRo ||= matRocha({ musgo: .5, escala: .62 }), cristal = () => mCt ||= new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .16, clearcoat: .6, clearcoatRoughness: .12, emissive: '#3a4c7c', emissiveIntensity: .22 }), secas = () => mPeV ||= nervura(vida(new T.MeshStandardMaterial({ vertexColors: true, side: DS, roughness: .85 }), { vento: .09, pe: 1.6, topo: 2.5, folha: 1 }));
const guarda = new Map(), uma = (k, f) => guarda.get(k) || guarda.set(k, f()).get(k), flor = (nome, raio = .25, diz = '') => ({ diz, raio, planta: 1, alcance: raio > .5 ? 58 : 46, malhas: () => [[uma(nome, () => P[nome]()), planta()]] });
const arvoreSolta = (chave, geo, r, diz) => ({ diz, raio: 2.1, alcance: 130, arvore: r, malhas: () => [[uma(chave, geo), secas(), { sombra: 1 }]] }), rocha = (chave, op, diz) => ({ diz, raio: .8, alcance: 110, duro: 1, malhas: (M, c, k) => { const g = uma(chave + k % 3, () => P.rocha(k % 3 + 2, op)); return [[g, pedraSolta(g), { sombra: 1, sobe: .22 }]]; } });
const mata = (t, diz) => ({ diz, raio: 2.2, alcance: 130, arvore: .42, malhas: M => M.arv[t].map((g, n) => [g, M.mArv[n], { sombra: n < 2, arv: 1, sobe: -.1, de: [0, LOD[0] - 4, LOD[1] - 4][n], ate: [LOD[0] + 4, LOD[1] + 4, 130][n] }]) });
export const PECAS = {
  arvore: mata(0, 'árvore da mata, copa redonda, 6 m'), 'arvore alta': mata(1, 'árvore alta e fina, 8 m'), 'arvore baixa': mata(2, 'árvore baixa e larga, 4,5 m'),
  'arvore grande': { diz: 'a árvore grande do vilarejo, 8 m, copa muito larga', raio: 4, alcance: 130, arvore: .75, malhas: () => [[uma('vila', () => daVila()[0]), mVi ||= matArvore({ abre: 1 }), { sombra: 1, arv: 1 }]] },
  jasmim: arvoreSolta('jasmim', () => P.jasmim(5, ['#d6b45e', '#f1ede0']), .26, 'arvorezinha de flores claras, 3 m'), 'jasmim rosa': arvoreSolta('jasmimR', () => P.jasmim(14, ['#d9b26a', '#e3c3c0']), .26, 'arvorezinha de flores rosadas, 3 m'), 'arvore seca': arvoreSolta('seca', () => P.arvoreSeca(3), .24, 'árvore sem folhas'),
  arbusto: { diz: 'arbusto verde, 1 m', raio: .7, alcance: 62, duro: 0, arvore: .45, baixo: .8, malhas: M => M.arb.map((g, n) => [g, M.mArb[n], { sombra: !n, arv: 1, de: [0, LOD[0] - 4][n], ate: [LOD[0] + 4, LOD[1]][n] }]) },
  'tronco caido': { diz: 'tronco caído com musgo, 2,6 m', raio: 1.4, alcance: 62, duro: 1, malhas: M => [[M.caido, M.mTronco, { sombra: 1, sobe: .13 }]] },
  samambaia: { ...flor('samambaia', .5), malhas: () => [[uma('samambaia', () => P.samambaia()), mSa ||= matSamambaia({ lod: [0, 46] })]] }, margaridas: flor('margaridas', .22, 'moita de margaridas brancas'), 'flores do campo': flor('campo', .22), papoula: flor('papoula', .22, 'papoulas vermelhas'), 'flor azul': flor('azul', .15), sinos: flor('sinos', .2, 'sininhos brancos'), 'moita de sinos': { ...flor('moitaSinos', .6), arvore: .42, baixo: 1.6 }, hibisco: { ...flor('hibisco', .6, 'arbusto com flores grandes'), arvore: .44, baixo: 1.6 }, 'lirio rosa': flor('lirioRosa', .3), 'lirio vermelho': flor('lirioRubro', .25), 'flor de brasa': flor('brasa', .3, 'laranja avermelhada'), lilas: flor('lilas', .5), 'flor roxa': flor('roxa', .22), heliconia: flor('heliconia', .6, 'folhas largas, 1,2 m'), gengibre: flor('gengibre', .6, 'folhas largas e flor'), 'capim seco': flor('capimSeco', .25),
  taboa: { ...flor('taboa', .3, 'planta de beira de água'), malhas: () => [[uma('taboa', () => P.taboa(2)), planta()]], molha: 1 }, nenufar: { ...flor('nenufar', .5, 'folha boiando com flor; só na água'), malhas: () => [[uma('nenufar', () => P.nenufar(2, true)), planta()]], boia: 1, molha: 1 },
  pedra: rocha('clara', { tons: ['#97938a', '#c2beb2'], musgo: .45, cortes: 12 }, 'pedra clara, uns 1,2 m'), 'pedra com musgo': rocha('musgosa', { tons: ['#807c74', '#aaa598'], musgo: 1.1, cortes: 15, tam: [1, .85, .9], gasta: .07, liquen: .5 }), 'pedra vermelha': rocha('rubra', { tons: ['#6f4f3a', '#9f7654'], musgo: 0, cortes: 17 }), 'pedra escura': rocha('noite', { tons: ['#363c45', '#646b74'], musgo: 0, cortes: 15 }),
  'pedra de pisar': { diz: 'pedra chata para fazer caminho, 60 cm', raio: .32, alcance: 60, malhas: () => [[uma('pisada', () => P.pisada(1)), pedra(), { sobe: .012 }]] },
  cristal: { diz: 'cristais azulados do Vale Frio, 1,3 m', raio: .5, alcance: 110, duro: 1, malhas: (M, c, k) => [[uma('cristal' + k % 3, () => P.cristais(k % 3 + 1)), cristal(), { sombra: 1 }]] },
  cogumelo: { diz: 'cogumelo; "tamanho" 1 = 1,6 m de altura, 0.3 = pequeno', raio: .9, alcance: 120, duro: 1, malhas: (M, c, k) => { const g = uma('cogu' + (c || '') + k % 4, () => cogumelo(1.25, .85, c || ['#93432f', '#a5763f', '#7d4a4c', '#8a3524'][k % 4], k % 4 + 31)), m = matCogumelo(); return [[g.chapeu, m.pele, { sombra: 1 }], [g.pe, m.pe, { sombra: 1 }]]; }, corNaForma: 1 },
  'pedra de pe': { diz: 'pedra antiga em pé, 2,6 m', raio: .8, alcance: 130, duro: 1, malhas: (M, c, k) => [[uma('menir' + k % 3, () => menir(2.9, 40 + k % 3)), antiga(), { sombra: 1, sobe: 1.05 }]] }, coluna: { diz: 'coluna antiga de pedra, 3,8 m', raio: .8, alcance: 130, duro: 1, malhas: () => [[uma('coluna', () => coluna(.5, 4, 60, { capitel: true })), antiga(), { sombra: 1, sobe: -.2 }]] }, 'bloco de pedra': { diz: 'bloco antigo de 1 m', raio: .7, alcance: 110, duro: 1, malhas: () => [[uma('bloco', () => bloco(1, .8, 1, { sem: 70, q: .07 })), antiga(), { sombra: 1, sobe: .36 }]] }, 'arco de pedra': { diz: 'arco antigo por onde se passa, 7 m de altura', raio: 2.6, alcance: 150, duro: 1, malhas: () => [[uma('arco', arco), antiga(), { sombra: 1 }]] },
  poste: { diz: 'poste de luz do vilarejo, com cristal aceso, 3,3 m', raio: .5, alcance: 80, duro: 1, luz: [CRISTAL_X, CRISTAL_Y, 0], faz: (g, F) => lampiao(g, F) }, estandarte: { diz: 'estandarte de pano com bordado num mastro de bronze, 3,2 m; aceita cor', raio: .8, alcance: 85, duro: 1, faz: (g, F, cor, k) => estandarte(g, F, cor || '#5b2f63', k % 2) },
  'lanterna no poste': { diz: 'lanterna quente pendurada num poste de madeira, 2,4 m', raio: .5, alcance: 70, duro: 1, luz: [.42, 1.85, 0, '#ffb56a', 1.6], obra: [{ forma: 'haste', de: [0, -.2, 0], ate: [0, 2.35, 0], grossura: .11, material: 'viga' }, { forma: 'haste', de: [-.1, 2.15, 0], ate: [.56, 2.15, 0], grossura: .07, material: 'viga' }, { forma: 'haste', de: [0, 1.7, 0], ate: [.34, 2.12, 0], grossura: .05, material: 'viga' }], faz: (g, F) => lanterna(F.peca, .42, 1.78, 0, g, 1.1) },
  banco: { diz: 'banco de madeira sem encosto, 1,6 m', raio: .8, alcance: 60, duro: 1, obra: [{ forma: 'caixa', tam: [1.6, .09, .42], pos: [0, .46, 0], material: 'madeira' }, ...[-.58, .58].map(x => ({ forma: 'caixa', tam: [.12, .46, .36], pos: [x, .21, 0], material: 'viga' })), { forma: 'caixa', tam: [1.1, .08, .07], pos: [0, .2, 0], material: 'viga' }] },
  mesa: { diz: 'mesa de madeira, 1,6 m', raio: 1, alcance: 60, duro: 1, obra: [{ forma: 'caixa', tam: [1.6, .08, .85], pos: [0, .76, 0], material: 'madeira' }, ...[[-.68, -.32], [.68, -.32], [-.68, .32], [.68, .32]].map(([x, z]) => ({ forma: 'caixa', tam: [.1, .76, .1], pos: [x, .36, z], material: 'viga' })), { forma: 'caixa', tam: [1.3, .08, .06], pos: [0, .22, 0], material: 'viga' }] },
  barril: { diz: 'barril, 85 cm', raio: .4, alcance: 60, duro: 1, obra: [{ forma: 'cilindro', tam: [.29, .36, .43], pos: [0, .2, 0], material: 'madeira' }, { forma: 'cilindro', tam: [.36, .29, .43], pos: [0, .63, 0], material: 'madeira' }, ...[[.1, .315], [.42, .362], [.74, .315]].map(([y, r]) => ({ forma: 'anel', tam: [r, .018], pos: [0, y, 0], material: 'metal' }))] },
  caixote: { diz: 'caixote de madeira, 70 cm', raio: .5, alcance: 60, duro: 1, obra: [{ forma: 'caixa', tam: [.66, .6, .66], pos: [0, .31, 0], material: 'tabuas' }, ...[-.3, .3].flatMap(x => [-.3, .3].map(z => ({ forma: 'caixa', tam: [.08, .66, .08], pos: [x, .31, z], material: 'viga' })))] },
  cerca: { diz: 'pedaço de cerca de madeira com 2 m de comprimento; use formato linha', raio: 1, comprido: 2, alcance: 70, duro: 1, obra: [...[-.96, 0, .96].map(x => ({ forma: 'caixa', tam: [.11, 1.15, .11], pos: [x, .45, 0], material: 'viga' })), ...[.38, .78].map(y => ({ forma: 'caixa', tam: [2, .1, .05], pos: [0, y, .07], material: 'madeira' }))] },
  fogueira: { diz: 'fogueira acesa com pedras em volta, 1,4 m', raio: .8, alcance: 80, duro: 1, luz: [0, .8, 0, '#ff9a4a', 2], obra: [...Array.from({ length: 9 }, (_, i) => ({ forma: 'rocha', tam: [.17, .13, .15], pos: [Math.cos(i * .698) * .58, .07, Math.sin(i * .698) * .58], giro: [0, i * 50, 0], material: 'rocha' })), ...[0, 1, 2, 3, 4].map(i => ({ forma: 'haste', de: [Math.cos(i * 1.257) * .36, .03, Math.sin(i * 1.257) * .36], ate: [Math.cos(i * 1.257 + 2.9) * .07, .48, Math.sin(i * 1.257 + 2.9) * .07], grossura: .1, material: 'tronco' })), ...[[0, .34, .15, .34, '#ff9a3c'], [.09, .27, .1, .25, '#ffc663'], [-.08, .25, .1, .22, '#ff7a2c']].map(([x, y, r, h, cor]) => ({ forma: 'esfera', tam: [r, h, r], pos: [x, y, x / 2], material: 'luz', cor }))], halos: [['#ff9a4a', 2.6, 0, .6, 0, .5]] },
  caminho: { diz: 'laje grande de pedra para pátio, 2 m', raio: 1, alcance: 75, malhas: (M, c, k) => [[uma('laje' + k % 2, () => P.laje(k % 2 + 2, ['#97938a', '#c2beb2'], .4)), pedra(), { sombra: 1 }]] },
};

// ---------- céu e luz de cada lugar ----------
export const TONS = { zenite: [0], horizonte: [1], nevoa: [2], densidade_nevoa: [3, .002, .03], cor_sol: [4], forca_sol: [5, 0, 5.5], luz_de_cima: [6], luz_do_chao: [7], forca_luz: [8, .25, 2.6], raios: [9, 0, 2], nuvens: [10, 0, 1.2], viveza: [11, .5, 1.25] };

export function criaAlteracoes(mundo, { aoMudar } = {}) {
  const { cena, reg, bloqueio, blocos, flora, grama, ceu } = mundo, moldes = blocos.moldes, ops = new Map(), vivos = new Map(), originais = Object.fromEntries(Object.entries(ceu.tons).map(([k, l]) => [k, l.map(v => v.isColor ? v.clone() : v)]));
  const mOuro = liso('#b08a3c', { metalness: .5, roughness: .4 }), mPedra = feitoDe('laje', '#bdb3a2'), O = new T.Object3D(), cor = new T.Color();
  const peca = (g, m, x, y, z, pai, sombra = true) => { const k = new T.Mesh(g, m); k.position.set(x, y, z); k.castShadow = sombra; k.receiveShadow = true; pai.add(k); return k; };
  const halo = (c, e, x, y, z, pai, op = .55) => { const s = new T.Sprite(new T.SpriteMaterial({ map: brilho, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op })); s.scale.setScalar(e); s.position.set(x, y, z); pai.add(s); return s; }, F = { peca, halo, mOuro, mPedra };

  // ---------- o que já existe e pode ser copiado, movido ou escondido ----------
  const alvos = new Map(); { const perto = (x, z, r) => reg.partes.filter(p => ['', 'miudos', 'canteiro'].includes(p.g.name) && hypot(p.c.x - x, p.c.z - z) < r), poe = (nome, x, z, r, partes, op = {}) => partes.length && alvos.set(nome, { nome, x, z, r, partes, frente: op.frente ?? Math.atan2(-x, -z), ...op });
    const NC = ['casa da família', 'torre', 'casa longa', 'casa cogumelo', 'casa da árvore', 'torrinha', 'sobrado'], giroDe = l => l.find(p => p.n && p.g.name !== 'miudos')?.g.rotation.y;
    CASAS.forEach((c, i) => { const l = perto(c.x, c.z, 6.4); poe(NC[i], c.x, c.z, 4.6, l, { presa: i ? 0 : 1, casa: 1, frente: giroDe(l) }); }); for (const [x, z, t] of LOJAS) { const l = perto(x, z, 3.4); poe(t, x, z, 4, l, { casa: 1, frente: giroDe(l) }); } CASINHAS.forEach(([x, z, t]) => { const l = perto(x, z, 2.6); poe('casinha ' + t, x, z, 3.2, l, { casa: 1, frente: giroDe(l) }); }); for (const [x, z, t] of BARRACAS) { const l = perto(x, z, 2.4); poe('barraca ' + t, x, z, 2.6, l, { casa: 1, frente: giroDe(l) }); }
    let n = 0; for (const p of reg.partes) { const q = p.g.name; if (q === 'lampiao') poe('poste ' + ++n, p.c.x, p.c.z, .9, [p], { frente: 0 }); else if (q === 'placa') poe('placa da praça', 5, -4.6, 1, [p], { frente: 0 }); else if (['bandeirinhas', 'estandartes', 'cercas', 'mastro', 'troncos', 'cogumelinhos'].includes(q)) poe(q, p.c.x, p.c.z, 0, [p], { so: 'esconder' }); else if (q === 'ruinas') poe('ruínas', p.c.x, p.c.z, 0, [p], { so: 'esconder', presa: 1 }); } }

  // ---------- colisão ----------
  const marca = op => { const V = vivos.get(op.id), dif = V.dif = new Map(); const ponto = (x, y, z) => { const i = floor(x / C), j = floor(z / C), I = floor(i / N), J = floor(j / N), c = (I + 512) * 1024 + J + 512; let q = bloqueio.m.get(c); if (!q) { let b = 99; for (let a = 0; a <= 8; a++) for (let e = 0; e <= 8; e++) b = min(b, altura((I + a / 8) * L, (J + e / 8) * L)); bloqueio.m.set(c, q = { base: b - .25, d: new Uint32Array(N * N * 2) }); } const n = floor((y - q.base) / C); if (n < 0 || n > 63) return; const k = ((j % N + N) % N * N + (i % N + N) % N) * 2 + (n >> 5), b = (1 << (n & 31)) >>> 0; if (q.d[k] & b) return; q.d[k] |= b; let D = dif.get(c); if (!D) dif.set(c, D = new Map()); D.set(k, (D.get(k) || 0) | b); }, anda = riscador(ponto); V.g.updateMatrixWorld(true); for (const o of V.duros) anda(o); };
  const desmarca = V => { if (!V.dif) return false; for (const [c, D] of V.dif) { const q = bloqueio.m.get(c); if (q) for (const [k, b] of D) q.d[k] &= ~b; } const t = V.dif; V.dif = null; return t; };
  // quem divide quadradinhos com o que saiu é riscado de novo, e quem divide com esse também
  const remarca = (tocou, menos) => { const toca = new Set(tocou.keys()), l = new Set(); for (let mais = true; mais;) { mais = false; for (const [id, V] of vivos) if (id !== menos && V.dif && !l.has(id) && [...V.dif.keys()].some(c => toca.has(c))) { l.add(id); for (const c of V.dif.keys()) toca.add(c); mais = true; } } for (const id of l) desmarca(vivos.get(id)); for (const id of l) marca(ops.get(id)); };

  // ---------- montar ----------
  function obra(pecas) {
    const g = new T.Group(); for (const p of pecas.slice(0, 120)) { const m = p.material === 'rocha' ? pedra() : (FEITOS[p.material] || FEITOS.madeira)(p.cor); let geo, k;
      if (p.forma === 'haste') { const a = new T.Vector3(...(p.de || [0, 0, 0])), b = new T.Vector3(...(p.ate || [0, 1, 0])), e = trava(p.grossura ?? .1, .01, 3), d = b.clone().sub(a), h = d.length() || .01; geo = new T.CylinderGeometry(e / 2, e / 2, h, 10); k = peca(geo, m, ...a.add(b).multiplyScalar(.5).toArray(), g); k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); }
      else { const tam = (Array.isArray(p.tam) ? p.tam : [p.tam ?? 1]).map(v => trava(v, .005, 40)); geo = (FORMAS[p.forma] || FORMAS.caixa)(tam); k = peca(geo, m, ...(p.pos || [0, 0, 0]).map(v => trava(v, -40, 60)), g); const [x = 0, y = 0, z = 0] = p.giro || []; k.rotation.set(x * RAD, y * RAD, z * RAD, 'YXZ'); }
      if (m.transparent || p.material === 'luz') { k.castShadow = false; if (m.transparent) k.renderOrder = 3; } if (p.material === 'rocha') k.material = pedra(); if (p.mole) { k.userData.solto = 1; k.userData.mole = 1; } }
    return funde(g);
  }
  const poeEm = (g, [x, z, gi = 0, e = 1], op) => { g.position.set(x, piso(x, z) + (op.y || 0), z); g.rotation.y = gi; g.scale.setScalar(e * (op.tam || 1)); };
  function monta(op) {
    const g = new T.Group(), V = { g, duros: [], luzes: [], solidos: [], trocas: [], limpas: [], alcance: 90 }, tam = op.tam || 1; g.name = 'alteracao'; const LU = (pai, [x, y, z, c, f]) => { pai.updateMatrixWorld(true); V.luzes.push(Object.assign(pai.localToWorld(new T.Vector3(x, y, z)), c ? { cor: c, f } : {})); };
    const unidades = (molde, d, halos, alcance, duro) => { const leve = d && d.children.length ? alivia(d) : null; op.pontos.forEach((p, i) => { const q = new T.Group(); poeEm(q, p, op); const a = i ? molde.clone(true) : molde; q.add(a); if (leve) { const b = i ? leve.clone(true) : leve; b.visible = false; q.add(b); V.trocas.push([q, a, b, alcance * .5]); } for (const h of halos || []) halo(h[0], h[1], h[2], h[3], h[4], q, h[5]); g.add(q); if (duro) V.duros.push(a); }); };
    if (op.tipo === 'peca') {
      const M = PECAS[op.peca]; if (!M) throw Error('Não existe a peça ' + op.peca); V.alcance = M.alcance;
      if (M.malhas) { const grupos = new Map(); op.pontos.forEach((p, i) => { const k = M.malhas.length > 2 ? i % 4 : 0; (grupos.get(k) || grupos.set(k, []).get(k)).push(p); }); for (const [k, l] of grupos) for (const [geo, mat, q = {}] of M.malhas(moldes, op.cor, k)) { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach(([x, z, gi = 0, e = 1], i) => { const E = e * tam, chao = M.boia ? AGUA + .03 : M.molha ? altura(x, z) : piso(x, z); O.position.set(x, chao + (op.y || 0) + (q.sobe || 0) * E - (M.planta && !M.boia ? .03 : 0), z); O.rotation.set(0, gi, 0); O.scale.setScalar(E); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, op.cor && !M.corNaForma ? cor.set(op.cor) : cor.setScalar(q.arv ? .86 + i * 37 % 10 * .025 : 1)); }); m.computeBoundingSphere(); m.castShadow = !!q.sombra; m.receiveShadow = true; if (q.arv) m.customDepthMaterial = sombraArvore(); if (q.ate) { m.userData.de = q.de; m.userData.ate = q.ate; (V.niveis ||= []).push(m); } g.add(m); if (M.duro) V.duros.push(m); } }
      else { const molde = M.obra ? obra(M.obra) : null, base = new T.Group(); if (molde) base.add(molde); if (M.faz) { const b = new T.Group(); M.faz(b, F, op.cor, op.semente || 0); funde(b); base.add(b); } unidades(base, null, M.halos, M.alcance, M.duro); }
      if (M.luz) g.children.forEach(q => LU(q, M.luz)); for (const [x, z, , e = 1] of op.pontos) { const E = e * tam, y = piso(x, z); if (M.arvore) V.solidos.push({ x, z, r: M.arvore * E * (M.baixo ? 1 : 1.25), rc: M.arvore * E, top: M.baixo ? y + M.baixo * E : 99, base: -9 }); if (!M.planta && M.raio * E > .3) V.limpas.push({ x, z, r: M.arvore ? .5 : M.raio * E * .8 }); }
    } else if (op.tipo === 'obra') {
      const a = obra(op.pecas), b = new T.Box3().setFromObject(a), r = max(b.max.x - b.min.x, b.max.z - b.min.z) / 2; V.raio = r; V.alcance = r > 4 ? 170 : r > 1.5 ? 120 : 75; const H = op.pecas.filter(p => p.brilho || p.material === 'luz').slice(0, 6).map(p => { const c = p.cor || '#ffd98a', q = p.forma === 'haste' ? p.de.map((v, i) => (v + p.ate[i]) / 2) : p.pos || [0, 0, 0]; return [c, trava(typeof p.brilho === 'number' ? p.brilho : 1.2, .2, 8), ...q, .4]; });
      unidades(a, r > .8 ? a : null, H, V.alcance, !op.atravessa); g.children.forEach(q => { for (const h of H.slice(0, 2)) LU(q, [h[2], h[3], h[4], h[0], 1.6]); }); const c = b.getCenter(new T.Vector3()); for (const [x, z, gi = 0, e = 1] of op.pontos) { const E = e * tam, X = x + (c.x * Math.cos(gi) + c.z * Math.sin(gi)) * E, Z = z + (c.z * Math.cos(gi) - c.x * Math.sin(gi)) * E, baixo = b.min.y * E + (op.y || 0) < .6; if (baixo) V.limpas.push({ x: X, z: Z, r: r * E * .92, tudo: r * E > 1.1 && b.max.y > 1 }); }
    } else if (op.tipo === 'copia' || op.tipo === 'mundo' && op.pontos?.length) {
      const A = alvos.get(op.de || op.alvo); if (!A) throw Error('Não conheço ' + (op.de || op.alvo)); const o = new T.Vector3(A.x, piso(A.x, A.z), A.z); V.alcance = A.casa ? 175 : 80; V.raio = A.r;
      for (const p of op.pontos) { const q = new T.Group(); poeEm(q, [p[0], p[1], (p[2] || 0) - A.frente, p[3]], op); g.add(q); for (const P0 of A.partes) { const c = P0.g.clone(true), fila = [[P0.g, c]]; while (fila.length) { const [a, b] = fila.pop(); if (a.customDepthMaterial) b.customDepthMaterial = a.customDepthMaterial; a.children.forEach((f, i) => fila.push([f, b.children[i]])); } c.position.sub(o); c.visible = true; q.add(c); if (P0.n) { const [a, b] = P0.n.map(n => c.children[P0.g.children.indexOf(n)]); a.visible = true; b.visible = false; V.trocas.push([q, a, b, P0.troca || 46]); for (const f of c.children) if (f !== b) V.duros.push(f); } else V.duros.push(c); } V.limpas.push({ x: p[0], z: p[1], r: A.r * (p[3] || 1) * tam, tudo: A.r > 1.1 }); if (A.nome.startsWith('poste')) LU(q, [0, CRISTAL_Y, 0]); }
    }
    if (op.tipo === 'limpa') V.limpas.push({ x: op.x, z: op.z, r: op.r, tudo: op.tudo });
    return V;
  }

  // ---------- esconder o que já existe ----------
  function esconde(op, V) {
    const A = alvos.get(op.alvo); if (!A || A.presa) throw Error(op.alvo + ' não pode sair do lugar'); const cols = new Map(), nota = (x, y, z) => { const i = floor(x / C), j = floor(z / C); cols.set(i * 100003 + j, [i, j]); }, anda = riscador(nota);
    for (const p of A.partes) { p.oculta = true; p.g.visible = false; for (const f of p.n ? p.g.children.filter(c => c !== p.n[1]) : [p.g]) anda(f); } V.apagou = [];
    let i0 = 1e9, i1 = -1e9, j0 = 1e9, j1 = -1e9; for (const [i, j] of cols.values()) { i0 = min(i0, i); i1 = max(i1, i); j0 = min(j0, j); j1 = max(j1, j); }
    if (A.r && i1 - i0 < 200 && j1 - j0 < 200) { const fora = new Set(), W = (i, j) => i * 100003 + j, f = [[i0 - 1, j0 - 1]]; fora.add(W(i0 - 1, j0 - 1)); while (f.length) { const [i, j] = f.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, k = W(u, v); if (u < i0 - 1 || u > i1 + 1 || v < j0 - 1 || v > j1 + 1 || fora.has(k) || cols.has(k)) continue; fora.add(k); f.push([u, v]); } } for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) if (!fora.has(W(i, j))) cols.set(W(i, j), [i, j]); } // o miolo cercado também sai
    for (const [i, j] of cols.values()) { const c = (floor(i / N) + 512) * 1024 + floor(j / N) + 512, q = bloqueio.m.get(c); if (!q) continue; const k = ((j % N + N) % N * N + (i % N + N) % N) * 2; for (const e of [k, k + 1]) if (q.d[e]) { V.apagou.push([c, e, q.d[e]]); q.d[e] = 0; } }
    V.fora = A.r ? [...reg.solidos()].filter(s => !s.fora && hypot(s.x - A.x, s.z - A.z) < A.r) : []; for (const s of V.fora) s.fora = true; V.luzFora = A.r ? reg.luzes.filter(l => hypot(l.x - A.x, l.z - A.z) < A.r + .4) : []; for (const l of V.luzFora) reg.luzes.splice(reg.luzes.indexOf(l), 1);
    const caixa = new T.Box3(new T.Vector3(i0 * C, -99, j0 * C), new T.Vector3(i1 * C, 99, j1 * C)); V.dif = new Map(); V.vizinhos = reg.partes.filter(p => !p.oculta && !['patamar', 'escadas', 'riacho', 'praca'].includes(p.g.name) && p.v.caixa.intersectsBox(caixa)).flatMap(p => p.n ? p.g.children.filter(c => c !== p.n[1]) : [p.g]);
  }
  const mostra = (op, V) => { for (const p of alvos.get(op.alvo)?.partes || []) p.oculta = false; for (const [c, k, v] of V.apagou || []) { const q = bloqueio.m.get(c); if (q) q.d[k] |= v; } for (const s of V.fora || []) s.fora = false; reg.luzes.push(...V.luzFora || []); };

  // ---------- grama, flores e árvores saem de onde nasceu coisa nova ----------
  const inteiras = new Map(); function arruma(mexeu) {
    LIMPAS.length = 0; for (const V of vivos.values()) LIMPAS.push(...V.limpas); grama.raspa(LIMPAS);
    for (const l of mexeu) blocos.refaz(l.x, l.z, l.r);
    for (const [m, alcance] of flora.grupos) { const s = m.boundingSphere, arv = alcance > 60; if (!inteiras.has(m) && !LIMPAS.some(l => hypot(l.x - s.center.x, l.z - s.center.z) < s.radius + l.r)) continue; const a = m.instanceMatrix, o = inteiras.get(m) || inteiras.set(m, a.array.slice()).get(m); let some = 0; a.array.set(o); for (let i = 0; i < m.count; i++) { const x = o[i * 16 + 12], z = o[i * 16 + 14]; if (LIMPAS.some(l => (l.tudo || !arv) && hypot(x - l.x, z - l.z) < l.r)) { a.array.fill(0, i * 16, i * 16 + 12); some++; } } if (!some) inteiras.delete(m); a.needsUpdate = true; }
  }
  function tons() { for (const [k, l] of Object.entries(originais)) l.forEach((v, i) => { if (v.isColor) ceu.tons[k][i].copy(v); else ceu.tons[k][i] = v; }); for (const op of ops.values()) if (op.tipo === 'ceu') for (const k of op.lugar === 'todos' ? Object.keys(originais) : [op.lugar]) if (ceu.tons[k]) for (const [n, v] of Object.entries(op.tons)) { const t = TONS[n]; if (!t || v === undefined) continue; if (t.length === 1) ceu.tons[k][t[0]].set(v); else ceu.tons[k][t[0]] = trava(v, t[1], t[2]); } }
  // ---------- moradores e o jeito das coisas vivas ----------
  function confereVida(op) { if (op.tipo === 'jeito' && !JEITOS[op.de]) throw Error('não conheço o jeito de ' + op.de); if (op.tipo !== 'morador') return; if (op.quem ? !QUEM_E.includes(op.quem) : !CORPOS.includes(op.corpo)) throw Error('não conheço o morador ' + (op.quem || op.corpo)); if (!op.quem && !op.pontos?.length) throw Error('faltou o lugar do morador'); }
  const jeitos = () => { voltaJeito(); for (const op of ops.values()) if (op.tipo === 'jeito') poeJeito(op.de, op.v); };
  const tinta = h => { if (!h) return undefined; const c = new T.Color(h); return [c.r, c.g, c.b].map(v => .25 + v * 2.2); };
  function morador(op, V) {
    let vale = true; V.desfaz = () => { vale = false; }; mundo.gente.pronta.then(M => {
      if (!vale || !M) return; const G = mundo.gente, p = op.pontos?.[0], sobe = p ? piso(p[0], p[1]) - altura(p[0], p[1]) : 0, lugar = p ? { x: p[0], z: p[1], giro: p[2] || 0, sobe, y: undefined } : {}, rota = op.rota?.length > 1 ? { rota: op.rota.map(q => [...q]), passo: op.passo || .8, sobe: 0 } : p || op.rota ? { rota: undefined } : {};
      if (op.quem) { const m = G.l.find(q => q.rotulo === op.quem); if (!m) return; const era = { o: m.o, casa: m.casa, giro: m.giro, i: m.i, fora: m.fora, R: m.R }, e0 = m.p.clone(); m.o = { ...m.o, ...lugar, ...rota }; m.fora = !!op.some; if (p) { m.p.set(p[0], 0, p[1]); m.giro = m.casa = p[2] || 0; } m.i = 0; m.para = 0; m.vel = 0; m.chao(); V.desfaz = () => { vale = false; Object.assign(m, era); m.p.copy(e0); m.vel = 0; m.chao(); }; }
      else { const m = G.nasce(op.corpo, { ...lugar, ...rota, ...(op.alto && { alto: trava(op.alto, .5, 2.2) }), ...(op.pano && { pano: tinta(op.pano) }), ...(op.pelo && { pelo: tinta(op.pelo) }), R: .28 }); m.rotulo = op.nome; V.desfaz = () => { vale = false; G.tira(m); }; }
    });
  }
  function solta(op, V) { V.desfaz?.(); const t = desmarca(V); if (V.apagou) mostra(op, V); cena.remove(V.g); V.g.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.isMesh && op.tipo === 'obra') o.geometry.dispose(); }); for (const l of V.luzes) { const i = reg.luzes.indexOf(l); if (i >= 0) reg.luzes.splice(i, 1); } for (const s of V.solidos) { const i = mundo.novos.indexOf(s); if (i >= 0) mundo.novos.splice(i, 1); } if (t) remarca(t, op.id); }

  const A = {
    ops, alvos, get total() { return ops.size; },
    // põe (ou troca, se o id já existe). Se algo der errado, o mundo fica como estava
    poe(op, junto) {
      confereVida(op); const nova = ['ceu', 'jeito', 'morador'].includes(op.tipo) ? { g: new T.Group(), duros: [], luzes: [], solidos: [], trocas: [], limpas: [], alcance: 0 } : monta(op); const velho = ops.get(op.id), W = vivos.get(op.id), mexeu = [...nova.limpas, ...W?.limpas || []]; if (op.tipo === 'mundo') { const q = alvos.get(op.alvo); if (!q || q.presa) throw Error(op.alvo + ' não pode sair do lugar'); } if (W) { solta(velho, W); vivos.delete(op.id); }
      if (op.tipo === 'mundo') esconde(op, nova); ops.set(op.id, op); vivos.set(op.id, nova); cena.add(nova.g); nova.g.updateMatrixWorld(true); if (nova.duros.length || nova.vizinhos) { const so = nova.duros; nova.duros = [...so, ...nova.vizinhos || []]; marca(op); } const b = new T.Box3().setFromObject(nova.g); nova.c = b.isEmpty() ? null : b.getCenter(new T.Vector3()); nova.raio = b.isEmpty() ? 0 : b.getSize(new T.Vector3()).length() / 2; nova.alto = b.isEmpty() ? 0 : b.max.y; reg.luzes.push(...nova.luzes); mundo.novos.push(...nova.solidos);
      if (op.tipo === 'morador') morador(op, nova); if (op.tipo === 'jeito') jeitos(); if (op.tipo === 'ceu' || velho?.tipo === 'ceu') tons(); if (junto) junto.push(...mexeu); else if (mexeu.length) arruma(mexeu); aoMudar?.(); return nova;
    },
    tira(id, junto) { const op = ops.get(id), V = vivos.get(id); if (!op) return null; solta(op, V); ops.delete(id); vivos.delete(id); if (op.tipo === 'ceu') tons(); if (op.tipo === 'jeito') jeitos(); if (junto) junto.push(...V.limpas); else if (V.limpas.length) arruma(V.limpas); aoMudar?.(); return op; },
    varias(l) { const j = [], erros = []; for (const op of l) try { this.poe(op, j); } catch (e) { erros.push(op.id + ': ' + e.message); } if (j.length) arruma(j); return erros; },
    viva: id => vivos.get(id),
    // que alteração está neste ponto?
    em(x, z, folga = .6) { let m = null, d0 = 1e9; for (const [id, op] of ops) for (const p of op.pontos || []) { const V = vivos.get(id), r = (op.tipo === 'peca' ? PECAS[op.peca].raio : V.raio && min(V.raio, 8) || 1) * (p[3] || 1) * (op.tam || 1) + folga, d = hypot(p[0] - x, p[1] - z); if (d < r && d < d0) { d0 = d; m = op; } } return m; },
    alvoEm(x, z) { let m = null, d0 = 1e9; for (const a of alvos.values()) { const d = hypot(a.x - x, a.z - z); if (a.r && d < a.r + .3 && d < d0 && !a.partes[0].oculta) { d0 = d; m = a; } } return m; },
    // espalha pontos livres: solto (manchas), roda (volta inteira) ou linha
    pontos({ x, z, quantos = 1, raio = 0, formato = 'solto', x2, z2, giro, semente = 1, peca: nome, tam = 1, varia = .2 }) {
      const M = PECAS[nome] || { raio: .6 }, r = dado(semente * 977 + 13), l = [], R0 = M.raio * tam, gi = () => giro === undefined || giro === null ? r() * TAU : giro * RAD, E = () => +(1 + (r() - .5) * 2 * varia).toFixed(2), p = (a, b, g, e) => l.push([+a.toFixed(2), +b.toFixed(2), +g.toFixed(3), e]); quantos = trava(round(quantos), 1, 80);
      const cabe = (a, b) => { const h = altura(a, b); if (hypot(a, b) > LIMITE + 14) return false; if (M.boia) return h < AGUA - .2; if (h < AGUA + (M.molha ? -.5 : .1)) return false; if (noCaminho(a, b) < (M.planta ? .9 : M.arvore ? 1.6 : 1) + (M.planta ? 0 : R0 * .4) || naEscada(a, b, 1.5)) return false; for (const s of mundo.perto(a, b)) if (hypot(s.x - a, s.z - b) < s.r + (M.arvore ? 1.1 : R0 * .6)) return false; return bloqueio.livre(a, b, piso(a, b)) && l.every(q => hypot(q[0] - a, q[1] - b) > R0 * (M.planta ? 1.2 : 1.5)); };
      if (formato === 'linha' && x2 !== undefined) { const d = hypot(x2 - x, z2 - z), passo = M.comprido ? M.comprido * tam : d / max(1, quantos - 1), n = M.comprido ? max(1, round(d / passo)) : quantos, a = Math.atan2(x2 - x, z2 - z); for (let i = 0; i < min(n, 80); i++) { const t = M.comprido ? (i + .5) / n : n > 1 ? i / (n - 1) : 0; p(x + (x2 - x) * t, z + (z2 - z) * t, giro === undefined || giro === null ? M.comprido ? a - TAU / 4 : a + TAU / 4 : giro * RAD, 1); } return l; }
      if (formato === 'roda' && raio) { for (let i = 0; i < quantos; i++) { const a = i / quantos * TAU, X = x + Math.cos(a) * raio, Z = z + Math.sin(a) * raio; p(X, Z, Math.atan2(x - X, z - Z) + (M.comprido ? 0 : 0), 1); } return l; }
      if (quantos === 1) { p(x, z, gi(), 1); return l; } const R = raio || R0 * Math.sqrt(quantos) * 1.5; for (let t = 0; t < quantos * 60 && l.length < quantos; t++) { const a = r() * TAU, d = Math.sqrt(r()) * R, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (cabe(X, Z)) p(X, Z, gi(), E()); } return l;
    },
    anima(olho) { for (const V of vivos.values()) { if (!V.c) continue; const d = V.c.distanceTo(olho) - V.raio; V.g.visible = d < V.alcance; if (!V.g.visible) continue; for (const [q, a, b, troca] of V.trocas) { const l = hypot(q.position.x - olho.x, q.position.z - olho.z) > troca; a.visible = !l; b.visible = l; } if (V.niveis) for (const m of V.niveis) { const s = m.boundingSphere, e = s.center.distanceTo(olho); m.visible = e - s.radius < m.userData.ate && e + s.radius > m.userData.de; } } },
    lugares: LUGARES,
  };
  return A;
}
