import { isTamHoaTuDinh, type TamTuStats } from '../core/cultivation';
export const BRANCH = { the: 'Thể', phap: 'Pháp', than: 'Thần' } as const;
export function TamTu({ stats }: { stats: TamTuStats }) {
  const on = isTamHoaTuDinh(stats);
  return (
    <div className={on ? 'tamtu on' : 'tamtu'}>
      {(['the', 'phap', 'than'] as const).map((k) => <span key={k} className={k}>{BRANCH[k]} <b>{stats[k]}</b></span>)}
      <small>{on ? 'Tam Hoa Tụ Đỉnh: +30% linh khí' : 'Cân bằng ba nhánh (lệch dưới 10%) để được +30%'}</small>
    </div>
  );
}
