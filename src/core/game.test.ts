import { describe, it, expect } from 'vitest';
import { newGame, checkIn, realmName } from './game';
import { getNextAwakeningMilestone } from './cultivation';
import { parseBackup } from '../storage/backup';
import { exportSave } from './saveCodec';
const r = () => 0.9;
describe('game', () => {
  it.each([
    [0, { days: 3, multiplier: 1.2 }],
    [3, { days: 7, multiplier: 1.5 }],
    [7, { days: 21, multiplier: 2 }],
    [21, { days: 49, multiplier: 2.5 }],
    [49, null],
  ])('returns the next Đốn Ngộ milestone after %i days', (streak, expected) => {
    expect(getNextAwakeningMilestone(streak)).toEqual(expected);
  });

  it('check-in chỉ thưởng một lần mỗi ngày', () => {
    const a = checkIn(newGame(), 'tho-nap', '2026-12-25', r);
    expect(a.qi).toBe(20);
    expect(checkIn(a, 'tho-nap', '2026-12-25', r)).toBe(a);
  });
  it('chuỗi nối tiếp qua ngày, đứt thì về 1', () => {
    let s = checkIn(newGame(), 'tho-nap', '2026-12-31', r);
    s = checkIn(s, 'tho-nap', '2027-01-01', r);
    expect(s.habits[0].streak).toBe(2);
    expect(checkIn(s, 'tho-nap', '2027-01-05', r).habits[0].streak).toBe(1);
  });
  it('cảnh giới', () => {
    expect(realmName(0)).toBe('Luyện Khí · Tầng 1');
    expect(realmName(4500)).toBe('Trúc Cơ · Tầng 1');
  });
  it('từ chối bản sao lưu sai cấu trúc', () => {
    expect(() => parseBackup(exportSave({ qi: 1 }))).toThrow();
    expect(parseBackup(exportSave(newGame())).qi).toBe(0);
  });
});
