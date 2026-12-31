// A espuma das quedas d'água: borbulhas brancas que fervem no pé da queda e respingos que saltam e caem.
import * as T from 'three';
import { dado } from './terreno.js';
import { LUZ } from './ceu.js';
import { U } from './blocos.js';
import { CAMADA } from '../efeitos.js';
const FIM = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// queda: { x, y, z: onde a água bate; dx, dz: para onde ela corre; larg }
export function criaEspuma({ x, y, z, dx, dz, larg, alto = 0, so = [64, 84, 18] }) {
  const r = dado(Math.round(x * 91 + z * 37) + 500), l = []; const e0 = alto || so[0] > 30 ? 1 : .5; for (let i = 0; i < so[0]; i++) l.push(r() * 2 - 1, r(), 0, (.05 + r() * .10) * (e0 < 1 ? .42 : 1)); for (let i = 0; i < so[1]; i++) l.push(r() * 2 - 1, r(), 1, .005 + r() ** 2 * .015); for (let i = 0; i < so[2]; i++) l.push(r() * 2 - 1, r(), 2, (.22 + r() * .26) * e0); if (alto) for (let i = 0; i < 96; i++) l.push(r() * 2 - 1, r(), 3, .0035 + r() ** 2 * .008);
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(l), 4)); g.instanceCount = l.length / 4; g.boundingSphere = new T.Sphere(new T.Vector3(0, .3 + alto / 2, 0), 1.6 + alto / 2);
  const cria = u => new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: !u, defines: u ? { FUNDO: 1 } : {}, uniforms: { ...(u && { tProf: u.tProf, px: u.px }), uT: U.uT, dir: { value: new T.Vector2(dx, dz) }, larg: { value: larg }, alto: { value: alto } },
    vertexShader: `attribute vec4 aB; uniform float uT,larg,alto; uniform vec2 dir; varying vec2 u; varying float a,s,tipo; void main(){ u=position.xy; s=aB.y; tipo=aB.z; vec2 l=vec2(-dir.y,dir.x); vec3 p; vec2 e=vec2(aB.w); float ang=0.;
      if(tipo>2.5){ float d=.62+.2*fract(aB.y*13.),k=fract(uT/d+aB.y*23.); p.xz=l*aB.x*larg*(1.02+.22*k)+dir*(.06+(fract(aB.y*7.)-.38)*1.25*pow(k,.8)-.16*(1.-k)); p.y=alto*(1.-k*k)*(.92+.08*fract(aB.y*3.)); a=smoothstep(.15,.4,k)*.62; e.y*=1.+k*1.7; }
      else if(tipo>1.5){ float k=fract(uT*.33+aB.y*9.); p.xz=l*aB.x*larg*1.35+dir*((fract(aB.y*19.)-.35)*.8+k*.45); p.y=.10+k*.62; e*=.7+k; a=smoothstep(0.,.25,k)*(1.-k)*.20; }
      else if(tipo<.5){ float k=fract(uT*(.55+aB.y*.5)+aB.y*17.); p.xz=l*aB.x*larg*(1.+k*.25)+dir*((fract(aB.y*31.)-.42)*.95+k*k*.42); p.y=.015+.05*sin(k*3.14)*(.4+fract(aB.y*7.)); e*=.55+.75*k; a=smoothstep(0.,.12,k)*pow(1.-k,.8); ang=aB.y*40.+k; }
      else { float vy=.75+1.25*fract(aB.y*3.),d=.42+.35*fract(aB.y*13.),t=fract(uT/d+aB.y*23.)*d; vec2 v=dir*(.25+.95*fract(aB.y*5.))+l*(fract(aB.y*41.)-.5)*1.3; float golpe=.5+.5*sin(floor(uT/d+aB.y*23.)*2.4+aB.y*9.); vy*=.62+.62*golpe; p.xz=l*aB.x*larg+v*t; p.y=vy*t-4.6*t*t+.02; a=step(0.,p.y)*.9; e.y*=1.+abs(vy-9.2*t)*.55; }
      vec4 q=modelViewMatrix*vec4(p,1.); mat2 m=mat2(cos(ang),sin(ang),-sin(ang),cos(ang)); q.xy+=m*position.xy*e; a*=1.-smoothstep(22.,34.,-q.z); gl_Position=projectionMatrix*q; }`,
    fragmentShader: `varying vec2 u; varying float a,s,tipo; ${u ? 'uniform sampler2D tProf; uniform vec2 px;' : ''} float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      float cel(vec2 p){ vec2 i=floor(p),f=fract(p); float m=1.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y); m=min(m,length(g+vec2(h(i+g),h(i+g+7.3))-f)); } return m; }
      void main(){
      #ifdef FUNDO
        if(texture2D(tProf,gl_FragCoord.xy*px).r<gl_FragCoord.z) discard;
      #endif
        float d=length(u); if(d>1.) discard; vec3 c=vec3(.72,.81,.84); float q;
        if(tipo<.5){ float b=cel(u*1.9+s*50.); q=smoothstep(1.05,.30,d+b*.30)*(.62+.38*smoothstep(.75,.15,b)); c*=.78+.34*smoothstep(.5,.08,b)+.10*u.y; } else if(tipo>1.5&&tipo<2.5) q=pow(1.-d,1.4); else q=smoothstep(1.,.3,d);
        gl_FragColor=vec4(c,q*a*.85);\n${FIM}}` });
  const m = new T.Mesh(g, cria(null)); m.position.set(x, y, z); m.renderOrder = 3; m.userData = { solto: 1, alcance: 34, criaRica: cria }; return m;
}

// As pedras que saem da parede e partem a água: altura na queda (0 a 1), lado (-1 a 1) e tamanho.
const PEDRAS = [[{ des: .50, b: .46, r: .24 }], [{ des: .44, b: -.52, r: .26 }, { des: .72, b: .34, r: .20 }]];
// O relógio da água nunca anda igual, cada coluna tem seu atraso e as ondas descem em grupos desiguais, umas fortes, outras fracas.
const ONDAS = `float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float ru(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      float relogio(){ return uT+.22*sin(uT*.61)+.10*sin(uT*1.47+1.3); } float atraso(float b){ return .11*sin(b*2.3+uT*.37)+.06*sin(b*5.1-uT*.53); }
      float vaga(float b,float t,float q){ /* q: largura da frente da onda; a forma usa uma larga, o desenho uma fina */ float s=t*2.7-.35*b*b+ru(vec2(b*1.5+4.,t*1.1))*1.35,f=fract(s),i=floor(s); return (.30+.70*h(vec2(i,3.)))*(.55+.45*ru(vec2(b*2.4+i*7.,t*2.)))*pow(f,1.7)*smoothstep(1.,q,f)*1.5; }`;

// A correnteza: a água corre rasa pelo riacho e, na queda, vira um montante: um corpo grosso que engorda ao cair,
// cercado de jorros que saltam a distâncias diferentes (é o que dá volume a quem olha de lado) e de fios que se quebram em gotas.
// Cada ponto guarda o TEMPO que a água leva até ali; como ela acelera ao cair, o desenho estica e apressa sozinho.
export function criaCorrente(pontos, pocoY, pocoZ) {
  // caminho medido de 5 em 5 cm, para a queda ter pontos suficientes
  const P = [], A = new T.Vector3(), B = new T.Vector3(); let resto = 0; for (let i = 1; i < pontos.length; i++) { const a = pontos[i - 1], b = pontos[i], l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), f = (c, t) => a[c] + (b[c] - a[c]) * t; for (; resto < l; resto += .05) { const t = resto / l; P.push({ x: f('x', t), y: f('y', t), z: f('z', t), tx: f('tx', t), tz: f('tz', t), bate: f('bate', t), larg: f('larg', t) }); } resto -= l; }
  const n = P.length, lados = 48, p = [], nn = [], tg = [], u = [], q = [], id = []; let v = .55, tempo = 0, nq = 0; const batidas = [];
  P.forEach((a, i) => { const b = P[Math.min(n - 1, i + 1)], c = P[Math.max(0, i - 1)]; A.set(b.x - c.x, b.y - c.y, b.z - c.z).normalize(); a.d0 = A.clone(); }); P.forEach((a, i) => { A.set(0, 0, 0); for (let k = -4; k <= 4; k++) A.addScaledVector(P[Math.min(n - 1, Math.max(0, i + k))].d0, 5 - Math.abs(k)); a.d = A.clone().normalize(); a.cai = Math.min(1, Math.max(0, (-a.d.y - .3) / .5)); }); /* direção alisada: sem isso a queda sai em degraus */ for (let i = 0; i < n;) { if (P[i].cai < .1) { P[i++].des = 0; continue; } let j = i; while (j < n && P[j].cai >= .1) j++; for (let k = i; k < j; k++) P[k].des = (k - i) / Math.max(1, j - i - 1); if (j - i > 6) { const l = PEDRAS[nq++ % PEDRAS.length]; for (let k = i; k < j; k++) P[k].pedras = l; for (const o of l) { const a = P[i + Math.round(o.des * (j - i - 1))], hz = Math.hypot(a.tx, a.tz) || 1; batidas.push({ x: a.x + a.tz * a.larg * o.b, y: a.y, z: a.z - a.tx * a.larg * o.b, dx: a.tx / hz, dz: a.tz / hz, r: o.r }); } } i = j; }
  P.forEach((a, i) => { if (i) { const b = P[i - 1], cai = Math.max(0, b.y - a.y); v = a.cai > .1 ? Math.min(3.6, Math.sqrt(v * v + 2 * 3.4 * cai)) : v + (.55 - v) * .16; tempo += .05 / v; } B.set(0, 1, 0).addScaledVector(a.d, -a.d.y).normalize(); a.b = B.clone(); a.t = tempo; }); P.forEach((a, i) => { let s = 0; for (let k = -3; k <= 13; k++) s += P[Math.min(n - 1, Math.max(0, i + k))].cai; a.vol = Math.max(a.cai, s / 17); }); // o corpo começa a engrossar já antes da beira
  // contorno do corpo em passos iguais, para o desenho não esticar nas laterais
  const BL = []; { const M = 400, L = [0], q = i => { const b = -Math.cos(i / M * Math.PI); return [b * .62, Math.sqrt(Math.max(0, 1 - b ** 4)) * .3, b]; }; for (let i = 1; i <= M; i++) { const a = q(i - 1), b = q(i); L.push(L[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } for (let s = 0, i = 0; s <= lados; s++) { while (i < M && L[i] < L[M] * s / lados - 1e-9) i++; BL.push(q(i)[2]); } }
  const zz = [], pp = [], ponto = (a, x, y, z, ux, k) => { const b = k[1] < 2 ? k[0] : ux * 2 - 1; let im = 0, ra = 0, dl = 0; if (a.cai > .1) for (const o of a.pedras || []) { const d = a.des - o.des, u = (b - o.b) / o.r, i = Math.exp(-((d / .055) ** 2) - u * u * .8), s = d > -.05 ? Math.min(1, (d + .05) / .06) * Math.exp(-Math.max(0, d) * 7) * Math.exp(-((u / (1.05 - Math.max(0, d) * .5)) ** 2)) : 0; im = Math.max(im, i); ra = Math.max(ra, s); dl += Math.sign(u) * Math.min(1, Math.abs(u) * 2) * Math.exp(-u * u * .5) * (d > -.05 ? Math.min(1, (d + .05) / .1) * Math.exp(-Math.max(0, d) * 2.4) : 0) * o.r; } pp.push(im, ra, dl); p.push(x, y, z); nn.push(a.b.x, a.b.y, a.b.z); tg.push(a.d.x, a.d.y, a.d.z); u.push(ux, a.t); q.push(a.cai, a.bate, a.des); zz.push(...k); };
  for (const lado of [1, 0]) { let antes = -1; P.forEach(a => { if (lado && a.vol < .02) { antes = -1; return; } const k0 = p.length / 3; for (let s = 0; s <= lados; s++) { const b = BL[s], w = a.larg * b; ponto(a, a.x + a.tz * w, a.y, a.z - a.tx * w, .5 + .5 * b + (s / lados - .5 - .5 * b) * a.cai, [b, lado, a.vol]); if (antes >= 0 && s) { const e = k0 + s, f = antes + s; id.push(f - 1, f, e - 1, f, e, e - 1); } } antes = k0; }); }
  { const R = dado(4711), quedas = []; for (let i = 0; i < n;) { if (P[i].cai < .1) { i++; continue; } let j = i; while (j < n && P[j].cai >= .1) j++; if (j - i > 6) quedas.push([i, j]); i = j; }
    for (const [i, j] of quedas) for (let c = 0; c < 24; c++) { const b0 = c < 8 ? (c * 5 % 8 + .5) / 8 * 1.6 - .8 + (R() - .5) * .22 : (c - 7.5) / 16 * 1.56 - .78 + (R() - .5) * .16, sem = c < 8 ? R() * .5 : .5 + R() * .5, /* até .5: jorro grosso; depois: fio */ k0 = p.length / 3; for (let k = i; k < j; k++) { const a = P[k], w = a.larg * b0; for (let s = 0; s < 3; s++) ponto(a, a.x + a.tz * w, a.y, a.z - a.tx * w, .5 + .5 * b0 + (s - 1) * (c < 8 ? .055 : .012), [s - 1, 2, sem]); if (k > i) for (let s = 1; s < 3; s++) { const e = k0 + (k - i) * 3 + s, f = e - 3; id.push(f - 1, f, e - 1, f, e, e - 1); } } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('aD', new T.Float32BufferAttribute(tg, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('q', new T.Float32BufferAttribute(q, 3)); g.setAttribute('aZ', new T.Float32BufferAttribute(zz, 3)); g.setAttribute('aP', new T.Float32BufferAttribute(pp, 3)); g.setIndex(id); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()); g.translate(-c.x, -c.y, -c.z); g.computeBoundingSphere();
  const cria = u => new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: !u, side: T.DoubleSide, defines: u ? { RICA: 1 } : {}, uniforms: { ...(u && { tCor: u.tCor, tProf: u.tProf, px: u.px }), uT: U.uT, uSolD: LUZ.uSolD, uNev: LUZ.uNev, uDen: LUZ.uDen, uPoco: { value: new T.Vector2(pocoY, pocoZ) } },
    vertexShader: `attribute vec3 q,aD,aZ,aP; uniform float uT; varying vec2 u; varying vec3 k,w,nn,dd,z,pd; ${ONDAS} void main(){ u=uv; k=q; dd=aD; z=aZ; pd=aP; vec3 S=normalize(-cross(aD,normal)),p=position,fr=normalize(mix(normal,vec3(aD.x,0.,aD.z)/max(length(aD.xz),.05),smoothstep(.02,.30,q.z)*step(.001,q.x))); /* na queda a grossura é para a frente, não para cima */ float cai=smoothstep(.0,.9,q.x),des=q.z,bl=aZ.y<1.5?aZ.x:uv.x*2.-1.,t=uv.y-relogio()+atraso(bl)*cai,vg=vaga(bl,t,.45)*cai; p+=S*cai*aP.z*.34+fr*cai*aP.x*.13;
      if(aZ.y<1.5){ float b=aZ.x,c=sqrt(max(0.,1.-b*b*b*b)),s=1.-2.*aZ.y,vol=smoothstep(0.,.95,aZ.z); // corpo: grosso, com nós de água que descem
        float corpo=mix(.12,.30,pow(des,.65))*(.68+.74*vg+.12*sin(b*4.+t*2.2))*(aZ.y>.5?.85:1.)*(1.-.45*aP.y);
        p+=fr*s*c*corpo*vol+S*cai*(.045*(ru(vec2(t*2.1,b*.8))-.5)+b*(.02+.09*des+.16*(ru(vec2(t*2.7+9.,b*.6))-.5)*(.3+des))); nn=normalize(mix(normal,fr*s*c+S*b*b*b*.9,vol)); }
      else { float e=aZ.z,gr=step(e,.5),f1=fract(e*13.1),r=mix((.007+.017*pow(fract(e*7.3),2.))*mix(1.1,.75,des)*(.85+.3*sin(t*31.+e*40.)),(.045+.055*fract(e*7.3))*mix(.7,1.25,des)*(1.+.22*sin(t*11.+e*40.)+.14*sin(t*23.+e*70.)),gr)*cai; /* fita arredondada, sempre virada para quem olha */ // jorros grossos e fios, cada um com o seu salto
        float salto=f1<.24?-.10-.26*pow(des,.8):.08+(.10+.50*f1)*pow(des,.75); p+=fr*cai*(salto*(.75+.7*vg))+S*cai*(.16*(ru(vec2(t*2.3,e*40.))-.5)*(.25+des)+(fract(e*17.)-.5)*.16*des); vec3 v=normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz),l=normalize(cross(aD,v)); p+=l*aZ.x*r*mix(1.,1.3,gr); nn=l*aZ.x+v*(1.05-abs(aZ.x)); }
      w=(modelMatrix*vec4(p,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying vec2 u; varying vec3 k,w,nn,dd,z,pd; uniform float uT,uDen; uniform vec3 uSolD,uNev; uniform vec2 uPoco; ${ONDAS}
      #ifdef RICA
        uniform sampler2D tCor,tProf; uniform vec2 px;
      #endif
      #define n ru
      float torce; // a altura da lâmina: ondas largas, cordões e fios finos, cada um no seu passo
      float onda(float x,float t){ x+=torce; return n(vec2(x*5.,t*3.2))*.50+n(vec2(x*13.+3.,t*4.4-uT*.35))*.32+n(vec2(x*31.+9.,t*6.-uT*.8))*.18; }
      void main(){ vec2 tela=gl_FragCoord.xy;
      #ifdef RICA
        tela*=px; if(texture2D(tProf,tela).r<gl_FragCoord.z) discard;
      #endif
        float cai=k.x,des=k.z,x=u.x; bool fita=z.y>1.5; float bl=fita?x*2.-1.:z.x,bo=fita?0.:abs(z.x),grosso=fita?step(z.z,.5):0.,t=u.y-relogio()+atraso(bl)*cai; torce=(n(vec2(x*2.5,t*1.6))-.5)*mix(.16,.30,cai);
        float a=onda(x,t),ax=onda(x+.012,t),at=onda(x,t+.05),bq=bl+(a-.5)*.22,vg=vaga(bq,t,.82)*cai,vt=vaga(bq,t+.04,.82)*cai; vec3 N=normalize(nn),D=normalize(dd),L=cross(D,N),V=cameraPosition-w,sol=uSolD; float dist=length(V); V/=dist; if(dot(N,V)<0.) N=-N;
        float raso=smoothstep(.02,.40,dot(N,V)); vec3 M=normalize(N-(L*(ax-a)*mix(5.,4.6,cai)+D*((at-a)*mix(1.6,2.,cai)+(vt-vg)*2.6))*mix(.25,1.,raso)); float nv=max(dot(M,V),0.),fr=.04+.62*pow(1.-nv,3.2); vec3 R=reflect(-V,M),ceu=mix(vec3(.62,.60,.46),vec3(.42,.58,.70),clamp(R.y*.8+.3,0.,1.));
        float fio=n(vec2((x+torce)*30.,t*3.4))*.55+n(vec2((x-torce)*63.,t*5.6))*.45,esp=fita?.05+.10*grosso:mix(.06,sqrt(max(0.,1.-bo*bo*bo*bo))*mix(.10,.30,des)*(.40+1.5*vg)+a*.05,cai); // esp: quanta água há na frente
        // o branco nasce na crista das ondas, no pé, na beira e onde a água bate na pedra; o resto é vidro
        float crista=smoothstep(.26,.66,vg+(fio-.5)*.42+(a-.5)*.34),branco=cai*crista*mix(.55,.92,des); branco=max(branco,cai*smoothstep(.74,1.06,des+(a-.5)*.7+(fio-.5)*.4)*(.35+.55*fio)); branco=max(branco,cai*smoothstep(.66,.84,fio*.7+a*.3)*(.14+.40*des));
        branco=max(branco,(1.-cai)*k.y*smoothstep(.42,.80,n(vec2(x*12.,t*7.))*.55+n(vec2(x*27.,t*13.))*.2+k.y*.35)*.9); branco=max(branco,cai*smoothstep(.72,1.02,bo+(a-.5)*.6)*(.06+.40*fio)*(.3+.7*des)); branco=max(branco,cai*smoothstep(.25,.75,pd.x*1.1+(fio-.5)*.6)*.85); branco=max(branco,cai*smoothstep(.15,.5,pd.y)*smoothstep(.85,.45,pd.y)*smoothstep(.35,.65,fio)*.7);
        if(fita) branco=max(branco,mix(.06+.50*des,(.06+.45*des)*(.4+.9*fio),grosso));
        float luz=clamp(dot(M,sol)*.5+.55,0.,1.); vec3 alvo=mix(vec3(.40,.50,.53),vec3(.84,.89,.88),clamp(luz*.75+(fio-.5)*.5+(a-.5)*.3,0.,1.));
        float brilho=pow(max(dot(R,sol),0.),70.)*mix(.55,1.3,cai)+cai*smoothstep(.45,1.,vg)*smoothstep(.55,.8,a)*.16,contra=cai*pow(max(dot(-V,sol),0.),3.)*smoothstep(.02,.25,esp)*.22; vec3 cor; float al=1.-smoothstep(.80,1.,bo+(a-.5)*.42*(.35+cai))*(1.-cai); al*=1.-smoothstep(.36,.66,n(vec2(x*9.+z.x*2.,t*5.)))*pow(bo,3.)*cai*(.45+.55*des); /* a beira se desfaz */
        if(fita) al*=smoothstep(.10,.32,cai)*smoothstep(-.04,.10,mix(n(vec2(z.z*37.,t*15.)),n(vec2(x*19.+z.z*37.,t*6.))+.12,grosso)-mix(-.1,mix(.62,.50,grosso),des*mix(1.,des,grosso)))*smoothstep(1.,mix(.45,.25,grosso),abs(z.x))*mix(.78,.60,grosso)*(1.-.9*pd.y); /* o cordão se parte em gotas */
        else { al*=mix(1.,smoothstep(.04,.42,mix(abs(dot(normalize(cross(dFdx(w),dFdy(w))),V)),abs(dot(N,V)),.65)),cai)*(1.-.92*smoothstep(.84,1.,des)*step(.001,cai)); al*=1.-cai*(1.-branco)*smoothstep(.34,.06,vg+a*.35)*smoothstep(.15,.7,des)*.55; /* entre uma onda e outra a água rasga */ al*=1.-cai*smoothstep(.35,.95,pd.y+(a-.5)*.5)*.70; /* atrás da pedra fica seco */ } if(w.y<uPoco.x+.30) al*=smoothstep(uPoco.x-.01,uPoco.x+.09,w.y)*smoothstep(.02,.30,cai); /* some dentro da espuma, sem virar placa */
      #ifdef RICA
        vec3 m=(viewMatrix*vec4(M-N,0.)).xyz; vec2 q=clamp(tela+m.xy*mix(.030,.055,cai)*(.5+esp*3.)/(1.+dist*.16),vec2(.002),vec2(.998)); if(texture2D(tProf,q).r<gl_FragCoord.z) q=tela; vec3 f=texture2D(tCor,q).rgb*mix(vec3(.74,.84,.82),vec3(.92,.97,.96)*exp(-esp*vec3(2.9,1.35,1.30)),cai)+mix(vec3(.006,.022,.024),vec3(.040,.085,.090)*(1.-exp(-esp*4.5)),cai); // a pedra atrás, dobrada; quanto mais água, mais verde-azulada
        vec3 rv=(viewMatrix*vec4(R,0.)).xyz; vec2 e=clamp(tela+rv.xy*vec2(.20,.28),vec2(.01),vec2(.99)); ceu=mix(ceu,texture2D(tCor,e).rgb*1.1+.03,.62); /* o que está em volta aparece na água */
        cor=mix(f,ceu,fr*.85)+vec3(1.,.93,.78)*(brilho+contra); cor=mix(cor,alvo,branco); cor=mix(cor,uNev,1.-exp(-pow(dist*uDen,2.)));
      #else
        cor=mix(vec3(.10,.22,.22),ceu,.25+fr*.6)+brilho+contra; cor=mix(cor,alvo,branco); al*=mix(mix(.34,.30+esp*.6,cai)+fr*.5,.92,branco);
      #endif
        if(al<.02) discard; gl_FragColor=vec4(cor*al,al);
      #ifndef RICA
        gl_FragColor.rgb/=al;\n${FIM} gl_FragColor.rgb*=al;
      #endif
      }` });
  const m = new T.Mesh(g, cria(null)); m.position.copy(c); m.renderOrder = 1; m.userData = { solto: 1, alcance: 60, criaRica: cria }; const noEspelho = new T.Mesh(g, m.material); noEspelho.position.copy(c); noEspelho.userData.solto = 1; noEspelho.layers.set(CAMADA.espelho); return [m, noEspelho, batidas];
}
