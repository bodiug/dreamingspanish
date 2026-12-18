(() => {
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport) { viewport = document.createElement('meta'); viewport.name = 'viewport'; document.head.appendChild(viewport); }
  viewport.setAttribute('content', 'width=1280, initial-scale=1, maximum-scale=1, user-scalable=no');
  const styleId = 'ds-tv-desktop-viewport';
  let s = document.getElementById(styleId);
  if (!s) { s = document.createElement('style'); s.id = styleId; document.head.appendChild(s); }
  s.textContent = 'html,body{overflow-x:hidden!important;} body{touch-action:manipulation!important;}'
    + '.ds-watch-page .ds-watch-page__sections{display:block!important;}'
    + '.ds-watch-page .ds-video-section{width:100%!important;max-width:100%!important;}'
    + '.ds-watch-page .ds-video-section__card-video{width:100%!important;max-width:100%!important;}'
    + '.ds-watch-page .ds-video-section__embed,.ds-watch-page .embed-responsive,.ds-watch-page .ds-shaka-player,.ds-watch-page video{width:100%!important;max-width:100%!important;}'
    + '.ds-watch-page .ds-shaka-player.__ds-tv-reveal-player-controls .shaka-controls-container,.ds-watch-page .ds-shaka-player.__ds-tv-reveal-player-controls .shaka-controls-container *,.ds-watch-page .ds-shaka-player.__ds-tv-reveal-player-controls .shaka-bottom-controls,.ds-watch-page .ds-shaka-player.__ds-tv-reveal-player-controls .shaka-controls-button-panel{opacity:1!important;visibility:visible!important;}'
    + '.ds-watch-page .ds-shaka-player.__ds-tv-reveal-player-controls .shaka-bottom-controls{background:linear-gradient(transparent,rgba(0,0,0,.82))!important;}'
    + '.ds-watch-page .ds-shaka-player.__ds-tv-reveal-player-controls .ds-video-settings-menu{opacity:1!important;visibility:visible!important;background:rgba(12,16,22,.96)!important;}'
    + '.ds-watch-page .ds-youtube-player{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;background:#000!important;}'
    + '.ds-watch-page .embed-responsive.__ds-tv-has-player .ds-video-section__default{display:none!important;}'
    + '.ds-watch-page .ds-tv-player-controls{position:absolute!important;right:16px!important;top:16px!important;z-index:2147483002!important;display:flex!important;gap:8px!important;opacity:0!important;transition:opacity .12s linear!important;}'
    + '.ds-watch-page .ds-tv-player-controls.__ds-tv-reveal,.ds-watch-page .ds-tv-player-controls.__ds-tv-selection-active{opacity:1!important;}'
    + '.ds-watch-page .ds-tv-player-controls button,.ds-watch-page .ds-tv-player-quality-menu button{appearance:none!important;border:0!important;border-radius:6px!important;background:rgba(12,16,22,.92)!important;color:white!important;font:600 14px system-ui,sans-serif!important;min-width:44px!important;height:36px!important;padding:0 12px!important;}'
    + '.ds-watch-page .ds-tv-player-quality-menu{position:absolute!important;right:16px!important;top:60px!important;z-index:2147483003!important;display:none!important;grid-template-columns:1fr!important;gap:6px!important;background:rgba(12,16,22,.96)!important;padding:8px!important;border-radius:8px!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;}'
    + 'html.__ds-tv-hide-site-settings .ds-video-settings-menu{opacity:0!important;pointer-events:none!important;}'
    + '.ds-watch-page .ds-tv-player-quality-menu.show{display:grid!important;opacity:1!important;visibility:visible!important;pointer-events:auto!important;}'
    + '.ds-watch-page .ds-tv-player-quality-menu button.__ds-tv-quality-active{background:#00d084!important;color:#07110c!important;}'
    + 'html.__ds-tv-fullscreen,html.__ds-tv-fullscreen body{overflow:hidden!important;background:#000!important;}'
    + 'html.__ds-tv-fullscreen .ds-top-navbar,html.__ds-tv-fullscreen header[class*="topNavbar"],html.__ds-tv-fullscreen .ds-sidebar-area,html.__ds-tv-fullscreen .ds-video-section__information,html.__ds-tv-fullscreen .ds-playlist-section{display:none!important;}'
    + 'html.__ds-tv-fullscreen .ds-watch-page,html.__ds-tv-fullscreen .ds-watch-page__sections,html.__ds-tv-fullscreen .ds-video-section,html.__ds-tv-fullscreen .ds-video-section__card-video,html.__ds-tv-fullscreen .ds-video-section__embed,html.__ds-tv-fullscreen .embed-responsive,html.__ds-tv-fullscreen .ds-youtube-player{position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;margin:0!important;padding:0!important;background:#000!important;z-index:2147483000!important;}'
    + 'html.__ds-tv-fullscreen .ds-video-section__default,html.__ds-tv-fullscreen .ds-video-overlay{display:none!important;}'
    + 'html.__ds-tv-fullscreen .ds-shaka-player,html.__ds-tv-fullscreen iframe,html.__ds-tv-fullscreen video{position:absolute!important;inset:0!important;width:100vw!important;height:100vh!important;max-width:none!important;object-fit:contain!important;background:#000!important;}'
    + 'html.__ds-tv-fullscreen .shaka-controls-container{z-index:2147483001!important;}'
    + '.ds-watch-page .ds-playlist-section,.ds-watch-page .ds-video-section__card-comments,.ds-watch-page .ds-video-section__comments-mobile,.ds-watch-page .ds-video-section__actions,.ds-watch-page .ds-video-section__share-button,.ds-watch-page .ds-video-section__download,.ds-watch-page [class*=comments]{display:none!important;}'
    + '.ds-watch-page .ds-video-section__information,.ds-watch-page .ds-video-section__description{display:block!important;max-width:100%!important;width:100%!important;}';

  window.__dsTvYoutubeCommand = (func, args) => {
    const iframe = document.querySelector('.ds-youtube-player iframe');
    if (!iframe || !iframe.contentWindow) return false;
    let origin = '*'; try { origin = new URL(iframe.src).origin || '*'; } catch (e) {}
    iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: func, args: args || [] }), origin);
    return true;
  };

  window.__dsTvVisible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 20 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0'; };

  window.__dsTvShakaQuality = (value) => {
    clearTimeout(window.__dsTvShakaQualityTimer);
    const player = document.querySelector('.ds-shaka-player'); if (!player) return false;
    const page = location.href;
    const root = document.documentElement;
    let attempts = 0;
    let openedQuality = false;
    const label = { default: 'auto', hd1080: '1080', hd720: '720', large: '480', medium: '360', small: '240' }[value || 'default'] || 'auto';
    const settings = player.querySelector('.shaka-video-settings-button');
    const menuOpen = () => !!document.querySelector('.ds-video-settings-menu');
    const wasOpen = menuOpen();
    // The website applies a quality from its own settings menu, which stays open after a choice:
    // operate that menu invisibly and close it again, so only the app's own menu is seen.
    root.classList.add('__ds-tv-hide-site-settings');
    window.__dsTvRevealPlayerControls && window.__dsTvRevealPlayerControls(player);
    // A quality change re-renders the menu, which ignores a close in the same moment: retry briefly.
    const finish = (tries = 0) => {
      window.__dsTvShakaQualityTimer = setTimeout(() => {
        if (!wasOpen && menuOpen() && tries < 4) { settings?.click(); finish(tries + 1); return; }
        root.classList.remove('__ds-tv-hide-site-settings');
      }, 150);
    };
    const clickMatch = () => {
      if (location.href !== page || !document.contains(player) || document.querySelector('.ds-shaka-player') !== player) { finish(); return false; }
      attempts++;
      const option = document.querySelector(`.ds-video-settings-menu [data-testid="quality-option-${label}"]`);
      if (option) { option.click(); finish(); return true; }
      const rendered = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      const items = [...player.querySelectorAll('.ds-video-settings-menu__option,.shaka-settings-menu button,.shaka-overflow-menu button')].filter(rendered);
      const text = (el) => ((el.getAttribute('aria-label') || el.title || el.innerText || el.textContent || '') + '').toLowerCase();
      const direct = items.find((el) => label === 'auto' ? /\bauto\b/.test(text(el)) : text(el).includes(label));
      if (direct) { direct.click(); finish(); return true; }
      const quality = items.find((el) => /quality|resolution/.test(text(el)));
      if (quality && !openedQuality) { quality.click(); openedQuality = true; }
      if (attempts < 12) window.__dsTvShakaQualityTimer = setTimeout(clickMatch, 140); else finish();
      return false;
    };
    if (!wasOpen) settings?.click();
    window.__dsTvShakaQualityTimer = setTimeout(clickMatch, 160);
    return true;
  };

  // Hide qualities the playing source does not offer; YouTube and unknown sources keep all options.
  window.__dsTvFilterQualityOptions = (menu, player) => {
    const heights = { hd1080: 1080, hd720: 720, large: 480, medium: 360, small: 240 };
    const available = player?.classList?.contains('ds-shaka-player')
      ? (window.__dsTvVideoHeights || {})[new URLSearchParams(location.search).get('id')] : null;
    menu.querySelectorAll('button[data-ds-tv-player-value]').forEach((b) => {
      const height = heights[b.dataset.dsTvPlayerValue];
      const hide = !!(available && height && !available.includes(height));
      if (hide) b.style.setProperty('display', 'none', 'important'); else b.style.removeProperty('display');
    });
  };

  window.__dsTvPlayerAction = (action, value, source) => {
    const sourceHost = source && source.closest && source.closest('.embed-responsive');
    const sourcePlayer = (sourceHost && sourceHost.querySelector('.ds-shaka-player,.ds-youtube-player')) || (source && source.closest && source.closest('.ds-shaka-player,.ds-youtube-player'));
    const player = sourcePlayer || document.querySelector('.ds-shaka-player,.ds-youtube-player');
    const host = (player && player.closest && player.closest('.embed-responsive')) || player;
    if (action === 'fullscreen') return true;
    if (action === 'seek') return window.__dsTvSeek(Number(value) || 0);
    if (action === 'quality') { const menu = host?.querySelector(':scope > .ds-tv-player-quality-menu'); if (menu) { if (!menu.classList.contains('show')) window.__dsTvFilterQualityOptions(menu, player); const open = menu.classList.toggle('show'); const controls = host.querySelector(':scope > .ds-tv-player-controls'); if (open && window.__dsTvRevealPlayerControls) { window.__dsTvRevealPlayerControls(menu); } else if (!open) { controls?.classList.remove('__ds-tv-reveal'); } return true; } return false; }
    if (action === 'set-quality') { document.querySelectorAll('.ds-tv-player-quality-menu button').forEach((b) => b.classList.toggle('__ds-tv-quality-active', b.dataset.dsTvPlayerValue === (value || 'default'))); const menu = source?.closest?.('.ds-tv-player-quality-menu') || host?.querySelector(':scope > .ds-tv-player-quality-menu'); const targetHost = menu?.closest('.embed-responsive') || host; const targetPlayer = targetHost?.querySelector('.ds-shaka-player,.ds-youtube-player') || player; const controls = targetHost?.querySelector(':scope > .ds-tv-player-controls'); menu?.classList.remove('show'); setTimeout(() => controls?.classList.remove('__ds-tv-reveal'), 450); if (targetPlayer?.classList.contains('ds-youtube-player')) return !!((window.__dsTvYoutubeCommand && window.__dsTvYoutubeCommand('setPlaybackQuality', [value || 'default'])) | (window.__dsTvYoutubeCommand && window.__dsTvYoutubeCommand('setPlaybackQualityRange', [value || 'default']))); return window.__dsTvShakaQuality && window.__dsTvShakaQuality(value || 'default'); }
    if (action === 'pause') { const v = player?.querySelector('video') || document.querySelector('video'); if (v) { v.pause && v.pause(); return true; } window.__dsTvYoutubePaused = true; return window.__dsTvYoutubeCommand && window.__dsTvYoutubeCommand('pauseVideo', []); }
    if (action === 'play') { const v = player?.querySelector('video') || document.querySelector('video'); if (v) { v.play && v.play(); return true; } window.__dsTvYoutubePaused = false; return window.__dsTvYoutubeCommand && window.__dsTvYoutubeCommand('playVideo', []); }
    if (action === 'play-pause') { const v = player?.querySelector('video') || document.querySelector('video'); if (v) { if (v.paused) { v.play && v.play(); } else { v.pause && v.pause(); } return true; } window.__dsTvYoutubePaused = !window.__dsTvYoutubePaused; return window.__dsTvYoutubeCommand && window.__dsTvYoutubeCommand(window.__dsTvYoutubePaused ? 'pauseVideo' : 'playVideo', []); }
    return false;
  };

  const playerSelector = '.ds-shaka-player,.ds-youtube-player';
  const ensurePlayerControls = (root) => {
    const players = [...root.querySelectorAll(playerSelector)];
    if (root.matches?.(playerSelector)) players.unshift(root);
    players.forEach((player) => {
      const host = player.closest('.embed-responsive') || player;
      host.classList.add('__ds-tv-has-player');
      const oldControls = host.querySelector(':scope > .ds-tv-player-controls');
      const oldMenu = host.querySelector(':scope > .ds-tv-player-quality-menu');
      if (oldControls && oldMenu) return;
      oldControls?.remove();
      oldMenu?.remove();
      const controls = document.createElement('div'); controls.className = 'ds-tv-player-controls';
      const makeButton = (text, action, value) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', text); b.dataset.dsTvPlayerAction = action; if (value) b.dataset.dsTvPlayerValue = value; return b; };
      controls.appendChild(makeButton('-10s', 'seek', '-10'));
      controls.appendChild(makeButton('Play/Pause', 'play-pause'));
      controls.appendChild(makeButton('+10s', 'seek', '10'));
      controls.appendChild(makeButton('Quality', 'quality'));
      controls.appendChild(makeButton('Fullscreen', 'fullscreen'));
      const menu = document.createElement('div'); menu.className = 'ds-tv-player-quality-menu';
      [['Auto', 'default'], ['1080p', 'hd1080'], ['720p', 'hd720'], ['480p', 'large'], ['360p', 'medium'], ['240p', 'small']].forEach(([text, value]) => menu.appendChild(makeButton(text, 'set-quality', value)));
      host.appendChild(controls); host.appendChild(menu);
    });
  };
  ensurePlayerControls(document);
  clearInterval(window.__dsTvEnsurePlayerControlsInterval);
  window.__dsTvPlayerControlsObserver && window.__dsTvPlayerControlsObserver.disconnect && window.__dsTvPlayerControlsObserver.disconnect();
  cancelAnimationFrame(window.__dsTvPlayerControlsFrame);
  const pendingRoots = new Set();
  const queueControls = (root) => {
    pendingRoots.add(root);
    if (window.__dsTvPlayerControlsFrame) return;
    window.__dsTvPlayerControlsFrame = requestAnimationFrame(() => {
      window.__dsTvPlayerControlsFrame = null;
      for (const root of pendingRoots) if (document.contains(root)) ensurePlayerControls(root);
      pendingRoots.clear();
    });
  };
  window.__dsTvPlayerControlsFrame = null;
  window.__dsTvPlayerControlsObserver = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType === 1 && (node.matches(playerSelector) || node.querySelector(playerSelector))) queueControls(node);
      }
      if (record.target.matches?.('.embed-responsive') && [...record.removedNodes].some((node) =>
        node.nodeType === 1 && node.matches('.ds-tv-player-controls,.ds-tv-player-quality-menu'))) queueControls(record.target);
    }
  });
  window.__dsTvPlayerControlsObserver.observe(document.body, { childList: true, subtree: true });

  window.__dsTvRevealPlayerControls = (el) => {
    const host = (el && el.closest && el.closest('.embed-responsive')) || document.querySelector('.embed-responsive');
    if (!host) return;
    const player = (el && el.closest && el.closest('.ds-shaka-player,.ds-youtube-player')) || host.querySelector('.ds-shaka-player,.ds-youtube-player');
    const controls = host.querySelector(':scope > .ds-tv-player-controls');
    if (!controls) return;
    player?.classList.add('__ds-tv-reveal-player-controls');
    controls.classList.add('__ds-tv-reveal');
    // Forcing Shaka's own controls bar visible via CSS doesn't tell Shaka's UI
    // that the user is actually interacting, so its current-time display (which
    // it only refreshes while it believes there's real mouse/touch activity)
    // stays frozen at whatever it last showed. Nudge it with synthetic
    // mousemove events for as long as we keep the controls forced open.
    const nudge = () => player?.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, cancelable: true, view: window }));
    nudge();
    clearInterval(window.__dsTvRevealPlayerNudgeInterval);
    window.__dsTvRevealPlayerNudgeInterval = setInterval(nudge, 500);
    clearTimeout(window.__dsTvRevealPlayerTimer);
    window.__dsTvRevealPlayerTimer = setTimeout(() => {
      clearInterval(window.__dsTvRevealPlayerNudgeInterval);
      // Re-resolve the player from the stable host instead of reusing the captured
      // reference: the site swaps in a real Shaka player after an initial youtube-type
      // placeholder, which would otherwise leave this timer unable to find anything to clear.
      host.querySelector('.ds-shaka-player,.ds-youtube-player')?.classList.remove('__ds-tv-reveal-player-controls');
      controls.classList.remove('__ds-tv-reveal', '__ds-tv-selection-active');
    }, 2200);
  };

  window.__dsTvEnterTvFullscreen = function (expectedPage) {
    if (expectedPage && location.href.split('#')[0] !== expectedPage.split('#')[0]) return false;
    if (!location.href.includes('/watch')) return false;
    const player = (document.querySelector('.ds-shaka-player,.ds-youtube-player,video')?.closest('.embed-responsive')) || document.querySelector('.embed-responsive') || document.querySelector('.ds-video-section__embed');
    if (!player) return false;
    document.documentElement.classList.add('__ds-tv-fullscreen');
    window.scrollTo(0, 0);
    if (window.__dsTvRevealPlayerControls) { window.__dsTvRevealPlayerControls(player); }
    else { player.classList.add('__ds-tv-reveal-player-controls'); }
    return true;
  };

  window.__dsTvExitTvFullscreen = function () {
    document.documentElement.classList.remove('__ds-tv-fullscreen');
    if (document.fullscreenElement && document.exitFullscreen) { document.exitFullscreen().catch(() => {}); }
    document.querySelector('.ds-tv-player-quality-menu')?.classList.remove('show');
    document.querySelector('.ds-tv-player-controls')?.classList.remove('__ds-tv-reveal');
    const player = document.querySelector('.ds-shaka-player,.ds-youtube-player');
    if (player) { player.classList.remove('__ds-tv-reveal-player-controls'); }
    const button = document.querySelector('.shaka-video-settings-button,.shaka-fullscreen-button');
    if (button) { button.focus && button.focus({ preventScroll: true }); }
    return true;
  };

  window.__dsTvExitFullScreenVideoCleanup = function () {
    document.documentElement.classList.remove('__ds-tv-fullscreen');
    if (document.fullscreenElement && document.exitFullscreen) { document.exitFullscreen().catch(() => {}); }
    document.querySelector('.ds-tv-player-quality-menu')?.classList.remove('show');
    document.querySelector('.ds-tv-player-controls')?.classList.remove('__ds-tv-reveal');
    const iframe = document.querySelector('.ds-youtube-player iframe');
    if (iframe && iframe.contentWindow) { window.__dsTvYoutubePaused = true; iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), 'https://www.youtube.com'); }
    return true;
  };

  window.__dsTvSetPlayback = function (action) {
    const v = document.querySelector('video');
    if (v) {
      if (action === 'toggle') {
        if (v.paused) { v.play && v.play(); } else { v.pause && v.pause(); }
      } else if (action === 'play') {
        v.play && v.play();
      } else {
        v.pause && v.pause();
      }
      return true;
    }
    if (window.__dsTvPlayerAction) return window.__dsTvPlayerAction(action === 'toggle' ? 'play-pause' : action);
    const iframe = document.querySelector('.ds-youtube-player iframe');
    if (!iframe || !iframe.contentWindow) return false;
    const paused = action === 'toggle' ? !window.__dsTvYoutubePaused : action === 'pause';
    window.__dsTvYoutubePaused = paused;
    iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: paused ? 'pauseVideo' : 'playVideo', args: [] }), 'https://www.youtube.com');
    return true;
  };

  window.__dsTvClearStorage = function () {
    try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
  };

  window.__dsTvPointerAction = function (nativeX, nativeY, viewWidth, viewHeight, action) {
    const x = nativeX * window.innerWidth / viewWidth;
    const y = nativeY * window.innerHeight / viewHeight;
    const el = document.elementFromPoint(x, y);
    if (!el) return;
    window.__dsTvPointerX = x;
    window.__dsTvPointerY = y;
    return window.__dsTvElementAction(el, action);
  };

  window.__dsTvSelectedElementAction = function (action) {
    const selected = window.__dsTvSelected;
    const pointerEl = document.elementFromPoint(window.__dsTvPointerX || window.innerWidth / 2, window.__dsTvPointerY || window.innerHeight / 2);
    const base = selected || pointerEl;
    return window.__dsTvElementAction(base, action);
  };

  window.__dsTvBrowseCards = {
    selector: '.ds-browse-videos__video,.ds-browse-searched-videos__video,[data-testid="watch-video-card"]',
    link(card) {
      if (!card || !card.matches?.(this.selector)) return null;
      return card.querySelector('a[data-testid="video-card-title"][href],a[href*="/watch"]')
        || card.querySelector('a[href]');
    },
    all() {
      return [...new Set(document.querySelectorAll(this.selector))].filter((card) => this.link(card));
    },
  };

  window.__dsTvElementAction = function (base, action) {
    if (!base) return '';
    const isPopupItem = base.closest && base.closest('.dropdown-menu.show,.ds-form-dropdown__menu.show,[role="listbox"],[role="menu"],[role="dialog"],.ds-select-menu,.ds-popover,[class*="popover"],.ds-tv-player-quality-menu.show');
    const commentsCard = base.closest && base.closest('.ds-video-section__card-comments');
    const card = base.closest && base.closest(window.__dsTvBrowseCards.selector);
    const cardLink = window.__dsTvBrowseCards.link(card);
    const nestedControl = base !== card && base.closest?.('button,[role="button"],input,select,textarea');
    const target = (commentsCard || isPopupItem) ? base : (cardLink && !nestedControl ? cardLink : (window.__dsTvClickTarget ? window.__dsTvClickTarget(base) : base));
    const videoCard = !!cardLink && target === cardLink;
    const playerAction = target.dataset && target.dataset.dsTvPlayerAction;
    const playerValue = target.dataset && target.dataset.dsTvPlayerValue;
    const label = ((target.getAttribute && target.getAttribute('aria-label')) || target.title || target.innerText || target.textContent || '').trim();
    const fullscreenButton = playerAction === 'fullscreen' || !!(target.closest && target.closest('.shaka-fullscreen-button')) || /\b(full screen|fullscreen)\b/i.test(label);
    const playPauseButton = playerAction === 'play-pause' || playerAction === 'play' || playerAction === 'pause' || !!(target.closest && target.closest('.shaka-play-button')) || /\b(play|pause)\b/i.test(label);
    target.focus && target.focus({ preventScroll: true });
    if (action === 'click') {
      if (fullscreenButton) {
        // handled natively by MainActivity via the FULLSCREEN| marker in the return value
      } else if (playerAction) {
        window.__dsTvPlayerAction && window.__dsTvPlayerAction(playerAction, playerValue, target);
      } else if (playPauseButton) {
        const v = document.querySelector('video');
        if (v) {
          if (v.paused) { v.play && v.play(); } else { v.pause && v.pause(); }
        } else {
          ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((type) => target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: window.__dsTvPointerX || 0, clientY: window.__dsTvPointerY || 0, view: window })));
        }
      } else {
        ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach((type) => target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, clientX: window.__dsTvPointerX || 0, clientY: window.__dsTvPointerY || 0, view: window })));
      }
    }
    const r = target.getBoundingClientRect();
    const videoUrl = videoCard ? (target.href || target.querySelector('a[href]')?.href || '') : '';
    return (fullscreenButton && action === 'click' ? 'FULLSCREEN|' : '') + (videoCard && action === 'click' ? 'VIDEO_CARD|' + encodeURIComponent(videoUrl) + '|' : '') + Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2) + ',' + innerWidth + ',' + innerHeight;
  };

  window.__dsTvHasOpenPopup = function () {
    const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 30 && r.height > 30 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0'; };
    return [...document.querySelectorAll('.dropdown-menu.show,.ds-form-dropdown__menu.show,[role="listbox"],[role="menu"],[role="dialog"],.ds-select-menu,.ds-popover,[class*="popover"],.ds-video-settings-menu,.ds-tv-player-quality-menu.show')].some((el) => visible(el) && !el.closest('.ds-sidebar-area') && !el.classList.contains('ds-browse-menu'));
  };

  // When a video ends, the website counts down to the next video with a Cancel button. Select
  // it as soon as it appears so OK cancels, and let Back cancel instead of leaving the page.
  // Based on the remote autoplay cancellation in TomNaber's fork.
  const nextVideoCancel = () => {
    const button = document.querySelector('.ds-watch-page .ds-video-overlay__playing-next [data-overlay-action]');
    return button && !button.disabled && window.__dsTvVisible(button) ? button : null;
  };
  window.__dsTvSelectNextVideoCancel = function () {
    const button = nextVideoCancel();
    if (!button || window.__dsTvSelected === button) return false;
    document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected'));
    window.__dsTvSelected = button;
    button.classList.add('__ds-tv-selected');
    button.focus && button.focus({ preventScroll: true });
    const r = button.getBoundingClientRect();
    window.__dsTvPointerX = r.left + r.width / 2;
    window.__dsTvPointerY = r.top + r.height / 2;
    return true;
  };
  const cancelNextVideo = () => {
    const button = nextVideoCancel();
    if (!button) return false;
    button.classList.remove('__ds-tv-selected');
    button.click();
    return true;
  };
  if (!window.__dsTvNextVideoObserver) {
    let queued = false;
    let retries = 0;
    // The countdown fades in, so its button can still be invisible when it is added: retry briefly.
    const selectWhenVisible = () => {
      if (window.__dsTvSelectNextVideoCancel() || window.__dsTvSelected === nextVideoCancel()) { retries = 0; return; }
      if (document.querySelector('.ds-watch-page .ds-video-overlay__playing-next') && retries++ < 15) setTimeout(selectWhenVisible, 150);
      else retries = 0;
    };
    window.__dsTvNextVideoObserver = new MutationObserver(() => {
      if (queued || retries || !location.pathname.includes('/watch')) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; selectWhenVisible(); });
    });
    window.__dsTvNextVideoObserver.observe(document.body, { childList: true, subtree: true });
  }

  window.__dsTvCloseOpenPopup = function () {
    if (cancelNextVideo()) return true;
    const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 30 && r.height > 30 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0'; };
    const popup = [...document.querySelectorAll('.dropdown-menu.show,.ds-form-dropdown__menu.show,[role="listbox"],[role="menu"],[role="dialog"],.ds-select-menu,.ds-popover,[class*="popover"],.ds-video-settings-menu,.ds-tv-player-quality-menu.show')].find((el) => visible(el) && !el.closest('.ds-sidebar-area') && !el.classList.contains('ds-browse-menu'));
    if (!popup) return false;
    if (popup.classList.contains('ds-tv-player-quality-menu')) {
      popup.classList.remove('show');
      const host = popup.closest('.embed-responsive');
      const toggle = host?.querySelector('[data-ds-tv-player-action="quality"]');
      document.querySelectorAll('.ds-tv-player-controls.__ds-tv-selection-active').forEach((el) => el.classList.remove('__ds-tv-selection-active'));
      document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected'));
      window.__dsTvSelected = toggle || null;
      if (toggle) {
        toggle.classList.add('__ds-tv-selected');
        toggle.closest('.ds-tv-player-controls')?.classList.add('__ds-tv-selection-active');
        const r = toggle.getBoundingClientRect();
        window.__dsTvPointerX = r.left + r.width / 2;
        window.__dsTvPointerY = r.top + r.height / 2;
      }
      return true;
    }
    const toggle = popup.closest('.dropdown,.ds-form-dropdown')?.querySelector('button,.dropdown-toggle,[role="button"]') || popup.closest('.ds-shaka-player')?.querySelector('.shaka-video-settings-button') || popup.closest('.ds-shaka-player,.ds-youtube-player')?.querySelector('[data-ds-tv-player-action="quality"]');
    document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected'));
    window.__dsTvSelected = toggle || null;
    if (toggle) {
      toggle.click();
      const r = toggle.getBoundingClientRect();
      window.__dsTvPointerX = r.left + r.width / 2;
      window.__dsTvPointerY = r.top + r.height / 2;
    } else {
      // Popovers such as the Duration filter listen for Escape inside themselves, not on the document.
      const target = popup.contains(document.activeElement) ? document.activeElement : popup;
      target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true }));
    }
    return true;
  };

  // YouTube's iframe reports its position in infoDelivery messages; remember the latest so a
  // skip can be computed without a round trip.
  if (!window.__dsTvYoutubeTimeListener) {
    window.__dsTvYoutubeTimeListener = true;
    window.addEventListener('message', (event) => {
      if (event.origin !== 'https://www.youtube.com') return;
      let data; try { data = JSON.parse(event.data); } catch (e) { return; }
      const info = data && data.event === 'infoDelivery' && data.info;
      if (!info) return;
      const prev = window.__dsTvYoutubeTime || {};
      window.__dsTvYoutubeTime = {
        time: typeof info.currentTime === 'number' ? info.currentTime : prev.time,
        duration: typeof info.duration === 'number' ? info.duration : prev.duration,
        playing: typeof info.playerState === 'number' ? info.playerState === 1 : prev.playing,
        at: Date.now(),
      };
    });
  }

  const formatTime = (t) => { t = Math.max(0, Math.floor(t || 0)); const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, sec = String(t % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + sec : m + ':' + sec; };
  const showSeekIndicator = (delta, time, duration) => {
    let el = document.querySelector('.ds-tv-seek-indicator');
    if (!el) {
      el = document.createElement('div'); el.className = 'ds-tv-seek-indicator';
      el.style.cssText = 'position:fixed;left:50%;bottom:48px;transform:translateX(-50%);z-index:2147483004;background:rgba(12,16,22,.92);color:#fff;font:600 20px system-ui,sans-serif;padding:10px 18px;border-radius:8px;pointer-events:none;transition:opacity .2s linear;';
      document.body.appendChild(el);
    }
    el.textContent = (delta < 0 ? '\u00ab ' + -delta + 's' : delta + 's \u00bb') + '   ' + formatTime(time) + (duration ? ' / ' + formatTime(duration) : '');
    el.style.opacity = '1';
    clearTimeout(window.__dsTvSeekIndicatorTimer);
    window.__dsTvSeekIndicatorTimer = setTimeout(() => { el.style.opacity = '0'; }, 1200);
  };

  window.__dsTvSeek = function (delta) {
    if (!location.href.includes('/watch') || !delta) return false;
    const v = document.querySelector('.ds-watch-page video') || document.querySelector('video');
    if (v) {
      const end = isFinite(v.duration) ? v.duration : Infinity;
      const target = Math.max(0, Math.min(end - 0.5, (v.currentTime || 0) + delta));
      v.currentTime = target;
      showSeekIndicator(delta, target, isFinite(v.duration) ? v.duration : 0);
      return true;
    }
    const yt = window.__dsTvYoutubeTime;
    if (!yt || typeof yt.time !== 'number') return false;
    const now = yt.time + (yt.playing ? (Date.now() - yt.at) / 1000 : 0);
    const target = Math.max(0, yt.duration ? Math.min(yt.duration - 0.5, now + delta) : now + delta);
    if (!window.__dsTvYoutubeCommand('seekTo', [target, true])) return false;
    window.__dsTvYoutubeTime = { ...yt, time: target, at: Date.now() };
    showSeekIndicator(delta, target, yt.duration);
    return true;
  };

  // Left/right while watching fullscreen with the controls hidden skip back/forward; with the
  // controls showing they move between the controls as before.
  window.__dsTvFullscreenSeek = function (delta) {
    if (playerControlsVisible()) return false;
    window.__dsTvSeek(delta);
    return true;
  };

  const playerControlsVisible = () => {
    const visible = (el) => { if (!el) return false; const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 20 && r.height > 20 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0'; };
    return [...document.querySelectorAll('.ds-tv-player-controls.__ds-tv-reveal,.ds-tv-player-controls.__ds-tv-selection-active,.ds-shaka-player.__ds-tv-reveal-player-controls')].some(visible);
  };

  window.__dsTvHideVisiblePlayerControls = function () {
    if (!playerControlsVisible()) return false;
    document.querySelectorAll('.ds-tv-player-controls').forEach((el) => el.classList.remove('__ds-tv-reveal', '__ds-tv-selection-active'));
    document.querySelectorAll('.ds-shaka-player').forEach((el) => el.classList.remove('__ds-tv-reveal-player-controls'));
    return true;
  };

  // OK while watching full screen with the controls hidden toggles play/pause, like other TV
  // video apps, and shows the controls with Play/Pause selected. While the controls are showing,
  // OK falls through (returns false) and activates whichever control is selected.
  window.__dsTvFullscreenConfirm = function () {
    if (playerControlsVisible()) return false;
    const button = document.querySelector('.embed-responsive > .ds-tv-player-controls [data-ds-tv-player-action="play-pause"]') || document.querySelector('[data-ds-tv-player-action="play-pause"]');
    if (!window.__dsTvSetPlayback('toggle')) return false;
    if (button) {
      document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected'));
      window.__dsTvSelected = button; button.classList.add('__ds-tv-selected');
      button.closest('.ds-tv-player-controls')?.classList.add('__ds-tv-selection-active');
      button.focus && button.focus({ preventScroll: true });
    }
    if (window.__dsTvRevealPlayerControls) window.__dsTvRevealPlayerControls(button);
    return true;
  };

  // After Back from a video to the Browse page it was opened from, select that video's card.
  window.__dsTvSelectCardFor = function (videoId) {
    if (!videoId || !location.pathname.includes('/browse')) return false;
    const card = window.__dsTvBrowseCards.all().find((el) => {
      const link = window.__dsTvBrowseCards.link(el);
      try { return link && new URL(link.href, location.href).searchParams.get('id') === videoId; } catch (e) { return false; }
    });
    if (!card) return false;
    document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected'));
    window.__dsTvSelected = card;
    card.classList.add('__ds-tv-selected');
    card.scrollIntoView && card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const r = card.getBoundingClientRect();
    window.__dsTvPointerX = window.__dsTvPreferredX = r.left + r.width / 2;
    window.__dsTvPointerY = window.__dsTvPreferredY = r.top + r.height / 2;
    return true;
  };

  window.__dsTvReturnToBrowse = function () {
    const videoId = new URLSearchParams(location.search).get('id');
    window.__dsTvSelected && window.__dsTvSelected.classList.remove('__ds-tv-selected');
    window.__dsTvSelected = null;
    history.back();
    let tries = 0;
    const select = () => { if (!window.__dsTvSelectCardFor(videoId) && ++tries < 40) setTimeout(select, 100); };
    setTimeout(select, 100);
    return true;
  };

  window.__dsTvSpatialNavigate = function (direction) {
    const interactive = 'a[href],button,[role="button"],[onclick],input:not([type="hidden"]),textarea,select,video,[tabindex]:not([tabindex="-1"])';
    // After a click, MainActivity asks for the nearest popup item. If that click focused a text
    // field (e.g. the login email), moving focus away would close the on-screen keyboard.
    const active = document.activeElement;
    if (direction === 'nearest' && !window.__dsTvPendingElement && active && active.matches && active.matches('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]),textarea,[contenteditable=""],[contenteditable="true"]')) {
      document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected'));
      window.__dsTvSelected = active;
      return '';
    }
    // Range filters such as Duration and Difficulty use sliders with two handles: Up and Down
    // choose a handle through the popup order, Left and Right move the selected one.
    // Based on the filter sliders in TomNaber's fork.
    const slider = window.__dsTvSelected;
    if ((direction === 'left' || direction === 'right') && slider && document.contains(slider) && slider.getAttribute && slider.getAttribute('role') === 'slider') {
      const key = direction === 'left' ? 'ArrowLeft' : 'ArrowRight';
      slider.focus && slider.focus({ preventScroll: true });
      slider.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, keyCode: direction === 'left' ? 37 : 39, bubbles: true, cancelable: true }));
      slider.dispatchEvent(new KeyboardEvent('keyup', { key, code: key, keyCode: direction === 'left' ? 37 : 39, bubbles: true, cancelable: true }));
      const r = slider.getBoundingClientRect();
      return Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2) + ',' + innerWidth + ',' + innerHeight;
    }
    const selStyleId = 'ds-tv-selection-style';
    if (!document.getElementById(selStyleId)) { const ss = document.createElement('style'); ss.id = selStyleId; ss.textContent = '.__ds-tv-selected{outline:5px solid #00d084!important;outline-offset:5px!important;box-shadow:0 0 0 9px rgba(0,208,132,.28)!important;border-radius:10px!important;}'; document.head.appendChild(ss); }
    // Layout snapshots live for one key action only; scrolling starts a new snapshot.
    const rectangles = new Map();
    const styles = new Map();
    const rect = (el) => {
      if (!rectangles.has(el)) rectangles.set(el, el.getBoundingClientRect());
      return rectangles.get(el);
    };
    const computedStyle = (el) => {
      if (!styles.has(el)) styles.set(el, getComputedStyle(el));
      return styles.get(el);
    };
    const isVisible = (el) => { const r = rect(el); const cs = computedStyle(el); return r.width > 24 && r.height > 24 && r.bottom > 8 && r.right > 8 && r.top < innerHeight - 8 && r.left < innerWidth - 8 && cs.visibility !== 'hidden' && cs.display !== 'none' && cs.opacity !== '0'; };
    const fullyVisible = (el) => { const r = rect(el); return r.top >= 155 && r.bottom <= innerHeight - 12 && r.left >= 0 && r.right <= innerWidth; };
    const center = (el) => { const r = rect(el); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
    const clickable = (el) => { const videoLink = window.__dsTvBrowseCards.link(el); if (videoLink) return videoLink; if (el.matches && el.matches(interactive)) return el; const inner = el.querySelector && el.querySelector(interactive); if (inner) return inner; return el.closest && el.closest(interactive) || el; };
    window.__dsTvClickTarget = clickable;
    const menuRoot = document.querySelector('.ds-sidebar-area') || document.querySelector('nav,aside,[role="navigation"]') || document.body;
    const blockedByMenu = (el) => { const p = center(el); const top = document.elementFromPoint(p.x, p.y); return top && top.closest && top.closest('nav,aside,[role="navigation"],header') && !el.contains(top); };
    const allVideos = window.__dsTvBrowseCards.all();
    const videoItems = allVideos.filter((el) => isVisible(el) && !blockedByMenu(el)).sort((a, b) => { const ar = rect(a); const br = rect(b); return ar.top - br.top || ar.left - br.left; });
    const watchRoot = document.querySelector('.ds-watch-page');
    const watchSelector = '[data-ds-tv-player-action],.ds-video-settings-menu__option';
    const labelOf = (el) => (((el && el.getAttribute && el.getAttribute('aria-label')) || (el && el.title) || (el && el.innerText) || (el && el.textContent) || '') + '').trim();
    const playerControlVisible = (el) => { const r = rect(el); const cs = computedStyle(el); return r.width > 20 && r.height > 20 && r.bottom > 8 && r.right > 8 && r.top < innerHeight - 8 && r.left < innerWidth - 8 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const isWantedPlayerControl = (el) => { const label = labelOf(el); return !!(el.matches && el.matches('[data-ds-tv-player-action],.shaka-play-button,.shaka-video-settings-button,.shaka-fullscreen-button,.ds-video-settings-menu__option')) || /^(play\/pause|play|pause|video settings|settings|quality|full screen|fullscreen)$/i.test(label) || /\b(quality|resolution)\b/i.test(label) || /^(auto|1080p?|720p?|480p?|360p?|240p?)$/i.test(label); };
    const isBlockedPlayerControl = (el) => { const label = labelOf(el); return !!(el.matches && el.matches('.shaka-skip-button,.shaka-mute-button,.shaka-current-time,.shaka-volume-bar,.shaka-seek-bar')) || /\b(next video|skip|mute|volume|share|download|comments?)\b/i.test(label); };
    const watchItems = watchRoot ? [...new Set([...watchRoot.querySelectorAll(watchSelector)].map(clickable))].filter((el) => playerControlVisible(el) && isWantedPlayerControl(el) && !isBlockedPlayerControl(el) && !el.closest('.ds-sidebar-area')).sort((a, b) => { const ar = rect(a); const br = rect(b); return ar.top - br.top || ar.left - br.left; }) : [];
    const toolbarRoot = document.querySelector('.ds-browse-toolbar');
    const browseToolbarItems = toolbarRoot ? [...new Set([...toolbarRoot.querySelectorAll('button,[role="button"],a[href],input:not([type="hidden"]),[tabindex]:not([tabindex="-1"])')].map(clickable))].filter(isVisible).sort((a, b) => rect(a).left - rect(b).left) : [];
    // The site's top bar holds Log in / Sign up (when logged out) and the profile link.
    const topbarRoot = document.querySelector('.ds-top-navbar,header[class*="topNavbar"]');
    const topbarItems = topbarRoot ? [...new Set([...topbarRoot.querySelectorAll('button,[role="button"],a[href]')].map(clickable))].filter((el) => isVisible(el) && !el.closest('.ds-sidebar-area') && !browseToolbarItems.includes(el)).sort((a, b) => rect(a).left - rect(b).left) : [];
    const toolbarItems = [...browseToolbarItems, ...topbarItems];
    const menuItems = [...new Set([...menuRoot.querySelectorAll('a[href],button,[role="button"],[tabindex]:not([tabindex="-1"])')].map(clickable))].filter(isVisible).sort((a, b) => rect(a).top - rect(b).top);
    const popupRoots = [...document.querySelectorAll('.dropdown-menu.show,.ds-form-dropdown__menu.show,[role="listbox"],[role="menu"],[role="dialog"],.ds-select-menu,.ds-popover,[class*="popover"],.ds-video-settings-menu,.ds-tv-player-quality-menu.show')].filter((el) => isVisible(el) && !el.closest('.ds-sidebar-area') && !el.classList.contains('ds-browse-menu'));
    const popupRoot = popupRoots.sort((a, b) => rect(b).width * rect(b).height - rect(a).width * rect(a).height)[0];
    const popupItems = popupRoot ? [...new Set([...popupRoot.querySelectorAll('[data-ds-tv-player-action],.dropdown-item,.ds-form-dropdown__item,.ds-video-settings-menu__option,button,a[role="button"],[role="button"],[role="option"],[role="menuitem"],a[href],label,input:not([type="hidden"]),textarea,select,[tabindex]:not([tabindex="-1"])')].map((el) => el.classList && el.classList.contains('dropdown-item') ? el : clickable(el)))].filter(isVisible).sort((a, b) => { const ar = rect(a); const br = rect(b); return ar.top - br.top || ar.left - br.left; }) : [];
    // Profile, Series, Library, Progress and Premium have ordinary controls in main, some of them
    // below the fold. Only the active slide of a carousel takes part.
    // Based on the page navigation in TomNaber's fork.
    const rendered = (el) => { const r = rect(el); const cs = computedStyle(el); return r.width > 8 && r.height > 8 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
    const pageMain = !popupRoot && !toolbarRoot && !watchRoot && !allVideos.length && document.querySelector('main,[role="main"]');
    const pageItems = pageMain ? [...pageMain.querySelectorAll('a[href],button,input:not([type="hidden"]),textarea,select,[role="button"],[role="switch"],[role="tab"],[role="checkbox"]')]
      .filter((el) => !el.closest('[aria-hidden="true"],[inert],.slick-slide:not(.slick-active),[aria-disabled="true"]') && !toolbarItems.includes(el) && !menuItems.includes(el) && rendered(el))
      .sort((a, b) => rect(a).top - rect(b).top || rect(a).left - rect(b).left) : [];
    const pageStart = pageItems.find(isVisible) || pageItems[0];
    const watchMenuItem = menuItems.find((el) => el.matches && el.matches('.ds-sidebar__links-link--watch')) || menuItems.find((el) => /\bwatch\b/i.test((el.textContent || '').trim())) || menuItems[0];
    const menuStartItem = watchMenuItem || menuItems[0];
    let current = window.__dsTvSelected;
    let currentIsPopup = !!(current && popupItems.includes(current));
    let currentIsMenu = !!(current && menuItems.includes(current));
    let currentIsToolbar = !!(current && toolbarItems.includes(current));
    let currentIsVideo = !!(current && videoItems.includes(current));
    let currentIsWatch = !!(current && watchItems.includes(current));
    let items = popupItems.length ? popupItems : (currentIsMenu && direction !== 'right' ? menuItems : (watchItems.length && !videoItems.length ? watchItems : (currentIsToolbar ? toolbarItems : videoItems)));
    if (direction === 'left' && currentIsVideo && !popupItems.length) {
      const c = center(current); const leftVideos = videoItems.filter((el) => center(el).x < c.x - 10);
      items = leftVideos.length ? videoItems : (menuStartItem ? [menuStartItem] : menuItems);
    }
    if (direction === 'left' && currentIsWatch && menuStartItem && !popupItems.length) { items = [menuStartItem]; }
    if (direction === 'right' && currentIsMenu && !popupItems.length) { items = watchItems.length && !videoItems.length ? watchItems : videoItems; }
    if (!items.length) { items = [...videoItems, ...pageItems, ...toolbarItems, ...menuItems]; }
    if (!items.length && watchItems.length) { items = watchItems; }
    if (!items.length) return '';
    if (!current || !document.contains(current) || !(isVisible(current) || pageItems.includes(current))) { current = document.activeElement && isVisible(document.activeElement) ? document.activeElement : null; }
    let origin = current ? center(current) : { x: window.__dsTvPreferredX || innerWidth / 2, y: window.__dsTvPreferredY || innerHeight / 2 };
    let next = null;
    const videoCenters = videoItems.map((el) => ({ el, c: center(el), r: rect(el) }));
    const watchCenters = watchItems.map((el) => ({ el, c: center(el), r: rect(el) }));
    const toolbarCenters = toolbarItems.map((el) => ({ el, c: center(el), r: rect(el) }));
    const popupCenters = popupItems.map((el) => ({ el, c: center(el), r: rect(el) }));
    const selectNearest = (pool, x, y) => pool.map((item) => ({ item, score: Math.abs(item.c.x - x) * 2 + Math.abs(item.c.y - y) })).sort((a, b) => a.score - b.score)[0]?.item?.el;
    // A page load after Back through history keeps the card that was selected on return.
    if (direction === 'first') { next = currentIsVideo && isVisible(current) ? current : (videoItems[0] || watchItems[0] || items[0]); }
    else if (direction === 'nearest' && window.__dsTvPendingElement && document.contains(window.__dsTvPendingElement) && isVisible(window.__dsTvPendingElement)) { next = window.__dsTvPendingElement; window.__dsTvPendingElement = null; }
    else if (popupItems.length) {
      const popupToggle = popupRoot.closest('.embed-responsive')?.querySelector('[data-ds-tv-player-action="quality"]') || popupRoot.closest('.dropdown,.ds-form-dropdown')?.querySelector('button,.dropdown-toggle,[role="button"]');
      if (direction === 'left' && popupRoot.classList.contains('ds-tv-player-quality-menu') && currentIsPopup) { next = popupToggle || current; }
      else if (direction === 'nearest' || !currentIsPopup) { next = selectNearest(popupCenters, window.__dsTvPointerX || origin.x, window.__dsTvPointerY || origin.y) || popupItems[0]; }
      else if (direction === 'up' || direction === 'down') { const index = Math.max(0, popupItems.indexOf(current)); const nextIndex = Math.max(0, Math.min(popupItems.length - 1, index + (direction === 'down' ? 1 : -1))); next = popupItems[nextIndex]; }
      else { const candidates = popupCenters.filter((item) => item.el !== current).filter((item) => direction === 'left' ? item.c.x < origin.x - 10 : item.c.x > origin.x + 10); next = selectNearest(candidates, origin.x, origin.y) || current; }
    }
    else if (currentIsMenu) {
      if (direction === 'right') { next = watchItems.length && !videoItems.length ? watchItems[0] : (videoItems[0] || pageStart); }
      else if (direction === 'up' || direction === 'down') { const index = Math.max(0, menuItems.indexOf(current)); const nextIndex = Math.max(0, Math.min(menuItems.length - 1, index + (direction === 'down' ? 1 : -1))); next = menuItems[nextIndex]; }
      else { next = current; }
    }
    else if (watchItems.length && !videoItems.length) {
      const index = Math.max(0, watchItems.indexOf(current));
      if (direction === 'left' && menuStartItem) { next = menuStartItem; }
      else if (direction === 'up' || direction === 'down') { const nextIndex = Math.max(0, Math.min(watchItems.length - 1, index + (direction === 'down' ? 1 : -1))); next = watchItems[nextIndex]; }
      else { const candidates = watchCenters.filter((item) => item.el !== current).filter((item) => { const dx = item.c.x - origin.x; return direction === 'left' ? dx < -10 : dx > 10; }); next = selectNearest(candidates, origin.x, origin.y) || current; }
      if (next && !fullyVisible(next) && !watchItems.includes(next)) { window.__dsTvPendingElement = next; const p = center(next); window.__dsTvPreferredX = p.x; window.__dsTvPreferredY = p.y; window.__dsTvSelected = null; document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected')); next.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'auto' }); return 'SCROLLED'; }
    }
    else if (pageItems.length && !currentIsToolbar) {
      if (!pageItems.includes(current) || direction === 'nearest') {
        next = pageStart;
      } else {
        const horizontal = direction === 'left' || direction === 'right';
        const sign = direction === 'left' || direction === 'up' ? -1 : 1;
        let best = Infinity;
        for (const el of pageItems) {
          const point = center(el);
          const dx = point.x - origin.x;
          const dy = point.y - origin.y;
          const distance = sign * (horizontal ? dx : dy);
          if (distance <= 8) continue;
          // Left/right stay on the current row; up/down prefer the nearest row.
          if (horizontal && Math.abs(dy) > 42) continue;
          if (!horizontal && (point.x < 0 || point.x > innerWidth)) continue;
          const score = distance + (horizontal ? Math.abs(dy) * 2 : Math.abs(dx) * 0.25);
          if (score < best) { best = score; next = el; }
        }
        if (!next && direction === 'left') next = menuItems.find((el) => el.getAttribute && el.getAttribute('aria-current') === 'page') || menuStartItem;
        if (!next && direction === 'up') next = topbarItems[0] || current;
        if (!next) next = current;
      }
    }
    else if (direction === 'nearest') { next = selectNearest(videoCenters.length ? videoCenters : items.map((el) => ({ el, c: center(el) })), window.__dsTvPreferredX || origin.x, window.__dsTvPreferredY || origin.y); }
    else if (direction === 'down' && currentIsToolbar && topbarItems.includes(current) && browseToolbarItems.length) { next = selectNearest(browseToolbarItems.map((el) => ({ el, c: center(el) })), origin.x, rect(browseToolbarItems[0]).top); }
    else if (direction === 'up' && currentIsToolbar && !topbarItems.includes(current) && topbarItems.length) { next = selectNearest(topbarItems.map((el) => ({ el, c: center(el) })), origin.x, 0); }
    else if (direction === 'down' && currentIsToolbar) { next = selectNearest(videoCenters, window.__dsTvPreferredX || origin.x, innerHeight / 2); }
    else if ((direction === 'up' || direction === 'down') && currentIsVideo) {
      const sign = direction === 'down' ? 1 : -1;
      const rows = [...new Set(videoCenters.map((item) => Math.round(item.r.top)))].sort((a, b) => a - b);
      const currentTop = rect(current).top;
      const currentRow = rows.reduce((best, row) => Math.abs(row - currentTop) < Math.abs(best - currentTop) ? row : best, rows[0]);
      const targetRow = direction === 'down' ? rows.find((row) => row > currentRow + 30) : [...rows].reverse().find((row) => row < currentRow - 30);
      if (targetRow !== undefined) {
        const rowItems = videoCenters.filter((item) => Math.abs(item.r.top - targetRow) < 35);
        next = selectNearest(rowItems, window.__dsTvPreferredX || origin.x, targetRow);
        if (next && !fullyVisible(next)) { const nr = rect(next); const cr = rect(current); window.__dsTvPendingElement = next; window.__dsTvPreferredX = center(next).x; window.__dsTvPreferredY = origin.y; window.__dsTvSelected = null; document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected')); window.scrollBy({ top: nr.top - cr.top, left: 0, behavior: 'auto' }); return 'SCROLLED'; }
      }
      if (!next && direction === 'up' && toolbarCenters.length) { const browseCenters = toolbarCenters.filter((item) => browseToolbarItems.includes(item.el)); next = selectNearest(browseCenters.length ? browseCenters : toolbarCenters, window.__dsTvPreferredX || origin.x, 0); }
      if (!next) { const rowStep = Math.max(240, Math.min(330, Math.abs((rows[1] || origin.y + 272) - rows[0]) || 272)); window.__dsTvPreferredX = origin.x; window.__dsTvPreferredY = origin.y; window.__dsTvSelected = null; document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected')); window.scrollBy({ top: sign * rowStep, left: 0, behavior: 'auto' }); return 'SCROLLED'; }
    } else {
      const candidates = items.filter((el) => el !== current).map((el) => ({ el, c: center(el) })).filter((item) => { const dx = item.c.x - origin.x; const dy = item.c.y - origin.y; return direction === 'left' ? dx < -10 : direction === 'right' ? dx > 10 : direction === 'up' ? dy < -10 : dy > 10; });
      const scored = candidates.map((item) => { const dx = item.c.x - origin.x; const dy = item.c.y - origin.y; const horizontal = direction === 'left' || direction === 'right'; const primary = horizontal ? Math.abs(dx) : Math.abs(dy); const secondary = horizontal ? Math.abs(dy) : Math.abs(dx); const rowPenalty = horizontal && secondary > 80 ? 2000 : 0; const colPenalty = !horizontal && secondary > 150 ? 700 : 0; return { el: item.el, c: item.c, score: primary + secondary * 4 + rowPenalty + colPenalty }; }).sort((a, b) => a.score - b.score);
      next = scored[0] && scored[0].el;
    }
    if (!next) { return current ? (Math.round(origin.x) + ',' + Math.round(origin.y) + ',' + innerWidth + ',' + innerHeight) : ''; }
    document.querySelectorAll('.ds-tv-player-controls.__ds-tv-selection-active').forEach((el) => el.classList.remove('__ds-tv-selection-active'));
    document.querySelectorAll('.__ds-tv-selected').forEach((el) => el.classList.remove('__ds-tv-selected'));
    window.__dsTvSelected = next; next.classList.add('__ds-tv-selected');
    next.closest && next.closest('.ds-tv-player-controls')?.classList.add('__ds-tv-selection-active');
    if (pageItems.includes(next)) {
      // Bring page controls below the fold or behind the fixed header into view.
      const behindHeader = rect(next).top < (topbarRoot ? rect(topbarRoot).bottom : 0);
      next.scrollIntoView && next.scrollIntoView({ block: behindHeader ? 'center' : 'nearest', inline: 'nearest', behavior: 'instant' });
      rectangles.delete(next);
    }
    const p = center(next); window.__dsTvPointerX = p.x; window.__dsTvPointerY = p.y;
    window.__dsTvPreferredX = p.x; window.__dsTvPreferredY = p.y;
    next.focus && next.focus({ preventScroll: true });
    if (window.__dsTvRevealPlayerControls && (next.closest && next.closest('.ds-shaka-player,.ds-video-section__embed,.embed-responsive') || watchItems.includes(next))) { window.__dsTvRevealPlayerControls(next); }
    return Math.round(p.x) + ',' + Math.round(p.y) + ',' + innerWidth + ',' + innerHeight;
  };
})();
