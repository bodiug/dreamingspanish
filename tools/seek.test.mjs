import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const core = readFileSync(new URL('../app/src/main/assets/js/ds-tv-core.js', import.meta.url), 'utf8');
const section = core.slice(core.indexOf("  // YouTube's iframe reports its position"), core.indexOf('  window.__dsTvHideVisiblePlayerControls ='));

function setup({ video = null, controlsShowing = false } = {}) {
  const listeners = [];
  const commands = [];
  const indicator = { style: {}, textContent: '' };
  const controls = { getBoundingClientRect: () => ({ left: 20, top: 16, width: 300, height: 40, right: 320, bottom: 56 }) };
  const context = vm.createContext({
    innerWidth: 1280, innerHeight: 720, Date, Math, Number, String, JSON, isFinite,
    location: { href: 'https://app.dreaming.com/spanish/watch?id=abc' },
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
    setTimeout: () => 1, clearTimeout: () => {},
    window: {
      addEventListener: (type, fn) => listeners.push(fn),
      __dsTvYoutubeCommand: (func, args) => { commands.push([func, ...args]); return true; },
    },
    document: {
      querySelector: (s) => (s.includes('video') ? video : s === '.ds-tv-seek-indicator' ? indicator : null),
      querySelectorAll: (s) => (s.includes('.ds-tv-player-controls.__ds-tv-reveal') && controlsShowing ? [controls] : []),
      createElement: () => indicator,
      body: { appendChild() {} },
    },
  });
  vm.runInContext(section, context);
  const youtube = (info) => listeners.forEach((fn) => fn({ origin: 'https://www.youtube.com', data: JSON.stringify({ event: 'infoDelivery', info }) }));
  return { window: context.window, commands, indicator, youtube };
}

test('skipping moves a video element by ten seconds and stays inside the video', () => {
  const video = { currentTime: 30, duration: 100 };
  const f = setup({ video });
  assert.equal(f.window.__dsTvSeek(10), true);
  assert.equal(video.currentTime, 40);
  assert.match(f.indicator.textContent, /10s.*0:40 \/ 1:40/);
  assert.equal(f.window.__dsTvSeek(-10), true);
  assert.equal(video.currentTime, 30);
  video.currentTime = 5;
  f.window.__dsTvSeek(-10);
  assert.equal(video.currentTime, 0);
  video.currentTime = 95;
  f.window.__dsTvSeek(10);
  assert.equal(video.currentTime, 99.5);
});

test('skipping a YouTube video seeks from its last reported position', () => {
  const f = setup();
  assert.equal(f.window.__dsTvSeek(10), false, 'no position known yet');
  f.youtube({ currentTime: 60, duration: 600, playerState: 2 });
  assert.equal(f.window.__dsTvSeek(10), true);
  assert.deepEqual(f.commands, [['seekTo', 70, true]]);
  assert.equal(f.window.__dsTvSeek(-10), true, 'a second skip builds on the first');
  assert.deepEqual(f.commands[1], ['seekTo', 60, true]);
});

test('left/right in fullscreen skip only while the controls are hidden', () => {
  const video = { currentTime: 30, duration: 100 };
  assert.equal(setup({ video }).window.__dsTvFullscreenSeek(-10), true);
  assert.equal(video.currentTime, 20);
  assert.equal(setup({ video, controlsShowing: true }).window.__dsTvFullscreenSeek(-10), false);
  assert.equal(video.currentTime, 20);
});
