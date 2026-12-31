import { REALMS } from './realms';
import type {
  CheckIn,
  CheckInResult,
  DayStat,
  Habit,
  PlayerState,
  RealmInfo,
  WeeklyStats,
} from './types';

export const DEFAULT_PLAYER_STATE: PlayerState = {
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

const WEEKDAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function addDays(key: string, delta: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + delta);
  return getTodayKey(d);
}

export function isHabitDueOnDate(habit: Habit, dateKey: string): boolean {
  if (!habit.daysOfWeek || habit.daysOfWeek.length === 0) return true;
  const weekday = parseDateKey(dateKey).getDay();
  return habit.daysOfWeek.includes(weekday);
}

export function getNextRealmThreshold(realmIndex: number): number | null {
  const next = REALMS[realmIndex + 1];
  return next ? next.minQi : null;
}

export function getRealmForQi(totalQi: number, minRealmIndex = 0): RealmInfo {
  const safeQi = Math.max(0, totalQi);
  let idx = 0;
  for (let i = REALMS.length - 1; i >= 0; i--) {
    if (safeQi >= REALMS[i].minQi) {
      idx = i;
      break;
    }
  }
  const effectiveIndex = Math.max(idx, Math.min(minRealmIndex, REALMS.length - 1));
  const realm = REALMS[effectiveIndex];
  const nextThreshold = getNextRealmThreshold(effectiveIndex);

  if (nextThreshold === null) {
    return {
      index: effectiveIndex,
      realm,
      nextThreshold: null,
      progress: 1,
      qiIntoRealm: safeQi - realm.minQi,
      qiNeededForNext: 0,
    };
  }

  const span = Math.max(1, nextThreshold - realm.minQi);
  const qiIntoRealm = Math.max(0, safeQi - realm.minQi);
  const progress = Math.min(1, qiIntoRealm / span);

  return {
    index: effectiveIndex,
    realm,
    nextThreshold,
    progress,
    qiIntoRealm,
    qiNeededForNext: Math.max(0, nextThreshold - safeQi),
  };
}

export function computeStreak(checkIns: CheckIn[], todayKey: string): number {
  if (checkIns.length === 0) return 0;
  const dateSet = new Set(checkIns.map((c) => c.date));

  let cursor = todayKey;
  if (!dateSet.has(cursor)) {
    cursor = addDays(todayKey, -1);
    if (!dateSet.has(cursor)) return 0;
  }

  let streak = 0;
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function calculateCheckInQi(habit: Habit, streakDays: number): number {
  const bonusRate = Math.min(0.5, Math.floor(Math.max(0, streakDays) / 7) * 0.1);
  return Math.round(habit.baseQi * (1 + bonusRate));
}

export function applyCheckIn(
  state: PlayerState,
  habit: Habit,
  dateKey: string,
  streakDays: number,
): CheckInResult {
  const qiGained = calculateCheckInQi(habit, streakDays);
  const nextQi = state.totalQi + qiGained;
  const previousRealmIndex = state.realmIndex;
  const realmInfo = getRealmForQi(nextQi, previousRealmIndex);

  let spiritStonesAwarded = 0;
  const brokeThrough = realmInfo.index > previousRealmIndex;
  if (brokeThrough) {
    for (let i = previousRealmIndex + 1; i <= realmInfo.index; i++) {
      spiritStonesAwarded += REALMS[i].stoneReward;
    }
  }

  const nextState: PlayerState = {
    ...state,
    totalQi: nextQi,
    spiritStones: state.spiritStones + spiritStonesAwarded,
    realmIndex: Math.max(previousRealmIndex, realmInfo.index),
    lastCheckInDate: dateKey,
  };

  return {
    nextState,
    qiGained,
    brokeThrough,
    newRealm: brokeThrough ? REALMS[realmInfo.index] : null,
    spiritStonesAwarded,
  };
}

export function undoCheckIn(state: PlayerState, qiToRemove: number): PlayerState {
  // Rule: never demote realms
  return {
    ...state,
    totalQi: Math.max(0, state.totalQi - Math.max(0, qiToRemove)),
  };
}

export function computeWeeklyStats(
  checkIns: CheckIn[],
  habits: Habit[],
  todayKey: string,
): WeeklyStats {
  const activeHabits = habits.filter((h) => !h.archived);
  const days: DayStat[] = [];
  let totalCompleted = 0;
  let totalDue = 0;

  for (let offset = -6; offset <= 0; offset++) {
    const date = addDays(todayKey, offset);
    const weekday = parseDateKey(date).getDay();
    const due = activeHabits.filter((h) => isHabitDueOnDate(h, date)).length;
    const completed = checkIns.filter((c) => c.date === date).length;
    days.push({
      date,
      label: WEEKDAY_SHORT[weekday],
      completed,
      due,
    });
    totalCompleted += completed;
    totalDue += due;
  }

  const completionRate = totalDue === 0 ? 0 : Math.min(1, totalCompleted / totalDue);
  return { days, totalCompleted, totalDue, completionRate };
}
