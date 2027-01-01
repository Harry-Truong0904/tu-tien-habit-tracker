import back from './art/back.webp';
import peaks from './art/mid.webp';
import cliff from './art/near.webp';
import willow from './art/willow.webp';
import wash from './art/wash.webp';
/** Mỗi tab một bức: [ảnh, vị trí] */
const ART: [string, string][][] = [
  [],
  [[back, 'far'], [peaks, 'left tall'], [peaks, 'right tall flip'], [willow, 'hang']],
  [[back, 'far flip'], [cliff, 'bottom'], [cliff, 'left-low flip'], [willow, 'hang flip']],
  [[back, 'far'], [willow, 'hang'], [willow, 'hang flip'], [cliff, 'bottom flip']],
  [[back, 'far flip'], [peaks, 'left tall'], [cliff, 'bottom'], [peaks, 'right tall flip']],
];
export function Backdrop({ tab }: { tab: number }) {
  return (
    <div className="backdrop" key={tab} aria-hidden="true">
      {['w1', 'w2', 'w3'].map((c) => <i key={c} className={`wash ${c}`} style={{ WebkitMaskImage: `url(${wash})`, maskImage: `url(${wash})` }} />)}
      {ART[tab].map(([src, pos], i) => <img key={i} className={pos} src={src} alt="" />)}
      <b className="mist m1" /><b className="mist m2" />
      {Array.from({ length: 8 }, (_, i) => <u key={i} className="leaf" style={{ left: `${(i * 41) % 96}%`, animationDuration: `${13 + (i % 4) * 3}s`, animationDelay: `${-i * 2.3}s` }} />)}
    </div>
  );
}
