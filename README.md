# Dreaming Spanish TV

This is an unofficial, independent community project. It is not affiliated with,
endorsed by, or sponsored by Dreaming Spanish or Dreaming. All third-party names
and trademarks belong to their respective owners. Using this app requires your
own access to the Dreaming Spanish service.

Dreaming Spanish TV is a small Android TV app that opens the Dreaming Spanish web app in a fullscreen native `WebView`.

It starts at the video library of the language your Dreaming account uses, for example:

```text
https://app.dreaming.com/spanish/browse?sort=easy&hide-watched=true
```

Dreaming French works too: the website decides the language from your subscription and its own language menu, and the app follows it.

To install, download `dreaming-spanish-tv-<version>.apk` from the [latest release](https://github.com/bodiug/dreamingspanish/releases/latest) and sideload it on your Android TV device (see [Install On Android TV](#install-on-android-tv)). Releases from v1.0.10 on are signed with one fixed key, so later versions install over it and keep your login. Coming from v1.0.9 or earlier, uninstall the app once first.

The app is built for TV remote navigation. It forces a desktop-style viewport, keeps the left menu visible, makes video cards easier to select, hides distracting watch-page sections, and adds TV-friendly controls for fullscreen playback, pause/play, quality selection, refresh, autoplay settings, and session reset.

This app was built with AI assistance.

The source code is available under the [MIT License](LICENSE). This license does
not grant rights to Dreaming Spanish's content, branding, or service.

## Features

- Android TV launcher support with app icon and banner.
- Fullscreen WebView for the Dreaming Spanish website.
- Follows the website's language: Spanish, or French when your account uses Dreaming French.
- Remembers the last Browse sort and filters per language and starts there. Search text is not kept; Reset session restores Easy with watched videos hidden.
- Persistent Dreaming Spanish login through WebView cookies/storage. Log in and Sign up are reachable with the remote, and the on-screen keyboard stays open in text fields.
- Fresh HTML, and same-origin data requests that are always revalidated with the server, so unchanged data such as the video catalogue is not downloaded again. Static assets use the normal HTTP cache. Login and settings remain stored.
- Persisted website video queries are cleared before startup so the library loads fresh data instead of showing an old list first. Other stored data, including pending watch updates, is preserved.
- Desktop viewport on TV to avoid the mobile layout.
- Remote-friendly selection navigation for video cards, toolbar filters, menus, and watch-page controls.
- Optional mouse-pointer navigation mode.
- Watch-page cleanup that focuses on the video and description.
- Support for both Dreaming Spanish/Shaka videos and embedded YouTube videos. When a video has its own hosted source, the app uses it instead of the YouTube embed, which stalls or restarts in the Android TV WebView.
- A quality menu that lists only the qualities the playing source offers.
- TV fullscreen mode for video playback, with OK to pause or resume and 10-second skips with the remote.
- Cancel the next-video countdown with OK or Back.
- Website autoplay toggle.
- Auto fullscreen toggle.
- Page refresh and session reset from the in-app settings menu.
- Light or dark theme from the website's own setting, or the system theme by default.
- Less processor work on TV hardware: the website's data cache is not copied to other tabs (the app has none), and the 3 MB video catalogue is not saved in the website's local database.

## Remote Control

Default navigation mode is selection-based:

- `DPAD left/right/up/down`: move the current selection.
- `OK` / `Enter`: activate the selected item.
- In the Duration and Difficulty filters, `Up`/`Down` choose a range handle and `Left`/`Right` move it.
- `Back`: close an open menu or player controls, exit fullscreen, or return to Browse. From a video, Series, Library or Progress it returns to the already loaded Browse page with the watched video selected; otherwise it loads the start page. On the start page, close the app.
- Long press `Back`: open the app settings menu.
- `Channel up/down` or `Page up/down`: scroll the page.
- Media rewind and fast-forward keys: skip 10 seconds while watching; elsewhere they scroll the page.
- Media play/pause keys: toggle video playback when supported by the current player.

### While watching fullscreen

- `OK` with the player controls hidden pauses or resumes and shows the controls with Play/Pause selected. With the controls showing, `OK` activates the selected control.
- `Left`/`Right` with the controls hidden skip 10 seconds back or forward, with a short position readout. With the controls showing, they move between the controls. `Back` hides the controls.
- The control bar has -10s, Play/Pause, +10s, Quality and Fullscreen. The quality menu lists only the qualities the playing source offers.
- When a video ends and the next-video countdown appears, Cancel is selected: `OK` or `Back` cancels the next video.

On Series, Library, Progress, Profile and other pages without video cards, press Right from the sidebar to enter the page and move between its controls; Left from the page edge returns to the sidebar.

On browse pages, the app prefers selecting video cards and avoids most surrounding buttons. On watch pages, the selectable player controls are limited to the app's control bar where possible.

## Settings Menu

Open the settings menu with a long press on `Back`.

Available settings:

- `Navigation`: switch between selection mode and mouse-pointer mode.
- `Website autoplay`: enable or disable Dreaming Spanish autoplay for the next video.
- The autoplay choice is saved using the website's own setting before startup and synchronized with its switch when a watch page opens.
- `Auto fullscreen`: enable or disable automatic TV fullscreen after selecting a video.
- `Refresh page`: reload the current Dreaming Spanish page.
- `Reset session`: clear WebView cookies, cache, local storage, session storage, history and the saved Browse filters, and reload the start page.
- `Exit`: stop playback and close the app.

## Build Requirements

- Android Studio or a local Android SDK.
- JDK compatible with the Android Gradle Plugin.
- Android SDK platform for `compileSdk 37`.
- ADB if you want to install from the command line.

This project uses the Gradle wrapper included in the repository.

## Debug Build

From the repository root:

```sh
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
ANDROID_HOME="$HOME/Library/Android/sdk" \
./gradlew assembleDebug
```

The debug APK is written to:

```text
app/build/outputs/apk/debug/app-debug.apk
```

## Install On Android TV

Connect to the device with ADB, then install the debug APK:

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

For a network-connected Android TV device:

```sh
adb connect <device-ip>:5555
adb -s <device-ip>:5555 install -r app/build/outputs/apk/debug/app-debug.apk
```

Start the app from the Android TV launcher, or from ADB:

```sh
adb shell monkey -p com.bodiug.dreamingspanish -c android.intent.category.LEANBACK_LAUNCHER 1
```

## Clean Build Output

```sh
./gradlew clean
```

Generated Gradle files, APKs, local SDK paths, and build outputs are ignored by Git.

## Release Builds

Published releases are signed with one fixed release key, so a new version installs over the previous one. The key never goes into Git: the release workflow decodes it from the repository secrets `RELEASE_KEYSTORE_BASE64`, `RELEASE_KEYSTORE_PASSWORD` and `RELEASE_KEY_ALIAS`, and `app/build.gradle` reads it from the `RELEASE_KEYSTORE_FILE`, `RELEASE_KEYSTORE_PASSWORD` and `RELEASE_KEY_ALIAS` environment variables. Without them, `./gradlew assembleRelease` builds an unsigned APK. Keep a backup of the keystore and its password: without them, updates can no longer be installed over existing installations.

Release builds are not debuggable, so WebView remote debugging needs a debug build. Debug builds use your local debug key, so a debug build cannot be installed over a release installation or the other way around without uninstalling first, which removes the login.

## Continuous Integration and Releases

Every push and pull request runs `.github/workflows/ci.yml`, which runs the
behavior regression tests, builds the debug APK, and runs Android Lint.

Pushing a version tag (`vX.Y.Z`) runs `.github/workflows/release.yml`, which
runs the tests and Android Lint, builds the signed release APK, and publishes a
GitHub Release with it attached as `dreaming-spanish-tv-vX.Y.Z.apk`. Changes are collected under `## Unreleased` in
[`CHANGELOG.md`](CHANGELOG.md). Before tagging, update the app version and rename
that section to the version; the workflow uses it as the release notes:

```sh
git tag v1.0.0
git push origin v1.0.0
```

## Development Notes

`MainActivity.java` is the orchestrator: Activity lifecycle, `WebView` setup, and remote key handling. The other TV behavior lives in dedicated classes:

- `TvWebScripts.java`: loads and caches the injected JS, and builds the small calls into it.
- `SettingsOverlay.java`: the in-app settings menu UI and its options.
- `DesktopHtmlInterceptor.java`: loads the website's HTML for the main frame with the desktop user agent and serves the app's startup scripts.
- `WebsiteHtmlPatch.java`: patches that HTML (desktop viewport, startup scripts, entry module preload). The website's Content Security Policy blocks inline scripts, so the startup scripts are served as files under `/_dreamingspanish_tv/` on the website's own origin, also through the website's service worker.
- `WebsiteLanguage.java`: the website language library the start page follows.
- `BrowsePage.java`: the start page, with the last Browse sort and filters per language.
- `DesktopUserAgent.java`: a desktop Linux user agent with the Chrome version of the installed WebView.
- `AutoFullscreenRequest.java`: scopes automatic fullscreen retries to the selected video and invalidates cancelled requests.
- `CursorView.java`: the on-screen pointer used in mouse mode.

The CSS and JavaScript injected into Dreaming Spanish pages after load — to adapt layout, navigation, playback controls, fullscreen behavior, autoplay handling, and menu focus for Android TV — lives in `app/src/main/assets/js/`:

- `ds-tv-core.js`: layout CSS, the shared player-controls overlay (play/pause, 10-second skips, quality, fullscreen), the next-video countdown, Back to the loaded Browse page, and D-pad spatial navigation on Browse, watch and other pages, popups and range filters.
- `ds-tv-playback-state.js`: tracks playback per page and player so only a video that has played can trigger automatic fullscreen exit.
- `ds-tv-focus.js`: focus styling and initial tab order.
- `ds-tv-autoplay.js`: the website autoplay toggle.
- `ds-tv-network.js`: runs before the website's own scripts. It revalidates website data while allowing static asset caching, prefers hosted video sources over YouTube embeds, records the qualities of the playing source, skips the website's tab sync posts and keeps the video catalogue out of its IndexedDB cache.

Navigation reuses layout measurements only within a single remote-key action. Player controls update in batches when relevant elements change. Autoplay reuses the active switch, and automatic fullscreen checks player readiness instead of waiting a fixed startup delay.

Run all behavior regression tests with `node --test tools/*.test.mjs` using Node.js 22 and a JDK on `PATH` or configured through `JAVA_HOME`. The suite covers playback state, player controls (pause, skips, quality, the next-video countdown), navigation (Browse, other pages, login, range filters), the network policy and website storage, the HTML patch and startup scripts, the user agent, the website language, the saved Browse page and Back through history, and fullscreen request cancellation. Run Android Lint with `./gradlew lintDebug`.

## Contributing

Issues and pull requests are welcome. Please describe the device you tested on, run `node --test tools/*.test.mjs` and `./gradlew assembleDebug lintDebug`, and add a regression test for behavior changes where possible.
