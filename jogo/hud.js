// O que aparece na tela durante o jogo: vida, energia, poder, mapa e o que fazer agora.
// Some sozinho nas conversas, nas cenas e com a bolsa aberta. Vida e poder: valores ainda em rascunho.
import * as T from 'three';
import { SALAS, VAOS } from './casa.js';
import { LUGARES, CASAS, TRILHAS, AGUA, LADO, LIMITE, altura, noCaminho, livre, dado } from './mundo/terreno.js';
const $ = i => document.getElementById(i), OURO = '#d8b468', N = 384, UM = N / LADO, px = v => (v + LADO / 2) * UM, trava = (v, a, b) => Math.min(b, Math.max(a, v));
const NOMES = { quarto: 'Quarto', corredor: 'Corredor', sala: 'Sala', liven: 'Liven', zarri: 'Zarri', myra: 'Myra', banheiro: 'Banho', cozinha: 'Cozinha' };

// o chão do mundo visto de cima, pintado uma vez só
function pintaMundo() {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) h[j * N + i] = altura(i / UM - LADO / 2, j / UM - LADO / 2);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, a = h[k], luz = trava((h[k - (i > 0)] + h[k - (j > 0) * N] - 2 * a) * -.20, -.5, .6), r = Math.hypot(i / UM - LADO / 2, j / UM - LADO / 2), some = trava((LIMITE + 16 - r) / 26, 0, 1), f = (1 + luz) * (.25 + .75 * some), agua = trava((AGUA - a) * 1.2 + .3, 0, 1) * (a < AGUA), t = trava(a / 14, 0, 1);
    const cor = [[62 + 52 * t, 88 + 34 * t, 56 + 26 * t], [44, 104 - agua * 26, 116 - agua * 14]][+(a < AGUA)]; for (let q = 0; q < 3; q++) im.data[k * 4 + q] = cor[q] * f; im.data[k * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  // copas das árvores: só para dar cara de mata ao mapa
  const D = dado(41), F = 3, m = document.createElement('canvas'); m.width = m.height = N * F; const q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, N * F, N * F);
  for (let i = 0; i < 2600; i++) { const x = (D() * 2 - 1) * LIMITE, z = (D() * 2 - 1) * LIMITE, s = 1.6 + D() * 1.8, tom = D(); if (Math.hypot(x, z) > LIMITE - 4 || !livre(x, z, 2) || noCaminho(x, z) < 4 || altura(x, z) < AGUA + .4) continue; const X = px(x) * F, Z = px(z) * F, r = s * UM * F; q.fillStyle = '#0c1a0e66'; q.beginPath(); q.arc(X + r * .35, Z + r * .45, r, 0, 6.3); q.fill(); q.fillStyle = `rgb(${40 + tom * 34},${78 + tom * 30},${42 + tom * 12})`; q.beginPath(); q.arc(X, Z, r, 0, 6.3); q.fill(); q.fillStyle = '#ffffff1c'; q.beginPath(); q.arc(X - r * .28, Z - r * .3, r * .5, 0, 6.3); q.fill(); }
  return m;
}
const desenhaCasa = (g, x, z, s) => { g.beginPath(); g.moveTo(x - 4 * s, z); g.lineTo(x, z - 4.4 * s); g.lineTo(x + 4 * s, z); g.lineTo(x + 2.8 * s, z); g.lineTo(x + 2.8 * s, z + 3.6 * s); g.lineTo(x - 2.8 * s, z + 3.6 * s); g.lineTo(x - 2.8 * s, z); g.closePath(); g.fill(); g.stroke(); };

export function criaHud({ memoria, guarda, estado, som, aoAbrir, aoFechar }) {
  const mini = $('mini'), g = mini.getContext('2d'), grande = $('mapao'), G = grande.getContext('2d'), painel = $('mapa'), vida = { v: 1 }, poder = { v: 1 };
  let chao = null, relogio = 0, dentro = 0, antes = {}, tarefa; const vistos = () => memoria().lugares ||= [];
  const barra = (id, v) => { const p = Math.round(v * 100); if (antes[id] === p) return; antes[id] = p; const e = $(id); e.style.setProperty('--v', p / 100); e.querySelector('output').textContent = p + '%'; e.setAttribute('aria-valuenow', p); };
  const letra = (c, txt, x, y, tam, cor = '#f3e2b4', peso = 700) => { c.font = `${peso} ${tam}px Cinzel,Georgia,serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = tam * .28; c.strokeStyle = '#0a120ccc'; c.lineJoin = 'round'; c.strokeText(txt, x, y); c.fillStyle = cor; c.fillText(txt, x, y); };
  const seta = (c, x, y, giro, s) => { c.save(); c.translate(x, y); c.rotate(Math.PI - giro); c.beginPath(); c.moveTo(0, -9 * s); c.quadraticCurveTo(5 * s, 0, 6 * s, 7 * s); c.quadraticCurveTo(0, 3 * s, -6 * s, 7 * s); c.quadraticCurveTo(-5 * s, 0, 0, -9 * s); c.fillStyle = '#fff3cf'; c.strokeStyle = '#8a1722'; c.lineWidth = 2 * s; c.shadowColor = '#000'; c.shadowBlur = 5 * s; c.fill(); c.shadowBlur = 0; c.stroke(); c.restore(); };
  // centro (cx,cz) em metros, e = pontos de tela por metro, m = tamanho dos sinais
  function mundo(c, w, h, cx, cz, e, m, nomes) {
    chao ||= pintaMundo(); const X = x => (x - cx) * e + w / 2, Z = z => (z - cz) * e + h / 2; c.fillStyle = '#0c1410'; c.fillRect(0, 0, w, h); c.imageSmoothingQuality = 'high'; const k = e / UM; c.drawImage(chao, X(-LADO / 2), Z(-LADO / 2), N * k, N * k);
    c.lineCap = 'round'; for (const [l, cor] of [[4.6, '#2a2415aa'], [3, '#c9aa72']]) { c.lineWidth = Math.max(l * m * .8, l * e * .7); c.strokeStyle = cor; c.beginPath(); for (const [a, b, x, z] of TRILHAS) { c.moveTo(X(a), Z(b)); c.lineTo(X(x), Z(z)); } c.stroke(); }
    c.lineWidth = 1.2 * m; c.strokeStyle = '#1a1208'; CASAS.forEach((q, i) => { c.fillStyle = i ? '#b98a55' : '#f0c766'; desenhaCasa(c, X(q.x), Z(q.z), m * (i ? .8 : 1.15) * (nomes ? .8 : 1)); });
    for (const l of LUGARES) { if (l.id === 'vila') { if (nomes) letra(c, l.nome, X(l.x), Z(l.z) - 38 * m, 15 * m); continue; } const sabe = vistos().includes(l.id), x = X(l.x), z = Z(l.z); if (sabe) { c.beginPath(); c.moveTo(x, z - 6 * m); c.quadraticCurveTo(x, z, x + 6 * m, z); c.quadraticCurveTo(x, z, x, z + 6 * m); c.quadraticCurveTo(x, z, x - 6 * m, z); c.quadraticCurveTo(x, z, x, z - 6 * m); c.fillStyle = '#f6dc98'; c.strokeStyle = '#1a1208'; c.stroke(); c.fill(); if (nomes) letra(c, l.nome, x, z - 17 * m, 15 * m); } else if (nomes) letra(c, '?', x, z, 20 * m, '#cdbf95aa'); }
    return [X, Z];
  }
  function casa(c, w, h, cx, cz, e, m, nomes, onde) {
    const X = x => (x - cx) * e + w / 2, Z = z => (z - cz) * e + h / 2; c.fillStyle = '#131011'; c.fillRect(0, 0, w, h);
    for (const id in SALAS) { const s = SALAS[id]; c.fillStyle = id === onde ? '#5d5130' : '#2d2625'; c.strokeStyle = '#cfa85a'; c.lineWidth = 1.6 * m; c.beginPath(); c.rect(X(s.x0), Z(s.z0), (s.x1 - s.x0) * e, (s.z1 - s.z0) * e); c.fill(); c.stroke(); if (nomes) letra(c, NOMES[id] || id, X((s.x0 + s.x1) / 2), Z((s.z0 + s.z1) / 2), 15 * m); }
    c.fillStyle = '#5d5130'; for (const v of VAOS) c.fillRect(X(v.x0 - (v.eixo === 'x' ? .08 : 0)), Z(v.z0 - (v.eixo === 'z' ? .08 : 0)), (v.x1 - v.x0 + (v.eixo === 'x' ? .16 : 0)) * e, (v.z1 - v.z0 + (v.eixo === 'z' ? .16 : 0)) * e);
    return [X, Z];
  }
  const ponto = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fillStyle = '#8fe6b0'; c.strokeStyle = '#0a120c'; c.lineWidth = r * .5; c.stroke(); c.fill(); };
  function pequeno(s) {
    const w = mini.width, m = w / 150, [X, Z] = s.casa ? casa(g, w, w, s.x, s.z, w / 11, m, false, s.onde) : mundo(g, w, w, s.x, s.z, w / 84, m); if (s.liven) ponto(g, X(s.liven.x), Z(s.liven.z), 4.5 * m); seta(g, w / 2, w / 2, s.giro, m);
    const v = g.createRadialGradient(w / 2, w / 2, w * .30, w / 2, w / 2, w / 2); v.addColorStop(0, '#0000'); v.addColorStop(1, '#050a0799'); g.fillStyle = v; g.fillRect(0, 0, w, w);
    const b = w / 2 - 12 * m; letra(g, 'N', w / 2, w / 2 - b, 14 * m, '#ffd98a'); letra(g, 'S', w / 2, w / 2 + b, 11 * m, '#cbbd95'); letra(g, 'L', w / 2 + b, w / 2, 11 * m, '#cbbd95'); letra(g, 'O', w / 2 - b, w / 2, 11 * m, '#cbbd95');
  }
  function inteiro(s) {
    const d = Math.min(devicePixelRatio || 1, 2), t = grande.clientWidth; grande.width = grande.height = t * d; const w = grande.width, m = d * trava(t / 560, .62, 1.1), [X, Z] = s.casa ? casa(G, w, w, .5, 4.6, w / 18, m, true, s.onde) : mundo(G, w, w, 0, 0, w / (LIMITE * 2 + 30), m, true);
    if (s.liven) ponto(G, X(s.liven.x), Z(s.liven.z), 5 * m); seta(G, X(s.x), Z(s.z), s.giro, m * 1.25); $('ondeMapa').textContent = s.casa ? 'Em casa' : 'Vaeloria'; $('faltam').textContent = s.casa ? '' : `Lugares encontrados: ${vistos().length} de ${LUGARES.length - 1}`;
  }
  const H = { vida, poder, get aberto() { return !painel.hidden; },
    abre() { painel.hidden = false; aoAbrir?.(); inteiro(estado()); $('fechaMapa').focus({ preventScroll: true }); som('folhas'); },
    fecha() { if (painel.hidden) return; painel.hidden = true; document.activeElement?.blur(); som('pisa'); aoFechar?.(); },
    prepara() { chao ||= pintaMundo(); },
    achou(id) { if (id === 'vila' || vistos().includes(id)) return; vistos().push(id); guarda(); },
    // gastar poder: a magia que Mavelir já usa na história consome um pouco, e volta com o tempo
    usa(q) { poder.v = Math.max(0, poder.v - q); H.pulsa('poder'); },
    pulsa(id) { const e = $(id); e.classList.remove('pulsa'); void e.offsetWidth; e.classList.add('pulsa'); },
    passo(dt, energia) {
      const s = estado(); document.body.classList.toggle('hud', s.mostra); if (!s.mostra) return; poder.v = Math.min(1, poder.v + dt * .012); barra('vida', vida.v); barra('energia', energia.v); barra('poder', poder.v); const cl = energia.cansada ? 'cansada' : energia.v <= .5 ? 'meia' : ''; if ($('energia').dataset.c !== cl) $('energia').dataset.c = cl;
      if (s.tarefa !== tarefa) { tarefa = s.tarefa; $('tarefa').hidden = !tarefa; $('tarefa').lastChild.textContent = tarefa || ''; }
      relogio += dt; if (relogio < 1 / 15) return; relogio = 0; const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(mini.clientWidth * d); if (w && mini.width !== w) mini.width = mini.height = w; pequeno(s); },
    // o rosto dela no medalhão, fotografado do próprio modelo
    retrato(render, elfa) {
      const pai = elfa.raiz.parent, cena = new T.Scene(), k = new T.PerspectiveCamera(20, 1, .05, 10), p = elfa.raiz.position.clone(), q = elfa.raiz.quaternion.clone(); cena.background = new T.Color('#1d2f25'); cena.add(elfa.raiz, new T.HemisphereLight('#cfe0ff', '#4a3a28', 1.5)); elfa.raiz.position.set(0, 0, 0); elfa.raiz.quaternion.identity(); const l = new T.DirectionalLight('#ffe2b0', 2.6); l.position.set(-1.5, 2.6, 2.4); cena.add(l); const c2 = new T.DirectionalLight('#7fe0c0', 1.6); c2.position.set(2, 2, -2); cena.add(c2);
      k.position.set(.42, 1.53, 1.62); k.lookAt(0, 1.485, 0); render.setPixelRatio(1); render.setSize(168, 168, false); render.render(cena, k); $('rostinho').getContext('2d').drawImage(render.domElement, 0, 0, 168, 168); if (pai) pai.add(elfa.raiz); elfa.raiz.position.copy(p); elfa.raiz.quaternion.copy(q);
    } };
  $('fechaMapa').onclick = () => H.fecha(); painel.addEventListener('pointerdown', e => { if (e.target === painel) H.fecha(); }); addEventListener('resize', () => { if (H.aberto) inteiro(estado()); }); return H;
}
