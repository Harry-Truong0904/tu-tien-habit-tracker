import { useEffect, useState } from 'react';
import { playThunder } from '../core/sfx';
import { Modal } from './Modal';
import hero from './thien.webp';
import elder from './truongthanh.webp';
export type Demo = { ma?: number; lo?: boolean; mature?: boolean; realm?: number; day?: number };
export function Tribulation({ preview, onDone, onCancel }: { preview: boolean; onDone: () => void; onCancel: () => void }) {
  const [n, setN] = useState(1);
  useEffect(() => { playThunder(); }, [n]);
  return (
    <div className="modal storm rite" role="dialog" aria-modal="true" aria-label="Độ Kiếp">
      <svg key={n} className="bolt" style={{ left: `${n * 22}%` }} viewBox="0 0 100 200" aria-hidden="true"><path d="M60 0 35 80h22L25 200 75 70H52L80 0Z" /></svg>
      <img key={`h${n}`} className="shake" src={hero} alt="" />
      <b>Đạo lôi kiếp {n}/3{preview ? ' · xem thử' : ''}</b>
      <button className="guard" onClick={() => (n < 3 ? setN(n + 1) : onDone())}>Vận công đỡ lôi</button>
      <button onClick={onCancel}>Lui lại</button>
    </div>
  );
}
export function Ascend({ name, mature, onClose }: { name: string; mature: boolean; onClose: () => void }) {
  return (
    <Modal label="Đột phá" storm onClose={onClose}>
      <div className="ascend"><i /><u /><u /><s /><img src={mature ? elder : hero} alt="Tu sĩ đột phá" /></div>
      <b>Đột phá!</b><span className="stamp">{name}</span>
      <button onClick={onClose}>Tiếp tục</button>
    </Modal>
  );
}
export function TestLab({ tier, rite, ascend, demo }: { tier: () => void; rite: (win: boolean) => void; ascend: () => void; demo: (d: Demo) => void }) {
  const [msg, setMsg] = useState('');
  return (
    <details className="card">
      <summary>Thử Nghiệm (không ghi vào bản lưu)</summary>
      <button onClick={() => { tier(); setMsg('Đã phát chuông; vòng sáng xem ở Động Phủ.'); demo({}); }}>Xem lên tầng</button>
      <button onClick={() => rite(true)}>Độ Kiếp: thắng</button>
      <button onClick={() => rite(false)}>Độ Kiếp: thua</button>
      <button onClick={ascend}>Lễ đột phá</button>
      {['Tâm tĩnh', 'Tâm bất tĩnh', 'Ma khí xâm thể', 'Nhập ma'].map((t, i) => <button key={t} onClick={() => demo({ ma: i })}>Xem: {t}</button>)}
      {['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần'].map((t, i) => <button key={t} onClick={() => demo({ realm: i, mature: i >= 1 })}>Hào quang: {t}</button>)}
      {['Chưa tu', 'Đang tu', 'Tu đủ'].map((t, i) => <button key={t} onClick={() => demo({ day: i })}>Linh quang: {t}</button>)}
      <button onClick={() => demo({ mature: true })}>Xem dạng trưởng thành</button>
      <button onClick={() => demo({ lo: true })}>Xem Đan Lô đã thành</button>
      <small>{msg}</small>
    </details>
  );
}
