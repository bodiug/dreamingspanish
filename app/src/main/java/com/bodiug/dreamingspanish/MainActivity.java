package com.bodiug.dreamingspanish;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewConfiguration;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.CookieManager;
import android.webkit.ServiceWorkerClient;
import android.webkit.ServiceWorkerController;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebBackForwardList;
import android.webkit.WebStorage;
import android.webkit.ValueCallback;
import android.view.Gravity;
import android.widget.FrameLayout;
import android.widget.ProgressBar;
import android.window.OnBackInvokedDispatcher;
import org.json.JSONException;
import org.json.JSONTokener;

public class MainActivity extends Activity {
    private static final int SCROLL_STEP_DP = 170;
    private static final int MOUSE_STEP_DP = 34;
    private static final long CURSOR_IDLE_TIMEOUT_MS = 3000;
    private static final long VIDEO_ENDED_CHECK_INTERVAL_MS = 1000;
    private static final String PREFS_NAME = "dreaming_spanish_tv";
    private static final String PREF_WEBSITE_AUTOPLAY = "website_autoplay";
    private static final String PREF_AUTO_FULLSCREEN = "auto_fullscreen";
    private static final String PREF_LANGUAGE = "language";
    private static final String PREF_BROWSE_FILTERS = "browse_filters_";
    private static final int SEEK_SECONDS = 10;

    private WebView webView;
    private FrameLayout root;
    private CursorView cursorView;
    private SettingsOverlay settingsOverlay;
    private TvWebScripts tvWebScripts;
    private View fullScreenView;
    private WebChromeClient.CustomViewCallback fullScreenCallback;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean mouseMode;
    private boolean autoplayEnabled = true;
    private boolean autoFullscreenEnabled = true;
    private WebsiteLanguage language = WebsiteLanguage.SPANISH;
    private volatile String desktopUserAgent;
    private boolean backLongPressTriggered;
    private boolean tvFullscreenMode;
    private final AutoFullscreenRequest autoFullscreenRequest = new AutoFullscreenRequest();
    // Black cover with a spinner shown between picking a video and its automatic fullscreen,
    // so the watch page never flashes up while the player loads.
    private FrameLayout fullscreenLoadingView;
    private final Runnable autoFullscreenRunnable = this::tryAutoFullscreen;
    private int pageGeneration;
    private boolean destroyed;
    private String currentPage;
    private SharedPreferences preferences;
    private final Runnable showSettingsRunnable = () -> {
        backLongPressTriggered = true;
        showSettingsOverlay();
    };
    private final Runnable hideCursorRunnable = () -> {
        if (cursorView != null && fullScreenView == null && !settingsOverlay.isOpen()) {
            cursorView.setVisibility(View.INVISIBLE);
        }
    };
    private final Runnable videoEndedCheckRunnable = this::checkVideoEnded;
    private final SettingsOverlay.Listener settingsListener = new SettingsOverlay.Listener() {
        @Override
        public void onNavigationModeChanged(boolean enabled) {
            mouseMode = enabled;
        }

        @Override
        public void onAutoplayChanged(boolean enabled) {
            autoplayEnabled = enabled;
            preferences.edit().putBoolean(PREF_WEBSITE_AUTOPLAY, enabled).apply();
            injectAutoplaySupport();
        }

        @Override
        public void onAutoFullscreenChanged(boolean enabled) {
            autoFullscreenEnabled = enabled;
            if (!enabled) {
                cancelAutoFullscreen();
            }
            preferences.edit().putBoolean(PREF_AUTO_FULLSCREEN, enabled).apply();
        }

        @Override
        public void onRefreshRequested() {
            refreshPage();
        }

        @Override
        public void onResetRequested() {
            resetSession();
        }

        @Override
        public void onClosed() {
            if (destroyed || webView == null) return;
            webView.requestFocus();
            hideSystemUi();
            showCursorTemporarily();
        }

        @Override
        public void onExitRequested() {
            cancelAutoFullscreen();
            setVideoPlayback(false);
            finishAndRemoveTask();
        }
    };

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        requestWindowFeature(Window.FEATURE_NO_TITLE);
        if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
        preferences = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        autoplayEnabled = preferences.getBoolean(PREF_WEBSITE_AUTOPLAY, true);
        autoFullscreenEnabled = preferences.getBoolean(PREF_AUTO_FULLSCREEN, true);
        language = WebsiteLanguage.fromPath(preferences.getString(PREF_LANGUAGE, null));

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        setContentView(root);

        tvWebScripts = new TvWebScripts(this);
        settingsOverlay = new SettingsOverlay(this, root, settingsListener);

        webView = new WebView(this);
        webView.setBackgroundColor(Color.BLACK);
        webView.setVisibility(View.INVISIBLE);
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        webView.requestFocus();

        root.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        fullscreenLoadingView = new FrameLayout(this);
        fullscreenLoadingView.setBackgroundColor(Color.BLACK);
        fullscreenLoadingView.setVisibility(View.GONE);
        fullscreenLoadingView.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        fullscreenLoadingView.addView(new ProgressBar(this), new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT,
                ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.CENTER));
        root.addView(fullscreenLoadingView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        cursorView = new CursorView(this);
        cursorView.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);
        root.addView(cursorView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        root.post(() -> cursorView.centerInParent());
        root.post(this::showCursorTemporarily);

        configureWebView();
        hideSystemUi();
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBackAction);
        }

        if (savedInstanceState == null) {
            webView.loadUrl(startUrl());
        } else {
            webView.restoreState(savedInstanceState);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        webView.saveState(outState);
    }

    @Override
    protected void onResume() {
        super.onResume();
        hideSystemUi();
        webView.onResume();
        webView.requestFocus();
    }

    @Override
    protected void onPause() {
        CookieManager.getInstance().flush();
        webView.onPause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        destroyed = true;
        pageGeneration++;
        cancelAutoFullscreen();
        handler.removeCallbacksAndMessages(null);
        if (webView != null) {
            root.removeView(webView);
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private void navigateHomeOrExit() {
        cancelAutoFullscreen();
        if (fullScreenView != null) {
            exitFullScreenVideo();
        } else if (webView != null && canReturnToBrowse()) {
            // The website pushes its routes from the app's synthetic clicks, which WebView.goBack()
            // can skip, so go back through the page's own history.
            webView.evaluateJavascript(tvWebScripts.returnToBrowseCall(), null);
        } else if (webView != null && !isStartPage(webView.getUrl())) {
            pageGeneration++;
            webView.loadUrl(startUrl());
        } else {
            finish();
        }
    }

    // The website shows the language of the account's subscription and switches it from its own
    // menu, so the start page follows the language library the website last showed.
    private void followWebsiteLanguage(String url) {
        WebsiteLanguage shown = WebsiteLanguage.fromUrl(url);
        if (shown == null || shown == language) return;
        language = shown;
        preferences.edit().putString(PREF_LANGUAGE, shown.path).apply();
    }

    private boolean canReturnToBrowse() {
        WebBackForwardList history = webView.copyBackForwardList();
        int index = history.getCurrentIndex();
        return index > 0 && BrowsePage.canReturn(webView.getUrl(),
                history.getItemAtIndex(index - 1).getUrl(), startUrl(), language);
    }

    private String startUrl() {
        return BrowsePage.url(language, preferences.getString(browseFiltersPreference(language), null));
    }

    private static String browseFiltersPreference(WebsiteLanguage language) {
        return PREF_BROWSE_FILTERS + language.path;
    }

    // The start page keeps the last sort and filters used on Browse, per language.
    private void rememberBrowseFilters(String url) {
        String filters = BrowsePage.queryFromUrl(url, language);
        String key = browseFiltersPreference(language);
        if (filters == null || filters.equals(preferences.getString(key, null))) return;
        preferences.edit().putString(key, filters).apply();
    }

    private boolean isStartPage(String url) {
        return url != null && startUrl().equals(
                Uri.parse(url).buildUpon().fragment(null).build().toString());
    }

    private void handleBackAction() {
        if (settingsOverlay.isOpen()) {
            hideSettingsOverlay();
        } else if (fullScreenView != null) {
            exitFullScreenVideo();
        } else if (tvFullscreenMode) {
            closeOpenPopupOrHideControlsOrExitTvFullscreen();
        } else {
            closeOpenPopup();
        }
    }

    // Remote keys provide long-press Back; system Back uses the dispatcher above.
    @SuppressLint("GestureBackNavigation")
    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int keyCode = event.getKeyCode();

        if (keyCode == KeyEvent.KEYCODE_BACK) {
            if (fullScreenView != null) {
                if (event.getAction() == KeyEvent.ACTION_UP) {
                    handleBackAction();
                }
                return true;
            }
            if (tvFullscreenMode) {
                if (event.getAction() == KeyEvent.ACTION_UP) {
                    handleBackAction();
                }
                return true;
            }
            if (event.getAction() == KeyEvent.ACTION_DOWN) {
                if (event.getRepeatCount() == 0) {
                    backLongPressTriggered = false;
                    handler.postDelayed(showSettingsRunnable, ViewConfiguration.getLongPressTimeout());
                }
                return true;
            }
            if (event.getAction() == KeyEvent.ACTION_UP) {
                handler.removeCallbacks(showSettingsRunnable);
                if (!backLongPressTriggered) {
                    handleBackAction();
                }
                return true;
            }
        }

        if (fullScreenView != null) {
            return super.dispatchKeyEvent(event);
        }

        if (event.getAction() != KeyEvent.ACTION_DOWN) {
            return super.dispatchKeyEvent(event);
        }
        showCursorTemporarily();

        if (settingsOverlay.isOpen()) {
            return settingsOverlay.handleKey(keyCode, isConfirmKey(keyCode));
        }

        if (keyCode == KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE) {
            toggleVideoPlayback();
            return true;
        } else if (keyCode == KeyEvent.KEYCODE_MEDIA_PLAY) {
            setVideoPlayback(true);
            return true;
        } else if (keyCode == KeyEvent.KEYCODE_MEDIA_PAUSE) {
            setVideoPlayback(false);
            return true;
        }

        if (mouseMode) {
            if (keyCode == KeyEvent.KEYCODE_DPAD_LEFT) {
                moveMouse(-1, 0);
                return true;
            } else if (keyCode == KeyEvent.KEYCODE_DPAD_RIGHT) {
                moveMouse(1, 0);
                return true;
            } else if (keyCode == KeyEvent.KEYCODE_DPAD_UP) {
                moveMouse(0, -1);
                return true;
            } else if (keyCode == KeyEvent.KEYCODE_DPAD_DOWN) {
                moveMouse(0, 1);
                return true;
            } else if (isConfirmKey(keyCode)) {
                focusElementUnderCursor();
                clickElementUnderCursor();
                return true;
            }
        }

        if (keyCode == KeyEvent.KEYCODE_MEDIA_FAST_FORWARD || keyCode == KeyEvent.KEYCODE_MEDIA_REWIND) {
            int delta = keyCode == KeyEvent.KEYCODE_MEDIA_FAST_FORWARD ? SEEK_SECONDS : -SEEK_SECONDS;
            evaluatePageScript(tvWebScripts.seekCall(delta), value -> {
                if (!"true".equals(value)) scrollPage(delta > 0 ? 1 : -1);
            });
            return true;
        }

        if (keyCode == KeyEvent.KEYCODE_DPAD_LEFT) {
            if (tvFullscreenMode) seekOrNavigate(-SEEK_SECONDS, "left");
            else navigateToElement("left");
            return true;
        } else if (keyCode == KeyEvent.KEYCODE_DPAD_RIGHT) {
            if (tvFullscreenMode) seekOrNavigate(SEEK_SECONDS, "right");
            else navigateToElement("right");
            return true;
        } else if (keyCode == KeyEvent.KEYCODE_DPAD_UP) {
            navigateToElement("up");
            return true;
        } else if (keyCode == KeyEvent.KEYCODE_DPAD_DOWN) {
            navigateToElement("down");
            return true;
        } else if (isConfirmKey(keyCode)) {
            if (tvFullscreenMode) {
                confirmInTvFullscreen();
            } else {
                clickSelectedElement();
            }
            return true;
        } else if (keyCode == KeyEvent.KEYCODE_PAGE_DOWN
                || keyCode == KeyEvent.KEYCODE_CHANNEL_DOWN) {
            scrollPage(1);
            return true;
        } else if (keyCode == KeyEvent.KEYCODE_PAGE_UP
                || keyCode == KeyEvent.KEYCODE_CHANNEL_UP) {
            scrollPage(-1);
            return true;
        }
        return super.dispatchKeyEvent(event);
    }

    private boolean isConfirmKey(int keyCode) {
        return keyCode == KeyEvent.KEYCODE_DPAD_CENTER
                || keyCode == KeyEvent.KEYCODE_ENTER
                || keyCode == KeyEvent.KEYCODE_NUMPAD_ENTER
                || keyCode == KeyEvent.KEYCODE_BUTTON_A
                || keyCode == KeyEvent.KEYCODE_BUTTON_SELECT
                || keyCode == KeyEvent.KEYCODE_SPACE;
    }

    private void showSettingsOverlay() {
        if (settingsOverlay.isOpen()) {
            return;
        }
        cursorView.setVisibility(View.INVISIBLE);
        handler.removeCallbacks(hideCursorRunnable);
        settingsOverlay.show(mouseMode, autoplayEnabled, autoFullscreenEnabled);
        hideSystemUi();
    }

    private void hideSettingsOverlay() {
        settingsOverlay.hide();
    }

    private void resetSession() {
        pageGeneration++;
        cancelAutoFullscreen();
        webView.evaluateJavascript(tvWebScripts.clearStorageCall(), null);
        webView.clearCache(true);
        webView.clearHistory();
        webView.clearFormData();
        WebStorage.getInstance().deleteAllData();
        SharedPreferences.Editor editor = preferences.edit();
        for (WebsiteLanguage each : WebsiteLanguage.values()) editor.remove(browseFiltersPreference(each));
        editor.apply();
        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.removeAllCookies(value -> {
            if (destroyed) return;
            cookieManager.flush();
            webView.loadUrl(startUrl());
        });
    }

    private void refreshPage() {
        pageGeneration++;
        cancelAutoFullscreen();
        tvFullscreenMode = false;
        handler.removeCallbacks(videoEndedCheckRunnable);
        webView.reload();
    }

    private void moveMouse(int dx, int dy) {
        showCursorTemporarily();
        cursorView.moveBy(dx * dpToPx(MOUSE_STEP_DP), dy * dpToPx(MOUSE_STEP_DP));
        scrollIfNearVerticalEdge(dy);
    }

    private void toggleVideoPlayback() {
        webView.evaluateJavascript(tvWebScripts.setPlaybackCall("toggle"), null);
    }

    private void setVideoPlayback(boolean play) {
        webView.evaluateJavascript(tvWebScripts.setPlaybackCall(play ? "play" : "pause"), null);
    }

    private WebResourceResponse interceptWebsiteRequest(WebResourceRequest request) {
        if (request == null || !"GET".equalsIgnoreCase(request.getMethod())) return null;
        Uri url = request.getUrl();
        if (url == null || !"https".equals(url.getScheme()) || !"app.dreaming.com".equals(url.getHost())
                || (url.getPort() != -1 && url.getPort() != 443)) {
            return null;
        }
        String path = url.getEncodedPath();
        if (path != null && path.startsWith(WebsiteHtmlPatch.SCRIPT_PREFIX)) {
            return DesktopHtmlInterceptor.loadStartupScript(path, tvWebScripts.networkPolicyScript());
        }
        if (request.isForMainFrame()) {
            return DesktopHtmlInterceptor.loadDesktopHtml(url.toString(), desktopUserAgent,
                    preferences.getBoolean(PREF_WEBSITE_AUTOPLAY, true));
        }
        return null;
    }

    private void configureWebView() {
        WebSettings settings = webView.getSettings();
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        webView.setInitialScale(100);
        settings.setTextZoom(100);
        desktopUserAgent = DesktopUserAgent.fromWebViewUserAgent(WebSettings.getDefaultUserAgent(this));
        settings.setUserAgentString(desktopUserAgent);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        // Once the website's service worker controls the page, script requests reach the app here
        // instead of through the WebViewClient.
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebResourceRequest request) {
                return interceptWebsiteRequest(request);
            }
        });

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return false;
            }

            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                pageChanged(url);
                if (fullScreenView == null) {
                    view.setVisibility(View.INVISIBLE);
                }
                super.onPageStarted(view, url, favicon);
            }

            @Override
            public void doUpdateVisitedHistory(WebView view, String url, boolean isReload) {
                followWebsiteLanguage(url);
                rememberBrowseFilters(url);
                if (url != null && !url.equals(currentPage)) pageChanged(url);
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                WebResourceResponse response = interceptWebsiteRequest(request);
                return response != null ? response : super.shouldInterceptRequest(view, request);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (url == null || !url.contains("/watch")) {
                    tvFullscreenMode = false;
                    handler.removeCallbacks(videoEndedCheckRunnable);
                }
                injectTvLayoutSupport(() -> {
                    injectTvFocusSupport();
                    injectAutoplaySupport();
                    navigateToElement("first");
                    if (fullScreenView == null) {
                        view.setVisibility(View.VISIBLE);
                    }
                    if (autoFullscreenRequest.isPending() && url != null && url.contains("/watch")) {
                        scheduleAutoFullscreenAttempt(0);
                    }
                });
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (fullScreenView != null) {
                    callback.onCustomViewHidden();
                    return;
                }
                fullScreenView = view;
                fullScreenCallback = callback;
                cancelAutoFullscreen();
                webView.setVisibility(View.GONE);
                cursorView.setVisibility(View.GONE);
                root.addView(view, new FrameLayout.LayoutParams(
                        ViewGroup.LayoutParams.MATCH_PARENT,
                        ViewGroup.LayoutParams.MATCH_PARENT));
                hideSystemUi();
            }

            @Override
            public void onHideCustomView() {
                exitFullScreenVideo();
            }
        });
    }

    private void injectTvFocusSupport() {
        webView.evaluateJavascript(tvWebScripts.focusScript(), null);
    }

    private void injectTvLayoutSupport(Runnable afterInjected) {
        evaluatePageScript(tvWebScripts.coreScript(), value -> {
            if (afterInjected != null) {
                afterInjected.run();
            }
        });
    }

    private void injectAutoplaySupport() {
        webView.evaluateJavascript(tvWebScripts.applyAutoplayCall(autoplayEnabled), null);
    }

    private void exitFullScreenVideo() {
        if (fullScreenView == null) {
            return;
        }
        cancelAutoFullscreen();
        root.removeView(fullScreenView);
        fullScreenView = null;
        tvFullscreenMode = false;
        handler.removeCallbacks(videoEndedCheckRunnable);
        webView.setVisibility(View.VISIBLE);
        webView.evaluateJavascript(tvWebScripts.exitFullScreenVideoCleanupCall(), null);
        showCursorTemporarily();
        webView.requestFocus();
        if (fullScreenCallback != null) {
            fullScreenCallback.onCustomViewHidden();
            fullScreenCallback = null;
        }
        hideSystemUi();
    }

    private void clickElementUnderCursor() {
        evaluateElementAction(
                tvWebScripts.pointerActionCall(
                        cursorView.getCursorX(), cursorView.getCursorY(),
                        webView.getWidth(), webView.getHeight(), "click"));
    }

    private void seekOrNavigate(int seconds, String direction) {
        evaluatePageScript(tvWebScripts.fullscreenSeekCall(seconds), value -> {
            if (!"true".equals(value)) navigateToElement(direction);
        });
    }

    private void confirmInTvFullscreen() {
        evaluatePageScript(tvWebScripts.fullscreenConfirmCall(), value -> {
            if (!"true".equals(value)) clickSelectedElement();
        });
    }

    private void clickSelectedElement() {
        evaluateElementAction(tvWebScripts.selectedElementActionCall("click"));
    }

    private void evaluateElementAction(String script) {
        int generation = pageGeneration;
        webView.evaluateJavascript(script, value -> handleElementActionResult(value, generation));
    }

    private void handleElementActionResult(String value, int generation) {
        if (destroyed) return;
        try {
            value = String.valueOf(new JSONTokener(value == null ? "null" : value).nextValue());
        } catch (JSONException e) {
            return;
        }
        String targetUrl = null;
        if (value.startsWith("VIDEO_CARD|")) {
            String[] parts = value.split("\\|", 3);
            if (parts.length == 3 && !parts[1].isEmpty()) targetUrl = Uri.decode(parts[1]);
        }
        // A video click may itself have changed the page before its result arrives.
        if (generation != pageGeneration && (targetUrl == null || !targetUrl.equals(currentPage))) return;
        if (value != null && value.contains("FULLSCREEN")) {
            if (tvFullscreenMode) {
                exitTvFullscreenMode();
            } else {
                enterTvFullscreenMode();
            }
        }
        if (autoFullscreenEnabled && targetUrl != null) {
            cancelAutoFullscreen();
            autoFullscreenRequest.start(targetUrl);
            fullscreenLoadingView.setVisibility(View.VISIBLE);
            scheduleAutoFullscreenAttempt(0);
        }
        postPageAction(this::selectOpenPopupIfPresent, 180);
    }

    private void enterTvFullscreenMode() {
        cancelAutoFullscreen();
        if (webView == null) {
            return;
        }
        evaluatePageScript(tvWebScripts.enterTvFullscreenCall(), value -> {
            if ("true".equals(value)) {
                tvFullscreenMode = true;
                scheduleVideoEndedCheck();
            }
        });
    }

    private void checkVideoEnded() {
        if (!tvFullscreenMode || webView == null) {
            return;
        }
        int generation = autoFullscreenRequest.generation();
        evaluatePageScript(tvWebScripts.videoEndedCall(), value -> {
            if (!tvFullscreenMode || generation != autoFullscreenRequest.generation()) return;
            if ("true".equals(value)) {
                exitTvFullscreenMode();
            } else if (tvFullscreenMode) {
                scheduleVideoEndedCheck();
            }
        });
    }

    private void navigateToElement(String direction) {
        evaluatePageScript(tvWebScripts.spatialNavigateCall(direction), value -> {
            if ("\"SCROLLED\"".equals(value)) {
                postPageAction(() -> navigateToElement("nearest"), 120);
            } else {
                moveCursorToPagePoint(value);
            }
        });
    }

    private void scheduleAutoFullscreenAttempt(long delayMs) {
        handler.removeCallbacks(autoFullscreenRunnable);
        handler.postDelayed(autoFullscreenRunnable, delayMs);
    }

    private void tryAutoFullscreen() {
        if (!autoFullscreenEnabled || !autoFullscreenRequest.isPending() || fullScreenView != null || webView == null || destroyed) {
            return;
        }
        if (!autoFullscreenRequest.nextAttempt()) {
            cancelAutoFullscreen();
            return;
        }
        int token = autoFullscreenRequest.generation();
        webView.evaluateJavascript(tvWebScripts.enterTvFullscreenCall(autoFullscreenRequest.targetUrl()), value -> {
            if (destroyed || !autoFullscreenRequest.isCurrent(token)) return;
            if ("true".equals(value)) {
                cancelAutoFullscreen();
                tvFullscreenMode = true;
                scheduleVideoEndedCheck();
            } else {
                scheduleAutoFullscreenAttempt(150);
            }
        });
    }

    private void cancelAutoFullscreen() {
        handler.removeCallbacks(autoFullscreenRunnable);
        autoFullscreenRequest.cancel();
        if (fullscreenLoadingView != null) fullscreenLoadingView.setVisibility(View.GONE);
    }

    private void pageChanged(String url) {
        pageGeneration++;
        currentPage = url;
        autoFullscreenRequest.onNavigation(url);
        if (!autoFullscreenRequest.isPending()) {
            handler.removeCallbacks(autoFullscreenRunnable);
            fullscreenLoadingView.setVisibility(View.GONE);
        }
        else scheduleAutoFullscreenAttempt(0);
        if (tvFullscreenMode) scheduleVideoEndedCheck();
    }

    private void scheduleVideoEndedCheck() {
        handler.removeCallbacks(videoEndedCheckRunnable);
        handler.postDelayed(videoEndedCheckRunnable, VIDEO_ENDED_CHECK_INTERVAL_MS);
    }

    private void evaluatePageScript(String script, ValueCallback<String> callback) {
        if (destroyed || webView == null) return;
        int generation = pageGeneration;
        webView.evaluateJavascript(script, value -> {
            if (!destroyed && generation == pageGeneration) callback.onReceiveValue(value);
        });
    }

    private void postPageAction(Runnable action, long delayMs) {
        int generation = pageGeneration;
        handler.postDelayed(() -> {
            if (!destroyed && generation == pageGeneration) action.run();
        }, delayMs);
    }

    private void selectOpenPopupIfPresent() {
        evaluatePageScript(tvWebScripts.hasOpenPopupCall(), value -> {
            if ("true".equals(value)) {
                navigateToElement("nearest");
            }
        });
    }

    private void closeOpenPopup() {
        evaluatePageScript(tvWebScripts.closeOpenPopupCall(), value -> {
            if (!"true".equals(value)) {
                navigateHomeOrExit();
            }
        });
    }

    private void closeOpenPopupOrHideControlsOrExitTvFullscreen() {
        evaluatePageScript(tvWebScripts.closeOpenPopupCall(), value -> {
            if (!"true".equals(value)) {
                evaluatePageScript(tvWebScripts.hideVisiblePlayerControlsCall(), hidden -> {
                    if (!"true".equals(hidden)) {
                        exitTvFullscreenMode();
                    }
                });
            }
        });
    }

    private void focusElementUnderCursor() {
        evaluatePageScript(tvWebScripts.selectedElementActionCall("focus"), this::moveCursorToPagePoint);
    }

    private void exitTvFullscreenMode() {
        cancelAutoFullscreen();
        tvFullscreenMode = false;
        handler.removeCallbacks(videoEndedCheckRunnable);
        if (webView != null) {
            webView.evaluateJavascript(tvWebScripts.exitTvFullscreenCall(), null);
            webView.requestFocus();
        }
        showCursorTemporarily();
        hideSystemUi();
    }

    private void moveCursorToPagePoint(String encodedPoint) {
        if (encodedPoint == null || encodedPoint.equals("null") || encodedPoint.length() < 5) {
            return;
        }
        String point = encodedPoint;
        if (point.startsWith("\"") && point.endsWith("\"")) {
            point = point.substring(1, point.length() - 1);
        }
        String[] parts = point.split(",");
        if (parts.length != 4) {
            return;
        }
        try {
            float pageX = Float.parseFloat(parts[0]);
            float pageY = Float.parseFloat(parts[1]);
            float pageWidth = Float.parseFloat(parts[2]);
            float pageHeight = Float.parseFloat(parts[3]);
            float nativeX = pageX * webView.getWidth() / Math.max(1f, pageWidth);
            float nativeY = pageY * webView.getHeight() / Math.max(1f, pageHeight);
            showCursorTemporarily();
            cursorView.moveTo(nativeX, nativeY);
        } catch (NumberFormatException ignored) {
        }
    }

    private void showCursorTemporarily() {
        if (cursorView == null || fullScreenView != null || settingsOverlay.isOpen()) {
            return;
        }
        cursorView.setVisibility(View.VISIBLE);
        handler.removeCallbacks(hideCursorRunnable);
        handler.postDelayed(hideCursorRunnable, CURSOR_IDLE_TIMEOUT_MS);
    }

    private void scrollIfNearVerticalEdge(int direction) {
        int edge = Math.max(dpToPx(90), webView.getHeight() / 7);
        boolean nearTop = cursorView.getCursorY() <= edge;
        boolean nearBottom = cursorView.getCursorY() >= webView.getHeight() - edge;
        if ((direction < 0 && nearTop) || (direction > 0 && nearBottom)) {
            scrollBy(direction * dpToPx(SCROLL_STEP_DP));
        }
    }

    private void scrollPage(int direction) {
        scrollBy(direction * Math.max(dpToPx(320), webView.getHeight() - dpToPx(120)));
    }

    private void scrollBy(int pixels) {
        webView.evaluateJavascript("window.scrollBy({top:" + pixels + ",left:0,behavior:'smooth'});", null);
    }

    private int dpToPx(int dp) {
        return Math.round(dp * getResources().getDisplayMetrics().density);
    }

    private void hideSystemUi() {
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }
}
