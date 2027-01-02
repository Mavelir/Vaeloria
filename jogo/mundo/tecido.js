// Pano: a trama dos fios aparece de perto, some de longe sem cintilar, e o tecido tem manchas de sol e de uso.
import * as T from 'three';
export const GLSL_TRAMA = `
float th(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 45758.5); }
float tn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(th(i), th(i + vec2(1., 0.)), f.x), mix(th(i + vec2(0., 1.)), th(i + 1.), f.x), f.y); }
vec2 planoDe(vec3 p, vec3 n){ vec3 a = abs(n); return a.y > a.x && a.y > a.z ? p.xz : a.x > a.z ? p.zy : p.xy; }
/* x: tom do fio, y: mancha larga */
vec2 trama(vec2 q, float F){ vec2 w = fwidth(q * F), u = q * F; float k = 1. - smoothstep(.7, 2.4, max(w.x, w.y)); float a = sin(u.x) * .5 + .5, b = sin(u.y) * .5 + .5, s = step(0., sin(u.x * .5) * sin(u.y * .5)); return vec2(mix(.5, mix(a, b, s), k), tn(q * 2.3) * .6 + tn(q * 9.) * .4); }`;
export function matPano(o = {}, F = 760) {
  const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .95, ...o }); m.customProgramCacheKey = () => 'pano' + F;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPt, vNt;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vPt = (modelMatrix * vec4(position, 1.)).xyz; vNt = mat3(modelMatrix) * normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPt, vNt; float altoP;' + GLSL_TRAMA).replace('#include <color_fragment>', `#include <color_fragment>
      altoP = 0.; { vec2 q = planoDe(vPt, vNt), t = trama(q, ${F}.); { /* fios mais grossos e mais claros, nos dois sentidos; rugas macias do pano usado */ float w = max(length(dFdx(q)), length(dFdy(q))), k1 = 1. - smoothstep(.3, 1.1, w * 420.), k2 = 1. - smoothstep(.3, 1.1, w * 130.), k3 = 1. - smoothstep(.3, 1.2, w * 40.); float a = mix(.5, tn(q * vec2(430., 15.)), k1), b = mix(.5, tn(q * vec2(15., 430.) + 9.), k1), c = mix(.5, tn(q * vec2(132., 5.) + 3.), k2), d = mix(.5, tn(q * vec2(5., 132.) + 17.), k2), nos = smoothstep(.78, .92, tn(q * vec2(150., 34.) + 41.)) * k2; float ru = tn(q * 21.) * .6 + tn(q * vec2(52., 38.) + 5.) * .4; diffuseColor.rgb *= 1. + (a + b - 1.) * .30 + (c + d - 1.) * .17 + nos * .16; diffuseColor.rgb *= .90 + .20 * ru; altoP = (a + b) * .00030 + (c + d) * .00034 + t.x * .00022 + nos * .0004 + ru * .0042 * k3; } diffuseColor.rgb *= (.80 + .34 * t.x) * (.80 + .34 * t.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.80, .74, .62), smoothstep(.62, .9, tn(q * 1.1 + 7.)) * .5); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1); vec3 gr = sign(dt) * (dFdx(altoP) * r1 + dFdy(altoP) * r2); normal = normalize(abs(dt) * normal - gr + normal * 1e-9); }`)
      .replace('#include <opaque_fragment>', `{ float atras = pow(max(0., 1. - abs(dot(normal, normalize(vViewPosition)))), 2.); outgoingLight += diffuseColor.rgb * atras * .22; }\n#include <opaque_fragment>`);
  };
  return m;
}
