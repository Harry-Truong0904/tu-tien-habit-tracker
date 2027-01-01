import { useEffect, useRef } from 'react';
export const AURA = ['#7fd0c0', '#e3c57a', '#f0933c', '#9b7cf0', '#f4f1ff'];
/** Hạt khí bay xoắn ốc quanh tu sĩ; cảnh giới càng cao càng dày */
export function Particles({ realm }: { realm: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current, g = c?.getContext('2d');
    if (!c || !g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0, last = 0;
    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      if (time - last < 33) return; // 30fps cho đỡ tốn pin
      last = time;
      const dpr = Math.min(devicePixelRatio, 2), w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = AURA[realm];
      const n = 10 + realm * 4;
      for (let i = 0; i < n; i++) {
        const p = (time / 9000 + i / n) % 1, a = p * Math.PI * 5 + i;
        const r = w * (0.23 - p * 0.13);
        g.globalAlpha = Math.sin(p * Math.PI) * 0.9;
        g.beginPath();
        g.arc(w * 0.69 + Math.cos(a) * r, h * 0.7 - p * h * 0.45 + Math.sin(a) * r * 0.28, 1.5 + (i % 3), 0, Math.PI * 2);
        g.fill();
      }
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [realm]);
  return <canvas ref={ref} aria-hidden="true" />;
}
