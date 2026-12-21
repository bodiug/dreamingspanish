# Changelog

## Unreleased

### Fixed

- Keep YouTube embeds and the other network adjustments out even when a page loads without the app's startup scripts, which let the next video start as a YouTube embed that stalled and restarted from the beginning. Page requests made by the website's service worker are now patched too, and a failed page download is retried and logged.

## v1.0.10

### Changed

- Releases are now signed with one fixed key and published as `dreaming-spanish-tv-<version>.apk`, so later versions install over this one and keep your login and settings. Coming from v1.0.9 or earlier, uninstall the app once before installing this version.

### Added

- Adjust the Duration and Difficulty range filters with the remote: Up and Down choose a handle, Left and Right move it (based on @TomNaber's fork).
- Navigate Series, Library, Progress, Profile and other pages without video cards with the remote; Right from the sidebar enters the page and Left from its edge returns (based on @TomNaber's fork).
- Remember the last Browse sort and filters per language: the app starts there and Back returns there. Search text is not kept, and Reset session restores the defaults (based on @TomNaber's fork).
- Pause and resume with OK while watching fullscreen; the controls appear with Play/Pause selected (@maxmuji).
- Skip 10 seconds back or forward with Left/Right while watching fullscreen with the controls hidden, with the remote's rewind and fast-forward keys, or with new -10s/+10s buttons, for both the website's player and YouTube (@maxmuji).
- Cancel the next-video countdown with OK or Back; Cancel is selected as soon as the countdown appears (based on @TomNaber's fork).

### Improved

- Use less processor time: skip copying the website's data cache to other tabs, which the app does not have, and leave the 3 MB video catalogue out of the website's local database. On an NVIDIA SHIELD this saves about 1 s of processor time in the first 10 s after starting and about 9% during playback.
- Close filter popovers such as Duration and Difficulty with Back.
- Return from a video, Series, Library or Progress to the already loaded Browse page, at the same position with the watched video selected, in about 1.2 s instead of 4 s on an NVIDIA SHIELD (based on @TomNaber's fork).

## v1.0.9

### Added

- Follow the website's language: the app starts in the library the website last showed, so Dreaming French works too (#2).
- Reach the website's Log in and Sign up buttons with the remote, select text fields in popups, and keep the on-screen keyboard open in the login form (@maxmuji in #1).

### Improved

- Hide the website's current top bar in TV fullscreen.
- Update the README for current features, installation from releases and the development notes.
- Keep the website's Content Security Policy unchanged: the app's startup scripts are now served as same-origin files instead of inline scripts (approach by @TomNaber in #4).

## v1.0.8

### Improved

- Start downloading the website's main script while stored video lists are cleared at startup, instead of only afterwards.
- Revalidate website data with the server instead of always downloading it again, so an unchanged video catalogue (about 0.5 MB compressed, 3 MB uncompressed) is not transferred on every visit while the video overview stays current.

## v1.0.7

### Fixed

- Close the website's video settings menu (quality, playback speed, subtitles) with Back instead of leaving it open.
- Apply a quality chosen in the app's quality menu without showing the website's settings menu, and close that menu again instead of leaving it open.

### Improved

- Show only the qualities the playing video source offers in the app's quality menu, for example no 1080p when the website has switched to a 720p fallback source.

## v1.0.6

### Improved

- Report the Chrome version of the installed Android System WebView instead of a fixed, outdated Chrome 120 user agent.

## v1.0.5

### Fixed

- Start videos directly in the website's own player when available, instead of a YouTube embed that could stall for up to 20 seconds or fail during playback and restart the video from the beginning.

## v1.0.4

### Fixed

- Fix a blank white screen on startup after the website started enforcing a Content Security Policy that blocked the app's injected scripts.

## v1.0.3

### Fixed

- Restore remote navigation from the sidebar to video cards after the website moved playback links into nested card titles.
- Select the complete video card and activate its playback link instead of nearby options buttons, while retaining support for the previous card layout.

## v1.0.2

### Added

- Add an Exit command to stop playback and close the app from settings.
- Add regression tests and Android Lint checks to continuous integration.

### Fixed

- Apply website autoplay settings in clean sessions and when opening another video.
- Honor the automatic fullscreen setting and cancel outdated fullscreen requests.
- Prevent previous player events from prematurely closing fullscreen.
- Support player controls in both mouse and selection navigation modes.
- Hide selected player controls after inactivity and limit Shaka quality-selection retries.
- Return to the start page instead of browser history when pressing Back outside fullscreen.
- Restore website focus after closing settings and support modern Android Back handling.
- Load fresh video data instead of initially showing a persisted, outdated video list.

### Improved

- Cache static website assets while keeping HTML and website data fresh.
- Reuse layout measurements within each remote-key action.
- Batch relevant player updates and avoid repeated autoplay scans and storage writes.
- Start automatic fullscreen when the player is ready instead of using a fixed startup delay.
- Simplify settings by using Back to close the menu and remove duplicate fullscreen code.

## v1.0.1

- Prepare v1.0.1 and fix Android SDK setup (b3fc82b)
- Add MIT license and clarify unofficial project status (c9e2d47)
- Fix frozen time display when revealing player controls remotely (6828af5)
- Exit TV fullscreen automatically when the video ends (890f1c7)
- Update changelog for v1.0.0 (042dbdf)

## v1.0.0

- Stop hardcoding a machine-specific org.gradle.java.home (2952189)
- Fix CI: correct Android platform package id to android-37.0 (97fac12)
- Fix CI: use android-actions/setup-android to expose sdkmanager (7bb0fb6)
- Add CI build check and tag-triggered release pipeline (0ac8efe)
- Update README development notes for the class/asset split (5c3e2b6)
- Fix player controls staying visible after player node swap (57d1713)
- Enable WebView remote debugging in debug builds (4455a52)
- Extract inline JS to asset files and split MainActivity (7dab54e)
- Handle fullscreen back before exit (16fb579)
- Unify TV player controls (22e67d7)
- Document app usage and builds (69de274)
- Initial Android TV WebView app (8128d1e)
