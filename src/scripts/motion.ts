// 全站共用：進場動畫、數字滾動、閱讀進度條、目前章節、動畫開關。

const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const paused = () => reduce || root.classList.contains('still');

/** data-comma 的數字加上千分位 */
const fmt = (el: Element, n: number) => ((el as HTMLElement).dataset.comma !== undefined ? n.toLocaleString('en-US') : String(n));

/** 把數字從 from 滾到 to */
export function countTo(el: Element, from: number, to: number, ms = 1200) {
  if (paused() || from === to) { el.textContent = fmt(el, to); return; }
  const t0 = performance.now();
  const step = (t: number) => {
    const k = Math.min(1, (t - t0) / ms);
    const e = 1 - (1 - k) ** 3;
    el.textContent = fmt(el, Math.round(from + (to - from) * e));
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// 進場動畫
const revealer = new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting) continue;
    const el = en.target as HTMLElement;
    el.classList.remove('pre');
    revealer.unobserve(el);
    el.querySelectorAll<HTMLElement>('[data-count]').forEach((n) => {
      const to = Number(n.dataset.count);
      countTo(n, to > 100 ? to - 40 : 0, to, 1400);
    });
  }
}, { rootMargin: '0px 0px -8% 0px' });

// 圖框捲進畫面：線稿換成照片
const duos = new IntersectionObserver((entries) => {
  for (const en of entries) if (en.isIntersecting) { en.target.classList.add('in'); duos.unobserve(en.target); }
}, { rootMargin: '0px 0px -25% 0px' });
document.querySelectorAll('.duo').forEach((el) => duos.observe(el));

if (!reduce) {
  const vh = innerHeight;
  document.querySelectorAll<HTMLElement>('.rv').forEach((el) => {
    if (el.getBoundingClientRect().top > vh) el.classList.add('pre');
    revealer.observe(el);
  });
}

// 進度條與目前章節
const bar = document.getElementById('progress');
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-nav] a[href^="#"]')];
const targets = links.map((a) => document.querySelector(a.getAttribute('href')!));
let ticking = false;
addEventListener('scroll', () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    ticking = false;
    const max = root.scrollHeight - root.clientHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? root.scrollTop / max : 0})`;
    let cur = -1;
    targets.forEach((s, i) => { if (s && s.getBoundingClientRect().top < 140) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
    dispatchEvent(new CustomEvent('tick'));
  });
}, { passive: true });

// 動畫開關
const toggle = document.getElementById('motion-toggle');
if (toggle) {
  let still = false;
  try { still = localStorage.getItem('still') === '1'; } catch { /* 無痕或被擋 */ }
  const apply = () => {
    root.classList.toggle('still', still);
    toggle.setAttribute('aria-pressed', String(!still));
  };
  apply();
  toggle.addEventListener('click', () => {
    still = !still;
    try { localStorage.setItem('still', still ? '1' : '0'); } catch { /* 略過 */ }
    apply();
  });
}
