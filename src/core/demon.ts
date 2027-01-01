import type { Branch } from './cultivation';
import { addQi, type Save } from './game';
export interface Vice { id: string; name: string; note: string; level: 1 | 2 | 3; since: string; log: { d: string; a: number; p?: number; b?: Branch }[]; archived?: boolean; branch?: Branch }
export type ViceDraft = Pick<Vice, 'name' | 'note' | 'level' | 'branch'>;
const DEFAULT_BRANCH: Record<string, Branch> = { 'an-vat': 'the', 'thuc-khuya': 'than', 'luot-dt': 'phap', 'tri-hoan': 'phap', 'cay-phim': 'than', 'choi-game': 'phap', 'nong-gian': 'than' };
export const branchOf = (v: { id: string; branch?: Branch }): Branch => v.branch ?? DEFAULT_BRANCH[v.id] ?? 'than';
const DAY = 864e5;
const clamp = (n: number) => Math.max(0, Math.min(100, n));
/** Nhập ma khi đầy 100, chỉ thoát khi xuống dưới 60 */
export const withMa = (s: Save, ma: number): Save => ({ ...s, ma: clamp(ma), possessed: ma >= 100 || (s.possessed && ma >= 60) });
export const maStage = (s: Save) => (s.possessed ? 3 : s.ma >= 60 ? 2 : s.ma >= 30 ? 1 : 0);
export const MA_NAME = ['Tâm tĩnh', 'Tâm bất tĩnh', 'Ma khí xâm thể', 'Nhập ma'];
const patch = (s: Save, id: string, f: (v: Vice) => Vice): Save => ({ ...s, vices: s.vices.map((v) => (v.id === id ? f(v) : v)) });
export const addVice = (s: Save, d: ViceDraft, today: string, id = Date.now().toString(36)): Save =>
  d.name.trim() ? { ...s, vices: [...s.vices, { ...d, name: d.name.trim(), id, since: today, log: [] }] } : s;
export const editVice = (s: Save, id: string, d: ViceDraft): Save => (d.name.trim() ? patch(s, id, (v) => ({ ...v, name: d.name.trim(), note: d.note, level: d.level, branch: d.branch })) : s);
export const archiveVice = (s: Save, id: string, archived: boolean) => patch(s, id, (v) => ({ ...v, archived }));
export const deleteVice = (s: Save, id: string): Save => ({ ...s, vices: s.vices.filter((v) => v.id !== id || !v.archived) });
export function logVice(s: Save, id: string, today: string): Save {
  const v = s.vices.find((x) => x.id === id);
  if (!v || v.archived) return s;
  const a = Math.min(v.level * 10, 100 - s.ma);
  const b = branchOf(v), p = Math.min(v.level * 5, s.stats[b]);
  const n = patch(s, id, (x) => ({ ...x, log: [...x.log, { d: today, a, p, b }].slice(-400) }));
  return withMa({ ...n, stats: { ...n.stats, [b]: n.stats[b] - p } }, s.ma + a);
}
export function undoVice(s: Save, id: string, today: string): Save {
  const last = s.vices.find((x) => x.id === id)?.log.at(-1);
  if (!last || last.d !== today) return s;
  const n = patch(s, id, (x) => ({ ...x, log: x.log.slice(0, -1) }));
  const ma = clamp(s.ma - last.a);
  const stats = last.b ? { ...n.stats, [last.b]: n.stats[last.b] + (last.p ?? 0) } : n.stats;
  return { ...n, stats, ma, possessed: s.possessed && ma >= 100 - last.a && ma >= 60 };
}
/** Mỗi ngày trọn vẹn không phạm giảm 10 ma khí */
export function settle(s: Save, today: string): Save {
  if (s.maDay >= today) return s;
  let clean = 0;
  if (s.maDay) for (let t = Date.parse(s.maDay); t < Date.parse(today); t += DAY) {
    const d = new Date(t).toISOString().slice(0, 10);
    if (!s.vices.some((v) => v.log.some((e) => e.d === d))) clean++;
  }
  return { ...withMa(s, s.ma - clean * 10), maDay: today };
}
export const cleanDays = (v: Vice, today: string) => Math.max(0, Math.round((Date.parse(today) - Date.parse(v.log.at(-1)?.d ?? v.since)) / DAY));
/** Số công pháp đã nhóm lò từ hôm trước, chưa khai */
export const readyPills = (s: Save, today: string) => Math.max(s.ready, s.lo.day < today ? s.lo.count : 0);
export function harvest(s: Save, today: string): Save {
  const n = readyPills(s, today);
  if (!n) return s;
  return addQi({ ...s, ready: 0, lo: s.lo.day < today ? { day: s.lo.day, count: 0 } : s.lo, stones: s.stones + n * 5, pills: s.pills + (n >= 3 ? 1 : 0) }, n * 15);
}
const PRESETS: (ViceDraft & { id: string })[] = [
  { id: 'thuc-khuya', name: 'Thức khuya', note: 'Ngủ sau 12 giờ đêm', level: 3 },
  { id: 'an-vat', name: 'Ăn vặt', note: 'Ăn ngoài bữa', level: 1 },
  { id: 'luot-dt', name: 'Lướt điện thoại', note: 'Lướt không mục đích', level: 2 },
  { id: 'tri-hoan', name: 'Trì hoãn', note: 'Để việc cần làm sang hôm sau', level: 2 },
  { id: 'cay-phim', name: 'Cày phim', note: 'Xem quá giờ đã định', level: 2 },
  { id: 'choi-game', name: 'Chơi game quá lâu', note: 'Chơi quá giờ đã định', level: 2 },
  { id: 'nong-gian', name: 'Nóng giận', note: 'Nổi nóng, nói lời nặng', level: 2 },
];
/** Mỗi đợt mẫu chỉ thêm một lần cho mỗi bản lưu; không đè mục trùng tên */
export function seedVices(s: Save, today: string): Save {
  const done = s.seedV ?? (s.seeded ? 1 : 0);
  if (done >= 2) return s;
  const have = new Set(s.vices.map((v) => v.name.toLocaleLowerCase('vi')));
  const add = PRESETS.slice(done === 1 ? 3 : 0).filter((p) => !have.has(p.name.toLocaleLowerCase('vi'))).map((p) => ({ ...p, since: today, log: [] }));
  return { ...s, seeded: true, seedV: 2, vices: [...s.vices, ...add] };
}
