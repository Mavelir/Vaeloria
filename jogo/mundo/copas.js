// A câmera e as copas: antes de mostrar, procura o ângulo em que nenhuma folhagem fica entre a câmera e a Mavelir.
// Prefere descer um pouco e passar por baixo dos galhos; se não der, chega mais perto. O que ainda sobrar na frente
// as próprias folhas resolvem, abrindo caminho (ABRE, no desenho das árvores).
import { altura } from './terreno.js';
import { troncosPerto } from './mata.js';
export const TUFOS = { mata: [], vila: null }; // [x, y, z, raio] de cada tufo, medido na árvore em pé na origem
const bolasDe = t => t.bolas ||= (() => { const c = Math.cos(t.gi), s = Math.sin(t.gi), l = (t.vila ? TUFOS.vila : TUFOS.mata[t.tipo]) || []; let a = 1e9, b = -1e9, r = 0; const m = l.map(([x, y, z, q]) => { const X = x * c + z * s, Z = -x * s + z * c; r = Math.max(r, Math.hypot(x, z) + q); a = Math.min(a, y - q); b = Math.max(b, y + q); return [t.x + X * t.e, t.y + y * t.e, t.z + Z * t.e, (q + .12) * t.e]; }); m.r = r * t.e; m.y0 = t.y + a * t.e; m.y1 = t.y + b * t.e; return m; })();
// quanto atrapalha: metros de folhagem no caminho, e mais ainda se a câmera estiver dentro dela
function estorvo(arvs, L, fx, fy, fz, D) {
  let n = 0, dentro = 0; const qx = L.x + fx * D, qy = L.y + fy * D, qz = L.z + fz * D;
  for (const m of arvs) { if (Math.max(L.y, qy) < m.y0 - .5) continue; for (const [x, y, z, r] of m) { const a = x - L.x, b = y - L.y, c = z - L.z, k = a * fx + b * fy + c * fz, h = r * r - (a * a + b * b + c * c - k * k); if (h > 0) { const s = Math.sqrt(h); n += Math.max(0, Math.min(D, k + s) - Math.max(.6, k - s)); } dentro = Math.max(dentro, r + .55 - Math.hypot(x - qx, y - qy, z - qz)); } }
  return Math.min(5, n) + Math.min(1, Math.max(0, dentro) * 1.1);
}
const PERTOS = [1, .82, .66, .52, .41, .32];
export class Desvio {
  constructor() { this.pit = 0; this.k = 1; this.ap = 0; this.ak = 1; this.n = 0; }
  // L: altura dos ombros dela; devolve o ângulo e a distância que a câmera deve usar
  anima(dt, L, yaw, pit, dist, ja) {
    if (ja || this.n++ % 3 === 0) {
      const arvs = []; for (const t of troncosPerto(L.x, L.z)) { const m = bolasDe(t); if (m.length && Math.hypot(t.x - L.x, t.z - L.z) < m.r + dist + .6) arvs.push(m); }
      let bom = 1e9, bp = 0, bk = 1; const s = Math.sin(yaw), c = Math.cos(yaw);
      if (!arvs.length) bom = 0; else for (let i = 0; i < 12; i++) { const dp = -i * .085; if (i && pit + dp < -.10) break; const cp = Math.cos(pit + dp), fx = s * cp, fy = Math.sin(pit + dp), fz = c * cp;
        for (const k of PERTOS) { const D = dist * k; if (D < 1.7 && k < 1) break; if (L.y + fy * D < altura(L.x + fx * D, L.z + fz * D) + .42) continue; const v = estorvo(arvs, L, fx, fy, fz, D) - dp * 1.1 + (1 - k) * 1.25 + (Math.abs(dp - this.ap) > .01 || k !== this.ak ? .14 : 0); /* só troca de ideia se valer a pena */ if (v < bom) { bom = v; bp = dp; bk = k; } } }
      this.ap = bp; this.ak = bk;
    }
    const perto = this.ak < this.k, q = ja ? 1 : 1 - Math.exp(-dt * 3.2), z = ja ? 1 : 1 - Math.exp(-dt * (perto ? 3.8 : 1.6)); // aproxima logo, afasta sem pressa
    const m = ja ? 9 : dt * 1.05, passo = v => Math.max(-m, Math.min(m, v)); /* desliza, nunca pula */ this.pit += passo((this.ap - this.pit) * q); this.k += passo((this.ak - this.k) * z); return [pit + this.pit, dist * this.k];
  }
}
