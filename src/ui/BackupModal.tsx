import { useState } from 'react';
import { exportSave } from '../core/saveCodec';
import { parseBackup } from '../storage/backup';
import { Modal } from './Modal';
import type { Save } from '../core/game';
export function BackupModal({ save, onImport, onClose }: { save: Save; onImport: (s: Save) => void; onClose: () => void }) {
  const [code, setCode] = useState(''), [msg, setMsg] = useState(''), [armed, setArmed] = useState(false);
  const load = () => {
    try {
      const d = parseBackup(code);
      if (!armed) { setArmed(true); setMsg('Bấm lần nữa để ghi đè tiến trình hiện tại.'); return; }
      onImport(d); onClose();
    } catch { setMsg('Mã không hợp lệ. Hãy dán lại toàn bộ Ngọc Giản.'); }
  };
  return (
    <Modal label="Ngọc Giản" onClose={onClose}>
      <b>Ngọc Giản sao lưu</b>
      <textarea aria-label="Mã Ngọc Giản" rows={5} value={code} onChange={(e) => { setCode(e.target.value); setArmed(false); }} />
      <button onClick={() => { const c = exportSave(save); setCode(c); navigator.clipboard?.writeText(c).then(() => setMsg('Đã sao chép.'), () => setMsg('Hãy chọn và sao chép mã.')); }}>Xuất</button>
      <button onClick={load} disabled={!code.trim()}>Nhập</button>
      <button onClick={onClose}>Đóng</button>
      <p role="status">{msg}</p>
    </Modal>
  );
}
