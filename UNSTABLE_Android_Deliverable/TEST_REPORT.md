# UNSTABLE — Honest Verification & Test Report

**Date**: 2026-12-11
**Project**: UNSTABLE (Native Godot 4.3+ / GDScript Android Landscape Game)

---

## 1. Environment Tooling Check

| Tool | Status in Sandbox | Notes |
| --- | --- | --- |
| `node` / `npx tsx` | **Installed** | Used to run full 100-level physics simulation and unit tests. |
| `python3` | **Installed** | Used to audit GDScript/TSCN/JSON files and build/verify the deliverable ZIP archive. |
| `godot` / `godot4` | **Not Installed** | Cannot parse/run `.tscn`/`.gd` inside Godot runtime or run headless Godot exports here. |
| `java` / `keytool` / `gradle` / `Android SDK` / `adb` | **Not Installed** | Cannot compile Debug/Release `.apk` binaries or deploy to an emulator/device here. |

---

## 2. Executed & Passed Checks (Current State)

1. **100-Level Real Physics Playability Check (`npx --yes tsx src/game/verifyAll100Levels.ts`)** — **PASSED (`100 / 100`)**
   - Ran frame-by-frame deterministic simulation matching Godot player jump/gravity/coyote/buffer/bounce/crumble physics across all 100 levels (`level_001`–`level_100`), including Level 4, Level 7, Level 8, Level 10, Level 12, Level 56, and Level 98.
2. **Core Gameplay, Save, Door, Key-Persistence & Trap Test Suite (`npx --yes tsx --test src/game/rules.test.ts`)** — **PASSED (`14 / 14`)**
   - Verified 10 worlds × 10 levels = 100 levels and 5 characters (`requiredSymbols === 2`, 2 collectible keys per level).
   - Verified sequential level/world unlocking, save sanitization, and all 5 character unlock milestones.
   - Verified entering any exit door with `0/2` or `1/2` keys or any decoy door kills the player and never completes the level.
   - Verified **death NEVER resets collected keys** (`1/2` and `2/2` stay collected across respawn, door stays unlocked at `2/2`, traps/platforms reset cleanly, and only explicit restart resets keys to `0/2`).
   - Verified **surprise wall traps (`WALL_BLADE_EMERGE` & `WALL_TRIDENT`)**: stay dormant/hidden inside walls prior to trigger, emerge on hidden trigger, retract smoothly (`COOLDOWN -> DORMANT`) to avoid softlocks, and appear only in selected middle/late rooms (0 in World 1).
   - Verified zero bounce-pad overhead obstructions, 2-second spawn safety on every level, zero static-hazard overlaps with switches/doors, fair `WALL_BLADE_EMERGE` / `CHASING_SAW_BLADE` circular hitboxes, and crumbling/crushing anti-softlock retractions.
3. **Static Audit of Godot Project (`godot_project/`)** — **PASSED**
   - Audited all 19 `.gd` scripts, 3 `.tscn` scenes, `project.godot`, `export_presets.cfg`, PNG launcher icons (`512×512`), and exported `godot_project/data/levels_100.json`.
   - Verified `GameRoomController.gd` `activated_count` declaration (`var activated_count: int = _count_activated_switches()`), `persisted_key_ids` save/preserve/clear lifecycle, and `SurpriseTrapHelper.gd` modular wall blade/trident step & draw routines.
   - Verified `DoorVisual.gd` renders identical frame/size/colour/glow for real and decoy doors with **zero dots above doors**.
   - Verified collapsible platforms and dormant `POPUP_SPIKES` render without pre-activation warning borders, notches, or floor lines.
   - Verified `project.godot` (`viewport_width=1920`, `viewport_height=1080`, `stretch/mode="canvas_items"`, `stretch/aspect="expand"`, `handheld/orientation=4`) and both `export_presets.cfg` presets (`screen/orientation=4`, `immersive_mode=true`, `edge_to_edge=true`).
   - Verified all scene signal connections match declared methods, zero missing `res://` asset/script paths exist, `0` duplicate exact-geometry rooms exist across 1..100, and `vite-plugin-pwa` was removed from `package.json`.

---

## 3. Failed Checks

- **None** among the checks executable in this environment (earlier failures found during validation on `level_056` switch overlap and `WALL_BLADE_EMERGE` / `WALL_TRIDENT` test harnesses were fixed and re-verified to passing).

---

## 4. Untested Items (Must Be Run Locally With Godot 4.3+ & Android SDK)

1. **Godot Runtime Execution**: Opening `godot_project/project.godot` in Godot 4.3+, verifying zero parser warnings/errors at runtime in `MainMenu.tscn` and `GameRoom.tscn`, and playtesting live frame rendering.
2. **Android APK Compilation**: Exporting `builds/android/UNSTABLE_debug.apk` and signed `builds/android/UNSTABLE_release.apk` with Godot 4.3+, OpenJDK 17, Android SDK 34, and Gradle.
3. **Android Emulator & Physical Phone Testing**:
   - Locked landscape launch directly from the UNSTABLE home-screen icon (`orientation=4`).
   - Fullscreen 16:9 / wide-aspect rendering and notch/cutout safe areas (`DisplayServer.get_display_safe_area()`).
   - Multi-touch simultaneous movement + jump + restart responsiveness and haptic vibration.
   - Airplane-mode offline local save/resume (`NOTIFICATION_APPLICATION_PAUSED` / `NOTIFICATION_APPLICATION_RESUMED` / back button).
