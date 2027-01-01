import { useEffect, useState } from 'react';
import { isNight, nextMode, type SkyMode } from '../core/sky';
const LABEL = { auto: 'Tự động', day: 'Ngày', night: 'Đêm' };
const read = (): SkyMode => {
  try { const v = localStorage.getItem('tt-sky'); return v === 'day' || v === 'night' ? v : 'auto'; } catch { return 'auto'; }
};
/** Nút ba chế độ; ghi data-sky và data-tab lên <html> để CSS đổi màu */
export function SkyButton({ tab }: { tab: number }) {
  const [mode, setMode] = useState(read), [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => { const t = setInterval(() => setHour(new Date().getHours()), 30000); return () => clearInterval(t); }, []);
  const [dark, setDark] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches);
  useEffect(() => {
    const q = matchMedia('(prefers-color-scheme: dark)'), on = () => setDark(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  const night = isNight(mode, hour, dark);
  useEffect(() => {
    document.documentElement.dataset.sky = night ? 'night' : 'day';
    document.documentElement.dataset.tab = String(tab);
  }, [night, tab]);
  const cycle = () => {
    const m = nextMode(mode);
    setMode(m);
    try { localStorage.setItem('tt-sky', m); } catch { /* chế độ riêng tư: chỉ giữ trong phiên */ }
  };
  return (
    <button className="sky" aria-label={`Cảnh trời: ${LABEL[mode]}. Chạm để đổi`} onClick={cycle}>
      <span aria-hidden="true">{night ? '☾' : '☀'}</span>
      <small>{LABEL[mode]}</small>
    </button>
  );
}
