import { useEffect, type RefObject } from 'react';
type Tilt = { requestPermission?: () => Promise<string> };
/** Parallax theo cuộn và nghiêng máy, ghi vào CSS var --px / --py */
export function useParallax(ref: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let x = 0, frame = 0;
    const paint = () => { frame = 0; el.style.setProperty('--px', `${x}px`); el.style.setProperty('--py', `${Math.min(scrollY, 300) * 0.04}px`); };
    const queue = () => { frame ||= requestAnimationFrame(paint); };
    const tilt = (e: DeviceOrientationEvent) => { x = Math.max(-1, Math.min(1, (e.gamma ?? 0) / 25)) * 8; queue(); };
    // iOS chỉ cho đọc cảm biến sau khi người dùng chạm và đồng ý
    const ask = () => { void (window.DeviceOrientationEvent as unknown as Tilt | undefined)?.requestPermission?.().catch(() => {}); };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('deviceorientation', tilt);
    el.addEventListener('click', ask, { once: true });
    return () => { removeEventListener('scroll', queue); removeEventListener('deviceorientation', tilt); el.removeEventListener('click', ask); cancelAnimationFrame(frame); };
  }, [ref]);
}
