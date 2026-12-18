import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

test('data is always revalidated while assets can use HTTP caching', () => {
  const calls = [];
  class XHR {
    open() {}
    send() {}
    setRequestHeader(...args) { calls.push(args); }
  }
  const context = vm.createContext({
    URL, XMLHttpRequest: XHR,
    location: { href: 'https://app.dreaming.com/spanish/browse', origin: 'https://app.dreaming.com' },
    window: { fetch: (input, options) => { calls.push([input, options]); } },
  });
  const script = readFileSync(new URL('../app/src/main/assets/js/ds-tv-network.js', import.meta.url), 'utf8');
  vm.runInContext(script, context);
  vm.runInContext(script, context);
  const fetch = context.window.fetch;
  fetch('/videos/production/es.json', { headers: { Authorization: 'token' } });
  assert.equal(calls.at(-1)[1].cache, 'no-cache');
  assert.equal(calls.at(-1)[1].headers.Authorization, 'token');
  fetch({ url: 'https://app.dreaming.com/.netlify/functions/user' });
  assert.equal(calls.at(-1)[1].cache, 'no-cache');
  for (const url of ['/assets/app-hash.js', '/assets/style.css', '/favicon/icon.png', 'https://www.youtube.com/embed/id']) {
    fetch(url);
    assert.equal(calls.at(-1)[1], undefined);
  }
  const xhr = new XHR();
  xhr.open('GET', '/.netlify/functions/videos');
  xhr.send();
  assert.deepEqual(calls.at(-1), ['Cache-Control', 'max-age=0']);
  const count = calls.length;
  xhr.open('GET', '/assets/image.png');
  xhr.send();
  assert.equal(calls.length, count);
});

test('video details prefer hosted sources over YouTube embeds', async () => {
  const bodies = new Map([
    ['both', { video: { _id: 'a', sources: { youtube: 'yt', bunny: 'https://app.dreaming.com/api/bunny/x', cloudflare: 'cf' } } }],
    ['youtube-only', { video: { _id: 'b', sources: { youtube: 'yt' } } }],
  ]);
  const context = vm.createContext({
    URL, Response, Promise, JSON,
    XMLHttpRequest: class { open() {} send() {} setRequestHeader() {} },
    location: { href: 'https://app.dreaming.com/spanish/watch?id=a', origin: 'https://app.dreaming.com' },
    window: {
      fetch: async (input) => {
        const id = new URL(input, 'https://app.dreaming.com').searchParams.get('id');
        if (id === 'error') return new Response('{}', { status: 500 });
        if (id === 'text') return new Response('not json', { status: 200 });
        return new Response(JSON.stringify(bodies.get(id) ?? { videos: [] }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      },
    },
  });
  vm.runInContext(readFileSync(new URL('../app/src/main/assets/js/ds-tv-network.js', import.meta.url), 'utf8'), context);
  const fetch = context.window.fetch;
  const both = await (await fetch('/api/video?id=both')).json();
  assert.deepEqual(Object.keys(both.video.sources), ['bunny', 'cloudflare']);
  const youtubeOnly = await (await fetch('/api/video?id=youtube-only')).json();
  assert.equal(youtubeOnly.video.sources.youtube, 'yt');
  assert.equal((await fetch('/api/video?id=error')).status, 500);
  assert.equal(await (await fetch('/api/video?id=text')).text(), 'not json');
  const other = await (await fetch('/api/videos?id=both')).json();
  assert.deepEqual(other.video.sources.youtube, 'yt');
});

test('HLS master playlists record the available heights for the current video', async () => {
  const playlists = {
    'https://cdn.example/bunny/playlist.m3u8': '#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1,RESOLUTION=720x360\n360p/video.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=2,RESOLUTION=2160x1080\n1080p/video.m3u8\n',
    'https://cdn.example/cf/manifest/video.m3u8': '#EXTM3U\n#EXT-X-STREAM-INF:RESOLUTION=1440x720\na.m3u8\n#EXT-X-STREAM-INF:RESOLUTION=480x240\nb.m3u8\n',
    'https://cdn.example/bunny/1080p/video.m3u8': '#EXTM3U\n#EXTINF:4,\nvideo0.ts\n',
  };
  const context = vm.createContext({
    URL, URLSearchParams, Response, Promise, JSON, Set, Number,
    XMLHttpRequest: class { open() {} send() {} setRequestHeader() {} },
    location: { href: 'https://app.dreaming.com/spanish/watch?id=v1', origin: 'https://app.dreaming.com', search: '?id=v1' },
    window: { fetch: async (input) => new Response(playlists[input] ?? '', { status: 200 }) },
  });
  vm.runInContext(readFileSync(new URL('../app/src/main/assets/js/ds-tv-network.js', import.meta.url), 'utf8'), context);
  const { window } = context;
  const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal((await window.fetch('https://cdn.example/bunny/playlist.m3u8')).status, 200);
  await settle();
  assert.deepEqual([...window.__dsTvVideoHeights.v1], [1080, 360]);
  await window.fetch('https://cdn.example/bunny/1080p/video.m3u8');
  await settle();
  assert.deepEqual([...window.__dsTvVideoHeights.v1], [1080, 360], 'media playlists do not overwrite the master');
  await window.fetch('https://cdn.example/cf/manifest/video.m3u8');
  await settle();
  assert.deepEqual([...window.__dsTvVideoHeights.v1], [720, 240], 'a fallback source replaces the heights');
});

test('the query cache is not copied to other tabs and is saved without the video catalogue', () => {
  const posted = [];
  class BroadcastChannel { constructor(name) { this.name = name; } postMessage(message) { posted.push([this.name, message]); } }
  const saved = [];
  class IDBObjectStore {
    constructor(name, db) { this.name = name; this.transaction = { db: { name: db } }; }
    put(value, key) { saved.push([this.name, value, key]); return 'request'; }
    add(value) { saved.push([this.name, value]); return 'request'; }
  }
  const context = vm.createContext({
    URL, setTimeout, BroadcastChannel, IDBObjectStore,
    XMLHttpRequest: class { open() {} send() {} setRequestHeader() {} },
    location: { href: 'https://app.dreaming.com/spanish/browse', origin: 'https://app.dreaming.com', search: '' },
  });
  context.window = context;
  context.window.fetch = () => {};
  vm.runInContext(readFileSync(new URL('../app/src/main/assets/js/ds-tv-network.js', import.meta.url), 'utf8'), context);
  const sync = new context.window.BroadcastChannel('react-query-sync-broadcast');
  sync.postMessage({ type: 'queryUpdated' });
  const session = new context.window.BroadcastChannel('session-broadcast');
  session.postMessage({ type: 'login' });
  assert.deepEqual(posted, [['session-broadcast', { type: 'login' }]], 'only the login channel posts');
  assert(sync instanceof context.window.BroadcastChannel);

  const queries = [
    { queryKey: ['videosState', { language: 'es' }], state: { data: 'catalogue' } },
    { queryKey: ['videoState', 'id'], state: { data: 'video' } },
    { queryKey: ['userState'], state: { data: 'user' } },
    { queryKey: 'watchedVideosState', state: { data: 'watched' } },
  ];
  const row = { _id: 1, state: { queries } };
  assert.equal(new context.IDBObjectStore('queries', 'react_query_offline_db').put(row, 1), 'request');
  assert.deepEqual(saved[0][1].state.queries.map((q) => [].concat(q.queryKey)[0]), ['userState', 'watchedVideosState']);
  assert.equal(saved[0][2], 1);
  assert.equal(row.state.queries.length, 4, 'the website keeps its own copy unchanged');
  new context.IDBObjectStore('queries', 'other_db').put(row);
  new context.IDBObjectStore('mutations', 'react_query_offline_db').add(row);
  assert.equal(saved[1][1], row);
  assert.equal(saved[2][1], row);
});
