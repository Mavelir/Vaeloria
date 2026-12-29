// A Mavelir percebe o menu: cada opção provoca uma reação, e algumas só aparecem para quem insiste. O rosto dela nunca é trocado: muda o olhar, a luz e a postura.
const trava = (v, a, b) => Math.min(b, Math.max(a, v));
// o que cada opção pede: olhar [x, y], sorriso, giro da cabeça, vento, partículas douradas, símbolos, cor da luz
const PEDE = {
  nada: { tom: [1, 1, 1] },
  historia: { olhar: [0, 0], sorri: 5, ouro: 1, tom: [1.09, 1.05, .96] },
  ajustes: { olhar: [-7.2, 1.1], sorri: .4, vira: -.9, runa: 1, tom: [.92, 1.03, .96] },
  sair: { olhar: [7.2, -.6], sorri: -.5, vira: 1.15, vento: 2.3, tom: [.86, .92, 1] },
  continua: { olhar: [0, 0], sorri: -2.6, tom: [.70, .66, .84] },
};
export function criaReacoes({ toca, diz }) {
  const v = { pos: 0, ouro: 0, runa: 0, vento: 1, sorri: 0, vira: 0, inclina: 0, vida: 1, gola: 0, outro: 0, tom: [1, 1, 1] }; let atual = null, pede = null, espera = 0, rt = 0, vezes = 0, seg = -1, calou = false, feito = 0, sombra = -1, folhas = -1;
  const ate = (k, x, dt, tau) => { v[k] += (x - v[k]) * (1 - Math.exp(-dt / tau)); };
  const comeca = id => { atual = id; rt = feito = 0; calou = false; if (!id) return; toca(PEDE[id] ? 'op-' + id : 'op-outra'); if (id === 'continua' && ++vezes % 3 === 0) seg = 0; if (id === 'sair' && folhas < 0) folhas = 0; };
  return { v, get atual() { return atual; }, get segredo() { return seg >= 0; }, get vezes() { return vezes; }, get sombra() { return sombra; }, get folhas() { return folhas; },
    reage(id) { pede = id; espera = id ? .11 : 0; }, zera() { atual = pede = null; seg = sombra = folhas = -1; vezes = 0; diz(''); Object.assign(v, { pos: 0, ouro: 0, runa: 0, vento: 1, sorri: 0, vira: 0, inclina: 0, vida: 1, gola: 0, outro: 0, tom: [1, 1, 1] }); },
    // devolve para onde os olhos devem ir, ou nada quando ela está livre
    passo(dt) {
      if (espera > 0) espera -= dt; else if (pede !== atual && seg < 0) comeca(pede); rt += dt; if (sombra >= 0 && (sombra += dt / .85) > 1) sombra = -1; if (folhas >= 0 && (folhas += dt) > 6.5) folhas = atual === 'sair' ? 0 : -1;
      if (seg >= 0) { // o segredo da terceira vez
        const s0 = seg; seg += dt; const passou = q => s0 < q && seg >= q, volta = seg > 2.5; ate('vida', volta ? 1 : 0, dt, .12); ate('sorri', volta ? 0 : -2.4, dt, .16); ate('inclina', 0, dt, .2); ate('vira', 0, dt, .2); ate('pos', seg > .5 && !volta ? .55 : 0, dt, volta ? .10 : .25); ate('outro', seg > .95 && seg < 1.35 ? 1 : 0, dt, .035); ate('gola', 0, dt, .2); ate('vento', volta ? 1 : .2, dt, .2); ate('ouro', 0, dt, .4); ate('runa', 0, dt, .4); [.62, .57, .78].forEach((x, i) => { v.tom[i] += ((volta ? 1 : x) - v.tom[i]) * (1 - Math.exp(-dt / .22)); });
        if (passou(1)) { toca('voltou'); diz('Você voltou…'); } if (passou(2.5)) diz(''); if (seg > 3) { seg = -1; calou = true; /* depois do segredo ela volta ao normal, mesmo com o mouse ainda ali */ } return volta ? null : [0, 0]; }
      const p = !calou && PEDE[atual] || PEDE.nada, c = p === PEDE.continua; if (c && rt > .55 && feito < 1) { feito = 1; sombra = 0; } if (c && rt > 1.35 && feito < 2) { feito = 2; toca('sussurro'); }
      ate('vida', c ? .06 : 1, dt, c ? .15 : 1.1); ate('pos', c && rt > .35 ? 1 : 0, dt, c ? .6 : 1.3); ate('gola', c && rt > .9 && rt < 4.2 ? 1 : 0, dt, c ? .5 : .8); ate('inclina', c && rt > .8 ? .062 : 0, dt, c ? .75 : 1.2); ate('outro', 0, dt, .05);
      ate('sorri', p.sorri || 0, dt, atual ? .28 : .9); ate('vira', p.vira || 0, dt, atual ? .5 : .9); ate('vento', c ? .22 : p.vento || 1, dt, c ? .5 : .7); ate('ouro', p.ouro || 0, dt, p.ouro ? .4 : 1.1); ate('runa', p.runa || 0, dt, p.runa ? .35 : .9); p.tom.forEach((x, i) => { v.tom[i] += (x - v.tom[i]) * (1 - Math.exp(-dt / (atual ? .45 : 1.1))); });
      return p.olhar || null; } };
}
