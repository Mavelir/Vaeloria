// Quem dirige a tela inicial: lê o roteiro, move tudo no tempo certo e entrega o menu sem trocar de cena.
import * as T from 'three';
import { valor, camera, pulso, fase, batidas, FIM, CURTA, ONDA, SONS, COR, JOIA } from './roteiro.js';
import { criaCenario } from './cenario.js';
import { criaGuardia } from './guardia.js';
import { criaCetro } from './cetro.js';
import { criaNome } from './nome.js';
import { criaLente } from './lente.js';
import { criaTrilha } from './trilha.js';
import { brilhoT } from '../ferramentas.js';
import { calmo } from '../ajustes.js';
const trava = (v, a, b) => Math.min(b, Math.max(a, v)), N = 6;

export async function criaInicio(render, { aoMenu }) {
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 320); cena.add(cam); const C = criaCenario(cena), u = C.u, cor = new T.Color(COR); u.uCor.value.copy(cor);
  const guardia = criaGuardia(cena, u), cetro = criaCetro(cena, u, N), nome = await criaNome(cam, u), lente = criaLente(render); nome.alvos(C.geo); lente.u.uCor.value.copy(cor);
  const contra = new T.DirectionalLight('#c4e6e2', 0), lado = new T.DirectionalLight('#7fa6ad', 0), ar = new T.HemisphereLight('#2c4a50', '#0a1210', 0), luzJ = new T.PointLight(cor, 0, 14, 1.7), luzC = new T.PointLight(cor.clone().lerp(new T.Color('#ffd48a'), .4), 0, 7, 1.8); contra.position.set(3, 9, -14); lado.position.set(-9, 6, 3); luzJ.position.set(JOIA[0], JOIA[1], JOIA[2] + .62); luzC.position.copy(cetro.G.position).add(new T.Vector3(0, 2.5, .5)); cena.add(contra, lado, ar, luzJ, luzC);
  const halo = (p, s, o = 6) => { const h = new T.Sprite(new T.SpriteMaterial({ map: brilhoT, color: cor, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); h.position.copy(p); h.scale.setScalar(s); h.renderOrder = o; cena.add(h); return h; }, hJ = halo(new T.Vector3(...JOIA).setZ(1.2), 3.4), hC = halo(cetro.G.localToWorld(cetro.topo.clone()), 1.3);
  const BAT = batidas(25.2, 28.9), acende = Array.from({ length: N }, (_, i) => BAT[Math.min(BAT.length - 1, Math.round(i * (BAT.length - 1) / (N - 1)))]); // cada batida acende um ornamento, de baixo para cima
  const k7 = new Array(7), v3 = new T.Vector3(); let t = 0, estado = 'espera', veloz = 1, trilha = null, saida = null, escuro = 1, alvoEscuro = 1, apaga = 0, alvoApaga = 0, noMenu = false, mx = 0, my = 0, ox = 0, oy = 0, desl = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const emPe = () => innerWidth < innerHeight * .9;
  // onde o nome fica no menu; o menu em si é posicionado logo abaixo
  function lugares() { const w = innerWidth, h = innerHeight, r = nome.razao; if (emPe()) { const l = Math.min(w * .96, 560), y = Math.max(h * .15, l * r * .5 + 40); return { a: [w / 2, h * .42, Math.min(w * .97, 620)], b: [w / 2, y, l], menu: null }; } const l = Math.min(w * .47, h * .98, 820), x = Math.max(w * .045, 24) + l / 2, y = Math.max(h * .27, l * r * .5 + 24); return { a: [w / 2, h * .47, Math.min(w * .8, h * 1.7, 1300)], b: [x, y, l] }; }
  const I = { get t() { return t; }, get estado() { return estado; }, get ativo() { return estado !== 'fora'; }, cena, cam, guardia, cetro, nome, lente, C, FIM, acende, get trilha() { return trilha; },
    lugares,
    monta(dt) {
      const pe = emPe(), solto = calmo(); camera(t, pe, k7); const treme = valor('treme', t) * solto, m = trava((t - 36) / 3, 0, 1); ox += (mx - ox) * Math.min(1, dt * 2); oy += (my - oy) * Math.min(1, dt * 2);
      cam.position.set(k7[0] + Math.sin(t * 31) * .035 * treme + Math.sin(t * .21) * .10 * m + ox * .5 * m * solto, k7[1] + Math.sin(t * 27 + 1) * .035 * treme + Math.sin(t * .17 + 1) * .05 * m - oy * .22 * m * solto, k7[2]); v3.set(k7[3], k7[4], k7[5]); let fov = k7[6] + (pe && t < 31 ? 14 * trava(1 - (t - 27) / 4, 0, 1) : 0);
      if (saida) { const q = saida.k * saida.k * (3 - 2 * saida.k), j = new T.Vector3(JOIA[0], JOIA[1], JOIA[2]); cam.position.lerp(j.clone().add(new T.Vector3(-.05, 0, .32)), q ** 1.5); v3.lerp(j, Math.min(1, q * 2.2)); }
      cam.fov = fov; cam.aspect = innerWidth / innerHeight; cam.lookAt(v3); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); C.move(cam, valor('luaY', t));
      const vivo = 1 - apaga, P = pulso(t), jo = valor('joia', t), lua = valor('lua', t), bri = jo * P * vivo + (saida ? saida.k * 1.5 : 0), rai = Math.max(0, t - ONDA), anel = t > ONDA ? Math.exp(-rai * .85) * Math.min(1, rai * 12) * trava(1 - (rai - 3) / 2, 0, 1) : 0;
      u.uT.value = t; u.uLua.value = lua * (1 - apaga * .9); u.uBorda.value = valor('borda', t); u.uFecha.value = apaga; u.uJoia.value = bri; u.uNevoa.value = valor('nevoa', t); u.uRaio.value = rai * 10.5; u.uAnel.value = anel;
      const bc = acende.map(a => a === undefined || t < a ? 0 : vivo * (Math.min(1, (t - a) * 8) * (.42 + .62 * P) + Math.exp(-(t - a) * 3.5) * 1.5) * (t > ONDA && t < ONDA + 2 ? 1.6 : 1)), cb = valor('cetro', t) * (bc[N - 1] * .6 + bc[2] * .3 + .06); u.uCetro.value = cb;
      const p = C.up; p.uPo.value = valor('po', t); p.uEmp.value = valor('empurra', t); p.uJunta.value = valor('junta', t); p.uSolta.value = valor('solta', t); p.uPx.value = lente.rt.height / Math.tan(cam.fov * Math.PI / 360) * .5;
      guardia.move(t, { asa: valor('asa', t), cabeca: valor('cabeca', t), pulso: P, joia: jo }); cetro.move(t, bc, valor('solta', t));
      contra.intensity = 3.4 * lua * (1 - apaga * .9); lado.intensity = .30 * lua * vivo; ar.intensity = .55 * lua * (1 - apaga * .85) + anel * 1.2; luzJ.intensity = bri * 26; luzC.intensity = cb * 9; hJ.material.opacity = Math.min(1, bri * .42); hJ.scale.setScalar(2.2 + bri * 1.5); hC.material.opacity = Math.min(.8, bc[N - 1] * .42);
      const l = lugares(), cresce = 1 + .035 * (1 - trava((t - 32) / 4, 0, 1)); nome.poe(cam, [l.a[0], l.a[1], l.a[2] * cresce], l.b, valor('lugar', t)); const n = nome.un; n.uRev.value = valor('luz', t); n.uMetal.value = valor('metal', t); n.uPulso.value = Math.min(1.4, bri); n.uFora.value = Math.max(apaga, saida ? Math.min(1, saida.k * 2.5) : 0); nome.placa.visible = n.uRev.value > 0 && n.uFora.value < 1;
      // os alvos das partículas acompanham o tamanho do nome
      C.up.uCam.value.multiply(m4.compose(nome.placa.position, qi, nome.placa.scale));
      const f = lente.u; v3.set(...JOIA).project(cam); f.uCentro.value.set(v3.x * .5 + .5, v3.y * .5 + .5); f.uOnda.value = rai * .75; f.uForca.value = t > ONDA ? Math.exp(-rai * 2.2) * solto : 0; f.uClarao.value = valor('clarao', t) * (solto < 1 ? .5 : 1); f.uT.value = t; f.uEscuro.value = escuro;
    },
    // um quadro; devolve nada: a troca de estado avisa por aoMenu
    passo(dt) {
      escuro += trava(alvoEscuro - escuro, -dt * 1.6, dt * 1.6); apaga += trava(alvoApaga - apaga, -dt * .7, dt * .7);
      if (estado === 'toca' || estado === 'menu' || estado === 'adeus') { const a = t; t += dt * (t < FIM ? veloz : 1); if (trilha) { for (const [q, n] of SONS) if (a < q && t >= q) trilha.toca(n); for (let i = 0; i < N; i++) if (a < acende[i] && t >= acende[i]) trilha.toca('ornamento', i); const f0 = fase(a) % 1, f1 = fase(t) % 1; if (f1 < f0) trilha.toca('coracao', valor('joia', t) * (1 - apaga), 1); else if (f0 < .24 && f1 >= .24) trilha.toca('coracao', valor('joia', t) * (1 - apaga), .6); trilha.ambiente(t, 1 - apaga); }
        if (!noMenu && t >= FIM - 1.2) { noMenu = true; if (estado === 'toca') estado = 'menu'; aoMenu(false); } }
      if (saida) { saida.k = Math.min(1, saida.k + dt / saida.dura); if (saida.k >= .62) alvoEscuro = 1; if (saida.k >= 1 && escuro >= .999) { const s = saida; saida = null; I.dorme(); s.ok(); return; } }
      I.monta(dt); lente.desenha(cena, cam);
    },
    // toca a animação; curta para quem já viu
    toca(curta) { trilha ||= criaTrilha(); t = curta ? CURTA : 0; veloz = curta ? 1.35 : 1; estado = 'toca'; noMenu = false; escuro = 1; alvoEscuro = 0; apaga = alvoApaga = 0; if (!curta) escuro = 0; trilha?.volta(t); },
    pula() { if (estado !== 'toca' || t > FIM - 1.3) return; estado = 'pulando'; alvoEscuro = 1; trilha?.toca('cala'); setTimeout(() => { if (estado === 'pulando') I.menu(); }, 640); },
    // direto no menu, com a cena já viva
    menu() { trilha ||= criaTrilha(); t = FIM; estado = 'menu'; escuro = 1; alvoEscuro = 0; apaga = alvoApaga = 0; saida = null; noMenu = true; trilha?.volta(t); aoMenu(true); },
    // sai do menu para o jogo: a câmera mergulha na joia, ou só escurece
    sai(mergulha) { return new Promise(ok => { saida = { k: mergulha ? 0 : .6, dura: mergulha ? 2.1 : 1.6, ok }; if (!mergulha) { saida.k = 0; saida.dura = .7; alvoEscuro = 1; } trilha?.toca(mergulha ? 'mergulho' : 'cala'); trilha?.larga(); trilha = null; }); },
    adeus() { estado = 'adeus'; alvoApaga = 1; trilha?.toca('adeus'); }, fica() { estado = 'menu'; alvoApaga = 0; },
    dorme() { estado = 'fora'; lente.dorme(); },
    vai(q, d = .016) { t = q; escuro = alvoEscuro = 0; I.monta(d); lente.desenha(cena, cam); } };
  const m4 = new T.Matrix4(), qi = new T.Quaternion();
  // ensaio: prepara cores e formas na placa de vídeo antes da primeira imagem
  await render.compileAsync(cena, cam); I.vai(34); escuro = alvoEscuro = 1; t = 0; return I;
}
