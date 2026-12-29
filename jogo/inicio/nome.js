// O logotipo: letras entalhadas em metal antigo. O O é a borda da lua; uma raiz sublinha o nome.
import * as T from 'three';
import { R } from './cenario.js';
const W = 1536, H = 432;
// distância exata até a borda (Felzenszwalb), para o entalhe em V e para a sombra atrás das letras
function distancia(m, w, h) {
  const I = 1e9, f = new Float32Array(w * h), n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), a = new Float32Array(n); for (let i = 0; i < f.length; i++) f[i] = m[i] ? 0 : I;
  const linha = (o, p, q) => { let k = 0; v[0] = 0; z[0] = -I; z[1] = I; for (let i = 0; i < q; i++) a[i] = f[o + i * p]; for (let i = 1; i < q; i++) { let s = (a[i] + i * i - a[v[k]] - v[k] * v[k]) / (2 * i - 2 * v[k]); while (s <= z[k]) { k--; s = (a[i] + i * i - a[v[k]] - v[k] * v[k]) / (2 * i - 2 * v[k]); } v[++k] = i; z[k] = s; z[k + 1] = I; } k = 0; for (let i = 0; i < q; i++) { while (z[k + 1] < i) k++; f[o + i * p] = (i - v[k]) ** 2 + a[v[k]]; } };
  for (let x = 0; x < w; x++) linha(x, w, h); for (let y = 0; y < h; y++) linha(y * w, 1, w); for (let i = 0; i < f.length; i++) f[i] = Math.sqrt(f[i]); return f;
}
export async function criaNome(cam, u) {
  try { await Promise.race([document.fonts.load('700 200px Almendra', 'VAELORI'), new Promise(r => setTimeout(r, 2500))]); } catch {}
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.textBaseline = 'alphabetic'; x.lineCap = x.lineJoin = 'round';
  const L = ['V', 'A', 'E', 'L', 'O', 'R', 'I', 'A']; let tam = 300, larg; const BASE = 292, esp = 13; const mede = () => { x.font = `700 ${tam}px Almendra, Georgia, serif`; const alto = x.measureText('E').actualBoundingBoxAscent, w = L.map(l => l === 'O' ? alto * 1.06 : x.measureText(l).width); larg = w.reduce((a, b) => a + b + esp, -esp); return { alto, w }; }; let m = mede(); tam *= Math.min(1, (W - 150) / larg); m = mede();
  let px = (W - larg) / 2; const topo = BASE - m.alto, folha = (a, b, g, t) => { x.save(); x.translate(a, b); x.rotate(g); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(t * .45, -t * .34, t, 0); x.quadraticCurveTo(t * .45, t * .22, 0, 0); x.fill(); x.restore(); };
  L.forEach((l, i) => { if (l === 'O') { // anel fino, mais grosso de um lado: a lua escura
      const r = m.alto * .515, cx = px + m.w[i] / 2, cy = BASE - m.alto / 2; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.arc(cx + r * .062, cy - r * .055, r * .845, 0, 7, true); x.fill('evenodd'); } else x.fillText(l, px, BASE);
    if (i === 0) { folha(px + 8, topo + 9, -2.5, 46); folha(px + 6, topo + 13, 2.85, 30); } if (i === 7) { folha(px + m.w[i] - 12, BASE - 5, .42, 46); folha(px + m.w[i] - 12, BASE - 8, -.22, 28); } px += m.w[i] + esp; });
  // a raiz
  const y0 = BASE + 54, raiz = k => [80 + k * (W - 160), y0 + Math.sin(k * 7.4) * 7 + Math.sin(k * 17) * 2.5]; for (let i = 0; i <= 900; i++) { const k = i / 900, [a, b] = raiz(k), g = .9 + 4.4 * Math.sin(k * Math.PI) ** .7 * (.8 + .2 * Math.sin(k * 40)); x.beginPath(); x.arc(a, b, g, 0, 7); x.fill(); }
  for (const [k, s, t] of [[.12, 1, 54], [.23, -1, 40], [.37, 1, 62], [.63, 1, 58], [.76, -1, 40], [.88, 1, 50]]) { const [a, b] = raiz(k), d = k < .5 ? -1 : 1; for (let i = 0; i <= 60; i++) { const q = i / 60; x.beginPath(); x.arc(a + d * q * t, b + s * (Math.sin(q * 1.7) * t * .3), 2.6 * (1 - q) + .7, 0, 7); x.fill(); } folha(a + d * t, b + s * t * .3, d > 0 ? s * .3 : Math.PI - s * .3, 19); }
  { const [a, b] = raiz(.5); x.save(); x.translate(a, b); x.fillStyle = '#000'; x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(0, 0, 21, 0, 7); x.fill(); x.restore(); x.beginPath(); x.moveTo(a, b - 17); x.lineTo(a + 9, b); x.lineTo(a, b + 17); x.lineTo(a - 9, b); x.fill(); folha(a + 15, b, 0, 25); folha(a - 15, b, Math.PI, 25); }
  const px4 = x.getImageData(0, 0, W, H).data, dentro = new Uint8Array(W * H), fora = new Uint8Array(W * H); for (let i = 0; i < dentro.length; i++) { const a = px4[i * 4 + 3] > 127; dentro[i] = a ? 0 : 1; fora[i] = a ? 1 : 0; } const di = distancia(dentro, W, H), df = distancia(fora, W, H), d = new Uint8Array(W * H * 4), pontos = [];
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = y * W + q, o = ((H - 1 - y) * W + q) * 4; d[o] = Math.min(255, di[i] * 13); d[o + 1] = px4[i * 4 + 3]; d[o + 2] = Math.max(0, 255 - df[i] * 2.6); d[o + 3] = 255; if (di[i] > 3 && y < BASE + 20) pontos.push(q, y); }
  const tex = new T.DataTexture(d, W, H, T.RGBAFormat); tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
  const un = { ...u, uM: { value: tex }, uRev: { value: 0 }, uMetal: { value: 0 }, uPulso: { value: 0 }, uFora: { value: 0 } };
  const mat = new T.ShaderMaterial({ uniforms: un, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `
    varying vec2 v; uniform sampler2D uM,uN; uniform vec3 uCor; uniform float uRev,uMetal,uPulso,uT,uFora; const vec2 e=vec2(1./${W}.,1./${H}.);
    float al(vec2 p){ float d=texture2D(uM,p).r*19.6; return min(d,15.)*.82+sqrt(d)*1.1; }
    void main(){ vec4 m=texture2D(uM,v); float n1=texture2D(uN,v*vec2(3.5,1.)*1.3).r, n2=texture2D(uN,v*vec2(3.5,1.)*3.1).b, n3=texture2D(uN,v*vec2(3.5,1.)*vec2(.9,7.)).b; float sai=1.-uFora;
      vec3 n=normalize(vec3(al(v-vec2(e.x*1.2,0.))-al(v+vec2(e.x*1.2,0.)),al(v-vec2(0.,e.y*1.2))-al(v+vec2(0.,e.y*1.2)),2.1)); n=normalize(n+vec3(n1-.5,n2-.5,0.)*.36);
      float d=m.r*19.6, borda=smoothstep(3.2,.6,d); vec3 ouro=mix(vec3(.46,.30,.115),vec3(.80,.58,.27),n1*.7+n3*.3); ouro=mix(ouro,vec3(.075,.10,.075),smoothstep(.56,.80,n2*.6+n1*.4)*.62);
      vec3 L1=normalize(vec3(-.45,.75,.55)), L2=normalize(vec3(.65,-.45,.5)); float k1=max(dot(n,L1),0.), k2=max(dot(n,L2),0.); vec3 r=reflect(vec3(0.,0.,-1.),n); float ceu=smoothstep(-.35,.9,r.y+n3*.25);
      vec3 c=ouro*(.075+k1*.62+ceu*.32)+ouro*uCor*k2*(.18+uPulso*1.35)+vec3(1.,.88,.62)*pow(max(dot(r,L1),0.),14.)*.75*(.4+n3)+mix(uCor,vec3(1.,.9,.6),.5)*pow(max(dot(r,L2),0.),10.)*uPulso*.7; c+=vec3(1.,.80,.46)*borda*k1*.42*(.35+n2);
      float veio=smoothstep(.10,.0,abs(v.x-uRev*1.16+.08+(n1-.5)*.05)), passou=smoothstep(uRev*1.16-.02,uRev*1.16-.14,v.x+(n1-.5)*.05); float cume=smoothstep(.15,.9,m.r); vec3 luz=mix(uCor,vec3(1.,.95,.8),.35)*(veio*(.5+cume*2.6)+passou*(1.-uMetal)*(.05+pow(cume,3.)*.95)); luz*=step(.001,uRev);
      float met=uMetal*smoothstep(-.1,.35,uMetal*1.35-n1*.35); float a=m.g*max(met,min(1.,(veio+passou)*step(.001,uRev)*.55)); vec3 cor=(c*met+luz)*m.g;
      float s=pow(m.b,1.6)*(1.-m.g)*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x)*smoothstep(0.,.12,v.y)*smoothstep(1.,.88,v.y); float som=s*.55*max(met,passou*.4); vec3 halo=uCor*s*s*(veio*.35+passou*(.02+uPulso*.03)); gl_FragColor=vec4((cor+halo)*sai,max(a,som)*sai); }` });
  const placa = new T.Mesh(new T.PlaneGeometry(1, H / W), mat); placa.frustumCulled = false; placa.renderOrder = 100; cam.add(placa); const Z = 2.4, posA = { x: 0, y: 0, l: 1 };
  return { placa, un, razao: H / W, W, H,
    // retângulos em pontos de tela: [centro x, centro y, largura]
    poe(cam, a, b, k) { const h = 2 * Math.tan(cam.fov * Math.PI / 360) * Z, e = h / innerHeight, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, l = a[2] + (b[2] - a[2]) * k; placa.position.set((x - innerWidth / 2) * e, (innerHeight / 2 - y) * e, -Z); placa.scale.setScalar(l * e); },
    // as partículas procuram pontos dentro das letras, já no lugar onde o nome nasce
    alvos(geo) { const A = geo.attributes.alvo, n = pontos.length / 2; for (let i = 0; i < A.count; i++) { const q = (R() * n | 0) * 2; A.setXYZ(i, pontos[q] / W - .5, (.5 - pontos[q + 1] / H) * H / W, 0); } A.needsUpdate = true; } };
}
