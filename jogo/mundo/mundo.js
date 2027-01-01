// Junta tudo: céu, sol, blocos, regiões e bichinhos.
import * as T from 'three';
import { criaColetas } from './coletas.js';
import { criaGente, REDE } from './gente.js';
import { carregaBichos } from './bichos.js';
import { AGUA, LIMITE, LUGARES, LIMPAS, limpo, sorte, altura } from './terreno.js';
import { brilho } from './pintura.js';
import { U, Oclusao, criaBlocos } from './blocos.js';
import { criaGrama } from './grama.js';
import { criaRegioes } from './regioes.js';
import { degrau } from './morro.js';
import { criaVivos } from './vivos.js';
import { criaFlora } from './flora.js';
import { Bloqueio } from './bloqueio.js';
import { criaAlteracoes } from './alteracoes.js';
import { criaLuzinhas } from './luzinhas.js';
import { criaCeu, SOL } from './ceu.js';
import { JEITO } from './jeito.js';
export function criaMundo(render) {
  const cena = new T.Scene(), oclusao = new Oclusao(render, cena), reg = criaRegioes(cena, oclusao), blocos = criaBlocos(cena, oclusao, reg.mPedra), grama = criaGrama(cena, U);
  const ceu = criaCeu(cena), sol = ceu.sol, dir = new T.Vector3(...SOL).multiplyScalar(66); sol.castShadow = true; sol.shadow.mapSize.set(1536, 1536); Object.assign(sol.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 125 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .05;
  const vivos = criaVivos(cena, reg, blocos); for (let i = 0; i < 42; i++) sorte();
  const vg = new T.BufferGeometry(), vp = new Float32Array(300 * 3); for (let i = 0; i < 300; i++) { const l = LUGARES[[3, 5, 1][i % 3]], x = l.x + sorte() * 34 - 17, z = l.z + sorte() * 34 - 17; vp.set([x, altura(x, z) + .4 + sorte() * 3, z], i * 3); } vg.setAttribute('position', new T.BufferAttribute(vp, 3)); const vagas = new T.Points(vg, new T.PointsMaterial({ map: brilho, size: .17, color: '#ffe88a', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); cena.add(vagas);
  const lista = [], ant = new T.Vector3(), novos = []; let tapadas = 0;
  const perto = (x, z) => { lista.length = 0; blocos.perto(x, z, lista); if (flora) { const n = lista.length; flora.perto(x, z, lista); if (LIMPAS.length) for (let i = lista.length - 1; i >= n; i--) if (limpo(lista[i].x, lista[i].z, true)) lista.splice(i, 1); } for (const s of novos) if (Math.abs(s.x - x) < 9 && Math.abs(s.z - z) < 9) lista.push(s); return reg.perto(x, z, lista); };
  const coletas = criaColetas(cena, reg.itens), flora = criaFlora(cena, { podeFlor: reg.podeFlor, solidos: reg.perto, itens: reg.itens });
  for (const f of reg.depois) f();
  const gente = criaGente(cena), bloqueio = new Bloqueio(), pronto = bloqueio.abre().then(b => REDE.b = b).catch(e => console.warn('bloqueio não carregou', e)); let luzinhas = null; carregaBichos().then(M => { luzinhas = criaLuzinhas(cena, M, f => vivos.acordou?.push(f.p)); });
  const mundo = { cena, ceu, gente, bloqueio, get luzinhas() { return luzinhas; }, partes: reg.partes, reg, novos, perto, vivos, flora, aguas: reg.aguas, coletas, itens: reg.itens, assentos: reg.assentos, bilhete: reg.bilhete, portaCasa: reg.portaCasa, grama, sol, oclusao, blocos, aberto: true,
    chao(x, z, y) { let h = Math.max(altura(x, z), degrau(x, z)); { const q = blocos.pisa(x, z); if (q > h && q < h + .5) h = q; } for (const s of perto(x, z)) if (y > s.top - .35 && s.top > h && Math.hypot(x - s.x, z - s.z) < s.r + .1) h = s.top; return y < 50 ? bloqueio.pisa(x, z, y, h) : h; },
    empurra(p) { for (const s of perto(p.x, p.z)) { if (s.so || p.y > s.top - .35 || p.y + 1.5 < s.base) continue; const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), m = s.r + .28; if (d < m && d > .001) { p.x = s.x + dx / d * m; p.z = s.z + dz / d * m; } } gente.empurra(p); bloqueio.move(p, this.chao); { let e = 0; for (const s of perto(p.x, p.z)) if (!s.so && !(p.y > s.top - .35 || p.y + 1.5 < s.base)) e = Math.max(e, s.r + .28 - Math.hypot(p.x - s.x, p.z - s.z)); bloqueio.confere(p, this.chao, e); } const r = Math.hypot(p.x, p.z); if (r > LIMITE) { p.x *= LIMITE / r; p.z *= LIMITE / r; } },
    tapa(x, y, z) { if (y < altura(x, z) + .22) return true; for (const s of perto(x, z)) if ((s.rc || s.r) > .5 && y < s.top && y > s.base && Math.hypot(x - s.x, z - s.z) < (s.rc || s.r) + .15) return true; return false; },
    // cabe a Mavelir em pé aqui, no chão firme e com saída?
    livre(x, z) { const h = altura(x, z); if (h < AGUA + .15 || Math.hypot(x, z) > LIMITE - 2) return false; const c = this.chao(x, z, h + .4); if (c > h + .45 || perto(x, z).some(s => !s.so && s.top > c + .35 && s.base < c + 1.5 && Math.hypot(x - s.x, z - s.z) < s.r + .34)) return false; return bloqueio.livre(x, z, c) && bloqueio.aberto(x, z, c, this.chao); },
    funda: (x, z) => altura(x, z) < AGUA - .75,
    prepara(p) { blocos.anima(p, p, 999); },
    anima(dt, t, p, olho) { mundo.alteracoes?.anima(olho); coletas.anima(t, p); U.uT.value = t; U.uJog.value.copy(p); grama.anima(dt, p); U.uOlho.value.copy(olho); ceu.anima(dt, t, p, olho); oclusao.anima(olho); blocos.anima(p, olho); tapadas = reg.anima(dt, t, olho); flora.anima(olho); const q = 48 / 1536; sol.target.position.set(Math.round(p.x / q) * q, Math.round(p.y / q) * q, Math.round(p.z / q) * q); sol.position.copy(sol.target.position).add(dir);
      gente.anima(dt, t, p, olho); luzinhas?.anima(dt, t, p, olho); vivos.anima(dt, t, p, Math.hypot(p.x - ant.x, p.z - ant.z) / Math.max(dt, .001), olho); ant.copy(p); vagas.visible = JEITO.ar.vagalumes > .5; vagas.material.opacity = .55 + Math.sin(t * 2.2) * .25; vagas.position.y = Math.sin(t * .6) * .25; },
    estat: () => ({ blocosVivos: blocos.estat.vivos, blocosTapados: blocos.estat.tapados, partesTapadas: tapadas }) };
  // o que foi aprovado no mundo editável entra aqui
  mundo.pronto = pronto.then(async () => { const A = mundo.alteracoes = criaAlteracoes(mundo); try { const r = await fetch(new URL('../arte/alteracoes.json', import.meta.url)); if (!r.ok) throw Error(r.status); for (const e of A.varias(await r.json())) console.warn('alteração', e); } catch (e) { console.warn('alterações', e); } return A; });
  return mundo;
}
