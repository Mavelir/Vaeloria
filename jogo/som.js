// Som feito na hora, sem arquivos: harpa, vento e efeitos.
import { ajustes } from './ajustes.js';
let c, geral, eco, mudo = false, proxima = 0, i = 0; const nivel = () => mudo ? 0 : .5 * (ajustes.volume / 100) ** 1.5; export const volume = () => { if (geral) geral.gain.setTargetAtTime(nivel(), c.currentTime, .05); };
export let vivo = { v: 0 };
const nota = n => 220 * 2 ** (n / 12), escala = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22], clara = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
export const saida = () => c && { c, geral, ruido: ruidoB };
export function liga() {
  if (c) return c.resume(); const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  c = new A(); geral = c.createGain(); geral.gain.value = nivel(); geral.connect(c.destination);
  eco = c.createDelay(1); eco.delayTime.value = .34; const g = c.createGain(); g.gain.value = .36; const f = c.createBiquadFilter(); f.frequency.value = 1800; eco.connect(f).connect(g).connect(eco); g.connect(geral);
  const b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let k = 0; k < d.length; k++) d[k] = l = l * .97 + (Math.random() * 2 - 1) * .03; const s = c.createBufferSource(); s.buffer = b; s.loop = true; const w = c.createGain(); w.gain.value = .5 * sopra; fundo = w; s.connect(w).connect(geral); s.start(); ruidoB = b;
}
let ruidoB, fundo, sopra = 1;
// o vento de fundo do jogo: 0 cala (a abertura tem o som dela), 1 volta aos poucos
export const brisa = v => { if (v === sopra) return; sopra = v; if (fundo) fundo.gain.setTargetAtTime(.5 * v, c.currentTime, v ? 1.2 : .15); };
export const alterna = () => { mudo = !mudo; volume(); return mudo; };
function toca(f, t, dur, vol, tipo = 'triangle', f2) { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(geral); g.connect(eco); o.start(t); o.stop(t + dur + .05); }
function sopro(t, dur, vol, f, f2) { const s = c.createBufferSource(), g = c.createGain(), q = c.createBiquadFilter(); s.buffer = ruidoB; q.type = 'bandpass'; q.Q.value = 1.2; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + dur * .25); g.gain.linearRampToValueAtTime(0, t + dur); s.connect(q).connect(g).connect(geral); s.start(t, Math.random()); s.stop(t + dur); }
export function musica() { // harpa: menor na névoa, maior quando a floresta acorda
  if (!c || c.state !== 'running') return; const t = c.currentTime; if (t < proxima) return; const e = vivo.v > .45 ? clara : escala, k = i++ % 16;
  if (k % 8 === 0) for (const n of k ? [-7, 0, 5] : [-12, -5, 3 + (vivo.v > .45 ? 1 : 0)]) toca(nota(n), t, 4.2, .05, 'sine');
  if (Math.random() < .5 + vivo.v * .3) toca(nota(e[Math.random() * (5 + vivo.v * 5) | 0] + 12), t + .03, 1.6, .055); proxima = t + .42 - vivo.v * .1;
}
// cada chão tem o seu passo
const PISO = { grama: t => { sopro(t, .13, 1.1, 2600, 1300); sopro(t + .02, .08, .22, 500, 300); }, terra: t => { sopro(t, .09, .42, 850, 380); toca(95, t, .06, .10, 'sine', 60); }, pedra: t => { sopro(t, .045, .8, 2100, 1100); toca(230, t, .045, .06, 'triangle', 130); }, madeira: t => { toca(125 + Math.random() * 18, t, .085, .17, 'triangle', 78); sopro(t, .06, .35, 700, 300); }, molhado: t => { sopro(t, .16, 1.1, 1500, 500); toca(420, t + .03, .06, .025, 'sine', 760); } };
export const efeito = {
  pulo: t => toca(300, t, .22, .1, 'sine', 620), pisa: t => sopro(t, .09, .35, 900, 400), passo: (t, q) => PISO[q](t + Math.random() * .008), cai: t => sopro(t, .16, .7, 500, 180), folhas: t => { sopro(t, .55, 1.6, 600, 3200); toca(520, t, .4, .06, 'sine', 1040); },
  bolota: t => [0, 4, 7, 12, 16].forEach((n, k) => toca(nota(n + 12), t + k * .09, 1.3, .12)), liberta: t => [12, 19, 24].forEach((n, k) => toca(nota(n + 12), t + k * .06, .8, .07, 'sine')),
  coracao: t => { for (let k = 0; k < 6; k++) { toca(62, t + k * .72, .16, .5, 'sine', 40); toca(56, t + k * .72 + .2, .14, .34, 'sine', 38); } }, batida: t => { for (let k = 0; k < 3; k++) { toca(150, t + k * .17, .09, .42, 'triangle', 80); sopro(t + k * .17, .05, .8, 500, 250); } }, letra: t => toca(520 + Math.random() * 60, t, .04, .012, 'sine'),
  porta: t => { toca(92, t, .5, .09, 'sawtooth', 150); sopro(t, .5, .5, 300, 700); toca(190, t + .02, .06, .25, 'triangle', 120); }, bota: t => { toca(140, t, .07, .3, 'triangle', 70); sopro(t, .06, .6, 700, 260); }, brinca: t => [0, 7, 4, 12].forEach((n, k) => toca(nota(n + 12), t + k * .07, .5, .09)),
  bussolaTira: t => { sopro(t, .32, .5, 900, 2200); toca(1250, t + .42, .25, .03, 'sine', 1500); }, bussolaAbre: t => { for (let k = 0; k < 7; k++) { toca(1700 + k * 130, t + k * .055, .05, .035, 'triangle'); } [0, 7, 12, 16, 19, 24].forEach((n, k) => toca(nota(n + 12), t + .22 + k * .075, 2.2, .055, 'sine')); sopro(t + .2, 1.1, .5, 1200, 4200); }, bussolaFecha: t => { [19, 12, 7].forEach((n, k) => toca(nota(n + 12), t + k * .06, .7, .05, 'sine')); toca(900, t + .42, .05, .08, 'triangle', 500); }, runa: (t, q = 0) => { toca(nota(12 + [0, 2, 4, 7, 9, 12, 14][q]), t, 1.3, .08, 'sine'); toca(nota(24 + [0, 2, 4, 7, 9, 12, 14][q]), t + .05, 1, .04, 'sine'); },
  dano: t => { toca(220, t, .45, .18, 'sawtooth', 90); sopro(t, .3, .8, 700, 200); }, agua: t => sopro(t, .5, 1.6, 1500, 300), fim: t => [0, 4, 7, 12, 16, 19, 24].forEach((n, k) => { toca(nota(n), t + k * .16, 3, .1); toca(nota(n + 12), t + k * .16 + .05, 3, .05, 'sine'); }),
};
export const som = (n, q) => { if (c && c.state === 'running') efeito[n](c.currentTime, q); };
