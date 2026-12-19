// Jiggicons (https://jiggicons.com): animated icons with spring motion and
// spatial sound. Only the free icons this site uses are registered, and
// scripts/build.mjs copies exactly these files into dist/vendor/jiggicons/.
// Add an icon by importing it here; scripts/icons.test.mjs checks that every
// <jigg-icon name> and project icon on the site is registered.
import { define, register } from '/vendor/jiggicons/src/element.js';
import { playSound, setVolume } from '/vendor/jiggicons/src/index.js';
import book from '/vendor/jiggicons/icons/book.js';
import briefcase from '/vendor/jiggicons/icons/briefcase.js';
import campfire from '/vendor/jiggicons/icons/campfire.js';
import clock from '/vendor/jiggicons/icons/clock.js';
import emojiLaugh from '/vendor/jiggicons/icons/emoji-laugh.js';
import folder from '/vendor/jiggicons/icons/folder.js';
import headphones from '/vendor/jiggicons/icons/headphones.js';
import key from '/vendor/jiggicons/icons/key.js';
import laptop from '/vendor/jiggicons/icons/laptop.js';
import lightbulb from '/vendor/jiggicons/icons/lightbulb.js';
import mail from '/vendor/jiggicons/icons/mail.js';
import message from '/vendor/jiggicons/icons/message.js';
import palette from '/vendor/jiggicons/icons/palette.js';
import pin from '/vendor/jiggicons/icons/pin.js';
import rocket from '/vendor/jiggicons/icons/rocket.js';
import saved from '/vendor/jiggicons/icons/saved.js';
import send from '/vendor/jiggicons/icons/send.js';
import weatherMoon from '/vendor/jiggicons/icons/weather-moon.js';

register(book, briefcase, campfire, clock, emojiLaugh, folder, headphones, key, laptop, lightbulb, mail, message, palette, pin, rocket, saved, send);
define();

// Sound is on by default, as on jiggicons.com. Browsers still allow audio
// only after a click or key press, so hovering is silent until the visitor's
// first one. Turning it off is remembered across pages and visits.
const SOUND_KEY = 'zoxilsi:sound';
const VOLUME = 0.55;

let soundOn = true;
try {
  soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
} catch { /* storage blocked: keep the default */ }

const listeners = new Set();

function apply() {
  setVolume(soundOn ? VOLUME : 0);
  document.documentElement.dataset.sound = soundOn ? 'on' : 'off';
  for (const listener of listeners) listener(soundOn);
}

export const isSoundOn = () => soundOn;

export function onSoundChange(listener) {
  listeners.add(listener);
  listener(soundOn);
  return () => listeners.delete(listener);
}

// The theme switch has no icon element of its own to play: night chimes
// like the moon, and morning clicks on like a lightbulb.
export function playThemeSound(theme) {
  playSound(theme === 'dark' ? weatherMoon : lightbulb, { volume: 0.8 });
}

export function setSound(on) {
  soundOn = Boolean(on);
  try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch { /* not persisted */ }
  apply();
}

apply();

// Each new page needs its own click or key press before the browser lets it
// play audio. When sound is on, use the visitor's first one to wake the audio
// engine with an inaudible cue, so hover sounds work from then on.
function unlock() {
  if (!soundOn) return;
  playSound(send, { volume: 0.0001, overlap: true });
  for (const type of ['pointerup', 'keydown']) document.removeEventListener(type, unlock, true);
}
for (const type of ['pointerup', 'keydown']) document.addEventListener(type, unlock, true);
