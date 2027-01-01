import { useState } from 'react';
import type { Save } from '../core/game';
import * as D from '../core/demon';
import { BRANCH } from './TamTu';
import { Icon } from './Icons';
import { Modal } from './Modal';
type P = { s: Save; today: string; apply: (n: Save) => void };
const LEVEL = ['Nhẹ', 'Vừa', 'Nặng'];
export function Furnace({ s, today, apply }: P) {
  const n = D.readyPills(s, today), lit = s.lo.day === today ? s.lo.count : 0;
  return (
    <div className={n ? 'card row ready' : 'card row'}>
      <span><b>Đan Lô</b><small>{n ? `Đan đã thành (${n} phần hỏa)` : lit ? `Đang luyện ${lit} phần, mai khai lô` : 'Tu một công pháp để nhóm lò'}</small></span>
      {n > 0 && <button onClick={() => apply(D.harvest(s, today))}>Khai lô</button>}
    </div>
  );
}
export function Demon({ s, today, apply }: P) {
  const [edit, setEdit] = useState<{ id?: string; d: D.ViceDraft }>(), [sure, setSure] = useState(''), [old, setOld] = useState(false);
  const set = (p: Partial<D.ViceDraft>) => setEdit((e) => e && { ...e, d: { ...e.d, ...p } });
  return (<>
    <h2 className="title"><Icon i={4} />Tâm Ma</h2>
    <div className="card"><b>{D.MA_NAME[D.maStage(s)]} · {s.ma}/100</b>
      <div className="bar mabar"><i style={{ width: `${s.ma}%` }} /></div>
      <small>Phạm thì tăng ma khí và trừ chỉ số của nhánh. Mỗi công pháp hoặc mỗi ngày không phạm giảm 10 ma khí. Nhập ma: linh khí còn 70% cho đến khi ma khí dưới 60.</small>
    </div>
    {s.vices.filter((v) => !v.archived).map((v) => {
      const times = v.log.filter((e) => e.d === today).length;
      return (<div className="card" key={v.id}>
        <div className="row">
          <span><b>{v.name}</b><small>{v.note && `${v.note} · `}{LEVEL[v.level - 1]}: +{v.level * 10} ma khí, -{v.level * 5} {BRANCH[D.branchOf(v)]}</small><small>{times ? `Hôm nay phạm ${times} lần` : `Đã giữ được ${D.cleanDays(v, today)} ngày`}</small></span>
          <button className="seal demon" aria-label={`Ghi nhận ${v.name}`} onClick={() => apply(D.logVice(s, v.id, today))}>魔</button>
        </div>
        <div className="row tools">
          {times > 0 && <button onClick={() => apply(D.undoVice(s, v.id, today))}>Hoàn tác</button>}
          <button onClick={() => setEdit({ id: v.id, d: { name: v.name, note: v.note, level: v.level, branch: D.branchOf(v) } })}>Sửa</button>
          <button onClick={() => apply(D.archiveVice(s, v.id, true))}>Lưu trữ</button>
        </div>
      </div>);
    })}
    <button onClick={() => setEdit({ d: { name: '', note: '', level: 2, branch: 'than' } })}>Thêm tâm ma</button>
    {s.vices.some((v) => v.archived) && <button onClick={() => setOld(!old)}>Đã lưu trữ</button>}
    {old && s.vices.filter((v) => v.archived).map((v) => (<div className="card row" key={v.id}><span>{v.name}</span>
      <button onClick={() => apply(D.archiveVice(s, v.id, false))}>Khôi phục</button>
      <button onClick={() => { if (sure !== v.id) return setSure(v.id); setSure(''); apply(D.deleteVice(s, v.id)); }} onBlur={() => setSure('')}>{sure === v.id ? 'Bấm lần nữa' : 'Xóa hẳn'}</button></div>))}
    {edit && (<Modal label="Tâm ma" onClose={() => setEdit(undefined)}>
      <label>Tên<input maxLength={60} value={edit.d.name} onChange={(e) => set({ name: e.target.value })} /></label>
      <label>Ghi chú<input maxLength={100} value={edit.d.note} onChange={(e) => set({ note: e.target.value })} /></label>
      <label>Mức độ<select value={edit.d.level} onChange={(e) => set({ level: Number(e.target.value) as 1 | 2 | 3 })}>{LEVEL.map((t, i) => <option key={t} value={i + 1}>{t}</option>)}</select></label>
      <label>Trừ chỉ số<select value={edit.d.branch} onChange={(e) => set({ branch: e.target.value as 'the' | 'phap' | 'than' })}>{Object.entries(BRANCH).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
      <button disabled={!edit.d.name.trim()} onClick={() => { apply(edit.id ? D.editVice(s, edit.id, edit.d) : D.addVice(s, edit.d, today)); setEdit(undefined); }}>Lưu</button>
      <button onClick={() => setEdit(undefined)}>Hủy</button>
    </Modal>)}
  </>);
}
