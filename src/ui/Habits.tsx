import { useEffect, useState } from 'react';
import type { Save } from '../core/game';
import { addHabit, editHabit, setArchived, moveHabit, deleteHabit, type Draft } from '../core/habits';
import { getNextAwakeningMilestone } from '../core/cultivation';
import { BRANCH } from './TamTu';
import { Modal } from './Modal';
import { InkSpreadEffect } from './InkSpreadEffect';
import { flyQi } from './fx';
const EMPTY: Draft = { name: '', note: '', branch: 'the', baseQi: 20 };
export function Habits({ save, today, onChange, onCheck }: { save: Save; today: string; onChange: (s: Save) => void; onCheck: (id: string) => void }) {
  const [edit, setEdit] = useState<{ id?: string; d: Draft }>(), [confirm, setConfirm] = useState(''), [old, setOld] = useState(false), [msg, setMsg] = useState('');
  const [inkTriggers, setInkTriggers] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!confirm) return;
    const away = (e: Event) => { if (!(e.target as Element).closest('[data-confirm]')) setConfirm(''); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [confirm]);
  const set = (p: Partial<Draft>) => setEdit((e) => e && { ...e, d: { ...e.d, ...p } });
  const commit = () => {
    if (!edit) return;
    const n = edit.id ? editHabit(save, edit.id, edit.d) : addHabit(save, edit.d);
    if (n === save) return setMsg('Cần tên, và linh khí là số nguyên từ 1 đến 100.');
    onChange(n); setEdit(undefined);
  };
  const archived = save.habits.filter((h) => h.archived);
  return (
    <>
      {save.habits.filter((h) => !h.archived).map((h) => (
        <div className={h.lastDone === today ? 'card habit done' : 'card habit'} key={h.id}>
          <div className="row">
            <span><b>{h.name}</b> <i className={`badge ${h.branch}`}>{BRANCH[h.branch]}</i><small>{h.note && `${h.note} · `}chuỗi {h.streak} · gốc {h.baseQi}{h.lastDone === today && ' · ✓ đã tu'}</small></span>
            <button className={`seal ${h.branch}`} aria-label={`Ghi nhận ${h.name}`} disabled={h.lastDone === today} onClick={(e) => { flyQi(e.currentTarget, `var(--${h.branch})`); onCheck(h.id); setInkTriggers((current) => ({ ...current, [h.id]: (current[h.id] ?? 0) + 1 })); }}>{{ the: '體', phap: '法', than: '神' }[h.branch]}</button>
          </div>
          <details className="more"><summary aria-label={`Tùy chọn ${h.name}`}>⋯ tùy chọn</summary>
            {(() => {
              const next = getNextAwakeningMilestone(h.streak);
              const cap = next?.days ?? 49;
              return <div className="moc">
                <small>{next
                  ? `Chuỗi ${h.streak} ngày · còn ${next.days - h.streak} ngày tới Đốn Ngộ ×${next.multiplier}`
                  : `Chuỗi ${h.streak} ngày · Đốn Ngộ tối đa ×2.5`}</small>
                <progress max={cap} value={Math.min(h.streak, cap)} aria-label="Tiến tới mốc Đốn Ngộ" />
              </div>;
            })()}
            <div className="row tools">
            <button aria-label="Chuyển lên" onClick={() => onChange(moveHabit(save, h.id, -1))}>↑</button>
            <button aria-label="Chuyển xuống" onClick={() => onChange(moveHabit(save, h.id, 1))}>↓</button>
            <button onClick={() => { setMsg(''); setEdit({ id: h.id, d: h }); }}>Sửa</button>
            <button data-confirm onClick={() => { if (confirm !== h.id) return setConfirm(h.id); setConfirm(''); onChange(setArchived(save, h.id, true)); }}>{confirm === h.id ? 'Lưu trữ? Bấm lần nữa' : 'Lưu trữ'}</button>
          </div></details>
          <InkSpreadEffect trigger={inkTriggers[h.id] ?? 0} />
        </div>
      ))}
      <button onClick={() => { setMsg(''); setEdit({ d: EMPTY }); }}>Thêm công pháp</button>
      {archived.length > 0 && <button onClick={() => setOld(!old)}>Đã lưu trữ ({archived.length})</button>}
      {old && archived.map((h) => <div className="card row" key={h.id}><span>{h.name}</span><button onClick={() => onChange(setArchived(save, h.id, false))}>Khôi phục</button><button data-confirm onClick={() => { if (confirm !== 'del' + h.id) return setConfirm('del' + h.id); setConfirm(''); onChange(deleteHabit(save, h.id)); }}>{confirm === 'del' + h.id ? 'Xóa hẳn? Bấm lần nữa' : 'Xóa hẳn'}</button></div>)}
      {edit && (
        <Modal label="Công pháp" onClose={() => setEdit(undefined)}>
          <label>Tên<input value={edit.d.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} /></label>
          <label>Ghi chú<input value={edit.d.note} maxLength={100} onChange={(e) => set({ note: e.target.value })} /></label>
          <label>Nhánh<select value={edit.d.branch} onChange={(e) => set({ branch: e.target.value as Draft['branch'] })}>{Object.entries(BRANCH).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label>Linh khí gốc<input type="number" inputMode="numeric" min={1} max={100} value={edit.d.baseQi || ''} onChange={(e) => set({ baseQi: Number(e.target.value) })} /></label>
          <p role="alert">{msg}</p>
          <button onClick={commit}>Lưu</button><button onClick={() => setEdit(undefined)}>Hủy</button>
        </Modal>
      )}
    </>
  );
}
