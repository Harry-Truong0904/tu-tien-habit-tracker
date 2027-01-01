import type { Save } from '../core/game';
const open = () => new Promise<IDBDatabase>((ok, no) => {
  const r = indexedDB.open('tu-tien-beta', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('save');
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
export async function load(): Promise<Save | undefined> {
  const db = await open();
  return new Promise((ok, no) => {
    const r = db.transaction('save').objectStore('save').get('main');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
export async function store(s: Save): Promise<void> {
  const db = await open();
  return new Promise((ok, no) => {
    const t = db.transaction('save', 'readwrite');
    t.objectStore('save').put(s, 'main');
    t.oncomplete = () => ok();
    t.onerror = t.onabort = () => no(t.error);
  });
}
