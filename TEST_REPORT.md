# UNSTABLE — Actual Build, Godot 4.3 Runtime & APK Verification Report

**Date**: 2026-12-11
**Project**: UNSTABLE (`com.unstablegame.android`, v1.0.0)
**Engine**: Godot Engine `4.3.stable.official.77dcf97d8` (Standard GDScript)

---

## 1. Environment & Build Toolchain Check

| Tool | Version / Status | Verified Role |
| --- | --- | --- |
| `godot4` | `4.3.stable.official.77dcf97d8` | Headless resource import, GDScript/scene parsing, runtime test execution, Android APK export |
| Godot Export Templates | `4.3.stable` (`android_debug.apk`, `android_release.apk`, `android_source.zip`) | Official Godot 4.3 Android native runtime packaging |
| OpenJDK (`java` / `keytool`) | `17.0.21.1` | Debug keystore creation & APK signing runtime |
| Android SDK | `platform-tools`, `platforms;android-34`, `build-tools;34.0.0` (`apksigner`, `zipalign`, `aapt2`) | APK alignment, cryptographic signing, manifest/badging verification |
| `node` / `npx tsx` | Installed | Deterministic 100-level physics playtest solver & unit test suite |
| Android Emulator / Physical USB Phone | **Not Available** in Linux container | On-device touch/audio/notch testing must be performed on a phone/emulator |

---

## 2. Executed & Passed Tests (Clearly Categorized)

### A. Static Checks — **PASSED**
- `godot4 --headless --path godot_project --import --quit`: **0 parse/compile errors** across all 19 `.gd` scripts and 3 `.tscn` scenes.
- `godot_project/data/levels_100.json`: verified **10 worlds**, **5 characters**, **100 levels**, **200 unique key IDs** (exactly 2 per level, 0 duplicates), `requiredSymbols === 2` on every door, zero PWA/web-install dependencies.
- Visual audit of `DoorVisual.gd` (shared real/fake door rendering with zero dots), `GameRoomController.gd` (identical pre-activation normal & collapsing platforms, invisible dormant `POPUP_SPIKES`, unified dark-purple neon violet/magenta HUD & overlays), `MainMenu.tscn`/`MainMenu.gd` (dark-purple neon violet/magenta UI), and `CharacterSpriteDrawer.gd` (5 distinct high-contrast pixel characters).

### B. Automated Logic & Physics Tests (TypeScript Reference Engine) — **PASSED**
- **100-Level Real Physics Playability Solver (`npx --yes tsx src/game/verifyAll100Levels.ts`)**: **PASSED (`100 / 100`)**.
- **Core Gameplay, Save, Door, Key-Persistence & Trap Unit Tests (`npx --yes tsx --test src/game/rules.test.ts`)**: **PASSED (`14 / 14`)**.

### C. Godot 4.3 Headless Runtime Tests (`res://tests/verify_unstable_suite.gd`) — **PASSED (0 ERRORS)**
- **Scripts, Scenes, Autoloads & Audio**: All **19 / 19** `.gd` scripts, **3 / 3** `.tscn` scenes (`MainMenu`, `GameRoom`, `Player`), **6 / 6** autoloads, and **12 / 12** procedural SFX (`jump`, `switch`, `key_collect`, `door_unlock`, `level_complete`, `respawn`, `trap_warning`, `trap_activate`, `spike_emerge`, `trident_thrust`, `blade_chase`, `player_death`) loaded and verified.
- **Death, Respawn & Key Persistence**:
  - Entering real door with `0/2` or `1/2` keys kills player and never completes level.
  - Collecting Key 1 → dying → respawning preserves `level_015` (never resets to Level 1) and keeps `1/2` collected.
  - Collecting Key 2 (including `RELOCATING` key relocation) unlocks the exit door on the **exact same frame**; dying by pit fall preserves `2/2` and keeps the door open.
  - Entering a fake/decoy door **with `2/2` keys** kills the player, never completes the level, and preserves `2/2` keys after respawn.
  - Entering the real exit door with `2/2` keys completes the level and sequentially unlocks `level_002`.
  - Explicit manual restart (`_trigger_manual_reset`) clears keys back to `0/2` and relocks the door.
  - Selected character (`char_pip`, etc.) persists across death and level changes.
- **Trap Lifecycles & Respawn Resets**:
  - `WALL_BLADE_EMERGE` (13 instances) and `WALL_TRIDENT` (10 instances) all start hidden inside walls (`x <= 16` or `x >= 624`), `DORMANT` & non-lethal, emit `"blade_chase"` / `"trident_thrust"`, execute `DORMANT -> ACTIVE -> COOLDOWN -> DORMANT`, and reset cleanly on respawn.
  - `POPUP_SPIKES` starts `DORMANT`, telegraphs, activates (`ACTIVE` & lethal), and resets back to `DORMANT` on death respawn.
- **All 100 Levels Runtime Check**: **100 / 100** levels loaded in Godot 4.3, 200 unique keys verified, and **100 / 100** levels survived 2.0s (120 frames) spawn-safe without dying. See `LEVEL_VALIDATION_RESULTS.md`.

### D. Genuine Android Debug APK Export & Verification — **PASSED**
- Exported via: `godot4 --headless --path godot_project --export-debug "Android Debug APK" builds/android/UNSTABLE_debug.apk`
- File: `UNSTABLE_debug.apk` (**46 MB**, SHA-256: `c519c4f2f2061336647431e799ef8cf03697fe7c8e4b58dc23152ba40cb8aab0`)
- `apksigner verify --verbose`: **Verifies** (`v1=true`, `v2=true`, `v3=true`, RSA 2048-bit debug certificate `CN=Android Debug, O=Android, C=US`).
- `aapt2 dump badging`:
  - `package: name='com.unstablegame.android' versionCode='1' versionName='1.0.0'`
  - `sdkVersion:'21'`, `targetSdkVersion:'34'`, `compileSdkVersion:'34'`
  - `application-label:'UNSTABLE'`, `application-icon-*:'res/mipmap-anydpi-v26/icon.xml'`
  - `launchable-activity: name='com.godot.game.GodotApp'`
  - `uses-permission: name='android.permission.VIBRATE'` (**no `INTERNET` permission — 100% offline**)
  - `uses-feature: name='android.hardware.faketouch'` (OpenGL ES 3.0 compatible; no mandatory Vulkan hardware lock)
  - `native-code: 'arm64-v8a' 'armeabi-v7a'`
  - `AndroidManifest.xml`: `screenOrientation=11` (`userLandscape` — landscape-only)
  - Confirmed `tests/` excluded cleanly from the APK (`0` test files inside APK).

### E. Emulator & Physical Android Device Tests — **NOT EXECUTED**
- No Android emulator (KVM) or physical USB Android phone is attached to this container.
- No Release APK was generated because no private release keystore/password was provided (reproducible release signing instructions are documented in `ANDROID_APK_BUILD_GUIDE.md`).
- **Recommended device verification checklist**: install `UNSTABLE_debug.apk` via `adb install -r UNSTABLE_debug.apk`, verify locked landscape launch, multi-touch LEFT/RIGHT + JUMP + RESTART responsiveness, audio speaker playback, haptic feedback, camera cutout padding, and airplane-mode offline save/resume.
