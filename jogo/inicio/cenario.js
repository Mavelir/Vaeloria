// O céu com a lua escura, o chão, a grama, a névoa e as partículas.
import * as T from 'three';
import { LUA, JOIA, CETRO } from './roteiro.js';
let s0 = 5; export const R = () => { s0 = (s0 * 16807) % 2147483647; return s0 / 2147483647; };
// ruído que se repete sem emenda: R e G são nuvens, B é fino
export function ruido(n = 256) {
  const d = new Uint8Array(n * n * 4), grade = g => { const a = new Float32Array(g * g).map(R); return (x, y) => { const i = x | 0, j = y | 0, u = x - i, v = y - j, a0 = u * u * (3 - 2 * u), b0 = v * v * (3 - 2 * v), p = (q, w) => a[(q % g) + (w % g) * g]; return (p(i, j) * (1 - a0) + p(i + 1, j) * a0) * (1 - b0) + (p(i, j + 1) * (1 - a0) + p(i + 1, j + 1) * a0) * b0; }; };
  [[4, 5], [4, 5], [32, 3], [8, 3]].forEach(([g0, oit], c) => { const G = Array.from({ length: oit }, (_, k) => [g0 << k, grade(g0 << k), .5 ** k]), so = G.reduce((a, g) => a + g[2], 0); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0; for (const [g, f, p] of G) v += f(x / n * g, y / n * g) * p; d[(y * n + x) * 4 + c] = Math.max(0, Math.min(255, ((v / so - .5) * 1.7 + .5) * 255)); } });
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// luz comum ao chão, à grama e à névoa: lua de contraluz, joia, cetro e o anel da onda
const LUZES = `uniform vec3 uCor; uniform float uT,uLua,uJoia,uCetro,uRaio,uAnel; uniform sampler2D uN;
  vec3 luzes(vec3 p, float grao){ vec3 j=p-vec3(${JOIA.map(v => v.toFixed(2)).join()}), c=p-vec3(${CETRO[0].toFixed(2)},1.6,${CETRO[2].toFixed(2)}); float r=length(p.xz-vec2(0.,.6)), a=r-uRaio; vec3 l=vec3(.15,.23,.27)*uLua*(.35+.65*grao);
    l+=uCor*uJoia*2.2/(1.5+dot(j,j)*.5); l+=mix(uCor,vec3(1.,.8,.45),.35)*uCetro*.9/(.6+dot(c,c)); l+=mix(uCor,vec3(1.,.85,.5),.3)*uAnel*(exp(-a*a*1.6)*2.6+(a<0.?exp(a*.35)*.5:0.)); return l; }`;
const FUNDO = `vec3 longe(vec3 cor, float d){ float f=1.-exp(-d*d*.0011); return mix(cor,vec3(.0095,.022,.029)*(.15+uLua),f); }`;

export function criaCenario(cena) {
  const N = ruido(), u = { uCor: { value: new T.Color() }, uT: { value: 0 }, uLua: { value: 0 }, uBorda: { value: 0 }, uJoia: { value: 0 }, uCetro: { value: 0 }, uRaio: { value: 0 }, uAnel: { value: 0 }, uN: { value: N }, uNevoa: { value: 0 }, uFecha: { value: 0 }, uRacha: { value: 0 }, uLd: { value: new T.Vector3() }, uLx: { value: new T.Vector3() }, uLy: { value: new T.Vector3() } };
  const ceu = new T.Mesh(new T.SphereGeometry(150, 32, 20), new T.ShaderMaterial({ uniforms: u, side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `
    varying vec3 d; uniform vec3 uCor,uLd,uLx,uLy; uniform float uT,uLua,uBorda,uAnel,uFecha,uRacha; uniform sampler2D uN;
    float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
    void main(){ vec3 v=normalize(d); float alto=max(v.y,0.), hor=exp(-alto*4.5); vec3 c=mix(vec3(.0035,.0075,.0155),vec3(.012,.030,.040),hor)*uLua; c*=.55+.9*texture2D(uN,vec2(atan(v.x,-v.z)*.5,v.y*.8)).r;
      vec2 e=vec2(atan(v.x,-v.z)*46.,v.y*60.), q=floor(e), f=fract(e)-.5; float s=h(q); if(s>.93) c+=vec3(.6,.8,.85)*exp(-dot(f,f)*90.)*(s-.93)*5.*uLua*smoothstep(.1,.45,v.y)*(.7+.3*sin(uT*1.3+s*400.));
      if(dot(v,uLd)>0.){ vec2 p=vec2(dot(v,uLx),dot(v,uLy))/.205; float r=length(p), a=atan(p.y,p.x);
        float n1=textureLod(uN,vec2(a*.3183099+uT*.006,r*.33-uT*.012),0.).r, n2=textureLod(uN,vec2(a*.3183099-uT*.010,r*.22+uT*.007)+.37,0.).g, veu=mix(smoothstep(.38,.60,n1*.5+n2*.5),.4,smoothstep(.75,.25,r));
        vec2 L=normalize(vec2(-.55,.83)); float lado=.42+.58*smoothstep(-.7,.9,dot(p/max(r,.001),L)), cl=smoothstep(1.,.992,r);
        float cresce=1.-uFecha, limbo=(smoothstep(.955,.998,r)+.16*smoothstep(.80,1.,r))*cl; float face=texture2D(uN,p*.21+.1).r;
        vec3 prata=vec3(.70,.92,.88); vec3 lua=prata*(limbo*1.7*lado*(1.-veu*.93)+cl*(.018+.10*pow(min(r,1.),5.))*(.55+.7*face)*(1.-veu*.5));
        if(uRacha>.004){ float v1=1.-abs(2.*texture2D(uN,p*.17+.31).g-1.), v2=1.-abs(2.*texture2D(uN,p*.41+.7).r-1.); float ra=(pow(v1,26.)*1.6+pow(v2,34.)*.8)*smoothstep(0.,.5,uRacha-.55*texture2D(uN,p*.12).r); lua+=(uCor*ra*2.4+vec3(1.,.7,.6)*ra*ra*.8+uCor*.05)*cl*uRacha; }
        float fora=max(r-1.,0.)*(1.-cl); vec3 aura=prata*(1.-cl)*(exp(-fora*11.)*.26+exp(-fora*2.3)*.085)*lado*(1.-veu*.9);
        float fio=smoothstep(.62,.9,n2)*exp(-abs(r-1.25)*2.2); aura+=mix(prata,uCor,.55)*fio*.05;
        vec2 g=vec2(a*14.+uT*(.12+.05*floor(r*7.)),r*9.), gi=floor(g); float pt=h(gi); vec2 gf=fract(g)-.5; if(pt>.80&&r>1.02&&r<2.3) aura+=mix(prata,uCor,.4)*exp(-dot(gf,gf)*70.)*(pt-.8)*4.*(.5+.5*sin(uT*2.+pt*90.))*(1.-veu)*exp(-(r-1.)*1.2);
        c=c*(1.-cl*.55)+(lua*uBorda+aura*uLua)*cresce*cresce; }
      c+=uCor*uAnel*.05*hor; gl_FragColor=vec4(c,1.); }` })); ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);

  const altoChao = `float monte(vec2 p){ return (texture2D(uN,p*.021).r-.5)*1.1*smoothstep(3.,16.,length(p)); }`;
  const chao = new T.Mesh(new T.PlaneGeometry(120, 120, 90, 90).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: u, vertexShader: `uniform sampler2D uN; varying vec3 p; ${altoChao} void main(){ p=position; p.y+=monte(p.xz); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`, fragmentShader: `varying vec3 p; ${LUZES} ${FUNDO}
    void main(){ float a=texture2D(uN,p.xz*.11).r, b=texture2D(uN,p.xz*.43).b; vec3 cor=mix(vec3(.028,.036,.030),vec3(.060,.070,.052),a*.6+b*.5); float v=1.-abs(2.*texture2D(uN,p.xz*.055+.2).g-1.); float veia=pow(v,18.)*exp(-length(p.xz)*.16);
      vec3 c=cor*luzes(p,b)*2.2+uCor*veia*(uJoia*.10+uAnel*.5); gl_FragColor=vec4(longe(c,distance(p,cameraPosition)),1.); }` })); cena.add(chao);

  // grama: lâminas que se deitam quando a onda passa
  const lam = new T.BufferGeometry(); lam.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, -.36, .45, 0, .36, .45, 0, 0, 1, 0], 3)); lam.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]); const g = new T.InstancedBufferGeometry(); g.index = lam.index; g.setAttribute('position', lam.attributes.position); const n = 5200, A = new Float32Array(n * 4), B = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const a = R() * 6.283, r = 1.5 + Math.sqrt(R()) * 19; A.set([Math.cos(a) * r, Math.sin(a) * r + 2, .22 + R() * R() * .55, R() * 6.283], i * 4); B.set([R(), .028 + R() * .03], i * 2); }
  g.setAttribute('a', new T.InstancedBufferAttribute(A, 4)); g.setAttribute('b', new T.InstancedBufferAttribute(B, 2)); g.instanceCount = n;
  const grama = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `attribute vec4 a; attribute vec2 b; varying vec3 p; varying float k; varying float s; uniform sampler2D uN; uniform float uT,uRaio,uAnel; ${altoChao}
    void main(){ k=position.y; s=b.x; vec3 q=vec3(position.x*b.y*(1.+.6*a.z),0.,0.); float c=cos(a.w),z=sin(a.w); q.xz=vec2(q.x*c,q.x*z); vec2 o=a.xy; float r=length(o-vec2(0.,.6)), f=r-uRaio; vec2 fora=(o-vec2(0.,.6))/max(r,.01); float deita=uAnel*(exp(-f*f*.5)*1.5+(f<0.?exp(f*.22)*.7:0.)); float w=sin(uT*1.1+o.x*.6+o.y*.4+s*2.)*.12+sin(uT*2.3+s*9.)*.04;
      vec2 dob=vec2(z,-c)*.35*(s-.5)+vec2(w,w*.4)+fora*deita; float cai=length(dob); q.xz+=dob*k*k*a.z; q.y+=k*a.z*(1.-min(.8,cai*.45)*k); q+=vec3(o.x,monte(o),o.y); p=q; gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`,
    fragmentShader: `varying vec3 p; varying float k; varying float s; ${LUZES} ${FUNDO} void main(){ vec3 cor=mix(vec3(.020,.032,.028),vec3(.13,.175,.13),k*k)*(.7+.6*s); vec3 c=cor*luzes(p,.5+k)*2.4; gl_FragColor=vec4(longe(c,distance(p,cameraPosition)),1.); }` })); grama.frustumCulled = false; cena.add(grama);

  // névoa em folhas largas, entre a guardiã, a lua e a câmera
  const nev = []; for (const [x, y, z, w, h, f, v] of [[0, 3.6, -16, 60, 13, 1, .01], [4, 2.4, -7, 44, 8, .8, -.014], [0, 1.1, -1.6, 26, 4.2, .85, .018], [-1, .75, 1.7, 20, 2.7, .6, -.02], [2, .7, 6, 24, 2.4, .42, .025]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...u, uF: { value: f }, uV: { value: v } }, vertexShader: 'varying vec2 v; varying vec3 p; void main(){ v=uv; vec4 q=modelMatrix*vec4(position,1.); p=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `varying vec2 v; varying vec3 p; uniform float uF,uV,uNevoa; ${LUZES}
    void main(){ float a=texture2D(uN,vec2(p.x*.028+uT*uV,p.y*.06+uT*.004)).r*.6+texture2D(uN,vec2(p.x*.061-uT*uV*.7,p.y*.11-uT*.006)+.3).g*.5; float m=smoothstep(.34,.92,a)*smoothstep(.02,.3,v.y)*pow(max(1.-v.y,0.),1.25)*smoothstep(0.,.22,v.x)*smoothstep(1.,.78,v.x)*smoothstep(1.,4.5,distance(p,cameraPosition)); gl_FragColor=vec4(luzes(p,.8)*vec3(.30,.36,.36)*1.1,m*uF*uNevoa); }` })); m.position.set(x, h / 2 - .15, z); m.renderOrder = z; cena.add(m); nev.push(m); }

  // partículas: sobem devagar, são levadas pela onda e voltam formando as letras
  const P = 700, geo = new T.BufferGeometry(), po = new Float32Array(P * 3), se = new Float32Array(P * 4), al = new Float32Array(P * 3); for (let i = 0; i < P; i++) { const a = R() * 6.283, r = 1.2 + Math.sqrt(R()) * 10; po.set([Math.cos(a) * r, R() * 9, Math.sin(a) * r * .8 + 1.5], i * 3); se.set([R(), R(), R(), R()], i * 4); }
  geo.setAttribute('position', new T.BufferAttribute(po, 3)); geo.setAttribute('s', new T.BufferAttribute(se, 4)); geo.setAttribute('alvo', new T.BufferAttribute(al, 3)); const up = { ...u, uPo: { value: 0 }, uEmp: { value: 0 }, uJunta: { value: 0 }, uPx: { value: 1 }, uSolta: { value: 0 }, uCam: { value: new T.Matrix4() }, uCi: { value: new T.Matrix4() } };
  const poeira = new T.Points(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: up, vertexShader: `attribute vec4 s; attribute vec3 alvo; uniform float uT,uPo,uEmp,uJunta,uPx,uSolta,uJoia,uCetro; uniform mat4 uCam,uCi; varying float f; varying float q;
    void main(){ q=s.w; vec3 p=position; p.y=mod(p.y+uT*(.10+.22*s.y),9.); p.x+=sin(uT*.31+s.x*30.)*.55; p.z+=cos(uT*.27+s.y*30.)*.55; float haste=step(.945,s.z); if(haste>.5){ float h=(s.z-.945)*18.; p=(uCi*vec4(0.,-1.1+h*1.9,0.,1.)).xyz+vec3(sin(s.x*40.+uT*.6),sin(s.y*50.+uT*.8),cos(s.x*40.+uT*.6))*(.10+uSolta*(.35+s.y*.6)); }
      vec2 d=p.xz-vec2(0.,.6); float r=max(length(d),.4); p.xz+=d/r*uEmp*(3.5+4.*s.x)*exp(-r*.05); p.y+=uEmp*(s.y-.2)*2.2;
      float k=clamp(uJunta*1.7-s.x*.7,0.,1.); k=k*k*(3.-2.*k); vec3 al=(uCam*vec4(alvo,1.)).xyz; float g=sin(k*3.1416); p=mix(p,al,k)+(uCam*vec4(sin(s.y*20.+k*5.),cos(s.z*20.+k*4.),0.,0.)).xyz*g*.28;
      vec4 m=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float pis=.55+.45*sin(uT*(1.+2.*s.y)+s.x*60.); float vis=step(s.w,uPo)*smoothstep(0.,.8,p.y+k)*mix(smoothstep(9.,7.,p.y),1.,k); f=vis*mix(pis*(.35+.65*s.z)*mix(1.,min(1.,uCetro*1.6)*.8,haste),.6,k); gl_PointSize=uPx*mix((.028+.05*s.z*s.z)*(1.-.62*haste)/-m.z*2.,.0075/-m.z*3.,k)*(1.+uEmp*.5)+1.; }`,
    fragmentShader: 'uniform vec3 uCor; varying float f; varying float q; void main(){ vec2 p=gl_PointCoord-.5; float d=dot(p,p)*4.; if(d>1.||f<.01) discard; float a=exp(-d*3.5)*(1.-d); vec3 c=mix(uCor,vec3(1.,.86,.55),smoothstep(.55,.8,q)); gl_FragColor=vec4(mix(c,vec3(1.),exp(-d*14.)*.5)*a*f*1.5,1.); }' })); poeira.frustumCulled = false; poeira.renderOrder = 20; cena.add(poeira);
  const ld = new T.Vector3(), cima = new T.Vector3(0, 1, 0);
  return { u, up, N, ceu, grama, geo, move(cam, luaX, luaY) { ceu.position.copy(cam.position); ld.set(luaX, luaY, LUA[2]).sub(cam.position).normalize(); u.uLd.value.copy(ld); u.uLx.value.crossVectors(ld, cima).normalize(); u.uLy.value.crossVectors(u.uLx.value, ld); up.uCam.value.copy(cam.matrixWorld); } };
}
