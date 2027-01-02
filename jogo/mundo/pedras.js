// A pedra do vilarejo. O desenho é projetado pelo lugar onde a pedra está no mundo (três lados), então não estica nem forma leque.
// Musgo nasce onde a chuva para; perto do laguinho, do riacho e das quedas a pedra fica escura e molhada.
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { S, dado, ruido, AGUA } from './terreno.js';
import { texRelva } from './grama.js';
import { nuvem } from './superficies.js';
import { LAGUINHO, RIACHO } from './morro.js';
const N = 512, M = N - 1;

// vermelho e verde: inclinação; azul: altura; alfa: manchas de cor
let feita; export const texRocha = () => {
  if (feita) return feita; const G = nuvem(N, N, 4, 4, 61, 5), F = nuvem(N, N, 40, 40, 62, 3), E = nuvem(N, N, 3, 20, 63, 3), C = nuvem(N, N, 5, 4, 64, 4), D = nuvem(N, N, 9, 11, 66, 3), A = nuvem(N, N, 3, 3, 65, 5), H = new Float32Array(N * N), o = new Uint8Array(N * N * 4);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const e = E[((y + ((G[i] - .5) * 70 | 0)) & M) * N + x], fenda = S(.016, 0, Math.abs(C[i] - .5)) * S(.50, .62, A[i]), quina = 1 - Math.abs(D[i] * 2 - 1); H[i] = .5 + (G[i] - .5) * .75 + (e - .5) * .55 + (quina - .72) * .42 + (F[i] - .5) * .30 - fenda * .13; }
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const gx = (H[y * N + (x + M & M)] - H[y * N + (x + 1 & M)]) * 7, gy = (H[(y + M & M) * N + x] - H[(y + 1 & M) * N + x]) * 7, l = 1 / Math.sqrt(gx * gx + gy * gy + 1), v = [gx * l * .5 + .5, gy * l * .5 + .5, H[i], S(.28, .72, A[i])]; for (let q = 0; q < 4; q++) o[i * 4 + q] = Math.min(1, Math.max(0, v[q])) * 255; }
  const t = feita = new T.DataTexture(o, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 6; t.needsUpdate = true; return t;
};

const n2 = v => v.toFixed(2), P2 = a => `vec2(${a.map(n2)})`;
// g devolve a inclinação no mundo; o resultado é (altura, mancha)
export const GLSL_ROCHA = `
  uniform sampler2D uRocha;
  vec2 rocha3( vec3 p, vec3 dx, vec3 dy, vec3 w, float e, out vec3 g ) { g = vec3( 0. ); vec2 r = vec2( 0. ); vec4 t; vec2 q;
    if ( w.x > .0 ) { t = textureGrad( uRocha, p.zy * e, dx.zy * e, dy.zy * e ); q = t.xy * 2. - 1.; g += w.x * vec3( 0., q.y, q.x ); r += w.x * t.zw; }
    if ( w.y > .0 ) { t = textureGrad( uRocha, p.xz * e + .37, dx.xz * e, dy.xz * e ); q = t.xy * 2. - 1.; g += w.y * .55 * vec3( q.x, 0., q.y ); r += w.y * t.zw; }
    if ( w.z > .0 ) { t = textureGrad( uRocha, p.xy * e + .61, dx.xy * e, dy.xy * e ); q = t.xy * 2. - 1.; g += w.z * vec3( q.x, q.y, 0. ); r += w.z * t.zw; }
    return r; }
  vec3 lados( vec3 n ) { vec3 w = pow( abs( n ), vec3( 4. ) ); w = max( w / ( w.x + w.y + w.z ) - .10, 0. ); return w / ( w.x + w.y + w.z ); }`;
const AGUA_PERTO = `
  float reta( vec2 p, vec2 a, vec2 b ) { vec2 k = p - a, q = b - a; return length( k - q * clamp( dot( k, q ) / dot( q, q ), 0., 1. ) ); }
  float molhado( vec3 p, vec2 r ) { if ( p.x < -8.5 || p.x > -1. || p.z < 5.5 || p.z > 20. ) return 0.; float k = ( r.x - .5 ) * .16 + ( r.y - .5 ) * .10, poca = smoothstep( ${n2(LAGUINHO.r + .9)}, ${n2(LAGUINHO.r + .5)}, distance( p.xz, ${P2([LAGUINHO.x, LAGUINHO.z])} ) ) * smoothstep( .17, .05, p.y - ${n2(LAGUINHO.y)} - k );
    float d = 9.; ${RIACHO.slice(1).map((b, i) => `d = min( d, reta( p.xz, ${P2(RIACHO[i])}, ${P2(b)} ) );`).join(' ')} return max( poca, smoothstep( 1.05, .55, d + ( r.y - .5 ) * .7 ) ); }`;

let relva; const prontas = {};
// musgo: quanto a pedra é tomada por ele; escala: vezes que o desenho repete por metro; nivel: altura da água em volta
// solta: pedra do mato, sem relva pintada nem beira d'água do vilarejo; lod: [de, até] em metros, trocando pontilhado
// piso: pedra de pisar; o uv de cada ponto diz quanto musgo (x) e quanto desgaste de quina (y) há ali
export function matRocha({ musgo = .7, escala = .42, nivel, piso, solta, lod } = {}) {
  const k = [musgo, escala, nivel, piso, solta, lod].join('|'); if (prontas[k]) return prontas[k]; const m = prontas[k] = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  m.customProgramCacheKey = () => 'rocha' + k; m.onBeforeCompile = s => { s.uniforms.uRocha = { value: texRocha() }; s.uniforms.uRelva = { value: relva ||= texRelva() };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vP3, vN3;${piso ? ' varying vec2 vPiso;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 w = vec4( position, 1. ); vec3 n = objectNormal;${piso ? ' vPiso = uv;' : ''}
      #ifdef USE_INSTANCING
        w = instanceMatrix * w; n = mat3( instanceMatrix ) * n;
      #endif
      vP3 = ( modelMatrix * w ).xyz; vN3 = mat3( modelMatrix ) * n; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP3, vN3;${piso ? ' varying vec2 vPiso;' : ''} vec3 inclina; float umido;${solta ? ' float altoS;' : ''} uniform sampler2D uRelva;${GLSL_ROCHA}${AGUA_PERTO}${solta ? ' float hP( vec3 p ) { p = fract( p * .1031 ); p += dot( p, p.zyx + 31.32 ); return fract( ( p.x + p.y ) * p.z ); } float nP( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3. - 2. * f ); return mix( mix( mix( hP( i ), hP( i + vec3( 1, 0, 0 ) ), f.x ), mix( hP( i + vec3( 0, 1, 0 ) ), hP( i + vec3( 1, 1, 0 ) ), f.x ), f.y ), mix( mix( hP( i + vec3( 0, 0, 1 ) ), hP( i + vec3( 1, 0, 1 ) ), f.x ), mix( hP( i + vec3( 0, 1, 1 ) ), hP( i + 1. ), f.x ), f.y ), f.z ); }' : ''}`)
      .replace('#include <color_fragment>', `{ vec3 N = normalize( vN3 ), w = lados( N ), dx = dFdx( vP3 ), dy = dFdy( vP3 ), g2; vec2 r = rocha3( vP3, dx, dy, w, ${n2(escala)}, inclina ); inclina *= 1.25; float perto = smoothstep( 11., 3., distance( vP3, cameraPosition ) ), fino = r.x;
        if ( perto > 0. ) { vec2 q = rocha3( vP3.zxy + 3.7, dx.zxy, dy.zxy, w.zxy, ${n2(escala * 4.6)}, g2 ); inclina += g2.yzx * 1.05 * perto; fino = mix( r.x, r.x * .55 + q.x * .45, perto ); }
        vec3 c = vColor; float relva = ${solta ? '0.' : 'smoothstep( .0, .03, c.g - c.r )'}, lim;
        vec3 pd = c * mix( .42, 1.30, smoothstep( .22, .78, fino ) ) * mix( vec3( .84, .92, 1.04 ), vec3( 1.10, 1., .86 ), r.y ); pd = mix( pd, vec3( .34, .35, .27 ) * ( .6 + fino * .8 ), smoothstep( .80, .95, r.y ) * smoothstep( .45, .6, fino ) * .45 ); // líquen claro
        ${piso ? 'pd = mix( vec3( dot( pd, vec3( .3333 ) ) ) * vec3( 1.04, 1., .92 ), pd, .55 ); pd *= mix( 1., .62 + fino * .75, vPiso.x ); pd = mix( pd, pd * 1.32 + .018, vPiso.y * smoothstep( .30, .62, fino ) ); inclina *= mix( .95, .55, smoothstep( .8, 1., N.y ) * ( 1. - vPiso.x ) );' : ''}
        lim = ${piso ? 'smoothstep( .52, .86, vPiso.x + ( r.y - .5 ) * .85 + ( .5 - fino ) * .75 )' : 'smoothstep( .38, .82, N.y + ( r.y - .5 ) * .9 + ( .5 - r.x ) * .7 + inclina.y * .35 )'} * ${n2(musgo)}; pd = mix( pd, mix( vec3( .030, .045, .012 ), vec3( .135, .165, .050 ), smoothstep( .3, .75, fino ) ), lim );
        umido = ${solta ? 'smoothstep( .10, -.10, vP3.y - ' + n2(AGUA) + ' - ( r.x - .5 ) * .16 )' : nivel === undefined ? 'molhado( vP3, r )' : `smoothstep( .17, .04, vP3.y - ${n2(nivel)} - ( r.x - .5 ) * .16 )`} * ( 1. - relva ); pd = mix( pd, pd * mix( vec3( .36, .40, .36 ), vec3( .50, .54, .44 ), fino ), umido );
        vec3 rv = c; if ( relva > 0. ) { float re = ( texture2D( uRelva, vP3.xz * .8 ).r * .72 + texture2D( uRelva, mat2( .8, .6, -.6, .8 ) * vP3.xz * .47 ).r * .28 ) / ${(relva.userData.media).toFixed(3)}; rv *= mix( vec3( .42, .50, .42 ), vec3( 1.58, 1.50, 1.42 ), clamp( ( re - 1. ) * .85 + .5, 0., 1. ) ) * ( .48 + r.y * .20 ); } // a mesma relva pintada do chão
        diffuseColor.rgb *= mix( pd, rv, relva ); inclina *= ( 1. - relva * .5 ) * ( 1. - lim * .45 ); ${solta ? `{ /* fendas que atravessam a pedra inteira e grão que aparece de perto */ float wp = length( fwidth( vP3 ) ), t1 = nP( vP3 * 17. ), tf = t1 * .40 + .60 * mix( .5, nP( vP3 * 46. ) * .6 + .4 * mix( .5, nP( vP3 * 125. ), 1. - smoothstep( .3, 1., wp * 125. ) ), 1. - smoothstep( .35, 1.1, wp * 46. ) ), ml = smoothstep( .40, .62, lim * .92 + ( tf - .5 ) * .85 ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( .030, .044, .012 ), vec3( .205, .235, .070 ), smoothstep( .30, .70, tf * .85 + r.x * .15 ) ) * mix( .8, 1.15, r.y ), ml * .80 ); lim = max( lim, ml ); // tufinhos de musgo, com a beirada picotada
          { float gs = mix( .5, nP( vP3 * vec3( 52., 44., 52. ) + 11. ) * .6 + .4 * mix( .5, nP( vP3 * 118. + 5. ), 1. - smoothstep( .3, 1., wp * 118. ) ), 1. - smoothstep( .35, 1.1, wp * 52. ) ); vec3 md = c * mix( vec3( .90, .95, 1.02 ), vec3( 1.06, 1., .90 ), r.y ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( diffuseColor.rgb, md * .92, .42 ) * ( .66 + .68 * smoothstep( .22, .78, gs ) ), 1. - ml ); altoS = gs * .0050 * ( 1. - ml ); } // grão de pedra quebrada, nítido de perto
          vec3 f = vP3 * vec3( 1.1, 2.7, 1.1 ) + ( nP( vP3 * 2.1 ) - .5 ) * .9; float a = nP( f ) * .75 + nP( f * 3.1 + 7. ) * .25, e = abs( a - .5 ), lf = fwidth( a ), onde = smoothstep( .46, .62, nP( vP3 * 1.3 + 20. ) ); float fenda = ( 1. - smoothstep( .004, .014 + lf, e ) ) * onde, luz = ( 1. - smoothstep( .014, .040 + lf, e ) ) * onde; diffuseColor.rgb *= 1. + luz * .16; diffuseColor.rgb *= 1. - fenda * .58 * ( 1. - lim * .7 ); vec3 g = vP3 * 190.; float gr = nP( g ) * ( 1. - smoothstep( .3, 1., length( fwidth( g ) ) ) ); diffuseColor.rgb *= 1. + ( gr - .5 ) * .30 * ( 1. - lim ) * step( 1e-4, gr ); float li = smoothstep( .58, .66, nP( vP3 * 6.5 + 40. ) * .72 + nP( vP3 * 31. ) * .28 ) * smoothstep( -.2, .5, N.y ) * ( 1. - lim ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( .36, .37, .28 ) * ( .55 + fino * .8 ), li * .55 ); altoS += ml * ( .6 + tf ) * .012 - fenda * .010 + ( gr - .5 ) * .0012; }` : ''} }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( .96, .52, umido );')
      .replace('#include <normal_fragment_maps>', 'normal = normalize( normal + ( viewMatrix * vec4( inclina, 0. ) ).xyz );' + (solta ? ' { vec3 sx = dFdx( - vViewPosition ), sy = dFdy( - vViewPosition ), r1 = cross( sy, normal ), r2 = cross( normal, sx ); float dt = dot( sx, r1 ); vec3 gr = sign( dt ) * ( dFdx( altoS ) * r1 + dFdy( altoS ) * r2 ); normal = normalize( abs( dt ) * normal - gr + normal * 1e-9 ); }' : ''));
    if (lod) s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', `{ float d = distance( vP3.xz, cameraPosition.xz ), r = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( .06711056, .00583715 ) ) ) ); ${lod[1] ? `if ( r < smoothstep( ${(lod[1] - 4).toFixed(1)}, ${(lod[1] + 4).toFixed(1)}, d ) ) discard;` : ''} ${lod[0] ? `if ( r >= smoothstep( ${(lod[0] - 4).toFixed(1)}, ${(lod[0] + 4).toFixed(1)}, d ) ) discard;` : ''} }`); };
  return m;
}

// a pedra do mato com o musgo que o molde pede
export const pedraSolta = (g, lod) => matRocha({ solta: 1, escala: .62, musgo: [0, .35, .6, .85, 1][[.1, .4, .65, .95, 9].findIndex(v => (g?.userData.musgo || 0) <= v)], lod });

// Um degrau: duas ou três pedras lado a lado, de quinas roídas e meio afundadas onde mais se pisa. A face de cima fica em y = 0 e a frente em -z.
const TONS_PISO = [[.262, .248, .214], [.300, .278, .232], [.232, .226, .208], [.285, .258, .206]];
export function degrauDePedra(larg, fundo, sem) {
  const R = dado(3100 + sem), partes = [], n = 2 + (R() > .45 ? 1 : 0), cortes = [0]; for (let i = 1; i < n; i++) cortes.push(i / n + (R() - .5) * .22); cortes.push(1);
  for (let i = 0; i < n; i++) { const a = (cortes[i] - .5) * larg + (i ? .011 : (R() - .5) * .12), b = (cortes[i + 1] - .5) * larg - (i < n - 1 ? .011 : (R() - .5) * .12), w = b - a, h = .44, d = fundo * 1.20, q = .030 + R() * .016, NX = Math.max(7, Math.round(w / .13)), NY = 4, NZ = 6, sobe = (R() - .5) * .014, vira = (R() - .5) * .018, sai = (R() - .5) * .035, tom = TONS_PISO[R() * 4 | 0], cl = .88 + R() * .26;
    const g0 = new T.BoxGeometry(1, 1, 1, NX, NY, NZ), P = g0.attributes.position, passo = (u, N, t) => { const k = Math.round((u + .5) * N), m = t / 2; return k === 0 ? -m : k === N ? m : k === 1 ? -m + q : k === N - 1 ? m - q : -m + q + (t - 2 * q) * (k - 1) / (N - 2); };
    for (let v = 0; v < P.count; v++) { let x = passo(P.getX(v), NX, w), y = passo(P.getY(v), NY, h), z = passo(P.getZ(v), NZ, d); const lim = (c, t) => Math.max(-t / 2 + q, Math.min(t / 2 - q, c)), cx = lim(x, w), cy = lim(y, h), cz = lim(z, d), l = Math.hypot(x - cx, y - cy, z - cz) || 1; x = cx + (x - cx) / l * q; y = cy + (y - cy) / l * q; z = cz + (z - cz) / l * q; P.setXYZ(v, x, y, z); }
    g0.deleteAttribute('uv'); g0.deleteAttribute('normal'); const g = mergeVertices(g0, 1e-4), p = g.attributes.position, uv = [], cor = [];
    for (let v = 0; v < p.count; v++) { let x = p.getX(v), y = p.getY(v), z = p.getZ(v); const X = x + (a + b) / 2, frente = S(-d / 2 + .10, -d / 2 + .01, z), cima = S(h / 2 - .10, h / 2 - .01, y), quina = frente * cima, lado = Math.max(S(-w / 2 + .10, -w / 2 + .01, x), S(w / 2 - .10, w / 2 - .01, x)), nq = ruido(X * 5.3 + sem * 9.1, y * 6 + sem), lasca = S(.60, .82, ruido(X * 3.1 + sem * 4.7, sem * 2.3)) * quina;
      z += frente * ((nq - .5) * .040 + lasca * .055); y -= lasca * .035 + quina * nq * .014 + lado * cima * nq * .012; if (cima > .9) y -= .012 * Math.exp(-((X / (larg * .30)) ** 2)) * S(d * .3, -d * .35, z) + (ruido(X * 2.7 + sem, z * 3.3) - .5) * .010; x += (ruido(z * 5 + sem, y * 5) - .5) * .03 * lado; y += sobe + x * vira;
      p.setXYZ(v, X, y - h / 2, z + sai + fundo * .10); const fundoDo = S(d * .06, d * .30, z) * cima; /* onde o próximo degrau encosta */ uv.push(Math.min(1, fundoDo * .95 + lado * .55 + S(-.02, -.17, y) * .75 + S(larg * .36, larg * .5, Math.abs(X)) * .55), quina * (1 - lasca * .5) + lado * cima * .5); const s = cl * (1 - lado * .22) * (.94 + nq * .12); cor.push(tom[0] * s, tom[1] * s, tom[2] * s); }
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(cor, 3)); g.computeVertexNormals(); partes.push(g); }
  return mergeGeometries(partes);
}
