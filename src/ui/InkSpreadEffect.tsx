import { useEffect, useRef } from 'react';

function paintInk(card: HTMLElement, canvas: HTMLCanvasElement, progress: number): void {
  const width = Math.round(card.clientWidth * 2);
  const height = Math.round(card.clientHeight * 2);
  if (!width || !height) return;

  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) return;

  const length = (width - 80) * progress;
  const thickness = Math.min(22, height * 0.1);
  const x = (u: number) => 30 + length * u;
  const y = (u: number) => height - thickness * 2.2 - Math.sin(u * 3) * 8 - (u > 0.85 ? (u - 0.85) ** 2 * height * 2 : 0);
  const spread = (u: number) => thickness * (u < 0.1 ? 1.35 - u * 3.5 : 1 - 0.55 * u * u);

  context.clearRect(0, 0, width, height);
  context.fillStyle = context.strokeStyle = getComputedStyle(card).color;
  context.lineCap = 'round';
  context.beginPath();
  for (let i = 0; i <= 30; i++) {
    const u = i / 30 * 0.9;
    context.lineTo(x(u), y(u) - spread(u) + Math.sin(i * 7) * 2);
  }
  for (let i = 30; i >= 0; i--) {
    const u = i / 30 * 0.9;
    context.lineTo(x(u), y(u) + spread(u) * 0.8 + Math.sin(i * 5) * 2);
  }
  context.fill();

  for (let j = 0; j < 16; j++) {
    const offset = j / 15 * 2 - 1;
    const end = 1 - (j * 37 % 11) / 60;
    context.lineWidth = 3 + j % 3;
    context.beginPath();
    for (let i = 0; i <= 10; i++) {
      const u = 0.7 + (end - 0.7) * i / 10;
      context.lineTo(x(u), y(u) + offset * spread(u));
    }
    context.stroke();
  }
}

export function InkSpreadEffect({ trigger }: { trigger: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = canvas?.parentElement;
    if (!canvas || !card || trigger === 0) return;

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let frame = 0;
    let fadeTimer = 0;
    let removeTimer = 0;
    let shake: Animation | undefined;

    canvas.style.opacity = '0.55';
    const animate = (now: number) => {
      const progress = reducedMotion ? 1 : Math.min(1, Math.max(0, (now - start) / 200));
      paintInk(card, canvas, 1 - (1 - progress) ** 3);
      if (progress < 1) {
        frame = requestAnimationFrame(animate);
        return;
      }

      if (!reducedMotion) {
        shake = card.animate(
          [{ transform: 'translate(0, 0)' }, { transform: 'translate(7px, 3px)' }, { transform: 'translate(-4px, -1px)' }, { transform: 'translate(0, 0)' }],
          { duration: 240 },
        );
      }
      fadeTimer = window.setTimeout(() => {
        canvas.style.opacity = '0';
        removeTimer = window.setTimeout(() => {
          canvas.width = 0;
          canvas.height = 0;
        }, 700);
      }, 900);
    };

    frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
      shake?.cancel();
    };
  }, [trigger]);

  return trigger > 0 ? <canvas ref={canvasRef} className="ink" aria-hidden="true" /> : null;
}
