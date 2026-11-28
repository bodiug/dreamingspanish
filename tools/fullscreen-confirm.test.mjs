import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const core = readFileSync(new URL('../app/src/main/assets/js/ds-tv-core.js', import.meta.url), 'utf8');
const section = core.slice(core.indexOf('  const playerControlsVisible ='), core.indexOf('  window.__dsTvSpatialNavigate ='));

function classes() {
  const set = new Set();
  return { add: (...v) => v.forEach((c) => set.add(c)), remove: (...v) => v.forEach((c) => set.delete(c)), contains: (v) => set.has(v) };
}

function setup({ controlsShowing }) {
  const controls = { classList: classes(), getBoundingClientRect: () => ({ left: 20, top: 600, width: 300, height: 40, right: 320, bottom: 640 }) };
  if (controlsShowing) controls.classList.add('__ds-tv-reveal');
  const playPause = { classList: classes(), focused: 0, focus() { this.focused++; }, closest: (s) => (s === '.ds-tv-player-controls' ? controls : null) };
  const calls = [];
  const context = vm.createContext({
    innerWidth: 1280, innerHeight: 720,
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
    window: {
      __dsTvSetPlayback: (action) => { calls.push(action); return true; },
      __dsTvRevealPlayerControls: () => { calls.push('reveal'); controls.classList.add('__ds-tv-reveal'); },
    },
    document: {
      querySelector: (s) => (s.includes('play-pause') ? playPause : null),
      querySelectorAll: (s) => (s.includes('.ds-tv-player-controls.__ds-tv-reveal') ? (controls.classList.contains('__ds-tv-reveal') ? [controls] : []) : []),
    },
  });
  vm.runInContext(section, context);
  return { window: context.window, calls, playPause };
}

test('OK with the controls hidden toggles playback and selects Play/Pause', () => {
  const f = setup({ controlsShowing: false });
  assert.equal(f.window.__dsTvFullscreenConfirm(), true);
  assert.deepEqual(f.calls, ['toggle', 'reveal']);
  assert.equal(f.window.__dsTvSelected, f.playPause);
  assert.ok(f.playPause.classList.contains('__ds-tv-selected'));
  // Controls are now showing, so a second OK activates the selected control instead.
  assert.equal(f.window.__dsTvFullscreenConfirm(), false);
  assert.deepEqual(f.calls, ['toggle', 'reveal']);
});

test('OK with the controls showing leaves it to the selected control', () => {
  const f = setup({ controlsShowing: true });
  assert.equal(f.window.__dsTvFullscreenConfirm(), false);
  assert.deepEqual(f.calls, []);
});
