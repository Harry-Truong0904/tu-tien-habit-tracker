import { describe, it, expect } from 'vitest';
import { isNight, nextMode } from './sky';
describe('ngày và đêm', () => {
  it('tự động theo giờ 06:00–17:59 là ngày', () => {
    expect([5, 6, 17, 18].map((h) => isNight('auto', h))).toEqual([true, false, false, true]);
  });
  it('chọn tay thắng giờ, nút xoay vòng 3 chế độ', () => {
    expect([isNight('night', 12), isNight('day', 23)]).toEqual([true, false]);
    expect(nextMode(nextMode(nextMode('auto')))).toBe('auto');
  });
});
describe('dark mode', () => {
  it('chế độ tự động theo máy khi máy để tối, chọn tay vẫn thắng', () => {
    expect([isNight('auto', 12, true), isNight('day', 23, true)]).toEqual([true, false]);
  });
});
