import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  openCultivationDb,
  resetDbForTests,
  saveHabit,
  getAllHabits,
  deleteHabit,
  saveCheckIn,
  getAllCheckIns,
  deleteCheckIn,
  savePlayerState,
  getPlayerState,
  exportBackup,
  importBackup,
  validateBackup,
} from './indexedDb';
import type { Habit, CheckIn, PlayerState, BackupData } from '../domain/types';

beforeEach(async () => {
  await resetDbForTests();
  await openCultivationDb();
});

describe('indexedDb storage', () => {
  it('saves, lists, and deletes habits', async () => {
    const habit: Habit = {
      id: 'h-1',
      name: 'Đọc sách 20 phút',
      category: 'wisdom',
      baseQi: 30,
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      createdAt: '2026-12-28',
      archived: false,
    };
    await saveHabit(habit);
    expect(await getAllHabits()).toHaveLength(1);
    await deleteHabit('h-1');
    expect(await getAllHabits()).toHaveLength(0);
  });

  it('saves and deletes check-ins', async () => {
    const checkIn: CheckIn = {
      id: 'c-1',
      habitId: 'h-1',
      date: '2026-12-28',
      qiGained: 30,
      createdAt: Date.now(),
    };
    await saveCheckIn(checkIn);
    expect(await getAllCheckIns()).toHaveLength(1);
    await deleteCheckIn('c-1');
    expect(await getAllCheckIns()).toHaveLength(0);
  });

  it('exports and imports a full JSON backup cleanly', async () => {
    const habit: Habit = {
      id: 'h-b1',
      name: 'Chạy bộ 30 phút',
      category: 'body',
      baseQi: 50,
      daysOfWeek: [1, 3, 5],
      createdAt: '2026-12-27',
      archived: false,
    };
    const state: PlayerState = {
      totalQi: 50,
      spiritStones: 40,
      realmIndex: 0,
      lastCheckInDate: '2026-12-28',
      ownedSkins: ['robe_ink', 'aura_jade', 'sky_dawn'],
      equipped: { robe: 'robe_ink', aura: 'aura_jade', sky: 'sky_dawn' },
    };
    await saveHabit(habit);
    await savePlayerState(state);

    const backup = await exportBackup();
    expect(validateBackup(backup)).toBe(true);
    await resetDbForTests();
    await openCultivationDb();
    await importBackup(backup);

    expect(await getAllHabits()).toHaveLength(1);
    expect((await getPlayerState()).spiritStones).toBe(40);
  });

  it('rejects invalid backup payloads', () => {
    expect(validateBackup(null)).toBe(false);
    expect(validateBackup({ version: 99 } as unknown as BackupData)).toBe(false);
  });
});
