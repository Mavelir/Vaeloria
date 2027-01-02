// A imagem final do jogo. A cena é desenhada em uma folha à parte e recebe, em poucas passadas:
// oclusão de ambiente, luz volumétrica, água com reflexo e refração, bloom, foco, desfoque de movimento e cor.
import * as T from 'three';
import { CEU_GLSL } from './mundo/ceu.js';
import { ajustes } from './ajustes.js';
export const CAMADA = { caixas: 1, miudos: 2, agua: 3, espelho: 4 };
const VS = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
const RUIDO = 'float ign(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }';
export function criaEfeitos(render) {
  const cor = { type: T.HalfFloatType, format: T.RGBFormat, internalFormat: 'R11F_G11F_B10F' } /* metade do peso */, meia = { ...cor, depthBuffer: false }, rt = new T.WebGLRenderTarget(4, 4, { ...cor, samples: 0 }); rt.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const alvo = () => new T.WebGLRenderTarget(4, 4, meia), rAgua = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }), q0 = alvo(), q1 = alvo(), b0 = alvo(), b1 = alvo(), c0 = alvo(), c1 = alvo(), vo = alvo(), vt = alvo(), ao = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), espelho = new T.WebGLRenderTarget(4, 4, cor);
  const cena = new T.Scene(), camQ = new T.Camera(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; cena.add(q);
  const mk = (uniforms, fragmentShader, defines = {}) => new T.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader, defines, depthTest: false, depthWrite: false, toneMapped: true });
  const com = { tCor: { value: rt.texture }, tProf: { value: rt.depthTexture }, iP: { value: new T.Matrix4() }, iV: { value: new T.Matrix4() }, uT: { value: 0 }, px: { value: new T.Vector2() } };
  const LUGAR = 'uniform sampler2D tProf; uniform mat4 iP,iV; vec3 daTela(vec2 u,float z){ vec4 p=iP*vec4(vec3(u,z)*2.-1.,1.); return p.xyz/p.w; }';
  // reduz a imagem para um quarto (média de 4) e separa o que brilha
  const reduz = mk({ a: { value: null }, e: { value: new T.Vector2() } }, 'varying vec2 v; uniform sampler2D a; uniform vec2 e; void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec3 k=texture2D(a,v+e*vec2(i==0||i==2?-1.:1.,i<2?-1.:1.)).rgb; float q=k.r+k.g+k.b; if(q>=0.&&q<1e6) s+=min(k,vec3(6.)); } /* um ponto com conta inválida não pode apagar a tela inteira */ gl_FragColor=vec4(s*.25,1.); }');
  const claro = mk({ a: { value: null } }, 'varying vec2 v; uniform sampler2D a; void main(){ vec3 t=texture2D(a,v).rgb; float l=max(t.r,max(t.g,t.b)); gl_FragColor=vec4(t*smoothstep(.85,1.9,l),1.); }');
  const borra = mk({ a: { value: null }, e: { value: new T.Vector2() } }, 'varying vec2 v; uniform sampler2D a; uniform vec2 e; void main(){ vec4 s=texture2D(a,v)*.1964; s+=(texture2D(a,v+e*1.41)+texture2D(a,v-e*1.41))*.2969; s+=(texture2D(a,v+e*3.29)+texture2D(a,v-e*3.29))*.0945; s+=(texture2D(a,v+e*5.18)+texture2D(a,v-e*5.18))*.0104; gl_FragColor=s; }');
  // oclusão de ambiente: escurece os cantinhos onde as coisas se encostam
  const oclui = mk({ ...com, uP: { value: 1 } }, `varying vec2 v; ${LUGAR} uniform float uP; ${RUIDO}
    void main(){ float z=texture2D(tProf,v).r; if(z>.9999){ gl_FragColor=vec4(1.); return; } vec3 p=daTela(v,z),n=normalize(cross(dFdx(p),dFdy(p))); float d=-p.z,R=min(.62,d*.12),r=R*uP/d,g=ign(gl_FragCoord.xy)*6.283,s=0.; if(d>60.){ gl_FragColor=vec4(1.); return; }
      for(int i=0;i<9;i++){ float k=(float(i)+.6)/9.,a=g+float(i)*2.39996; vec2 u=v+vec2(cos(a)*uP2,sin(a))*r*k; float y=texture2D(tProf,u).r; vec3 w=daTela(u,y)-p; float l=length(w); s+=max(0.,dot(w,n)/max(l,.001)-.12)*smoothstep(R*1.6,R*.35,l); }
      gl_FragColor=vec4(vec3(1.-min(.85,s/9.*2.3)*smoothstep(60.,34.,d)),1.); }`.replace('uniform float uP;', 'uniform float uP,uP2;')); oclui.uniforms.uP2 = { value: 1 };
  // luz volumétrica: caminha pelo ar perguntando à sombra onde o sol passa
  const raios = mk({ ...com, tSom: { value: null }, mS: { value: new T.Matrix4() }, uSol: { value: new T.Vector3() } }, `#include <packing>
    varying vec2 v; ${LUGAR} uniform sampler2D tSom; uniform mat4 mS; uniform vec3 uSol; ${RUIDO}
    void main(){ vec3 p=daTela(v,texture2D(tProf,v).r); vec3 o=iV[3].xyz,d=mat3(iV)*p; float l=length(d); d/=l; l=min(l,34.); float s=0.,g=ign(gl_FragCoord.xy); for(int i=0;i<12;i++){ float k=(float(i)+g)/12.; vec3 w=o+d*l*k*k; vec4 c=mS*vec4(w,1.); vec3 u=c.xyz/c.w; float a=1.; if(all(greaterThan(u.xy,vec2(.01)))&&all(lessThan(u.xy,vec2(.99)))&&u.z<1.) a=step(u.z-.003,unpackRGBAToDepth(texture2D(tSom,u.xy))); s+=a*k*exp(-max(0.,w.y-1.)*.07); }
      float c=dot(d,uSol),f=.015+.17*pow(max(0.,c*.5+.5),3.)+1.05*pow(max(0.,c),6.); s/=6.; gl_FragColor=vec4(s*s*(1.6-.6*s)*l/34.*f); }`);
  // a passada final
  const u = { ...com, tBri: { value: b0.texture }, tBr2: { value: c0.texture }, tFoc: { value: q0.texture }, tAo: { value: ao.texture }, tVol: { value: vo.texture }, tAgua: { value: rAgua.texture }, eAo: { value: new T.Vector2() }, uFoco: { value: 4 }, uLonge: { value: new T.Vector2(30, 120) }, uCine: { value: 0 }, uEmb: { value: 0 }, mAnt: { value: new T.Matrix4() }, uMov: { value: 0 }, uPerto: { value: 4 }, uFrio: { value: 0 }, uSat: { value: 1 }, uNeb: { value: 0 }, uRaio: { value: 1.35 }, uSolC: { value: new T.Color('#ffdc9c') }, uNuvem: { value: 0 }, uSolD: { value: new T.Vector3(0, 1, 0) }, uNev: { value: new T.Color() }, uMeio: { value: new T.Color() }, uZen: { value: new T.Color() }, uCob: { value: 0 }, uGiro: { value: 0 }, uNuv: { value: null } };
  const fim = mk(u, `
    #ifdef SAIDA
    #include <tonemapping_pars_fragment>
    #endif
    varying vec2 v; uniform sampler2D tCor,tBri,tBr2,tFoc,tAo,tVol,tAgua; ${LUGAR} uniform vec2 eAo,uLonge,px; uniform float uFoco,uCine,uEmb,uMov,uPerto,uFrio,uT,uSat,uNeb,uRaio,uNuvem; uniform mat4 mAnt; uniform vec3 uSolC;
    ${CEU_GLSL.replaceAll('uCSol', 'uSolC').replace('uSolC,', '')}
    ${RUIDO}
    float nh(vec2 p){ p=fract(p*vec2(.1031,.1137)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.); } float nu(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(nh(i),nh(i+vec2(1,0)),f.x),mix(nh(i+vec2(0,1)),nh(i+1.),f.x),f.y); }
    // bordas suaves: procura a direção do degrau e mistura ao longo dela
    float lu(vec3 c){ float l=dot(c,vec3(.3,.6,.1)); return l/(1.+l); } vec3 T_(vec2 u){ return texture2D(tCor,u).rgb; }
    vec3 liso(vec2 u){ vec3 m=T_(u); float M=lu(m),a=lu(T_(u+px*vec2(-1.,-1.))),b=lu(T_(u+px*vec2(1.,-1.))),c=lu(T_(u+px*vec2(-1.,1.))),e=lu(T_(u+px)),mi=min(M,min(min(a,b),min(c,e))),ma=max(M,max(max(a,b),max(c,e))); if(ma-mi<max(.018,ma*.09)) return m;
      vec2 k=vec2((c+e)-(a+b),(a+c)-(b+e)); float re=max((a+b+c+e)*.03125,.0078),q=1./(min(abs(k.x),abs(k.y))+re); k=clamp(k*q,-6.,6.)*px; vec3 A=.5*(T_(u-k*.1667)+T_(u+k*.1667)),B=A*.5+.25*(T_(u-k*.5)+T_(u+k*.5)); float l=lu(B); return l<mi||l>ma?A:B; }
    void main(){ float z=texture2D(tProf,v).r; vec3 p=daTela(v,z); float d=-p.z; vec3 x=
    #ifdef LISO
      liso(v);
    #else
      T_(v);
    #endif
    #ifdef AGUA
      vec4 w=texture2D(tAgua,v); x=x*(1.-w.a)+w.rgb;
    #endif
    #ifdef MOVE
      if(uMov>0.){ vec4 a=mAnt*iV*vec4(p,1.); vec2 m=(v-(a.xy/a.w*.5+.5))*uMov*smoothstep(uPerto+.4,uPerto+1.6,d); float c=length(m); m*=min(1.,.016/max(c,1e-5)); if(c>.0006){ float g=ign(gl_FragCoord.xy); vec3 s=x; for(int i=0;i<6;i++){ vec2 q=v-m*((float(i)+g)/6.-.5); vec3 k=texture2D(tCor,q).rgb;
      #ifdef AGUA
        vec4 y=texture2D(tAgua,q); k=k*(1.-y.a)+y.rgb; // sem isto a água sumia quando a tela girava
      #endif
        s+=k; } x=s/7.; } }
    #endif
    #ifdef OCLUI
      float o=(texture2D(tAo,v+eAo*vec2(-1.,-.5)).r+texture2D(tAo,v+eAo*vec2(.5,-1.)).r+texture2D(tAo,v+eAo*vec2(1.,.5)).r+texture2D(tAo,v+eAo*vec2(-.5,1.)).r)*.25; o=mix(1.,o,exp(-uNeb*uNeb*d*d));
      #ifdef AGUA
        o=mix(o,1.,w.a*.7);
      #endif
      /* o que a névoa já escondeu não ganha sombra */ x*=mix(vec3(.30,.27,.34),vec3(1.),o);
    #endif
    #ifdef SOMBRAS
      if(z<.9999&&uNuvem>0.){ vec3 W=(iV*vec4(p,1.)).xyz; vec2 k=W.xz*.021+W.y*.012+vec2(uT*.034,uT*.021); float n=nu(k)*.62+nu(k*2.3+5.)*.27+nu(k*5.1)*.11; x*=mix(vec3(1.),vec3(.70,.77,.86),smoothstep(.50,.66,n)*uNuvem*exp(-uNeb*uNeb*d*d)); } // sombra das nuvens passeando pelo chão
      if(z<.9999&&d>9.){ vec3 r=normalize(mat3(iV)*p); x+=(1.-exp(-uNeb*uNeb*p.z*p.z))*(ceuLiso(r)-uNev); if(d>80.) x=mix(x,ceuDe(r,0.),smoothstep(80.,132.,d)); } // a névoa tem a cor do pedaço de céu que está atrás dela, e acende para o lado do sol; bem longe, tudo vira céu, com nuvem e tudo
    #endif
    #ifdef FOCO
      float f=smoothstep(uLonge.x,uLonge.y,d)*.5; f=max(f,uCine*max(smoothstep(uFoco+.5-.40*uEmb,uFoco+3.2-2.35*uEmb,d),smoothstep(uFoco*.62,uFoco*.3,d))); vec3 fo=texture2D(tFoc,v).rgb;
      #ifdef AGUA
        vec4 wf=w; if(uEmb>.01){ wf=vec4(0.); for(int i=0;i<48;i++){ float a=float(i)*2.39996, r=sqrt((float(i)+.5)/48.)*.020*uEmb; wf+=texture2D(tAgua,v+vec2(cos(a)*px.x/px.y,sin(a))*r); } wf/=48.; } // com a bússola aberta a água embaça junto
        fo=fo*(1.-wf.a)+wf.rgb;
      #endif
      x=mix(x,fo,f);
    #endif
    #ifdef VOLUME
      { float V=texture2D(tVol,v).r; x*=1.-.16*smoothstep(8.,55.,d)*(1.-min(1.,V*5.)); x+=uSolC*V*uRaio; } // na sombra a névoa escurece; no raio, acende
    #endif
    #ifdef BLOOM
      x+=texture2D(tBri,v).rgb*.20+texture2D(tBr2,v).rgb*.34;
    #endif
      // cor: sombras puxadas para o verde-azulado, luzes para o dourado; o Vale Frio esfria tudo
    #ifdef COR
      float l=dot(x,vec3(.2126,.7152,.0722)); x=mix(vec3(l),x,(1.06-uFrio*.26)*uSat); x*=mix(vec3(.94,1.01,1.07),vec3(1.055,1.01,.93),smoothstep(.05,.75,l)); x=mix(x,x*vec3(.82,.96,1.16),uFrio); x=max(vec3(0.),x*1.03-.0015);
      vec2 b=v-.5; x*=1.-smoothstep(.16,.62,dot(b,b)*1.35)*.32;
    #endif
      gl_FragColor=vec4(x,1.);
    #ifdef SAIDA
      gl_FragColor=sRGBTransferOETF(vec4(ACESFilmicToneMapping(gl_FragColor.rgb),1.));
    #else
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    #endif
      gl_FragColor.rgb+=(ign(gl_FragCoord.xy+fract(uT)*37.)-.5)*.008; }`);
  // imagem final: amplia com curva suave até o tamanho real da tela e realça o contorno sem criar halo
  const saida = new T.WebGLRenderTarget(4, 4, { depthBuffer: false }), nitido = mk({ a: { value: saida.texture }, t: { value: new T.Vector2() }, forca: { value: .165 } }, `varying vec2 v; uniform sampler2D a; uniform vec2 t; uniform float forca; vec3 P(vec2 u){ return texture2D(a,u).rgb; }
    void main(){ vec2 s=v*t,b=floor(s-.5)+.5,f=s-b,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,p0=(b-1.)/t,p3=(b+2.)/t,p12=(b+w2/w12)/t; float k=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;
      vec3 c=(P(vec2(p12.x,p0.y))*(w12.x*w0.y)+P(vec2(p0.x,p12.y))*(w0.x*w12.y)+P(p12)*(w12.x*w12.y)+P(vec2(p3.x,p12.y))*(w3.x*w12.y)+P(vec2(p12.x,p3.y))*(w12.x*w3.y))/k;
      vec2 e=1./t; vec3 n=P(v+vec2(0.,e.y)),q=P(v-vec2(0.,e.y)),l=P(v+vec2(e.x,0.)),o=P(v-vec2(e.x,0.)),mi=min(c,min(min(n,q),min(l,o))),ma=max(c,max(max(n,q),max(l,o))),m=sqrt(clamp(min(mi,1.-ma)/max(ma,vec3(.004)),0.,1.))*-forca; c=clamp((c+(n+q+l+o)*m)/(1.+4.*m),mi*.92,min(vec3(1.),ma*1.06)); gl_FragColor=vec4(c,1.); }`); nitido.toneMapped = false;
  const tam = new T.Vector2(), passa = (m, para) => { q.material = m; render.setRenderTarget(para); render.render(cena, camQ); }, embaca = (a, b, e = 1) => { borra.uniforms.a.value = a.texture; borra.uniforms.e.value.set(e / a.width, 0); passa(borra, b); borra.uniforms.a.value = b.texture; borra.uniforms.e.value.set(0, e / a.height); passa(borra, a); };

  // ---------- reflexo planar: a cena vista por uma câmera de cabeça para baixo ----------
  const camE = new T.PerspectiveCamera(), mEsp = new T.Matrix4(); camE.layers.enable(CAMADA.espelho); const pl = new T.Plane(), P4 = new T.Vector4(), Q4 = new T.Vector4(), n = new T.Vector3(), o = new T.Vector3(), a = new T.Vector3(); let vezE = 0;
  function reflete(c, cam, y, cada = 2) {
    const w = Math.max(2, rt.width >> 1), h = Math.max(2, rt.height >> 1); if (espelho.width !== w || espelho.height !== h) { espelho.setSize(w, h); vezE = 0; } if (vezE++ % cada) return;
    cam.updateMatrixWorld(); o.setFromMatrixPosition(cam.matrixWorld); a.set(0, 0, -1).applyQuaternion(cam.quaternion).add(o); camE.position.set(o.x, 2 * y - o.y, o.z); a.y = 2 * y - a.y; camE.up.set(0, 1, 0).applyQuaternion(cam.quaternion).reflect(n.set(0, 1, 0)); camE.lookAt(a); camE.near = cam.near; camE.far = cam.far; camE.updateMatrixWorld(); camE.projectionMatrix.copy(cam.projectionMatrix);
    mEsp.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(camE.projectionMatrix).multiply(camE.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(n.set(0, 1, 0), a.set(0, y - .04, 0)).applyMatrix4(camE.matrixWorldInverse); P4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const e = camE.projectionMatrix.elements; Q4.set((Math.sign(P4.x) + e[8]) / e[0], (Math.sign(P4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); P4.multiplyScalar(2 / P4.dot(Q4)); e[2] = P4.x; e[6] = P4.y; e[10] = P4.z + 1; e[14] = P4.w; camE.projectionMatrixInverse.copy(camE.projectionMatrix).invert();
    const S = render.shadowMap, x = S.autoUpdate, y0 = S.needsUpdate; S.autoUpdate = S.needsUpdate = false; render.setRenderTarget(espelho); render.clear(); render.render(c, camE); S.autoUpdate = x; S.needsUpdate = y0;
  }
  const agua = { tCor: com.tCor, tProf: com.tProf, tEsp: { value: espelho.texture }, mEsp: { value: mEsp }, iP: com.iP, iV: com.iV, px: com.px };
  const vista = new T.Frustum(), mAnt = new T.Matrix4(), VP = new T.Matrix4(); let vezS1 = false, corte = true, chave = '', ultE = null, seca = false; const soAgua = new T.Scene(), aVista = m => { for (let p = m; p; p = p.parent) if (!p.visible) return false; return true; }; soAgua.matrixWorldAutoUpdate = false; // só as águas à vista, sem percorrer o mundo de novo
  return { rt, agua, camadas: { vo, ao }, nivel: 2, escala: 1, corta() { corte = true; },
    // op: { aguas: [malhas], sol, foco, cine, perto, frio, dt, raio: cor da luz no ar, para: folha onde desenhar em vez da tela }
    desenha(c, cam, op) {
      const N = this.nivel, bom = ajustes.imagem === 'alta' && ajustes.efeitos === 'completos' ? 2 : 0; if (rt.samples !== bom) { rt.samples = bom; rt.dispose(); } render.getDrawingBufferSize(tam); const k0 = op.para ? 1 : this.escala, w = Math.round(tam.x * k0), h = Math.round(tam.y * k0); if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); rAgua.setSize(w, h); seca = false; ao.setSize(w >> 1, h >> 1); for (const r of [q0, q1, b0, b1, vo, vt]) r.setSize(w >> 2, h >> 2); for (const r of [c0, c1]) r.setSize(w >> 4, h >> 4); com.px.value.set(1 / w, 1 / h); u.eAo.value.set(2 / w, 2 / h); corte = true; }
      cam.updateMatrixWorld(); VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); vista.setFromProjectionMatrix(VP); const S = render.shadowMap, molha = N && op.aguas?.filter(m => aVista(m) && vista.intersectsObject(m) && cam.position.distanceTo(o.setFromMatrixPosition(m.matrixWorld)) < m.userData.alcance) || [], funda = molha.filter(m => m.userData.espelho && cam.position.distanceTo(o.setFromMatrixPosition(m.matrixWorld)) < m.userData.espelho).sort((p, q) => cam.position.distanceToSquared(o.setFromMatrixPosition(p.matrixWorld)) - cam.position.distanceToSquared(o.setFromMatrixPosition(q.matrixWorld)))[0], vol = N > 1 && op.sol?.shadow.map, foca = N && (ajustes.foco !== false || op.embaca > .01), move = N && ajustes.borrao !== false && op.dt > 0;
      cam.layers.disable(CAMADA.agua); const espelha = funda && ajustes.reflexo !== false && N > 1; for (const m of molha) if (m.material.uniforms.uEsp) m.material.uniforms.uEsp.value = espelha && m === funda ? Math.min(1, (m.userData.espelho - cam.position.distanceTo(o.setFromMatrixPosition(m.matrixWorld))) / m.userData.espelho * 4) : 0; if (espelha) reflete(c, cam, o.setFromMatrixPosition(funda.matrixWorld).y, funda.userData.queda ? 3 : 2); if (funda !== ultE) { ultE = funda; vezE = 0; }
      const S1 = S.autoUpdate; if (op.meiaSombra && S1) { vezS1 = !vezS1; S.autoUpdate = vezS1; } render.setRenderTarget(rt); render.render(c, cam); S.autoUpdate = S1; com.iP.value.copy(cam.projectionMatrixInverse); com.iV.value.copy(cam.matrixWorld); com.uT.value = op.t || 0;
      const auto = S.autoUpdate; S.autoUpdate = false; const limpa = render.autoClear;
      if (!molha.length && op.aguas && N && !seca) { seca = true; render.setRenderTarget(rAgua); render.setClearColor(0, 0); render.clear(); render.setClearColor(0, 1); } if (molha.length) { seca = false; cam.layers.set(CAMADA.agua); render.setRenderTarget(rAgua); render.setClearColor(0, 0); render.clear(); render.setClearColor(0, 1); soAgua.children = molha; render.autoClear = false; render.render(soAgua, cam); render.autoClear = limpa; cam.layers.set(0); cam.layers.enable(CAMADA.caixas); cam.layers.enable(CAMADA.miudos); }
      if (N > 1) { oclui.uniforms.uP.value = cam.projectionMatrix.elements[5] * .5; oclui.uniforms.uP2.value = h / w; passa(oclui, ao); }
      if (N) { reduz.uniforms.a.value = rt.texture; reduz.uniforms.e.value.set(1 / w, 1 / h); passa(reduz, q0); claro.uniforms.a.value = q0.texture; passa(claro, b0); reduz.uniforms.a.value = b0.texture; reduz.uniforms.e.value.set(1 / b0.width, 1 / b0.height); passa(reduz, c0); embaca(b0, b1); embaca(c0, c1, 1.25); if (foca) { embaca(q0, q1, .9); if (op.embaca > .01) { embaca(q0, q1, .2 + 1.3 * op.embaca); embaca(q0, q1, .2 + 2 * op.embaca); } } }
      if (vol) { raios.uniforms.tSom.value = op.sol.shadow.map.texture; raios.uniforms.mS.value.copy(op.sol.shadow.matrix); raios.uniforms.uSol.value.copy(op.sol.position).sub(op.sol.target.position).normalize(); passa(raios, vo); embaca(vo, vt); }
      const D = { ...(!op.para && { SAIDA: 1 }), ...(!bom && { LISO: 1 }), ...(N ? { BLOOM: 1, COR: 1 } : {}), ...(N && op.aguas && { AGUA: 1 }), ...(N > 1 && { OCLUI: 1 }), ...(vol && { VOLUME: 1 }), ...(N && op.nuvem != null && { SOMBRAS: 1 }), ...(foca && { FOCO: 1 }), ...(move && { MOVE: 1 }) }, k = Object.keys(D).join(); if (k !== chave) { chave = k; fim.defines = D; fim.needsUpdate = true; }
      if (corte) mAnt.copy(VP); corte = false; u.mAnt.value.copy(mAnt); mAnt.copy(VP); u.uMov.value = move ? Math.min(1, .010 / Math.max(op.dt, .004)) * (op.borra ?? 1) : 0; u.uRaio.value = op.raios ?? 1.35; u.uFoco.value = op.foco; u.uCine.value = op.cine || 0; u.uEmb.value = op.embaca || 0; u.uPerto.value = op.perto; u.uFrio.value = op.frio || 0; u.uSat.value = op.sat ?? 1; u.uNeb.value = op.neblina || 0; u.uNuvem.value = op.nuvem || 0; if (op.ceu) for (const c of ['uSolD', 'uNev', 'uMeio', 'uZen']) u[c].value.copy(op.ceu[c].value); if (op.ceu) for (const c of ['uCob', 'uGiro', 'uNuv']) u[c].value = op.ceu[c].value; if (op.raio) u.uSolC.value.copy(op.raio); else u.uSolC.value.set('#ffdc9c'); u.uLonge.value.set(...(op.longe || [38, 150]));
      if (op.para) passa(fim, op.para); else { if (saida.width !== w || saida.height !== h) saida.setSize(w, h); passa(fim, saida); nitido.uniforms.t.value.set(w, h); passa(nitido, null); } render.setRenderTarget(null); S.autoUpdate = auto; },
    // mostra de novo a última imagem pronta, sem refazer a cena
    repete() { passa(nitido, null); render.setRenderTarget(null); },
    dorme() { for (const r of [rt, rAgua, q0, q1, b0, b1, c0, c1, vo, vt, ao, espelho, saida]) r.setSize(4, 4); } };
}

// ---------- materiais ----------
// mapa de normais tirado do próprio desenho da textura: claro é alto, escuro é fundo
const guardado = new Map();
export function relevo(tex, forca = 1.6) {
  if (guardado.has(tex.uuid)) return guardado.get(tex.uuid); const c = tex.image, w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, L = new Float32Array(w * h), o = new Uint8Array(w * h * 4); for (let i = 0; i < w * h; i++) L[i] = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255;
  for (let y = 0; y < h; y++) for (let x = 0, a = y * w, b = (y + 1) % h * w, c = (y + h - 1) % h * w, e = (h - 1 - y) * w; x < w; x++) { const gx = (L[a + (x ? x - 1 : w - 1)] - L[a + (x + 1 < w ? x + 1 : 0)]) * forca, gy = (L[b + x] - L[c + x]) * forca, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), k = (e + x) * 4; o[k] = (gx * l * .5 + .5) * 255; o[k + 1] = (gy * l * .5 + .5) * 255; o[k + 2] = (l * .5 + .5) * 255; o[k + 3] = 255; }
  const n = new T.DataTexture(o, w, h); n.wrapS = n.wrapT = T.RepeatWrapping; n.repeat.copy(tex.repeat); n.magFilter = T.LinearFilter; n.minFilter = T.LinearMipmapLinearFilter; n.generateMipmaps = true; n.anisotropy = 4; n.needsUpdate = true; guardado.set(tex.uuid, n); return n;
}
// dispersão de luz (SSS): a luz do sol que atravessa folhas e pele. Entra depois das luzes comuns.
const DEPOIS = '#include <lights_fragment_begin>';
export const sssFolha = s => { s.fragmentShader = s.fragmentShader.replace(DEPOIS, `${DEPOIS}
  #if NUM_DIR_LIGHTS > 0
  { float cn=dot(geometryNormal,directLight.direction),at=pow(saturate(dot(geometryViewDir,-directLight.direction)),4.); reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.95,1.08,.40)*directLight.color*(saturate(-cn)*.10+at*.42); }
  #endif`); };
export const sssPele = s => { s.fragmentShader = s.fragmentShader.replace(DEPOIS, `${DEPOIS}
  #if NUM_DIR_LIGHTS > 0
  { vec3 k=diffuseColor.rgb; float pele=smoothstep(.10,.30,k.r)*smoothstep(1.15,1.45,k.r/max(k.g,.01))*smoothstep(3.6,2.4,k.r/max(k.g,.01))*smoothstep(4.5,3.,k.r/max(k.b,.01)),cn=dot(geometryNormal,directLight.direction),borda=saturate((cn+.45)/1.45)-saturate(cn),at=pow(saturate(dot(geometryViewDir,-directLight.direction)),3.)*(1.-abs(dot(geometryNormal,geometryViewDir))); reflectedLight.directDiffuse+=k*pele*directLight.color*vec3(1.,.36,.22)*(borda*.42+at*.5); }
  #endif`); };
