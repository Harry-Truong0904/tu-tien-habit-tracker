let ctx: AudioContext | null = null;
export function playSwordSlash() {
  if (typeof window === 'undefined' || !window.AudioContext) return;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(1400, t);
  o.frequency.exponentialRampToValueAtTime(280, t + 0.22);
  f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 3;
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.18, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  o.connect(f).connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + 0.26);
}

/** Hợp âm đột phá; gọi sau playSwordSlash trong cùng thao tác chạm */
export function playBreakthrough() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.25;
  [261.6, 329.6, 392, 523.3].forEach((hz, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain();
    o.type = 'triangle'; o.frequency.value = hz;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.08 + i * 0.07);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2);
    o.connect(g).connect(ctx!.destination);
    o.start(t); o.stop(t + 2.1);
  });
}

/** Chuông ngắn khi lên tầng */
export function playTier() {
  if (!ctx) return;
  const t = ctx.currentTime + 0.2;
  [659.3, 987.8].forEach((hz, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain();
    o.frequency.value = hz;
    g.gain.setValueAtTime(0.12, t + i * 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.12 + 0.7);
    o.connect(g).connect(ctx!.destination);
    o.start(t + i * 0.12); o.stop(t + i * 0.12 + 0.75);
  });
}
/** Tiếng sét */
export function playThunder() {
  if (!ctx) return;
  const t = ctx.currentTime, b = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 900; src.buffer = b;
  src.connect(f).connect(ctx.destination); src.start(t);
}
