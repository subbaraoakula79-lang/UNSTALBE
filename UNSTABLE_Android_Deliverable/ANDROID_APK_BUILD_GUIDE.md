# UNSTABLE — Android APK Export & Installation Guide (Godot 4.3+)

> **Environment Note**: Because the cloud authoring sandbox does not include the Godot 4 binary, OpenJDK 17, Android SDK, Gradle, or ADB, no `.apk` binary could be compiled or run on an Android phone inside this sandbox. Perform the steps below on a workstation with Godot 4.3+ and the Android SDK to produce and test the genuine APK.

---

## 1. Prerequisites

1. **Godot Engine 4.3+** (Standard GDScript build) + **Android Export Templates** matching your exact Godot version (`Editor → Manage Export Templates… → Download and Install`).
2. **OpenJDK 17** (`JAVA_HOME` configured; required by Godot 4.3 Android Gradle builds).
3. **Android SDK** (`ANDROID_HOME` configured) containing:
   - Android SDK Platform 34 (`target_sdk=34`, `min_sdk=24`)
   - Android SDK Build-Tools `34.0.0`
   - Android SDK Platform-Tools (`adb`)
   - NDK (automatically installed by Android Studio / `sdkmanager` if building custom Gradle templates)
4. **Debug Keystore** (auto-created by Android Studio/SDK at `~/.android/debug.keystore`, or created via `keytool`).

Configure paths in Godot under **Editor → Editor Settings → Export → Android**:
- **Java SDK Path**: path to JDK 17
- **Android SDK Path**: path to your Android SDK folder
- **Debug Keystore**: `~/.android/debug.keystore` (`androiddebugkey` / password `android`)

---

## 2. Export Presets Already Configured (`export_presets.cfg`)

Both Android presets inside `godot_project/export_presets.cfg` are pre-configured:
- **Orientation**: `screen/orientation=4` (`SCREEN_SENSOR_LANDSCAPE`, portrait locked out)
- **Display**: `screen/immersive_mode=true`, `screen/edge_to_edge=true`, `1920×1080` (`canvas_items` + `expand`)
- **ABIs**: `armeabi-v7a` and `arm64-v8a`
- **Package ID**: `com.unstablegame.android` (`UNSTABLE`)
- **Permissions**: `permissions/internet=false` (fully offline), `permissions/vibrate=true`
- **Included Non-Resource Data**: `include_filter="data/*.json"` (`res://data/levels_100.json`)

---

## 3. Build Debug APK (For Phone Testing)

### Option A — Godot CLI (Headless)
From inside `godot_project/`:
```bash
mkdir -p builds/android
godot4 --headless --export-debug "Android Debug APK" builds/android/UNSTABLE_debug.apk
```

### Option B — Godot Editor GUI
1. Open `godot_project/project.godot` in Godot 4.3+.
2. Install the Android build template if using Gradle (`Project → Install Android Build Template…`).
3. Open **Project → Export…**, select **Android Debug APK**, click **Export Project…**, and save as `builds/android/UNSTABLE_debug.apk`.

---

## 4. Build Signed Release APK

1. Generate your release keystore once:
   ```bash
   keytool -genkeypair -v -keystore unstable-release.keystore \
     -alias unstable_key -keyalg RSA -keysize 2048 -validity 10000
   ```
2. In **Project → Export… → Android Release APK**, fill in:
   - `keystore/release`: path to `unstable-release.keystore`
   - `keystore/release_user`: `unstable_key`
   - `keystore/release_password`: your keystore password
3. Export:
   ```bash
   godot4 --headless --export-release "Android Release APK" builds/android/UNSTABLE_release.apk
   ```

---

## 5. Install & Verify on Android Phone

- **Via USB (`adb`)**:
  ```bash
  adb install -r builds/android/UNSTABLE_debug.apk
  adb shell monkey -p com.unstablegame.android -c android.intent.category.LAUNCHER 1
  ```
- **Direct Transfer**: Copy `UNSTABLE_debug.apk` to the phone's Downloads folder, tap it in the Android Files app, approve installation from that source if prompted, and launch **UNSTABLE** from the home screen icon.
