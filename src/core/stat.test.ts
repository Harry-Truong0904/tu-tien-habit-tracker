import { describe, it, expect } from 'vitest';
import { newGame, normalize } from './game';
import { seedVices, logVice, undoVice, branchOf } from './demon';
const base = () => seedVices({ ...newGame(), qi: 800, stats: { the: 7, phap: 50, than: 50 } }, '2026-12-28');
describe('tâm ma trừ chỉ số', () => {
  it('trừ đúng nhánh theo mức, không âm, không đụng linh khí', () => {
    const s = logVice(base(), 'thuc-khuya', '2026-12-28');
    expect([s.stats.than, s.qi, s.realm]).toEqual([35, 800, 0]);
    let a = logVice(base(), 'an-vat', '2026-12-28');
    a = logVice(a, 'an-vat', '2026-12-28');
    expect(a.stats.the).toBe(0);
  });
  it('hoàn tác trả đúng lượng đã trừ', () => {
    const a = logVice(logVice(base(), 'an-vat', '2026-12-28'), 'an-vat', '2026-12-28');
    expect(undoVice(a, 'an-vat', '2026-12-28').stats.the).toBe(2);
  });
  it('mục cũ chưa có nhánh được gán mặc định; dữ liệu sai bị từ chối', () => {
    expect([branchOf({ id: 'luot-dt' }), branchOf({ id: 'tu-them' }), branchOf({ id: 'an-vat', branch: 'phap' })]).toEqual(['phap', 'than', 'phap']);
    const s = base();
    expect(() => normalize({ ...s, vices: [{ ...s.vices[0], log: [{ d: '2026-12-28', a: 10, p: -5 }] }] })).toThrow();
  });
});
