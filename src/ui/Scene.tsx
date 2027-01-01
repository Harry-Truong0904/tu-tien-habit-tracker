import hero from './thien.webp';
import demon from './ma.webp';
import elder from './truongthanh.webp';
import back from './art/back.webp';
import night from './art/night.webp';
import mid from './art/mid.webp';
import near from './art/near.webp';
import willow from './art/willow.webp';
import { useRef, type CSSProperties } from 'react';
import { useParallax } from './motion';
import { Particles, AURA } from './Particles';
export function Scene({ stage, mature, ring, realm, day }: { stage: number; mature: boolean; ring: number; realm: number; day: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useParallax(ref);
  return (
    <div ref={ref} className={`scene ma${stage} day${day} realm${realm}`} style={{ '--aura': AURA[realm] } as CSSProperties}>
      <img className="layer slow back" src={back} alt="" />
      <img className="layer slow night" src={night} alt="" />
      <img className="layer drift" src={mid} alt="" />
      <img className="layer" src={near} alt="" />
      <img className="layer willow" src={willow} alt="" />
      <Particles realm={realm} />
      <div id="cultivator">
        <span className="aura" aria-hidden="true" />
        {stage >= 2 && <div className="smoke" aria-hidden="true"><i /><i /><i /><i /></div>}
        <img key={stage === 3 ? 'ma' : 'tinh'} src={stage === 3 ? demon : mature ? elder : hero} alt={stage === 3 ? 'Tu sĩ đã nhập ma' : 'Tu sĩ ngồi thiền'} />
      </div>
      {ring > 0 && <div key={ring} className="tierring" aria-hidden="true" />}
      <div className="spray" aria-hidden="true"><i /><i /></div>
    </div>
  );
}
