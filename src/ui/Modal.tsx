import { useEffect, useRef, type ReactNode } from 'react';
export function Modal({ label, storm, onClose, children }: { label: string; storm?: boolean; onClose: () => void; children: ReactNode }) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, []);
  return (
    <div className={storm ? 'modal storm' : 'modal'} role="dialog" aria-modal="true" aria-label={label} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {storm && <svg className="bolt" viewBox="0 0 100 200" aria-hidden="true"><path d="M60 0 35 80h22L25 200 75 70H52L80 0Z" /></svg>}
      <div className="card">{children}</div>
    </div>
  );
}
