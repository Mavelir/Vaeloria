// A imagem final da tela inicial: brilho suave em baixa resolução, a ondulação da onda, o clarão e as bordas escuras.
import * as T from 'three';
export function criaLente(render) {
  const op = { type: T.HalfFloatType, depthBuffer: false }, rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 2 }), p = [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(4, 4, op)), cena = new T.Scene(), cam = new T.Camera(), q = new T.Mesh(new T.PlaneGeometry(2, 2)); q.frustumCulled = false; cena.add(q);
  const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', mk = (uniforms, fragmentShader) => new T.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader, depthTest: false, depthWrite: false });
  const claro = mk({ a: { value: null }, e: { value: new T.Vector2() }, c: { value: .55 } }, 'varying vec2 v; uniform sampler2D a; uniform vec2 e; uniform float c; void main(){ vec3 s=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.); vec3 t=min(texture2D(a,v+o*e).rgb,vec3(9.)); float l=max(t.r,max(t.g,t.b)); s+=t*smoothstep(c*.35,c*2.,l); } gl_FragColor=vec4(s*.25,1.); }');
  const borra = mk({ a: { value: null }, e: { value: new T.Vector2() } }, 'varying vec2 v; uniform sampler2D a; uniform vec2 e; void main(){ vec3 s=texture2D(a,v).rgb*.1964; s+=(texture2D(a,v+e*1.41).rgb+texture2D(a,v-e*1.41).rgb)*.2969; s+=(texture2D(a,v+e*3.29).rgb+texture2D(a,v-e*3.29).rgb)*.0945; s+=(texture2D(a,v+e*5.18).rgb+texture2D(a,v-e*5.18).rgb)*.0104; gl_FragColor=vec4(s,1.); }');
  const u = { a: { value: rt.texture }, b: { value: p[0].texture }, c: { value: p[2].texture }, uAsp: { value: 1 }, uCentro: { value: new T.Vector2(.5, .5) }, uOnda: { value: 0 }, uForca: { value: 0 }, uClarao: { value: 0 }, uCor: { value: new T.Color() }, uEscuro: { value: 0 }, uT: { value: 0 } };
  const fim = mk(u, `varying vec2 v; uniform sampler2D a,b,c; uniform float uAsp,uOnda,uForca,uClarao,uEscuro,uT; uniform vec2 uCentro; uniform vec3 uCor;
    void main(){ vec2 p=v; if(uForca>.002){ vec2 d=(v-uCentro)*vec2(uAsp,1.); float r=length(d), k=exp(-pow((r-uOnda)*7.,2.)); p-=d/max(r,.001)*k*uForca*.03*vec2(1./uAsp,1.); }
      vec3 x=texture2D(a,p).rgb+texture2D(b,p).rgb*.55+texture2D(c,p).rgb*.75; vec2 w=(v-.5)*vec2(1.,1.1); float vg=1.-smoothstep(.12,.72,dot(w,w)*1.9)*.8; x*=vg; float cd=length((v-uCentro)*vec2(uAsp,1.)); float lu=min(1.,uClarao*.2); x+=mix(mix(uCor,vec3(1.),.35)+.10*cos(6.283*(cd*1.1-uT*.35+vec3(0.,.33,.66))),vec3(1.,.93,.90),lu*.8)*uClarao*mix(vg,1.,lu)*(.05+.10*exp(-cd*cd*1.2)+1.5*exp(-cd*cd*9.)); x*=1.-uEscuro;
      float g=fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453); gl_FragColor=vec4(x,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=(g-.5)*.012; }`);
  const tam = new T.Vector2(); let escala = 1; const passa = (m, para) => { q.material = m; render.setRenderTarget(para); render.render(cena, cam); };
  return { u, rt, set escala(v) { escala = v; }, get escala() { return escala; }, desenha(c, k) {
    render.getDrawingBufferSize(tam); const w = Math.max(2, tam.x * escala | 0), h = Math.max(2, tam.y * escala | 0); if (rt.width !== w || rt.height !== h) { rt.setSize(w, h); p[0].setSize(w >> 2, h >> 2); p[1].setSize(w >> 2, h >> 2); p[2].setSize(w >> 4, h >> 4); p[3].setSize(w >> 4, h >> 4); }
    const s = render.shadowMap.autoUpdate; render.shadowMap.autoUpdate = false; if (u.uEscuro.value < .999) { render.setRenderTarget(rt); render.render(c, k); claro.uniforms.a.value = rt.texture; claro.uniforms.e.value.set(1 / w, 1 / h); claro.uniforms.c.value = .55; passa(claro, p[0]);
      const b = (de, tmp) => { borra.uniforms.a.value = de.texture; borra.uniforms.e.value.set(1 / de.width, 0); passa(borra, tmp); borra.uniforms.a.value = tmp.texture; borra.uniforms.e.value.set(0, 1 / de.height); passa(borra, de); }; b(p[0], p[1]); claro.uniforms.a.value = p[0].texture; claro.uniforms.e.value.set(1.5 / p[0].width, 1.5 / p[0].height); claro.uniforms.c.value = .02; passa(claro, p[2]); b(p[2], p[3]); }
    u.uAsp.value = w / h; passa(fim, null); render.shadowMap.autoUpdate = s; }, dorme() { for (const r of [rt, ...p]) { r.setSize(4, 4); } } };
}
