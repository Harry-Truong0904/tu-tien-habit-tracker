export type SkyMode = 'auto' | 'day' | 'night';
export const isNight = (mode: SkyMode, hour: number, dark = false) => (mode === 'auto' ? dark || hour < 6 || hour >= 18 : mode === 'night');
export const nextMode = (m: SkyMode): SkyMode => (m === 'auto' ? 'day' : m === 'day' ? 'night' : 'auto');
