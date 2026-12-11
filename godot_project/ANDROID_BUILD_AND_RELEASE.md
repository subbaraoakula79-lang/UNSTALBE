# UNSTABLE — Native Android APK Build & Installation Guide (Godot 4.3+)

> **Honest Build Status**: This repository contains the complete Godot 4.3+ GDScript project source, all 100 verified levels (`data/levels_100.json`), landscape-locked Android export presets (`export_presets.cfg`), and launcher icons (`assets/ui/icon.png`, `assets/ui/icon_adaptive.png`). Because the cloud sandbox does not include the Godot 4.x binary, OpenJDK 17, or Android SDK/Gradle, **no `.apk` binary has been compiled or tested on an Android device yet**. Follow the steps below on a machine with Godot 4.3+ and the Android SDK to produce and verify the actual `.apk`.

## 1. Prerequisites
- **Godot Engine 4.3+** (Standard edition) + Android Export Templates installed (`Editor → Manage Export Templates…`).
- **OpenJDK 17** (`JAVA_HOME` set).
- **Android SDK** (`ANDROID_HOME` set) with Platform API 34, Build-Tools 34.0.0, and Command-Line Tools.
- Debug keystore (`~/.android/debug.keystore`) for Debug APK, and your own release keystore for Release APK.

## 2. Export Debug APK (Initial Device Testing)
Open `godot_project/project.godot` in Godot 4.3+, install the Android Build Template (`Project → Install Android Build Template…`), or run headless from the `godot_project/` folder:

```bash
mkdir -p builds/android
godot4 --headless --export-debug "Android Debug APK" builds/android/UNSTABLE_debug.apk
```

## 3. Export Signed Release APK
1. Generate a release keystore (once):
   ```bash
   keytool -genkeypair -v -keystore unstable-release.keystore -alias unstable_key \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Set `keystore/release`, `keystore/release_user`, and `keystore/release_password` in **Project → Export → Android Release APK**.
3. Export:
   ```bash
   godot4 --headless --export-release "Android Release APK" builds/android/UNSTABLE_release.apk
   ```

## 4. Install & Verify on Android Phone
- **Via USB (`adb`)**:
  ```bash
  adb install -r builds/android/UNSTABLE_debug.apk
  adb shell monkey -p com.unstablegame.android -c android.intent.category.LAUNCHER 1
  ```
- **Direct Phone Install**: Copy `UNSTABLE_debug.apk` onto your Android phone, tap it in Files, allow installing from that source if prompted, and tap the **UNSTABLE** icon on your home screen.

## 5. Required Device Verification Checklist (Unverified Until Built Locally)
- [ ] Launches directly from Android app icon in locked landscape orientation.
- [ ] Fullscreen immersive mode respects camera cutouts and safe areas.
- [ ] Touchscreen left, right, jump, and restart controls respond smoothly.
- [ ] Level restart, exit-door completion, and sequential unlock work.
- [ ] Local save/load persists across app close and relaunch in Airplane Mode (offline).
- [ ] Pause/resume lifecycle saves progress cleanly with zero crashes.
