// A grama: fios finos em tufos, guardados em canteiros de 4 m. Só entra em cena o canteiro que a câmera enxerga,
// e quanto mais longe ele está, mais simples é o desenho. Onde a Mavelir passa, os fios deitam e voltam devagar.
import * as T from 'three';
import { LADO, S, dado, ruido, altura, noCaminho, ocupa } from './terreno.js';
import { beira, dentro, naEscada, noRiacho, PATAMARES } from './morro.js';
import { pisoEm } from './mata.js';
import { CAMADA, sssFolha } from '../efeitos.js';
const C = 3.9, ALCANCE = 30, RASTRO = 7, A = .15, B = .4, TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k; // A e B: a parte dos fios que chega ao longe e ao meio

// ---------- recorte: cada parte miúda do chão escolhe, a cada quadro, o que está à vista ----------
const fru = new T.Frustum(), mF = new T.Matrix4(), bola = new T.Sphere(), cortes = [];
export function recorta(cena, f) { cortes.push(f); cena.onBeforeRender = (r, c, cam) => { if (!cam.layers.isEnabled(CAMADA.miudos)) return; fru.setFromProjectionMatrix(mF.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const g of cortes) g(cam.position, fru); }; }
const alturas = new Map(), meio = (i, j, L) => { const k = i + ',' + j + ',' + L; let h = alturas.get(k); if (h === undefined) { if (alturas.size > 4000) alturas.clear(); const x = (i + .5) * L, z = (j + .5) * L, l = [altura(x, z), altura(x - L / 2, z - L / 2), altura(x + L / 2, z - L / 2), altura(x - L / 2, z + L / 2), altura(x + L / 2, z + L / 2)]; const a = Math.min(...l), b = Math.max(...l); alturas.set(k, h = [(a + b) / 2, (b - a) / 2]); } return h; };
const avista = (i, j, L, alto) => { const [y, m] = meio(i, j, L); bola.center.set((i + .5) * L, y + alto / 2, (j + .5) * L); bola.radius = Math.hypot(L * .71, m + alto / 2 + .3); return fru.intersectsSphere(bola); };
// folhas e gravetos: o desenho se repete a cada 46 m; só as partes à vista vão para a placa
export function soltasAVista(cena, malha, jog) {
  const K = 12, L = 46 / K, g = malha.geometry, a = g.attributes.aG.array, c = g.attributes.aC.array, n = a.length / 4, l = Array.from({ length: K * K }, () => []); for (let i = 0; i < n; i++) l[(a[i * 4] / L | 0) % K * K + (a[i * 4 + 1] / L | 0) % K].push(i);
  const G = l.map(q => Float32Array.from(q.flatMap(i => [...a.subarray(i * 4, i * 4 + 4)]))), H = l.map(q => Float32Array.from(q.flatMap(i => [...c.subarray(i * 3, i * 3 + 3)]))), aG = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage), aC = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage); g.setAttribute('aG', aG); g.setAttribute('aC', aC);
  recorta(cena, () => { const ci = Math.floor(jog.x / L), cj = Math.floor(jog.z / L), dentro = new Set(); for (let i = -K / 2; i <= K / 2; i++) for (let j = -K / 2; j <= K / 2; j++) if (Math.hypot(Math.max(0, Math.abs((ci + i + .5) * L - jog.x) - L / 2), Math.max(0, Math.abs((cj + j + .5) * L - jog.z) - L / 2)) < 20.5 && avista(ci + i, cj + j, L, .3)) dentro.add(((ci + i) % K + K) % K * K + ((cj + j) % K + K) % K); let q = 0; for (const k of dentro) { aG.array.set(G[k], q * 4); aC.array.set(H[k], q * 3); q += G[k].length / 4; } g.instanceCount = q; malha.visible = q > 0; for (const [t, m] of [[aG, 4], [aC, 3]]) { t.clearUpdateRanges(); t.addUpdateRange(0, q * m); t.needsUpdate = true; } });
}

// ---------- relva pintada no chão: folhinhas umas sobre as outras, vistas de cima; clareia e escurece a cor do terreno ----------
export function texRelva() {
  const N = 512, c = document.createElement('canvas'), x = c.getContext('2d'), r = dado(31); c.width = c.height = N; x.fillStyle = '#4c4c4c'; x.fillRect(0, 0, N, N);
  for (let i = 0; i < 3000; i++) { const k = i / 3000, a = r() * TAU, L = 26 + r() * 46, w = 2.4 + r() * 2.6, X = r() * N, Y = r() * N, v = 40 + k * 130 + (r() - .5) * 90 | 0, u = Math.cos(a), n = Math.sin(a), q = (r() - .5) * 14; for (const ox of X < 80 ? [0, N] : X > N - 80 ? [0, -N] : [0]) for (const oy of Y < 80 ? [0, N] : Y > N - 80 ? [0, -N] : [0]) { const p = X + ox, o = Y + oy, g = x.createLinearGradient(p, o, p + u * L, o + n * L); g.addColorStop(0, `rgb(${v * .3},${v * .3},${v * .3})`); g.addColorStop(1, `rgb(${v},${v},${v})`); x.fillStyle = g; x.beginPath(); x.moveTo(p - n * w, o + u * w); x.quadraticCurveTo(p + u * L * .5 - n * (w + q), o + n * L * .5 + u * (w + q), p + u * L, o + n * L); x.quadraticCurveTo(p + u * L * .5 + n * (w - q), o + n * L * .5 - u * (w - q), p + n * w, o - u * w); x.fill(); } }
  const d = x.getImageData(0, 0, N, N).data; let m = 0; for (let i = 0; i < d.length; i += 4) m += d[i]; const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.userData = { media: m / (N * N) / 255 }; return t; // a média serve para o chão não mudar de cor ao longe
}

// ---------- mapa do chão: altura, quanto de grama nasce, quanto de folha seca, manchas ----------
function mapaDoChao() {
  const N = 512, d = new Uint16Array(N * N * 4), hf = T.DataUtils.toHalfFloat, tem = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + .5) / N - .5) * LADO, z = ((j + .5) / N - .5) * LADO; const k0 = (j * N + i) * 4; d[k0 + 3] = hf(ruido(x * .33 + 4, z * .33 + 4)); if (Math.hypot(x, z) > 236) continue; const h = altura(x, z), k = (j * N + i) * 4, [fo] = pisoEm(x, z), ralo = 1 - .97 * S(.22, .50, fo + (ruido(x * .9 + 2, z * .9) - .5) * .45); d[k] = hf(h); /* onde a folha seca cobre, sobra só um tufo aqui e outro ali */ d[k + 1] = hf(tem[j * N + i] = S(.8, 2, noCaminho(x, z)) * S(-.05, .3, h) * (ocupa(x, z, 4.4) || beira(x, z) < 1.3 || Math.hypot(x + 4.4, z - 8.7) < 2.3 ? 0 : 1) * (.5 + ruido(x * .3, z * .3) * .8) * ralo); d[k + 2] = hf((ocupa(x, z, 4.2) || Math.hypot(x, z) < 5 || h < 0 ? 0 : 1) * (.07 + .93 * fo)); /* folhas secas: mais onde a mata fecha */ }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true;
  const nasce = (i, j) => { const q = v => Math.min(N - 1, Math.max(0, v / LADO * N + N / 2 | 0)); for (let z = q(j * C) - 1; z <= q((j + 1) * C) + 1; z++) for (let x = q(i * C) - 1; x <= q((i + 1) * C) + 1; x++) if (tem[Math.min(N - 1, Math.max(0, z)) * N + Math.min(N - 1, Math.max(0, x))] > .04) return true; return false; };
  return { t, nasce };
}

// ---------- os fios ----------
// cada fio: raiz, inclinação, curva, largura e cores; a ordem "u" diz quem some primeiro com a distância
function sorteiaFios() {
  const r = dado(91), e = (a, b) => a + r() * (b - a), l = [], VERDES = [[[.055, .095, .025], [.21, .31, .075]], [[.06, .10, .035], [.17, .28, .085]], [[.07, .10, .025], [.27, .34, .085]], [[.06, .085, .03], [.15, .24, .07]]], PALHA = [[.10, .10, .04], [.42, .35, .17]];
  const tufos = Math.round(C * C * 10.5);
  for (let t = 0; t < tufos; t++) { const x = r() * C, z = r() * C, q = r(), tipo = q < .58 ? 'fina' : q < .8 ? 'alta' : q < .94 ? 'baixa' : 'espiga', g0 = r() * TAU, [n, h, w, abre, cur, raio] = { fina: [12, .38, .008, .32, .8, .17], alta: [9, .54, .0095, .24, 1.35, .13], baixa: [13, .24, .0105, .7, .8, .19], espiga: [7, .46, .0075, .28, .7, .12] }[tipo], vd = VERDES[r() * 4 | 0], br = e(.82, 1.2), seco = r() < .12;
    for (let i = 0; i < n; i++) { const a = g0 + i * 2.39996 + e(-.4, .4), d = Math.sqrt((i + .5) / n) * raio * e(.7, 1.3), palha = seco ? r() < .6 : r() < .07, [c0, c1] = palha ? PALHA : vd, k = br * e(.88, 1.12), talo = tipo === 'espiga' && i < 2; l.push({ x: x + Math.cos(a) * d, z: z + Math.sin(a) * d, a: a + e(-.5, .5), h: h * (talo ? 1.5 : e(.6, 1.12)), w: w * (talo ? .6 : e(.8, 1.25)), inc: talo ? .06 : abre * e(.3, 1.2), cur: talo ? .25 : cur * e(.5, 1.4), c0: c0.map(v => v * k), c1: (talo ? PALHA[1] : c1).map(v => v * k), talo, f: r(), o: r() }); } }
  l.sort((a, b) => a.o - b.o).forEach((f, i) => { f.u = (i + .5) / l.length; });
  for (let i = 0; i < C * C * 48; i++) { const vd = VERDES[r() * 4 | 0], k = e(.75, 1.1); l.push({ x: r() * C, z: r() * C, a: r() * TAU, h: e(.13, .27), w: e(.007, .012), inc: e(.1, .75), cur: e(.2, 1), c0: vd[0].map((v, j) => mix(v, vd[1][j], .35) * k), c1: vd[1].map(v => v * k), f: r(), u: e(B + .05, 1), relva: 1 }); } // relva baixinha, cobre o chão entre os tufos
  return l;
}
function canteiro(fios, seg, larg = 1) {
  const p = [], n = [], c = [], R = [], L = [], id = [], D = [];
  const tira = (f, seg, w, de, ate, bojo) => { const v0 = p.length / 3, sx = -Math.sin(f.a), sz = Math.cos(f.a), ux = Math.cos(f.a), uz = Math.sin(f.a), N = 24; let y = 0, o = 0; const eixo = [[0, 0, f.inc]]; for (let i = 1; i <= N; i++) { const g = f.inc + f.cur * (i / N) ** 1.6; y += Math.cos(g) * f.h / N; o += Math.sin(g) * f.h / N; eixo.push([y, o, g]); }
    for (let i = 0; i <= seg; i++) { const t = i / seg, s = mix(de, ate, t), [Y, O, g] = eixo[Math.min(N, Math.round(s * N))], k = bojo ? Math.sin(Math.min(1, t * 1.25 + .15) * Math.PI) * .9 + .1 : (1 - t ** 2.2) * (t ? 1 : .75), m = bojo ? 1 : t; for (const b of i === seg ? [0] : [-1, 1]) { p.push(ux * O, Y, uz * O); const nx = -ux * Math.sin(g) * .55 + sx * b * .3, nz = -uz * Math.sin(g) * .55 + sz * b * .3, ny = 1, q = Math.hypot(nx, ny, nz); n.push(nx / q, ny / q, nz / q); R.push(f.x, f.z, f.f, f.u); L.push(sx * b, sz * b, w * k * larg, s); D.push(b); for (let j = 0; j < 3; j++) c.push(bojo ? [.40, .31, .15][j] * (.8 + t * .4) : mix(f.c0[j], f.c1[j], m ** .8)); } if (i && i < seg) { const q = v0 + i * 2; id.push(q - 2, q - 1, q, q - 1, q + 1, q); } else if (i) id.push(v0 + seg * 2 - 2, v0 + seg * 2 - 1, v0 + seg * 2); } };
  for (const f of fios) { tira(f, f.relva ? 1 : f.talo ? Math.min(2, seg) : seg, f.w, 0, 1); if (f.talo && seg > 1) tira(f, seg, .011, .78, 1, true); }
  const g = new T.InstancedBufferGeometry(); for (const [k, a, q] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['aR', R, 4], ['aL', L, 4], ['aLado', D, 1]]) g.setAttribute(k, new T.Float32BufferAttribute(a, q)); g.setIndex(id); g.setAttribute('iC', new T.InstancedBufferAttribute(new Float32Array(360 * 3), 3).setUsage(T.DynamicDrawUsage)); g.instanceCount = 0; return g;
}

// ---------- barrancos e ladeiras ----------
// O mapa do chão é grosso demais para a beirada de um barranco, então ali cada tufo sabe a própria altura e a própria inclinação.
function tufosDaBeira() {
  const r = dado(577), P = .56, celas = new Map(), M = 32 / 56, cantos = new Map(), canto = (i, j) => { const k = i * 9999 + j; let h = cantos.get(k); if (h === undefined) cantos.set(k, h = altura(i * M, j * M)); return h; };
  const malha = (x, z) => { const i = Math.floor(x / M), j = Math.floor(z / M), u = x / M - i, v = z / M - j, a = canto(i, j), b = canto(i + 1, j), c = canto(i, j + 1), d = canto(i + 1, j + 1); return [(a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v, ((b - a) * (1 - v) + (d - c) * v) / M, ((c - a) * (1 - u) + (d - b) * u) / M]; }; // o chão como ele é desenhado
  for (let gx = -36; gx < 38; gx += P) for (let gz = -44; gz < 49; gz += P) { let x = gx + (r() - .5) * .4, z = gz + (r() - .5) * .4; const giro = r() * TAU, sorte = r(), R = Math.hypot(x, z); if (R > 48) continue;
    let d = 9, q = null; for (const p of PATAMARES) { const k = dentro(p, x, z); if (Math.abs(k) < Math.abs(d)) { d = k; q = p; } } const e = naEscada(x, z, 2.7), lado = e && e[0] < 2.3; if (Math.abs(d) > 2.1 && !e || e && e[0] < 1.4 || !lado && d < -.42 && d > -1 || noRiacho(x, z) < .3) continue;
    const nasce = (lado ? S(1.3, 1.6, e[0]) : S(.7, 1.6, noCaminho(x, z))) * (1 - S(1.5, 2.1, lado ? 0 : Math.abs(d))) * (.7 + sorte * .45); if (nasce < .12 || ocupa(x, z, 4.4)) continue;
    let X = x, Z = z; if (!lado && d > -.5 && d < .5) { const gx = dentro(q, x + .1, z) - dentro(q, x - .1, z), gz = dentro(q, x, z + .1) - dentro(q, x, z - .1), n = Math.hypot(gx, gz) || 1; X += gx / n * (.5 - d); Z += gz / n * (.5 - d); }
    const naLaje = !lado && d > -.5 && d < .9, [y, sx, sz] = naLaje ? [altura(X, Z), 0, 0] : malha(x, z), n = Math.hypot(sx, sz); const k = Math.floor(x / 4) + ',' + Math.floor(z / 4); let c = celas.get(k); if (!c) celas.set(k, c = { l: [], x: Math.floor(x / 4) * 4 + 2, z: Math.floor(z / 4) * 4 + 2, a: 99, b: -99 }); c.l.push([x, z, giro, nasce, y + (naLaje ? .09 : .03), sx, sz]); for (let v = 1; v < Math.min(5, n * 1.3); v++) { const ax = x + (r() - .5) * P, az = z + (r() - .5) * P, w = naEscada(ax, az, 2.7); if (w && w[0] < 1.4) continue; const [h, p, q] = malha(ax, az); c.l.push([ax, az, r() * TAU, nasce, h + .03, p, q]); } /* ladeira tem mais chão para cobrir */ c.a = Math.min(c.a, y); c.b = Math.max(c.b, y); }
  return [...celas.values()].map(c => ({ x: c.x, y: (c.a + c.b) / 2 + .3, z: c.z, r: Math.hypot(2.9, (c.b - c.a) / 2 + .5), n: c.l.length, a: Float32Array.from(c.l.flatMap(t => t.slice(0, 4))), b: Float32Array.from(c.l.flatMap(t => t.slice(4))) }));
}

export function criaGrama(cena, U) {
  const { t, nasce } = mapaDoChao(); U.uAlt.value = t;
  const rastro = Array.from({ length: RASTRO }, () => new T.Vector4(0, 0, 0, -99)), Q = { uRaio: { value: new T.Vector2(8.5, 17) }, uRastro: { value: rastro } };
  const mat = (pisa, solto) => { const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); m.customProgramCacheKey = () => 'grama' + pisa + !!solto; m.onBeforeCompile = s => { Object.assign(s.uniforms, U, Q);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      uniform float uT; uniform sampler2D uAlt; uniform vec2 uRaio; uniform vec4 uRastro[${RASTRO}]; attribute vec4 aR,aL; attribute ${solto ? 'vec4 iC; attribute vec3 iY' : 'vec3 iC'}; attribute float aLado; varying vec2 vF;
      float hG(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float rG(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hG(i),hG(i+vec2(1,0)),f.x),mix(hG(i+vec2(0,1)),hG(i+1.),f.x),f.y); }`)
      .replace('#include <begin_vertex>', `vec3 transformed;
      { float qa=iC.z*${solto ? '1.' : '1.5707963'},c=cos(qa),n=sin(qa); mat2 G=mat2(c,n,-n,c); vec2 w=iC.xy+G*(aR.xy-${(C / 2).toFixed(2)})${solto ? '/(1.+.6*length(iY.yz))' : '+' + (C / 2).toFixed(2)}; vec4 t=texture2D(uAlt,w/${LADO.toFixed(1)}+.5); ${solto ? 't.r=iY.x+dot(iY.yz,w-iC.xy); t.g=iC.w;' : ''}
        float d=distance(w,cameraPosition.xz),lim=aR.w<${A.toFixed(3)}?${ALCANCE.toFixed(1)}:aR.w<${B.toFixed(3)}?uRaio.y:uRaio.x;
        float mancha=t.a,e=smoothstep(.04,.3,t.g)*(.5+t.g*.55)*(.74+.52*mancha)*(1.-smoothstep(lim*.72,lim,d)),s=aL.w;
        vec3 p=position; p.xz=G*p.xz; vec2 lado=G*aL.xy; p*=e;
        vec2 dir=vec2(.83,.558); float raj=.5+.5*sin(dot(w,dir)*.085-uT*.62+sin(dot(w,vec2(-.558,.83))*.06+uT*.11)*1.4)*.9; /* a mesma rajada das árvores */ raj=raj*.75+.25*sin(dot(w,dir)*.55-uT*2.1+mancha*3.)*raj+.1;
        p.xz+=dir*s*s*e*(.05+.17*raj*raj)+vec2(sin(uT*2.6+aR.z*6.28+w.x*.7),cos(uT*2.1+aR.z*9.4+w.y*.6))*s*s*e*(.018+.035*raj); p.y-=s*s*e*.05*raj*raj;
        ${pisa ? `if(distance(w,uRastro[0].xy)<4.) for(int i=0;i<${RASTRO};i++){ vec4 q=uRastro[i]; if(q.z<.01||abs(q.w-t.r)>.55) continue; vec2 f=w-q.xy; float z=length(f)+.001,k=q.z*(1.-smoothstep(.14,.62,z)); p.xz+=f/z*s*k*e*.34; p.y*=1.-.72*k; }` : ''}
        ${solto ? 'p.xz-=iY.yz/(length(iY.yz)+.6)*s*e*.16;' : ''} /* na ladeira o fio pende para baixo */
        p.xz+=lado*max(aL.z*(.75+.35*e),aL.z/.0075*d*.00062)*step(.02,e);
        transformed=vec3(w.x,t.r-.05,w.y)+p; vF=vec2(aLado,s);
        float seca=smoothstep(.52,.8,.5+.5*sin(w.x*.13+sin(w.y*.19+1.)*2.)*sin(w.y*.11+4.)); vColor=mix(vColor,vColor*vec3(1.32,1.06,.8),seca*.8); vColor*=mix(1.12,.82,smoothstep(.5,1.,t.b))*(.85+.3*mancha);
        float nu=rG(w*.028+uT*vec2(.022,.013))*.65+rG(w*.07+uT*.03)*.35; vColor*=1.-.24*smoothstep(.52,.68,nu); /* a mesma sombra de nuvem do chão */ }`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vF;').replace('#include <color_fragment>', '#include <color_fragment>\n{ float n=abs(vF.x); diffuseColor.rgb*=(1.+.20*smoothstep(.12,.0,n)-.16*smoothstep(.1,.3,n)+.16*smoothstep(.3,1.,n))*mix(.66,1.06,smoothstep(0.,.5,vF.y)); } /* nervura clara, sulco ao lado, borda acesa e pé na sombra */'); sssFolha(s); }; return m; };
  const fios = sorteiaFios(), grupo = new T.Group(), niveis = [canteiro(fios, 3), canteiro(fios.filter(f => f.u < B), 2, 1.35), canteiro(fios.filter(f => f.u < A), 1, 2.1)].map((g, i) => { const m = new T.Mesh(g, mat(!i)); m.frustumCulled = false; m.receiveShadow = true; m.layers.set(CAMADA.miudos); grupo.add(m); return m; }); cena.add(grupo);
  const vivos = new Map(), tem = (i, j) => { const k = i * 4096 + j; let v = vivos.get(k); if (v === undefined) vivos.set(k, v = nasce(i, j)); return v; }, R = Math.ceil(ALCANCE / C); let k = 1;
  recorta(cena, olho => { const ci = Math.floor(olho.x / C), cj = Math.floor(olho.z / C), q = [0, 0, 0]; for (let i = ci - R; i <= ci + R; i++) for (let j = cj - R; j <= cj + R; j++) { const dx = Math.max(0, Math.abs((i + .5) * C - olho.x) - C / 2), dz = Math.max(0, Math.abs((j + .5) * C - olho.z) - C / 2), d = Math.hypot(dx, dz); if (d > ALCANCE || !tem(i, j) || !avista(i, j, C, .8)) continue; const n = d < Q.uRaio.value.x * .94 ? 0 : d < Q.uRaio.value.y * .95 ? 1 : 2; niveis[n].geometry.attributes.iC.array.set([i * C, j * C, (i * 7 + j * 13 & 3)], q[n]++ * 3); } niveis.forEach((m, n) => { const a = m.geometry.attributes.iC; m.geometry.instanceCount = q[n]; m.visible = q[n] > 0; a.clearUpdateRanges(); a.addUpdateRange(0, q[n] * 3); a.needsUpdate = true; }); });
  { let cx = 2, cz = 2, bom = 0; for (let x = .5; x < C - .5; x += .12) for (let z = .5; z < C - .5; z += .12) { let s = 0; for (const f of fios) if (!f.relva && Math.hypot(f.x - x, f.z - z) < .36) s += f.h * (f.u < B ? 1.6 : 1); if (s > bom) { bom = s; cx = x; cz = z; } } // o pedacinho mais cheio do canteiro
    const perto = fios.filter(f => Math.hypot(f.x - cx, f.z - cz) < .36).map(f => ({ ...f, x: f.x - cx + C / 2, z: f.z - cz + C / 2 })), celas = tufosDaBeira(), total = celas.reduce((s, c) => s + c.n, 0), nv = [canteiro(perto, 3), canteiro(perto.filter(f => f.u < B), 2, 1.35), canteiro(perto.filter(f => f.u < A), 1, 2.1)].map((g, i) => { g.setAttribute('iC', new T.InstancedBufferAttribute(new Float32Array(total * 4), 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('iY', new T.InstancedBufferAttribute(new Float32Array(total * 3), 3).setUsage(T.DynamicDrawUsage)); const m = new T.Mesh(g, mat(!i, true)); m.frustumCulled = false; m.receiveShadow = true; m.layers.set(CAMADA.miudos); grupo.add(m); return m; });
    recorta(cena, olho => { const q = [0, 0, 0]; for (const c of celas) { const d = Math.hypot(Math.max(0, Math.abs(c.x - olho.x) - 2), Math.max(0, Math.abs(c.z - olho.z) - 2)); if (d > ALCANCE) continue; bola.center.set(c.x, c.y, c.z); bola.radius = c.r; if (!fru.intersectsSphere(bola)) continue; const n = d < Q.uRaio.value.x * .94 ? 0 : d < Q.uRaio.value.y * .95 ? 1 : 2, g = nv[n].geometry.attributes; g.iC.array.set(c.a, q[n] * 4); g.iY.array.set(c.b, q[n] * 3); q[n] += c.n; } nv.forEach((m, n) => { m.geometry.instanceCount = q[n]; m.visible = q[n] > 0; for (const [k, t] of [['iC', 4], ['iY', 3]]) { const a = m.geometry.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, q[n] * t); a.needsUpdate = true; } }); }); niveis.push(...nv); }
  const ult = new T.Vector3(1e6, 0, 0);
  return { grupo, niveis, rastro,
    anima(dt, p) { rastro[0].set(p.x, p.z, 1, p.y); for (let i = 1; i < RASTRO; i++) rastro[i].z *= Math.exp(-dt * 1.15); if (ult.distanceTo(p) > .42) { rastro.splice(1, 0, rastro.pop()); rastro[1].set(ult.x > 1e5 ? p.x : ult.x, ult.x > 1e5 ? p.z : ult.z, .95, ult.x > 1e5 ? p.y : ult.y); ult.copy(p); } },
    alivia() { k = Math.max(.5, k - .12); Q.uRaio.value.set(8.5 * k, 17 * k); }, // computador apertado: a grama detalhada fica só bem perto
    conta: () => niveis.map(m => m.geometry.index.count / 3 * m.geometry.instanceCount) };
}
