// Os movimentos do Mixamo, já convertidos para o esqueleto dela (oficina/movimentos.html), e quem decide qual toca.
import * as T from 'three';
import { correndo, comBussola, gesto, GESTOS } from './gestos.js';

const trava = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t);
export const PASSO = 2.1, CORRE = 4.4, DISPARA = 6.2; // metros por segundo
const qa = new T.Quaternion(), qb = new T.Quaternion(), va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), vd = new T.Vector3(), ve = new T.Vector3();

export async function carregaMovimentos(url = 'arte/movimentos.json') {
  const j = await (await fetch(url)).json(), s = atob(j.dados), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
  j.dados = new Int16Array(b.buffer); return j;
}

const novaPose = n => ({ q: Array.from({ length: n }, () => new T.Quaternion()), p: new T.Vector3() });
const copia = (a, b) => { b.q.forEach((q, i) => a.q[i].copy(q)); a.p.copy(b.p); };
const junta = (a, b, k) => { a.q.forEach((q, i) => q.slerp(b.q[i], k)); a.p.lerp(b.p, k); };

export class Movimentos {
  constructor(j, elfa) {
    this.j = j; this.elfa = elfa; const n = j.ossos.length; this.n = n; this.larg = n * 4 + 3; this.par = j.ossos.map(o => j.ossos.indexOf(o.replace(/[ED]$/, x => x === 'E' ? 'D' : 'E')));
    this.pose = novaPose(n); this.foto = novaPose(n); this.aux = novaPose(n); this.sol = novaPose(n); this.mistura = 1; this.dura = .2;
    this.i = Object.fromEntries(j.ossos.map((o, i) => [o, i])); this.perna = elfa.corpo.perna || 1; this.zera(); // perna: tamanho da perna em relação à do modelo em que os movimentos foram medidos
  }
  zera() { this.est = 'ocioso'; this.t = 0; this.fase = 0; this.qual = null; this.pausa = 2; this.limite = Infinity; this.desliza = null; this.ocupada = false; this.esp = false; this.parada = 1; this.mistura = 1; this.faz = ''; this.tg = 0; this.saco = []; this.curva = 0; this.giroAntes = undefined; this.dedo = [.2, .2]; }
  // lê um movimento no quadro f (pode ser quebrado); esp troca esquerda e direita
  le(nome, f, out, esp = false) {
    const c = this.j.clipes[nome], D = this.j.dados, L = this.larg; let a = Math.floor(f), k = f - a, b = a + 1; if (c.laco) { a = ((a % c.n) + c.n) % c.n; b = (a + 1) % c.n; } else { a = trava(a, 0, c.n - 1); b = Math.min(c.n - 1, b); }
    const A = c.ini + a * L, B = c.ini + b * L, e = 1 / 32767;
    for (let i = 0; i < this.n; i++) { const o = (esp ? this.par[i] : i) * 4, s = esp ? -1 : 1; qa.set(D[A + o] * e, s * D[A + o + 1] * e, s * D[A + o + 2] * e, D[A + o + 3] * e); qb.set(D[B + o] * e, s * D[B + o + 1] * e, s * D[B + o + 2] * e, D[B + o + 3] * e); if (qa.dot(qb) < 0) qb.set(-qb.x, -qb.y, -qb.z, -qb.w); out.q[i].set(mix(qa.x, qb.x, k), mix(qa.y, qb.y, k), mix(qa.z, qb.z, k), mix(qa.w, qb.w, k)).normalize(); }
    const p = this.n * 4, g = this.perna / 16000; out.p.set(mix(D[A + p], D[B + p], k) * g * (esp ? -1 : 1), mix(D[A + p + 1], D[B + p + 1], k) * g, mix(D[A + p + 2], D[B + p + 2], k) * g); return out;
  }
  vai(est, dura = .2, t = 0) { copia(this.foto, this.pose); this.mistura = 0; this.dura = dura; this.est = est; this.t = t; }
  // e: { vel, quer (está pedindo para andar), senta (altura do assento), calma (sem gestos, em conversa) }
  passo(dt, e) {
    const C = this.j.clipes, F = this.j.fps, esc = this.elfa.escala, passada = esc * this.perna, v = e.vel, quer = e.quer ?? v > .3, senta = e.senta !== undefined, banco = senta && e.senta > .2; this.limite = Infinity; this.desliza = null; this.ocupada = false;
    this.parada = v < .25 && !quer ? this.parada + dt : 0;
    // --- que movimento toca agora ---
    if (senta && banco) { if (this.est !== 'sentada') this.vai('sentada', .45); }
    else if (senta) { if (this.est !== 'abaixa' && this.est !== 'chao') this.vai('abaixa', .3, 108); }
    else if (this.est === 'chao' || this.est === 'abaixa') this.vai('levanta', .15, this.est === 'chao' ? 8 : this.t);
    else if (this.est === 'levanta') { if (this.t >= 108 && quer || this.t >= 150) this.vai(quer ? 'comeca' : 'ocioso', .35, quer ? 22 : 0); }
    else if (this.est === 'sentada') this.vai(quer ? 'anda' : 'ocioso', .35);
    else if (quer && !['anda', 'comeca'].includes(this.est)) { if (this.antes > .12 && !e.corre && v < 1) this.vai('comeca', .18, 21); else { if (this.est === 'para') this.fase = this.faseDe('para'); this.vai('anda', .2); } }
    else if (!quer && (this.est === 'anda' || this.est === 'comeca')) {
      if (v > .7) { const f = this.est === 'anda' ? this.fase : this.faseDe('comeca'); let m = 9, q = 30, s = false; for (let i = 26; i <= 44; i++) for (const esp of [false, true]) { const d = Math.abs(((f - C.para[esp ? 'faseE' : 'fase'][i]) % 1 + 1.5) % 1 - .5) + (i - 26) * .002; if (d < m) { m = d; q = i; s = esp; } } this.esp = s; this.vai('para', .2, q); } else this.vai('ocioso', .35);
    }
    this.antes = this.parada;
    { const c = this.est === 'anda' ? .22 + .5 * trava((v - PASSO) / 2, 0, 1) : .2, D = this.dedo, k = 1 - Math.exp(-dt * 6); const b = this.bussola; D[0] += ((b ? c + (.12 - c) * b.segura : c) - D[0]) * k; D[1] += ((b ? c + ((b.segura > .5 ? .12 : .75) - c) * Math.max(b.segura, b.bolso * b.fecha) : this.faz === 'borboleta' && this.tg < 8 ? .34 : c) - D[1]) * k; this.elfa.malha.userData.dedos?.(...D); }
    // --- o movimento em si ---
    const P = this.pose;
    if (this.est === 'anda') {
      const wc = trava((v - PASSO) / (CORRE - PASSO), 0, 1), wd = trava((v - CORRE) / (DISPARA - CORRE), 0, 1), cad = n => C[n].vel * passada * C[n].dura; // metros por ciclo
      const ciclo = mix(mix(cad('anda'), cad('corre'), wc), cad('dispara'), wd), ant = this.fase; this.fase = (this.fase + dt * Math.min(v / ciclo, 2.4)) % 1;
      if (!e.noAr && v > .5 && (this.fase < ant || ant < .5 && this.fase >= .5)) this.elfa.passo?.(Math.max(wc, wd));
      const le = (n, o) => this.le(n, this.fase * C[n].n, o); if (wd > 0) { le('corre', P); if (wd < 1) junta(P, le('dispara', this.aux), wd); else le('dispara', P); } else { le('anda', P); if (wc > 0) junta(P, le('corre', this.aux), wc); }
      if (v < .8) junta(P, this.le('ocioso1', 0, this.aux), 1 - v / .8);
      const gira = this.giroAntes === undefined ? 0 : Math.atan2(Math.sin(e.giro - this.giroAntes), Math.cos(e.giro - this.giroAntes)) / Math.max(dt, .001); this.curva += (trava(gira * .05, -.2, .2) - this.curva) * (1 - Math.exp(-dt * 7)); if (wc > 0) correndo(P, this.i, suave(wc), wd, this.curva);
    } else if (this.est === 'comeca') {
      this.t += dt * F * 1.45; this.le('comeca', this.t, P); this.limite = Math.max(.35, C.comeca.vel[Math.min(C.comeca.n - 1, this.t | 0)] * passada * 1.45 * 1.3); if (e.corre) this.limite = Infinity;
      if (this.t >= 45 || e.corre && this.t > 28) { this.fase = this.faseDe('comeca'); this.vai('anda', .25); }
    } else if (this.est === 'para') {
      this.t += dt * F * 1.4; this.le('para', this.t, P, this.esp); this.desliza = Math.max(0, C.para.vel[Math.min(C.para.n - 1, this.t | 0)] * passada * 1.4); if (this.t > 68) this.vai('ocioso', .7);
    } else if (this.est === 'ocioso') {
      // as três ociosas começam e terminam na mesma pose: entre uma e outra ela só respira
      if (e.calma) { if (!this.qual) this.pausa = Math.max(this.pausa, 1.5); else if (this.t > 6 && this.t < C[this.qual].n - 6) { this.vai('ocioso', .6); this.qual = null; this.pausa = 2; } }
      if (this.qual) { this.t += dt * F * .9; if (this.t >= C[this.qual].n - 1) { this.ultima = this.qual; this.qual = null; this.pausa = 3 + Math.random() * 5; } } else if (!this.faz && (this.pausa -= dt) <= 0) { // tira da sacola: só repete depois de fazer todos
        if (!this.saco.length) this.saco = [...Object.keys(GESTOS), 'ocioso2', 'ocioso3'].filter(x => x !== this.ultima && (this.fora || x !== 'borboleta')).map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); const o = this.saco.pop(); this.ultima = o; if (GESTOS[o]) { this.faz = o; this.tg = 0; } else { this.qual = o; this.t = 0; } }
      this.le(this.qual || 'ocioso1', this.qual ? this.t : 0, P); if (!this.qual) this.respira(P, 1); if (this.faz) { if (e.calma && this.tg < GESTOS[this.faz].dura - .8) { this.vai('ocioso', .6); this.faz = ''; this.pausa = 2; } else { gesto(P, this.i, this.elfa.ossos, this.faz, this.tg); if ((this.tg += dt) >= GESTOS[this.faz].dura) { this.faz = ''; this.pausa = 2.5 + Math.random() * 4; } } }
    } else if (this.est === 'sentada') { this.t += dt * F * .8; this.le('sentada', this.t, P); this.assenta(P, (e.senta + .1) / esc); }
    else { // sentar no chão é o "se levantar" de trás para a frente
      if (this.est === 'levanta') { this.t += dt * F * (this.t < 40 ? 2.4 : 1.9); this.ocupada = this.t < 104; } else if (this.est === 'abaixa') { this.t -= dt * F * 2.3; if (this.t <= 0) this.est = 'chao'; }
      if (this.est === 'chao') this.t = 0; this.le('levanta', Math.max(0, this.t), P); if (this.est === 'chao') this.respira(P, 1); if (senta) P.p.y += e.senta / esc * (1 - trava(this.t / 60, 0, 1));
    }
    if (this.est !== 'ocioso') { this.faz = ''; this.pausa = Math.max(this.pausa, 2); } this.giroAntes = e.giro; if (this.est !== 'anda') this.curva = 0;
    if (this.mistura < 1) { this.mistura = Math.min(1, this.mistura + dt / this.dura); const k = suave(this.mistura); copia(this.sol, P); copia(P, this.foto); junta(P, this.sol, k); }
    if (this.bussola) comBussola(P, this.i, this.elfa.ossos, this.bussola);
    return P;
  }
  faseDe(n) { const c = this.j.clipes[n]; return c[n === 'para' && this.esp ? 'faseE' : 'fase'][trava(this.t | 0, 0, c.n - 1)]; }
  respira(P, k) { const r = Math.sin(this.elfa.t * 1.9) * k; qa.setFromAxisAngle(va.set(1, 0, 0), r * .012); P.q[this.i.peito].multiply(qa); qa.setFromAxisAngle(va, r * -.008); P.q[this.i.pescoco].multiply(qa); }
  // assenta o quadril na altura do banco e dobra as pernas para os pés continuarem no lugar
  assenta(P, y) {
    const O = this.elfa.ossos, I = this.i, dy = y - P.p.y, H = P.q[I.quadril]; P.p.y = y;
    for (const L of ['E', 'D']) {
      const qc = P.q[I['coxa' + L]], qk = P.q[I['canela' + L]], qp = P.q[I['pe' + L]], c = O['canela' + L].position, t = O['pe' + L].position, a = va.copy(O['coxa' + L].position), l1 = c.length(), l2 = t.length();
      const joelho = vb.copy(c).applyQuaternion(qc), pe = vc.copy(t).applyQuaternion(qk).applyQuaternion(qc).add(joelho), alvo = vd.copy(pe).sub(ve.set(0, dy, 0).applyQuaternion(qb.copy(H).invert())), d = trava(alvo.length(), Math.abs(l1 - l2) + .02, l1 + l2 - .004);
      const mundoPe = new T.Quaternion().copy(qc).multiply(qk).multiply(qp), dobra = x => Math.acos(trava((l1 * l1 + l2 * l2 - x * x) / (2 * l1 * l2), -1, 1)), eixo = ve.crossVectors(joelho, pe).applyQuaternion(qa.copy(qc).invert()).normalize();
      qk.premultiply(qa.setFromAxisAngle(eixo, dobra(pe.length()) - dobra(d))); pe.copy(t).applyQuaternion(qk).add(c).applyQuaternion(qc); qc.premultiply(qa.setFromUnitVectors(pe.normalize(), alvo.normalize())); qp.copy(qa.copy(qc).multiply(qk).invert()).multiply(mundoPe);
    }
  }
}
