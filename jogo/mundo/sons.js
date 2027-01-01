// Sons do lugar, feitos na hora: pássaros nas árvores, folhas, água do lago, lareira, poço, sapos e grilos.
// Cada som sai do lado certo do fone e enfraquece com a distância.
import { saida } from '../som.js';
import { PANOS } from './bandeiras.js';
import { JEITO } from './jeito.js';
import { degrau, LAGUINHO } from './morro.js';
import { AGUA, LAGO, VALE, COGUMELOS, RAIO_LAGO, CASAS, S, altura, ruido, noCaminho, livre } from './terreno.js';
const sorte = Math.random, entre = (a, b) => a + sorte() * (b - a);
let L = null, ligado = false, geral = 1, prox = { ave: 0, fogo: 0, gota: 0, sapo: 0, grilo: 0 };
function prepara() {
  const s = saida(); if (!s || !s.c.createStereoPanner) return null; const c = s.c, geral = c.createGain(); geral.gain.value = 0; geral.connect(s.geral);
  const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[d.length - 2000 + i] * (1 - k); }
  const laco = (tipo, f, q) => { const n = c.createBufferSource(), e = c.createBiquadFilter(), g = c.createGain(), p = c.createStereoPanner(); n.buffer = b; n.loop = true; n.loopEnd = 4 - 2000 / c.sampleRate; e.type = tipo; e.frequency.value = f; e.Q.value = q; g.gain.value = 0; n.connect(e).connect(g).connect(p).connect(geral); n.start(0, sorte() * 3); return { e, g, p }; };
  return { c, geral, b, agua: laco('bandpass', 520, .7), brilho: laco('bandpass', 2400, 1.1), folhas: laco('highpass', 2600, .4), pano: laco('bandpass', 780, .6) };
}
const canal = (pan, vol) => { const g = L.c.createGain(), p = L.c.createStereoPanner(); g.gain.value = vol; p.pan.value = Math.max(-.9, Math.min(.9, pan)); g.connect(p).connect(L.geral); return g; };
function assobio(sai, t, de, ate, dur, vol, treme = 0) { const o = L.c.createOscillator(), g = L.c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(de, t); o.frequency.exponentialRampToValueAtTime(ate, t + dur); if (treme) { const m = L.c.createOscillator(), k = L.c.createGain(); m.frequency.value = treme; k.gain.value = de * .06; m.connect(k).connect(o.frequency); m.start(t); m.stop(t + dur); } g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur * .3)); g.gain.exponentialRampToValueAtTime(.0005, t + dur); o.connect(g).connect(sai); o.start(t); o.stop(t + dur + .02); }
function chiado(sai, t, dur, vol, f, q = 1, tipo = 'bandpass') { const s = L.c.createBufferSource(), e = L.c.createBiquadFilter(), g = L.c.createGain(); s.buffer = L.b; e.type = tipo; e.frequency.value = f; e.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(e).connect(g).connect(sai); s.start(t, sorte() * 3); s.stop(t + dur + .02); }
// quatro cantos diferentes, nunca iguais duas vezes
const CANTOS = [
  (s, t) => { const f = entre(3000, 3500); for (let i = 0, n = 2 + sorte() * 3 | 0; i < n; i++) assobio(s, t + i * .19, f * 1.25, f * .86, .13, .5); },
  (s, t) => { const f = entre(3900, 4600); for (let i = 0, n = 5 + sorte() * 6 | 0; i < n; i++) assobio(s, t + i * .075, f, f * entre(1.05, 1.2), .05, .32); },
  (s, t) => { let f = entre(2100, 2600), q = t; for (let i = 0, n = 3 + sorte() * 3 | 0; i < n; i++) { const d = entre(.12, .3); assobio(s, q, f, f *= [1.122, .89, 1.26, .794][sorte() * 4 | 0], d, .42, sorte() < .4 ? 24 : 0); q += d + .05; } },
  (s, t) => { const f = entre(700, 820); assobio(s, t, f, f * .97, .22, .5); assobio(s, t + .34, f * 1.02, f * .9, .42, .55); if (sorte() < .5) assobio(s, t + .95, f, f * .9, .4, .4); },
];
export function sons(dt, p, cam, chuta, sinos = []) {
  L ||= prepara(); if (!L || L.c.state !== 'running') { chuta.length = sinos.length = 0; return; } const t = L.c.currentTime, suave = (a, v, k = .35) => a.setTargetAtTime(v, t, k);
  if (!ligado) { ligado = true; geral = JEITO.sons.geral; L.geral.gain.cancelScheduledValues(t); suave(L.geral.gain, 4 * geral, .8); for (const k in prox) prox[k] = t + entre(.4, 2.5); }
  if (geral !== JEITO.sons.geral) { geral = JEITO.sons.geral; suave(L.geral.gain, 4 * geral, .3); }
  const e = cam.matrixWorld.elements, lado = (x, z) => { const dx = x - cam.position.x, dz = z - cam.position.z, d = Math.hypot(dx, dz) || 1; return (dx * e[0] + dz * e[2]) / d * Math.min(1, d / 4); };
  const frio = S(34, 12, Math.hypot(p.x - VALE.x, p.z - VALE.z)), dl = Math.hypot(p.x - LAGO.x, p.z - LAGO.z), margem = Math.max(0, Math.abs(dl - RAIO_LAGO) - 1), aberto = Math.max(0, 1 - Math.hypot(p.x, p.z) / 34), mata = (1 - aberto * .65) * (livre(p.x, p.z) ? 1 : .6);
  // água: ondinhas que vão e vêm na margem
  const ag = (dl < RAIO_LAGO ? .8 : 1) * S(26, 1, margem), on = .72 + Math.sin(t * .9) * .16 + Math.sin(t * 1.7 + 1) * .12, pl = dl > 3 ? lado(LAGO.x + (p.x - LAGO.x) / dl * RAIO_LAGO * .8, LAGO.z + (p.z - LAGO.z) / dl * RAIO_LAGO * .8) * .7 : 0; const dq = Math.hypot(p.x - LAGUINHO.x, p.z - LAGUINHO.z - 2), qu = S(15, 1.5, dq); /* quedinha do riacho */ suave(L.agua.g.gain, (ag * on * .085 + qu * .05) * JEITO.sons.agua); suave(L.brilho.g.gain, ag * (.5 + Math.sin(t * 2.3) * .3) * .012 * JEITO.sons.agua + qu * .02 * JEITO.sons.agua); suave(L.agua.p.pan, qu ? lado(LAGUINHO.x, LAGUINHO.z + 2) * .7 : pl); suave(L.brilho.p.pan, qu ? lado(LAGUINHO.x, LAGUINHO.z + 2) * .7 : pl);
  // folhas: rajadas lentas
  const raj = .45 + ruido(t * .22, 4) * 1.1; suave(L.folhas.g.gain, JEITO.sons.folhas * mata * raj * raj * .014 * (1 - frio * .5)); suave(L.folhas.p.pan, Math.sin(t * .13) * .5); suave(L.folhas.e.frequency, 2200 + raj * 1100);
  // pano das bandeiras: um farfalhar baixinho, só de perto, no mesmo ritmo do vento
  { let b = null, m = 7; for (const k of PANOS) { const d = Math.hypot(p.x - k.x, p.z - k.z); if (d < m) { m = d; b = k; } } suave(L.pano.g.gain, b ? S(7, 1.2, m) * raj * (.55 + Math.sin(t * 5.3) * .25 + Math.sin(t * 8.9 + 1) * .2) * .020 : 0, .09); if (b) suave(L.pano.p.pan, lado(b.x, b.z) * .7); }
  if (t > prox.ave) { prox.ave = t + entre(1.1, 4.6) / (1 - frio * .92); if (sorte() > frio) { const a = sorte() * 6.28, d = entre(9, 34), q = sorte(), s = canal(lado(p.x + Math.cos(a) * d, p.z + Math.sin(a) * d), JEITO.sons.passaros * .085 * (1 - d / 46)); CANTOS[q < .3 ? 0 : q < .55 ? 1 : q < .86 ? 2 : 3](s, t + .02); } }
  if (t > prox.fogo) { prox.fogo = t + entre(.05, .42); let c = null, m = 9; for (const k of CASAS) { const d = Math.hypot(p.x - k.x, p.z - k.z) - 3; if (d < m) { m = d; c = k; } } if (c) chiado(canal(lado(c.x, c.z), JEITO.sons.fogo * .11 * S(9, .5, m)), t, entre(.012, .05), entre(.3, 1), entre(900, 2600), 2.2); }
  if (t > prox.gota) { prox.gota = t + entre(1.4, 4.2); const d = Math.hypot(p.x, p.z); if (d < 9) { const s = canal(lado(0, 0), .07 * S(9, 2, d)), f = entre(620, 980); assobio(s, t, f, f * 1.9, .07, .7); assobio(s, t + .13, f * 1.1, f * 2, .06, .22); } }
  if (t > prox.sapo) { prox.sapo = t + entre(2.5, 8); if (margem < 20) { const a = sorte() * 6.28, s = canal(lado(LAGO.x + Math.cos(a) * 21, LAGO.z + Math.sin(a) * 21), JEITO.sons.sapos * .05 * S(20, 3, margem)), f = entre(150, 210); for (let i = 0, n = 1 + sorte() * 3 | 0; i < n; i++) { const o = L.c.createOscillator(), m = L.c.createOscillator(), g = L.c.createGain(), k = L.c.createGain(), T = t + i * .32; o.type = 'triangle'; o.frequency.setValueAtTime(f, T); o.frequency.linearRampToValueAtTime(f * 1.25, T + .2); m.type = 'square'; m.frequency.value = 34; k.gain.value = .4; m.connect(k).connect(g.gain); g.gain.setValueAtTime(.4, T); const h = L.c.createGain(); h.gain.setValueAtTime(0, T); h.gain.linearRampToValueAtTime(1, T + .03); h.gain.linearRampToValueAtTime(0, T + .2); o.connect(g).connect(h).connect(s); o.start(T); m.start(T); o.stop(T + .22); m.stop(T + .22); } } }
  if (t > prox.grilo) { prox.grilo = t + entre(.9, 2.4); const d = Math.hypot(p.x - COGUMELOS.x, p.z - COGUMELOS.z), v = S(30, 8, d); if (v > .02) { const s = canal(entre(-.8, .8), JEITO.sons.grilos * .022 * v), f = entre(4300, 4700); for (let i = 0; i < 3; i++) assobio(s, t + i * .07, f, f, .05, .5); } }
  // Luzinha que acorda: três sininhos subindo
  while (sinos.length) { const q = sinos.pop(), s = canal(lado(q.x, q.z), .05 * S(12, 1, Math.hypot(p.x - q.x, p.z - q.z))), f = entre(1500, 1900); [1, 1.26, 1.5].forEach((k, i) => assobio(s, t + .02 + i * .09, f * k, f * k, .5, .5)); }
  // passarinho que se assusta: bater de asas rápido
  while (chuta.length) { const q = chuta.pop(), s = canal(lado(q.x, q.z), .16); for (let i = 0; i < 7; i++) chiado(s, t + i * .055, .045, .8 - i * .1, 1300 + i * 90, .8); }
}
export function calaSons() { if (!ligado) return; ligado = false; if (L) { const t = L.c.currentTime; L.geral.gain.cancelScheduledValues(t); L.geral.gain.setTargetAtTime(0, t, .15); } }
// em que ela está pisando
export function piso(mundo, p) { if (degrau(p.x, p.z) > -1) return 'pedra'; if (p.y > altura(p.x, p.z) + .12) return p.y < AGUA + 1 || Math.hypot(p.x, p.z) > 40 && Math.hypot(p.x - COGUMELOS.x, p.z - COGUMELOS.z) > 14 ? 'pedra' : 'madeira'; return Math.hypot(p.x, p.z) < 4.4 ? 'pedra' : altura(p.x, p.z) < AGUA + .35 ? 'molhado' : noCaminho(p.x, p.z) < 1.1 ? 'terra' : 'grama'; }
