import type { RealmInfo } from '../domain/types';

interface RealmHeaderProps {
  realmInfo: RealmInfo;
  totalQi: number;
  spiritStones: number;
  streak: number;
  onOpenShop: () => void;
  onOpenBackup: () => void;
}

export function RealmHeader({
  realmInfo,
  totalQi,
  spiritStones,
  streak,
  onOpenShop,
  onOpenBackup,
}: RealmHeaderProps) {
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - realmInfo.progress);
  const percent = Math.round(realmInfo.progress * 100);

  return (
    <header className="realm-header">
      <div className="realm-card">
        <div className="qi-ring-wrap">
          <svg width="56" height="56" viewBox="0 0 56 56">
            <circle cx="28" cy="28" r={radius} fill="none" stroke="rgba(35,32,28,0.12)" strokeWidth="4.5" />
            <circle
              cx="28"
              cy="28"
              r={radius}
              fill="none"
              stroke="#2e7d63"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 28 28)"
              style={{ transition: 'stroke-dashoffset 0.45s ease' }}
            />
          </svg>
          <div className="qi-ring-label">{percent}%</div>
        </div>
        <div>
          <div className="realm-name">{realmInfo.realm.name}</div>
          <div className="realm-sub">
            {realmInfo.nextThreshold === null
              ? `${totalQi} linh khí · Viên mãn`
              : `${totalQi} / ${realmInfo.nextThreshold} linh khí`}
          </div>
        </div>
      </div>

      <div className="header-actions">
        <div className="stat-pills">
          <span className="pill pill-stone" title="Linh thạch">◆ {spiritStones}</span>
          <span className="pill pill-streak" title="Chuỗi ngày liên tiếp">🔥 {streak}</span>
        </div>
        <div className="action-row">
          <button type="button" className="icon-btn" onClick={onOpenShop}>Tàng Bảo</button>
          <button type="button" className="icon-btn" onClick={onOpenBackup}>Sao lưu</button>
        </div>
      </div>
    </header>
  );
}
