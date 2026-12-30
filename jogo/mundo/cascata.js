// A espuma das quedas d'água: borbulhas brancas que fervem no pé da queda e respingos que saltam e caem.
import * as T from 'three';
import { dado } from './terreno.js';
import { U } from './blocos.js';
import { CAMADA } from '../efeitos.js';
const FIM = '#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';
// queda: { x, y, z: onde a água bate; dx, dz: para onde ela corre; larg }
export function criaEspuma({ x, y, z, dx, dz, larg, alto = 0 }) {
  const r = dado(Math.round(x * 91 + z * 37) + 500), l = []; for (let i = 0; i < 34; i++) l.push(r() * 2 - 1, r(), 0, .055 + r() * .085); for (let i = 0; i < 84; i++) l.push(r() * 2 - 1, r(), 1, .006 + r() ** 2 * .016); for (let i = 0; i < 9; i++) l.push(r() * 2 - 1, r(), 2, .16 + r() * .16); if (alto) for (let i = 0; i < 44; i++) l.push(r() * 2 - 1, r(), 3, .006 + r() * .010);
  const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('aB', new T.InstancedBufferAttribute(new Float32Array(l), 4)); g.instanceCount = l.length / 4; g.boundingSphere = new T.Sphere(new T.Vector3(0, .3 + alto / 2, 0), 1.6 + alto / 2);
  const cria = u => new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: !u, defines: u ? { FUNDO: 1 } : {}, uniforms: { ...(u && { tProf: u.tProf, px: u.px }), uT: U.uT, dir: { value: new T.Vector2(dx, dz) }, larg: { value: larg }, alto: { value: alto } },
    vertexShader: `attribute vec4 aB; uniform float uT,larg,alto; uniform vec2 dir; varying vec2 u; varying float a,s,tipo; void main(){ u=position.xy; s=aB.y; tipo=aB.z; vec2 l=vec2(-dir.y,dir.x); vec3 p; vec2 e=vec2(aB.w); float ang=0.;
      if(tipo>2.5){ float d=.62+.2*fract(aB.y*13.),k=fract(uT/d+aB.y*23.); p.xz=l*aB.x*larg*(1.02+.22*k)+dir*(.10+(fract(aB.y*7.)-.35)*.42*k-.16*(1.-k)); p.y=alto*(1.-k*k)*(.92+.08*fract(aB.y*3.)); a=smoothstep(.15,.4,k)*.8; e.y*=1.+k*2.6; }
      else if(tipo>1.5){ float k=fract(uT*.33+aB.y*9.); p.xz=l*aB.x*larg*1.2+dir*(.10+k*.45); p.y=.10+k*.42; e*=.7+k; a=smoothstep(0.,.25,k)*(1.-k)*.20; }
      else if(tipo<.5){ float k=fract(uT*(.55+aB.y*.5)+aB.y*17.); p.xz=l*aB.x*larg*(1.+k*.25)+dir*((fract(aB.y*31.)-.45)*.26+k*k*.42); p.y=.015+.05*sin(k*3.14)*(.4+fract(aB.y*7.)); e*=.55+.75*k; a=smoothstep(0.,.12,k)*pow(1.-k,.8); ang=aB.y*40.+k; }
      else { float d=.42+.35*fract(aB.y*13.),t=fract(uT/d+aB.y*23.)*d; vec2 v=dir*(.25+.95*fract(aB.y*5.))+l*(fract(aB.y*41.)-.5)*1.3; float vy=.75+1.25*fract(aB.y*3.); p.xz=l*aB.x*larg+v*t; p.y=vy*t-4.6*t*t+.02; a=step(0.,p.y)*.9; e.y*=1.+abs(vy-9.2*t)*.55; }
      vec4 q=modelViewMatrix*vec4(p,1.); mat2 m=mat2(cos(ang),sin(ang),-sin(ang),cos(ang)); q.xy+=m*position.xy*e; a*=1.-smoothstep(22.,34.,-q.z); gl_Position=projectionMatrix*q; }`,
    fragmentShader: `varying vec2 u; varying float a,s,tipo; ${u ? 'uniform sampler2D tProf; uniform vec2 px;' : ''} float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }
      float cel(vec2 p){ vec2 i=floor(p),f=fract(p); float m=1.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y); m=min(m,length(g+vec2(h(i+g),h(i+g+7.3))-f)); } return m; }
      void main(){
      #ifdef FUNDO
        if(texture2D(tProf,gl_FragCoord.xy*px).r<gl_FragCoord.z) discard;
      #endif
        float d=length(u); if(d>1.) discard; vec3 c=vec3(.84,.93,.95); float q;
        if(tipo<.5){ float b=cel(u*2.6+s*50.); q=smoothstep(1.,.35,d+b*.35)*(.45+.55*smoothstep(.62,.18,b)); c*=.78+.34*smoothstep(.5,.08,b)+.10*u.y; } else if(tipo>1.5&&tipo<2.5) q=pow(1.-d,1.4); else q=smoothstep(1.,.3,d);
        gl_FragColor=vec4(c,q*a*.85);\n${FIM}}` });
  const m = new T.Mesh(g, cria(null)); m.position.set(x, y, z); m.renderOrder = 3; m.userData = { solto: 1, alcance: 34, criaRica: cria }; return m;
}

// A correnteza: a água corre rasa pelo riacho e, na queda, ganha corpo: frente e costas arredondadas, com cordões soltos que se quebram em gotas.
// Cada ponto guarda o TEMPO que a água leva até ali; como ela acelera ao cair, o desenho estica e apressa sozinho.
export function criaCorrente(pontos, pocoY, pocoZ) {
  // caminho medido de 5 em 5 cm, para a queda ter pontos suficientes
  const P = [], A = new T.Vector3(), B = new T.Vector3(); let resto = 0; for (let i = 1; i < pontos.length; i++) { const a = pontos[i - 1], b = pontos[i], l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), f = (c, t) => a[c] + (b[c] - a[c]) * t; for (; resto < l; resto += .05) { const t = resto / l; P.push({ x: f('x', t), y: f('y', t), z: f('z', t), tx: f('tx', t), tz: f('tz', t), bate: f('bate', t), larg: f('larg', t) }); } resto -= l; }
  const n = P.length, lados = 14, p = [], nn = [], tg = [], u = [], q = [], id = []; let v = .55, tempo = 0;
  P.forEach((a, i) => { const b = P[Math.min(n - 1, i + 1)], c = P[Math.max(0, i - 1)]; A.set(b.x - c.x, b.y - c.y, b.z - c.z).normalize(); a.d = A.clone(); a.cai = Math.min(1, Math.max(0, (-A.y - .3) / .5)); }); for (let i = 0; i < n;) { if (P[i].cai < .1) { P[i++].des = 0; continue; } let j = i; while (j < n && P[j].cai >= .1) j++; for (let k = i; k < j; k++) P[k].des = (k - i) / Math.max(1, j - i - 1); i = j; }
  P.forEach((a, i) => { if (i) { const b = P[i - 1], cai = Math.max(0, b.y - a.y); v = a.cai > .1 ? Math.min(3.6, Math.sqrt(v * v + 2 * 3.4 * cai)) : v + (.55 - v) * .16; tempo += .05 / v; } B.set(0, 1, 0).addScaledVector(a.d, -a.d.y).normalize(); a.b = B.clone(); a.t = tempo; });
  const zz = [], ponto = (a, x, y, z, ux, k) => { p.push(x, y, z); nn.push(a.b.x, a.b.y, a.b.z); tg.push(a.d.x, a.d.y, a.d.z); u.push(ux, a.t); q.push(a.cai, a.bate, a.des); zz.push(...k); };
  for (const lado of [1, 0]) { let antes = -1; P.forEach(a => { if (lado && a.cai < .02) { antes = -1; return; } const k0 = p.length / 3; for (let s = 0; s <= lados; s++) { const b = -Math.cos(s / lados * Math.PI), w = a.larg * b; ponto(a, a.x + a.tz * w, a.y, a.z - a.tx * w, .5 + .5 * b + (s / lados - .5 - .5 * b) * a.cai, [b, lado, 0]); if (antes >= 0 && s) { const e = k0 + s, f = antes + s; id.push(f - 1, f, e - 1, f, e, e - 1); } } antes = k0; }); }
  { const R = dado(4711), quedas = []; for (let i = 0; i < n;) { if (P[i].cai < .1) { i++; continue; } let j = i; while (j < n && P[j].cai >= .1) j++; if (j - i > 6) quedas.push([i, j]); i = j; }
    for (const [i, j] of quedas) for (let c = 0; c < 13; c++) { const b0 = (c + .5) / 13 * 1.76 - .88 + (R() - .5) * .16, sem = R(), k0 = p.length / 3; for (let k = i; k < j; k++) { const a = P[k], w = a.larg * b0; for (let s = 0; s <= 6; s++) ponto(a, a.x + a.tz * w, a.y, a.z - a.tx * w, .5 + .5 * b0 + s * .008, [s / 6 * 6.2832, 2, sem]); if (k > i) for (let s = 1; s <= 6; s++) { const e = k0 + (k - i) * 7 + s, f = e - 7; id.push(f - 1, f, e - 1, f, e, e - 1); } } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('aD', new T.Float32BufferAttribute(tg, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('q', new T.Float32BufferAttribute(q, 3)); g.setAttribute('aZ', new T.Float32BufferAttribute(zz, 3)); g.setIndex(id); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()); g.translate(-c.x, -c.y, -c.z); g.computeBoundingSphere();
  const cria = u => new T.ShaderMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, depthTest: !u, side: T.DoubleSide, defines: u ? { RICA: 1 } : {}, uniforms: { ...(u && { tCor: u.tCor, tProf: u.tProf, px: u.px }), uT: U.uT, uPoco: { value: new T.Vector2(pocoY, pocoZ) } },
    vertexShader: `attribute vec3 q,aD,aZ; uniform float uT; varying vec2 u; varying vec3 k,w,nn,dd,z; void main(){ u=uv; k=q; dd=aD; z=aZ; vec3 S=normalize(-cross(aD,normal)),p=position; float t=uv.y-uT,cai=smoothstep(.0,.9,q.x);
      if(aZ.y<1.5){ float b=aZ.x,c=sqrt(max(0.,1.-b*b)),s=1.-2.*aZ.y; // corpo: cheio no meio, com nós de água que descem
        float corpo=(.125+.045*sin(t*9.+b*3.)+.030*sin(t*19.-b*7.)+.045*sin(b*7.+t*2.6))*mix(.75,1.25,q.z)*(aZ.y>.5?.62:1.);
        p+=normal*s*c*corpo*cai+S*cai*(.030*sin(t*7.+b*2.)+b*(.035+.045*sin(t*5.3+b))*(.3+q.z)); nn=normalize(mix(normal,normal*s*c+S*b*.42,cai)); }
      else { float e=aZ.z,r=(.007+.017*pow(fract(e*7.3),2.))*mix(1.1,.75,q.z)*(.85+.3*sin(t*31.+e*40.))*cai; vec3 o=normal*cos(aZ.x)+S*sin(aZ.x); // cordão solto na frente
        p+=o*r+normal*cai*(.085+(.05+.20*fract(e*3.1))*pow(q.z,.7))+S*cai*(.035*sin(t*6.+e*30.)+(fract(e*17.)-.5)*.16*q.z); nn=o; }
      w=(modelMatrix*vec4(p,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying vec2 u; varying vec3 k,w,nn,dd,z; uniform float uT; uniform vec2 uPoco;
      #ifdef RICA
        uniform sampler2D tCor,tProf; uniform vec2 px;
      #endif
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
      float torce; // a altura da lâmina: ondas largas, cordões e fios finos, cada um no seu passo
      float onda(float x,float t){ x+=torce; return n(vec2(x*5.,t*3.2))*.50+n(vec2(x*13.+3.,t*4.4-uT*.35))*.32+n(vec2(x*31.+9.,t*6.-uT*.8))*.18; }
      void main(){ vec2 tela=gl_FragCoord.xy;
      #ifdef RICA
        tela*=px; if(texture2D(tProf,tela).r<gl_FragCoord.z) discard;
      #endif
        float cai=k.x,t=u.y-uT,x=u.x; torce=(n(vec2(x*2.5,t*1.6))-.5)*.16; float a=onda(x,t),ax=onda(x+.012,t),at=onda(x,t+.05); vec3 N=normalize(nn),D=normalize(dd),L=cross(D,N),V=cameraPosition-w; float dist=length(V); V/=dist; if(dot(N,V)<0.) N=-N;
        float raso=smoothstep(.02,.40,dot(N,V)); vec3 M=normalize(N-(L*(ax-a)*mix(5.,6.,cai)+D*(at-a)*mix(1.6,2.2,cai))*mix(.25,1.,raso)); /* rente à água os riscos somem */ float nv=max(dot(M,V),0.),fr=.04+.75*pow(1.-nv,3.); vec3 R=reflect(-V,M),ceu=mix(vec3(.62,.60,.46),vec3(.42,.58,.70),clamp(R.y*.8+.3,0.,1.));
        float des=k.z,fio=n(vec2((x+torce)*34.,t*2.6))*.55+n(vec2((x-torce)*71.,t*4.2-uT*.6))*.45; // riscos de ar presos na água
        float rasga=mix(.70,.34,des*des),branco=cai*smoothstep(rasga,rasga+.30,fio*.62+a*.38)*mix(.35,.92,des); // em cima quase vidro; embaixo se desfaz em branco
        branco=max(branco,(1.-cai)*k.y*smoothstep(.42,.80,n(vec2(x*12.,t*7.))*.55+n(vec2(x*27.,t*13.))*.2+k.y*.35)*.9); bool fita=z.y>1.5; float bo=fita?0.:abs(z.x); branco=max(branco,cai*smoothstep(.70,1.,bo+(a-.5)*.5)*(.10+.45*fio)*(.4+.6*des)); if(fita) branco=max(branco,.08+.50*des);
        float brilho=pow(max(dot(R,normalize(vec3(.5,.62,-.42))),0.),90.)*mix(.55,1.6,cai)+cai*smoothstep(.56,.80,a)*.17+cai*smoothstep(.62,.85,fio)*.07; vec3 cor; float al=1.-smoothstep(.80,1.,bo+(a-.5)*.42*(.35+cai))*(1.-cai); al*=1.-smoothstep(.40,.70,n(vec2(x*9.+z.x*2.,t*5.)))*pow(bo,3.)*cai*(.35+.6*des); /* a beira se desfaz */
        if(fita) al*=smoothstep(.10,.32,cai)*smoothstep(-.04,.10,n(vec2(z.z*37.,t*15.))-mix(-.1,.62,des))*smoothstep(.10,.75,abs(dot(N,V)))*.78; /* o cordão se parte em gotas */
        else al*=1.-.30*cai*(1.-branco); /* deixa ver a água de trás */ if(w.y<uPoco.x+.07) al*=smoothstep(uPoco.y+.70,uPoco.y+1.,w.z);
      #ifdef RICA
        vec3 m=(viewMatrix*vec4(M-N,0.)).xyz; vec2 q=clamp(tela+m.xy*mix(.030,.060,cai)/(1.+dist*.16),vec2(.002),vec2(.998)); if(texture2D(tProf,q).r<gl_FragCoord.z) q=tela; vec3 f=texture2D(tCor,q).rgb*mix(vec3(.74,.84,.82),vec3(.66,.80,.80),cai)+vec3(.006,.022,.024)*(1.+cai); // a pedra atrás, molhada e dobrada
        cor=mix(f,ceu,fr*.8)+vec3(1.,.93,.78)*brilho; cor=mix(cor,vec3(.80,.90,.92),branco); cor=mix(cor,vec3(.760,.672,.503),1.-exp(-pow(dist*.0062,2.)));
      #else
        cor=mix(vec3(.10,.22,.22),ceu,.25+fr*.6)+brilho; cor=mix(cor,vec3(.80,.90,.92),branco); al*=mix(mix(.34,.42,cai)+fr*.5,.92,branco);
      #endif
        if(al<.02) discard; gl_FragColor=vec4(cor*al,al);
      #ifndef RICA
        gl_FragColor.rgb/=al;\n${FIM} gl_FragColor.rgb*=al;
      #endif
      }` });
  const m = new T.Mesh(g, cria(null)); m.position.copy(c); m.renderOrder = 1; m.userData = { solto: 1, alcance: 60, criaRica: cria }; const noEspelho = new T.Mesh(g, m.material); noEspelho.position.copy(c); noEspelho.userData.solto = 1; noEspelho.layers.set(CAMADA.espelho); return [m, noEspelho];
}
