import { useEffect, useState } from 'react';
import { newGame, checkInDetailed, normalize, realmName, TIER, type Save } from '../core/game';
import { playSwordSlash, playBreakthrough, playTier } from '../core/sfx';
import { Scene } from './Scene';
import { Habits } from './Habits';
import { TamTu } from './TamTu';
import { load, store } from '../storage/db';
import { Icon } from './Icons';
import { Realm, Workshop, Bag } from './Panels';
import { Demon, Furnace } from './Demon';
import { settle, seedVices, maStage } from '../core/demon';
import { Tribulation, Ascend, TestLab, type Demo } from './Kiep';
import { tierOf } from '../core/game';
import { canKiep, kiepChance, doKiep, needQi } from '../core/kiep';
import { floatReward } from './fx';
import { Backdrop } from './Backdrop';
import { SkyButton } from './SkyButton';
import { useIntro } from './intro';
import { BackupModal } from './BackupModal';
const TABS = ['Động Phủ', 'Bí Cảnh', 'Chế Tác', 'Kho', 'Tâm Ma'];
export function App() {
  const [s, setS] = useState<Save>();
  const [tab, setTab] = useState(0), [modal, setModal] = useState(false), [err, setErr] = useState(''), [up, setUp] = useState('');
  const [ring, setRing] = useState(0), [rite, setRite] = useState<{ win?: boolean }>(), [demo, setDemo] = useState<Demo>({});
  const [toast, setToast] = useState('');
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 4000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => { load().then((d) => { const day = new Date().toLocaleDateString('sv'); setS(seedVices(settle(d ? normalize(d) : newGame(), day), day)); }, () => setErr('Không đọc được bản lưu. Tải lại trang, đừng xóa dữ liệu.')); }, []);
  useIntro(!!s);
  if (!s) return <p>{err || 'Đang mở động phủ…'}</p>;
  const today = new Date().toLocaleDateString('sv');
  const tierUp = () => { setRing((r) => r + 1); playTier(); };
  const apply = (n: Save) => {
    if (n === s) return;
    n = settle(n, today);
    if (n.realm === s.realm && tierOf(n) > tierOf(s)) tierUp();
    setS(n);
    store(n).then(() => setErr(''), () => setErr('Chưa lưu được. Hãy xuất Ngọc Giản để giữ tiến trình.'));
  };
  const live = s.habits.filter((h) => !h.archived), done = live.filter((h) => h.lastDone === today).length;
  const dayStage = done === 0 ? 0 : done < live.length ? 1 : 2;
  const onCheck = (id: string) => {
    playSwordSlash();
    const { save, reward: r } = checkInDetailed(s, id, today);
    if (!r) return;
    const ky = { none: '', tien_nhan: 'Tiên nhân chỉ lộ', tan_quyen: 'Nhặt được tàn quyển', thuong_nhan: 'Gặp thương nhân' }[r.kyNgo];
    setToast(`+${r.qiGained} linh khí · Đốn Ngộ ×${r.streakMultiplier}${r.isTamHoaTuDinh ? ' · Tam Hoa +30%' : ''}${r.charmUsed ? ' · Hộ Thân Phù giữ chuỗi' : ''}${ky ? ` · Kỳ Ngộ: ${ky}, +5 Linh Thạch` : ''}`);
    apply(save);
    const hb = s.habits.find((h) => h.id === id)!;
    floatReward(`+${r.qiGained} Linh Khí · +${r.qiGained} ${{ the: 'Thể', phap: 'Pháp', than: 'Thần' }[hb.branch]}`);
  };
  return (
    <main>
      <Backdrop tab={tab} />
      <header className="top">
        <span className="emblem" aria-hidden="true">氣</span>
        <div className="grow">
          <h1>{realmName(s.qi, s.realm)}</h1>
          <div className="bar" role="progressbar" aria-label="Linh khí" aria-valuemin={0} aria-valuemax={TIER} aria-valuenow={Math.min(TIER, s.qi - tierOf(s) * TIER)}><i style={{ width: `${(Math.min(TIER, s.qi - tierOf(s) * TIER)) / TIER * 100}%` }} /></div>
          <small>{Math.min(TIER, s.qi - tierOf(s) * TIER)} / {TIER} linh khí</small>
        </div>
        <SkyButton tab={tab} />
        <button aria-label="Sao lưu Ngọc Giản" onClick={() => setModal(true)}>☰</button>
      </header>
      {err && <p role="alert">{err}</p>}
      {tab === 0 && <>
        <Scene stage={demo.ma ?? maStage(s)} mature={demo.mature ?? s.realm >= 1} ring={ring} realm={demo.realm ?? s.realm} day={demo.day ?? dayStage} />
        {Object.keys(demo).length > 0 && <button className="demoexit" onClick={() => setDemo({})}>Đang xem thử · Thoát</button>}
        <section className="panel">
          <h2 className="title">Công Pháp Hôm Nay</h2>
          {canKiep(s) && <button className="kiep" onClick={() => { playSwordSlash(); setRite({}); }}>⚡ Độ Kiếp · {Math.round(kiepChance(s) * 100)}%</button>}
          {s.possessed && s.qi >= needQi(s) && <small>Đang nhập ma, chưa thể Độ Kiếp.</small>}
          <Habits save={s} today={today} onChange={apply} onCheck={onCheck} />
          <Furnace s={demo.lo ? { ...s, ready: 3 } : s} today={today} apply={demo.lo ? () => setToast('Xem thử: khai lô không ghi vào bản lưu') : apply} />
          <TamTu stats={s.stats} />
        </section>
      </>}
      {tab === 1 && <Realm s={s} today={today} apply={apply} say={setToast} />}
      {tab === 2 && <Workshop s={s} today={today} apply={apply} />}
      {tab === 3 && <Bag s={s} today={today} apply={apply} backup={() => setModal(true)} />}
      {tab === 3 && <TestLab
        tier={tierUp} rite={(win) => { playSwordSlash(); setRite({ win }); }}
        ascend={() => { playSwordSlash(); playBreakthrough(); setUp('Trúc Cơ (xem thử)'); }}
        demo={(d) => { setDemo(d); setTab(0); scrollTo(0, 0); }} />}
      {tab === 4 && <Demon s={s} today={today} apply={apply} />}
      {toast && <div className="toast" role="status">{toast}</div>}
      <nav>{TABS.map((t, i) => <button key={t} aria-current={tab === i} onClick={() => setTab(i)}><Icon i={i} />{t}</button>)}</nav>
      {modal && <BackupModal save={s} onImport={apply} onClose={() => setModal(false)} />}
      {rite && <Tribulation preview={rite.win !== undefined} onCancel={() => setRite(undefined)} onDone={() => {
        const demoWin = rite.win;
        setRite(undefined);
        const r = demoWin === undefined ? doKiep(s) : { save: s, ok: demoWin };
        if (demoWin === undefined) apply(r.save);
        if (r.ok) { playBreakthrough(); setUp(demoWin === undefined ? realmName(r.save.qi, r.save.realm) : 'Trúc Cơ (xem thử)'); }
        else setToast(demoWin === undefined ? 'Độ Kiếp thất bại: -100 linh khí. Lần sau +10%.' : 'Xem thử: Độ Kiếp thất bại');
      }} />}
      {up && <Ascend name={up} mature={s.realm >= 2} onClose={() => setUp('')} />}
    </main>
  );
}
