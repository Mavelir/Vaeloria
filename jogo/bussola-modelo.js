// A bússola da Mavelir, feita toda por código: caixa de ouro envelhecido, tampa em flor de sete folhas e cristal azul no meio.
// O mostrador olha para +z e o alto dele é +y. Medidas em metros. Cada folha da tampa aponta para um símbolo do holograma.
import * as T from 'three';
import { relevo } from './efeitos.js';
export const N = 7, RAIO = .042;
const TAU = Math.PI * 2, trava = (v, a, b) => Math.min(b, Math.max(a, v)), S = (a, b, v) => { const t = trava((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const angulo = i => Math.PI / 2 - i * TAU / N; // o primeiro símbolo fica no alto e os outros seguem como no relógio
const folha = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// letras inventadas: um traço em pé, um arco, um ponto. não são de nenhuma língua
const GLIFOS = ['M0-9V9M0-5Q7-5 7 0Q7 4 0 4M-5 9H5', 'M-6 8Q-6-8 0-8Q6-8 6 8M-6 1H6M0-8V-11', 'M0-10L7 0L0 10L-7 0ZM0-3V3', 'M-6-8Q6-6 0 0Q-7 6 6 8M4-9L7-6', 'M0-10V10M-7-3Q0 3 7-3M-4 6H4', 'M-6 9L0-9L6 9M-3 2Q0 6 3 2', 'M-7-6Q0-12 7-6M0-9V9M-6 5Q0 10 6 5', 'M5-9Q-7-7-5 1Q-3 9 6 7M-5 0H4', 'M-5-9V6Q0 12 5 6V-9M-5-2H5', 'M0-10Q8-4 0 0Q-8 4 0 10M-6-6H-3M3 6H6', 'M-7 0Q0-9 7 0Q0 9-7 0M0-9V9'];
const glifo = (x, i, px, py, e, giro, cor, l) => { x.save(); x.translate(px, py); x.rotate(giro); x.scale(e, e); x.strokeStyle = cor; x.lineWidth = l / e; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(GLIFOS[i % GLIFOS.length])); x.restore(); };
const ramo = (x, cor, l, w, h, f = 1) => { // um ramo que sobe pelo meio, com folhas e caracóis dos dois lados
  x.strokeStyle = cor; x.fillStyle = cor; x.lineWidth = l; x.lineCap = 'round'; x.beginPath(); x.moveTo(w / 2, h); x.lineTo(w / 2, h * .06); x.stroke();
  for (let i = 0; i < 6; i++) { const y = h * (.93 - i * .145), a = w * (.40 - i * .052) * f; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(w / 2, y); x.bezierCurveTo(w / 2 + s * a * .5, y - h * .02, w / 2 + s * a * 1.05, y - h * .03, w / 2 + s * a * .92, y - h * .095); x.bezierCurveTo(w / 2 + s * a * .8, y - h * .135, w / 2 + s * a * .5, y - h * .11, w / 2 + s * a * .62, y - h * .07); x.stroke(); x.beginPath(); x.ellipse(w / 2 + s * a * .34, y - h * .055, w * .035, h * .035, s * .7, 0, TAU); x.fill(); } } };
const textura = (c, cor = true) => { const t = new T.CanvasTexture(c); if (cor) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
// gasta o ouro: manchas escuras no fundo dos desenhos e arranhões claros
const gasta = (x, w, h, n, s = 7) => { const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = r() * w, b = r() * h, q = 4 + r() * w * .09, g = x.createRadialGradient(a, b, 0, a, b, q), c = r() < .6 ? '40,26,8' : '246,214,140'; g.addColorStop(0, `rgba(${c},${.05 + r() * .10})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(a - q, b - q, q * 2, q * 2); } };

function mostrador() {
  const Z = 1024, m = Z / 2, [c, x] = folha(Z), [d, y] = folha(Z), g = x.createRadialGradient(m, m, 20, m, m, m); g.addColorStop(0, '#2f6a58'); g.addColorStop(.45, '#16392f'); g.addColorStop(1, '#0a1c17'); x.fillStyle = g; x.fillRect(0, 0, Z, Z); gasta(x, Z, Z, 90);
  const aro = (q, r, l, cor) => { q.beginPath(); q.arc(m, m, r, 0, TAU); q.lineWidth = l; q.strokeStyle = cor; q.stroke(); }, O = '#d2a75a'; y.fillStyle = '#000'; y.fillRect(0, 0, Z, Z);
  aro(x, 500, 22, '#8f6a30'); aro(x, 486, 5, '#f0cf8a'); aro(x, 400, 5, O); aro(x, 388, 2, O); aro(x, 250, 3, O); aro(y, 400, 3, '#8ff'); aro(y, 250, 2, '#5cc');
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU, r = i % 9 ? 412 : 424; x.strokeStyle = O; x.lineWidth = i % 9 ? 2 : 5; x.beginPath(); x.moveTo(m + Math.cos(a) * 402, m + Math.sin(a) * 402); x.lineTo(m + Math.cos(a) * r, m + Math.sin(a) * r); x.stroke(); }
  for (let i = 0; i < 21; i++) { const a = i / 21 * TAU, px = m + Math.sin(a) * 452, py = m - Math.cos(a) * 452; glifo(x, i * 4 + 1, px, py, 2.3, a, '#e6c480', 5); glifo(y, i * 4 + 1, px, py, 2.3, a, '#aef6ff', 5); }
  // rosa dos ventos em folhas: quatro grandes e quatro pequenas, metade clara e metade escura
  for (const [n, r, l, o] of [[4, 236, 52, Math.PI / 4], [4, 384, 62, 0]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + o; x.save(); x.translate(m, m); x.rotate(a); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(s * l * 1.35, -r * .34, 0, -r); x.closePath(); x.fillStyle = s < 0 ? '#e9c983' : '#8a6630'; x.fill(); } x.lineWidth = 3; x.strokeStyle = '#3a2609'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 1.35, -r * .34, 0, -r); x.quadraticCurveTo(-l * 1.35, -r * .34, 0, 0); x.stroke(); x.restore(); y.save(); y.translate(m, m); y.rotate(a); y.strokeStyle = '#4bb'; y.lineWidth = 2; y.beginPath(); y.moveTo(0, -60); y.lineTo(0, -r + 20); y.stroke(); y.restore(); }
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; x.save(); x.translate(m, m); x.rotate(a); x.strokeStyle = '#a98243'; x.lineWidth = 4; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, -262); x.bezierCurveTo(s * 50, -280, s * 66, -350, s * 26, -366); x.bezierCurveTo(s * 2, -372, s * 4, -334, s * 24, -342); x.stroke(); } x.restore(); }
  return [textura(c), textura(d)];
}
// folha da tampa: dobra na base (y = 0) e termina em ponta. A frente (+z) é o lado de dentro
function petala() {
  const L = RAIO * .985, U = 16, V = 8, P = [], t = [], I = [], F = [], borda = [];
  const ponto = (u, v, e) => { const meia = .4816 * RAIO * (1 - u) * (1 + .42 * u) * (.84 + .16 * Math.min(1, u * 7)), y = u * L; return [v * meia, y, y * y * 9.5 - v * v * meia * meia * 9 * (1 - u) + e]; };
  for (const e of [1, -1]) { const b = P.length / 3; for (let i = 0; i <= U; i++) for (let k = 0; k <= V; k++) { const u = i / U, v = k / V * 2 - 1; P.push(...ponto(u, v, e * .00045 * (1 - u * .6))); t.push(k / V, u); } const at = F.length; for (let i = 0; i < U; i++) for (let k = 0; k < V; k++) { const a = b + i * (V + 1) + k, c = a + V + 1; if (e > 0) F.push(a, a + 1, c, a + 1, c + 1, c); else F.push(a, c, a + 1, a + 1, c, c + 1); } I.push([at, F.length - at]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(t, 2)); g.setIndex(F); I.forEach(([a, n], i) => g.addGroup(a, n, i)); g.computeVertexNormals();
  for (let i = 0; i <= U; i++) borda.push(new T.Vector3(...ponto(i / U, -1, 0))); for (let i = U - 1; i >= 0; i--) borda.push(new T.Vector3(...ponto(i / U, 1, 0)));
  return { g, fio: new T.TubeGeometry(new T.CatmullRomCurve3(borda), 60, .00075, 5), ponta: new T.Vector3(...ponto(1, 0, 0)) };
}
// um céu de mentira só para o metal ter o que refletir
function reflexo(render) {
  const c = new T.Scene(), m = new T.Mesh(new T.SphereGeometry(5, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 p; void main(){ vec3 c=mix(vec3(.05,.07,.055),vec3(.55,.60,.56),smoothstep(-.5,.9,p.y)); c+=vec3(3.4,2.7,1.7)*smoothstep(.86,.97,dot(p,normalize(vec3(-.5,.75,.45)))); c+=vec3(.25,1.1,1.3)*smoothstep(.80,.97,dot(p,normalize(vec3(.8,.1,.55)))); c*=.75+.25*smoothstep(-.2,.2,sin(p.x*9.+p.y*5.)); gl_FragColor=vec4(c,1.); }' })); c.add(m);
  const P = new T.PMREMGenerator(render), r = P.fromScene(c, .02); P.dispose(); m.geometry.dispose(); m.material.dispose(); return r.texture;
}

export function criaModelo(render, simbolos) {
  const raiz = new T.Group(), envMap = reflexo(render), par = (a, b = a) => ({ color: a, emissive: b }); raiz.name = 'bussola'; raiz.visible = false;
  const mat = (o, env = 1) => new T.MeshStandardMaterial({ metalness: .88, roughness: .36, envMap, envMapIntensity: env, ...o }), poe = (g, m, pai = raiz) => { const q = new T.Mesh(g, m); q.castShadow = false; pai.add(q); return q; };
  const ouro = mat({ color: '#d0a354', roughness: .3 }, 1.35), ouroVelho = mat({ color: '#a67a3a', roughness: .42 }, 1.25), esmeralda = mat({ ...par('#1f9a5c', '#0f7a45'), emissiveIntensity: .5, metalness: .1, roughness: .12 }, 1.5), cristal = mat({ ...par('#9fefff', '#4fe3ff'), emissiveIntensity: 1, metalness: 0, roughness: .08 }, 1.4);
  // caixa, com uma trança de dois ramos na beirada
  poe(new T.LatheGeometry([[0, -.0105], [.022, -.0112], [.034, -.0098], [.0405, -.0058], [.0440, -.0008], [.0436, .0022], [.0412, .0034], [.0385, .0030], [.0378, .0008]].map(p => new T.Vector2(...p)), 84).rotateX(Math.PI / 2), ouroVelho);
  for (const s of [0, Math.PI]) poe(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 168 }, (_, i) => { const a = i / 168 * TAU, k = a * 21 + s; return new T.Vector3(Math.cos(a) * (.0437 + .0011 * Math.cos(k)), Math.sin(a) * (.0437 + .0011 * Math.cos(k)), .0004 + .0013 * Math.sin(k)); }), true), 420, .00068, 5, true), ouro);
  const argola = poe(new T.TorusGeometry(.0062, .0011, 8, 28), ouro); argola.position.set(0, -.0502, -.001); // por onde passaria a corrente
  const [md, me] = mostrador(), face = poe(new T.CircleGeometry(.0382, 72), mat({ map: md, normalMap: relevo(md, 1.4), emissive: '#7fefff', emissiveMap: me, emissiveIntensity: 0, metalness: .35, roughness: .42 })); face.position.z = .0012;
  // tampa: sete folhas
  const [ce, xe] = folha(256, 512); { const g = xe.createLinearGradient(0, 512, 0, 0); g.addColorStop(0, '#8d6730'); g.addColorStop(.6, '#b98d48'); g.addColorStop(1, '#d9b36a'); xe.fillStyle = g; xe.fillRect(0, 0, 256, 512); ramo(xe, '#4a3010', 8, 256, 512); ramo(xe, '#edca84', 3, 256, 512); gasta(xe, 256, 512, 50); }
  const [ci, xi] = folha(256, 512); { const g = xi.createLinearGradient(0, 512, 0, 0); g.addColorStop(0, '#12291c'); g.addColorStop(.55, '#25482c'); g.addColorStop(1, '#5c7a3c'); xi.fillStyle = g; xi.fillRect(0, 0, 256, 512); ramo(xi, '#3a2a10', 11, 256, 512, 1.05); ramo(xi, '#f0c878', 6, 256, 512, 1.05); gasta(xi, 256, 512, 30, 11); xi.beginPath(); xi.ellipse(128, 333, 60, 87, 0, 0, TAU); xi.fillStyle = '#0b2a25'; xi.fill(); xi.lineWidth = 9; xi.strokeStyle = '#3a2a10'; xi.stroke(); xi.lineWidth = 6; xi.strokeStyle = '#f0c878'; xi.stroke(); }
  const te = textura(ce), ti = textura(ci), fora = mat({ map: te, normalMap: relevo(te, 2.2), roughness: .4 }, 1.1), dentro = mat({ map: ti, normalMap: relevo(ti, 1.4), metalness: .22, roughness: .56, emissive: '#7fdcc0', emissiveMap: ti, emissiveIntensity: .1 }, .6), P = petala(), petalas = [], gema = new T.OctahedronGeometry(.0030).scale(1, 1.35, .7), gota = new T.SphereGeometry(.0013, 10, 8);
  const [cg, xg] = folha(128 * N, 128); simbolos.forEach((s, i) => { xg.save(); xg.translate(i * 128 + 12, 12); xg.scale(104 / 64, 104 / 64); xg.strokeStyle = '#fff'; xg.lineWidth = 2.6; xg.lineCap = xg.lineJoin = 'round'; xg.stroke(new Path2D(s.traco)); xg.restore(); }); const tg = textura(cg, false);
  for (let i = 0; i < N; i++) {
    const a = angulo(i), pivo = new T.Group(), dobra = new T.Group(); pivo.position.set(Math.cos(a) * .0418, Math.sin(a) * .0418, .0036); pivo.rotation.z = a - Math.PI / 2; pivo.add(dobra); raiz.add(pivo); poe(P.g, [dentro, fora], dobra); poe(P.fio, ouro, dobra); poe(gota, esmeralda, dobra).position.copy(P.ponta);
    const g = new T.PlaneGeometry(.0125, .0125), uv = g.attributes.uv; for (let k = 0; k < 4; k++) uv.setX(k, (i + uv.getX(k)) / N); const runa = poe(g, new T.MeshBasicMaterial({ map: tg, color: '#8ff4ff', transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 }), dobra); runa.position.set(0, .0145, .0032); runa.rotation.x = .24; runa.renderOrder = 4;
    const b = a + Math.PI / N, j = poe(gema, esmeralda); j.position.set(Math.cos(b) * .0438, Math.sin(b) * .0438, .0024); j.rotation.z = b; petalas.push({ dobra, pivo, runa, luz: 0 });
  }
  // por dentro: agulha, dois aros que sobem girando e o cristal de onde sai a luz
  const agulha = new T.Group(); agulha.position.z = .0042; raiz.add(agulha); const lado = (s, m) => poe(new T.ShapeGeometry(new T.Shape([[0, s * .0305], [.0034, s * .004], [0, 0], [-.0034, s * .004]].map(p => new T.Vector2(...p)))), m, agulha); lado(1, mat({ ...par('#bff6ff', '#35d6f5'), emissiveIntensity: 1.3, metalness: .2, roughness: .2, side: T.DoubleSide })); lado(-1, mat({ color: '#a87c3a', side: T.DoubleSide })); poe(new T.CylinderGeometry(.0026, .0032, .002, 20).rotateX(Math.PI / 2), ouro, agulha);
  const aros = [.0335, .0265].map(r => poe(new T.TorusGeometry(r, .00062, 6, 72), ouro)), pedra = poe(new T.OctahedronGeometry(.0044).scale(.8, .8, 1.25), cristal);

  // ---------- o holograma: um círculo de luz em volta da bússola, sempre de frente para quem joga ----------
  const [ch, h] = folha(1024); h.fillStyle = '#000'; h.fillRect(0, 0, 1024, 1024); h.globalCompositeOperation = 'lighter'; h.translate(512, 512); { const aro = (r, l, c) => { h.beginPath(); h.arc(0, 0, r, 0, TAU); h.lineWidth = l; h.strokeStyle = c; h.stroke(); };
    // vermelho: o anel de letras; verde: a estrela de sete pontas; azul: marcas finas
    aro(498, 3, '#f00'); aro(442, 2, '#f00'); aro(504, 1.5, '#900'); for (let i = 0; i < 49; i++) { const a = i / 49 * TAU; glifo(h, i * 5 + 2, Math.sin(a) * 470, -Math.cos(a) * 470, 1.55, a, i % 7 ? '#c00' : '#f00', 2.6); }
    const V = i => { const a = angulo(i); return [Math.cos(a) * 418, -Math.sin(a) * 418]; }; for (const [p, c] of [[2, '#0a0'], [3, '#060']]) for (let i = 0; i < N; i++) { h.beginPath(); h.moveTo(...V(i)); h.lineTo(...V(i + p)); h.lineWidth = 1.8; h.strokeStyle = c; h.stroke(); } for (let i = 0; i < N; i++) { h.beginPath(); h.arc(...V(i), 9, 0, TAU); h.lineWidth = 2; h.strokeStyle = '#0f0'; h.stroke(); }
    aro(330, 1.5, '#00a'); aro(316, 1, '#006'); aro(232, 1.5, '#008'); for (let i = 0; i < 84; i++) { const a = i / 84 * TAU, r = i % 7 ? 322 : 340; h.beginPath(); h.moveTo(Math.cos(a) * 300, Math.sin(a) * 300); h.lineTo(Math.cos(a) * r, Math.sin(a) * r); h.lineWidth = i % 7 ? 1.5 : 3; h.strokeStyle = i % 7 ? '#007' : '#00f'; h.stroke(); } for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; h.save(); h.rotate(a); h.beginPath(); h.moveTo(0, -240); h.quadraticCurveTo(20, -266, 0, -296); h.quadraticCurveTo(-20, -266, 0, -240); h.lineWidth = 1.8; h.strokeStyle = '#00d'; h.stroke(); h.restore(); } }
  const cenaH = new T.Scene(), th = textura(ch, false), u = { tR: { value: th }, uT: { value: 0 }, uL: { value: 0 }, uA: { value: 0 }, uB: { value: .25 }, uQ: { value: -1 }, uF: { value: 0 } };
  const disco = new T.Mesh(new T.PlaneGeometry(2.3, 2.3), new T.ShaderMaterial({ uniforms: u, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform sampler2D tR; uniform float uT,uL,uA,uB,uQ,uF; float h(float n){ return fract(sin(n*12.9898)*43758.5453); } float nz(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(i),h(i+1.),f); }
      vec3 le(float a,float e){ float c=cos(a),s=sin(a); return texture2D(tR,mat2(c,-s,s,c)*p/e*.5+.5).rgb; }
      void main(){ float r=length(p),a=atan(p.y,p.x),nasce=smoothstep(uA*1.25,uA*1.25-.25,r);
        // as letras giram para um lado, a estrela quase parada, as marcas para o outro
        float li=le(uT*.045,1.).r*1.05+le(sin(uT*.3)*.02,1.).g*.42+le(-uT*.07,1.).b*.55; li*=nasce*step(r,1.);
        float onda=smoothstep(.05,0.,abs(r-uA*1.2))*(1.-uA)*1.6; // a borda que se abre
        float v=nz(a*6.5+uT*.5+40.)*nz(-a*11.+uT*.33+90.),raio=v*smoothstep(1.05,uB*.9,r)*smoothstep(uB*.75,uB*1.5,r)*.42;
        float halo=exp(-max(0.,r-uB)*5.2)*smoothstep(uB*.55,uB*1.25,r)*.17+smoothstep(1.,.9,r)*.05;
        // o pedaço do círculo que aponta para o símbolo escolhido
        float q=uQ<0.?0.:smoothstep(.30,.05,abs(mod(a-uQ+3.14159,6.28318)-3.14159))*smoothstep(uB,uB+.2,r)*smoothstep(1.02,.8,r)*uF;
        float fina=.92+.08*sin(gl_FragCoord.y*1.6-uT*9.); vec3 az=vec3(.36,.95,1.),ou=vec3(1.,.83,.48); vec3 c=mix(az,ou,smoothstep(.84,.90,r)*.75)*li*1.25+az*(raio+halo+onda)+mix(az,ou,.55)*q*(.28+li*1.3); gl_FragColor=vec4(c*uL*fina,1.); }` })); disco.frustumCulled = false; disco.renderOrder = 1; cenaH.add(disco);
  const n = 90, se = new Float32Array(n * 4).map(() => Math.random()), gp = new T.BufferGeometry(); gp.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); gp.setAttribute('s', new T.BufferAttribute(se, 4)); const up = { uT: u.uT, uL: u.uL, uR: { value: .2 }, uPx: { value: 1 } };
  const poeira = new T.Points(gp, new T.ShaderMaterial({ uniforms: up, transparent: true, blending: T.AdditiveBlending, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'attribute vec4 s; uniform float uT,uR,uPx; varying float f; varying float k; void main(){ float t=fract(s.x+uT*(.05+.07*s.y)),a=s.z*6.283+t*(s.w-.5)*3.; vec3 q=vec3(cos(a),sin(a),0.)*mix(.10,1.05,t)+vec3(0.,t*.12,t*.35*(s.w-.3)); f=sin(t*3.14159)*(.5+.5*sin(uT*3.+s.y*40.)); k=s.w; gl_Position=projectionMatrix*modelViewMatrix*vec4(q*uR,1.); gl_PointSize=(1.5+3.5*s.y*s.y)*uPx; }', fragmentShader: 'varying float f; varying float k; uniform float uL; void main(){ float d=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(mix(vec3(.45,.97,1.),vec3(1.,.84,.5),step(.6,k))*pow(max(0.,1.-d),1.6)*f*uL*1.3,1.); }' })); poeira.frustumCulled = false; poeira.renderOrder = 2; cenaH.add(poeira);

  const fechada = Math.PI - .30;
  return { raiz, cenaH, disco, poeira, u, up, petalas, agulha,
    // abre: 0 fechada, 1 aberta; luz: 0 a 1; escolhida: símbolo em destaque (-1 = nenhum); norte: giro da agulha no mostrador
    move(dt, t, { abre, luz, escolhida, norte }) {
      for (let i = 0; i < N; i++) { const p = petalas[i], k = S(i * .045, .68 + i * .045, abre), mola = Math.sin(k * Math.PI) * .10; p.dobra.rotation.x = fechada + (.20 - fechada) * k - mola; p.dobra.rotation.y = .10 * (1 - k); /* fechadas, uma apoia na outra */ p.luz += ((i === escolhida ? 1 : .34) * luz - p.luz) * Math.min(1, dt * 9); p.runa.material.opacity = p.luz * (.9 + .1 * Math.sin(t * 2 + i)); p.dobra.scale.setScalar(1 + .07 * Math.max(0, p.luz - .34)); }
      const k = S(.35, 1, abre); aros[0].position.z = .005 + .011 * k; aros[1].position.z = .005 + .017 * k; aros[0].rotation.set(Math.sin(t * .7) * .5 * k, Math.cos(t * .55) * .5 * k, 0); aros[1].rotation.set(Math.cos(t * .8) * .8 * k, Math.sin(t * .65) * .8 * k, 0); pedra.position.z = .0085 + (.016 + Math.sin(t * 1.7) * .0012) * k; pedra.rotation.z = t * .8; pedra.scale.setScalar(.55 + .45 * k);
      cristal.emissiveIntensity = .5 + 2.4 * luz; face.material.emissiveIntensity = (1.15 + .15 * Math.sin(t * 1.6)) * luz; esmeralda.emissiveIntensity = .35 + .6 * luz; dentro.emissiveIntensity = .1 + .35 * luz; agulha.rotation.z = norte;
    } };
}
