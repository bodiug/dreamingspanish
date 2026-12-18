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
