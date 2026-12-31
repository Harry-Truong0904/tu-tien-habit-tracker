import { describe, it, expect } from 'vitest';
import {
  getRealmForQi,
  getTodayKey,
  computeStreak,
  applyCheckIn,
  undoCheckIn,
  getNextRealmThreshold,
  isHabitDueOnDate,
  computeWeeklyStats,
} from './cultivation';
import type { Habit, PlayerState, CheckIn } from './types';

const sampleHabit: Habit = {
  id: 'h1',
  name: 'Thiền định buổi sáng',
  category: 'mind',
  baseQi: 40,
  daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
  createdAt: '2026-01-01',
  archived: false,
};

const initialState: PlayerState = {
  totalQi: 0,
  spiritStones: 0,
  realmIndex: 0,
  lastCheckInDate: null,
  ownedSkins: ['robe_ink', 'aura_jade', 'sky_dawn'],
  equipped: {
    robe: 'robe_ink',
    aura: 'aura_jade',
    sky: 'sky_dawn',
  },
};

describe('getTodayKey', () => {
  it('formats local date as YYYY-MM-DD', () => {
    const d = new Date(2026, 11, 28, 8, 30);
    expect(getTodayKey(d)).toBe('2026-12-28');
  });
});

describe('isHabitDueOnDate', () => {
  it('matches when weekday is in daysOfWeek', () => {
    const mondayHabit: Habit = { ...sampleHabit, daysOfWeek: [1, 3, 5] };
    expect(isHabitDueOnDate(mondayHabit, '2026-12-28')).toBe(true); // Monday
    expect(isHabitDueOnDate(mondayHabit, '2026-12-29')).toBe(false); // Tuesday
  });
});

describe('getRealmForQi', () => {
  it('starts at Luyện Khí (index 0) for 0 Qi', () => {
    const info = getRealmForQi(0);
    expect(info.index).toBe(0);
    expect(info.realm.id).toBe('qi_condensation');
    expect(info.progress).toBe(0);
  });

  it('advances to Trúc Cơ (index 1) when Qi reaches threshold', () => {
    const threshold = getNextRealmThreshold(0)!;
    const info = getRealmForQi(threshold);
    expect(info.index).toBe(1);
    expect(info.realm.id).toBe('foundation');
  });
});

describe('computeStreak', () => {
  it('counts consecutive days and breaks on missed day', () => {
    const checkIns: CheckIn[] = [
      { id: 'c1', habitId: 'h1', date: '2026-12-26', qiGained: 40, createdAt: 1 },
      { id: 'c2', habitId: 'h1', date: '2026-12-27', qiGained: 40, createdAt: 2 },
      { id: 'c3', habitId: 'h1', date: '2026-12-28', qiGained: 40, createdAt: 3 },
    ];
    expect(computeStreak(checkIns, '2026-12-28')).toBe(3);

    const gapped: CheckIn[] = [
      { id: 'c1', habitId: 'h1', date: '2026-12-25', qiGained: 40, createdAt: 1 },
      { id: 'c2', habitId: 'h1', date: '2026-12-28', qiGained: 40, createdAt: 2 },
    ];
    expect(computeStreak(gapped, '2026-12-28')).toBe(1);
  });
});

describe('applyCheckIn & undoCheckIn', () => {
  it('triggers realm breakthrough and awards spirit stones', () => {
    const threshold = getNextRealmThreshold(0)!;
    const nearState: PlayerState = {
      ...initialState,
      totalQi: threshold - 10,
      realmIndex: 0,
    };
    const res = applyCheckIn(nearState, sampleHabit, '2026-12-28', 0);
    expect(res.brokeThrough).toBe(true);
    expect(res.nextState.realmIndex).toBe(1);
    expect(res.spiritStonesAwarded).toBeGreaterThan(0);
    expect(res.nextState.spiritStones).toBe(res.spiritStonesAwarded);
  });

  it('never demotes realm on undoCheckIn', () => {
    const stateAtFoundation: PlayerState = {
      ...initialState,
      totalQi: getNextRealmThreshold(0)! + 10,
      spiritStones: 50,
      realmIndex: 1,
    };
    const next = undoCheckIn(stateAtFoundation, 40);
    expect(next.realmIndex).toBe(1);
  });
});

describe('computeWeeklyStats', () => {
  it('returns 7 days summary with completion counts', () => {
    const checkIns: CheckIn[] = [
      { id: 'c1', habitId: 'h1', date: '2026-12-28', qiGained: 40, createdAt: 1 },
      { id: 'c2', habitId: 'h1', date: '2026-12-27', qiGained: 40, createdAt: 2 },
    ];
    const stats = computeWeeklyStats(checkIns, [sampleHabit], '2026-12-28');
    expect(stats.days).toHaveLength(7);
    expect(stats.totalCompleted).toBe(2);
    expect(stats.completionRate).toBeGreaterThan(0);
  });
});
