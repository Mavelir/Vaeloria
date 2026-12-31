// Água com refração (o fundo se dobra), reflexo planar, cor pela profundidade, espuma na margem e luz dançando no fundo.
import * as T from 'three';
import { U } from './mundo/blocos.js';
import { LUZ } from './mundo/ceu.js';
export const aguaRica = (u, { onda = 1, queda = null, clara = 1, luz = LUZ, renda = true, faisca = 2.2, espuma = 'vec3(.74,.82,.82)*(.66+.36*r(w.xz*13.-uTempo*.9)+.10*r(w.xz*37.+uTempo)),es*mix(.50,.74,r(w.xz*6.-uTempo*.8))' } = {}) => new T.ShaderMaterial({ uniforms: { ...u, uSolD: luz.uSolD, uCSol: luz.uCSol, uNev: luz.uNev, uDen: luz.uDen, uZen: luz.uZen, uEsp: { value: 0 }, uTempo: U.uT, uQueda: { value: queda || new T.Vector3(0, -999, 0) } }, defines: queda ? { QUEDA: 1 } : {}, side: T.DoubleSide, vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
  fragmentShader: `varying vec3 w; uniform sampler2D tCor,tProf,tEsp; uniform mat4 mEsp,iP,iV; uniform vec2 px; uniform float uEsp,uTempo; uniform vec3 uQueda,uSolD,uCSol,uNev,uZen; uniform float uDen;
    float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float r(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
    float cel(vec2 p){ vec2 i=floor(p),f=fract(p); float m=1.; for(int y=-1;y<2;y++) for(int x=-1;x<2;x++){ vec2 g=vec2(x,y); m=min(m,length(g+vec2(h(i+g),h(i+g+7.3))-f)); } return m; }
    float pe(vec2 p){ vec2 k=p-uQueda.xz; k.x=max(abs(k.x)-.50,0.); k.y=max(abs(k.y)-.22,0.); return length(k); } // distância até onde a queda bate
    float alt(vec2 p){ float t=uTempo; float o=r(p*1.1+vec2(t*.35,t*.2))*.55+r(p*2.7-vec2(t*.5,-t*.3))*.28+r(p*6.1+vec2(-t*.7,t*.6))*.12;
    #ifdef QUEDA
      float d=pe(p); o+=sin(d*15.-t*8.)*.22*smoothstep(2.4,.1,d)*smoothstep(0.,.15,d);
    #endif
      return o; }
    vec3 lugar(vec2 u,float z){ vec4 p=iP*vec4(vec3(u,z)*2.-1.,1.); return (iV*vec4(p.xyz/p.w,1.)).xyz; }
    void main(){ vec2 u=gl_FragCoord.xy*px; float z=texture2D(tProf,u).r; if(z<gl_FragCoord.z) discard; vec3 V=cameraPosition-w; float dist=length(V); V/=dist; float e=.05+dist*.004,a0=alt(w.xz),f=${onda.toFixed(2)}/(1.+dist*.035); vec3 n=normalize(vec3((a0-alt(w.xz+vec2(e,0.)))/e*.16*f,1.,(a0-alt(w.xz+vec2(0.,e)))/e*.16*f));
      vec3 c0=lugar(u,z); float g=distance(c0,w); vec2 q=u+n.xz*.10*min(g,1.5)/(1.+dist*.10); float zq=texture2D(tProf,q).r; if(zq<gl_FragCoord.z||q.y<0.||q.y>1.){ q=u; zq=z; } vec3 c1=lugar(q,zq); float prof=max(0.,w.y-c1.y); g=min(distance(c1,w),14.);
      vec3 fundo=texture2D(tCor,q).rgb; float ca=r(c1.xz*3.2+uTempo*.6)-r(c1.xz*3.2-uTempo*.5+7.); ca=pow(1.-abs(ca),14.); fundo*=1.+ca*1.1*exp(-prof*1.1)*smoothstep(.02,.2,prof);
      vec3 x=fundo*exp(-g*vec3(.62,.20,.17)*${clara.toFixed(2)})+vec3(.012,.135,.15)*(1.-exp(-g*.42*${clara.toFixed(2)})); float nv=max(dot(n,V),0.),fr=.10+.86*pow(1.-nv,2.3);
      vec3 R=reflect(-V,n),ceu=mix(uNev,uZen,pow(max(R.y,0.),.5)); if(uEsp>.001){ vec4 m=mEsp*vec4(w,1.); vec2 k=m.xy/m.w+n.xz*vec2(.12,.16); k=1.-abs(1.-abs(k)); /* na beirada da tela o reflexo dobra, sem faixa */ ceu=mix(ceu,texture2D(tEsp,clamp(k,.002,.998)).rgb,uEsp); }
      x=mix(x,ceu,fr); x+=pow(max(dot(R,uSolD),0.),420.)*uCSol*${faisca.toFixed(2)}*smoothstep(.52,.80,r(w.xz*21.+uTempo*1.3)); /* sol em faíscas, sem clarão */
      float es=${queda ? '.22' : '1.'}*smoothstep(${queda ? '.07' : renda ? '.10' : '.26'},.02,prof+(r(w.xz*5.+uTempo*.3)-.5)*${renda && !queda ? '.10' : '.16'})*(.45+.55*r(w.xz*9.-uTempo*.4))${renda && !queda ? '*smoothstep(.36,.66,r(w.xz*.9+uTempo*vec2(.10,-.07))*.65+r(w.xz*3.1-uTempo*.22)*.35)*(.25+.95*smoothstep(.42,.60,r(w.xz*8.-uTempo*.35)*.5+r(w.xz*21.+uTempo*.3)*.5))' : ''};
    #ifdef QUEDA
      float dq=pe(w.xz); if(dq<1.7){ vec2 fo=normalize(w.xz-uQueda.xz+vec2(0.,.001)); float co=smoothstep(1.45,.0,dq+(r(w.xz*3.+uTempo*.7)-.5)*.8+.10*sin(dq*9.-uTempo*4.6+r(w.xz*2.)*5.))*.90,c1=cel(w.xz*8.-fo*uTempo*1.1),c2=cel(w.xz*17.-fo*uTempo*1.7+3.),re=smoothstep(.22,.62,c1)*.6+smoothstep(.2,.6,c2)*.4; es=max(es,smoothstep(1.-co,1.32-co,re*.62+co*.42)); } /* espuma: cheia no pé da queda, rendada ao se afastar */
    #endif
      x=mix(x,${espuma}); float ne=1.-exp(-pow(dist*uDen,2.)); x=mix(x,uNev,ne); float al=smoothstep(0.,.05,prof); gl_FragColor=vec4(x*al,al); }` });
