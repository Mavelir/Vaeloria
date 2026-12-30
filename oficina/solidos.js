// Refaz o bloqueio dos objetos (jogo/arte/solidos.bin). Cole no console do jogo com o vilarejo aberto, ou rode pela oficina:
// passa cada peça fixa do mundo para a malha de quadradinhos. Refazer sempre que algo fixo mudar de lugar ou de forma.
(async () => {
  const v = window.vaeloria, m = v.mundo, B = await import(new URL('mundo/bloqueio.js', location.href).href), V = await import(new URL('mundo/morro.js', location.href).href), t0 = performance.now(); v.auto = false;
  const lista = []; for (const p of m.partes) { if (p.n) { for (const o of p.g.children) if (o !== p.n[1]) lista.push(o); } else lista.push(p.g); }
  const s = B.gera(m.cena, { lista }), u = await B.empacota(s.Q); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); window.solidos = btoa(t);
  return `${s.Q.size} quadras, ${u.length / 1024 | 0} KB, degraus limpos ${s.limpo}, miolos fechados ${s.fechou}, ${(performance.now() - t0) / 1000 | 0} s`;
})()
