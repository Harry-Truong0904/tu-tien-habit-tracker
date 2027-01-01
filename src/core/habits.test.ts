import { describe, it, expect } from 'vitest';
import { newGame, checkInDetailed, checkIn } from './game';
import { addHabit, editHabit, setArchived } from './habits';
import { exportSave } from './saveCodec';
import { parseBackup } from '../storage/backup';
const d = { name: ' Chạy bộ ', note: '', branch: 'the' as const, baseQi: 40 };
describe('habit CRUD', () => {
  it('thêm và sửa, giữ chuỗi', () => {
    let s = addHabit(newGame(), d, 'x');
    expect(s.habits.at(-1)).toMatchObject({ id: 'x', name: 'Chạy bộ', streak: 0 });
    s = editHabit(checkIn(s, 'x', '2026-12-25', () => 0.9), 'x', { ...d, baseQi: 10 });
    expect(s.habits.at(-1)).toMatchObject({ baseQi: 10, streak: 1, lastDone: '2026-12-25' });
  });
  it('từ chối dữ liệu sai', () => {
    const s = newGame();
    for (const bad of [{ name: ' ' }, { baseQi: 0 }, { baseQi: 1.5 }, { baseQi: 101 }]) expect(addHabit(s, { ...d, ...bad }, 'y')).toBe(s);
  });
  it('archive chặn check-in, restore mở lại, backup giữ nguyên', () => {
    const a = setArchived(newGame(), 'tho-nap', true);
    expect(checkIn(a, 'tho-nap', '2026-12-25')).toBe(a);
    expect(parseBackup(exportSave(a))).toEqual(a);
    expect(setArchived(a, 'tho-nap', false).habits[0].archived).toBe(false);
  });
  it('trả về chi tiết thưởng', () => {
    const r = checkInDetailed(newGame(), 'tho-nap', '2026-12-25', () => 0);
    expect(r.reward).toMatchObject({ qiGained: 20, streakMultiplier: 1, kyNgo: 'tien_nhan' });
    expect(r.save.stones).toBe(5);
  });
});
