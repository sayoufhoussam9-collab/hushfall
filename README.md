# Hushfall

A free sleep sounds app for phones. It has no ads, no accounts and no locked sounds.

19 of the 23 sounds are real recordings: seamless loops cut from public domain (CC0) recordings on [Freesound](https://freesound.org), listed in [CREDITS.md](CREDITS.md). White, pink and brown noise and the deep drone are generated live with the Web Audio API.

## Features

- **Sounds:** rain, downpour, rain on a tent, rain on a tin roof, rain on a window, thunder, ocean, stream, wind, campfire, crickets, owl, night train, white, pink and brown noise, fan, vacuum, wind chimes, deep drone, heartbeat, cat purr and old clock
- **English and Arabic:** switch languages with one tap. Arabic uses a right-to-left layout
- **Even loudness:** every recording is levelled to the same loudness, so switching between them doesn't jump in volume
- **Seamless loops:** each recording is crossfaded into itself, so you never hear where it repeats
- **Plays with the screen off:** the sound goes through the phone's media player, with lock-screen controls
- **Mixing:** play any number of sounds at once, each with its own volume
- **Mixes:** 8 ready-made mixes, and you can save your own on your device
- **Sleep timer:** 15 minutes to 4 hours, with a 30 second, 2 minute or 5 minute fade-out
- **Dim screen:** a black screen that shows only a faint clock
- **Installable and offline:** includes a web app manifest and a service worker

## Run it

This is a static site with no build step. Serve the folder over HTTPS (for example with GitHub Pages) and open `index.html`. On a phone, use **Add to Home Screen** to install it. Each sound is downloaded the first time you play it (about 0.3 to 1 MB each) and then works offline. The Android app includes all of them.

To try it on your computer:

```
npx serve .
```

## Android app

The Android app wraps the same web app with [Capacitor](https://capacitorjs.com). It adds a small native helper (`PlaybackPlugin` and `PlaybackService`) that keeps the sound playing with the screen off and shows a notification with a Stop button. The back button sends the app to the background instead of closing it.

Every push to `main` builds the app on GitHub Actions and publishes **Hushfall.apk** on the [android-latest release](../../releases/tag/android-latest). Open that page on your phone, download the APK and install it.

To build it yourself you need Node 22, Java 21 and the Android SDK:

```
npm ci
npm run sync
cd android && ./gradlew assembleDebug
```

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The whole app: UI, sound engine and timer |
| `android/` | Android project (Capacitor) with the background playback service |
| `scripts/copy-web.js` | Copies the web app into `www/` for the Android build |
| `manifest.webmanifest` | App name, colors and icons for installing |
| `sw.js` | Service worker that caches the app for offline use |
| `icon.svg`, `icon-192.png`, `icon-512.png` | App icons |

## License

Hushfall is free to use, but the code is not open source. All rights are reserved. See [LICENSE](LICENSE).
