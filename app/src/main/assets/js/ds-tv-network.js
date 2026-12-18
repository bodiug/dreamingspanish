(() => {
  if (window.__dsTvNetworkPolicyInstalled) return;
  window.__dsTvNetworkPolicyInstalled = true;
  const sameOriginUrl = (input) => {
    try {
      const url = new URL(typeof input === 'string' ? input : input.url, location.href);
      return url.origin === location.origin ? url : null;
    } catch (e) { return null; }
  };
  // Website data is always revalidated with the server (ETag), so it is never stale, while an
  // unchanged response such as the 3 MB video catalogue comes back as a small 304.
  const freshData = (url) => !!url && !/^\/(assets|favicon)\//.test(url.pathname);
  // YouTube embeds stall and fail with player error 5 in the TV WebView, after which the website
  // switches to its own player and restarts the video. Offer only the hosted sources when present.
  const preferHostedVideo = (response) => {
    if (!response || !response.ok) return response;
    return response.clone().json().then((data) => {
      const sources = data && data.video && data.video.sources;
      if (!sources || !sources.youtube || !(sources.bunny || sources.cloudflare)) return response;
      delete sources.youtube;
      return new Response(JSON.stringify(data), {
        status: response.status, statusText: response.statusText, headers: response.headers,
      });
    }).catch(() => response);
  };
  // Remember which heights the current video's HLS master playlist offers, so the app's
  // quality menu only lists qualities the playing source (Bunny or Cloudflare) has.
  window.__dsTvVideoHeights = window.__dsTvVideoHeights || {};
  const recordHeights = (response) => {
    if (!response || !response.ok) return response;
    const videoId = new URLSearchParams(location.search).get('id');
    if (!videoId) return response;
    response.clone().text().then((text) => {
      if (!/#EXT-X-STREAM-INF/.test(text)) return;
      const heights = [...text.matchAll(/RESOLUTION=\d+x(\d+)/g)].map((m) => Number(m[1]));
      if (heights.length) window.__dsTvVideoHeights[videoId] = [...new Set(heights)].sort((a, b) => b - a);
    }).catch(() => {});
    return response;
  };
  const playlistUrl = (input) => {
    try { return /\.m3u8$/.test(new URL(typeof input === 'string' ? input : input.url, location.href).pathname); } catch (e) { return false; }
  };
  const fetch = window.fetch;
  window.fetch = function (input, options) {
    const url = sameOriginUrl(input);
    const result = fetch.call(this, input, freshData(url) ? { ...options, cache: 'no-cache' } : options);
    if (url && url.pathname === '/api/video') return Promise.resolve(result).then(preferHostedVideo);
    return playlistUrl(input) ? Promise.resolve(result).then(recordHeights) : result;
  };
  // The website copies its whole query cache to other tabs after every update. The app is
  // the only tab, so skip that copy; the login sync channel is left alone.
  const NativeBroadcastChannel = window.BroadcastChannel;
  if (typeof NativeBroadcastChannel === 'function') {
    const TvBroadcastChannel = function (name) {
      const channel = new NativeBroadcastChannel(name);
      if (name === 'react-query-sync-broadcast') channel.postMessage = () => {};
      return channel;
    };
    TvBroadcastChannel.prototype = NativeBroadcastChannel.prototype;
    window.BroadcastChannel = TvBroadcastChannel;
  }
  // The website saves its query cache to IndexedDB on every update, including the 3 MB video
  // catalogue that the app clears at the next start anyway. Leave the video lists out of what
  // is saved, which saves copying them on every save and every read.
  const CATALOGUE_QUERIES = ['videosState', 'videoState'];
  const withoutCatalogue = (store, value) => {
    try {
      if (store.name !== 'queries' || store.transaction.db.name !== 'react_query_offline_db') return value;
      const queries = value && value.state && value.state.queries;
      if (!Array.isArray(queries)) return value;
      const kept = queries.filter((query) => {
        const key = Array.isArray(query && query.queryKey) ? query.queryKey[0] : query && query.queryKey;
        return !CATALOGUE_QUERIES.includes(key);
      });
      return kept.length === queries.length ? value : { ...value, state: { ...value.state, queries: kept } };
    } catch (e) { return value; }
  };
  if (window.IDBObjectStore) {
    const put = IDBObjectStore.prototype.put;
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.put = function (value, ...rest) { return put.call(this, withoutCatalogue(this, value), ...rest); };
    IDBObjectStore.prototype.add = function (value, ...rest) { return add.call(this, withoutCatalogue(this, value), ...rest); };
  }
  const requests = new WeakMap();
  const open = XMLHttpRequest.prototype.open;
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...args) {
    requests.set(this, freshData(sameOriginUrl(String(url))));
    return open.call(this, method, url, ...args);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    if (requests.get(this)) this.setRequestHeader('Cache-Control', 'max-age=0');
    return send.apply(this, args);
  };
})();
