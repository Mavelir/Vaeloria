// O chão da mata: onde há folha seca, musgo e terra; os desenhos desse chão; e as raízes que saem dos troncos.
import * as T from 'three';
import { LADO, LAGO, LUGARES, S, VALE, dado, ruido, altura, noCaminho, livre, LIMPAS, limpo } from './terreno.js';
import { nuvem } from './superficies.js';
import { atlas } from './arvores.js';
const LB = 32, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k, cor = new T.Color();

// ---------- quem nasce em cada bloco: sempre as mesmas árvores e arbustos, para o chão saber deles antes ----------
export const mataEm = (x, z) => S(.34, .6, ruido(x * .021 + 3, z * .021 + 8));
export function planta(i, j) {
  const r = dado(i * 7349 + j * 9151 + 77), x0 = i * LB, z0 = j * LB, ts = [r() * 3 | 0, r() * 3 | 0], la = [[], [], []], lb = [], solidos = [], troncos = [];
  for (let a = 0; a < 6; a++) for (let c = 0; c < 6; c++) { const x = x0 + (a + r()) * LB / 6, z = z0 + (c + r()) * LB / 6, d = Math.hypot(x, z), s = r(), mata = .1 + mataEm(x, z) * .62 + S(185, 200, d) * .3, y = altura(x, z), t = r(), e = .85 + r() * .8, gi = r() * 6.28; if (d > 236 || !livre(x, z) || noCaminho(x, z) < 2.9 || y < .1) continue;
    if (s < mata) { const tipo = ts[t > .7 ? 1 : 0], v = { x, y: y - .1, z, e, gi, tipo, cor: (t > .955 ? cor.set('#ffc25a') : cor.setHSL(.2 + r() * .07, .35, .74 + r() * .2)).clone() }; la[tipo].push(v); troncos.push(v); solidos.push({ x, z, r: PE[tipo][1] * 2.3 * e, rc: .42 * e, top: 99, base: -9 }); /* o pé do tronco é mais largo que o tronco; a câmera só respeita o tronco */ }
    else if (s < mata + .2) { const b = { x, y, z, e: .6 + r() * .6, gi, cor: cor.setHSL(.23 + r() * .08, .4, .72).clone() }; lb.push(b); solidos.push({ x, z, r: .52 * b.e, top: y + .8 * b.e, base: -9 }); } }
  if (LIMPAS.length) { const fica = a => !limpo(a.x, a.z, true); return { r, la: la.map(l => l.filter(fica)), lb: lb.filter(fica), solidos: solidos.filter(fica), troncos: troncos.filter(fica) }; }
  return { r, la, lb, solidos, troncos };
}
// troncos do mundo todo em gavetas de 8 m
let gavetas; const NG = Math.ceil(LADO / 8) + 2, gav = v => Math.floor(v / 8) + (NG >> 1);
const abre = () => { gavetas = Array.from({ length: NG * NG }, () => []); const n = Math.ceil(240 / LB); for (let i = -n; i < n; i++) for (let j = -n; j < n; j++) for (const t of planta(i, j).troncos) gavetas[gav(t.z) * NG + gav(t.x)]?.push(t); };

// árvores num raio de uns 12 m; as do vilarejo entram por fora (fincaArvore)
export const fincaArvore = t => { if (!gavetas) abre(); gavetas[gav(t.z) * NG + gav(t.x)].push(t); };
export function troncosPerto(x, z, sai = []) { if (!gavetas) abre(); sai.length = 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const l = gavetas[(gav(z) + j) * NG + gav(x) + i]; if (l) for (const t of l) if (Math.hypot(t.x - x, t.z - z) < 12.5) sai.push(t); } return sai; }
// folha seca (0 a 1), trilha de terra, musgo
export function pisoEm(x, z, sai = [0, 0, 0]) {
  if (!gavetas) abre(); const h = altura(x, z), d = Math.hypot(x, z), cam = noCaminho(x, z), tr = S(1.9, .7, cam), mt = mataEm(x, z); const tor = (ruido(x * .55 + 9, z * .55) - .5) * 2.4 + (ruido(x * 1.7, z * 1.7 + 5) - .5) * .9; let pe = 0, mu = 0, casa = S(30, 39, d) * S(.12, .6, h) * S(23, 31, Math.hypot(x - LAGO.x, z - LAGO.z)) * (1 - .75 * S(26, 12, Math.hypot(x - VALE.x, z - VALE.z)));
  for (let k = 1; k < LUGARES.length; k++) { const l = LUGARES[k]; casa *= .25 + .75 * S(l.limpo - 4, l.limpo + 3, Math.hypot(x - l.x, z - l.z)); }
  if (casa > 0) { const gx = gav(x), gz = gav(z), a = x / 8 - Math.floor(x / 8) < .5 ? -1 : 0, b = z / 8 - Math.floor(z / 8) < .5 ? -1 : 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) for (const t of gavetas[(gz + b + j) * NG + gx + a + i] || []) { if (t.vila) continue; const X = x - t.x, Z = z - t.z, q = Math.hypot(X, Z) / t.e; if (q > 4.4) continue; pe = Math.max(pe, S(3.7, .8, q + tor) * (.70 + .30 * mt)); mu = Math.max(mu, S(2.3, .9, q) * (.45 + .55 * S(-.6, .8, (-X * .5 - Z * .86) / (q * t.e + .01)))); } } // do lado da sombra o musgo sobe mais
  sai[0] = casa * Math.max(pe * .95, S(.30, .70, mt * .80 + (ruido(x * .13 + 60, z * .13) - .5) * .7)) * (1 - tr * .80); sai[1] = tr; sai[2] = casa * Math.max(mu * .8, S(.52, .74, ruido(x * .23 + 17, z * .23 + 31)) * (.25 + .75 * mt)) * (1 - tr); return sai;
}

// ---------- folhas secas: quatro formatos, com nervura, borda gasta e manchas ----------
// devolve, para um ponto da folha (t ao longo, s de lado, de -1 a 1): [dentro, luz, altura]
const FORMAS = [t => .30 * Math.sin(Math.PI * t ** .78) ** .85, t => (.27 * Math.sin(Math.PI * t ** 1.05) ** .7) * (.72 + .30 * Math.cos(t * 27)), t => .15 * Math.sin(Math.PI * t ** .85), t => .40 * Math.sin(Math.PI * t ** .62) ** .8, t => .022 + .012 * Math.sin(t * 19)];
function folha(forma, sem) {
  const R = dado(sem * 31 + 7), torto = (R() - .5) * .22, a1 = R() * 6, a2 = R() * 6, curva = .35 + R() * .65, w = FORMAS[forma], gasto = .02 + R() * .05, graveto = forma === 4;
  return (t, s, sai) => { s -= torto * Math.sin(Math.PI * t); const cabo = t < .10, larg = cabo ? .014 : w((t - .10) / .90) * (1 + gasto * Math.sin(t * 61 + a1 + (s > 0 ? 2 : 0))) , d = larg - Math.abs(s); sai[0] = t > 0 && t < 1 ? d : -1; const k = Math.min(1, Math.abs(s) / (larg + .001)), rib = Math.max(0, 1 - Math.abs(s) / .016) * (1 - t * .5), lado = Math.max(0, 1 - Math.abs(((t - Math.abs(s) * .85) * 9.5 + 40) % 1 - .5) * 7) * S(0, .1, k) * S(1, .8, k), man = Math.sin(t * 17 + a1) * Math.sin(s * 23 + a2) * Math.sin(t * 7 - s * 11 + a2);
    if (graveto) { sai[1] = .75 + .35 * Math.sin(t * 40 + s * 90) * .5 + (1 - k) * .3; sai[2] = .55 * Math.sqrt(1 - k * k) + .2; return sai; }
    sai[1] = (cabo ? .8 : 1) * (1 + rib * .38 + lado * .20 - S(.72, 1, k) * .26 + man * .20 - (s > 0 ? .13 : 0)); sai[2] = .18 + curva * (k * k * .42 + S(.55, 1, t) * .25) + rib * .07 - lado * .04; return sai; };
}
const TONS = [[.41, .295, .19], [.345, .245, .165], [.50, .375, .235], [.27, .185, .13], [.60, .49, .345], [.42, .265, .17], [.455, .385, .235], [.375, .285, .205]]; // cores de tela, já apagadas

// tapete de folhas: cada folha tem um número de chegada (alfa). Pouca folha no chão mostra só as primeiras, inteiras, por cima; muita mostra todas.
const N = 1024, M = N - 1, METROS = 2.4;
let piso; export function texPiso() {
  if (piso) return piso; const r = dado(4711), P = 72, sp = Array.from({ length: 20 }, (_, i) => { const f = folha(i % 5, i + 1), a = new Float32Array(P * P * 3), q = [0, 0, 0]; for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { f((y + .5) / P * 1.16 - .08, (x + .5) / P - .5, q); a.set(q, (y * P + x) * 3); } return a; });
  const A = new Uint8Array(N * N * 4), H = new Float32Array(N * N), B = new Uint8Array(N * N * 4); for (let i = 0; i < A.length; i += 4) { A[i] = 40; A[i + 1] = 30; A[i + 2] = 22; A[i + 3] = 255; }
  const Q = 5200; for (let k = 0; k < Q; k++) { const ordem = 1 - k / Q, gra = r() < .03, s = sp[(r() * 4 | 0) * 5 + (gra ? 4 : [0, 0, 1, 1, 2, 3][r() * 6 | 0])], L = gra ? 70 + r() * 90 : 34 + r() * 30, an = r() * TAU, cx = r() * N, cy = r() * N, c = Math.cos(an) / L, n = Math.sin(an) / L, t = gra ? TONS[3] : TONS[r() * 8 | 0], lum = (.72 + r() * .5) * mix(.62, 1.08, k / Q) * 255, id = Math.min(250, ordem * 250), h0 = k / Q * .5 + r() * .25, inc = (r() - .5) * .5, R = Math.ceil(gra ? L * .58 : L * .72);
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const v = x * c + y * n + .5, u = -x * n + y * c, pv = (v + .08) / 1.16 * P | 0, pu = (u + .5) * P | 0; if (pv < 0 || pv >= P || pu < 0 || pu >= P) continue; const m = (pv * P + pu) * 3, d = s[m]; if (d < -.05) continue; const o = ((cy + y & M) * N + (cx + x & M)), p = o * 4;
      if (d < 0) { const f = 1 + d * 0 - .34 * (1 + d / .05); A[p] *= f; A[p + 1] *= f; A[p + 2] *= f; continue; } // sombra da folha na de baixo
      const l = lum * s[m + 1], b = Math.min(1, d * L * .9 + .25); A[p] += (Math.min(255, t[0] * l) - A[p]) * b; A[p + 1] += (Math.min(255, t[1] * l) - A[p + 1]) * b; A[p + 2] += (Math.min(255, t[2] * l) - A[p + 2]) * b; A[p + 3] = id; H[o] = h0 + s[m + 2] + (v - .5) * inc; } }
  // terra: torrões, grão e pedrinhas (acima de .8); musgo: almofadinhas felpudas
  const g1 = nuvem(N, N, 9, 9, 211, 4), g2 = nuvem(N, N, 60, 60, 212, 3), m1 = nuvem(N, N, 26, 26, 213, 2), m2 = nuvem(N, N, 170, 170, 214, 2), terra = new Float32Array(N * N); for (let i = 0; i < terra.length; i++) terra[i] = Math.min(.74, Math.max(0, .37 + (g1[i] - .5) * .75 + (g2[i] - .5) * .75));
  for (let k = 0; k < 900; k++) { const R = 2 + r() ** 2.4 * 9, X = r() * N, Y = r() * N, a = r() * TAU, c = Math.cos(a), n = Math.sin(a), f = .6 + r() * .4, w = Math.ceil(R / f); for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) { const u = (x * c + y * n) / R * f, v = (-x * n + y * c) / R, d = u * u + v * v; if (d < 1) terra[(Y + y & M) * N + (X + x & M)] = .82 + .18 * Math.sqrt(1 - d); } }
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const gx = H[y * N + (x + M & M)] - H[y * N + (x + 1 & M)], gy = H[(y + M & M) * N + x] - H[(y + 1 & M) * N + x], p = i * 4, l = 2.6 / Math.sqrt(1 + (gx * gx + gy * gy) * 6.76), q = 1 - Math.abs(m1[i] * 2 - 1); B[p] = (gx * l * .5 + .5) * 255; B[p + 1] = (gy * l * .5 + .5) * 255; B[p + 2] = terra[i] * 255; B[p + 3] = Math.min(1, Math.max(0, q ** 1.4 * .85 + (m2[i] - .5) * .8 + .02)) * 255; }
  const tx = (d, srgb) => { const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; };
  piso = { cor: tx(A, 1), rel: tx(B) }; piso.rel.anisotropy = 2; return piso;
}
// quatro folhas soltas numa imagem só, com o fundo vazado
export function texFolhas() {
  const L = 512, K = 256, d = new Uint8Array(L * L * 4), q = [0, 0, 0]; for (let c = 0; c < 4; c++) { const f = folha(c, 50 + c * 3), t = TONS[[0, 5, 2, 1][c]], ox = c % 2 * K, oy = (c >> 1) * K; for (let y = 0; y < K; y++) for (let x = 0; x < K; x++) { f((y + .5) / K * 1.08 - .04, (x + .5) / K - .5, q); const p = ((oy + y) * L + ox + x) * 4, l = 1.18 * 255 * (q[0] > 0 ? q[1] : .85); for (let k = 0; k < 3; k++) d[p + k] = Math.min(255, t[k] * l); d[p + 3] = Math.min(1, Math.max(0, q[0] * K * .35 + .5)) * 255; } }
  const t = new T.DataTexture(d, L, L); t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t;
}
// folha solta: enrolada nas beiradas e na ponta
export function folhaSolta() {
  const g = new T.PlaneGeometry(.155, .155, 2, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / .155, y = p.getY(i) / .155 + .5; p.setXYZ(i, p.getX(i) * (1 - x * x * .5), x * x * .20 * (.5 + y) + (y - .35) ** 2 * .085 - .004, p.getY(i)); } g.setIndex([...g.index.array].reduce((l, v, i, a) => (i % 3 === 0 && l.push(v, a[i + 2], a[i + 1]), l), [])); g.computeVertexNormals(); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); return g;
}

// ---------- a parte do piso no desenho do chão ----------
// entra depois da grama pintada e antes da rocha; "a" é a mancha geral que o chão já calculou
export const GLSL_PISO = `
  vec2 pP=vW/${METROS.toFixed(2)},pX=dFdx(pP),pY=dFdy(pP); vec3 pisoI=vec3(0.); float pisoK=0.;
  vec4 nz=texture2D(uRocha,vW*.29+.4); float es=texture2D(uRocha,vW*.071).a;
  if(vM.x+vM.y+vM.z>.015){ float longe=distance(vP3,uOlho),n1=mix(.5,nz.a,.8),n2=clamp(nz.b*1.5-.25,0.,1.); mat2 G=es<.5?mat2(1.,0.,0.,1.):mat2(-.588,.809,-.809,-.588); vec2 q=G*pP+(es<.5?0.:.37); vec4 A=textureGrad(uFolhico,q,G*pX,G*pY),B=textureGrad(uPiso,q,G*pX,G*pY); float gt=.4,gm=.4; if(longe<12.){ vec2 f=textureGrad(uPiso,q.yx*4.7+.21,(G*pX).yx*4.7,(G*pY).yx*4.7).ba; float k=smoothstep(12.,7.,longe); gt=mix(.4,min(f.x,.78),k); gm=mix(.4,f.y,k); } /* de perto entra um grão mais fino */
    float ter=max(smoothstep(.28,.66,vM.y+(n1-.5)*.42+(n2-.5)*.30),smoothstep(.20,.58,vM.x+(n1-.5)*.46+(n2-.5)*.2)),umi=clamp(vM.x*1.3+(n1-.5)*.5,0.,1.),ped=smoothstep(.77,.84,B.b)*step(.40,n2+n1*.3),ht=clamp(min(B.b,.74)*.55+gt*.75-.10,0.,1.),hm=clamp(B.a*.95+gm*.42-.24,0.,1.);
    vec3 ct=mix(vec3(.060,.042,.028),vec3(.290,.214,.143),smoothstep(.12,.66,ht))*mix(vec3(1.),vec3(.44,.41,.40),umi)*(.78+.44*n1); ct=mix(ct,mix(vec3(.13,.108,.085),vec3(.255,.215,.165),fract(n2*7.))*(.40+.62*smoothstep(.8,1.,B.b))*(.72+.7*gt)*(1.-.45*umi),ped*smoothstep(26.,9.,longe)); diffuseColor.rgb=mix(diffuseColor.rgb,ct,ter);
    float mu=smoothstep(.36,.60,vM.z+(n1-.5)*.44+(n2-.5)*.22+(hm-.40)*.62-.05); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.016,.022,.007),mix(vec3(.135,.158,.040),vec3(.190,.182,.052),n1),smoothstep(.05,1.02,hm+(gm-.4)*.35))*(.62+.62*n2),mu*.96);
    float c=min(.96,vM.x*vM.x*.95+vM.x*.16+vM.y*vM.x*.3)*(.55+.9*n1)*(1.-.80*mu),w=.03+.5*clamp(length(pX)*${N}./9.-.12,0.,1.),fl=smoothstep(-w,w,c-A.a)*step(.004,c); diffuseColor.rgb=mix(diffuseColor.rgb,A.rgb*(.80+.36*n2)*mix(1.,.86,umi*n1),fl);
    pisoK=smoothstep(17.,7.,longe); if(pisoK>0.){ float hp=((min(B.b,.74)*.016+gt*.0075)*ter+ped*smoothstep(.8,1.,B.b)*.007)*(1.-mu)+(B.a*.030+gm*.008)*mu; vec3 N=normalize(vN3),sx=dFdx(vP3),sy=dFdy(vP3),r1=cross(sy,N),r2=cross(N,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dFdx(hp)*r1+dFdy(hp)*r2); pisoI=(normalize(abs(dt)*N-gr+N*1e-7)-N)*(1.-fl); vec2 g=(B.rg*2.-1.)*G; pisoI+=vec3(g.x,0.,g.y)*fl*.85; } }`;

// ---------- raízes ----------
// Cada tronco tem cinco saliências no pé (arvores.js); de cada uma sai uma raiz que segue o terreno, mergulha e volta.
const PE = [[3, .33], [8, .32], [14, .36]], uC = k => (528 + k * 480) / 1024;
export function raizesDe(troncos, chao) {
  const p = [], n = [], u = [], c = [], id = [], fios = [], LD = 6;
  for (const t of troncos) { const r = dado(Math.round(t.x * 97 + t.z * 1301) >>> 0), [sem, rt] = PE[t.tipo], e = t.e, segs = [];
    const puxa = (x, z, an, rad, comp, ini) => { const Q = ini ? 9 : 6, v0 = r(), pts = []; let mer = r() * 6, gira = (r() - .5) * .5; for (let i = 0; i <= Q; i++) { const s = i / Q, R = rad * ((1 - s) ** .75 + (ini ? .45 * S(.26, 0, s) : 0)) + .010, cx = Math.cos(an), cz = Math.sin(an), fora = ini ? S(.34, 0, s) : 0, some = S(.8, 1, s); pts.push([x, chao(x, z) + R * mix(.30 + .55 * Math.sin(mer + s * 7), .55, fora) - some * R * 1.6 + fora * .05 * e, z, R, cx, cz, s]); an += gira * .5 + (r() - .5) * .42; gira += (r() - .5) * .3; x += cx * comp / Q; z += cz * comp / Q; }
      const k0 = p.length / 3; pts.forEach(([x, y, z, R, cx, cz, s], i) => { const nx = cz, nz = -cx; for (let k = 0; k <= LD; k++) { const a = k / LD * TAU, co = Math.cos(a), se = Math.sin(a), g = R * (1 + .16 * Math.sin(a * 3 + i * 1.7 + v0 * 9)), m = S(.15, .75, se + (ruido(x * 2.3, z * 2.3 + 7) - .5) * 1.5) * S(.75, .3, s), l = .52 + .38 * S(-.5, .8, se); p.push(x + nx * co * g, y + se * g * .86, z + nz * co * g); n.push(nx * co, se, nz * co); u.push(uC(v0 % .5 + (1 - Math.abs(k / LD * 2 - 1)) * Math.min(.45, .1 + R * 1.5)), i / Q * comp / 2.2 + v0); c.push(l * mix(1, .74, m), l * mix(1, 1.06, m), l * mix(1, .60, m)); if (i < Q && k < LD) { const q = k0 + i * (LD + 1) + k; id.push(q, q + 1, q + LD + 1, q + 1, q + LD + 2, q + LD + 1); } } if (i) segs.push([pts[i - 1][0], pts[i - 1][2], x, z, pts[i - 1][1], y, pts[i - 1][3], R]); });
      return pts; };
    for (let k = 0; k < 5; k++) { const an = (TAU * k - sem - 1) / 5 - t.gi, d = rt * e * .40, pts = puxa(t.x + Math.cos(an) * d, t.z + Math.sin(an) * d, an, (.085 + r() * .045) * e, (1.55 + r() * 1.3) * e, true); if (r() < .6) { const q = pts[4]; puxa(q[0], q[2], Math.atan2(q[5], q[4]) + (r() < .5 ? -1 : 1) * (.5 + r() * .5), q[3] * .72, (.5 + r() * .7) * e, false); } }
    fios.push({ x: t.x, z: t.z, a: 3.6 * e, segs }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(id); return { g, fios };
}
// altura do alto da raiz embaixo do pé (ou -99): uma rampinha de cada lado, para ela pisar por cima sem tranco
export function pisaRaiz(fios, x, z) {
  let h = -99; for (const f of fios) { if (Math.abs(f.x - x) > f.a || Math.abs(f.z - z) > f.a) continue; for (const [a, b, c, d, y0, y1, r0, r1] of f.segs) { const u = c - a, v = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v))), q = Math.hypot(x - a - u * t, z - b - v * t), R = r0 + (r1 - r0) * t; if (q < R + .36) h = Math.max(h, y0 + (y1 - y0) * t + R * (.9 - 1.5 * S(R * .6, R + .36, q))); } } return h;
}
export function matRaiz(U) {
  const { map, normalMap } = atlas(), m = new T.MeshStandardMaterial({ map, normalMap, vertexColors: true, roughness: .95 }); m.customProgramCacheKey = () => 'raiz'; m.onBeforeCompile = s => { s.uniforms.uOlho = U.uOlho; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vR; uniform vec3 uOlho;').replace('#include <clipping_planes_fragment>', '{ if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<smoothstep(27.,35.,distance(vR,uOlho.xz))) discard; }'); }; return m;
}
