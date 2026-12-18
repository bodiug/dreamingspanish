import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

test('grid navigation measures each element once per key and refreshes between keys', () => {
  const core = readFileSync(new URL('../app/src/main/assets/js/ds-tv-core.js', import.meta.url), 'utf8');
  let shift = 0;
  const elements = Array.from({ length: 8 }, (_, index) => {
    const classes = new Set();
    return {
      reads: 0, styles: 0,
      getBoundingClientRect() {
        this.reads++;
        const left = 250 + (index % 4) * 240 + shift;
        const top = 200 + Math.floor(index / 4) * 250;
        return { left, top, width: 200, height: 200, right: left + 200, bottom: top + 200 };
      },
      matches: () => true, closest: () => null, contains: () => false,
      querySelector: () => ({ href: 'https://app.dreaming.com/spanish/watch?id=' + index }),
      classList: { add: (value) => classes.add(value), remove: (value) => classes.delete(value) },
      focus() {},
    };
  });
  const context = vm.createContext({
    window: {}, innerWidth: 1600, innerHeight: 900,
    getComputedStyle: (el) => { el.styles++; return { visibility: 'visible', display: 'block', opacity: '1' }; },
    document: {
      getElementById: () => ({}), querySelector: () => null,
      body: { querySelectorAll: () => [] }, activeElement: null,
      querySelectorAll: (selector) => selector.includes('[data-testid="watch-video-card"]') ? elements : [],
      contains: (el) => elements.includes(el), elementFromPoint: () => null,
    },
  });
  vm.runInContext(core.slice(core.indexOf('  window.__dsTvBrowseCards ='), core.indexOf('  window.__dsTvElementAction =')), context);
  vm.runInContext(core.slice(core.indexOf('  window.__dsTvSpatialNavigate ='), core.lastIndexOf('\n})();')), context);
  for (const [direction, index] of [['first', 0], ['right', 1], ['down', 5], ['up', 1]]) {
    for (const el of elements) { el.reads = 0; el.styles = 0; }
    context.window.__dsTvSpatialNavigate(direction);
    assert.equal(context.window.__dsTvSelected, elements[index]);
    for (const el of elements) {
      assert.equal(el.reads, 1);
      assert.equal(el.styles, 1);
    }
  }
  const before = context.window.__dsTvPointerX;
  shift = 15;
  context.window.__dsTvSpatialNavigate('nearest');
  assert.equal(context.window.__dsTvPointerX, before + 15);
});

test('pages without video cards navigate their controls and the sidebar', () => {
  const core = readFileSync(new URL('../app/src/main/assets/js/ds-tv-core.js', import.meta.url), 'utf8');
  const element = (name, left, top, width = 120, height = 40, extra = {}) => {
    const classes = new Set();
    return {
      name, left, top,
      getBoundingClientRect: () => ({ left, top, width, height, right: left + width, bottom: top + height }),
      matches: () => true, closest: () => null, contains: () => false, querySelector: () => null,
      getAttribute: (key) => extra[key] ?? null,
      classList: { add: (value) => classes.add(value), remove: (value) => classes.delete(value) },
      focus() {}, scrollIntoView() {},
    };
  };
  const watch = element('Watch', 0, 140, 200, 50);
  const series = element('Series', 0, 200, 200, 50, { 'aria-current': 'page' });
  const previous = element('Previous series', 300, 300);
  const next = element('Next series', 1100, 300);
  const play = element('Play', 320, 480);
  const options = element('Video options', 1150, 540, 52, 20);
  const card = element('Card', 900, 560, 220, 36);
  const page = [previous, next, play, options, card];
  const main = { querySelectorAll: () => page };
  const nav = { querySelectorAll: () => [watch, series] };
  const context = vm.createContext({
    window: {}, innerWidth: 1280, innerHeight: 720,
    getComputedStyle: () => ({ visibility: 'visible', display: 'block', opacity: '1' }),
    document: {
      getElementById: () => ({}), activeElement: null, elementFromPoint: () => null,
      querySelector: (selector) => selector === 'main,[role="main"]' ? main : selector === 'nav,aside,[role="navigation"]' ? nav : null,
      querySelectorAll: () => [], body: { querySelectorAll: () => [] },
      contains: (el) => page.includes(el) || el === watch || el === series,
    },
  });
  vm.runInContext(core.slice(core.indexOf('  window.__dsTvBrowseCards ='), core.indexOf('  window.__dsTvElementAction =')), context);
  vm.runInContext(core.slice(core.indexOf('  window.__dsTvSpatialNavigate ='), core.lastIndexOf('\n})();')), context);
  const go = (direction) => { context.window.__dsTvSpatialNavigate(direction); return context.window.__dsTvSelected?.name; };
  assert.equal(go('right'), 'Previous series', 'the first key enters the page');
  assert.equal(go('right'), 'Next series', 'right stays on the row');
  assert.equal(go('down'), 'Video options', 'down takes the nearest lower row');
  assert.equal(go('down'), 'Card', 'small controls keep their place in the order');
  assert.equal(go('up'), 'Video options');
  assert.equal(go('up'), 'Next series');
  assert.equal(go('left'), 'Previous series');
  assert.equal(go('left'), 'Series', 'left from the page edge selects the current page in the sidebar');
  assert.equal(go('up'), 'Watch', 'the sidebar keeps its own up and down');
  assert.equal(go('right'), 'Previous series', 'right from the sidebar enters the page');
});

test('Left and Right adjust a selected range slider instead of moving the selection', () => {
  const core = readFileSync(new URL('../app/src/main/assets/js/ds-tv-core.js', import.meta.url), 'utf8');
  const keys = [];
  const slider = {
    getAttribute: (name) => name === 'role' ? 'slider' : null,
    focus() {},
    dispatchEvent: (event) => keys.push(event.type + ':' + event.key),
    getBoundingClientRect: () => ({ left: 1110, top: 300, width: 32, height: 32 }),
  };
  const context = vm.createContext({
    window: { __dsTvSelected: slider }, innerWidth: 1280, innerHeight: 720,
    KeyboardEvent: class { constructor(type, init) { this.type = type; this.key = init.key; } },
    document: { contains: (el) => el === slider },
  });
  vm.runInContext(core.slice(core.indexOf('  window.__dsTvSpatialNavigate ='), core.indexOf("    const selStyleId = 'ds-tv-selection-style';")) + '}', context);
  assert.equal(context.window.__dsTvSpatialNavigate('left'), '1126,316,1280,720');
  context.window.__dsTvSpatialNavigate('right');
  assert.deepEqual(keys, ['keydown:ArrowLeft', 'keyup:ArrowLeft', 'keydown:ArrowRight', 'keyup:ArrowRight']);
  assert.equal(context.window.__dsTvSelected, slider, 'the slider stays selected');
});
