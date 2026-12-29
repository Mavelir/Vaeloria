// A lente: junta floresta e mãos, desfoca, distorce e escurece. É o único efeito de tela da abertura.
import * as T from 'three';
export function criaLente(render) {
  const op = { type: T.HalfFloatType, depthBuffer: true }, rtC = new T.WebGLRenderTarget(4, 4, { ...op, samples: 2 }), rtM = new T.WebGLRenderTarget(4, 4, { ...op, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }), u = { uC: { value: rtC.texture }, uM: { value: rtM.texture }, uFoco: { value: 0 }, uMao: { value: 0 }, uOnda: { value: 0 }, uEscuro: { value: 1 }, uT: { value: 0 }, uP: { value: new T.Vector2(1, 1) } };
  const mat = new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `
    varying vec2 v; uniform sampler2D uC,uM; uniform float uFoco,uMao,uOnda,uEscuro,uT; uniform vec2 uP;
    vec2 torta(vec2 p, float k){ vec2 c=p-.5; float r=length(c*vec2(uP.y/uP.x,1.)); p+=c*sin(r*16.-uT*3.4)*.05*k; p.x+=sin(p.y*9.+uT*1.9)*.016*k+sin(p.y*31.-uT*4.)*.004*k; p.y+=cos(p.x*7.-uT*1.4)*.014*k; float f=step(.93,fract(sin(floor(p.y*18.)*12.9+floor(uT*7.))*43758.5))*smoothstep(.45,1.,k); p.x+=f*.035; return abs(1.-abs(1.-p)); }
    vec2 disco(int i, float n){ float a=float(i)*2.39996; return vec2(cos(a),sin(a))*sqrt((float(i)+.5)/n); }
    void main(){ float k=uOnda; vec2 p=k>.001?torta(v,k):v; vec3 c;
      if(uFoco>.02){ vec2 r=uFoco*uFoco*vec2(uP.x/uP.y,1.)*.045+vec2(.0015); c=vec3(0.); for(int i=0;i<20;i++) c+=texture2D(uC,p+disco(i,20.)*r).rgb; c/=20.; }
      else c=texture2D(uC,p).rgb;
      if(k>.03){ vec2 d=(v-.5)*k*.022; c.r=mix(c.r,texture2D(uC,p+d).r,.85); c.b=mix(c.b,texture2D(uC,p-d).b,.85); }
      vec2 q=k>.001?torta(v,k*.45):v; vec4 m=vec4(0.); if(uMao>.03){ vec2 r=uMao*vec2(uP.x/uP.y,1.)*.02; for(int i=0;i<18;i++) m+=texture2D(uM,q+disco(i,18.)*r,uMao*2.6); m/=18.; } else m=texture2D(uM,q);
      c=c*(1.-m.a)+m.rgb; vec2 w=(v-.5)*vec2(1.05,1.15); c*=1.-smoothstep(.22,.82,dot(w,w)*1.7)*(.62+k*.3); float l=dot(c,vec3(.3,.6,.1)); c=mix(c,l*vec3(.78,1.,1.1),k*.35);
      gl_FragColor=vec4(c*(1.-uEscuro),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }); const cena = new T.Scene(), cam = new T.Camera(), q = new T.Mesh(new T.PlaneGeometry(2, 2), mat), preto = new T.Color(0), tam = new T.Vector2(), velha = new T.Color(); q.frustumCulled = false; cena.add(q);
  return { u, rtC, rtM, desenha(floresta, camF, maos, camM) {
    render.getDrawingBufferSize(tam); if (rtC.width !== tam.x || rtC.height !== tam.y) { rtC.setSize(tam.x, tam.y); rtM.setSize(Math.ceil(tam.x * .7), Math.ceil(tam.y * .7)); u.uP.value.set(tam.y, tam.x); }
    if (u.uEscuro.value < .999) { render.setRenderTarget(rtC); render.render(floresta, camF); render.getClearColor(velha); const a = render.getClearAlpha(); render.setRenderTarget(rtM); render.setClearColor(preto, 0); render.clear(); render.render(maos, camM); render.setClearColor(velha, a); render.setRenderTarget(null); } render.render(cena, cam);
  }, larga() { rtC.dispose(); rtM.dispose(); mat.dispose(); q.geometry.dispose(); } };
}
