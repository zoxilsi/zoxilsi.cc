import { socials } from './content.js';
import { initVisitorCounter } from './visitor-counter.js';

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

/* ── Icons and sound ───────────────────────────────────────────────────── */

// The icons load after the page so they never hold up the first paint.
// If they fail, every icon keeps its reserved space and the page still works.
import('./icons.js').then(icons => {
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
  initSoundBoard(icons);
  root.dataset.icons = 'ready';
}, () => {
  root.dataset.icons = 'unavailable';
});

/* ── Sound board (homepage) ────────────────────────────────────────────── */

function initSoundBoard({ isSoundOn, soundOf, wiggle }) {
  const board = byId('sound-board');
  if (!board) return;
  const tiles = [...board.querySelectorAll('.tile')];
  const note = byId('board-note');
  const ringing = new WeakMap();
  let touched = false;
  let lastTouchTile = null;

  // One tile in the tab order; arrow keys move between them (toolbar pattern).
  const focusable = tile => {
    for (const other of tiles) other.tabIndex = other === tile ? 0 : -1;
  };
  focusable(tiles[0]);

  function ring(tile) {
    const icon = tile.querySelector('jigg-icon');
    if (!icon) return;
    touched = true;
    icon.play?.();
    if (note) note.textContent = isSoundOn() ? `${tile.getAttribute('aria-label').toLowerCase()} · sounds like ${soundOf(icon.getAttribute('name'))}` : 'sound’s off. switch it on up top';
    tile.classList.add('is-ringing');
    clearTimeout(ringing.get(tile));
    ringing.set(tile, setTimeout(() => tile.classList.remove('is-ringing'), 520));
  }

  const tileAt = (x, y) => document.elementFromPoint(x, y)?.closest?.('.tile');
  let pointerType = '';

  board.addEventListener('pointerover', event => {
    if (event.pointerType !== 'mouse') return;
    const tile = event.target.closest('.tile');
    if (tile && !tile.contains(event.relatedTarget)) ring(tile);
  });
  // Touch: tap a tile, or slide a finger along the row to play each in turn.
  board.addEventListener('pointerdown', event => {
    pointerType = event.pointerType;
    if (event.pointerType === 'mouse') return;
    lastTouchTile = event.target.closest('.tile');
    if (lastTouchTile) ring(lastTouchTile);
  });
  board.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' || !lastTouchTile) return;
    const tile = tileAt(event.clientX, event.clientY);
    if (tile && tile !== lastTouchTile && board.contains(tile)) {
      lastTouchTile = tile;
      ring(tile);
    }
  });
  for (const type of ['pointerup', 'pointercancel']) board.addEventListener(type, () => { lastTouchTile = null; });
  // A mouse click plays it again; Enter and Space arrive as clicks with no pointer.
  board.addEventListener('click', event => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    focusable(tile);
    if (event.detail === 0 || pointerType === 'mouse') ring(tile);
  });
  board.addEventListener('focusin', event => {
    const tile = event.target.closest('.tile');
    if (!tile) return;
    focusable(tile);
    if (tile.matches(':focus-visible')) ring(tile);
  });
  board.addEventListener('keydown', event => {
    const index = tiles.indexOf(event.target);
    if (index < 0) return;
    const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: tiles.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    tiles[(next + tiles.length) % tiles.length].focus();
  });

  // Until someone plays it, a tile now and then wiggles (silently) to show
  // the board is alive. It stops after a few, or as soon as it's played.
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  let visible = false;
  let wiggles = 0;
  let last = -1;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.6 }).observe(board);
  const idle = setInterval(() => {
    if (touched || wiggles >= 8) { clearInterval(idle); return; }
    if (!visible || document.hidden) return;
    let pick;
    do pick = Math.floor(Math.random() * tiles.length); while (pick === last);
    last = pick;
    wiggles += 1;
    wiggle(tiles[pick].querySelector('jigg-icon'));
  }, 2200);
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
