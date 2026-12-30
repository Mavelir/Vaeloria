// Rosto da Mavelir: pisca, olha, mexe as sobrancelhas e fala. O modelo veio com o rosto fechado e pintado;
// aqui a pintura é fotografada de frente uma vez e deformada na placa de vídeo, com o queixo descendo de verdade.
import * as T from 'three';
const X0 = -.13, X1 = .13, Y0 = .55, Y1 = .81, TAM = 1024, mix = (a, b, t) => a + (b - a) * t, trava = (v, a, b) => Math.min(b, Math.max(a, v));
const CARAS = { // sorriso de cada lado, sobrancelhas (esquerda, direita), cenho, pálpebra, largura da boca
  calma: {}, medo: { b: [1, .85], c: .9, a: .26, p: -.1, l: -.12, s: [-.35, -.3] }, pensa: { b: [.35, .1], c: .5, s: [-.25, -.2], p: .12 }, sorri: { s: [1, 1], b: [.35, .35], p: .06, l: .35, k: .75, i: .05 }, ri: { s: [1, 1], b: [.6, .6], p: .16, l: .5, k: 1, a: .42, i: -.06 }, ironia: { s: [.05, 1.1], b: [-.45, 1], p: .2, k: .35, i: .09 }, duvida: { b: [-.1, 1], c: .25, s: [-.2, .05], l: -.15, i: .1 }, espanto: { b: [1.1, 1.1], p: -.1, l: -.45, a: .2, i: -.04 }, seria: { b: [-.45, -.45], c: 1, s: [-.4, -.4], p: .12, k: .25, l: -.1, i: .03 }, triste: { b: [.1, .1], c: -1, s: [-.8, -.8], p: .24, l: -.12, i: .12 }, terna: { s: [.6, .6], b: [.15, .15], c: -.45, p: .16, k: .4, i: .1 },
};
// que cara combina com a frase, quando a história não diz
export const caraDe = txt => /^…/.test(txt) ? 'triste' : /\?$/.test(txt) ? 'duvida' : /!/.test(txt) ? 'espanto' : 'calma';
const BOCAS = { a: [1, .05], á: [1, .05], ã: [.8, 0], â: [.8, 0], à: [1, .05], e: [.55, .45], é: [.7, .4], ê: [.5, .45], i: [.3, .7], í: [.3, .7], o: [.65, -.7], ó: [.8, -.6], ô: [.6, -.75], õ: [.6, -.7], u: [.35, -1], ú: [.35, -1], m: [0, 0], b: [0, 0], p: [0, 0], f: [.1, .2], v: [.1, .2] };

function fotografa(malha, render) { // pintura do rosto vista de frente, já sem os risquinhos das emendas
  const rt = new T.WebGLRenderTarget(TAM, TAM), g = malha.geometry, k = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { m: { value: malha.material.map } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D m; varying vec2 u; void main(){ vec3 c=texture2D(m,u).rgb; gl_FragColor=vec4(mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c)),1.); }' })), c = new T.Scene(), o = new T.OrthographicCamera(X0, X1, Y1, Y0, 0, 2); k.frustumCulled = false; c.add(k); o.position.z = 1; o.updateMatrixWorld();
  const antes = render.getRenderTarget(); render.setRenderTarget(rt); render.clear(); render.render(c, o); const d = new Uint8Array(TAM * TAM * 4); render.readRenderTargetPixels(rt, 0, 0, TAM, TAM, d); render.setRenderTarget(antes); rt.dispose(); k.material.dispose();
  const luz = i => d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11, f = d.slice(); for (let j = 60; j < TAM * .5; j++) { const y = Y0 + j / TAM * (Y1 - Y0); for (let i = 90; i < TAM - 90; i++) { const x = X0 + i / TAM * (X1 - X0); if (Math.abs(x) < .05 && y > .59 && y < .63 || y > .676 && Math.abs(x) > .03) continue; const n = (j * TAM + i) * 4; let r = 0, v = 0, b = 0, q = 0, mn = 255; for (const [a, e] of [[11, 0], [-11, 0], [0, 11], [0, -11], [16, 16], [-16, 16], [16, -16], [-16, -16]]) { const p = n + (e * TAM + a) * 4, l = luz(p); if (d[p] - d[p + 1] > 105 || l < 120) continue; r += d[p]; v += d[p + 1]; b += d[p + 2]; q++; mn = Math.min(mn, l); } if (q > 4 && luz(n) < (r * .3 + v * .59 + b * .11) / q - 9) { f[n] = r / q; f[n + 1] = v / q; f[n + 2] = b / q; } } }
  const t = new T.DataTexture(f, TAM, TAM); t.colorSpace = T.SRGBColorSpace; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const GLSL = `
uniform sampler2D uFace; uniform vec4 uBoca; uniform vec4 uSobr; uniform vec4 uOlho; varying vec3 vB; varying vec3 vNB;
float gLiso; vec3 rostoB(vec2 p, float b){ return texture2D(uFace, vec2((p.x - (-.13)) / .26, (p.y - .55) / .26), b).rgb; }
vec3 rostoF(vec2 p){ return texture2D(uFace, vec2((p.x - ${X0.toFixed(3)}) / ${(X1 - X0).toFixed(3)}, (p.y - ${Y0.toFixed(3)}) / ${(Y1 - Y0).toFixed(3)})).rgb; }
float curva(float u, float a, float b, float c, float d, float e, float f){ return u < .046 ? mix(a, b, (u - .035) / .011) : u < .064 ? mix(b, c, (u - .046) / .018) : u < .081 ? mix(c, d, (u - .064) / .017) : u < .098 ? mix(d, e, (u - .081) / .017) : mix(e, f, (u - .098) / .015); }
vec3 rosto(vec2 p, vec3 base){
  float lado = p.x < 0. ? 0. : 1.; float u = abs(p.x);
  // sobrancelhas
  float faixa = smoothstep(.732, .75, p.y) * (1. - smoothstep(.768, .792, p.y)) * smoothstep(.004, .024, u) * (1. - smoothstep(.095, .118, u));
  float ergue = mix(uSobr.x, uSobr.y, lado) * .0098 - uSobr.z * .0088 * (1. - smoothstep(.03, .085, u)); if (ergue < 0.) faixa *= 1. - smoothstep(.762, .772, p.y); vec2 q = p; q.y -= ergue * faixa; q.x += sign(p.x) * max(uSobr.z, 0.) * .0045 * faixa;
  // boca
  float m = 1. - smoothstep(.55, 1., length((p - vec2(0., .604)) / vec2(.064, .043))); float abre = uBoca.x, largo = uBoca.y;
  float cx = p.x / (1. + largo * mix(.12, .3, step(largo, 0.)) * m); float canto = cx * cx / .0016; float sorri = mix(uBoca.z, uBoca.w, smoothstep(-.025, .025, p.x));
  float w = .0325 * (1. + largo * mix(.12, .5, step(largo, 0.)) + .06 * max(sorri, 0.)); float arco = pow(max(0., 1. - cx * cx / (w * w)), mix(.85, .5, clamp(-largo * 1.6, 0., 1.)));
  float yl = .6148 + .0017 * canto + sorri * .0092 * min(canto, 1.4); float yT = yl + abre * (.0024 + .0012 * max(-largo, 0.)) * arco; float S = abre * .0175 * arco; float yB = yl - S;
  q.x = mix(q.x, cx, m); q.y -= sorri * .0092 * min(canto, 1.4) * m; gLiso = max(gLiso, m * .8);
  if (p.y < yl - S * .5) q.y += S * smoothstep(.567, .583, p.y); else q.y -= (yT - yl) * m;
  vec3 c = mix(base, rostoF(q), 1.);
  float dentro = smoothstep(-.0007, .0007, yT - p.y) * smoothstep(-.0007, .0007, p.y - yB) * step(abs(cx), w) * smoothstep(.03, .16, abre); gLiso = max(gLiso, dentro);
  if (dentro > 0.) { vec3 i = mix(vec3(.10, .012, .014), vec3(.2, .03, .03), smoothstep(yB, yT, p.y)); float lg = length((p - vec2(0., yB - .001)) / vec2(w * .62, max(S * .52, .001))); i = mix(i, vec3(.55, .13, .12), 1. - smoothstep(.75, 1.05, lg)); float de = yT - min(.0046, S * .42) * (1. - .55 * cx * cx / (w * w)); float dl = smoothstep(-.0006, .0006, p.y - de) * (1. - smoothstep(w * .62, w * .84, abs(cx))); i = mix(i, vec3(.74, .67, .6) * (1. - .25 * smoothstep(w * .2, w * .8, abs(cx))), dl); c = mix(c, i * (.5 + .5 * smoothstep(0., .0035, yT - p.y)), dentro); }
  // olhos: íris anda, pálpebra desce
  vec2 ic = lado < .5 ? vec2(-.0625, .7035) : vec2(.0612, .7045); vec2 o = uOlho.xy * vec2(.0062, .0035);
  if (p.y < .7185 && p.y > .6825 && u > .0385 && u < .0965) { float n = 1. - smoothstep(.0196, .0206, length(p - o - ic)), v = 1. - smoothstep(.0206, .0216, length(p - ic)); float so = smoothstep(.7185, .706, p.y) * .1 + .72; float bd = smoothstep(.7185, .7165, p.y) * smoothstep(.6825, .6845, p.y); c = mix(c, mix(vec3(so, so * .97, so * .93), rostoF(p - o), n), max(n, v) * bd); }
  float ue = u - (1. - lado) * .002; float Yt = curva(ue, .7145, .7245, .7325, .7335, .7305, .7275), Yb = curva(ue, .683, .6805, .679, .6835, .7, .7235), f = uOlho.z;
  float dentroOlho = smoothstep(.031, .035, ue) * (1. - smoothstep(.113, .116, ue));
  if (dentroOlho > 0. && f > .01) { float yp = mix(Yt, Yb + .002, f); if (p.y > yp && p.y < Yt + .012) { float k = (p.y - yp) / (Yt + .012 - yp); vec3 pal = mix(rostoB(vec2(p.x, Yt + .0075), 4.), rostoF(vec2(p.x, Yt + .003 + k * .009)), smoothstep(.55, 1., k)); pal *= 1. + .1 * f * sin(k * 3.14) - .12 * smoothstep(.3, 0., k) * f; c = mix(c, pal, dentroOlho); gLiso = max(gLiso, dentroOlho * smoothstep(1., .8, k)); }
    float gr = .0034 * smoothstep(.03, .06, ue) + .0008; float cil = 1. - smoothstep(gr * .55, gr, abs(p.y - yp - gr * .3)); c = mix(c, vec3(.018, .006, .005), cil * dentroOlho * smoothstep(0., .12, f)); }
  // pálpebra de baixo: sobe quando ela sorri
  float kb = uOlho.w * .0085 * smoothstep(.034, .055, ue) * (1. - smoothstep(.085, .108, ue)); if (kb > .0003 && p.y > Yb - .004 && p.y < Yb + kb) { vec3 pb = rostoB(vec2(p.x, Yb - .009 + (p.y - Yb) * .4), 2.); float bl = 1. - smoothstep(.0004, .0016, Yb + kb - p.y); c = mix(c, mix(pb, vec3(.16, .055, .04), bl * .7), smoothstep(Yb - .004, Yb - .001, p.y) * (1. - uOlho.z)); }
  return c;
}
`;
// o modelo tem a boca torta e facetada: aqui a luz passa por ela como pele lisa e igual dos dois lados
function alisaBoca(malha) {
  const P = malha.geometry.attributes.position, N = malha.geometry.attributes.normal, L = [], pega = i => [P.getX(i), P.getY(i), P.getZ(i)];
  for (let i = 0; i < P.count; i++) { const [x, y, z] = pega(i); if (Math.abs(x) < .1 && y > .555 && y < .665 && z > .04 && N.getZ(i) > .1) L.push([x, y, N.getX(i), N.getY(i), N.getZ(i), i]); }
  const novo = L.map(([x, y, , , , i]) => { const m = Math.min(1, Math.max(0, (.074 - Math.abs(x)) / .022)) * Math.min(1, Math.max(0, (y - .572) / .012)) * Math.min(1, Math.max(0, (.642 - y) / .01)); if (!m) return null; let a = 0, b = 0, c = 0; for (const q of L) for (const e of [1, -1]) { const w = Math.exp(-((q[0] * e - x) ** 2 + (q[1] - y) ** 2) / .00045); a += q[2] * e * w; b += q[3] * w; c += q[4] * w; } const n = Math.hypot(a, b, c) || 1, r = [mix(N.getX(i), a / n, m), mix(N.getY(i), b / n, m), mix(N.getZ(i), c / n, m)], k = Math.hypot(...r) || 1; return [i, r[0] / k, r[1] / k, r[2] / k]; });
  for (const n of novo) if (n) N.setXYZ(...n); N.needsUpdate = true;
}
export class Rosto {
  constructor(malha, elfa, render) {
    this.elfa = elfa; this.hd = malha.userData.expressoes; this.balanco = malha.userData.balanco; if (this.hd) return this.zera();
    alisaBoca(malha); this.u = { uFace: { value: fotografa(malha, render) }, uBoca: { value: new T.Vector4() }, uSobr: { value: new T.Vector4() }, uOlho: { value: new T.Vector4() } }; const u = this.u;
    malha.material.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uBoca; varying vec3 vB; varying vec3 vNB;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvB = position; vNB = normal;\n{ float fr = smoothstep(.02, .1, position.z) * (1. - smoothstep(.07, .1, abs(position.x))); float qx = smoothstep(.617, .598, position.y) * smoothstep(.548, .57, position.y) * fr; transformed.y -= uBoca.x * .0085 * qx; transformed.z -= uBoca.x * .003 * qx; }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <map_fragment>', `#include <map_fragment>\n{ float mk = smoothstep(.565, .578, vB.y) * (1. - smoothstep(.772, .782, vB.y)) * (1. - smoothstep(.1, .108, abs(vB.x) - .008 * smoothstep(.7, .715, vB.y) * (1. - smoothstep(.73, .74, vB.y)))) * smoothstep(.04, .06, vB.z) * smoothstep(.12, .3, normalize(vNB).z); if (mk > 0.) diffuseColor.rgb = mix(diffuseColor.rgb, rosto(vB.xy, diffuseColor.rgb), mk); gLiso *= mk; }`).replace('void main() {', 'void main() {\ngLiso = 0.;').replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize(mix(normal, nonPerturbedNormal, gLiso * .9));'); };
    malha.material.needsUpdate = true; this.zera();
  }
  zera() {
    this.t = 0; this.pisca = 2; this.cara = 'calma'; this.alvo = null; this.dorme = false; this.v = { abre: 0, largo: 0, s0: 0, s1: 0, b0: 0, b1: 0, c: 0, p: 0, k: 0, i: 0, g: 0, ox: 0, oy: 0, vy: 0, vx: 0 }; this.som = [0, 0]; this.rel = 0; this.salto = [0, 0]; this.prox = 1; this._a = new T.Vector3();
  }
  // letra: a que está sendo dita agora (ou nada, se ela está calada)
  anima(dt, letra) {
    this.t += dt; const t = this.t, v = this.v, C = CARAS[this.cara] || {}, s = (n, b, k) => v[n] += (b - v[n]) * (1 - Math.exp(-dt * k)), H = this.elfa.ossos.cabeca;
    this.rel -= dt; if (letra === undefined) this.som = [0, 0]; else if (this.rel <= 0) { const b = BOCAS[letra.toLowerCase()]; if (b) { this.som = b; this.rel = .085; } else if (/[\s.,…!?]/.test(letra)) { this.som = [.08, 0]; this.rel = .05; } else this.som = [mix(this.som[0], .28, .5), this.som[1] * .7]; }
    const calada = letra === undefined; s('abre', calada ? C.a || 0 : this.som[0] * .92, this.som[0] > v.abre ? 26 : 15); s('largo', trava(this.som[1] + (C.l || 0) * (letra === undefined ? 1 : .4), -1, 1), 16); const [s0, s1] = C.s || [0, 0], [b0, b1] = C.b || [0, 0], fala = letra === undefined ? 0 : Math.sin(t * 5.3) * .12 + v.abre * .1; s('s0', s0, 7); s('s1', s1, 7); s('b0', b0 + fala, 9); s('b1', b1 + fala, 9); s('c', C.c || 0, 7);
    this.pisca -= dt; if (this.pisca < -.2) this.pisca = Math.random() < .18 ? .1 : 1.6 + Math.random() * 3.8; const bp = -this.pisca / .2, f = this.pisca >= 0 ? 0 : bp < .3 ? bp / .3 : bp < .42 ? 1 : Math.max(0, 1 - (bp - .42) / .58) ** 1.6; s('k', (C.k || 0) + v.abre * .12, 7); s('i', C.i || 0, 4); s('g', calada ? 0 : 1, 3); s('p', this.dorme ? 1 : Math.max(0, C.p || 0), this.dorme ? 30 : 8);
    // olhos vão primeiro, a cabeça acompanha
    let y = 0, x = 0; if (this.mira) [y, x] = this.mira; else if (this.alvo) { H.getWorldPosition(this._a); const dx = this.alvo.x - this._a.x, dy = this.alvo.y - this._a.y - .08, dz = this.alvo.z - this._a.z, g = Math.atan2(dx, dz) - this.elfa.raiz.rotation.y; y = Math.atan2(Math.sin(g), Math.cos(g)); if (Math.abs(y) > 1.7) y = 0; else x = -Math.atan2(dy, Math.hypot(dx, dz)); }
    s('vy', trava(y, -.85, .85) * .8, 5); s('vx', trava(x, -.35, .5) * .7, 5); H.rotation.y = H.rotation.y * (this.alvo ? .25 : 1) + v.vy; H.rotation.x += v.vx; H.rotation.z += v.i;
    // enquanto fala: a cabeça marca as sílabas e as mãos acompanham de leve
    const g = v.g; if (g > .01) { H.rotation.x += (v.abre * .055 + Math.sin(t * 3.7) * .018) * g; H.rotation.z += Math.sin(t * 1.9) * .035 * g; H.rotation.y += Math.sin(t * 1.3) * .04 * g; const O = this.elfa.ossos, a = Math.sin(t * 2.3), b = Math.sin(t * 1.7 + 1); O.bracoD.rotation.x -= (.18 + a * .07) * g; O.antebracoD.rotation.x -= (.75 + a * .22) * g; O.antebracoD.rotation.z += .25 * g; O.maoD.rotation.x += (Math.sin(t * 3.1) * .2 - .1) * g; O.bracoE.rotation.x -= (.05 + b * .04) * g; O.antebracoE.rotation.x -= (.2 + b * .12) * g; O.peito.rotation.y += b * .03 * g; }
    this.prox -= dt; if (this.prox < 0) { const l = this.alvo ? .16 : .75; this.salto = Math.random() < .4 ? [0, 0] : [(Math.random() * 2 - 1) * l, (Math.random() * 2 - 1) * l * .5]; if (!this.alvo && Math.random() < .3) this.pisca = Math.min(this.pisca, .04); this.prox = .5 + Math.random() * 1.9; } const passeia = this.salto[0]; s('ox', trava((y - v.vy) * 2.4 + passeia, -1, 1), 30); s('oy', trava(-(x - v.vx) * 2.2 + this.salto[1], -1, 1), 30);
    if (this.hd) { this.hd.aplica(v, f, Math.max(0, -(C.p || 0)) * 6); this.balanco.passo(dt); return; }
    this.u.uBoca.value.set(v.abre, v.largo, v.s0, v.s1); this.u.uSobr.value.set(v.b0, v.b1, v.c, 0); this.u.uOlho.value.set(v.ox, v.oy, trava(Math.max(v.p, f), 0, 1), v.k);
  }
}
