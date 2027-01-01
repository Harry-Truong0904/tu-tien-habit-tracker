import { describe, it, expect } from 'vitest';
import { newGame, normalize } from './game';
import { seedVices, addVice, archiveVice } from './demon';
describe('tâm ma có sẵn', () => {
  it('thêm 7 mục một lần, xóa rồi không tự mọc lại', () => {
    const s = seedVices(newGame(), '2026-12-28');
    expect(s.vices.map((v) => v.name)).toEqual(['Thức khuya', 'Ăn vặt', 'Lướt điện thoại', 'Trì hoãn', 'Cày phim', 'Chơi game quá lâu', 'Nóng giận']);
    const empty = normalize({ ...s, vices: [] });
    expect(seedVices(empty, '2026-12-29')).toBe(empty);
  });
  it('không tạo trùng mục người dùng đã có', () => {
    const own = archiveVice(addVice(newGame(), { name: 'ăn vặt', note: '', level: 2 }, '2026-12-01', 'x'), 'x', true);
    expect(seedVices(own, '2026-12-28').vices).toHaveLength(7);
  });
  it('bản đã có đợt đầu chỉ nhận mục mới, mục đã xóa không mọc lại', () => {
    const old = { ...newGame(), seeded: true };
    expect(seedVices(old, '2026-12-28').vices.map((v) => v.id)).toEqual(['tri-hoan', 'cay-phim', 'choi-game', 'nong-gian']);
  });
});
