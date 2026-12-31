import type { PlayerState, ShopItem } from './types';

export const SHOP_ITEMS: readonly ShopItem[] = [
  {
    id: 'robe_ink',
    slot: 'robe',
    name: 'Mặc Y',
    description: 'Đạo bào mực tàu cổ điển.',
    cost: 0,
    color: '#23201c',
    accent: '#2e7d63',
  },
  {
    id: 'robe_crimson',
    slot: 'robe',
    name: 'Chu Sa Y',
    description: 'Đạo bào sắc đỏ chu sa.',
    cost: 50,
    color: '#7a2520',
    accent: '#d99e30',
  },
  {
    id: 'robe_jade',
    slot: 'robe',
    name: 'Thanh Ngọc Y',
    description: 'Đạo bào ngọc bích thanh tao.',
    cost: 90,
    color: '#1e4f3f',
    accent: '#a9dec8',
  },
  {
    id: 'aura_jade',
    slot: 'aura',
    name: 'Ngọc Khí',
    description: 'Hào quang xanh ngọc dịu nhẹ.',
    cost: 0,
    color: '#2e7d63',
  },
  {
    id: 'aura_gold',
    slot: 'aura',
    name: 'Kim Quang',
    description: 'Hào quang vàng kim rực rỡ.',
    cost: 60,
    color: '#c59b27',
  },
  {
    id: 'aura_vermilion',
    slot: 'aura',
    name: 'Xích Viêm',
    description: 'Hào quang chu sa mạnh mẽ.',
    cost: 120,
    color: '#c83e37',
  },
  {
    id: 'sky_dawn',
    slot: 'sky',
    name: 'Bình Minh Giấy Dó',
    description: 'Nền trời giấy dó cổ phong.',
    cost: 0,
    color: '#f4efe2',
    accent: '#c83e37',
  },
  {
    id: 'sky_mist',
    slot: 'sky',
    name: 'Yên Vũ Giang Nam',
    description: 'Nền trời sương xanh tĩnh mịch.',
    cost: 70,
    color: '#e5ece8',
    accent: '#2e7d63',
  },
  {
    id: 'sky_sunset',
    slot: 'sky',
    name: 'Hoàng Hôn Cổ Tự',
    description: 'Nền trời chiều tà ấm áp.',
    cost: 110,
    color: '#f1e3d3',
    accent: '#b85028',
  },
];

export function getShopItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}

export interface PurchaseResult {
  ok: boolean;
  nextState: PlayerState;
  reason?: 'not_found' | 'already_owned' | 'not_enough_stones';
}

export function purchaseSkin(state: PlayerState, itemId: string): PurchaseResult {
  const item = getShopItem(itemId);
  if (!item) return { ok: false, nextState: state, reason: 'not_found' };
  if (state.ownedSkins.includes(itemId)) {
    return { ok: false, nextState: state, reason: 'already_owned' };
  }
  if (state.spiritStones < item.cost) {
    return { ok: false, nextState: state, reason: 'not_enough_stones' };
  }
  const nextState: PlayerState = {
    ...state,
    spiritStones: state.spiritStones - item.cost,
    ownedSkins: [...state.ownedSkins, itemId],
    equipped: {
      ...state.equipped,
      [item.slot]: itemId,
    },
  };
  return { ok: true, nextState };
}

export function equipSkin(state: PlayerState, itemId: string): PlayerState {
  const item = getShopItem(itemId);
  if (!item || !state.ownedSkins.includes(itemId)) return state;
  return {
    ...state,
    equipped: {
      ...state.equipped,
      [item.slot]: itemId,
    },
  };
}
