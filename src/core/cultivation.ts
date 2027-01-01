export type Branch = 'the' | 'phap' | 'than';
export interface TamTuStats { the: number; phap: number; than: number }
const AWAKENING_MILESTONES = [
  { days: 3, multiplier: 1.2 },
  { days: 7, multiplier: 1.5 },
  { days: 21, multiplier: 2 },
  { days: 49, multiplier: 2.5 },
] as const;

export function getStreakMultiplier(s: number): number {
  return s >= 49 ? 2.5 : s >= 21 ? 2 : s >= 7 ? 1.5 : s >= 3 ? 1.2 : 1;
}
export function getNextAwakeningMilestone(streak: number): (typeof AWAKENING_MILESTONES)[number] | null {
  return AWAKENING_MILESTONES.find((milestone) => milestone.days > Math.max(0, Math.floor(streak))) ?? null;
}
export function isTamHoaTuDinh({ the, phap, than }: TamTuStats): boolean {
  const m = (the + phap + than) / 3;
  if (m <= 0) return false;
  return Math.sqrt(((the - m) ** 2 + (phap - m) ** 2 + (than - m) ** 2) / 3) / m < 0.1;
}
export function calculateTickReward(baseQi: number, streak: number, stats: TamTuStats, rand: () => number = Math.random) {
  const streakMultiplier = getStreakMultiplier(streak);
  const harmony = isTamHoaTuDinh(stats);
  let kyNgo: 'none' | 'tien_nhan' | 'tan_quyen' | 'thuong_nhan' = 'none';
  if (rand() < 0.15) {
    const r = rand();
    kyNgo = r < 0.4 ? 'tien_nhan' : r < 0.75 ? 'tan_quyen' : 'thuong_nhan';
  }
  return { qiGained: Math.round(baseQi * streakMultiplier * (harmony ? 1.3 : 1)), streakMultiplier, isTamHoaTuDinh: harmony, kyNgo };
}
