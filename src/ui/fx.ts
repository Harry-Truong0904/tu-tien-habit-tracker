/** Hạt Qi bay theo đường cong từ nút check-in lên tu sĩ */
export function flyQi(from: Element, color: string) {
  const to = document.getElementById('cultivator')?.getBoundingClientRect();
  if (!to || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const a = from.getBoundingClientRect();
  const x = a.left + a.width / 2, y = a.top + a.height / 2;
  const dx = to.left + to.width / 2 - x, dy = to.top + to.height / 2 - y;
  for (let i = 0; i < 9; i++) {
    const dot = document.createElement('i');
    dot.className = 'qi';
    dot.style.cssText = `left:${x}px;top:${y}px;background:${color}`;
    document.body.append(dot);
    const bend = (i - 4) * 22;
    dot.animate(
      [{ transform: 'translate(0,0)' }, { transform: `translate(${dx / 2 + bend}px,${dy / 2}px)` }, { transform: `translate(${dx}px,${dy}px) scale(.3)`, opacity: 0 }],
      { duration: 800, delay: i * 40, easing: 'ease-in-out', fill: 'backwards' },
    ).onfinish = () => dot.remove();
  }
}

/** Phần thưởng nổi trên đầu tu sĩ */
export function floatReward(text: string) {
  const to = document.getElementById('cultivator')?.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'reward';
  el.textContent = text;
  el.style.left = `${Math.min(innerWidth - 90, to ? to.left + to.width / 2 : innerWidth / 2)}px`;
  el.style.top = `${Math.max(110, to ? to.top : 110)}px`;
  document.body.append(el);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, transform: `translate(-50%, ${still ? 0 : -40}px)` }], { duration: 1500, delay: 450, fill: 'backwards' }).onfinish = () => el.remove();
}
