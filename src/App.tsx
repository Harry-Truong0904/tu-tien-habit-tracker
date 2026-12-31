import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_PLAYER_STATE,
  applyCheckIn,
  computeStreak,
  computeWeeklyStats,
  getRealmForQi,
  getTodayKey,
  isHabitDueOnDate,
  undoCheckIn,
} from './domain/cultivation';
import { equipSkin, purchaseSkin } from './domain/shop';
import type { CheckIn, Habit, HabitCategory, PlayerState, RealmDef } from './domain/types';
import {
  deleteCheckIn,
  deleteHabit,
  getAllCheckIns,
  getAllHabits,
  getPlayerState,
  saveCheckIn,
  saveHabit,
  savePlayerState,
  setLegacySkyPreference,
} from './storage/indexedDb';
import { InkScene } from './components/InkScene';
import { CultivatorAvatar } from './components/CultivatorAvatar';
import { RealmHeader } from './components/RealmHeader';
import { TechniqueList } from './components/TechniqueList';
import { HabitModal } from './components/HabitModal';
import { ShopModal } from './components/ShopModal';
import { BackupModal } from './components/BackupModal';
import { InkCheckInEffect } from './components/InkCheckInEffect';
import { BreakthroughOverlay } from './components/BreakthroughOverlay';

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [playerState, setPlayerState] = useState<PlayerState>(DEFAULT_PLAYER_STATE);
  const [loading, setLoading] = useState(true);

  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [shopModalOpen, setShopModalOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);

  const [effectKey, setEffectKey] = useState(0);
  const [effectQi, setEffectQi] = useState(0);
  const [breakthrough, setBreakthrough] = useState<{ realm: RealmDef; stones: number } | null>(null);

  const todayKey = useMemo(() => getTodayKey(), []);

  const loadAll = useCallback(async () => {
    const [loadedHabits, loadedCheckIns, loadedState] = await Promise.all([
      getAllHabits(),
      getAllCheckIns(),
      getPlayerState(),
    ]);
    setHabits(loadedHabits.filter((h) => !h.archived));
    setCheckIns(loadedCheckIns);
    setPlayerState(loadedState);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const dueTodayHabits = useMemo(
    () => habits.filter((h) => isHabitDueOnDate(h, todayKey)),
    [habits, todayKey],
  );

  const completedTodayMap = useMemo(() => {
    const map = new Map<string, CheckIn>();
    for (const c of checkIns) {
      if (c.date === todayKey) map.set(c.habitId, c);
    }
    return map;
  }, [checkIns, todayKey]);

  const completedHabitIds = useMemo(() => new Set(completedTodayMap.keys()), [completedTodayMap]);
  const streak = useMemo(() => computeStreak(checkIns, todayKey), [checkIns, todayKey]);
  const weeklyStats = useMemo(
    () => computeWeeklyStats(checkIns, habits, todayKey),
    [checkIns, habits, todayKey],
  );
  const realmInfo = useMemo(
    () => getRealmForQi(playerState.totalQi, playerState.realmIndex),
    [playerState.totalQi, playerState.realmIndex],
  );

  const handleToggleHabit = async (habit: Habit) => {
    const existing = completedTodayMap.get(habit.id);
    if (existing) {
      const nextState = undoCheckIn(playerState, existing.qiGained);
      await Promise.all([deleteCheckIn(existing.id), savePlayerState(nextState)]);
      setCheckIns((prev) => prev.filter((c) => c.id !== existing.id));
      setPlayerState(nextState);
      return;
    }

    const result = applyCheckIn(playerState, habit, todayKey, streak);
    const newCheckIn: CheckIn = {
      id: makeId('c'),
      habitId: habit.id,
      date: todayKey,
      qiGained: result.qiGained,
      createdAt: Date.now(),
    };

    await Promise.all([saveCheckIn(newCheckIn), savePlayerState(result.nextState)]);
    setCheckIns((prev) => [...prev, newCheckIn]);
    setPlayerState(result.nextState);
    setEffectQi(result.qiGained);
    setEffectKey((k) => k + 1);

    if (result.brokeThrough && result.newRealm) {
      setBreakthrough({ realm: result.newRealm, stones: result.spiritStonesAwarded });
    }
  };

  const handleSaveHabit = async (data: {
    name: string;
    category: HabitCategory;
    baseQi: number;
    daysOfWeek: number[];
  }) => {
    if (editingHabit) {
      const updated: Habit = { ...editingHabit, ...data };
      await saveHabit(updated);
      setHabits((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
    } else {
      const created: Habit = {
        id: makeId('h'),
        ...data,
        createdAt: todayKey,
        archived: false,
      };
      await saveHabit(created);
      setHabits((prev) => [...prev, created]);
    }
    setHabitModalOpen(false);
    setEditingHabit(null);
  };

  const handleDeleteHabit = async (habitId: string) => {
    await deleteHabit(habitId);
    setHabits((prev) => prev.filter((h) => h.id !== habitId));
    setHabitModalOpen(false);
    setEditingHabit(null);
  };

  const handleBuySkin = async (itemId: string) => {
    const res = purchaseSkin(playerState, itemId);
    if (!res.ok) return;
    await savePlayerState(res.nextState);
    setPlayerState(res.nextState);
    if (itemId.startsWith('sky_')) setLegacySkyPreference(itemId);
  };

  const handleEquipSkin = async (itemId: string) => {
    const nextState = equipSkin(playerState, itemId);
    await savePlayerState(nextState);
    setPlayerState(nextState);
    if (itemId.startsWith('sky_')) setLegacySkyPreference(itemId);
  };

  if (loading) {
    return (
      <div className="app-shell">
        <InkScene skyId={playerState.equipped.sky} />
        <div className="scene-stage" style={{ fontFamily: 'var(--font-serif)', fontSize: 18 }}>
          Đang khai mở động phủ...
        </div>
      </div>
    );
  }

  return (
    <main className="app-shell">
      <InkScene skyId={playerState.equipped.sky} />

      <RealmHeader
        realmInfo={realmInfo}
        totalQi={playerState.totalQi}
        spiritStones={playerState.spiritStones}
        streak={streak}
        onOpenShop={() => setShopModalOpen(true)}
        onOpenBackup={() => setBackupModalOpen(true)}
      />

      <div className="workspace">
        <div className="scene-stage">
          <CultivatorAvatar
            realmIndex={realmInfo.index}
            robeId={playerState.equipped.robe}
            auraId={playerState.equipped.aura}
          />
        </div>

        <TechniqueList
          habits={dueTodayHabits}
          completedHabitIds={completedHabitIds}
          weeklyStats={weeklyStats}
          onToggle={(h) => void handleToggleHabit(h)}
          onEdit={(h) => {
            setEditingHabit(h);
            setHabitModalOpen(true);
          }}
          onAdd={() => {
            setEditingHabit(null);
            setHabitModalOpen(true);
          }}
        />
      </div>

      <InkCheckInEffect qiGained={effectQi} triggerKey={effectKey} />

      <HabitModal
        open={habitModalOpen}
        editingHabit={editingHabit}
        onClose={() => {
          setHabitModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={(data) => void handleSaveHabit(data)}
        onDelete={(id) => void handleDeleteHabit(id)}
      />

      <ShopModal
        open={shopModalOpen}
        playerState={playerState}
        onClose={() => setShopModalOpen(false)}
        onBuy={(id) => void handleBuySkin(id)}
        onEquip={(id) => void handleEquipSkin(id)}
      />

      <BackupModal
        open={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        onImported={loadAll}
      />

      <BreakthroughOverlay
        realm={breakthrough?.realm ?? null}
        spiritStonesAwarded={breakthrough?.stones ?? 0}
        onDismiss={() => setBreakthrough(null)}
      />
    </main>
  );
}
