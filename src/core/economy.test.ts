import { describe, it, expect } from 'vitest';
import { newGame, checkIn, normalize } from './game';
import { buy, usePill, forgeUp, challenge } from './economy';
import { moveHabit, deleteHabit, setArchived } from './habits';
const hi = () => 0.9;
describe('nâng cấp', () => {
  it('Hộ Thân Phù giữ chuỗi khi lỡ đúng 1 ngày', () => {
    let s = checkIn({ ...newGame(), charms: 1 }, 'tho-nap', '2026-12-01', hi);
    s = checkIn(s, 'tho-nap', '2026-12-03', hi);
    expect([s.habits[0].streak, s.charms]).toEqual([2, 0]);
  });
  it('mua, dùng đan, rèn bonus', () => {
    let s = buy({ ...newGame(), stones: 90, forge: true }, 'pills');
    expect([s.stones, s.pills, usePill(s).qi]).toEqual([50, 1, 100]);
    s = forgeUp(s, 'than');
    expect(checkIn(s, 'tho-nap', '2026-12-01', hi).qi).toBe(21);
  });
  it('bí cảnh trả ngọc một lần mỗi ngày', () => {
    let s = checkIn(newGame(), 'tho-nap', '2026-12-01', hi);
    for (let i = 0; i < 4; i++) s = challenge(s, '2026-12-01', () => 0).save;
    expect(s.jade).toBe(1);
  });
  it('sắp xếp, chỉ xóa mục đã lưu trữ', () => {
    const s = moveHabit(newGame(), 'doan-the', -1);
    expect(s.habits[0].id).toBe('doan-the');
    expect(deleteHabit(s, 'doan-the')).toBe(s);
    expect(deleteHabit(setArchived(s, 'doan-the', true), 'doan-the').habits).toHaveLength(2);
  });
  it('bản cũ được điền mặc định, dữ liệu sai bị từ chối', () => {
    const { charms, pills, history, forged, ...old } = newGame();
    expect(normalize(old).pills).toBe(0);
    for (const bad of [{ stats: { the: -1, phap: 0, than: 0 } }, { stones: NaN }, { stage: 7 }, { habits: [{}] }])
      expect(() => normalize({ ...newGame(), ...bad })).toThrow();
  });
});
