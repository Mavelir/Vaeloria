// O céu do lugar: azul com nuvens de volume, sol, névoa e o tom de luz de cada região.
// As nuvens já vêm desenhadas (oficina/nuvens.html); aqui elas só ganham cor, então mudar a hora do dia é mudar estas cores.
import * as T from 'three';
import { LUGARES, S } from './terreno.js';
export const SOL = (() => { const v = [.58, .52, -.53], l = Math.hypot(...v); return v.map(a => a / l); })(); // de onde vem o sol
export const SOL_GLSL = `vec3(${SOL.map(a => a.toFixed(4)).join()})`;
// a cor do céu numa direção; 'liso' é o céu sem as nuvens. Serve à cúpula e à névoa do longe (efeitos.js)
export const CEU_GLSL = `uniform vec3 uSolD,uCSol,uNev,uZen,uMeio; uniform float uCob,uGiro; uniform sampler2D uNuv;
    float ch(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.); } float cr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(ch(i),ch(i+vec2(1,0)),f.x),mix(ch(i+vec2(0,1)),ch(i+1.),f.x),f.y); }
    vec3 ceuLiso(vec3 v){ float y=max(v.y,0.),g=max(dot(v,uSolD),0.); vec3 c=mix(uMeio,uZen,pow(smoothstep(0.,.95,y),.72)); c=mix(uNev*1.04,c,smoothstep(-.02,.19,y)); // perto do horizonte o céu é a própria névoa: a serra some nela
      c+=uCSol*(pow(g,7.)*.10+pow(g,48.)*.20); return c; }
    vec3 ceuDe(vec3 v,float disco){ float y=max(v.y,0.),g=max(dot(v,uSolD),0.); vec3 c=ceuLiso(v); vec2 u=vec2(atan(v.x,v.z)*.15915494+.5+uGiro,pow(asin(min(y,1.))*.63661977,.68965517)); vec2 k=v.xz/(y+.12); float r1=cr(k*9.+u.x*40.),r2=cr(k*23.); u+=vec2(r1-.5,r2-.5)*vec2(.0016,.006); vec2 n=textureLod(uNuv,u,0.).rg; float op=smoothstep(.10,.80,n.r-(r1*.55+r2*.45-.5)*.36*(1.-smoothstep(.55,1.,n.r)))*uCob*smoothstep(.02,.13,y);
      float l=smoothstep(.16,.80,n.g+(r1-.5)*.07); vec3 som=mix(uZen,uMeio,.70)*.62+uNev*.13,cl=mix(som,mix(uCSol,vec3(1.),.62)*1.32,l*l*(1.5-.5*l)); cl+=uCSol*pow(g,10.)*(1.-n.r*.75)*.9; cl=mix(cl,uNev*1.06,smoothstep(.22,.02,y)*.55); // a borda acende perto do sol; longe, a nuvem se perde na névoa
      c+=uCSol*(smoothstep(.99955,.99985,g)*14.+pow(g,900.)*1.6)*(1.-op*.96)*disco; c=mix(c,cl,clamp(op,0.,1.)); return c; }`;
// o que água, cascata e céu precisam saber da luz de agora
export const LUZ = { uSolD: { value: new T.Vector3(...SOL) }, uCSol: { value: new T.Color() }, uNev: { value: new T.Color() }, uDen: { value: .006 }, uZen: { value: new T.Color() }, uMeio: { value: new T.Color() }, uCob: { value: 0 }, uNuv: { value: null }, uGiro: { value: 0 }, uNuvem: { value: 0 } };

// tom de cada região: zênite, meio do céu, névoa, densidade, sol, força, luz do alto, luz do chão, força, raios no ar, cobertura de nuvem, viveza
const TONS = {
  mata: ['#2c6cab', '#7fb0d2', '#b9ccc4', .0070, '#ffdb9f', 3.5, '#bcd4ee', '#8c9058', 1.62, 1.0, 1, .95],
  vila: ['#2b6fb8', '#86b8dc', '#cdd9d6', .0060, '#ffd796', 3.8, '#c6dbf6', '#a09266', 1.66, .7, 1, 1],
  circulo: ['#2a6a94', '#7fb3bd', '#a9cbbd', .0084, '#f2e8b0', 3.1, '#b8dedc', '#7a9068', 1.66, 1.15, 1, .95],
  lago: ['#1f6fc0', '#7cbbe4', '#b4d3e0', .0058, '#ffe6b8', 3.9, '#c2defc', '#949a6a', 1.62, .28, .9, 1.04],
  cogumelos: ['#33639a', '#86a9c0', '#a8bfae', .0092, '#ffcf8c', 3.1, '#b0ccde', '#7c8656', 1.60, 1.5, 1, .98],
  ruinas: ['#3a72ab', '#a9bdc4', '#ddd0ae', .0074, '#ffc879', 4.0, '#c8d2e2', '#ab9562', 1.62, 1.05, .9, .98],
  vale: ['#4a7ba8', '#9fbad0', '#b9c9dc', .0105, '#dfe9ff', 2.5, '#c4d6f2', '#8794a0', 1.80, .8, 1.15, .86],
  feira: ['#2c6cb0', '#86b6d8', '#cbd6c6', .0062, '#ffd48e', 3.8, '#c4daf2', '#9e9166', 1.66, .9, 1, 1.02],
};
const cor = h => new T.Color(h), N = Object.fromEntries(Object.entries(TONS).map(([k, l]) => [k, l.map(v => typeof v === 'string' ? cor(v) : v)]));
const ALC = { vila: [34, 60], circulo: [15, 38], lago: [30, 56], cogumelos: [16, 38], ruinas: [18, 42], vale: [18, 46], feira: [13, 26] };

export function criaCeu(cena) {
  const mat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: LUZ, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; ${CEU_GLSL}
    void main(){ gl_FragColor=vec4(ceuDe(normalize(d),1.),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const vazio = new T.DataTexture(new Uint8Array([0, 200]), 1, 1, T.RGFormat); vazio.needsUpdate = true; LUZ.uNuv.value = vazio;
  const domo = new T.Mesh(new T.SphereGeometry(300, 40, 20), mat); domo.frustumCulled = false; domo.renderOrder = -1; cena.add(domo);
  const nev = new T.FogExp2('#cdd9d6', .0052), alto = new T.HemisphereLight('#c3dcfa', '#94875a', 1.25), sol = new T.DirectionalLight('#ffd796', 3.9), raio = new T.Color(); cena.fog = nev; cena.add(alto, sol, sol.target);
  let chega = 0, alvo = 0; const busca = async (vez = 0) => { try {
    const r = await fetch(new URL('../arte/ceu-nuvens.webp', import.meta.url)); if (!r.ok) throw Error(r.status); const im = await createImageBitmap(await r.blob()), W = im.width, H = im.height / 2, c = document.createElement('canvas'), F = 128; c.width = W; c.height = F; const x = c.getContext('2d', { willReadFrequently: true }), D = new Uint8Array(W * H * 2);
    for (let p = 0; p < 2; p++) for (let y0 = 0; y0 < H; y0 += F) { x.drawImage(im, 0, p * H + y0, W, F, 0, 0, W, F); const d = x.getImageData(0, 0, W, F).data; for (let y = 0; y < F; y++) for (let i = 0, a = y * W * 4, b = (H - 1 - y0 - y) * W * 2 + p; i < W; i++, a += 4, b += 2) D[b] = d[a]; if (y0 % 512 === 384) await new Promise(k => setTimeout(k)); } // em fatias, para o jogo não engasgar
    im.close(); const t = new T.DataTexture(D, W, H, T.RGFormat); t.wrapS = T.RepeatWrapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; t.onUpdate = () => { t.source.data.data = null; }; LUZ.uNuv.value = t; alvo = 1;
  } catch (e) { console.warn('nuvens', vez, e); setTimeout(busca, Math.min(30000, 1500 * 2 ** vez), vez + 1); } }; busca();
  // o lugar onde ela está manda na luz; entre um lugar e outro as cores se misturam
  const agora = N.vila.map(v => v.isColor ? v.clone() : v), quer = agora.map(v => v.isColor ? v.clone() : v); let primeira = true;
  return { domo, sol, raio, tons: N, get raios() { return agora[9]; }, get viveza() { return agora[11]; },
    anima(dt, t, p, olho) {
      let soma = 0; const pesos = LUGARES.map(l => { const [a, b] = ALC[l.id], w = S(b, a, Math.hypot(p.x - l.x, p.z - l.z)); soma += w; return w; }), resta = Math.max(0, 1 - soma), T0 = Math.max(1, soma);
      quer.forEach((v, i) => { if (v.isColor) { v.copy(N.mata[i]).multiplyScalar(resta); LUGARES.forEach((l, k) => { if (pesos[k]) { const c = N[l.id][i], w = pesos[k] / T0; v.r += c.r * w; v.g += c.g * w; v.b += c.b * w; } }); } else quer[i] = N.mata[i] * resta + LUGARES.reduce((s, l, k) => s + N[l.id][i] * pesos[k] / T0, 0); });
      const k = primeira || dt > 100 ? 1 : 1 - Math.exp(-dt * 1.1); primeira = false; agora.forEach((v, i) => { if (v.isColor) v.lerp(quer[i], k); else agora[i] += (quer[i] - v) * k; });
      const [zen, meio, ne, den, cs, fs, al, ch, fa] = agora; LUZ.uZen.value.copy(zen); LUZ.uMeio.value.copy(meio); LUZ.uNev.value.copy(ne); LUZ.uDen.value = nev.density = den; nev.color.copy(ne); LUZ.uCSol.value.copy(cs); sol.color.copy(cs); sol.intensity = fs; alto.color.copy(al); alto.groundColor.copy(ch); alto.intensity = fa * 1.14; raio.copy(cs);
      chega += (alvo - chega) * Math.min(1, dt * .8); LUZ.uCob.value = chega * agora[10]; LUZ.uGiro.value = t * .00035; LUZ.uNuvem.value = chega; domo.position.set(olho.x, 0, olho.z);
    } };
}
