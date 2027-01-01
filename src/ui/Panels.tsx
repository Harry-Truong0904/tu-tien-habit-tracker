import type { Save } from '../core/game';
import { COST } from '../core/game';
import * as E from '../core/economy';
import { Icon } from './Icons';
import { BRANCH } from './TamTu';
import { playSwordSlash } from '../core/sfx';
type P = { s: Save; today: string; apply: (n: Save) => void };
const Act = ({ label, next, s, apply }: { label: string; next: Save; s: Save; apply: (n: Save) => void }) => (
  <button disabled={next === s} onClick={() => apply(next)}>{label}</button>
);
export function Realm({ s, today, apply, say }: P & { say: (m: string) => void }) {
  const left = E.triesLeft(s, today), done = s.clearedOn === today, active = s.habits.some((h) => h.lastDone === today);
  return (<>
    <h2 className="title"><Icon i={1} />Thanh Vân Cốc</h2>
    <small>{done ? 'Hôm nay đã phá cốc.' : active ? `Còn ${left} lượt hôm nay.` : 'Ghi nhận một công pháp để mở cốc.'}</small>
    {E.STAGES.map((st, i) => {
      const strong = s.stats[st.branch] > 0 && s.stats[st.branch] === Math.max(s.stats.the, s.stats.phap, s.stats.than);
      return (<div className="card" key={st.name}>
        <b>Ải {i + 1} · {st.name}</b><small>{st.desc}</small>
        <small>Chỉ số {BRANCH[st.branch]}: {s.stats[st.branch]}{strong ? ' · đang lợi thế' : ''} · tỉ lệ {Math.round(E.odds(s, st.branch) * 100)}%</small>
        {i === s.stage && !done && <button disabled={!active || !left} onClick={() => { playSwordSlash(); const r = E.challenge(s, today); say(r.msg); apply(r.save); }}>Khiêu chiến</button>}
        {(done || i < s.stage) && <small>✓ Đã qua</small>}
      </div>);
    })}
  </>);
}
export function Workshop({ s, today, apply }: P) {
  return (<>
    <h2 className="title"><Icon i={2} />Chế Tác</h2>
    <small>Linh Thạch: {s.stones} · Thanh Vân Ngọc: {s.jade}</small>
    <div className="card"><b>Dược Viên</b>
      {s.garden ? <>
        <Act label={`Luyện Tụ Khí Đan (${E.BREW} thạch)`} next={E.brew(s)} s={s} apply={apply} />
        <Act label={s.luckOn === today ? 'Hương Kỳ Ngộ đang cháy' : `Đốt hương: Kỳ Ngộ 30% hôm nay (${E.INCENSE} thạch)`} next={E.incense(s, today)} s={s} apply={apply} />
      </> : <><small>Cần {COST.garden} Thanh Vân Ngọc.</small><Act label="Xây dựng" next={E.build(s, 'garden')} s={s} apply={apply} /></>}
    </div>
    <div className="card"><b>Luyện Khí Đường</b>
      {s.forge ? (['the', 'phap', 'than'] as const).map((b) => <Act key={b} s={s} apply={apply} next={E.forgeUp(s, b)}
        label={s.forged[b] >= E.MAX_LV ? `${BRANCH[b]}: tối đa +25%` : `Pháp bảo ${BRANCH[b]} +${s.forged[b] * 5}% → +${s.forged[b] * 5 + 5}% (${E.forgePrice(s.forged[b])} thạch)`} />)
        : <><small>{s.garden ? `Cần ${COST.forge} Thanh Vân Ngọc.` : 'Cần xây Dược Viên trước.'}</small><Act label="Xây dựng" next={E.build(s, 'forge')} s={s} apply={apply} /></>}
    </div>
  </>);
}
function Heatmap({ days, today }: { days: string[]; today: string }) {
  const set = new Set(days), end = Date.parse(today), weekday = new Date(end).getUTCDay();
  return (
    <div className="heat" role="img" aria-label={`${days.length} ngày đã tu luyện`}>
      {Array.from({ length: 77 + weekday + 1 }, (_, i) => new Date(end - (77 + weekday - i) * 864e5).toISOString().slice(0, 10))
        .map((d) => <i key={d} title={d} className={set.has(d) ? 'on' : ''} />)}
    </div>
  );
}
export function Bag({ s, today, apply, backup }: P & { backup: () => void }) {
  return (<>
    <h2 className="title"><Icon i={3} />Kho</h2>
    <div className="card"><b>Vật phẩm</b><small>Linh Thạch: {s.stones} · Thanh Vân Ngọc: {s.jade}</small>
      <div className="row"><span>Tụ Khí Đan ×{s.pills}<small>+{E.PILL_QI} linh khí</small></span><Act label="Dùng" next={E.usePill(s)} s={s} apply={apply} /></div>
      <div className="row"><span>Hộ Thân Phù ×{s.charms}<small>Tự dùng khi lỡ đúng 1 ngày</small></span></div>
    </div>
    <div className="card"><b>Cửa Hàng</b>
      <Act label={`Mua Tụ Khí Đan (${E.PRICE.pills} thạch)`} next={E.buy(s, 'pills')} s={s} apply={apply} />
      <Act label={`Mua Hộ Thân Phù (${E.PRICE.charms} thạch)`} next={E.buy(s, 'charms')} s={s} apply={apply} />
    </div>
    <div className="card"><b>Lịch tu luyện · 12 tuần</b><Heatmap days={s.history} today={today} /></div>
    <button onClick={backup}>Sao lưu Ngọc Giản</button>
  </>);
}
