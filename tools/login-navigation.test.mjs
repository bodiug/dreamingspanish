import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const core = readFileSync(new URL('../app/src/main/assets/js/ds-tv-core.js', import.meta.url), 'utf8');

// Minimal DOM: each element has a fixed rect, a tag, a set of "roots" it lives under, and an
// optional input type. Selectors are matched loosely by the parts the navigation code uses.
function makeElement(name, { tag = 'BUTTON', left, top, width = 80, height = 32, roots = [], type } = {}) {
  const classes = new Set();
  const el = {
    name, tagName: tag, type, roots, focused: 0, dataset: {},
    getBoundingClientRect: () => ({ left, top, width, height, right: left + width, bottom: top + height }),
    matches(selector) {
      if (selector.includes('[data-testid="watch-video-card"]')) return roots.includes('card');
      const parts = selector.split(',');
      return parts.some((part) => {
        const p = part.trim();
        if (p.startsWith('input')) return tag === 'INPUT' && type !== 'hidden' && !(p.includes(':not([type="' + type + '"])'));
        if (p === 'textarea') return tag === 'TEXTAREA';
        if (p === 'button') return tag === 'BUTTON';
        if (p === 'label') return tag === 'LABEL';
        if (p === 'a[href]') return tag === 'A';
        return false;
      });
    },
    closest(selector) {
      if (selector.includes('.ds-sidebar-area')) return roots.includes('sidebar') ? {} : null;
      if (selector.includes('[data-testid="watch-video-card"]')) return roots.includes('card') ? el : null;
      return null;
    },
    contains: (other) => other === el,
    querySelector: (selector) => (roots.includes('card') && selector.includes('a[') ? el : null),
    querySelectorAll: () => [],
    classList: { add: (v) => classes.add(v), remove: (v) => classes.delete(v), contains: (v) => classes.has(v) },
    focus() { el.focused++; context.document.activeElement = el; },
    href: roots.includes('card') ? 'https://app.dreaming.com/spanish/watch?id=' + name : undefined,
  };
  return el;
}

let context;
function setup({ cards = [], toolbar = [], topbar = [], dialog = null } = {}) {
  const all = [...cards, ...toolbar, ...topbar, ...(dialog ? dialog.items : [])];
  const root = (items) => ({ querySelectorAll: (selector) => items.filter((el) => el.matches(selector)), getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 1000, right: 1000, bottom: 1000 }), classList: { contains: () => false }, closest: () => null });
  const dialogRoot = dialog ? { ...root(dialog.items), getBoundingClientRect: () => ({ left: 300, top: 150, width: 420, height: 400, right: 720, bottom: 550 }) } : null;
  context = vm.createContext({
    window: {}, innerWidth: 1024, innerHeight: 768,
    getComputedStyle: () => ({ visibility: 'visible', display: 'block', opacity: '1' }),
    document: {
      activeElement: null,
      getElementById: () => ({}), head: { appendChild() {} },
      querySelector: (selector) => {
        if (selector === '.ds-browse-toolbar') return toolbar.length ? root(toolbar) : null;
        if (selector.split(',').includes('header[class*="topNavbar"]')) return topbar.length ? root(topbar) : null;
        return null;
      },
      body: { querySelectorAll: () => [] },
      querySelectorAll: (selector) => {
        if (selector.includes('[data-testid="watch-video-card"]')) return cards;
        if (selector.includes('[role="dialog"]')) return dialogRoot ? [dialogRoot] : [];
        return [];
      },
      contains: (el) => all.includes(el),
      elementFromPoint: () => null,
    },
  });
  vm.runInContext(core.slice(core.indexOf('  window.__dsTvBrowseCards ='), core.indexOf('  window.__dsTvElementAction =')), context);
  vm.runInContext(core.slice(core.indexOf('  window.__dsTvSpatialNavigate ='), core.lastIndexOf('\n})();')), context);
  return context;
}

test('post-click "nearest" keeps focus on a focused text field so the keyboard stays open', () => {
  const label = makeElement('label', { tag: 'LABEL', left: 340, top: 220, width: 100, height: 30 });
  const email = makeElement('email', { tag: 'INPUT', type: 'email', left: 340, top: 260, width: 340, height: 44 });
  const submit = makeElement('submit', { left: 340, top: 320, width: 340, height: 44 });
  const ctx = setup({ dialog: { items: [label, email, submit] } });
  email.focus();
  const before = email.focused;
  const result = ctx.window.__dsTvSpatialNavigate('nearest');
  assert.equal(result, '');
  assert.equal(ctx.document.activeElement, email);
  assert.equal(ctx.window.__dsTvSelected, email);
  assert.equal(label.focused + submit.focused, 0);
  assert.equal(email.focused, before);
});

test('text fields inside a popup are selectable with the remote', () => {
  const label = makeElement('label', { tag: 'LABEL', left: 340, top: 220, width: 100, height: 30 });
  const email = makeElement('email', { tag: 'INPUT', type: 'email', left: 340, top: 260, width: 340, height: 44 });
  const submit = makeElement('submit', { left: 340, top: 320, width: 340, height: 44 });
  const ctx = setup({ dialog: { items: [label, email, submit] } });
  ctx.window.__dsTvSelected = label;
  ctx.window.__dsTvSpatialNavigate('down');
  assert.equal(ctx.window.__dsTvSelected, email);
  ctx.window.__dsTvSpatialNavigate('down');
  assert.equal(ctx.window.__dsTvSelected, submit);
});

test('the top bar (Log in) is reachable above the browse toolbar, and up from videos still lands on the toolbar', () => {
  const cards = [0, 1, 2].map((i) => makeElement('card' + i, { tag: 'A', left: 300 + i * 240, top: 230, width: 200, height: 200, roots: ['card'] }));
  const toolbar = [makeElement('sort', { left: 300, top: 110, width: 120, height: 40 }), makeElement('levels', { left: 440, top: 110, width: 100, height: 40 })];
  const topbar = [makeElement('login', { left: 662, top: 12, width: 76, height: 32 }), makeElement('signup', { left: 747, top: 12, width: 86, height: 32 }), makeElement('profile', { tag: 'A', left: 962, top: 8, width: 40, height: 40 })];
  const ctx = setup({ cards, toolbar, topbar });
  ctx.window.__dsTvSpatialNavigate('first');
  assert.equal(ctx.window.__dsTvSelected, cards[0]);
  ctx.window.__dsTvSpatialNavigate('up');
  assert.ok(toolbar.includes(ctx.window.__dsTvSelected), 'up from videos goes to the browse toolbar');
  ctx.window.__dsTvSpatialNavigate('up');
  assert.equal(ctx.window.__dsTvSelected, topbar[0], 'up from the toolbar reaches Log in');
  ctx.window.__dsTvSpatialNavigate('right');
  assert.equal(ctx.window.__dsTvSelected, topbar[1]);
  ctx.window.__dsTvSpatialNavigate('down');
  assert.ok(toolbar.includes(ctx.window.__dsTvSelected), 'down from the top bar returns to the toolbar');
});
