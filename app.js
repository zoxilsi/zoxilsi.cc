import { socials } from './content.js';
import { initVisitorCounter } from './visitor-counter.js';
import { onThemeChange, toggleTheme } from './theme.js';

initVisitorCounter();

const root = document.documentElement;
const byId = id => document.getElementById(id);
const status = byId('status-message');
const announce = message => { if (status) status.textContent = message; };
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const isPlainClick = event => !event.defaultPrevented && event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;

/* ── Sound toggle ──────────────────────────────────────────────────────── */

// The inline script in each page already set data-sound before first paint;
// mirror it on the buttons now, before the icons finish loading.
const soundButtons = document.querySelectorAll('[data-sound-toggle]');
for (const button of soundButtons) button.setAttribute('aria-pressed', String(root.dataset.sound !== 'off'));

/* ── Theme ─────────────────────────────────────────────────────────────── */

// The inline script in each page already set data-theme before first paint.
let iconsModule = null;
const themeButtons = document.querySelectorAll('[data-theme-toggle]');
onThemeChange(theme => {
  for (const button of themeButtons) button.setAttribute('aria-pressed', String(theme === 'dark'));
});
for (const button of themeButtons) {
  button.addEventListener('click', () => {
    toggleTheme(button);
    const theme = root.dataset.theme;
    iconsModule?.playThemeSound(theme);
    announce(theme === 'dark' ? 'Dark theme.' : 'Light theme.');
  });
}

/* ── Icons and sound ───────────────────────────────────────────────────── */

// The icons load after the page so they never hold up the first paint.
// If they fail, every icon keeps its reserved space and the page still works.
import('./icons.js').then(icons => {
  iconsModule = icons;
  icons.onSoundChange(on => {
    for (const button of soundButtons) button.setAttribute('aria-pressed', String(on));
  });
  for (const button of soundButtons) {
    button.addEventListener('click', () => {
      const on = !icons.isSoundOn();
      icons.setSound(on);
      if (on) button.querySelector('jigg-icon')?.play?.();
      announce(on ? 'Sound on.' : 'Sound off.');
    });
  }
  root.dataset.icons = 'ready';
}, () => {
  root.dataset.icons = 'unavailable';
});

/* ── Link previews ─────────────────────────────────────────────────────── */

if (matchMedia('(hover: hover) and (pointer: fine)').matches && document.querySelector('[data-preview]')) {
  const loadPreviews = () => import('./link-preview.js').then(module => module.initLinkPreviews(), () => {});
  if ('requestIdleCallback' in window) requestIdleCallback(loadPreviews, { timeout: 1500 });
  else setTimeout(loadPreviews, 300);
}

/* ── Reveal on scroll ──────────────────────────────────────────────────── */

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  for (const node of document.querySelectorAll('[data-reveal]')) observer.observe(node);
  root.classList.add('reveal-ready');
}

/* ── Header ────────────────────────────────────────────────────────────── */

const header = document.querySelector('.site-header');
let scrollFrame = null;
const updateHeader = () => {
  scrollFrame = null;
  header?.classList.toggle('is-scrolled', scrollY > 6);
};
addEventListener('scroll', () => {
  if (scrollFrame === null) scrollFrame = requestAnimationFrame(updateHeader);
}, { passive: true });
updateHeader();

document.querySelector('.skip-link')?.addEventListener('click', event => {
  if (!isPlainClick(event)) return;
  event.preventDefault();
  const main = byId('main');
  main?.focus({ preventScroll: true });
  main?.scrollIntoView({ behavior: 'instant', block: 'start' });
});

/* ── Copy email ────────────────────────────────────────────────────────── */

const copyEmail = byId('copy-email');
let copyReset;
copyEmail?.addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(socials.email);
    copyEmail.dataset.state = 'copied';
    copyEmail.querySelector('jigg-icon[name="saved"]')?.play?.();
    announce('Email address copied to clipboard.');
    clearTimeout(copyReset);
    copyReset = setTimeout(() => { delete copyEmail.dataset.state; }, 2200);
  } catch {
    announce(`Email: ${socials.email}`);
    location.href = `mailto:${socials.email}`;
  }
});

/* ── Local time ────────────────────────────────────────────────────────── */

const localTime = byId('local-time');
if (localTime) {
  const formatter = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => {
    const now = new Date();
    localTime.textContent = formatter.format(now);
    localTime.dateTime = now.toISOString();
  };
  tick();
  setInterval(tick, 1000);
}

addEventListener('pagehide', () => {
  clearTimeout(copyReset);
  if (copyEmail) delete copyEmail.dataset.state;
});
