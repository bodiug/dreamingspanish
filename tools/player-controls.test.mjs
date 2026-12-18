import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const core = readFileSync(new URL('../app/src/main/assets/js/ds-tv-core.js', import.meta.url), 'utf8');

function section(start, end) {
  assert(core.includes(start) && core.includes(end));
  return core.slice(core.indexOf(start), core.indexOf(end));
}

function actionFixture(action) {
  const calls = [];
  const target = {
    dataset: { dsTvPlayerAction: action },
    closest: () => null,
    getAttribute: () => '',
    focus() {},
    getBoundingClientRect: () => ({ left: 10, top: 20, width: 40, height: 30 }),
    dispatchEvent: (event) => calls.push(event.type),
  };
  const context = vm.createContext({
    innerWidth: 1280, innerHeight: 720,
    window: {
      innerWidth: 1280, innerHeight: 720,
      __dsTvSelected: target,
      __dsTvPlayerAction: (value) => calls.push(value),
    },
    document: { elementFromPoint: () => target },
    MouseEvent: class { constructor(type) { this.type = type; } },
  });
  vm.runInContext(section('  window.__dsTvPointerAction =', '  window.__dsTvHasOpenPopup ='), context);
  return { window: context.window, calls, target };
}

for (const action of ['play-pause', 'quality', 'set-quality']) {
  test(`mouse and selection activate ${action} exactly once`, () => {
    const f = actionFixture(action);
    f.window.__dsTvPointerAction(50, 50, 1280, 720, 'click');
    assert.deepEqual(f.calls, [action]);
    f.window.__dsTvSelectedElementAction('click');
    assert.deepEqual(f.calls, [action, action]);
  });
}

test('both navigation modes return the native fullscreen marker', () => {
  const f = actionFixture('fullscreen');
  assert.match(f.window.__dsTvPointerAction(50, 50, 1280, 720, 'click'), /^FULLSCREEN\|/);
  assert.match(f.window.__dsTvSelectedElementAction('click'), /^FULLSCREEN\|/);
  assert.deepEqual(f.calls, []);
});

test('video activation includes its destination for scoped automatic fullscreen', () => {
  const f = actionFixture(undefined);
  f.target.matches = () => true;
  f.target.querySelector = () => f.target;
  f.target.closest = (selector) => selector.startsWith('.ds-browse-videos__video') ? f.target : null;
  f.target.href = 'https://app.dreaming.com/spanish/watch?id=next';
  const result = f.window.__dsTvPointerAction(50, 50, 1280, 720, 'click');
  assert.equal(decodeURIComponent(result.split('|')[1]), f.target.href);
  assert.equal(f.calls.filter((value) => value === 'click').length, 1);
});

test('idle timeout hides controls even while a player button remains selected', () => {
  const classes = new Set(['__ds-tv-selection-active']);
  const controls = {
    classList: {
      add: (name) => classes.add(name),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
    },
  };
  const player = { classList: { add() {}, remove() {} }, dispatchEvent() {} };
  const host = { querySelector: (selector) => selector.includes('ds-tv-player-controls') ? controls : player };
  let timeout;
  const context = vm.createContext({
    window: {},
    document: { querySelector: () => host },
    MouseEvent: class {},
    setTimeout: (callback) => { timeout = callback; }, clearTimeout() {},
    setInterval() {}, clearInterval() {},
  });
  vm.runInContext(section('  window.__dsTvRevealPlayerControls =', '  window.__dsTvEnterTvFullscreen ='), context);
  context.window.__dsTvRevealPlayerControls(null);
  assert(classes.has('__ds-tv-reveal'));
  timeout();
  assert.equal(classes.has('__ds-tv-reveal'), false);
  assert.equal(classes.has('__ds-tv-selection-active'), false);
});

test('automatic fullscreen rejects a different video while manual fullscreen still works', () => {
  const classes = new Set();
  const host = { classList: { add() {} } };
  const player = { closest: () => host };
  const context = vm.createContext({
    location: { href: 'https://app.dreaming.com/spanish/watch?id=current' },
    window: { scrollTo() {}, __dsTvRevealPlayerControls() {} },
    document: {
      querySelector: () => player,
      documentElement: { classList: { add: (name) => classes.add(name) } },
    },
  });
  vm.runInContext(section('  window.__dsTvEnterTvFullscreen =', '  window.__dsTvExitTvFullscreen ='), context);
  assert.equal(context.window.__dsTvEnterTvFullscreen('https://app.dreaming.com/spanish/watch?id=previous'), false);
  assert.equal(classes.size, 0);
  assert.equal(context.window.__dsTvEnterTvFullscreen('https://app.dreaming.com/spanish/watch?id=current#player'), true);
  assert(classes.has('__ds-tv-fullscreen'));
  classes.clear();
  assert.equal(context.window.__dsTvEnterTvFullscreen(), true);
  assert(classes.has('__ds-tv-fullscreen'));
});

function qualityFixture() {
  const timers = new Map();
  const location = { href: 'https://app.dreaming.com/spanish/watch?id=first' };
  const items = [];
  const options = {};
  const classes = new Set();
  const settingsClicks = [];
  let menuOpen = false;
  let scans = 0;
  let timerId = 0;
  const settings = { click() { settingsClicks.push(menuOpen); menuOpen = !menuOpen; } };
  const player = {
    querySelector: (selector) => selector === '.shaka-video-settings-button' ? settings : null,
    querySelectorAll(selector) {
      assert(!selector.endsWith(',button'));
      scans++;
      return items;
    },
  };
  const context = vm.createContext({
    window: { __dsTvVisible: () => true }, location,
    getComputedStyle: () => ({ visibility: 'visible' }),
    document: {
      documentElement: { classList: { add: (name) => classes.add(name), remove: (name) => classes.delete(name) } },
      contains: (el) => el === player,
      querySelector(selector) {
        if (selector === '.ds-shaka-player') return player;
        if (selector === '.ds-video-settings-menu') return menuOpen ? {} : null;
        const match = /quality-option-(\w+)/.exec(selector);
        return match && menuOpen ? options[match[1]] ?? null : null;
      },
    },
    setTimeout(callback) { timers.set(++timerId, callback); return timerId; },
    clearTimeout(id) { timers.delete(id); },
  });
  vm.runInContext(section('  window.__dsTvShakaQuality =', '  // Hide qualities the playing source does not offer'), context);
  return {
    location, items, options, classes, settingsClicks, window: context.window,
    get menuOpen() { return menuOpen; },
    get scans() { return scans; },
    flush() {
      let count = 0;
      while (timers.size) {
        assert(++count < 40, 'quality retries must terminate');
        const [id, callback] = timers.entries().next().value;
        timers.delete(id);
        callback();
      }
    },
  };
}

test('Shaka quality uses the website option invisibly and closes the website menu again', () => {
  const f = qualityFixture();
  const picked = [];
  f.options['720'] = { click: () => picked.push('720') };
  f.window.__dsTvShakaQuality('hd720');
  assert(f.classes.has('__ds-tv-hide-site-settings'), 'the website menu is hidden while the app operates it');
  f.flush();
  assert.deepEqual(picked, ['720']);
  assert.equal(f.menuOpen, false);
  assert.deepEqual(f.settingsClicks, [false, true], 'opened once and closed once');
  assert.equal(f.classes.has('__ds-tv-hide-site-settings'), false);
  assert.equal(f.scans, 0);
});

test('missing Shaka quality stops after a bounded number of native-menu attempts', () => {
  const f = qualityFixture();
  let clicks = 0;
  f.items.push({ innerText: 'Quality', getAttribute: () => '', getClientRects: () => [1], click: () => clicks++ });
  f.window.__dsTvShakaQuality('hd1080');
  f.flush();
  assert.equal(f.scans, 12);
  assert.equal(clicks, 1);
});

test('Shaka quality selects an available option and stops', () => {
  const f = qualityFixture();
  let clicks = 0;
  f.items.push({ innerText: '1080p', getAttribute: () => '', getClientRects: () => [1], click: () => clicks++ });
  f.window.__dsTvShakaQuality('hd1080');
  f.flush();
  assert.equal(clicks, 1);
  assert.equal(f.scans, 1);
});

test('Shaka quality abandons a previous page and superseded requests', () => {
  const f = qualityFixture();
  f.window.__dsTvShakaQuality('hd1080');
  f.location.href += '&next=true';
  f.flush();
  assert.equal(f.scans, 0);
  f.window.__dsTvShakaQuality('hd1080');
  f.window.__dsTvShakaQuality('hd720');
  f.flush();
  assert.equal(f.scans, 12);
});

test('Back closes the website settings menu with its own button, not the app quality button', () => {
  const clicks = [];
  const button = (name) => ({
    name, classList: { add() {}, remove() {} },
    click: () => clicks.push(name),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 40, height: 40 }),
  });
  const appQuality = button('app-quality');
  const siteSettings = button('site-settings');
  const player = {
    querySelector: (selector) => selector === '.shaka-video-settings-button' ? siteSettings
      : selector === '[data-ds-tv-player-action="quality"]' ? appQuality : null,
  };
  const menu = {
    classList: { contains: () => false },
    closest: (selector) => selector.includes('.ds-shaka-player') ? player : null,
    getBoundingClientRect: () => ({ left: 100, top: 100, right: 400, bottom: 400, width: 300, height: 300 }),
  };
  const context = vm.createContext({
    innerWidth: 1280, innerHeight: 720,
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
    document: { querySelector: () => null, querySelectorAll: (selector) => selector.includes('.ds-video-settings-menu') ? [menu] : [] },
    window: { __dsTvNextVideoObserver: true },
    KeyboardEvent: class {},
  });
  vm.runInContext(section('  // When a video ends, the website counts down', "  // YouTube's iframe reports its position"), context);
  assert.equal(context.window.__dsTvCloseOpenPopup(), true);
  assert.deepEqual(clicks, ['site-settings']);
  assert.equal(context.window.__dsTvSelected, siteSettings);
});

test('the app quality menu lists only qualities the playing source offers', () => {
  const option = (value) => {
    const style = { display: '', setProperty(name, v) { this[name] = v; }, removeProperty(name) { this[name] = ''; } };
    return { dataset: { dsTvPlayerValue: value }, style };
  };
  const options = ['default', 'hd1080', 'hd720', 'large', 'medium', 'small'].map(option);
  const menu = { querySelectorAll: () => options };
  const shaka = { classList: { contains: (name) => name === 'ds-shaka-player' } };
  const youtube = { classList: { contains: (name) => name === 'ds-youtube-player' } };
  const context = vm.createContext({
    URLSearchParams,
    location: { search: '?id=v1' },
    window: { __dsTvVideoHeights: { v1: [720, 480, 360, 240] } },
  });
  vm.runInContext(section('  window.__dsTvFilterQualityOptions =', '  window.__dsTvPlayerAction ='), context);
  const hidden = () => options.filter((o) => o.style.display === 'none').map((o) => o.dataset.dsTvPlayerValue);
  context.window.__dsTvFilterQualityOptions(menu, shaka);
  assert.deepEqual(hidden(), ['hd1080']);
  context.window.__dsTvVideoHeights.v1 = [1080, 720, 480, 360, 240];
  context.window.__dsTvFilterQualityOptions(menu, shaka);
  assert.deepEqual(hidden(), []);
  context.window.__dsTvVideoHeights.v1 = [720];
  context.window.__dsTvFilterQualityOptions(menu, youtube);
  assert.deepEqual(hidden(), [], 'YouTube keeps every option');
  context.location.search = '?id=unknown';
  context.window.__dsTvFilterQualityOptions(menu, shaka);
  assert.deepEqual(hidden(), [], 'unknown sources keep every option');
});

test('the next-video countdown selects Cancel, and Back cancels it', () => {
  const clicks = [];
  const classes = new Set(['__ds-tv-selected']);
  const cancel = {
    disabled: false,
    classList: { add: (c) => classes.add(c), remove: (c) => classes.delete(c) },
    focus() {},
    click: () => clicks.push('cancel'),
    getBoundingClientRect: () => ({ left: 600, top: 400, width: 120, height: 48 }),
  };
  let countdown = true;
  const context = vm.createContext({
    innerWidth: 1280, innerHeight: 720,
    location: { pathname: '/spanish/watch' },
    requestAnimationFrame: (callback) => callback(),
    setTimeout: (callback) => { context.later = callback; },
    MutationObserver: class { constructor(callback) { context.mutate = callback; } observe() {} },
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
    KeyboardEvent: class {},
    document: {
      body: {},
      querySelector: (selector) => countdown && selector.includes('.ds-video-overlay__playing-next') ? cancel : null,
      querySelectorAll: () => [],
    },
    window: { __dsTvVisible: () => true },
  });
  vm.runInContext(section('  // When a video ends, the website counts down', "  // YouTube's iframe reports its position"), context);
  let visible = false;
  context.window.__dsTvVisible = () => visible;
  context.mutate();
  assert.equal(context.window.__dsTvSelected, undefined, 'a fading-in Cancel is not selected yet');
  visible = true;
  context.later();
  assert.equal(context.window.__dsTvSelected, cancel, 'Cancel is selected once it is visible');
  assert.deepEqual([context.window.__dsTvPointerX, context.window.__dsTvPointerY], [660, 424]);
  assert.equal(context.window.__dsTvCloseOpenPopup(), true, 'Back is handled by cancelling');
  assert.deepEqual(clicks, ['cancel']);
  countdown = false;
  assert.equal(context.window.__dsTvSelectNextVideoCancel(), false, 'nothing to select without a countdown');
  context.location.pathname = '/spanish/browse';
  countdown = true;
  context.window.__dsTvSelected = null;
  context.mutate();
  assert.equal(context.window.__dsTvSelected, null, 'only watch pages are observed');
});

test('Back closes a popover without a toggle by sending Escape to the popover itself', () => {
  const events = [];
  const popover = {
    classList: { contains: () => false },
    closest: () => null,
    contains: () => false,
    dispatchEvent: (event) => events.push(['popover', event.type, event.key]),
    getBoundingClientRect: () => ({ left: 700, top: 200, right: 1200, bottom: 400, width: 500, height: 200 }),
  };
  const context = vm.createContext({
    innerWidth: 1280, innerHeight: 720,
    window: { __dsTvNextVideoObserver: true },
    getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
    KeyboardEvent: class { constructor(type, init) { this.type = type; this.key = init.key; } },
    document: {
      activeElement: null,
      querySelector: () => null,
      querySelectorAll: (selector) => selector.includes('[role="dialog"]') ? [popover] : [],
      dispatchEvent: (event) => events.push(['document', event.type, event.key]),
    },
  });
  vm.runInContext(section('  // When a video ends, the website counts down', "  // YouTube's iframe reports its position"), context);
  assert.equal(context.window.__dsTvCloseOpenPopup(), true);
  assert.deepEqual(events, [['popover', 'keydown', 'Escape']]);
});
