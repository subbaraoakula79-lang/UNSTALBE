# UNSTABLE — Reproducible Android APK Build & Installation Guide (Godot 4.3+)

Use **Godot Engine 4.3+** (Standard GDScript edition), **OpenJDK 17**, and **Android SDK Build-Tools 34.0.0** on a local machine or CI runner to export the updated 20-level project into an Android `.apk`.

---

## 1. Prerequisites
1. **Godot Engine 4.3-stable** (or newer 4.3+ Standard GDScript build) + matching **Android Export Templates**.
2. **OpenJDK 17** (`JAVA_HOME`).
3. **Android SDK** (`ANDROID_HOME`) with `platform-tools`, `platforms;android-34`, and `build-tools;34.0.0`.
4. **Debug Keystore** (`~/.android/debug.keystore`).

## 2. Export Presets (`godot_project/export_presets.cfg`)
- **Orientation**: `screen/orientation=4` (`SCREEN_SENSOR_LANDSCAPE`)
- **Display**: `screen/immersive_mode=true`, `screen/edge_to_edge=true`, `1920×1080` (`canvas_items` + `expand`)
- **Renderer**: `gl_compatibility` (OpenGL ES 3.0) + `textures/vram_compression/import_etc2_astc=true`
- **ABIs**: `armeabi-v7a` and `arm64-v8a`
- **Package ID**: `com.unstablegame.android` (`UNSTABLE`, `versionCode=1`, `versionName=1.0.4`)
- **Permissions**: `permissions/internet=false`, `permissions/vibrate=true`
- **Embedded Data**: `include_filter="data/*.json"` (`res://data/levels_20.json`)

## 3. CLI Export Commands
From inside `godot_project/`:

```bash
mkdir -p builds/android
godot4 --headless --import --quit
godot4 --headless --script res://tests/verify_unstable_suite.gd --quit
godot4 --headless --export-debug "Android Debug APK" builds/android/UNSTABLE_debug.apk
$ANDROID_HOME/build-tools/34.0.0/apksigner verify --verbose builds/android/UNSTABLE_debug.apk
```

## 4. Install on Android
```bash
adb install -r builds/android/UNSTABLE_debug.apk
adb shell monkey -p com.unstablegame.android -c android.intent.category.LAUNCHER 1
```
