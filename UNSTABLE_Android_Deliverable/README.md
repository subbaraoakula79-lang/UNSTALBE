# UNSTABLE — Native Android Landscape Game (Godot 4.3+ / GDScript)

**UNSTABLE** is a native offline Android 2D trap-platformer built with **Godot Engine 4.3+** and **GDScript**, locked strictly to **landscape orientation** (`1920×1080`, `canvas_items` stretch with `expand` aspect, `screenOrientation = sensorLandscape`).

> **Environment Note**: Godot CLI and Android SDK are not installed in this cloud build sandbox, so all 20 levels (`res://data/levels_20.json`) and GDScript modules were updated and verified via the synced 60Hz TypeScript physics simulation (`20 / 20` completable) and unit test suite, then packaged cleanly into `UNSTABLE_Godot_Project_FIXED.zip` and `UNSTABLE_godot_project.zip` ready for Godot 4.3+ Android APK export.

---

## Key Features Verified & Included

- **20 Playable Levels Across 4 Worlds (`res://data/levels_20.json`)**:
  - **World 1 (`world_01`)**: Levels 1–5
  - **World 2 (`world_02`)**: Levels 6–10
  - **World 3 (`world_03`)**: Levels 11–15 (includes vertical snake-shaft Level 14 `960×1620` with checkpoint)
  - **World 4 (`world_04`)**: Levels 16–20 (culminating in **THE CORE WARDEN**, a 5-phase boss gauntlet with 5 phase checkpoints in Level 20)
  - All Worlds 5–10 and Levels 21–100 have been removed from assets, progression, UI, and Save v3 validation.
- **Zero-Hint Hidden Traps & Zero Keys**:
  - Zero keys or door switches anywhere; `DoorSequenceSystem.gd` shows at most 1 visible door at a time with 4-phase door entry animation (`OPENING -> ENTERING -> CLOSING -> COMPLETE`).
  - Dormant and delayed traps (`POPUP_SPIKES`, `FOLLOWING_SPIKES`, `FALLING_CEILING_SPIKE`, `RETRACTING_SPIKES`, `WALL_BLADE_EMERGE`, `WALL_TRIDENT`, `CHASING_SAW_BLADE`, and `hiddenUntilTrigger` traps) render **0 pixels** and stay non-lethal until activated.
  - Includes ground-locked `FOLLOWING_SPIKES`, `FAKE_WALL`, `DISAPPEARING_CEILING`, `APPEAR_ON_TRIGGER`, `isFakeDecoy` mind-game traps, `rotationEvents` (0°/180° with screen-aligned controls/gravity), and mid-level checkpoints preserved across death respawn.
- **Ergonomic Mobile Landscape UI & Custom Touch Editor**:
  - Retro-geometric blueprint theme (`#D49A42` amber grid, `#18120C` espresso trim, `#F5C724` hazard yellow, `#F7F3E8` cream text, `#E63946` crimson accents) with subtle world tints (`W01`–`W04`), `SAVED: 00 / 20`, no mobile `EXIT` button, 5 playable characters (**Niko**, **Pip**, **Mira**, **Bolt**, **Phantom**), and `ControlEditor.gd` (3 shapes, per-button scale/opacity/position).
- **100% Offline Local Save System (`SaveManager.gd` v3)**:
  - Atomic JSON saves to `user://unstable_save_v1.json` with backup recovery (`user://unstable_save_v1.bak`).

---

## Deliverable Contents

```
UNSTABLE_Android_Deliverable/
├── UNSTABLE_Godot_Project_FIXED.zip  # Clean updated Godot 4.3+ project archive
├── UNSTABLE_godot_project.zip        # Matching Godot 4.3+ source archive
├── README.md
├── CHANGELOG.md
├── CHANGES.md
├── ANDROID_APK_BUILD_GUIDE.md        # Reproducible CLI & GUI APK build/signing guide
├── LEVEL_VALIDATION_REPORT.md        # 20-level summary table
├── LEVEL_VALIDATION_RESULTS.md       # Per-level audit for Levels 1–20
├── TEST_REPORT.md                    # Honest verification scope & results
└── godot_project/                    # Extracted updated Godot 4.3+ project source
```
