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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPt, vNt;' + GLSL_TRAMA).replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 q = planoDe(vPt, vNt), t = trama(q, ${F}.); diffuseColor.rgb *= (.80 + .34 * t.x) * (.80 + .34 * t.y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.80, .74, .62), smoothstep(.62, .9, tn(q * 1.1 + 7.)) * .5); }`)
      .replace('#include <opaque_fragment>', `{ float atras = pow(max(0., 1. - abs(dot(normal, normalize(vViewPosition)))), 2.); outgoingLight += diffuseColor.rgb * atras * .10; }\n#include <opaque_fragment>`);
  };
  return m;
}
