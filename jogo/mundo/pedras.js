// A pedra do vilarejo. O desenho é projetado pelo lugar onde a pedra está no mundo (três lados), então não estica nem forma leque.
// Musgo nasce onde a chuva para; perto do laguinho, do riacho e das quedas a pedra fica escura e molhada.
import * as T from 'three';
import { S } from './terreno.js';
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
export function matRocha({ musgo = .7, escala = .42, nivel } = {}) {
  const k = [musgo, escala, nivel].join('|'); if (prontas[k]) return prontas[k]; const m = prontas[k] = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  m.customProgramCacheKey = () => 'rocha' + k; m.onBeforeCompile = s => { s.uniforms.uRocha = { value: texRocha() }; s.uniforms.uRelva = { value: relva ||= texRelva() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP3, vN3;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 w = vec4( position, 1. ); vec3 n = objectNormal;
      #ifdef USE_INSTANCING
        w = instanceMatrix * w; n = mat3( instanceMatrix ) * n;
      #endif
      vP3 = ( modelMatrix * w ).xyz; vN3 = mat3( modelMatrix ) * n; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP3, vN3; vec3 inclina; float umido; uniform sampler2D uRelva;${GLSL_ROCHA}${AGUA_PERTO}`)
      .replace('#include <color_fragment>', `{ vec3 N = normalize( vN3 ), w = lados( N ), dx = dFdx( vP3 ), dy = dFdy( vP3 ), g2; vec2 r = rocha3( vP3, dx, dy, w, ${n2(escala)}, inclina ); inclina *= 1.25; float perto = smoothstep( 11., 3., distance( vP3, cameraPosition ) ), fino = r.x;
        if ( perto > 0. ) { vec2 q = rocha3( vP3.zxy + 3.7, dx.zxy, dy.zxy, w.zxy, ${n2(escala * 4.6)}, g2 ); inclina += g2.yzx * 1.05 * perto; fino = mix( r.x, r.x * .55 + q.x * .45, perto ); }
        vec3 c = vColor; float relva = smoothstep( .0, .03, c.g - c.r ), lim;
        vec3 pd = c * mix( .42, 1.30, smoothstep( .22, .78, fino ) ) * mix( vec3( .84, .92, 1.04 ), vec3( 1.10, 1., .86 ), r.y ); pd = mix( pd, vec3( .34, .35, .27 ) * ( .6 + fino * .8 ), smoothstep( .80, .95, r.y ) * smoothstep( .45, .6, fino ) * .45 ); // líquen claro
        lim = smoothstep( .38, .82, N.y + ( r.y - .5 ) * .9 + ( .5 - r.x ) * .7 + inclina.y * .35 ) * ${n2(musgo)}; pd = mix( pd, mix( vec3( .030, .045, .012 ), vec3( .135, .165, .050 ), smoothstep( .3, .75, fino ) ), lim );
        umido = ${nivel === undefined ? 'molhado( vP3, r )' : `smoothstep( .17, .04, vP3.y - ${n2(nivel)} - ( r.x - .5 ) * .16 )`} * ( 1. - relva ); pd = mix( pd, pd * mix( vec3( .36, .40, .36 ), vec3( .50, .54, .44 ), fino ), umido );
        vec3 rv = c; if ( relva > 0. ) { float re = ( texture2D( uRelva, vP3.xz * .8 ).r * .72 + texture2D( uRelva, mat2( .8, .6, -.6, .8 ) * vP3.xz * .47 ).r * .28 ) / ${(relva.userData.media).toFixed(3)}; rv *= mix( vec3( .42, .50, .42 ), vec3( 1.58, 1.50, 1.42 ), clamp( ( re - 1. ) * .85 + .5, 0., 1. ) ) * ( .48 + r.y * .20 ); } // a mesma relva pintada do chão
        diffuseColor.rgb *= mix( pd, rv, relva ); inclina *= ( 1. - relva * .5 ) * ( 1. - lim * .45 ); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( .96, .52, umido );')
      .replace('#include <normal_fragment_maps>', 'normal = normalize( normal + ( viewMatrix * vec4( inclina, 0. ) ).xyz );'); };
  return m;
}
