import { DEFAULT_PLAYER_STATE } from '../domain/cultivation';
import type { BackupData, CheckIn, Habit, PlayerState } from '../domain/types';

const DB_NAME = 'tt-cultivation-db';
const DB_VERSION = 1;
const STORE_HABITS = 'habits';
const STORE_CHECKINS = 'checkIns';
const STORE_META = 'meta';
const KEY_PLAYER_STATE = 'playerState';

// Legacy compatibility constants from Tu Tiên bản nháp.html
export const LEGACY_DB_NAME = 'tu-tien-beta';
export const LEGACY_STORE_NAME = 'save';
export const LEGACY_SKY_KEY = 'tt-sky';

let dbPromise: Promise<IDBDatabase> | null = null;

function requestToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function transactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

export function openCultivationDb(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_HABITS)) {
        db.createObjectStore(STORE_HABITS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_CHECKINS)) {
        const store = db.createObjectStore(STORE_CHECKINS, { keyPath: 'id' });
        store.createIndex('byDate', 'date', { unique: false });
        store.createIndex('byHabit', 'habitId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => {
      dbPromise = null;
      reject(req.error);
    };
  });
  return dbPromise;
}

export async function resetDbForTests(): Promise<void> {
  if (dbPromise) {
    const db = await dbPromise;
    db.close();
    dbPromise = null;
  }
  await new Promise<void>((resolve, reject) => {
    const req = indexedDB.deleteDatabase(DB_NAME);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
    req.onblocked = () => resolve();
  });
}

export async function getAllHabits(): Promise<Habit[]> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_HABITS, 'readonly');
  return requestToPromise(tx.objectStore(STORE_HABITS).getAll());
}

export async function saveHabit(habit: Habit): Promise<void> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_HABITS, 'readwrite');
  tx.objectStore(STORE_HABITS).put(habit);
  await transactionDone(tx);
}

export async function deleteHabit(id: string): Promise<void> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_HABITS, 'readwrite');
  tx.objectStore(STORE_HABITS).delete(id);
  await transactionDone(tx);
}

export async function getAllCheckIns(): Promise<CheckIn[]> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_CHECKINS, 'readonly');
  return requestToPromise(tx.objectStore(STORE_CHECKINS).getAll());
}

export async function saveCheckIn(checkIn: CheckIn): Promise<void> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_CHECKINS, 'readwrite');
  tx.objectStore(STORE_CHECKINS).put(checkIn);
  await transactionDone(tx);
}

export async function deleteCheckIn(id: string): Promise<void> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_CHECKINS, 'readwrite');
  tx.objectStore(STORE_CHECKINS).delete(id);
  await transactionDone(tx);
}

export async function getPlayerState(): Promise<PlayerState> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_META, 'readonly');
  const val = await requestToPromise<Partial<PlayerState> | undefined>(
    tx.objectStore(STORE_META).get(KEY_PLAYER_STATE),
  );
  if (!val) return { ...DEFAULT_PLAYER_STATE };
  return {
    ...DEFAULT_PLAYER_STATE,
    ...val,
    ownedSkins: val.ownedSkins ?? DEFAULT_PLAYER_STATE.ownedSkins,
    equipped: {
      ...DEFAULT_PLAYER_STATE.equipped,
      ...(val.equipped ?? {}),
    },
  };
}

export async function savePlayerState(state: PlayerState): Promise<void> {
  const db = await openCultivationDb();
  const tx = db.transaction(STORE_META, 'readwrite');
  tx.objectStore(STORE_META).put(state, KEY_PLAYER_STATE);
  await transactionDone(tx);
}

export function getLegacySkyPreference(): string | null {
  try {
    return localStorage.getItem(LEGACY_SKY_KEY);
  } catch {
    return null;
  }
}

export function setLegacySkyPreference(value: string): void {
  try {
    localStorage.setItem(LEGACY_SKY_KEY, value);
  } catch {
    // ignore storage quota errors
  }
}

export async function exportBackup(): Promise<BackupData> {
  const [playerState, habits, checkIns] = await Promise.all([
    getPlayerState(),
    getAllHabits(),
    getAllCheckIns(),
  ]);
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    playerState,
    habits,
    checkIns,
  };
}

export function validateBackup(data: unknown): data is BackupData {
  if (!data || typeof data !== 'object') return false;
  const candidate = data as Record<string, unknown>;
  if (candidate.version !== 1) return false;
  if (!Array.isArray(candidate.habits) || !Array.isArray(candidate.checkIns)) return false;
  if (!candidate.playerState || typeof candidate.playerState !== 'object') return false;
  const ps = candidate.playerState as Record<string, unknown>;
  if (
    typeof ps.totalQi !== 'number' ||
    typeof ps.spiritStones !== 'number' ||
    typeof ps.realmIndex !== 'number'
  ) {
    return false;
  }
  return true;
}

export async function importBackup(data: BackupData): Promise<void> {
  if (!validateBackup(data)) {
    throw new Error('Dữ liệu sao lưu không hợp lệ.');
  }
  const db = await openCultivationDb();
  const tx = db.transaction([STORE_HABITS, STORE_CHECKINS, STORE_META], 'readwrite');
  const habitStore = tx.objectStore(STORE_HABITS);
  const checkInStore = tx.objectStore(STORE_CHECKINS);
  const metaStore = tx.objectStore(STORE_META);

  habitStore.clear();
  checkInStore.clear();

  for (const h of data.habits) habitStore.put(h);
  for (const c of data.checkIns) checkInStore.put(c);
  metaStore.put(data.playerState, KEY_PLAYER_STATE);

  await transactionDone(tx);
}
