// Superfícies das lojas da fonte: telha de barro, ardósia, sapé, tijolo e reboco gasto.
// Alfa acima de .5 recebe a cor da casa; abaixo é musgo, que fica verde em qualquer telhado.
import { dado, S } from './terreno.js';
export function coberturas({ N, superficie, em, veio, manchas, grao, largas, banco, nuvem, mix }) {
  const M = N - 1, musgo = (k, m, f) => { k[0] = .27 + f * .20 + m * .04; k[1] = .285 + f * .21 + m * .04; k[2] = .14 + f * .11; k[3] = .47; };
  return {
    // meia-cana de barro: a forma redonda vem da peça; aqui ficam as emendas, o tom de cada telha e o limo
    canal() {
      const R = dado(141), nc = 8, nl = 5, cw = N / nc, lh = N / nl, P = Array.from({ length: nc * nl }, () => ({ t: R(), v: R(), e: (R() - .5) * 9, h: R() })), G = manchas(), F = grao(), A = largas(), r = [0, 0, 0];
      const acha = (x, y) => { const c = x / cw | 0, u = x / cw - c; let j = y / lh | 0, q = P[j * nc + c], d = y - j * lh - q.e - Math.sin(u * 3.14) * 7 + 3; if (d < 0) { j = (j + nl - 1) % nl; q = P[j * nc + c]; d += lh + 4; } r[0] = j * nc + c; r[1] = d; r[2] = Math.min(u, 1 - u) * cw; };
      return superficie(N, N, (x, y, i) => { acha(x, y); const p = P[r[0]]; return .30 + S(lh * 1.1, 0, r[1]) * .34 + p.h * .06 + (G[i] - .5) * .22 + (F[i] - .5) * .16 + S(0, 11, r[2]) * .30 - S(2.5, 0, r[1]) * .14; },
        (k, x, y, i, h) => { acha(x, y); const p = P[r[0]], f = F[i], so = S(lh * 1.06, lh * .72, r[1]), s = (.66 + p.t * .34) * (.78 + (G[i] - .5) * .7 + f * .18) * mix(.42, 1, so) * (.55 + S(0, 10, r[2]) * .45) * (1 + S(8, 1, r[1]) * .14), q = S(.62, .95, p.v), z = S(.0, .2, .2 - p.v) * .5; if (A[i] * .62 + (f - .5) * .34 + S(12, 0, r[2]) * .16 + S(16, 0, r[1]) * .06 > .545) return musgo(k, h, f * so); k[0] = s * mix(1.03, .80, z); k[1] = s * mix(mix(.98, 1.18, q), .84, z); k[2] = s * mix(mix(.95, 1.34, q), .92, z); k[3] = .97; }, 5, { modo: 'mantem', telha: 1 });
    },
    // placas retas, uma por cima da outra, de larguras diferentes e com a ponta lascada
    ardosia() {
      const R = dado(163), nl = 8, lh = N / nl, L = Array.from({ length: nl }, () => { const c = [0], o = R() * N | 0; while (c.at(-1) < N - 82) c.push(c.at(-1) + 48 + R() * 34 | 0); c[c.length - 1] = N; return { o, P: c.slice(1).map((b, i) => ({ a: c[i], b, t: R(), v: R(), h: R(), e: (R() - .5) * 11, g: (R() - .5) * .22, l: R() > .8 ? 7 + R() * 9 : 0, s: R() > .5 })) }; }), G = manchas(), F = grao(), V = veio(), A = largas(), r = [null, 0, 0];
      const de = (j, x) => { const l = L[(j + nl) % nl], X = (x + l.o) & M; for (const p of l.P) if (X < p.b) { r[2] = Math.min(X - p.a, p.b - X); r[3] = X; return p; } };
      const acha = (x, y) => { let j = y / lh | 0, p = de(j, x), u = (r[3] - p.a) / (p.b - p.a), d = y - j * lh - 5 - p.e * .5 - (u - .5) * p.g * 40 - p.l * S(.35, 0, p.s ? u : 1 - u) - (em(G, x * 3, j * 91) - .5) * 9; if (d < 0) { p = de(j - 1, x); d = y - (j - 1) * lh - 5 - p.e * .5; } r[0] = p; r[1] = d; };
      return superficie(N, N, (x, y, i) => { acha(x, y); const p = r[0]; return .24 + S(lh * 1.15, 0, r[1]) * .40 + p.h * .14 + (em(V, y + p.t * 400, x * .4) - .5) * .20 + (G[i] - .5) * .16 + (F[i] - .5) * .08 - S(3, 0, r[2]) * .34 - S(3, 0, r[1]) * .08; },
        (k, x, y, i, h) => { acha(x, y); const p = r[0], f = F[i], v = em(V, y + p.t * 400, x * .4), so = S(lh * 1.08, lh * .66, r[1]), s = (.56 + p.t * .46) * (.80 + v * .34) * mix(.36, 1, so) * (.50 + S(0, 4, r[2]) * .50) * (1 + S(7, 1, r[1]) * .22), q = S(.55, 1, p.v), z = S(.42, 0, p.v) * .55; if (A[i] * .66 + (f - .5) * .36 + S(9, 0, r[1]) * .10 + S(5, 0, r[2]) * .06 > .555) return musgo(k, h, f * so); k[0] = s * (1 + q * .16 - z * .10); k[1] = s * (1 - q * .02 - z * .02); k[2] = s * (1 - q * .14 + z * .08); k[3] = .5 + .5 * (.90 - S(.5, .8, h) * .2); }, 6.5, { modo: 'mantem', telha: 1 });
    },
    // sapé: feixes de palha descendo, em camadas, com palha velha acinzentada e limo
    palha() {
      const R = dado(181), G = manchas(), F = grao(), A = largas(), H = new Float32Array(N * N), K = new Float32Array(N * N); for (let i = 0; i < 11000; i++) { const x0 = R() * N, y0 = R() * N, L = 34 + R() * 70, d = (R() - .5) * 13, z = .15 + i / 11000 * .6 + R() * .2, t = R(), g = R() > .75 ? 3 : 2; for (let s = 0; s < L; s++) { const f = s / L, x = x0 + d * f * f, y = y0 - s; for (let w = 0; w < g; w++) { const q = ((y | 0) & M) * N + ((x + w | 0) & M); H[q] = z * (.72 + f * .28) - w * .04; K[q] = t; } } }
      return superficie(N, N, (x, y, i) => H[i] + (F[i] - .5) * .1, (k, x, y, i, h) => { const s = .22 + h * .74, a = S(.55, .95, K[i]), v = S(.22, 0, K[i]), g = S(.60, .72, A[i] + (F[i] - .5) * .2) * .75; k[0] = mix(s * mix(1.0, 1.12, a), s * .72, v); k[1] = mix(s * mix(.80, .92, a), s * .66, v); k[2] = mix(s * mix(.50, .58, a), s * .56, v); k[0] = mix(k[0], s * .52, g); k[1] = mix(k[1], s * .60, g); k[2] = mix(k[2], s * .24, g); k[3] = 1; }, 3.6, { modo: 'mantem' });
    },
    // tijolo de forno antigo, com massa clara e cantos comidos
    tijolo() {
      const R = dado(199), nc = 7, nl = 20, cw = N / nc, lh = N / nl, P = Array.from({ length: nc * nl }, () => ({ t: R(), v: R(), h: R(), a: R() - .5 })), G = manchas(), F = grao(), A = largas(), r = [0, 0, 0];
      const acha = (x, y, i) => { const Y = y + (G[i] - .5) * 5, j = ((Y / lh | 0) + nl) % nl, X = (x + (j % 2) * cw / 2 + (A[i] - .5) * 8 + N) % N, c = Math.min(nc - 1, X / cw | 0), dx = Math.min(X - c * cw, (c + 1) * cw - X), dy = Math.min(Y - Math.floor(Y / lh) * lh, Math.ceil(Y / lh) * lh - Y); r[0] = j * nc + c; r[1] = Math.min(dx, dy) - (F[i] - .5) * 3 - S(10, 0, dx + dy) * 3; };
      return superficie(N, N, (x, y, i) => { acha(x, y, i); const p = P[r[0]], e = S(1.6, 5, r[1]); return mix(.22 + F[i] * .16, .5 + p.h * .16 + (G[i] - .5) * .24 + (F[i] - .5) * .24, e); },
        (k, x, y, i, h) => { acha(x, y, i); const p = P[r[0]], e = S(1.4, 3.6, r[1]), s = (.40 + p.t * .24) * (.70 + h * .56), q = S(.75, 1, p.v), j = .46 + F[i] * .20; k[0] = mix(j * 1.02, s * mix(1.16, .92, q), e); k[1] = mix(j * .95, s * mix(.74, .72, q), e); k[2] = mix(j * .84, s * mix(.58, .66, q), e); k[3] = .96; }, 6, { modo: 'caixa', passo: 1.55 });
    },
    // reboco velho: a camada de cima lascou em alguns lugares, com trincas e manchas de chuva
    gasto() {
      const G = manchas(), F = grao(), A = largas(), col = banco('colher', () => nuvem(N, N, 7, 11, 12, 3)), t = banco('racha2', () => nuvem(N, N, 5, 5, 214, 4)), u = banco('lasca', () => nuvem(N, N, 5, 4, 217, 5)), esc = banco('escorre', () => nuvem(N, N, 26, 2, 15, 3)), tr = i => S(.020, 0, Math.abs(t[i] * 2 - 1)) * S(.47, .56, G[i]), l = i => S(.605, .618, u[i]), borda = i => S(.034, 0, Math.abs(u[i] - .612));
      return superficie(N, N, (x, y, i) => .56 + (Math.abs(col[i] * 2 - 1) - .25) * .34 + (G[i] - .5) * .38 + (F[i] - .5) * .24 - tr(i) * .34 - l(i) * .26,
        (k, x, y, i, h) => { const L = l(i), s = mix(.88 + (h - .5) * .30, .66 + F[i] * .12, L) - tr(i) * .34 - borda(i) * .10, m = S(.50, .72, G[i]), e = S(.52, .70, esc[i]) * S(.42, .6, A[i]); k[0] = s * (1.05 - m * .07 - e * .15); k[1] = s * (1.0 - m * .10 - e * .17 - L * .04); k[2] = s * (.93 - m * .16 - e * .22 - L * .10); k[3] = .97; }, 4, { modo: 'caixa', passo: 2.3 });
    },
  };
}
