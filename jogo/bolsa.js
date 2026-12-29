// Inventário simples. Depois vira uma das opções da bússola, como pede o documento.
// COISAS: tudo provisório, nada aqui é oficial da história. Para criar um item novo, basta uma linha.
const svg = d => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`;
export const RECADOS = { contou: 'Se o sonho voltar pode dormir no meu quarto. Eu divido o cobertor. Metade.', escondeu: 'Eu sei que você não dormiu feito pedra. Pedra não acorda.', desviou: 'Você não respondeu. Eu anotei.' };
export const recado = m => RECADOS[m.sonho] || 'Fui brincar. Não come o meu pão.';
export const COISAS = {
  bilhete: { nome: 'Bilhete do Liven', texto: m => `“${recado(m)}”`, arte: svg('<path d="M15 9l31 3 4 42-33 2z" fill="#fff3d0"/><path d="M21 20l22 2M21 28l24 1M22 36l20 1M23 44l12 0" stroke="#6b4a2c" stroke-width="2.4" fill="none" stroke-linecap="round"/>') },
  pao: { nome: 'Pedaço de pão', texto: () => 'Ainda morno. Cheira a manhã de folga.', arte: svg('<path d="M8 38q0-20 24-20t24 20q0 10-8 10H16q-8 0-8-10z" fill="#b8712f"/><path d="M12 38q0-16 20-16t20 16q0 5-6 5H18q-6 0-6-5z" fill="#d9964a"/><path d="M22 25l5 9M32 23l4 10M42 25l3 8" stroke="#f3d9a4" stroke-width="3.4" stroke-linecap="round"/>') },
  flor: { nome: 'Flor do campo', texto: () => 'A tia Zarri diz que serve para chá. Ela diz isso de tudo.', arte: svg('<path d="M32 34q3 14-3 25" stroke="#7fa65a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#ffb3d1"><ellipse cx="32" cy="14" rx="7" ry="10"/><ellipse cx="46" cy="24" rx="10" ry="7"/><ellipse cx="41" cy="39" rx="8" ry="8"/><ellipse cx="23" cy="39" rx="8" ry="8"/><ellipse cx="18" cy="24" rx="10" ry="7"/></g><circle cx="32" cy="27" r="7" fill="#f2c14e"/>') },
  cogumelo: { nome: 'Cogumelo pequeno', texto: () => 'Não comer antes de perguntar. Não perguntar para o Liven.', arte: svg('<path d="M26 34h12l3 20q-9 6-18 0z" fill="#ead9b8"/><path d="M8 36q3-26 24-26t24 26q-24 7-48 0z" fill="#cf4a35"/><g fill="#fff0d2"><circle cx="25" cy="21" r="4"/><circle cx="40" cy="26" r="5"/><circle cx="18" cy="31" r="3"/></g>') },
  pedra: { nome: 'Pedra lisa', texto: () => 'Boa para quicar na água. Três pulos, se ninguém estiver olhando.', arte: svg('<ellipse cx="32" cy="38" rx="24" ry="15" fill="#7d8894"/><ellipse cx="27" cy="33" rx="15" ry="7" fill="#a9b4bf"/>') },
};
const LUGAR = 12;
export function criaBolsa({ memoria, guarda, som, aoFechar }) {
  const $ = i => document.getElementById(i), painel = $('bolsa'), grade = $('grade'); let sel = 0;
  const lista = () => Object.entries(memoria().bolsa || {}).filter(([k, n]) => COISAS[k] && n > 0);
  const mostra = i => { const l = lista(); sel = i; [...grade.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const c = l[i] && COISAS[l[i][0]]; $('coisa').textContent = c ? c.nome : l.length ? 'Espaço vazio' : 'Bolsa vazia'; $('sobre').textContent = c ? c.texto(memoria()) : l.length ? '' : 'Mavelir ainda não guardou nada.'; $('retratinho').innerHTML = c ? c.arte : ''; };
  const desenha = () => { const l = lista(); grade.replaceChildren(...Array.from({ length: Math.max(LUGAR, l.length) }, (_, i) => { const b = document.createElement('button'); if (l[i]) { b.innerHTML = COISAS[l[i][0]].arte; b.setAttribute('aria-label', COISAS[l[i][0]].nome + (l[i][1] > 1 ? ', ' + l[i][1] : '')); if (l[i][1] > 1) { const s = document.createElement('span'); s.textContent = l[i][1]; b.append(s); } } else b.setAttribute('aria-label', 'Vazio'); b.onclick = () => mostra(i); b.onfocus = () => mostra(i); return b; })); mostra(Math.min(sel, grade.children.length - 1)); };
  const B = { get aberta() { return !painel.hidden; },
    abre() { sel = 0; painel.hidden = false; desenha(); grade.children[0].focus({ preventScroll: true }); som('folhas'); },
    fecha() { if (painel.hidden) return; painel.hidden = true; document.activeElement?.blur(); som('pisa'); aoFechar(); },
    poe(k, n = 1) { const m = memoria(); m.bolsa ||= {}; m.bolsa[k] = (m.bolsa[k] || 0) + n; guarda(); },
    tecla(e) { const p = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1, ArrowDown: 4, KeyS: 4, ArrowUp: -4, KeyW: -4 }[e.code], n = grade.children.length; if (p) { grade.children[(sel + p + n) % n].focus({ preventScroll: true }); e.preventDefault(); } } };
  $('fecha').onclick = () => B.fecha(); painel.addEventListener('pointerdown', e => { if (e.target === painel) B.fecha(); }); return B;
}
