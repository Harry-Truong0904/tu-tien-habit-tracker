import { getShopItem } from '../domain/shop';

interface CultivatorAvatarProps {
  realmIndex: number;
  robeId: string;
  auraId: string;
}

export function CultivatorAvatar({ realmIndex, robeId, auraId }: CultivatorAvatarProps) {
  const robe = getShopItem(robeId);
  const aura = getShopItem(auraId);
  const robeColor = robe?.color ?? '#23201c';
  const sashColor = robe?.accent ?? '#2e7d63';
  const auraColor = aura?.color ?? '#2e7d63';
  const auraOpacity = Math.min(0.95, 0.35 + realmIndex * 0.08);

  return (
    <div className="avatar-wrap" aria-label="Tu sĩ đang tọa thiền">
      <div
        className="avatar-aura avatar-aura-outer anim-aura-spin"
        style={{
          opacity: auraOpacity * 0.85,
          borderColor: `${auraColor}66`,
        }}
      />
      <div
        className="avatar-aura anim-aura-pulse"
        style={{
          opacity: auraOpacity,
          borderColor: `${auraColor}88`,
          background: `radial-gradient(circle, ${auraColor}33 0%, ${auraColor}0a 60%, transparent 72%)`,
        }}
      />
      <svg className="anim-breathe" width="138" height="152" viewBox="0 0 138 152" fill="none">
        <ellipse cx="69" cy="132" rx="46" ry="12" fill={auraColor} opacity="0.28" />
        <ellipse cx="69" cy="129" rx="36" ry="8" fill="#23201c" opacity="0.18" />
        <path
          d="M69 54 C52 58 34 92 26 124 C42 132 96 132 112 124 C104 92 86 58 69 54 Z"
          fill={robeColor}
          opacity="0.92"
        />
        <path d="M69 62 L57 104 L69 116 L81 104 Z" fill={sashColor} opacity="0.82" />
        <circle cx="69" cy="38" r="14" fill="#23201c" opacity="0.9" />
        <circle cx="69" cy="23" r="5.5" fill="#23201c" opacity="0.9" />
        <line x1="59" y1="23" x2="80" y2="20" stroke="#c83e37" strokeWidth="2.2" strokeLinecap="round" />
        <ellipse cx="69" cy="108" rx="14" ry="5" fill="#f4efe2" opacity="0.82" />
      </svg>
    </div>
  );
}
