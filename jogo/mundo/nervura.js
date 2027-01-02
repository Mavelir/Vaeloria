// O desenho fino das plantas feitas de forma lisa: nervuras na folha, riscos na pétala, casca no galho.
// Cada ponto guarda aF: (de lado, ao longo, medida, que parte é). É feito na hora, então de perto não embaça.
export const FOLHA = 2, PETALA = 3, CASCA = 4, TALO = 5;
let n = 0; const sorte = () => (n = (n * 61 + 17) % 97) / 97;
// folha e pétala: de lado vai de -1 a 1, ao longo de 0 a 1; a medida leva junto comprimento/largura e a sorte daquela folha
export const daFolha = (pares, razao, verde) => { const f = sorte(), m = Math.floor(Math.min(60, razao) * 4) + f * .98, a = new Float32Array(pares.length * 2); for (let i = 0; i < pares.length / 2; i++) a.set([pares[i * 2], pares[i * 2 + 1], m, verde ? FOLHA : PETALA], i * 4); return a; };
const GLSL = `
  varying vec4 vF4; float altoF, aspF;
  float h2n(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
  float nn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2n(i),h2n(i+vec2(1,0)),f.x),mix(h2n(i+vec2(0,1)),h2n(i+1.),f.x),f.y); }
  float vai(vec2 q){ vec2 w=fwidth(q); return 1.-smoothstep(.35,1.1,max(w.x,w.y)); }`;
export function nervura(m) {
  const antes = m.onBeforeCompile, k = m.customProgramCacheKey; m.customProgramCacheKey = () => k.call(m) + 'ner';
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aF; varying vec4 vF4;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF4=aF;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + GLSL).replace('#include <color_fragment>', `#include <color_fragment>
    { altoF=0.; aspF=-1.; vec3 c=diffuseColor.rgb; float q=vF4.w;
      if(q>1.5&&q<2.5){ // folha: nervura do meio, as de lado saindo inclinadas, o gomo entre elas e a rede fina
        float ra=floor(vF4.z)*.25, se=fract(vF4.z)*61., x=vF4.x, ax=abs(x), y=vF4.y, N=clamp(ra*2.1,6.,15.), curva=y*N-ax*(1.25+ax*.55)+(x>0.?.5:0.), wv=fwidth(y*N)+fwidth(ax)*1.8, d=.5-abs(fract(curva)-.5), some=1.-smoothstep(.22,.75,wv);
        float mw=.055*(1.-y*.6), wx=fwidth(x), meio=1.-smoothstep(mw,mw+.05+wx,ax), sulco=smoothstep(.0,.10,ax-mw)*1.;
        float veia=(1.-smoothstep(.025,.075+wv*.7,d))*some*(1.-smoothstep(.80,1.,ax)), gomo=smoothstep(.0,.30,d); vec2 r=vec2(curva*5.,ax*13.+se); float rede=mix(.5,nn(r)*.6+nn(r*2.3+3.)*.4,vai(r*1.6));
        float man=nn(vec2(x*1.7+se,y*4.+se)), man2=nn(vec2(x*5.+se*3.,y*ra*3.5));
        c*=(.74+.52*man)*(.90+.20*man2)*mix(.80,1.10,gomo*some+.55*(1.-some))*(.84+.32*rede); c*=mix(.58,1.,smoothstep(.0,.30,y)); // pé da folha na sombra
        c=mix(c,c*1.28+vec3(.018,.034,.004),veia*.50); c=mix(c,c*1.50+vec3(.030,.046,.008),meio*.62);
        c=mix(c,c*vec3(1.30,1.10,.62),smoothstep(.55,.95,man)*.38); c*=1.-.24*smoothstep(.84,1.,ax); // folha mais velha puxa para o amarelo; beirada escura
        float seca=smoothstep(.90,1.01,y+(man2-.5)*.10)+smoothstep(.80,.92,nn(vec2(x*3.+se*2.,y*ra*1.6+se)))*.55; c=mix(c,vec3(.20,.125,.045)*(.7+rede*.7),clamp(seca,0.,1.)*.62);
        altoF=(gomo*.0016*some+rede*.0005-meio*.0022-veia*.0006); aspF=.50+.26*rede+.10*man; }
      else if(q<3.5&&q>2.5){ // pétala: riscos finos que nascem do pé e se abrem
        float se=fract(vF4.z)*61., x=vF4.x, y=vF4.y; vec2 r=vec2(x*9.+se,y*1.6), t=vec2(x*26.+se,y*3.); float a=mix(.5,nn(r),vai(r)), b=mix(.5,nn(t),vai(t)), mp=nn(vec2(x*2.+se,y*3.));
        c*=(.80+.24*a+.18*b)*(.90+.20*mp); c*=1.-.20*(1.-smoothstep(.02,.16+fwidth(x),abs(x)))*(1.-y*.7); c=mix(c,c*1.10+.018,smoothstep(.72,1.,abs(x))*.7); c*=mix(.80,1.,smoothstep(0.,.25,y)); altoF=a*.0006+b*.0004; aspF=.62; }
      else if(q>3.5&&q<4.5){ // casca: fendas ao comprido, marca das folhas que caíram, poros claros, líquen e musgo no pé
        float an=vF4.x*6.2832, l=vF4.y, R=max(vF4.z,.02); vec2 g=vec2(cos(an),sin(an))*R; float l1=l*7.;
        vec2 u=vec2(g.x*26.+l*2.1,l1+g.y*3.), u2=vec2(g.y*26.-l*1.7,l1*1.1+g.x*3.); float w=abs(g.x)>abs(g.y)?1.:0.; float lado=smoothstep(.35,.65,abs(g.y)/(abs(g.x)+abs(g.y)+1e-5));
        float fe=mix(nn(u2),nn(u),lado)*.62+mix(nn(u2*2.7+4.),nn(u*2.7+4.),lado)*.38, fi=mix(.5,mix(nn(vec2(g.y*170.,l*34.)),nn(vec2(g.x*170.,l*34.)),lado),vai(vec2(max(abs(g.x),abs(g.y))*170.,l*34.))), fenda=smoothstep(.10,.0,abs(fe-.47));
        vec2 ce=vec2(vF4.x*floor(3.+R*38.),l*(5.+.5/R*.35)), ci=floor(ce+vec2(mod(floor(ce.y),2.)*.5,0.)), cf=fract(ce+vec2(mod(floor(ce.y),2.)*.5,0.))-.5; float id=h2n(ci+7.)*.86; vec2 cp=cf-vec2(id-.5,h2n(ci+3.)-.5)*.35; float ro=length(cp*vec2(1.,1.5)), marca=(1.-smoothstep(.02,.07,abs(ro-.24)))*step(.52,id)*smoothstep(-.16,.02,cp.y), dentro=(1.-smoothstep(.17,.24,ro))*step(.52,id);
        vec2 po=vec2(vF4.x*floor(12.+R*150.),l*52.); float poro=step(.80,h2n(floor(po)))*(1.-smoothstep(.16,.34,length((fract(po)-.5)*vec2(.7,1.5))))*vai(po); float man=nn(vec2(g.x*5.+l*1.1,l*1.9+g.y*5.)), man2=nn(vec2(g.y*9.+l*2.,l*4.3-g.x*9.));
        c*=(.62+.50*fe)*(.80+.40*fi)*(.82+.36*man); c*=1.-fenda*.46; c=mix(c,c*1.22+.012,dentro*.5); c*=1.-marca*.34; c=mix(c,c*1.5+.03,poro*.6);
        c=mix(c,vec3(.33,.34,.27)*(.66+.55*fi),smoothstep(.60,.76,man2*.6+man*.3+fi*.16)*.58); c=mix(c,vec3(.085,.115,.032)*(.6+.8*fi),smoothstep(.95,.05,l+man2*.55)*.62*step(.10,R));
        altoF=(fe*.006+fi*.0011-fenda*.005-marca*.0035+dentro*.0016+poro*.0012)*clamp(R*9.,.22,1.); aspF=.95; }
      else if(q>4.5){ vec2 t=vec2(vF4.x*9.,vF4.y*22.); float a=mix(.5,nn(t),vai(t)); c*=.78+.40*a; c*=mix(.86,1.,nn(vec2(vF4.y*9.,2.))); altoF=a*.0004; aspF=.66; }
      diffuseColor.rgb=c; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nif(aspF>0.) roughnessFactor=aspF;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      if(aspF>0.){ vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition); vec2 dh=vec2(dFdx(altoF),dFdy(altoF)); vec3 r1=cross(sy,normal),r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dh.x*r1+dh.y*r2); normal=normalize(abs(dt)*normal-gr+normal*1e-9); }`); };
  return m;
}
