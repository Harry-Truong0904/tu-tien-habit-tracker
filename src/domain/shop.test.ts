import { describe, it, expect } from 'vitest';
import { purchaseSkin, equipSkin, SHOP_ITEMS } from './shop';
import type { PlayerState } from './types';

const baseState: PlayerState = {
  totalQi: 200,
  spiritStones: 100,
  realmIndex: 1,
  lastCheckInDate: '2026-12-28',
  ownedSkins: ['robe_ink', 'aura_jade', 'sky_dawn'],
  equipped: {
    robe: 'robe_ink',
    aura: 'aura_jade',
    sky: 'sky_dawn',
  },
};

describe('shop logic', () => {
  it('allows buying an affordable skin and deducts spirit stones', () => {
    const item = SHOP_ITEMS.find((i) => i.id === 'robe_crimson')!;
    const res = purchaseSkin(baseState, item.id);
    expect(res.ok).toBe(true);
    expect(res.nextState.ownedSkins).toContain(item.id);
    expect(res.nextState.spiritStones).toBe(baseState.spiritStones - item.cost);
  });

  it('rejects purchase when insufficient spirit stones', () => {
    const poorState: PlayerState = { ...baseState, spiritStones: 0 };
    const res = purchaseSkin(poorState, 'robe_crimson');
    expect(res.ok).toBe(false);
    expect(res.reason).toBe('not_enough_stones');
  });

  it('equips an owned skin into its slot', () => {
    const owned: PlayerState = {
      ...baseState,
      ownedSkins: [...baseState.ownedSkins, 'robe_crimson'],
    };
    const next = equipSkin(owned, 'robe_crimson');
    expect(next.equipped.robe).toBe('robe_crimson');
  });
});
