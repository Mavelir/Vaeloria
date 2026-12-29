// Braço que alcança um ponto: dobra o cotovelo sozinho para o punho chegar onde a cena pede.
// Vale para ossos sem rotação própria na pose original (as mãos da abertura e a Mavelir).
import * as T from 'three';
const base = (d, s) => { const a = d.clone().normalize(), n = s.clone().addScaledVector(a, -a.dot(s)).normalize(); return new T.Matrix4().makeBasis(a, n, a.clone().cross(n)); };
export const giroDe = (d0, s0, d1, s1) => new T.Quaternion().setFromRotationMatrix(base(d1, s1).multiply(base(d0, s0).transpose()));
// original: { n: lado da palma, p: lado de trás do cotovelo, m: direção dos dedos } na pose do modelo
export function alcanca([om, co, pu], original, alvo, polo, palma, dedos) {
  om.parent.updateWorldMatrix(true, false); const Qp = om.parent.getWorldQuaternion(new T.Quaternion()), e = om.parent.getWorldScale(new T.Vector3()).x, S = om.position.clone().applyMatrix4(om.parent.matrixWorld), l1 = co.position.length() * e, l2 = pu.position.length() * e;
  const d = alvo.clone().sub(S), D = Math.min(d.length(), (l1 + l2) * .998); d.normalize(); const po = polo.clone().addScaledVector(d, -d.dot(polo)).normalize(), c = Math.min(1, Math.max(-1, (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D))), cot = S.clone().addScaledVector(d, l1 * c).addScaledVector(po, l1 * Math.sqrt(1 - c * c)), fim = S.clone().addScaledVector(d, D);
  const Qu = giroDe(co.position, original.p, cot.clone().sub(S), po), Qf = giroDe(pu.position, original.n, fim.sub(cot), palma), Qm = giroDe(original.m, original.n, dedos, palma);
  om.quaternion.copy(Qp.invert().multiply(Qu)); co.quaternion.copy(Qu.clone().invert().multiply(Qf)); pu.quaternion.copy(Qf.clone().invert().multiply(Qm));
}
