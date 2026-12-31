import { useState } from 'react';
import { SHOP_ITEMS } from '../domain/shop';
import type { PlayerState, SkinSlot } from '../domain/types';

interface ShopModalProps {
  open: boolean;
  playerState: PlayerState;
  onClose: () => void;
  onBuy: (itemId: string) => void;
  onEquip: (itemId: string) => void;
}

const TABS: { slot: SkinSlot; label: string }[] = [
  { slot: 'robe', label: 'Y phục' },
  { slot: 'aura', label: 'Hào quang' },
  { slot: 'sky', label: 'Cảnh nền' },
];

export function ShopModal({ open, playerState, onClose, onBuy, onEquip }: ShopModalProps) {
  const [slot, setSlot] = useState<SkinSlot>('robe');

  if (!open) return null;

  const items = SHOP_ITEMS.filter((i) => i.slot === slot);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="panel-header">
          <h3 className="modal-title">Tàng Bảo Các</h3>
          <span className="pill pill-stone">◆ {playerState.spiritStones}</span>
        </div>

        <div className="shop-tabs">
          {TABS.map((t) => (
            <button
              key={t.slot}
              type="button"
              className={slot === t.slot ? 'btn-primary' : 'btn-secondary'}
              onClick={() => setSlot(t.slot)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="shop-list">
          {items.map((item) => {
            const owned = playerState.ownedSkins.includes(item.id);
            const equipped = playerState.equipped[item.slot] === item.id;
            const canBuy = playerState.spiritStones >= item.cost;

            return (
              <div key={item.id} className="shop-item">
                <div className="swatch" style={{ background: item.color }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{item.description}</div>
                </div>
                {equipped ? (
                  <span className="pill" style={{ color: 'var(--jade)' }}>Đang dùng</span>
                ) : owned ? (
                  <button type="button" className="btn-secondary" onClick={() => onEquip(item.id)}>
                    Trang bị
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={!canBuy}
                    style={{ opacity: canBuy ? 1 : 0.45 }}
                    onClick={() => onBuy(item.id)}
                  >
                    ◆ {item.cost}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </div>
  );
}
