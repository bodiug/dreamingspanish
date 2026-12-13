(() => {
  if (window.__dsTvNetworkPolicyInstalled) return;
  window.__dsTvNetworkPolicyInstalled = true;
  const sameOriginUrl = (input) => {
    try {
      const url = new URL(typeof input === 'string' ? input : input.url, location.href);
      return url.origin === location.origin ? url : null;
    } catch (e) { return null; }
  };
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
  const fetch = window.fetch;
  window.fetch = function (input, options) {
    const url = sameOriginUrl(input);
    const result = fetch.call(this, input, freshData(url) ? { ...options, cache: 'no-store' } : options);
    return url && url.pathname === '/api/video' ? Promise.resolve(result).then(preferHostedVideo) : result;
  };
  const requests = new WeakMap();
  const open = XMLHttpRequest.prototype.open;
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url, ...args) {
    requests.set(this, freshData(sameOriginUrl(String(url))));
    return open.call(this, method, url, ...args);
  };
  XMLHttpRequest.prototype.send = function (...args) {
    if (requests.get(this)) this.setRequestHeader('Cache-Control', 'no-cache');
    return send.apply(this, args);
  };
})();
