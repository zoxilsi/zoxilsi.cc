import { education, experience, person, projects, socials } from './content.js';

const glyphs = {
  x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.064 2.064 0 1 1 0-4.128 2.064 2.064 0 0 1 0 4.128zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
  reply: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 11.5a7.5 7.5 0 0 1 7.5-7.5h1a7.5 7.5 0 0 1 0 15H8l-4 3v-10.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  repost: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4 4 7l3 3M4 7h11a4 4 0 0 1 4 4v1M17 20l3-3-3-3M20 17H9a4 4 0 0 1-4-4v-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.4-9.2-9.3C1.7 8 3.6 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.9 1.4-1.8 2.9-2.9 4.9-2.9 3.5 0 5.4 3.5 4.3 6.7-1.7 4.9-9.2 9.3-9.2 9.3Z" stroke-width="1.8" stroke-linejoin="round"/></svg>',
};

const stylesheet = typeof LINK_PREVIEW_CSS === 'string' ? LINK_PREVIEW_CSS : '/link-preview.css';

const escape = value => String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const host = url => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const now = experience[0];
const degree = education[0];
const repos = projects.filter(project => project.url.startsWith(socials.github)).slice(0, 2);
const avatar = size => `<img src="/assets/avatar.webp" alt="" width="${size}" height="${size}" decoding="async" />`;
const short = text => text.replace(/\.$/, '').split(/[.,]/)[0];

const cards = {
  x: {
    tilt: -2,
    html: () => `
      <div class="lp-post">
        <div class="lp-post-head">
          <span class="lp-post-avatar">${avatar(36)}</span>
          <span class="lp-post-id"><b>${escape(person.name)}</b><span>${escape(person.handle)}</span></span>
          <span class="lp-post-mark">${glyphs.x}</span>
        </div>
        <p class="lp-post-text">Can I code happiness?</p>
        <p class="lp-post-sub">Still trying to answer that, one small idea at a time.</p>
        <div class="lp-post-actions">
          <span>${glyphs.reply}</span><span>${glyphs.repost}</span>
          <span class="lp-heart">${glyphs.heart}<i></i><i></i><i></i><i></i><i></i><i></i></span>
          <span class="lp-post-host"><jigg-icon name="message" sound size="13"></jigg-icon>${escape(host(socials.twitter))}</span>
        </div>
        <span class="lp-note"><svg viewBox="0 0 46 30" fill="none" aria-hidden="true"><path d="M44 4C32 2 14 6 6 24m0 0 1-9m-1 9 8-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>say hi!</span>
      </div>`,
  },
  instagram: {
    tilt: 0,
    html: () => `
      <div class="lp-story">
        <span class="lp-ring"><span class="lp-ring-photo"><img src="/assets/portrait-480.webp" alt="" width="480" height="593" decoding="async" /></span></span>
        <span class="lp-story-emoji"><jigg-icon name="emoji-laugh" sound size="22"></jigg-icon></span>
        <span class="lp-story-name">${escape(person.handle)}</span>
        <span class="lp-story-host">life, off the screen</span>
      </div>`,
  },
  github: {
    tilt: 1,
    html: () => {
      const command = `open ${host(socials.github)}`;
      return `
      <div class="lp-term">
        <div class="lp-term-bar"><i></i><i></i><i></i><span><jigg-icon name="laptop" sound size="12"></jigg-icon>${escape(person.name)}</span></div>
        <div class="lp-term-body">
          <p class="lp-line"><span class="lp-prompt">~</span><span class="lp-type" style="--n:${command.length}">${escape(command)}</span></p>
          ${repos.map((repo, i) => `<p class="lp-out" style="--d:${i}"><b>${escape(repo.url.split('/').pop())}</b><span>${escape(short(repo.description))}</span></p>`).join('')}
          <p class="lp-line lp-last"><span class="lp-prompt">~</span><span class="lp-cursor"></span></p>
        </div>
      </div>`;
    },
  },
  linkedin: {
    tilt: 2.5,
    html: () => `
      <div class="lp-badge-wrap">
        <span class="lp-lanyard" aria-hidden="true"></span>
        <div class="lp-badge">
          <span class="lp-badge-clip"></span>
          <div class="lp-badge-top"><span class="lp-badge-in">${glyphs.linkedin}</span><span>${escape(host(socials.linkedin))}</span></div>
          <div class="lp-badge-main">
            <span class="lp-badge-photo">${avatar(64)}</span>
            <span class="lp-badge-id">
              <b>${escape(person.name)}</b>
              <span>${escape(now.role)}</span>
              <span class="lp-badge-org"><jigg-icon name="briefcase" sound size="12"></jigg-icon>${escape(now.place)}</span>
            </span>
          </div>
          <div class="lp-badge-foot"><span>${escape(degree.degree.replace('Master of Computer Applications', 'MCA'))}</span><span class="lp-barcode" aria-hidden="true"></span></div>
        </div>
      </div>`,
  },
  eduport: {
    tilt: -3,
    html: () => `
      <div class="lp-memo">
        <span class="lp-pin" aria-hidden="true"></span>
        <span class="lp-memo-kicker"><jigg-icon name="lightbulb" sound size="14"></jigg-icon>currently building at</span>
        <span class="lp-memo-name">${escape(person.worksFor.name)}<span class="lp-live" aria-hidden="true"></span></span>
        <span class="lp-memo-role">${escape(now.role)} · since ${escape(now.dates.split('–')[0].trim())}</span>
        <span class="lp-memo-host">${escape(host(person.worksFor.url))}</span>
        <span class="lp-stamp" aria-hidden="true">now</span>
      </div>`,
  },
};

export function initLinkPreviews() {
  const triggers = document.querySelectorAll('[data-preview]');
  if (!triggers.length) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = stylesheet;
  link.addEventListener('load', () => setup(triggers), { once: true });
  document.head.append(link);
}

function setup(triggers) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const card = document.createElement('div');
  card.className = 'link-preview';
  card.setAttribute('aria-hidden', 'true');
  card.dataset.state = 'closed';
  document.body.append(card);

  let active = null;
  let openTimer;
  let closeTimer;
  let warmUntil = 0;
  let pointerX = null;
  let frame = null;
  let size = { width: 240, height: 200 };
  let ceiling = 0;
  const built = new Map();
  const at = { x: 0, y: 0 };
  const to = { x: 0, y: 0 };
  let lean = 0;

  const draw = () => {
    frame = null;
    const dx = to.x - at.x;
    const dy = to.y - at.y;
    if (still.matches) {
      at.x = to.x;
      at.y = to.y;
      lean = 0;
    } else {
      at.x += dx * .2;
      at.y += dy * .2;
      lean += (Math.max(-9, Math.min(9, -dx * .22)) - lean) * .2;
    }
    card.style.translate = `${at.x.toFixed(2)}px ${at.y.toFixed(2)}px`;
    card.style.setProperty('--lp-lean', `${lean.toFixed(2)}deg`);
    if (Math.abs(dx) > .3 || Math.abs(dy) > .3 || Math.abs(lean) > .05) frame = requestAnimationFrame(draw);
  };
  const move = () => { frame ??= requestAnimationFrame(draw); };

  const target = jump => {
    if (!active) return;
    const rects = [...active.getClientRects()];
    const rect = (pointerX === null ? rects[0] : rects.find(r => pointerX >= r.left - 2 && pointerX <= r.right + 2)) ?? rects[0];
    if (!rect) return;
    const { width, height } = size;
    const gap = 18;
    const margin = 14;
    const above = rect.top - height - gap >= ceiling + margin || rect.bottom + gap + height > innerHeight - margin;
    const anchor = pointerX ?? rect.left + rect.width / 2;
    to.x = Math.min(Math.max(anchor - width / 2, margin), innerWidth - width - margin);
    to.y = above ? rect.top - height - gap : rect.bottom + gap;
    card.dataset.side = above ? 'top' : 'bottom';
    if (jump) {
      at.x = to.x;
      at.y = to.y;
      lean = 0;
    }
    move();
  };

  const show = trigger => {
    const kind = trigger.dataset.preview;
    if (!cards[kind]) return;
    const wasOpen = card.dataset.state === 'open';
    if (active !== trigger) {
      active?.removeAttribute('data-preview-open');
      active = trigger;
      if (!built.has(kind)) {
        const node = document.createElement('div');
        node.className = 'lp-body';
        node.innerHTML = cards[kind].html();
        built.set(kind, node);
      }
      card.dataset.kind = kind;
      card.style.setProperty('--lp-tilt', `${cards[kind].tilt}deg`);
      card.replaceChildren(built.get(kind));
      size = { width: card.offsetWidth, height: card.offsetHeight };
    }
    if (!wasOpen) ceiling = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
    trigger.setAttribute('data-preview-open', '');
    target(!wasOpen);
    card.dataset.state = 'open';
    const icon = card.querySelector('jigg-icon');
    setTimeout(() => icon?.play?.(), 140);
  };

  const hide = () => {
    clearTimeout(openTimer);
    if (card.dataset.state === 'open') warmUntil = performance.now() + 420;
    card.dataset.state = 'closed';
    active?.removeAttribute('data-preview-open');
    active = null;
  };

  const schedule = trigger => {
    clearTimeout(closeTimer);
    clearTimeout(openTimer);
    const delay = card.dataset.state === 'open' || performance.now() < warmUntil ? 0 : 140;
    openTimer = setTimeout(() => show(trigger), delay);
  };

  const release = () => {
    clearTimeout(openTimer);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(hide, 90);
  };

  for (const trigger of triggers) {
    trigger.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      schedule(trigger);
    });
    trigger.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      if (active === trigger && card.dataset.state === 'open') target(false);
    });
    trigger.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') release();
    });
    trigger.addEventListener('focus', () => {
      if (!trigger.matches(':focus-visible')) return;
      pointerX = null;
      schedule(trigger);
    });
    trigger.addEventListener('blur', release);
    trigger.addEventListener('click', hide);
  }

  addEventListener('keydown', event => { if (event.key === 'Escape') hide(); });
  addEventListener('scroll', hide, { passive: true });
  addEventListener('resize', hide, { passive: true });
  addEventListener('pagehide', hide);

  for (const src of ['/assets/avatar.webp', '/assets/portrait-480.webp']) {
    const image = new Image();
    image.decoding = 'async';
    image.src = src;
  }
}
