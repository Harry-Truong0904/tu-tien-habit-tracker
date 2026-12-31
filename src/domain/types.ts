export type RealmId =
  | 'qi_condensation'
  | 'foundation'
  | 'golden_core'
  | 'nascent_soul'
  | 'soul_formation'
  | 'void_refining'
  | 'body_integration'
  | 'mahayana'
  | 'tribulation'
  | 'ascension';

export interface RealmDef {
  id: RealmId;
  name: string;
  englishName: string;
  minQi: number;
  stoneReward: number;
}

export type HabitCategory = 'body' | 'mind' | 'wisdom' | 'spirit';

export interface Habit {
  id: string;
  name: string;
  category: HabitCategory;
  baseQi: number;
  daysOfWeek: number[]; // 0 = Sun ... 6 = Sat
  createdAt: string;
  archived: boolean;
}

export interface CheckIn {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD local
  qiGained: number;
  createdAt: number;
}

export type SkinSlot = 'robe' | 'aura' | 'sky';

export interface ShopItem {
  id: string;
  slot: SkinSlot;
  name: string;
  description: string;
  cost: number;
  color: string;
  accent?: string;
}

export interface EquippedSkins {
  robe: string;
  aura: string;
  sky: string;
}

export interface PlayerState {
  totalQi: number;
  spiritStones: number;
  realmIndex: number; // Monotonic: never demotes
  lastCheckInDate: string | null;
  ownedSkins: string[];
  equipped: EquippedSkins;
}

export interface RealmInfo {
  index: number;
  realm: RealmDef;
  nextThreshold: number | null;
  progress: number;
  qiIntoRealm: number;
  qiNeededForNext: number;
}

export interface CheckInResult {
  nextState: PlayerState;
  qiGained: number;
  brokeThrough: boolean;
  newRealm: RealmDef | null;
  spiritStonesAwarded: number;
}

export interface DayStat {
  date: string;
  label: string;
  completed: number;
  due: number;
}

export interface WeeklyStats {
  days: DayStat[];
  totalCompleted: number;
  totalDue: number;
  completionRate: number;
}

export interface BackupData {
  version: 1;
  exportedAt: string;
  playerState: PlayerState;
  habits: Habit[];
  checkIns: CheckIn[];
}
