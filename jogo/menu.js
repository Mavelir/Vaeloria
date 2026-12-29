// O menu principal, as configurações e a despedida. A imagem por trás é a tela da floresta (tela/tela.js).
import { ajustes, grava } from './ajustes.js';
import { volume, som } from './som.js';
const $ = i => document.getElementById(i);
export function criaMenu({ inicio, temJogo, comeca, cheia, podeCheia, aoImagem, toque }) {
  const nav = $('menu'), botoes = [...$('lista').querySelectorAll('button')], pular = $('pulaInicio'), titulo = $('titulo'); let aberta = null, voltaA = null, desde = 0, mostrou = 0;
  $('lista').addEventListener('focusin', e => botoes.forEach(b => b.classList.toggle('sel', b === e.target)));
  // o menu mora logo abaixo do nome; em pé, vai para o pé da tela
  const arruma = () => { const pe = innerWidth < innerHeight * .9, [x, y, l] = inicio.lugares().b, h = l * inicio.nome.razao, e = document.body; e.classList.toggle('empe', pe); const k = inicio.escala(); titulo.style.setProperty('--e', k + 'px'); titulo.style.setProperty('--m', x - l / 2 - 88.6 * k + 'px'); titulo.style.setProperty('--my', y + h / 2 + 'px'); titulo.style.setProperty('--mx', x + 'px'); }; addEventListener('resize', arruma);
  const mostra = direto => { arruma(); mostrou = performance.now(); { const s = temJogo(); $('continua').setAttribute('aria-disabled', !s); $('situacao').className = s ? 'salvo' : ''; $('situacao').textContent = s ? 'Jogo salvo neste computador' : 'Nenhum jogo salvo ainda'; $('jornada').textContent = s ? 'Continuar jornada' : 'Iniciar jornada'; } pular.hidden = $('desperta').hidden = $('tchau').hidden = true; titulo.className = ''; titulo.inert = !!aberta; nav.className = direto ? '' : 'nasce'; nav.hidden = false; if (!ajustes.viu2) grava('viu2', true); if (!aberta) (temJogo() ? $('continua') : $('historia')).focus({ preventScroll: true }); };
  const abre = (id, titular) => { if (titular !== false && titulo.inert) return; voltaA = document.activeElement; inicio.reage?.(null); aberta = $(id); aberta.hidden = false; titulo.inert = $('pausa').inert = true; if (id === 'opcoesJogo') { le(); $('reve').hidden = $('mundo').hidden = !titular; } aberta.querySelector('.forte').focus({ preventScroll: true }); };
  const fecha = () => { if (!aberta) return; aberta.hidden = true; aberta = null; titulo.inert = $('pausa').inert = false; voltaA?.focus({ preventScroll: true }); };
  const toca = curta => { nav.hidden = true; $('desperta').hidden = $('tchau').hidden = true; pular.hidden = false; desde = performance.now(); inicio.toca(curta); };
  const pula = () => { if (inicio.estado !== 'toca' || performance.now() - desde < 600) return; pular.hidden = true; inicio.pula(); };
  const vai = q => { if (inicio.estado !== 'menu') return; fecha(); titulo.className = 'sumiu'; titulo.inert = true; comeca(q); };
  // --- configurações ---
  const S = [['aVolume', 'volume', '%', volume], ['aMouse', 'mouse', '%']], C = [['aCalmo', 'calmo'], ['aLegendas', 'legendas'], ['aReflexo', 'reflexo'], ['aFoco', 'foco'], ['aBorrao', 'borrao']], legendas = () => document.body.classList.toggle('semlegenda', !ajustes.legendas); legendas();
  const enche = e => e.style.setProperty('--p', (e.value - e.min) / (e.max - e.min)), le = () => { for (const [i, k, u] of S) { $(i).value = ajustes[k]; enche($(i)); $(i).nextElementSibling.textContent = ajustes[k] + u; } for (const [i, k] of C) $(i).checked = ajustes[k]; $('aImagem').value = ajustes.imagem; $('aEfeitos').value = ajustes.efeitos; };
  for (const [i, k, u, f] of S) $(i).oninput = e => { grava(k, +e.target.value); enche(e.target); e.target.nextElementSibling.textContent = ajustes[k] + u; f?.(); };
  for (const [i, k] of C) $(i).onchange = e => { grava(k, e.target.checked); legendas(); }; for (const i of ['aReflexo', 'aFoco', 'aBorrao']) $(i).addEventListener('change', () => aoImagem()); $('aEfeitos').onchange = e => { grava('efeitos', e.target.value); aoImagem(); }; $('aImagem').onchange = e => { grava('imagem', e.target.value); aoImagem(); };
  if (toque) $('aMouse').parentElement.firstChild.textContent = 'Velocidade do olhar';
  $('cheia3').hidden = !podeCheia; $('cheia3').onclick = cheia; $('reve').onclick = $('reve2').onclick = () => { voltaA = null; fecha(); toca(false); }; $('mundo').onclick = $('mundo2').onclick = () => { voltaA = null; vai('mundo'); }; $('jornada').onclick = () => vai(temJogo() ? 'continua' : 'historia'); $('fechaAjustes').onclick = fecha; $('ajustes').onclick = $('ajustes3').onclick = () => abre('opcoesJogo', true); $('ajustes2').onclick = () => abre('opcoesJogo', false);
  // --- opções ---
  $('historia').onclick = () => temJogo() ? abre('confirma') : vai('historia'); $('recomeca').onclick = () => { voltaA = null; vai('historia'); }; $('desiste').onclick = fecha; $('continua').onclick = () => { if (temJogo()) return vai('continua'); $('situacao').classList.remove('pisca'); void $('situacao').offsetWidth; $('situacao').classList.add('pisca'); };
  $('sair').onclick = () => { if (inicio.estado !== 'menu') return; nav.hidden = true; inicio.adeus(); $('tchau').hidden = false; }; $('fica').onclick = () => { inicio.fica(); mostra(false); };
  $('desperta').onclick = () => toca(ajustes.viu2); pular.onclick = e => { e.stopPropagation(); pula(); }; titulo.addEventListener('click', e => { if (e.target === titulo) pula(); });
  // a Mavelir percebe a opção: no mouse, enquanto ele fica em cima; no teclado, por alguns segundos
  let largar = 0; const nota = (b, ms) => { clearTimeout(largar); if (b && (aberta || nav.hidden)) return; inicio.reage?.(b ? b.id : null); if (ms) largar = setTimeout(() => inicio.reage?.(null), ms); };
  for (const b of botoes) { b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !b.disabled && !aberta) { b.focus({ preventScroll: true }); nota(b); } }); b.addEventListener('pointerleave', () => nota(null)); }
  addEventListener('keydown', e => {
    if (aberta) { if (e.code === 'Escape') { if (!e.repeat) fecha(); e.preventDefault(); } if (e.code !== 'KeyT') e.stopImmediatePropagation(); return; }
    if (!inicio.ativo || e.ctrlKey || e.metaKey || e.altKey || e.code === 'KeyT' || e.code === 'Tab' || /^(F\d|Shift|Control|Alt|Meta)/.test(e.key)) return;
    if (!$('desperta').hidden) { if (!e.repeat) toca(ajustes.viu2); return e.preventDefault(); }
    if (inicio.estado === 'toca' && nav.hidden) { if (!e.repeat) pula(); return e.preventDefault(); }
    const d = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[e.code]; if (nav.hidden) return; if (!d) { const aceita = /^(Enter|Space)$/.test(e.code) ? document.activeElement?.tagName !== 'BUTTON' : e.key.length === 1; if (aceita && !e.repeat && performance.now() - mostrou > 900) { $('jornada').click(); e.preventDefault(); } return; } const L = botoes.filter(b => !b.disabled), i = L.indexOf(document.activeElement); { const b = L[i < 0 ? 0 : (i + d + L.length) % L.length]; b.focus({ preventScroll: true }); nota(b, 5000); } som('letra'); e.preventDefault();
  }, true);
  return { mostra, get aberta() { return !!aberta; }, pronto() { arruma(); $('carregando').hidden = true; $('reve').disabled = $('reve2').disabled = true; $('reve').title = $('reve2').title = 'Em breve'; inicio.menu(); }, some() { nav.hidden = pular.hidden = true; titulo.className = 'sai'; }, volta() { titulo.className = ''; } };
}
