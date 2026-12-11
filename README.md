# UNSTABLE — Native Android Landscape Game (Godot 4.3 / GDScript)

**UNSTABLE** is a native offline Android 2D trap-platformer built with **Godot Engine 4.3-stable** and **GDScript**, locked strictly to **landscape orientation** (`1920×1080`, `canvas_items` stretch with `expand` aspect, `screenOrientation = userLandscape / sensorLandscape`).

This deliverable includes both the **updated, Godot-4.3-verified project source (`UNSTABLE_godot_project.zip`)** and the **genuine, aligned, v1/v2/v3-signed installable Android APK (`UNSTABLE_debug.apk`)** compiled directly by Godot 4.3-stable + Android SDK Build-Tools 34.0.0 + OpenJDK 17.

---

## Key Features Verified & Included

- **Genuine Signed Android APK (`UNSTABLE_debug.apk`)**:
  - Package ID: `com.unstablegame.android` | Version: `1.0.0` (`versionCode 1`)
  - Target SDK: **Android 14 (API 34)** | Min SDK: **Android 5.0 (API 21)**
  - Native ABIs: `arm64-v8a` & `armeabi-v7a`
  - Renderer: `gl_compatibility` (OpenGL ES 3.0) with `ETC2/ASTC` texture compression enabled for broad Android hardware compatibility
  - Permissions: `android.permission.VIBRATE` only — **no `INTERNET` permission** (100% offline)
  - Signature: Verified with `apksigner` (v1 JAR, v2, and v3 APK Signature Schemes)
- **Native Android Landscape Lock & Touchscreen Controls**:
  - `project.godot` (`window/handheld/orientation=4`) and `export_presets.cfg` (`screen/orientation=4`, `immersive_mode=true`, `edge_to_edge=true`) lock the app to landscape orientation.
  - Multi-touch simultaneous movement (`<`, `>`), jump (`^`), manual reset (`R`), pause (`||`), and exit (`X`) with `DisplayServer.get_display_safe_area()` cutout/notch padding and left/right control swap in Settings.
- **100 Verified Levels Across 10 Worlds (`res://data/levels_100.json`)**:
  - 10 worlds × 10 levels = **100 unique rooms** (`level_001`–`level_100`), all verified 2s spawn-safe in Godot 4.3 runtime and `100 / 100` completable via deterministic frame-by-frame physics simulation.
  - Strict sequential level unlocking (`level_001` → `level_100`) and 5 unlockable playable characters (**Niko**, **Pip**, **Mira**, **Bolt**, **Phantom**).
- **Death Restarts Only Current Level & Preserves Collected Keys**:
  - Every level has **2 collectible golden keys** and requires `2/2` to unlock the exit door (same-frame unlock on collecting Key 2).
  - Dying from any hazard, pit, locked door, or decoy door restarts **only the current level** while **preserving collected keys** (`1/2` or `2/2`, keeping the door open if `2/2`). Keys reset to `0/2` only on explicit manual reset (`R` / Reset Level), returning to Main Menu, or advancing to another level.
- **Fair, Unexpected Surprise Traps (`GameRoomController.gd` & `SurpriseTrapHelper.gd`)**:
  - Collapsible platforms and dormant floor spikes show zero pre-activation visual hints.
  - **Surprise Wall Cutting Blades (`WALL_BLADE_EMERGE`, 13 instances)** and **Sudden Wall Tridents (`WALL_TRIDENT`, 10 instances)** stay hidden inside walls until triggered, emerge across corridors, and retract smoothly (`ACTIVE -> COOLDOWN -> DORMANT`) to prevent softlocks.
  - Real and decoy doors share `DoorVisual.gd` with identical geometry/glow and zero status dots above doors.
- **100% Offline Local Save System**:
  - `SaveManager.gd` writes atomic JSON saves to `user://unstable_save_v1.json` with backup recovery (`user://unstable_save_v1.bak`).

---

## Deliverable Contents

```
UNSTABLE_Android_Deliverable/
├── UNSTABLE_debug.apk              # Genuine Godot 4.3 compiled & signed Android APK (~46 MB)
├── UNSTABLE_godot_project.zip      # Clean updated Godot 4.3 project archive
├── README.md
├── ANDROID_APK_BUILD_GUIDE.md      # Reproducible CLI & GUI APK build/signing guide
├── TEST_REPORT.md                  # Actual verification, Godot 4.3 runtime & APK audit report
└── godot_project/                  # Extracted updated Godot 4.3 project source
    ├── project.godot
    ├── export_presets.cfg
    ├── ANDROID_BUILD_AND_RELEASE.md
    ├── assets/ui/{icon.png, icon_adaptive.png}
    ├── data/levels_100.json
    ├── scenes/
    │   ├── characters/Player.tscn
    │   ├── levels/GameRoom.tscn
    │   └── ui/MainMenu.tscn
    └── scripts/
        ├── core/{AudioManager,CharacterManager,ProgressManager,SaveManager,SettingsManager}.gd
        ├── gameplay/{CharacterSpriteDrawer,DoorVisual,GameRoomController,LevelManager,SurpriseTrapHelper,UIManager}.gd
        ├── levels/LevelDatabase.gd
        ├── player/PlayerController.gd
        ├── progression/WorldManager.gd
        ├── room/{ChaosDirector,DoorController,RealityManager}.gd
        └── traps/TrapController.gd
```

---

## Quick Install on Android

- **Via USB (`adb`)**:
  ```bash
  adb install -r UNSTABLE_debug.apk
  adb shell monkey -p com.unstablegame.android -c android.intent.category.LAUNCHER 1
  ```
- **Direct Phone Install**: Transfer `UNSTABLE_debug.apk` to your Android phone, tap it in Files, allow installation from that source if prompted, and launch **UNSTABLE**.
