// A chama da vela: uma folha virada sempre para quem olha. Base azulada, miolo escuro perto do pavio, corpo claro e ponta que afina e balança.
// Cada chama guarda onde nasce (aG) e o desenho é feito na hora, então nenhuma balança igual à outra.
import * as T from 'three';
import { U } from './blocos.js';
const LARG = .034, ALT = .078, FORA = 3.2; // metros de uma vela comum; FORA: quanto a folha sobra para o clarão
export const mChamaViva = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor, uniforms: { uT: U.uT },
  vertexShader: `attribute vec4 aG; varying vec2 v; varying float s; void main(){ v=uv/max(aG.w,1e-4); vec4 b=modelMatrix*vec4(aG.xyz,1.); float e=aG.w*length(modelMatrix[1].xyz); s=fract(sin(dot(b.xz,vec2(12.9898,78.233)))*4375.85)*40.;
    vec3 f=cameraPosition-b.xyz; vec3 d=normalize(vec3(f.z,0.,-f.x)); b.xyz+=d*v.x*${(LARG / 2).toFixed(4)}*e+vec3(0.,v.y*${ALT.toFixed(4)}*e,0.)+normalize(f)*.004; gl_Position=projectionMatrix*viewMatrix*b; }`,
  fragmentShader: `varying vec2 v; varying float s; uniform float uT; float h(float n){ return fract(sin(n*91.7)*4758.5); } float r(float t){ float i=floor(t),f=fract(t); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
  void main(){ float t=uT+s, sopro=smoothstep(.62,.95,r(t*.55+s)), alto=1.-.10*r(t*5.)-.16*sopro*r(t*9.), y=v.y/alto, yy=max(y,0.);
    float x=v.x-yy*yy*((r(t*1.7)-.5)*1.1+(r(t*6.3+9.)-.5)*(.45+1.5*sopro))-sin(yy*9.-t*13.)*.10*yy;
    float w=y>0.&&y<1.?1.02*pow(y,.42)*pow(1.-y,.78)*1.28:0., d=abs(x)/max(w,1e-3), corpo=smoothstep(1.,.62,d)*step(.001,w);
    float miolo=smoothstep(.62,.0,length(vec2(x*1.5,(y-.15)*4.2))), azul=smoothstep(.30,.02,y)*smoothstep(.25,.95,d), ponta=smoothstep(.45,1.,y);
    vec3 c=mix(vec3(5.2,3.5,1.55),vec3(4.2,1.75,.34),clamp(smoothstep(.35,.98,d)*.85+ponta*.55,0.,1.)); c=mix(c,vec3(1.25,.46,.12),miolo*.80); c=mix(c,vec3(.22,.42,1.5),azul*.85);
    float a=corpo*(.93-miolo*.38-azul*.45-ponta*.20); vec2 q=vec2(v.x*.42,(v.y-.42)*1.0); float clarao=exp(-dot(q,q)*5.2)*.20*(.86+.14*r(t*7.)); clarao*=smoothstep(${FORA.toFixed(1)},${(FORA * .55).toFixed(2)},abs(v.x))*smoothstep(1.75,1.2,v.y)*smoothstep(-.85,-.35,v.y);
    gl_FragColor=vec4(c*a+vec3(1.9,.82,.20)*clarao,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
mChamaViva.userData.ordem = 3;
const folha = new T.PlaneGeometry(2 * FORA, 2.6).translate(0, .45, 0);
export const formaChama = () => { const g = folha.clone(), n = 4, p = g.attributes.position, u = g.attributes.uv, G = new Float32Array(n * 4); for (let i = 0; i < n; i++) { u.setXY(i, p.getX(i), p.getY(i)); p.setXYZ(i, p.getX(i) * .004, max0(p.getY(i)) * .04, 0); G[i * 4 + 3] = 1; } g.setAttribute('aG', new T.BufferAttribute(G, 4)); return g; };
const max0 = v => v > 0 ? v : 0;
