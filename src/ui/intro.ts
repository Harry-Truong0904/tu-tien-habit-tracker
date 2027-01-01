import { useEffect, useRef } from 'react';
/** Chỉ chạy một lần khi mở app: vào cảnh rồi cuộn tới công pháp chưa tu đầu tiên */
export function useIntro(ready: boolean) {
  const ran = useRef(false);
  useEffect(() => {
    if (!ready || ran.current) return;
    ran.current = true;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let stopped = false, timer = 0;
    // người dùng đã tự chạm hoặc cuộn thì không kéo trang nữa
    const stop = () => { stopped = true; };
    const events = ['pointerdown', 'wheel', 'touchstart', 'keydown'] as const;
    events.forEach((e) => addEventListener(e, stop, { once: true, passive: true }));
    history.scrollRestoration = 'manual';
    if (!still) document.querySelector('.scene')?.classList.add('enter');
    const images = Array.from(document.querySelectorAll<HTMLImageElement>('.scene img')).map((i) => i.decode().catch(() => {}));
    void Promise.all([document.fonts.ready, ...images]).then(() => {
      timer = window.setTimeout(() => {
        const target = document.querySelector('.habit:not(.done)') ?? document.querySelector('.panel');
        if (!stopped) target?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      }, still ? 0 : 1300);
    });
    return () => { stopped = true; clearTimeout(timer); };
  }, [ready]);
}
