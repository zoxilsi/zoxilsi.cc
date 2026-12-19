// Light and dark theme, switched with a small piece of weather.
//
// Night: a moon drops out of the switch on a thread, and its weight drags a
// sheet of night down over the page. The hem sags under the moon and ripples
// like cloth, and stars wink on just behind it.
// Day: a sun rises from the bottom of the window, pushing the morning up
// ahead of it, and settles back into the switch.
//
// The page itself is never redrawn by script: the browser snapshots the old
// theme, and only the edge between the two themes moves (a clip path on the
// new snapshot). Without view transitions, or with reduced motion, the theme
// changes at once.

const root = document.documentElement;
const KEY = 'zoxilsi:theme';
const PAGE = { light: '#ffffff', dark: '#0e0e11' };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const listeners = new Set();
let running = null;

export const currentTheme = () => (root.dataset.theme === 'dark' ? 'dark' : 'light');

export function onThemeChange(listener) {
  listeners.add(listener);
  listener(currentTheme());
  return () => listeners.delete(listener);
}

// Commits the palette in one paint, without the colour transitions that
// buttons and links carry for hover.
function commit(theme) {
  root.classList.add('theme-instant');
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAGE[theme]);
  getComputedStyle(root).color;
  root.classList.remove('theme-instant');
  for (const listener of listeners) listener(theme);
}

/* ── Motion helpers ────────────────────────────────────────────────────── */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (from, to, t) => from + (to - from) * t;
const easeOut = t => 1 - (1 - t) ** 3;
const easeInOut = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const STEPS = 40;

// The edge between the themes at progress p: a baseline that sweeps the
// window, pulled towards the moon or sun where it hangs, with a ripple
// that dies away as the sheet settles.
function edge({ w, h, x, from, to, pull, night }) {
  const spread = clamp(w * 0.2, 120, 260);
  const wave = clamp(w / 3.2, 140, 380);
  return p => {
    const base = lerp(from, to, easeInOut(p));
    const body = pull(p);
    const ripple = 11 * Math.sin(Math.PI * p);
    const y = px => base + (body - base) * Math.exp(-(((px - x) / spread) ** 2)) + ripple * Math.sin((px / wave) * Math.PI * 2 + p * 7);
    const points = [];
    const columns = 48;
    for (let i = 0; i <= columns; i += 1) {
      const px = -12 + ((w + 24) * i) / columns;
      points.push(`${px.toFixed(1)}px ${y(px).toFixed(1)}px`);
    }
    // Night covers from the top down; day covers from the bottom up.
    const closing = night ? [`${w + 12}px -12px`, '-12px -12px'] : [`${w + 12}px ${h + 12}px`, `-12px ${h + 12}px`];
    return `polygon(${points.join(',')},${closing.join(',')})`;
  };
}

function frames(count, make) {
  return Array.from({ length: count + 1 }, (_, i) => ({ ...make(i / count), offset: i / count }));
}

/* ── The sky layer: moon and thread, or sun, plus stars ────────────────── */

const MOON = '<svg viewBox="0 0 64 64" aria-hidden="true"><mask id="sky-moon-cut"><rect width="64" height="64" fill="#fff" /><circle cx="44" cy="22" r="20" fill="#000" /></mask><g mask="url(#sky-moon-cut)"><circle class="sky-moon" cx="32" cy="32" r="22" /><circle cx="20" cy="36" r="3" /><circle cx="27" cy="48" r="2" /><circle cx="16" cy="26" r="1.5" /></g></svg>';
const SUN = '<svg viewBox="0 0 64 64" aria-hidden="true"><g class="sky-rays">' +
  Array.from({ length: 12 }, (_, i) => `<path d="M32 4v7" transform="rotate(${i * 30} 32 32)" />`).join('') +
  '</g><circle cx="32" cy="32" r="14" /></svg>';
const STAR = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0c.7 5.6 3.8 8.8 10 10-6.2 1.2-9.3 4.4-10 10-.7-5.6-3.8-8.8-10-10 6.2-1.2 9.3-4.4 10-10Z" /></svg>';

function skyLayer(night) {
  const sky = document.createElement('div');
  sky.className = `theme-sky theme-sky-${night ? 'night' : 'day'}`;
  sky.setAttribute('aria-hidden', 'true');
  sky.innerHTML = night ? `<i class="sky-thread"></i><span class="sky-body">${MOON}</span>` : `<span class="sky-body">${SUN}</span>`;
  return sky;
}

/* ── Switching ─────────────────────────────────────────────────────────── */

export function toggleTheme(button) {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(KEY, next); } catch { /* not persisted */ }
  running?.skip();
  for (const layer of document.querySelectorAll('.theme-sky')) layer.remove();

  if (!document.startViewTransition || reducedMotion.matches || document.hidden || !button?.isConnected) {
    commit(next);
    return;
  }

  const night = next === 'dark';
  const w = root.clientWidth;
  const h = innerHeight;
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const top = box.top + box.height / 2;
  const duration = night ? 1250 : 1150;
  const size = clamp(w * 0.11, 52, 76);

  // Night: the moon falls from the switch and leaves through the bottom.
  // Day: the sun rises from below and shrinks into the switch.
  const moonY = p => lerp(top, h + size * 1.6, easeOut(p) * 0.35 + easeInOut(p) * 0.65);
  const sunY = p => lerp(h + size, top, easeOut(p));
  const bodyY = night ? moonY : sunY;
  const shape = night
    ? edge({ w, h, x, from: -40, to: h + 40, pull: p => moonY(p) + size * 0.4, night })
    : edge({ w, h, x, from: h + 40, to: -40, pull: p => sunY(p) - size * 0.85, night });

  const sky = skyLayer(night);
  const transition = document.startViewTransition(() => {
    commit(next);
    document.body.append(sky);
  });

  const state = { skip() { transition.skipTransition(); } };
  running = state;
  const events = new AbortController();
  const stop = () => state.skip();
  for (const type of ['scroll', 'resize', 'pagehide', 'wheel', 'touchmove']) addEventListener(type, stop, { signal: events.signal, passive: true });

  let stars = [];
  transition.ready.then(() => {
    const options = { duration, easing: 'linear', fill: 'both' };
    root.animate(frames(STEPS, p => ({ clipPath: shape(p) })), { ...options, pseudoElement: '::view-transition-new(root)' });

    const body = sky.querySelector('.sky-body');
    body.style.setProperty('--size', `${size}px`);
    body.animate(frames(STEPS, p => {
      const grow = night ? clamp(p / 0.18, 0, 1) : 1 - clamp((p - 0.78) / 0.22, 0, 1);
      const scale = lerp(16 / size, 1, easeOut(grow));
      const sway = night ? Math.sin(p * Math.PI * 3) * 9 * (1 - p) : 0;
      const turn = night ? -18 + sway * 1.6 : p * 140;
      return { transform: `translate(${x - size / 2 + sway}px, ${bodyY(p) - size / 2}px) scale(${scale.toFixed(3)}) rotate(${turn.toFixed(1)}deg)` };
    }), options);

    if (night) {
      sky.querySelector('.sky-thread').animate(frames(STEPS, p => ({
        transform: `translateX(${(x + Math.sin(p * Math.PI * 3) * 9 * (1 - p)).toFixed(1)}px) scaleY(${Math.max(0, moonY(p) - size * 0.42).toFixed(1)})`,
        // The thread fades as the moon nears the bottom, so it never outlives it.
        opacity: 1 - clamp((p - 0.45) / 0.4, 0, 1),
      })), options);
      stars = scatterStars(sky, { w, h, x, duration, shape: p => lerp(-40, h + 40, easeInOut(p)) });
    }
  }, () => {});

  transition.finished.finally(() => {
    events.abort();
    if (running === state) running = null;
    // Stars finish twinkling on the live page, then the layer goes.
    const linger = stars.length && !document.hidden ? 1500 : 0;
    sky.style.viewTransitionName = 'none';
    for (const part of sky.querySelectorAll('.sky-thread, .sky-body')) part.remove();
    setTimeout(() => sky.remove(), linger);
  });
}

// A handful of stars, each lit the moment the night's hem passes it.
function scatterStars(sky, { w, h, x, duration, shape }) {
  const count = Math.round(clamp((w * h) / 52000, 8, 18));
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    const sx = Math.random() * w;
    const sy = 40 + Math.random() * (h * 0.78);
    if (Math.hypot(sx - x, sy) < 90) continue;
    let p = 0;
    while (p < 1 && shape(p) < sy + 20) p += 0.02;
    const star = document.createElement('span');
    star.className = 'sky-star';
    star.innerHTML = STAR;
    const scale = 0.45 + Math.random() * 0.75;
    star.style.transform = `translate(${sx.toFixed(0)}px, ${sy.toFixed(0)}px)`;
    sky.append(star);
    star.firstChild.animate([
      { scale: 0, rotate: '-40deg', opacity: 0 },
      { scale: scale * 1.35, rotate: '0deg', opacity: 1, offset: 0.25 },
      { scale, rotate: '10deg', opacity: 0.85, offset: 0.6 },
      { scale: 0, rotate: '30deg', opacity: 0 },
    ], { duration: 900 + Math.random() * 500, delay: p * duration * 0.92, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' });
    stars.push(star);
  }
  return stars;
}
