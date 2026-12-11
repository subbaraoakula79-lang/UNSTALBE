# UNSTABLE — Reproducible Android APK Build & Installation Guide (Godot 4.3+)

This project was compiled and verified into a genuine signed `UNSTABLE_debug.apk` using **Godot 4.3-stable**, **OpenJDK 17**, and **Android SDK Build-Tools 34.0.0**. Follow the exact workflow below to reproduce the Debug APK or build a Play-Store-ready Release APK/AAB on any Linux, macOS, or Windows workstation.

---

## 1. Prerequisites

1. **Godot Engine 4.3-stable** (or newer 4.3+ Standard GDScript build) + matching **Android Export Templates** (`Godot_v4.3-stable_export_templates.tpz` installed in `~/.local/share/godot/export_templates/4.3.stable/` or via `Editor → Manage Export Templates…`).
2. **OpenJDK 17** (`JAVA_HOME` configured).
3. **Android SDK** (`ANDROID_HOME` configured) with:
   - `platform-tools` (`adb`)
   - `platforms;android-34`
   - `build-tools;34.0.0` (`apksigner`, `zipalign`, `aapt2`)
4. **Debug Keystore** (auto-created by Android Studio, or generate once via `keytool`):
   ```bash
   mkdir -p ~/.android
   keytool -genkeypair -v -keystore ~/.android/debug.keystore \
     -storepass android -alias androiddebugkey -keypass android \
     -keyalg RSA -keysize 2048 -validity 10000 \
     -dname "CN=Android Debug,O=Android,C=US"
   ```

Configure paths in Godot under **Editor → Editor Settings → Export → Android** (or `~/.config/godot/editor_settings-4.3.tres`):
- `export/android/java_sdk_path` → JDK 17 directory
- `export/android/android_sdk_path` → Android SDK directory
- `export/android/debug_keystore` → `~/.android/debug.keystore` (`androiddebugkey` / `android`)

---

## 2. Export Presets (`godot_project/export_presets.cfg`)

Both presets are pre-configured and verified with Godot 4.3:
- **Export Mode**: Standard Godot 4.3 Android export template (`gradle_build/use_gradle_build=false`), so CLI/GUI builds run in seconds without requiring a 180 MB `android/build/` directory inside the source ZIP. (Switch `use_gradle_build=true` and run `Project → Install Android Build Template…` only if you want to build an `.aab` Play Store bundle or custom Gradle plugins.)
- **Orientation**: `screen/orientation=4` (`SCREEN_SENSOR_LANDSCAPE`, portrait locked out)
- **Display**: `screen/immersive_mode=true`, `screen/edge_to_edge=true`, `1920×1080` (`canvas_items` + `expand`)
- **Renderer**: `gl_compatibility` (OpenGL ES 3.0) + `textures/vram_compression/import_etc2_astc=true`
- **ABIs**: `armeabi-v7a` and `arm64-v8a`
- **Package ID**: `com.unstablegame.android` (`UNSTABLE`, `versionCode=1`, `versionName=1.0.0`)
- **Permissions**: `permissions/internet=false` (fully offline), `permissions/vibrate=true`
- **Embedded Data**: `include_filter="data/*.json"` (`res://data/levels_100.json`)

---

## 3. Reproducible CLI Build (Exact Commands Used)

From inside `godot_project/`:

```bash
mkdir -p builds/android

# 1. Import resources and validate scripts/scenes
godot4 --headless --import --quit

# 2. Export, align, and sign UNSTABLE_debug.apk
godot4 --headless --export-debug "Android Debug APK" builds/android/UNSTABLE_debug.apk

# 3. Verify APK signature & manifest
$ANDROID_HOME/build-tools/34.0.0/apksigner verify --verbose builds/android/UNSTABLE_debug.apk
$ANDROID_HOME/build-tools/34.0.0/aapt2 dump badging builds/android/UNSTABLE_debug.apk | head -n 25
```

### GUI Option (Godot 4.3 Editor)
1. Open `godot_project/project.godot` in Godot 4.3+.
2. Open **Project → Export…**, select **Android Debug APK**, click **Export Project…**, and save as `builds/android/UNSTABLE_debug.apk`.

---

## 4. Build Signed Release APK

1. Generate a private release keystore once:
   ```bash
   keytool -genkeypair -v -keystore unstable-release.keystore \
     -alias unstable_key -keyalg RSA -keysize 2048 -validity 10000
   ```
2. In **Project → Export… → Android Release APK**, configure:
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
  adb install -r UNSTABLE_debug.apk
  adb shell monkey -p com.unstablegame.android -c android.intent.category.LAUNCHER 1
  ```
- **Direct Transfer**: Copy `UNSTABLE_debug.apk` to your Android device's Downloads folder, tap it in the Files app, approve installation from that source if prompted, and launch **UNSTABLE** from the home screen icon.
