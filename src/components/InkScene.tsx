import { getShopItem } from '../domain/shop';

interface InkSceneProps {
  skyId: string;
}

export function InkScene({ skyId }: InkSceneProps) {
  const sky = getShopItem(skyId);
  const bg = sky?.color ?? '#f4efe2';
  const sun = sky?.accent ?? '#c83e37';

  return (
    <>
      <div
        className="paper-grain"
        style={{
          background: `radial-gradient(circle at 18% 12%, ${sun}14, transparent 42%), radial-gradient(circle at 82% 20%, rgba(46,125,99,0.08), transparent 45%), linear-gradient(180deg, ${bg} 0%, ${bg} 65%, #e6dec8 100%)`,
        }}
      />
      <div className="ink-scene" aria-hidden="true">
        <div
          className="ink-sun"
          style={{
            background: `radial-gradient(circle, ${sun}d9 0%, ${sun}88 62%, transparent 72%)`,
          }}
        />
        <svg
          className="mountain-layer anim-parallax-slow"
          viewBox="0 0 800 360"
          preserveAspectRatio="none"
          style={{ height: '56%', opacity: 0.24 }}
        >
          <path
            d="M0 240 Q120 110 240 190 T470 130 T710 190 L800 165 L800 360 L0 360 Z"
            fill="#332f2a"
          />
        </svg>
        <div className="mist-band mist-1 anim-mist-1" />
        <svg
          className="mountain-layer anim-parallax-mid"
          viewBox="0 0 800 300"
          preserveAspectRatio="none"
          style={{ height: '42%', opacity: 0.36 }}
        >
          <path
            d="M0 190 Q150 90 310 165 T610 115 T800 170 L800 300 L0 300 Z"
            fill="#26231f"
          />
        </svg>
        <div className="mist-band mist-2 anim-mist-2" />
        <svg
          className="mountain-layer"
          viewBox="0 0 800 220"
          preserveAspectRatio="none"
          style={{ height: '28%', opacity: 0.22 }}
        >
          <path
            d="M0 120 Q200 70 400 120 T800 95 L800 220 L0 220 Z"
            fill="#2e7d63"
          />
        </svg>
      </div>
    </>
  );
}
