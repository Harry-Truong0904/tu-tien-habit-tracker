import { describe, it, expect } from 'vitest';
import { newGame, addQi, normalize, realmName } from './game';
import { canKiep, kiepChance, doKiep } from './kiep';
const full = () => addQi(newGame(), 4600);
describe('độ kiếp', () => {
  it('đủ linh khí vẫn ở Luyện Khí tầng 9, +10 thạch mỗi tầng', () => {
    const s = full();
    expect(realmName(s.qi, s.realm)).toBe('Luyện Khí · Tầng 9');
    expect([s.stones, canKiep(s)]).toEqual([80, true]);
  });
  it('tỉ lệ theo Tam Hoa, ma khí, số lần trượt', () => {
    expect(kiepChance(full())).toBeCloseTo(0.6);
    expect(kiepChance({ ...full(), stats: { the: 9, phap: 9, than: 9 }, ma: 50, kiep: 1 })).toBeCloseTo(0.7);
  });
  it('thắng lên cảnh giới, trượt mất 100 và không tụt', () => {
    const win = doKiep(full(), () => 0);
    expect([win.save.realm, win.save.stones, win.ok]).toEqual([1, 180, true]);
    const lose = doKiep(full(), () => 0.99);
    expect([lose.save.realm, lose.save.qi, lose.save.kiep]).toEqual([0, 4500, 1]);
  });
  it('nhập ma không được độ kiếp; bản cũ giữ cảnh giới', () => {
    expect(canKiep({ ...full(), possessed: true })).toBe(false);
    const { realm, kiep, ...old } = { ...newGame(), qi: 9100 };
    expect(normalize(old).realm).toBe(2);
    expect(() => normalize({ ...newGame(), realm: 9 })).toThrow();
  });
});
