interface InkCheckInEffectProps {
  qiGained: number;
  triggerKey: number;
}

export function InkCheckInEffect({ qiGained, triggerKey }: InkCheckInEffectProps) {
  if (triggerKey === 0) return null;
  return (
    <div key={triggerKey} className="ink-effect-layer" aria-hidden="true">
      <div className="ink-ripple" />
      <div className="qi-float-text">+{qiGained} linh khí</div>
    </div>
  );
}
