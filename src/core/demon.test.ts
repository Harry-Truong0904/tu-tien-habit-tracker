import { describe, it, expect } from 'vitest';
import { newGame, checkIn, normalize } from './game';
import { addVice, logVice, undoVice, settle, harvest, cleanDays } from './demon';
const hi = () => 0.9;
const base = () => addVice(newGame(), { name: 'Thức khuya', note: '', level: 3 }, '2026-12-01', 'v');
describe('tâm ma', () => {
  it('ghi nhiều lần, đầy thì nhập ma, hoàn tác đúng lượng', () => {
    let s = base();
    for (let i = 0; i < 4; i++) s = logVice(s, 'v', '2026-12-01');
    expect([s.ma, s.possessed]).toEqual([100, true]);
    expect(undoVice(s, 'v', '2026-12-01').ma).toBe(90);
    expect(checkIn(s, 'tho-nap', '2026-12-01', hi).qi).toBe(14);
  });
  it('ngày sạch và công pháp giải ma khí', () => {
    let s = logVice(settle(base(), '2026-12-01'), 'v', '2026-12-01');
    s = settle(s, '2026-12-04');
    expect(s.ma).toBe(10);
    expect(checkIn(s, 'tho-nap', '2026-12-04', hi).ma).toBe(0);
    expect(cleanDays(s.vices[0], '2026-12-04')).toBe(3);
  });
  it('đan lô chỉ khai được hôm sau, một lần', () => {
    const s = checkIn(newGame(), 'tho-nap', '2026-12-01', hi);
    expect(harvest(s, '2026-12-01')).toBe(s);
    const h = harvest(checkIn(s, 'tho-nap', '2026-12-02', hi), '2026-12-02');
    expect(h.stones).toBe(5);
    expect(harvest(h, '2026-12-02')).toBe(h);
  });
  it('bản cũ vẫn đọc được, ma khí sai bị từ chối', () => {
    const { vices, ma, maDay, possessed, lo, ready, ...old } = newGame();
    expect(normalize(old).vices).toEqual([]);
    expect(() => normalize({ ...newGame(), ma: 101 })).toThrow();
  });
});
