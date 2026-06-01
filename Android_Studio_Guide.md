# Friday Android Studio Integration Guide 📱

This guide contains the exact, fully customized source files and setup instructions to build a production-ready Android App (**APK**) of **Friday** in **Android Studio**. 

Since Friday uses ultra-fast server-side WebSockets and customized React canvas models, the most reliable and highly performant way to package Friday as an APK is using a **Hardware-Accelerated WebView Wrapper** with fully activated camera, microphone, GPS, Bluetooth, WiFi, and System Overlay (Always on Top) permissions enabled.

Below is the complete source code and directory hierarchy for your Android Studio project.

---

## 1. Project Directory Structure
Make sure your Android Studio project layout matches this package structure (`com.friday.app`):
```text
app/
├── src/
│   └── main/
│       ├── AndroidManifest.xml
│       ├── java/
│       │   └── com/
│       │       └── friday/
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
Copy/paste this template. It requests hardware acceleration, enables external overlay permissions (Always on Top), and grants Friday full hardware channels.

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.friday.app">

    <!-- Essential Permissions required for Friday's physical controls and senses -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    
    <!-- GPS Location Permissions -->
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    
    <!-- direct WiFi and Bluetooth control permissions -->
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />
    <uses-permission android:name="android.permission.CHANGE_WIFI_STATE" />
    <uses-permission android:name="android.permission.BLUETOOTH" />
    <uses-permission android:name="android.permission.BLUETOOTH_ADMIN" />
    <uses-permission android:name="android.permission.FLASHLIGHT" />

    <!-- SYSTEM ALERTS OVERLAY (For "Always on Top / Hologram Over other apps") -->
    <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />

    <uses-feature android:name="android.hardware.camera" android:required="true" />
    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Friday Assistant"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.FridayApp"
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
Creates a full cybernetic HUD screen with no margins.

```xml
<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout 
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#03070b">

    <WebView
        android:id="@+id/friday_webview"
        android:layout_width="0dp"
        android:layout_height="0dp"
        app:layout_constraintTop_toTopOf="parent"
        app:layout_constraintBottom_toBottomOf="parent"
        app:layout_constraintStart_toStartOf="parent"
        app:layout_constraintEnd_toEndOf="parent" />

</androidx.constraintlayout.widget.ConstraintLayout>
```

---

### File: `app/src/main/java/com/friday/app/MainActivity.kt`
The Kotlin driver class for Friday. This file bridges phone controls, sets optimal WebView configurations for instant multi-touch tap and scroll overlays, and requests runtime permissions gracefully.

```kotlin
package com.friday.app

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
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
    private val PERMISSION_REQUEST_CODE = 555
    private val OVERLAY_PERMISSION_REQ_CODE = 999

    // Your live Friday App deployment URL (keeps client synced in real-time)
    private val FRIDAY_APP_URL = "https://ais-pre-cmyu4aio2q75f6p4c6w7ej-942528898824.asia-southeast1.run.app"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        webView = findViewById(R.id.friday_webview)
        setupWebView()

        // Check hardware permissions & Draw Over Apps permission on launch
        checkRuntimePermissions()
        checkOverlayPermission()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun setupWebView() {
        val settings = webView.settings
        
        // Optimize WebView configuration for React and high-frequency WebSocket streams
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true

        // Route internal URLs smoothly inside WebView, let external links slide out
        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                if (url != null && url.startsWith(FRIDAY_APP_URL)) {
                    view?.loadUrl(url)
                    return true
                }
                // Fallback for custom intents like dialing tel:, mailto:, etc.
                if (url != null && (url.startsWith("tel:") || url.startsWith("mailto:") || url.contains("whatsapp"))) {
                    try {
                        val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                        startActivity(intent)
                        return true
                    } catch (e: Exception) {
                        return false
                    }
                }
                return false
            }
        }

        // Automatic permission broker for Chrome rendering pipeline (enables camera/mic)
        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest?) {
                runOnUiThread {
                    // Let Friday harness device camera & audio coordinates directly
                    request?.grant(request.resources)
                }
            }
        }

        // Trigger original URL stream
        webView.loadUrl(FRIDAY_APP_URL)
    }

    private fun checkRuntimePermissions() {
        val requiredPermissions = arrayOf(
            Manifest.permission.CAMERA,
            Manifest.permission.RECORD_AUDIO,
            Manifest.permission.ACCESS_FINE_LOCATION,
            Manifest.permission.ACCESS_COARSE_LOCATION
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

    private fun checkOverlayPermission() {
        // Request always-on-top overlay permission to allow Friday's widget to render over other games
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            if (!Settings.canDrawOverlays(this)) {
                Toast.makeText(this, "Please enable 'Display over other apps' to unlock Friday's Hologram HUD!", Toast.LENGTH_LONG).show()
                val intent = Intent(
                    Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:$packageName")
                )
                startActivityForResult(intent, OVERLAY_PERMISSION_REQ_CODE)
            }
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
                Toast.makeText(this, "Warning: Friday needs permissions for camera, mic & GPS to operate!", Toast.LENGTH_LONG).show()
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
Blends status bars, titles, and bottom navigation handles with Friday's deep cybernetic charcoal background interface (`#03070b`).

```xml
<resources xmlns:tools="http://schemas.android.com/tools">
    <!-- Base application theme. -->
    <style name="Theme.FridayApp" parent="Theme.MaterialComponents.DayNight.NoActionBar">
        <!-- Blend status bars with Friday's cosmic black interface -->
        <item name="android:statusBarColor">#03070b</item>
        <item name="android:navigationBarColor">#03070b</item>
    </style>
</resources>
```

---

## 4. How to Generate your APK inside Android Studio

1. **Launch Android Studio** and click **New Project** -> Select **Empty Views Activity** (select Kotlin as language).
2. Set your application package name strictly to: `com.friday.app`.
3. Overwrite the contents of the generated configuration files with the respective files provided above.
4. Ensure you have internet enabled in your testing device. 
5. Go to **Build** on the top menu bar in Android Studio header.
6. Click **Build Bundle(s) / APK(s)** -> click **Build APK(s)**.
7. Click the **Locate** link in the bubble to fetch the compiled file.
8. Transfer the generated `.apk` file directly to your smartphone, run the installation, grant permissions, and operate your mobile using Friday! 🚀
