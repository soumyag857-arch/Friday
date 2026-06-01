# Zoya Android Studio Integration Guide 📱

This guide contains the exact source files and setup instructions to build a fully functional Android App (**APK**) of **Zoya** in **Android Studio**. 

Since Zoya uses ultra-fast server-side WebSockets and customized React canvas models, the most reliable and highly performant way to package Zoya as an APK is using a **Hardware-Accelerated WebView Wrapper** with fully activated camera, microphone, and audio recording permissions enabled.

Below is the complete source code and structure for your Android Studio project.

---

## 1. Project Directory Structure
Make sure your Android Studio project layout matches this hierarchy:
```text
app/
├── src/
│   └── main/
│       ├── AndroidManifest.xml
│       ├── java/
│       │   └── com/
│       │       └── zoya/
│       │           └── app/
│       │               └── MainActivity.kt
│       └── res/
│           ├── layout/
│           │   └── activity_main.xml
│           └── values/
│               └── themes.xml
```

---

## 2. Configuration Files

### File: `app/src/main/AndroidManifest.xml`
Copy/paste this template. It requests hardware acceleration and grants Zoya full access to the phone's **Camera**, **Microphone**, and **Internet** channels.

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.zoya.app">

    <!-- Permissions required for Zoya's sights and speech -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />

    <uses-feature android:name="android.hardware.camera" android:required="true" />
    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Zoya Assistant"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.ZoyaApp"
        android:hardwareAccelerated="true">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:screenOrientation="portrait">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
```

---

### File: `app/src/main/res/layout/activity_main.xml`
Creates a fullscreen container with no gaps or title bars.

```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout 
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_match"
    android:layout_height="match_parent"
    android:background="#03070b">

    <WebView
        android:id="@+id/zoya_webview"
        android:layout_width="0dp"
        android:layout_height="0dp"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent" />

</androidx.constraintlayout.widget.ConstraintLayout>
```

---

### File: `app/src/main/java/com/zoya/app/MainActivity.kt`
The main controller file. It overrides security guidelines to let Zoya request and collect camera/mic frames directly from Android. It also links to your active deployed Zoya engine!

```kotlin
package com.zoya.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private val PERMISSION_REQUEST_CODE = 444

    // Paste your deployed Zoya Shared Link here!
    private val ZOYA_APP_URL = "https://ais-pre-cmyu4aio2q75f6p4c6w7ej-942528898824.asia-southeast1.run.app"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.zoya_webview)
        setupWebView()

        // Check and grant permissions at Launch
        checkRuntimePermissions()
    }

    private fun setupWebView() {
        val settings = webView.settings
        
        // Essential configuration parameters for React applets
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW

        // Handle URL transitions smoothly within the app
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                if (url != null && url.startsWith(ZOYA_APP_URL)) {
                    view?.loadUrl(url)
                    return true
                }
                return false // Allows browser integrations like WhatsApp & Google searches to launch properly!
            }
        }

        // Grant Permission Requests inside the Android Web Context
        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest?) {
                request?.grant(request.resources)
            }
        }

        // Load the live environment
        webView.loadUrl(ZOYA_APP_URL)
    }

    private fun checkRuntimePermissions() {
        val requiredPermissions = arrayOf(
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO
        )

        val missingPermissions = requiredPermissions.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }

        if (missingPermissions.isNotEmpty()) {
            ActivityCompat.requestPermissions(
                this, 
                missingPermissions.toTypedArray(), 
                PERMISSION_REQUEST_CODE
            )
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == PERMISSION_REQUEST_CODE) {
            var allGranted = true
            for (result in grantResults) {
                if (result != PackageManager.PERMISSION_GRANTED) {
                    allGranted = false
                }
            }
            if (!allGranted) {
                Toast.makeText(this, "Camera and Mic permissions are required for Zoya's senses!", Toast.LENGTH_LONG).show()
            }
        }
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
```

---

## 3. Style Configurations

### File: `app/src/main/res/values/themes.xml`
Ensures that the top title bars and status bars of your Android app merge seamlessly with Zoya's dark sci-fi background interface.

```xml
<resources xmlns:tools="http://schemas.android.com/tools">
    <!-- Base application theme. -->
    <style name="Theme.ZoyaApp" parent="Theme.MaterialComponents.DayNight.NoActionBar">
        <!-- Status bar coloring matching Zoya's deep cosmic background -->
        <item name="android:statusBarColor">#03070b</item>
        <item name="android:navigationBarColor">#03070b</item>
    </style>
</resources>
```

---

## 4. How to Generate your APK inside Android Studio
1. Launch **Android Studio** and click **New Project** -> Select **Empty Views Activity** (or standard Kotlin template).
2. Set your application package name to: `com.zoya.app`.
3. Replace the content of the corresponding project files using the files provided above.
4. Go to **Build** on the top menu bar in Android Studio.
5. Click **Build Bundle(s) / APK(s)** -> **Build APK(s)**.
6. Once built, copy the generated `.apk` file directly to your smartphone and enjoy Zoya as a premium standalone Android Application! 🚀
