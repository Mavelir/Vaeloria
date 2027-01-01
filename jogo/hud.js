// O que aparece na tela durante o jogo: vida, energia, poder, mapa e o que fazer agora.
// Some sozinho nas conversas, nas cenas e com a bolsa aberta. Vida e poder: valores ainda em rascunho.
import * as T from 'three';
import { LUGARES } from './mundo/terreno.js';
import { enfeita } from './ornamentos.js';
import { NOMES, QUADRO, QUADRO_CASA, noMapa, carregaMapas, desenhaMundo, desenhaCasa, seta, ponto, letra, limita, doPapel, noClique, naPintura } from './mapa.js';
const $ = i => document.getElementById(i), trava = (v, a, b) => Math.min(b, Math.max(a, v)), CASA = [QUADRO_CASA.x0 + QUADRO_CASA.w / 2, QUADRO_CASA.z0 + QUADRO_CASA.h / 2];

export function criaHud({ memoria, guarda, estado, som, aoAbrir, aoFechar, vai }) {
  enfeita(); const mini = $('mini'), g = mini.getContext('2d'), grande = $('mapao'), G = grande.getContext('2d'), painel = $('mapa'), vida = { v: 1 }, poder = { v: 1 };
  let relogio = 0, antes = {}, tarefa, lugar, vista = null, quadro = 0, ultimo = 0; const LIVRE = !!window.VAELORIA_EDITAVEL, todos = LUGARES.map(l => l.id), vistos = () => LIVRE ? todos : memoria().lugares ||= [];
  const barra = (id, v) => { const p = Math.round(v * 100); if (antes[id] === p) return; antes[id] = p; const e = $(id); e.style.setProperty('--v', p / 100); e.querySelector('output').textContent = p + '%'; e.setAttribute('aria-valuenow', p); };
  const perto = s => s.casa ? s.onde : LUGARES.find(l => Math.hypot(s.x - l.x, s.z - l.z) < l.r + 4)?.id, nome = s => { const l = LUGARES.find(l => l.id === perto(s)); return s.casa ? NOMES[s.onde] || 'Em casa' : l && (l.id === 'vila' || vistos().includes(l.id)) ? l.nome : 'Floresta'; };
  function pequeno(s) {
    const w = mini.width, m = w / 150, k = noMapa(s), o = { w, h: w, cx: k.x, cz: k.z, m, vistos: vistos(), onde: s.onde, t: performance.now() / 1000 }, [X, Z] = s.casa ? desenhaCasa(g, { ...o, e: w / 9 }) : desenhaMundo(g, { ...o, e: w / 185 }); if (s.liven) ponto(g, X(s.liven.x), Z(s.liven.z), 4.5 * m); seta(g, w / 2, w / 2, k.giro, m * 1.05);
    const v = g.createRadialGradient(w / 2, w / 2, w * .33, w / 2, w / 2, w / 2); v.addColorStop(0, '#0000'); v.addColorStop(1, '#040a07b8'); g.fillStyle = v; g.fillRect(0, 0, w, w); const b = w / 2 - 13 * m; letra(g, 'N', w / 2, w / 2 - b, 14 * m, '#ffd98a'); letra(g, 'S', w / 2, w / 2 + b, 10.5 * m, '#e3d5aa'); letra(g, 'L', w / 2 + b, w / 2, 10.5 * m, '#e3d5aa'); letra(g, 'O', w / 2 - b, w / 2, 10.5 * m, '#e3d5aa');
    const q = nome(s); if (q !== lugar) { lugar = q; $('ondeMini').textContent = q; }
  }
  // --- o mapa grande: a roda aproxima, arrastar passeia por ele ---
  const cabe = casa => { const r = grande.getBoundingClientRect(), Q = casa ? QUADRO_CASA : QUADRO; return casa ? Math.min(r.width / Q.w, r.height / Q.h) * .97 : Math.max(r.width / Q.w, r.height / Q.h); };
  function inteiro(tempo) {
    const s = estado(), r = grande.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * d), h = Math.round(r.height * d); if (!w) return; if (grande.width !== w || grande.height !== h) { grande.width = w; grande.height = h; }
    vista ||= { cx: s.casa ? CASA[0] : QUADRO.w / 2, cz: s.casa ? CASA[1] : QUADRO.h / 2, e: cabe(s.casa) }; vista.e = Math.max(vista.e, cabe(s.casa)); limita(vista, s.casa, r.width, r.height);
    const o = { w, h, cx: vista.cx, cz: vista.cz, e: vista.e * d, m: d * trava(r.height / 760, .6, 1.25), nomes: true, vistos: vistos(), onde: perto(s), t: tempo / 1000 }, [X, Z] = s.casa ? desenhaCasa(G, o) : desenhaMundo(G, o); if (s.liven) ponto(G, X(s.liven.x), Z(s.liven.z), 6 * o.m); const k = noMapa(s); seta(G, X(k.x), Z(k.z), k.giro, o.m * 1.5, .65 + Math.sin(tempo / 420) * .35);
    const v = G.createRadialGradient(w / 2, h / 2, h * .42, w / 2, h / 2, w * .62); v.addColorStop(0, '#0000'); v.addColorStop(1, s.casa ? '#030806c4' : '#03080670'); G.fillStyle = v; G.fillRect(0, 0, w, h);
  }
  // --- teleporte: um clique num lugar mostra o botão. No jogo, só vale para lugares já descobertos; no mundo editável, para qualquer ponto ---
  const destino = $('destino'), botao = $('teleporta'); let meta = null;
  const larga = () => { meta = null; destino.hidden = true; }, segue = () => { if (!meta || !vista) return; const r = grande.getBoundingClientRect(), x = (meta.u - vista.cx) * vista.e + r.width / 2, y = (meta.v - vista.cz) * vista.e + r.height / 2; destino.hidden = x < 0 || y < 0 || x > r.width || y > r.height; destino.classList.toggle('embaixo', y < 130); destino.style.left = trava(x, 120, r.width - 120) + 'px'; destino.style.top = y + 'px'; };
  function escolhe(e) {
    const s = estado(); if (s.casa || !vai || !vista) return; const r = grande.getBoundingClientRect(), u = vista.cx + (e.clientX - r.left - r.width / 2) / vista.e, v = vista.cz + (e.clientY - r.top - r.height / 2) / vista.e, l = noClique(u, v, trava(r.height / 760, .6, 1.25) / vista.e, !LIVRE);
    if (l) { const sabe = LIVRE || l.id === 'vila' || vistos().includes(l.id), [a, b] = naPintura(l.x, l.z); meta = { u: LIVRE ? u : a, v: LIVRE ? v : b, lugar: l }; destino.firstChild.textContent = sabe ? l.nome : 'Ainda não descoberto'; botao.hidden = !sabe; destino.classList.toggle('falta', !sabe); }
    else if (LIVRE) { const [x, z, erro] = doPapel(u, v); if (erro > 6 || Math.hypot(x, z) > 208) return larga(); const p = LUGARES.find(q => Math.hypot(x - q.x, z - q.z) < q.r + 8); meta = { u, v, x, z }; destino.firstChild.textContent = p ? 'Perto de: ' + p.nome : 'Floresta'; botao.hidden = false; destino.classList.remove('falta'); } else return larga();
    segue(); if (!botao.hidden) botao.focus({ preventScroll: true });
  }
  botao.onclick = () => { const m = meta; if (!m) return; larga(); vai(m.lugar || m); };
  const roda = t => { segue(); if (painel.hidden) return quadro = 0; quadro = requestAnimationFrame(roda); if (t - ultimo < 30) return; ultimo = t; inteiro(t); };
  const lista = s => { $('folhaMapa').classList.toggle('mundo', !s.casa); $('ondeMapa').textContent = s.casa ? 'A casa' : 'Vaeloria'; const l = s.casa ? Object.entries(NOMES).map(([id, n]) => [n, true, s.onde === id]) : LUGARES.map(l => [l.nome, l.id === 'vila' || vistos().includes(l.id), perto(s) === l.id]); $('lugares').replaceChildren(...l.map(([n, sabe, aqui]) => { const i = document.createElement('li'); i.textContent = sabe ? n : 'Ainda não descoberto'; i.className = (sabe ? '' : 'falta ') + (aqui ? 'aqui' : ''); return i; })); $('faltam').textContent = s.casa ? '' : `${vistos().length} de ${LUGARES.length - 1} descobertos`; };
  grande.addEventListener('wheel', e => { e.preventDefault(); if (!vista) return; const casa = estado().casa, r = grande.getBoundingClientRect(), px = e.clientX - r.left - r.width / 2, pz = e.clientY - r.top - r.height / 2, a = vista.e, min = cabe(casa); vista.e = trava(a * Math.exp(-e.deltaY * .0013), min, min * (casa ? 4 : 2.6)); vista.cx += px / a - px / vista.e; vista.cz += pz / a - pz / vista.e; }, { passive: false });
  let pega = null, andou = 0; grande.addEventListener('pointerdown', e => { pega = [e.clientX, e.clientY]; andou = 0; try { grande.setPointerCapture(e.pointerId); } catch {} }); grande.addEventListener('pointermove', e => { if (!pega || !vista) return; andou += Math.hypot(e.clientX - pega[0], e.clientY - pega[1]); vista.cx -= (e.clientX - pega[0]) / vista.e; vista.cz -= (e.clientY - pega[1]) / vista.e; pega = [e.clientX, e.clientY]; }); for (const k of ['pointerup', 'pointercancel']) grande.addEventListener(k, e => { if (pega && k === 'pointerup' && andou < 6) escolhe(e); pega = null; });
  const H = { vida, poder, vistos, get aberto() { return !painel.hidden; }, get vista() { return vista; },
    abre() { painel.hidden = false; vista = null; larga(); aoAbrir?.(); lista(estado()); inteiro(performance.now()); quadro ||= requestAnimationFrame(roda); $('fechaMapa').focus({ preventScroll: true }); som('folhas'); },
    fecha() { if (painel.hidden) return; painel.hidden = true; document.activeElement?.blur(); som('pisa'); aoFechar?.(); },
    prepara: carregaMapas,
    achou(id) { if (id === 'vila' || vistos().includes(id)) return; vistos().push(id); guarda(); },
    // gastar poder: a magia que Mavelir já usa na história consome um pouco, e volta com o tempo
    usa(q) { poder.v = Math.max(0, poder.v - q); H.pulsa('poder'); },
    pulsa(id) { const e = $(id); e.classList.remove('pulsa'); void e.offsetWidth; e.classList.add('pulsa'); },
    passo(dt, energia) {
      const s = estado(); document.body.classList.toggle('hud', s.mostra); if (!s.mostra) return; poder.v = Math.min(1, poder.v + dt * .012); barra('vida', vida.v); barra('energia', energia.v); barra('poder', poder.v); const cl = energia.cansada ? 'cansada' : energia.v <= .5 ? 'meia' : ''; if ($('energia').dataset.c !== cl) $('energia').dataset.c = cl;
      if (s.tarefa !== tarefa) { tarefa = s.tarefa; $('tarefa').hidden = !tarefa; $('tarefa').lastChild.textContent = tarefa || ''; }
      relogio += dt; if (relogio < 1 / 15) return; relogio = 0; const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(mini.clientWidth * d); if (w && mini.width !== w) mini.width = mini.height = w; if (w) pequeno(s); },
    // o rosto dela no medalhão, fotografado do próprio modelo
    retrato(render, elfa) {
      const pai = elfa.raiz.parent, cena = new T.Scene(), k = new T.PerspectiveCamera(20, 1, .05, 10), p = elfa.raiz.position.clone(), q = elfa.raiz.quaternion.clone(); cena.background = new T.Color('#1d2f25'); cena.add(elfa.raiz, new T.HemisphereLight('#cfe0ff', '#4a3a28', 1.5)); elfa.raiz.position.set(0, 0, 0); elfa.raiz.quaternion.identity(); const l = new T.DirectionalLight('#ffe2b0', 2.6); l.position.set(-1.5, 2.6, 2.4); cena.add(l); const c2 = new T.DirectionalLight('#7fe0c0', 1.6); c2.position.set(2, 2, -2); cena.add(c2);
      k.position.set(.42, 1.53, 1.62); k.lookAt(0, 1.485, 0); render.setPixelRatio(1); render.setSize(208, 208, false); render.render(cena, k); $('rostinho').getContext('2d').drawImage(render.domElement, 0, 0, 208, 208); if (pai) pai.add(elfa.raiz); elfa.raiz.position.copy(p); elfa.raiz.quaternion.copy(q);
    } };
  $('fechaMapa').onclick = () => H.fecha(); painel.addEventListener('pointerdown', e => { if (e.target === painel) H.fecha(); }); addEventListener('resize', () => { vista = null; }); return H;
}
