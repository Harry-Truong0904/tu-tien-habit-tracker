const TABLE = Array.from({ length: 256 }, (_, i) => {
  let c = i;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
export function crc32(s: string): string {
  let c = 0xffffffff;
  for (const b of new TextEncoder().encode(s)) c = TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return ((c ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}
export function exportSave<T>(data: T): string {
  const json = JSON.stringify(data);
  let bin = '';
  for (const b of new TextEncoder().encode(json)) bin += String.fromCharCode(b);
  return `${crc32(json)}.${btoa(bin)}`;
}
export function importSave<T>(code: string): T {
  const p = code.trim().split('.');
  if (p.length !== 2) throw new Error('Ngọc giản không đúng định dạng.');
  const json = new TextDecoder().decode(Uint8Array.from(atob(p[1]), (c) => c.charCodeAt(0)));
  if (crc32(json) !== p[0]) throw new Error('Ngọc giản bị hư hại.');
  return JSON.parse(json) as T;
}
