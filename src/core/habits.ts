import type { Habit, Save } from './game';
export type Draft = Pick<Habit, 'name' | 'note' | 'branch' | 'baseQi'>;
const valid = (d: Draft) => d.name.trim() !== '' && Number.isInteger(d.baseQi) && d.baseQi >= 1 && d.baseQi <= 100;
const clean = (d: Draft): Draft => ({ name: d.name.trim(), note: d.note.trim(), branch: d.branch, baseQi: d.baseQi });
const patch = (s: Save, id: string, p: Partial<Habit>): Save => ({ ...s, habits: s.habits.map((h) => (h.id === id ? { ...h, ...p } : h)) });
export const addHabit = (s: Save, d: Draft, id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7)): Save =>
  valid(d) ? { ...s, habits: [...s.habits, { ...clean(d), id, streak: 0, lastDone: '' }] } : s;
export const editHabit = (s: Save, id: string, d: Draft): Save => (valid(d) ? patch(s, id, clean(d)) : s);
export const setArchived = (s: Save, id: string, archived: boolean): Save => patch(s, id, { archived });
export function moveHabit(s: Save, id: string, dir: 1 | -1): Save {
  const live = s.habits.filter((h) => !h.archived);
  const i = live.findIndex((h) => h.id === id), other = live[i + dir];
  if (i < 0 || !other) return s;
  return { ...s, habits: s.habits.map((h) => (h.id === id ? other : h.id === other.id ? live[i] : h)) };
}
export const deleteHabit = (s: Save, id: string): Save =>
  s.habits.some((h) => h.id === id && h.archived) ? { ...s, habits: s.habits.filter((h) => h.id !== id) } : s;
