import { calculateTickReward, type Branch, type TamTuStats } from './cultivation';
import { withMa, type Vice } from './demon';
export interface Habit { id: string; name: string; note: string; branch: Branch; baseQi: number; streak: number; lastDone: string; archived?: boolean }
export interface Save { v: 1; qi: number; stones: number; jade: number; stats: TamTuStats; habits: Habit[]; stage: number; clearedOn: string; garden: boolean; forge: boolean; charms: number; pills: number; luckOn: string; triedOn: string; tries: number; forged: TamTuStats; history: string[]; vices: Vice[]; ma: number; maDay: string; possessed: boolean; lo: { day: string; count: number }; ready: number; realm: number; kiep: number; seeded?: boolean; seedV?: number }
const h = (id: string, name: string, note: string, branch: Branch, baseQi: number): Habit => ({ id, name, note, branch, baseQi, streak: 0, lastDone: '' });
export const newGame = (): Save => ({ v: 1, qi: 0, stones: 0, jade: 0, stats: { the: 0, phap: 0, than: 0 }, stage: 0, clearedOn: '', garden: false, forge: false, charms: 0, pills: 0, luckOn: '', triedOn: '', tries: 0, forged: { the: 0, phap: 0, than: 0 }, history: [], vices: [], ma: 0, maDay: '', possessed: false, lo: { day: '', count: 0 }, ready: 0, realm: 0, kiep: 0,
  habits: [h('tho-nap', 'Thổ Nạp Quyết', 'Thiền 10 phút', 'than', 20), h('doan-the', 'Đoán Thể Thuật', 'Tập thể dục 30 phút', 'the', 30), h('ngo-dao', 'Ngộ Đạo Kinh', 'Đọc sách 20 trang', 'phap', 25)] });
export const REALMS = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần'];
export const TIER = 500;
const tier = (qi: number) => Math.min(Math.floor(qi / TIER), REALMS.length * 9 - 1);
export const tierOf = (s: { qi: number; realm: number }) => Math.min(tier(s.qi), s.realm * 9 + 8);
export const realmName = (qi: number, realm = Math.floor(tier(qi) / 9)) => { const t = tierOf({ qi, realm }); return `${REALMS[Math.floor(t / 9)]} · Tầng ${(t % 9) + 1}`; };
const prevDay = (d: string) => new Date(Date.parse(d) - 864e5).toISOString().slice(0, 10);
export const checkIn = (s: Save, id: string, today: string, rand?: () => number): Save => checkInDetailed(s, id, today, rand).save;
export function checkInDetailed(s: Save, id: string, today: string, rand?: () => number) {
  const x = s.habits.find((i) => i.id === id);
  if (!x || x.archived || x.lastDone >= today) return { save: s, reward: null };
  const saved = x.streak > 0 && s.charms > 0 && x.lastDone === prevDay(prevDay(today));
  const streak = x.lastDone === prevDay(today) || saved ? x.streak + 1 : 1;
  const roll = rand ?? Math.random;
  let first = true;
  const base = calculateTickReward(x.baseQi, streak, s.stats, () => { const n = roll(); if (first && s.luckOn === today) { first = false; return n / 2; } first = false; return n; });
  const r = { ...base, qiGained: Math.round(base.qiGained * (1 + 0.05 * s.forged[x.branch]) * (s.possessed ? 0.7 : 1)), charmUsed: saved };
  const lit = s.lo.day === today ? { lo: { day: today, count: s.lo.count + 1 } } : { ready: Math.max(s.ready, s.lo.count), lo: { day: today, count: 1 } };
  const save: Save = addQi({ ...withMa(s, s.ma - 10), ...lit, charms: s.charms - (saved ? 1 : 0), stones: s.stones + (r.kyNgo === 'none' ? 0 : 5),
    history: [...new Set([...s.history, today])].slice(-400),
    stats: { ...s.stats, [x.branch]: s.stats[x.branch] + r.qiGained },
    habits: s.habits.map((i) => (i === x ? { ...i, streak, lastDone: today } : i)) }, r.qiGained);
  return { save, reward: r };
}
export const COST = { garden: 2, forge: 3 };
/** Kiểm tra toàn bộ schema; trường mới bị thiếu (bản cũ) nhận mặc định */
export function normalize(raw: unknown): Save {
  const d = { ...(raw as Save) };
  const fail = () => { throw new Error('Dữ liệu không hợp lệ.'); };
  const num = (n: unknown) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
  const text = (t: unknown) => typeof t === 'string';
  const base = newGame();
  for (const k of ['charms', 'pills', 'tries'] as const) d[k] ??= 0;
  for (const k of ['luckOn', 'triedOn', 'clearedOn'] as const) d[k] ??= '';
  d.stones ??= 0; d.jade ??= 0; d.stage ??= 0; d.garden ??= false; d.forge ??= false;
  d.forged ??= base.forged;
  d.vices ??= []; d.ma ??= 0; d.maDay ??= ''; d.possessed ??= false; d.lo ??= base.lo; d.ready ??= 0;
  if (!num(d.ma) || d.ma > 100 || !num(d.ready) || !text(d.maDay) || typeof d.possessed !== 'boolean' || !text(d.lo?.day) || !num(d.lo?.count)) fail();
  if (!Array.isArray(d.vices) || !d.vices.every((v) => v && [v.id, v.name, v.note, v.since].every(text) && [1, 2, 3].includes(v.level) && Array.isArray(v.log) && v.log.every((e) => e && text(e.d) && num(e.a) && (e.p === undefined || num(e.p)) && (e.b === undefined || ['the', 'phap', 'than'].includes(e.b))))) fail();
  if (d.v !== 1 || ![d.qi, d.stones, d.jade, d.charms, d.pills, d.tries].every(num) || ![0, 1, 2].includes(d.stage)) fail();
  for (const b of ['the', 'phap', 'than'] as const) if (!num(d.stats?.[b]) || !num(d.forged?.[b]) || d.forged[b] > 5) fail();
  if (![d.luckOn, d.triedOn, d.clearedOn].every(text) || typeof d.garden !== 'boolean' || typeof d.forge !== 'boolean') fail();
  if (!Array.isArray(d.habits) || !d.habits.every((h) => h && [h.id, h.name, h.note, h.lastDone].every(text) && ['the', 'phap', 'than'].includes(h.branch) && num(h.baseQi) && num(h.streak))) fail();
  if (new Set(d.habits.map((h) => h.id)).size !== d.habits.length) fail();
  d.history ??= [...new Set(d.habits.map((h) => h.lastDone).filter(Boolean))];
  if (!Array.isArray(d.history) || !d.history.every(text)) fail();
  d.realm ??= Math.floor(tier(d.qi) / 9); d.kiep ??= 0;
  if (![0, 1, 2, 3, 4].includes(d.realm) || !num(d.kiep)) fail();
  return d;
}
export function addQi(s: Save, gain: number): Save {
  const qi = s.qi + gain;
  return { ...s, qi, stones: s.stones + Math.max(0, tierOf({ qi, realm: s.realm }) - tierOf(s)) * 10 };
}
