import { isTamHoaTuDinh } from './cultivation';
import { REALMS, TIER, tierOf, type Save } from './game';
export const needQi = (s: Save) => (s.realm + 1) * 9 * TIER;
export const canKiep = (s: Save) => s.realm < REALMS.length - 1 && s.qi >= needQi(s) && !s.possessed;
export const kiepChance = (s: Save) => Math.max(0, Math.min(0.95, 0.6 + (isTamHoaTuDinh(s.stats) ? 0.15 : 0) - s.ma * 0.003 + s.kiep * 0.1));
export function doKiep(s: Save, rand: () => number = Math.random): { save: Save; ok: boolean } {
  if (!canKiep(s)) return { save: s, ok: false };
  if (rand() >= kiepChance(s)) return { save: { ...s, qi: s.qi - 100, kiep: s.kiep + 1 }, ok: false };
  const n = { ...s, realm: s.realm + 1, kiep: 0 };
  return { save: { ...n, stones: s.stones + 100 + (tierOf(n) - tierOf(s) - 1) * 10 }, ok: true };
}
