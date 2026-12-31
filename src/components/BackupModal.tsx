import { useRef, useState } from 'react';
import { exportBackup, importBackup, validateBackup } from '../storage/indexedDb';
import { downloadBackupJson, readJsonFile } from '../storage/backup';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  onImported: () => Promise<void>;
}

export function BackupModal({ open, onClose, onImported }: BackupModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [status, setStatus] = useState<{ text: string; isError: boolean } | null>(null);

  if (!open) return null;

  const handleExport = async () => {
    try {
      const backup = await exportBackup();
      downloadBackupJson(backup);
      setStatus({ text: 'Đã xuất file JSON sao lưu thành công.', isError: false });
    } catch {
      setStatus({ text: 'Xuất file thất bại.', isError: true });
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await readJsonFile(file);
      if (!validateBackup(parsed)) {
        setStatus({ text: 'File JSON không đúng định dạng sao lưu.', isError: true });
        return;
      }
      await importBackup(parsed);
      await onImported();
      setStatus({ text: 'Khôi phục dữ liệu thành công.', isError: false });
    } catch {
      setStatus({ text: 'Không thể đọc file JSON.', isError: true });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h3 className="modal-title">Sao lưu & Khôi phục JSON</h3>
        <div style={{ fontSize: 13, color: 'var(--ink-muted)', lineHeight: 1.5 }}>
          Dữ liệu được lưu cục bộ trong <code>IndexedDB</code> trên thiết bị này. Hãy xuất JSON định kỳ để bảo vệ dữ liệu.
        </div>
        <button type="button" className="btn-primary" onClick={handleExport}>Xuất dữ liệu (Export JSON)</button>
        <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={handleFileChange} />
        <button type="button" className="btn-secondary" onClick={() => fileRef.current?.click()}>Nhập dữ liệu (Import JSON)</button>
        {status && <div className={`status-text ${status.isError ? 'error' : ''}`}>{status.text}</div>}
        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}
