// Ninguém atravessa nada: cada objeto do mundo é gravado numa malha de quadradinhos de 12,5 cm, com 64 andares de altura.
// A malha é feita uma vez, na oficina, a partir das próprias formas (oficina/solidos.js), e aqui só é consultada.
import * as T from 'three';
import { altura } from './terreno.js';
import { degrau, naEscada } from './morro.js';
export const C = .125, N = 64, L = C * N, RAIO = .25, PASSO = .24, CORPO = 1.45;
const { floor, min, max, hypot, abs, ceil } = Math, chave = (i, j) => (i + 512) * 1024 + j + 512, piso = (x, z) => max(altura(x, z), degrau(x, z));

// ---------- consulta ----------
export class Bloqueio {
  constructor() { this.m = new Map(); this.parada = 0; this.ant = null; this.bom = new T.Vector3(); this.cunha = 0; }
  async abre(arq = '../arte/solidos.bin') {
    const r = await fetch(new URL(arq, import.meta.url)); if (!r.ok) throw new Error('solidos ' + r.status); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), h = new Int32Array(b, 0, 1)[0];
    for (let k = 0, o = 4; k < h; k++) { const q = new Int16Array(b, o, 2), base = new Float32Array(b, o + 4, 1)[0]; this.m.set(chave(q[0], q[1]), { base, d: new Uint32Array(b, o + 8, N * N * 2) }); o += 8 + N * N * 8; } return this;
  }
  // tem alguma coisa entre as alturas a e b nesse quadradinho?
  cheio(i, j, a, b) {
    const q = this.m.get(chave(floor(i / N), floor(j / N))); if (!q) return false; const k = ((j % N + N) % N * N + (i % N + N) % N) * 2, A = max(0, floor((a - q.base) / C)), B = min(63, floor((b - q.base) / C)); if (B < A) return false;
    for (let w = 0; w < 2; w++) { const v = q.d[k + w]; if (!v) continue; const s = max(A - w * 32, 0), e = min(B - w * 32, 31); if (e < s) continue; if (v >>> s << 31 - (e - s)) return true; } return false;
  }
  // o topo mais alto que ainda dá para pisar, até a altura y
  topo(i, j, y) { const q = this.m.get(chave(floor(i / N), floor(j / N))); if (!q) return -99; const k = ((j % N + N) % N * N + (i % N + N) % N) * 2; for (let n = min(63, floor((y - q.base) / C)); n >= 0; n--) if (q.d[k + (n >> 5)] >>> (n & 31) & 1) return q.base + (n + 1) * C; return -99; }
  // quanto o corpo está para dentro, e para que lado sair
  aperto(x, z, y, s) {
    const a = y + PASSO, b = y + CORPO, r = RAIO, i0 = floor((x - r) / C), i1 = floor((x + r) / C), j0 = floor((z - r) / C), j1 = floor((z + r) / C); let f = 0, sx = 0, sz = 0;
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { if (!this.cheio(i, j, a, b)) continue; const px = min(max(x, i * C), i * C + C), pz = min(max(z, j * C), j * C + C); let dx = x - px, dz = z - pz, d = hypot(dx, dz); if (d >= r) continue; if (d < .001) { dx = x - (i + .5) * C; dz = z - (j + .5) * C; d = hypot(dx, dz) || 1; const k = r; f = max(f, k); sx += dx / d * k; sz += dz / d * k; } else { const k = r - d; f = max(f, k); sx += dx / d * k; sz += dz / d * k; } }
    if (s) { const n = hypot(sx, sz) || 1; s.x = sx / n; s.z = sz / n; } return f;
  }
  // subindo no pulo: tem alguma coisa em cima da cabeça?
  teto(p, y) { return this.aperto(p.x, p.z, y) > .05 && this.aperto(p.x, p.z, p.y) < .05; }
  livre(x, z, y) { return this.aperto(x, z, y) < .012; }
  // anda de pedacinho em pedacinho: encosta, escorrega pela lateral e nunca passa para o outro lado
  move(p, chao) {
    if (!this.m.size) return; const a = this.ant, s = this.s ||= {}; if (!a) { this.ant = p.clone(); if (!this.livre(p.x, p.z, p.y)) this.solta(p, chao); this.ant.copy(p); return; }
    const X = p.x, Z = p.z, dx = X - a.x, dz = Z - a.z, d = hypot(dx, dz); if (d > 1.6) { this.tem = false; if (this.trilha) this.trilha.length = 0; if (!this.livre(X, Z, p.y)) this.solta(p, chao); a.copy(p); return; }
    const n = max(1, ceil(d / .09)); let x = a.x, z = a.z, f0 = this.aperto(x, z, p.y);
    for (let k = 0; k < n; k++) {
      let nx = x + dx / n, nz = z + dz / n, f = 0; for (let v = 0; v < 4; v++) { f = this.aperto(nx, nz, p.y, s); if (f < .012) break; const e = min(f, .10); nx += s.x * e; nz += s.z * e; }
      if (f >= .012 && f > f0 - .002) { let ok = false; for (const [ex, ez] of [[dx / n, 0], [0, dz / n]]) if ((ex || ez) && this.aperto(x + ex, z + ez, p.y) <= max(.012, f0 - .002)) { nx = x + ex; nz = z + ez; ok = true; break; } if (!ok) { nx = x; nz = z; } }
      x = nx; z = nz; f0 = this.aperto(x, z, p.y);
    }
    p.x = x; p.z = z; if (f0 > .06) { this.preso = (this.preso || 0) + 1; if (this.preso > 2) { this.solta(p, chao); this.preso = 0; } } else this.preso = 0; this.folga = f0 < .012; this.vao(p, chao, d > .004); a.copy(p);
  }
  // e: quanto um tronco ou arbusto ainda a empurra. Espremida entre os dois, volta para o último lugar folgado
  confere(p, chao, e) { if (e < .02 && this.folga) { this.bom.copy(p); this.tem = true; } if (e > .05) { if (++this.cunha > 8) { this.solta(p, chao); this.ant?.copy(p); this.cunha = 0; } } else this.cunha = 0; }
  // se nasceu ou levantou dentro de alguma coisa, vai para o lugar livre mais perto
  // dá para sair andando daqui? procura caminho até quase um metro de distância
  aberto(x, z, y, chao) { const e = .16, visto = new Set(['0,0']), fila = [[0, 0, y]]; for (let n = 0; n < fila.length && n < 130; n++) { const [i, j, h] = fila[n]; if (hypot(i, j) * e > .95) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b, k = u + ',' + v; if (visto.has(k)) continue; visto.add(k); const X = x + u * e, Z = z + v * e, H = chao ? chao(X, Z, h + .1) : h; if (H - h < .5 && this.livre(X, Z, max(H, h - .4))) fila.push([u, v, H]); } } return false; }
  // presa num vão: tenta andar e não sai do lugar. Volta para o último ponto por onde passou com folga
  vao(p, chao, pediu) { const m = this.marca ||= p.clone(), t = this.trilha ||= []; if (hypot(p.x - m.x, p.z - m.z) > .4) { m.copy(p); this.parada = 0; if (this.folga) { t.push(p.clone()); if (t.length > 8) t.shift(); } return; } if (!pediu || ++this.parada < 45) return; this.parada = 0; if (this.aberto(p.x, p.z, p.y, chao)) return; while (t.length) { const q = t.pop(); if (hypot(p.x - q.x, p.z - q.z) < 5 && this.livre(q.x, q.z, q.y) && this.aberto(q.x, q.z, q.y, chao)) { p.copy(q); this.ant?.copy(p); m.copy(p); return; } } this.tem = false; this.solta(p, chao); this.ant?.copy(p); m.copy(p); }
  solta(p, chao) { const b = this.bom; let res = null; if (this.tem && hypot(p.x - b.x, p.z - b.z) < 3 && abs(p.y - b.y) < 2.5 && this.livre(b.x, b.z, b.y)) { p.x = b.x; p.z = b.z; return true; } for (let r = .1; r < 2.4; r += .1) { const n = ceil(r * 40); for (let k = 0; k < n; k++) { const t = k / n * 6.2832, x = p.x + Math.cos(t) * r, z = p.z + Math.sin(t) * r, y = chao ? chao(x, z, p.y + .1) : p.y; if (abs(y - p.y) < .5 && this.livre(x, z, y)) { if (!res) res = [x, z]; else if (hypot(x - res[2], z - res[3]) < .22) continue; res[2] = x; res[3] = z; if (!this.aberto(x, z, y, chao)) continue; p.x = x; p.z = z; return true; } } } if (res) { p.x = res[0]; p.z = res[1]; return true; } return false; }
  // altura de quem pisa em cima: a média dos topos em volta do pé, para subir liso
  pisa(x, z, y, h) { let m = 0, n = 0, alto = -99; const i = floor(x / C), j = floor(z / C); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const t = this.topo(i + a, j + b, y + PASSO); m += max(h, t); n++; if (!a && !b) alto = t; } if (alto <= h + .05) return h; const q = max(h, m / n - .03); return this.aperto(x, z, q) < .06 ? q : h; /* só pisa onde o corpo cabe */ }
}

// ---------- feitura (só na oficina) ----------
const MOLE = /^(florvida|vida\{|some|agua)/, chaveDe = m => m.customProgramCacheKey ? m.customProgramCacheKey() : '';
// passa as formas de um objeto para quadradinhos: chama ponto(x, y, z) por toda a superfície
export function riscador(ponto, conta = {}) {
  const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()], M = new T.Matrix4();
  const tri = () => { const [a, b, c] = v, m = max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)), n = max(1, ceil(m / (C * .45))); if (m > 60) return; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const s = i / n, t = j / n, u = 1 - s - t; ponto(a.x * u + b.x * s + c.x * t, a.y * u + b.y * s + c.y * t, a.z * u + b.z * s + c.z * t); } };
  const malha = o => {
    const g = o.geometry, p = g.attributes.position, ix = g.index, total = ix ? ix.count : p.count, mats = [].concat(o.material), so = m => m && !m.isShaderMaterial && !MOLE.test(chaveDe(m)) && !m.userData.mole && !(m.transparent && m.opacity < .9), grupos = mats.length > 1 && g.groups.length ? g.groups : [{ start: 0, count: total, materialIndex: 0 }];
    for (let k = 0, K = o.isInstancedMesh ? o.count : 1; k < K; k++) { if (o.isInstancedMesh) { o.getMatrixAt(k, M); M.premultiply(o.matrixWorld); } else M.copy(o.matrixWorld);
      for (const G of grupos) { if (!so(mats[G.materialIndex] || mats[0])) continue; for (let i = G.start; i < min(total, G.start + G.count); i += 3) { for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(p, ix ? ix.getX(i + q) : i + q).applyMatrix4(M); tri(); } conta[o.name || 'peças'] = (conta[o.name || 'peças'] || 0) + 1; } } };
  const anda = o => { if (o.userData.mole || o.isSprite || o.isLight || o.isSkinnedMesh) return; if (o.isMesh && o.geometry) malha(o); if (o.isLOD || o.userData.niveis) { anda(o.children[0]); return; } for (const f of o.children) anda(f); };
  return anda;
}
export function gera(cena, opcoes = {}) {
  const Q = new Map(), conta = {}, dado = (i, j) => { const I = floor(i / N), J = floor(j / N), c = chave(I, J); let q = Q.get(c); if (!q) { let b = 99; for (let a = 0; a <= 8; a++) for (let e = 0; e <= 8; e++) b = min(b, altura((I + a / 8) * L, (J + e / 8) * L)); Q.set(c, q = { I, J, base: b - .25, d: new Uint32Array(N * N * 2) }); } return q; };
  const ponto = (x, y, z) => { const i = floor(x / C), j = floor(z / C), q = dado(i, j), n = floor((y - q.base) / C); if (n < 0 || n > 63) return; q.d[((j % N + N) % N * N + (i % N + N) % N) * 2 + (n >> 5)] |= 1 << (n & 31); };
  const anda = riscador(ponto, conta); cena.updateMatrixWorld(true); for (const g of opcoes.lista || cena.children) anda(g);
  // escada, ponte e chão de pedra são para pisar: ali o bloqueio começa acima do degrau
  let limpo = 0; for (const q of Q.values()) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 2; if (!q.d[k] && !q.d[k + 1]) continue; const x = (q.I * N + i + .5) * C, z = (q.J * N + j + .5) * C; let h = -99; if (naEscada(x, z, 1.32)) for (const [a, b] of [[0, 0], [.2, 0], [-.2, 0], [0, .2], [0, -.2], [.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]]) h = max(h, degrau(x + a, z + b)); if (h < -50) continue; for (let n = 0; n < 64 && q.base + (n + 1) * C <= h + .17; n++) if (q.d[k + (n >> 5)] >>> (n & 31) & 1) { q.d[k + (n >> 5)] &= ~(1 << (n & 31)); limpo++; } }
  const B = new Bloqueio(); for (const q of Q.values()) B.m.set(chave(q.I, q.J), q);
  // o miolo das coisas ocas também fecha: o que sobra cercado e pequeno não é lugar de gente
  const casa = new Map(), W = (i, j) => i * 100003 + j, vis = new Set(); let fechou = 0;
  const alto = (i, j) => { const k = W(i, j); let h = casa.get(k); if (h === undefined) casa.set(k, h = piso((i + .5) * C, (j + .5) * C)); return h; }, vazio = (i, j) => !B.cheio(i, j, alto(i, j) + PASSO, alto(i, j) + CORPO);
  for (const q of Q.values()) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = q.I * N + i, b = q.J * N + j; if (vis.has(W(a, b)) || !vazio(a, b)) continue; const l = [[a, b]]; vis.add(W(a, b)); let fora = false; for (let k = 0; k < l.length; k++) { const [x, z] = l[k]; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (!B.m.has(chave(floor(nx / N), floor(nz / N)))) { fora = true; continue; } const w = W(nx, nz); if (vis.has(w) || !vazio(nx, nz)) continue; vis.add(w); l.push([nx, nz]); } } if (!fora && l.length < 40 / (C * C)) for (const [x, z] of l) { const h = alto(x, z), te = max(B.topo(x, z, h + 7.9), h + CORPO); for (let y = h + .05; y < te; y += C) ponto((x + .5) * C, y, (z + .5) * C); fechou++; } }
  // e os bolsinhos onde ela cabe mas de onde não sai: fecha também
  const cabe = new Map(), cabeEm = (i, j) => { const k = W(i, j); let c = cabe.get(k); if (c === undefined) cabe.set(k, c = B.livre((i + .5) * C, (j + .5) * C, alto(i, j))); return c; }, visto = new Set(), bolsos = [];
  for (const q of Q.values()) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = q.I * N + i, b = q.J * N + j; if (visto.has(W(a, b)) || !cabeEm(a, b)) continue; const l = [[a, b]]; visto.add(W(a, b)); let fora = false; for (let k = 0; k < l.length; k++) { const [x, z] = l[k]; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, nz = z + dz; if (!B.m.has(chave(floor(nx / N), floor(nz / N)))) { fora = true; continue; } const w = W(nx, nz); if (visto.has(w) || !cabeEm(nx, nz)) continue; visto.add(w); l.push([nx, nz]); } } if (!fora && l.length < 3 / (C * C)) bolsos.push(...l); }
  for (const [x, z] of bolsos) { const h = alto(x, z); for (let y = h + .05; y < h + CORPO; y += C) ponto((x + .5) * C, y, (z + .5) * C); }
  return { B, Q, conta, limpo, fechou: fechou + ' + ' + bolsos.length };
}
export async function empacota(Q) { const l = [...Q.values()].filter(q => q.d.some(v => v)), b = new ArrayBuffer(4 + l.length * (8 + N * N * 8)); new Int32Array(b, 0, 1)[0] = l.length; l.forEach((q, k) => { const o = 4 + k * (8 + N * N * 8); new Int16Array(b, o, 2).set([q.I, q.J]); new Float32Array(b, o + 4, 1)[0] = q.base; new Uint32Array(b, o + 8, N * N * 2).set(q.d); }); return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); }
