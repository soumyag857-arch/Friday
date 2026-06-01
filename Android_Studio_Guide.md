# Friday Android App Guide 📱

This repository now includes a real Android project in `app/` that wraps the Friday web experience in a hardware-accelerated Android WebView.

## What was added

- Native Android application module: `app/`
- Package name: `com.friday.app`
- Launcher app label: `Friday Assistant`
- WebView runtime permissions for camera, microphone, location, notifications, and internet access
- Configurable Friday server URL in `app/src/main/res/values/strings.xml`

## Why it loads a URL

Friday's React UI talks to the Node/Express + Gemini backend through `/api/*` routes and a WebSocket endpoint. Android cannot run that Node server inside a normal WebView APK, so the native app points at a deployed Friday web server.

The default URL is currently:

```text
https://ais-pre-cmyu4aio2q75f6p4c6w7ej-942528898824.asia-southeast1.run.app
```

To use your own deployment, update:

```xml
<string name="friday_app_url">https://your-friday-domain.example</string>
```

in `app/src/main/res/values/strings.xml`.

## Build from the command line

Prerequisites:

1. JDK 17 or newer.
2. Android SDK installed.
3. Android SDK Platform 35 installed.
4. Android Build Tools 35.0.0 or newer installed.
5. Gradle 8.13 or newer, or Android Studio with Gradle sync enabled.

Then run:

```bash
npm run android:assemble
```

The debug APK will be generated at:

```text
app/build/outputs/apk/debug/app-debug.apk
```

## Build in Android Studio

1. Open this repository folder in Android Studio.
2. Wait for Gradle sync to complete.
3. Edit `app/src/main/res/values/strings.xml` if you want to point the app at a different Friday deployment.
4. Choose **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
5. Install the generated APK on your Android device.
6. Grant camera, microphone, and location permissions when prompted.

## Local development URL

Android emulators access the host machine as `10.0.2.2`. For local testing, set the URL to something like:

```xml
<string name="friday_app_url">http://10.0.2.2:8080</string>
```

The included network security config permits cleartext traffic only for `10.0.2.2` and `localhost`, while production domains should use HTTPS.
