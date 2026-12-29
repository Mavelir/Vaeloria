// O que a pessoa escolhe em Configurações; fica guardado neste aparelho.
const CHAVE = 'vaeloria-ajustes', ajustes = { volume: 100, imagem: 'auto', mouse: 100, calmo: matchMedia('(prefers-reduced-motion:reduce)').matches, legendas: true, efeitos: 'auto', reflexo: true, foco: true, borrao: !matchMedia('(prefers-reduced-motion:reduce)').matches, viu: false };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem(CHAVE)) || {}); } catch {}
export { ajustes };
export const grava = (k, v) => { ajustes[k] = v; try { localStorage.setItem(CHAVE, JSON.stringify(ajustes)); } catch {} };
export const calmo = () => ajustes.calmo ? .3 : 1; // quanto a câmera balança
