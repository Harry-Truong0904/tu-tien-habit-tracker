import type { RealmDef } from '../domain/types';

interface BreakthroughOverlayProps {
  realm: RealmDef | null;
  spiritStonesAwarded: number;
  onDismiss: () => void;
}

export function BreakthroughOverlay({ realm, spiritStonesAwarded, onDismiss }: BreakthroughOverlayProps) {
  if (!realm) return null;

  return (
    <div className="breakthrough-overlay" role="alertdialog" aria-modal="true">
      <svg className="lightning-svg" viewBox="0 0 360 640" preserveAspectRatio="none">
        <path
          d="M190 0 L150 180 L205 190 L140 390 L195 395 L125 640"
          stroke="#f7df94"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M190 0 L150 180 L205 190 L140 390 L195 395 L125 640"
          stroke="#ffffff"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <div className="breakthrough-badge">
        <div className="breakthrough-sub">Độ Kiếp Thành Công</div>
        <h2 className="breakthrough-realm">{realm.name}</h2>
        <div className="breakthrough-reward">+{spiritStonesAwarded} Linh thạch</div>
        <button type="button" className="btn-primary" onClick={onDismiss}>Tiếp tục tu luyện</button>
      </div>
    </div>
  );
}
