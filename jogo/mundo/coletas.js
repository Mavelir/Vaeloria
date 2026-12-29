// Pequenas coisas que a Mavelir pode pegar pelo caminho.
import * as T from 'three';
import { AGUA, LAGO, COGUMELOS, dado, altura, noCaminho } from './terreno.js';
import { pinta, brilho } from './pintura.js';
export function criaColetas(cena, itens) {
  const r = dado(41), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: T.DoubleSide }), liso = (g, c) => pinta(g, k => k.set(c)), todas = [];
  const cria = {
    flor: g => { g.add(new T.Mesh(liso(new T.CylinderGeometry(.012, .016, .42, 6).translate(0, .21, 0), '#5f8a3c'), m)); for (let i = 0; i < 6; i++) g.add(new T.Mesh(liso(new T.SphereGeometry(.075, 8, 5).scale(1, .22, .62).translate(.095, .43, 0).rotateY(i * 1.047), '#ff9ec4'), m)); g.add(new T.Mesh(liso(new T.SphereGeometry(.05, 8, 6).translate(0, .45, 0), '#f2c14e'), m)); },
    cogumelo: g => { for (const [x, z, e] of [[0, 0, 1], [.14, .06, .65]]) { g.add(new T.Mesh(liso(new T.CylinderGeometry(.035 * e, .05 * e, .2 * e, 8).translate(x, .1 * e, z), '#ead9b8'), m)); g.add(new T.Mesh(liso(new T.SphereGeometry(.13 * e, 12, 6, 0, 6.2832, 0, 1.571).scale(1, .75, 1).translate(x, .18 * e, z), '#cf4a35'), m)); } },
    pedra: g => { g.add(new T.Mesh(liso(new T.SphereGeometry(.14, 12, 8).scale(1.25, .5, .9).translate(0, .06, 0), '#93a0ad'), m)); },
  }, nome = { flor: 'Colher a flor', cogumelo: 'Pegar o cogumelo', pedra: 'Pegar a pedra' };
  const poe = (tipo, x, z) => { const y = altura(x, z), g = new T.Group(); if (y < AGUA + .12) return; g.position.set(x, y, z); g.rotation.y = r() * 6; cria[tipo](g); g.traverse(o => { o.castShadow = !!o.isMesh; }); const b = new T.Sprite(new T.SpriteMaterial({ map: brilho, color: '#ffe9a8', transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); b.scale.setScalar(.7); b.position.y = .25; g.add(b); cena.add(g); todas.push({ id: 'coleta', tipo, n: todas.length, nome: nome[tipo], p: new T.Vector3(x, y + .3, z), raio: 1.35, g, b, tem: true }); };
  for (let i = 0; i < 90 && todas.length < 12; i++) { const a = r() * 6.28, d = 24 + r() * 70, x = Math.cos(a) * d, z = Math.sin(a) * d, c = noCaminho(x, z); if (c > 1.6 && c < 4) poe('flor', x, z); }
  for (let i = 0; i < 7; i++) { const a = i * .9 + .3, d = 8.6 + r() * 3; poe('cogumelo', COGUMELOS.x + Math.cos(a) * d, COGUMELOS.z + Math.sin(a) * d); }
  for (let i = 0; i < 40 && todas.filter(c => c.tipo === 'pedra').length < 7; i++) { const a = i * 2.4, d = 23.2 + r() * 2.5; poe('pedra', LAGO.x + Math.cos(a) * d, LAGO.z + Math.sin(a) * d); }
  itens.push(...todas);
  return { todas,
    mostra(pegas) { for (const c of todas) { const tem = !pegas.includes(c.n); if (tem !== c.tem) { c.tem = tem; if (tem) itens.push(c); else itens.splice(itens.indexOf(c), 1); } } },
    anima(t, p) { for (const c of todas) { const d = Math.hypot(c.p.x - p.x, c.p.z - p.z); c.g.visible = c.tem && d < 42; if (c.g.visible) c.b.material.opacity = .32 + Math.sin(t * 2.2 + c.n) * .16; } } };
}
