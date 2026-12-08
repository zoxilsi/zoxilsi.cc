// Jiggicons (https://jiggicons.com): animated icons with spring motion and
// spatial sound. Only the free icons this site uses are registered, and
// scripts/build.mjs copies exactly these files into dist/vendor/jiggicons/.
// Add an icon by importing it here; scripts/icons.test.mjs checks that every
// <jigg-icon name> and project icon on the site is registered.
import { define, register, registered } from '/vendor/jiggicons/src/element.js';
import { play, playSound, setVolume } from '/vendor/jiggicons/src/index.js';
import balloon from '/vendor/jiggicons/icons/balloon.js';
import bell from '/vendor/jiggicons/icons/bell.js';
import book from '/vendor/jiggicons/icons/book.js';
import briefcase from '/vendor/jiggicons/icons/briefcase.js';
import campfire from '/vendor/jiggicons/icons/campfire.js';
import clock from '/vendor/jiggicons/icons/clock.js';
import drop from '/vendor/jiggicons/icons/drop.js';
import emojiLaugh from '/vendor/jiggicons/icons/emoji-laugh.js';
import folder from '/vendor/jiggicons/icons/folder.js';
import headphones from '/vendor/jiggicons/icons/headphones.js';
import heart from '/vendor/jiggicons/icons/heart.js';
import key from '/vendor/jiggicons/icons/key.js';
import laptop from '/vendor/jiggicons/icons/laptop.js';
import leaf from '/vendor/jiggicons/icons/leaf.js';
import lightbulb from '/vendor/jiggicons/icons/lightbulb.js';
import mail from '/vendor/jiggicons/icons/mail.js';
import message from '/vendor/jiggicons/icons/message.js';
import palette from '/vendor/jiggicons/icons/palette.js';
import pin from '/vendor/jiggicons/icons/pin.js';
import rocket from '/vendor/jiggicons/icons/rocket.js';
import saved from '/vendor/jiggicons/icons/saved.js';
import send from '/vendor/jiggicons/icons/send.js';

register(balloon, bell, book, briefcase, campfire, clock, drop, emojiLaugh, folder, headphones, heart, key, laptop, leaf, lightbulb, mail, message, palette, pin, rocket, saved, send);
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

export function setSound(on) {
  soundOn = Boolean(on);
  try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch { /* not persisted */ }
  apply();
}

// Plays an icon's motion without its sound.
export function wiggle(element) {
  const icon = registered(element?.getAttribute('name'));
  if (icon) play(element, icon);
}

// What an icon sounds like, from its own sound data: "a coin and metal".
const SOUND_WORDS = { heartbeat: 'a heartbeat', bubble: 'a bubble', coin: 'a coin', leaf: 'leaves', tick: 'a tick', blip: 'a blip', spring: 'a spring', shutter: 'a shutter' };
export function soundOf(name) {
  const strikes = registered(name)?.motion?.sound ?? [];
  return [...new Set(strikes.map(strike => SOUND_WORDS[strike.m] ?? strike.m))].join(' and ');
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
