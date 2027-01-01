import type { Branch } from './cultivation';
import { addQi, COST, type Save } from './game';
export const PRICE = { charms: 30, pills: 40 };
export const BREW = 20, INCENSE = 15, PILL_QI = 100, MAX_LV = 5;
export const forgePrice = (lv: number) => 50 * (lv + 1);
export const buy = (s: Save, k: keyof typeof PRICE): Save => (s.stones < PRICE[k] ? s : { ...s, stones: s.stones - PRICE[k], [k]: s[k] + 1 });
export const usePill = (s: Save): Save => (s.pills < 1 ? s : addQi({ ...s, pills: s.pills - 1 }, PILL_QI));
export const brew = (s: Save): Save => (!s.garden || s.stones < BREW ? s : { ...s, stones: s.stones - BREW, pills: s.pills + 1 });
export const incense = (s: Save, today: string): Save => (!s.garden || s.stones < INCENSE || s.luckOn === today ? s : { ...s, stones: s.stones - INCENSE, luckOn: today });
export function forgeUp(s: Save, b: Branch): Save {
  const lv = s.forged[b];
  if (!s.forge || lv >= MAX_LV || s.stones < forgePrice(lv)) return s;
  return { ...s, stones: s.stones - forgePrice(lv), forged: { ...s.forged, [b]: lv + 1 } };
}
export function build(s: Save, k: keyof typeof COST): Save {
  if (s[k] || s.jade < COST[k] || (k === 'forge' && !s.garden)) return s;
  return { ...s, jade: s.jade - COST[k], [k]: true };
}
export const STAGES: { name: string; desc: string; branch: Branch }[] = [
  { name: 'Trúc Lâm Kiếm Trận', desc: 'Lá trúc hóa kiếm, chỉ thân thể cứng cỏi mới bước qua.', branch: 'the' },
  { name: 'Vụ Khê Cổ Trận', desc: 'Sương che trận nhãn, cần pháp lực để phá giải.', branch: 'phap' },
  { name: 'Vân Đỉnh Tâm Ma', desc: 'Tâm ma thì thầm trên đỉnh mây, thần thức phải vững.', branch: 'than' },
];
export function odds(s: Save, b: Branch) {
  const total = s.stats.the + s.stats.phap + s.stats.than;
  return Math.min(0.95, 0.55 + (total ? s.stats[b] / total : 0) * 0.6);
}
/** Mỗi ngày 3 lượt, thêm 1 lượt cho mỗi công pháp đã tu */
export const triesLeft = (s: Save, today: string) =>
  Math.max(0, 3 + s.habits.filter((h) => h.lastDone === today).length - (s.triedOn === today ? s.tries : 0));
export function challenge(s: Save, today: string, rand: () => number = Math.random): { save: Save; msg: string } {
  if (s.clearedOn === today || !s.habits.some((h) => h.lastDone === today) || !triesLeft(s, today)) return { save: s, msg: '' };
  const t = { ...s, triedOn: today, tries: (s.triedOn === today ? s.tries : 0) + 1 };
  if (rand() >= odds(s, STAGES[s.stage].branch)) return { save: t, msg: 'Chưa qua ải. Điều tức rồi thử lại.' };
  if (s.stage < 2) return { save: { ...t, stage: s.stage + 1, stones: t.stones + 5 }, msg: 'Qua ải! +5 Linh Thạch' };
  const pill = rand() < 0.25;
  return { save: { ...t, stage: 0, clearedOn: today, jade: t.jade + 1, stones: t.stones + 20, pills: t.pills + (pill ? 1 : 0) }, msg: `Phá cốc! +1 Thanh Vân Ngọc, +20 Linh Thạch${pill ? ', +1 Tụ Khí Đan' : ''}` };
}
