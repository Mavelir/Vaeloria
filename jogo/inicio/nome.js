// O logotipo: letras de ouro velho com pontas de espinho, fogo subindo dentro do O e galhos embaixo.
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
  try { await Promise.race([document.fonts.load('700 200px Cinzel', 'VAELORI'), new Promise(r => setTimeout(r, 2500))]); } catch {}
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = x.strokeStyle = '#fff'; x.textBaseline = 'alphabetic'; x.lineCap = x.lineJoin = 'round';
  const L = [...'VAELORIA'], BASE = 286, esp = [-26, -2, 8, -4, 4, 2, 0]; let tam = 260, larg; const alto = l => l === 'V' ? 1.26 : 1, mede = () => { const w = L.map(l => { x.font = `700 ${tam * alto(l)}px Cinzel, Georgia, serif`; return x.measureText(l).width; }); larg = w.reduce((a, b) => a + b, 0) + esp.reduce((a, b) => a + b, 0); x.font = `700 ${tam}px Cinzel, Georgia, serif`; return { w, h: x.measureText('E').actualBoundingBoxAscent }; }; let m = mede(); tam *= (W - 120) / larg; m = mede();
  // espinho: uma ponta curva que nasce da letra
  const espinho = (a, b, g, t, l = .16) => { x.save(); x.translate(a, b); x.rotate(g); x.beginPath(); x.moveTo(0, -t * l); x.quadraticCurveTo(t * .5, -t * l * .9, t, -t * .20); x.quadraticCurveTo(t * .55, t * l * .5, 0, t * l); x.fill(); x.restore(); };
  let aro = [0, 0, 1]; const gemas = [], gema = (a, b, s) => gemas.push([a, b, s]); let px = (W - larg) / 2; const topo = BASE - m.h, meio = BASE - m.h / 2;
  L.forEach((l, i) => { const w = m.w[i], t = tam * alto(l), desce = l === 'V' ? m.h * .10 : 0; x.font = `700 ${t}px Cinzel, Georgia, serif`; if (l === 'O') { const a = px + w / 2, r = m.h * .56; aro = [a, meio, r * .80]; x.lineWidth = m.h * .13; x.beginPath(); x.arc(a, meio, r, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(a, meio, r * .80, 0, 7); x.stroke(); for (let k = 0; k < 8; k++) { const g = k * Math.PI / 4 - Math.PI / 2, q = k % 2 ? 17 : 30; espinho(a + Math.cos(g) * r, meio + Math.sin(g) * r, g, m.h * .06 + q, .20); } } else { x.fillText(l, px, BASE + desce); x.lineWidth = 3; x.strokeText(l, px, BASE + desce); }
    if (l === 'V') { espinho(px + 12, topo - m.h * .12, Math.PI + .28, 40, .12); espinho(px + w - 12, topo - m.h * .12, -.30, 28, .12); espinho(px + w * .5, BASE + desce - 4, Math.PI / 2, 26, .2); }
    if (l === 'A') { espinho(px + 10, BASE - 6, Math.PI - .25, 30, .13); if (i === 7) { espinho(px + w - 10, BASE - 7, .22, 50, .13); espinho(px + w * .47, topo + 4, -2.1, 26, .16); } }
    if (l === 'E') { espinho(px + 6, topo + 6, Math.PI + .5, 26, .15); espinho(px + 6, BASE - 6, Math.PI - .5, 26, .15); } if (l === 'L') { espinho(px + 6, topo + 6, Math.PI + .5, 26, .15); espinho(px + w - 16, BASE - 8, .5, 26, .14); } if (l === 'R') { espinho(px + 6, topo + 6, Math.PI + .5, 26, .15); espinho(px + w - 8, BASE - 6, .4, 30, .13); } if (l === 'I') { espinho(px + w * .5, topo + 6, -Math.PI / 2, 24, .2); espinho(px + 8, meio, Math.PI, 16, .3); espinho(px + w - 8, meio, 0, 16, .3); }
    px += w + (esp[i] || 0); });
  // os galhos com espinhos, que se encontram numa pedra no meio
  const y0 = BASE + 66, galho = (f, d) => { const p = k => [W / 2 + d * (30 + k * (W / 2 - 110)), y0 + Math.sin(k * 6.2 + f) * 9 * (1 - k * .3) + Math.sin(k * 15 + f * 2) * 3]; for (let i = 0; i <= 600; i++) { const k = i / 600, [a, b] = p(k); x.beginPath(); x.arc(a, b, .9 + 4.4 * (1 - k) ** .8, 0, 7); x.fill(); } return p; };
  for (const d of [-1, 1]) for (const f of [0, 2.6]) { const p = galho(f, d); [.10, .22, .35, .49, .63, .78].forEach((k, i) => { const [a, b] = p(k), s = (i + (f > 1)) % 2 ? 1 : -1, g = s * .55; espinho(a, b, d > 0 ? g : Math.PI - g, 40 - k * 20, .09); }); }
  { const a = W / 2; for (const [g, t] of [[0, 46], [Math.PI, 46], [-Math.PI / 2, 40], [Math.PI / 2, 40]]) espinho(a, y0, g, t, .24); gema(a, y0, 19); }
  // cada pedra tem um aro de metal em volta
  for (const [a, b, s] of gemas) { const q = r => { x.beginPath(); x.moveTo(a, b - r * 1.5); x.lineTo(a + r, b); x.lineTo(a, b + r * 1.5); x.lineTo(a - r, b); x.closePath(); }; x.save(); x.globalCompositeOperation = 'destination-out'; q(s + 8); x.fill(); x.restore(); q(s + 5); x.fill(); }
  const px4 = x.getImageData(0, 0, W, H).data, dentro = new Uint8Array(W * H), fora = new Uint8Array(W * H); for (let i = 0; i < dentro.length; i++) { const a = px4[i * 4 + 3] > 127; dentro[i] = a ? 0 : 1; fora[i] = a ? 1 : 0; } const di = distancia(dentro, W, H), df = distancia(fora, W, H), d = new Uint8Array(W * H * 4), pontos = [];
  for (let y = 0; y < H; y++) for (let q = 0; q < W; q++) { const i = y * W + q, o = ((H - 1 - y) * W + q) * 4; d[o] = Math.min(255, di[i] * 13); d[o + 1] = px4[i * 4 + 3]; d[o + 2] = Math.max(0, 255 - df[i] * 2.6); d[o + 3] = 0; if (di[i] > 3 && y < BASE + 20) pontos.push(q, y); }
  for (const [a, b, s] of gemas) for (let y = Math.max(0, b - s * 1.6 | 0); y < Math.min(H, b + s * 1.6); y++) for (let q = a - s - 1 | 0; q < a + s + 1; q++) { const e = 1 - Math.abs(q - a) / s - Math.abs(y - b) / (s * 1.5); if (e > 0) { const i = y * W + q; d[((H - 1 - y) * W + q) * 4 + 3] = Math.min(255, 90 + e * 165); } }
  const tex = new T.DataTexture(d, W, H, T.RGBAFormat); tex.minFilter = T.LinearMipmapLinearFilter; tex.magFilter = T.LinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true;
  const un = { ...u, uM: { value: tex }, uRev: { value: 0 }, uMetal: { value: 0 }, uPulso: { value: 0 }, uFora: { value: 0 }, uO: { value: new T.Vector3(aro[0] / W, 1 - aro[1] / H, aro[2] / H) } };
  const mat = new T.ShaderMaterial({ uniforms: un, transparent: true, depthTest: false, depthWrite: false, premultipliedAlpha: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `
    varying vec2 v; uniform sampler2D uM,uN; uniform vec3 uCor; uniform float uRev,uMetal,uPulso,uT,uFora; uniform vec3 uO; const vec2 e=vec2(1./${W}.,1./${H}.);
    float al(vec2 p){ float d=texture2D(uM,p).r*19.6; return min(d,15.)*.82+sqrt(d)*1.1; }
    void main(){ vec4 m=texture2D(uM,v); float n1=texture2D(uN,v*vec2(3.5,1.)*1.3).r, n2=texture2D(uN,v*vec2(3.5,1.)*3.1).b, n3=texture2D(uN,v*vec2(3.5,1.)*vec2(.9,7.)).b; float sai=1.-uFora;
      vec3 n=normalize(vec3(al(v-vec2(e.x*1.2,0.))-al(v+vec2(e.x*1.2,0.)),al(v-vec2(0.,e.y*1.2))-al(v+vec2(0.,e.y*1.2)),2.1)); n=normalize(n+vec3(n1-.5,n2-.5,0.)*.36);
      float d=m.r*19.6, borda=smoothstep(3.2,.6,d); float yl=smoothstep(.34,.80,v.y); vec3 ouro=mix(vec3(.40,.235,.13),vec3(.88,.70,.42),clamp(yl*.75+n1*.35+n3*.15,0.,1.)); ouro=mix(ouro,vec3(.10,.055,.045),smoothstep(.54,.80,n2*.6+n1*.4)*.70);
      vec3 L1=normalize(vec3(-.45,.75,.55)), L2=normalize(vec3(.65,-.45,.5)); float k1=max(dot(n,L1),0.), k2=max(dot(n,L2),0.); vec3 r=reflect(vec3(0.,0.,-1.),n); float ceu=smoothstep(-.35,.9,r.y+n3*.25);
      vec3 c=ouro*(.075+k1*.62+ceu*.32)+ouro*uCor*k2*(.14+uPulso*.55)+vec3(1.,.88,.62)*pow(max(dot(r,L1),0.),14.)*.75*(.4+n3)+mix(uCor,vec3(1.,.9,.6),.5)*pow(max(dot(r,L2),0.),10.)*uPulso*.7; c+=vec3(1.,.80,.46)*borda*k1*.42*(.35+n2);
      { float g=m.a, dentro=smoothstep(.30,.42,g); vec3 rubi=uCor*(.30+.55*smoothstep(.35,1.,g)*(.7+uPulso*.8)+.45*max(dot(normalize(vec3(dFdx(g),dFdy(g),.02)),normalize(vec3(-.5,.8,.4))),0.))+vec3(1.,.7,.65)*pow(smoothstep(.75,1.,g),3.)*.5; c=mix(c,rubi,dentro); }
      float veio=smoothstep(.10,.0,abs(v.x-uRev*1.16+.08+(n1-.5)*.05)), passou=smoothstep(uRev*1.16-.02,uRev*1.16-.14,v.x+(n1-.5)*.05); float cume=smoothstep(.15,.9,m.r); vec3 luz=mix(uCor,vec3(1.,.95,.8),.35)*(veio*(.5+cume*2.6)+passou*(1.-uMetal)*(.05+pow(cume,3.)*.95)); luz*=step(.001,uRev);
      float met=uMetal*smoothstep(-.1,.35,uMetal*1.35-n1*.35); float a=m.g*max(met,min(1.,(veio+passou)*step(.001,uRev)*.55)); vec3 cor=(c*met+luz)*m.g;
      float s=pow(m.b,1.6)*(1.-m.g)*smoothstep(0.,.05,v.x)*smoothstep(1.,.95,v.x)*smoothstep(0.,.12,v.y)*smoothstep(1.,.88,v.y); float som=s*.55*max(met,passou*.4); vec3 halo=uCor*s*s*(veio*.35+passou*(.02+uPulso*.03)); { // o fogo dentro do O: nasce no fundo do aro e sobe em línguas
        vec2 q=(v-uO.xy)*vec2(${(W / H).toFixed(3)},1.)/uO.z; float h=clamp((q.y+.98)/3.1,0.,1.), viva=uMetal*(.80+uPulso*.35);
        if(viva>.01&&abs(q.x)<1.6&&q.y>-1.3){ float a1=texture2D(uN,vec2(q.x*.15+.1,q.y*.10-uT*.21)).r, a2=texture2D(uN,vec2(q.x*.36+.6,q.y*.21-uT*.40)).g, a3=texture2D(uN,vec2(q.x*.7,q.y*.32-uT*.62)).r; float x=q.x+(a1-.5)*2.1*h+(a2-.5)*.75*h;
          float larg=mix(.90,.10,pow(h,.62)), fundo=smoothstep(1.02,.86,length(vec2(q.x,min(q.y,0.)))); float c=(1.-abs(x)/larg)*.95-h*.55+(a2-.5)*1.7+(a3-.5)*1.1; float f=smoothstep(.0,.75,c)*fundo*smoothstep(1.,.62,h);
          vec3 fogo=vec3(.95,.035,.02)*smoothstep(.0,.45,f)+vec3(1.,.30,.05)*smoothstep(.30,.80,f)+vec3(1.,.78,.36)*smoothstep(.72,1.,f)*(1.-h)*1.2; halo+=fogo*1.5*viva*(1.-m.g*.72); a=max(a,smoothstep(.05,.6,f)*viva*.55*(1.-m.g));
          vec2 cel=vec2(q.x*5.,q.y*2.6-uT*1.5), ci=floor(cel), cf=fract(cel)-.5; float al2=fract(sin(dot(ci,vec2(12.7,78.2)))*4375.5); halo+=vec3(1.,.42,.12)*step(.80,al2)*exp(-dot(cf+vec2(al2-.9,0.)*2.,cf+vec2(al2-.9,0.)*2.)*60.)*smoothstep(.15,.4,h)*smoothstep(1.,.5,h)*smoothstep(1.,.5,abs(q.x))*1.6*viva; }
        halo+=uCor*exp(-dot(q,q)*.5)*.22*viva; }
      gl_FragColor=vec4((cor+halo)*sai,max(a,som)*sai); }` });
  const placa = new T.Mesh(new T.PlaneGeometry(1, H / W), mat); placa.frustumCulled = false; placa.renderOrder = 100; cam.add(placa); const Z = 2.4, posA = { x: 0, y: 0, l: 1 };
  return { placa, un, razao: H / W, W, H,
    // retângulos em pontos de tela: [centro x, centro y, largura]
    poe(cam, a, b, k) { const h = 2 * Math.tan(cam.fov * Math.PI / 360) * Z, e = h / innerHeight, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k, l = a[2] + (b[2] - a[2]) * k; placa.position.set((x - innerWidth / 2) * e, (innerHeight / 2 - y) * e, -Z); placa.scale.setScalar(l * e); },
    // as partículas procuram pontos dentro das letras, já no lugar onde o nome nasce
    alvos(geo) { const A = geo.attributes.alvo, n = pontos.length / 2; for (let i = 0; i < A.count; i++) { const q = (R() * n | 0) * 2; A.setXYZ(i, pontos[q] / W - .5, (.5 - pontos[q + 1] / H) * H / W, 0); } A.needsUpdate = true; } };
}
