# UNSTABLE — Gameplay 2.0 Verification & APK Report

## Automated Godot 4.3 Runtime Suite (`verify_unstable_suite.gd`)
- **Result**: **5/5 Groups PASSED (0 errors)**
- **Group A — Static & Asset Integrity**: 24/24 GDScript files loaded & instantiable, `Inter-Variable.ttf` loaded, 0 purple/violet hexes across all scripts/scenes/10 world palettes, 0 legacy key references or `key_collect` SFX, new `door_appear`/`door_vanish`/`door_open`/`door_close` SFX + looping ambient music verified, 6/6 Autoloads, 100 levels / 10 worlds / 5 characters verified.
- **Group B — UI, Pause, Settings, ControlEditor & Multitouch**: MainMenu/GameRoom/Player scenes instantiated; Pause freeze/resume preserves player position; Settings + interactive `ControlEditor` drag-reposition, safe-area clamping, presets (`standard`, `left_handed`, `right_handed`, `custom`), button size (`small`, `medium`, `large`), button opacity (`35%–100%`), save/reload persistence & Reset to Default verified; simultaneous multitouch `RIGHT + JUMP` + clean release verified; 0 overlap & 0 out-of-bounds across 5 Android landscape aspect ratios (`1920x1080`, `2340x1080`, `2400x1080`, `1920x1200`, `1280x720`).
- **Group C — Sequential Doors & 4-Phase Door-Entry Animation**: Strict `<= 1` visible door invariant enforced; fake doors advance sequence and never complete a level; death resets door sequence to step 0 inside the same level; genuine exit door triggers full 4-phase animation (`OPENING -> ENTERING -> CLOSING -> COMPLETE`), locks conflicting touch inputs, opens doorway, walks/scales/fades character behind doorway frame overlay, closes door, guards against double-completion, and sequentially unlocks next level. All 5 characters select, persist, and share identical `16x22` hitbox.
- **Group D — Fast Wall Blades, Tridents & Chained Traps**: All 7 blade modes verified (`STATIONARY_SPIN`, `PATROL_HORIZONTAL`, `PATROL_VERTICAL`, `TIMED_SURGE`, `TRIGGER_ACTIVATE` with `>= 42px` anti-spawn-on-player clearance, fast horizontal `WALL_EMERGE`, fast vertical `VERTICAL_WALL_EMERGE`), fast `WALL_TRIDENT` with clipped protruding hitbox & `chainAfterTrapId` chaining, seamless platform neighbor joining, `APPEAR_ON_TRIGGER`, and `POPUP_SPIKES` respawn reset.
- **Group E — All 100 Levels**: 100/100 zero keys, 100/100 max-1-door sequential, 100/100 2.0s spawn-safe, 100/100 same-level respawn, 100/100 door-entry animation & sequential unlock (`28` wall blades, `19` wall tridents, `61` multi-door levels).

## Native Android APK Build Verification
- **Artifact**: `godot_project/builds/android/UNSTABLE_debug.apk` (also synced to `UNSTABLE_debug.apk`, `UNSTABLE_Android.apk`, `public/downloads/UNSTABLE_debug.apk`, `UNSTABLE_Android_Deliverable/`)
- **Size**: `48,808,677` bytes (`46.55 MB`)
- **SHA-256**: `6d34e41c4cda1af51c4812f204a22af9b8a65aafd24ad3a1917a2d476819b5dd`
- **Package**: `com.unstablegame.android` (`minSdk 21`, `targetSdk 34`, ABIs: `arm64-v8a` + `armeabi-v7a`)
- **Signing**: `apksigner verify` PASS (v1, v2, v3 schemes verified)
- **Packaging**: Compiled `.gdc` scripts (`DoorSequenceSystem.gdc`, `ControlEditor.gdc`, `BladeBehaviorSystem.gdc`, `SurpriseTrapHelper.gdc`, `DoorVisual.gdc`, `GameRoomController.gdc`, `MainMenu.gdc`, `SettingsPanelBuilder.gdc`) + `levels_100.json` bundled; `0` test files bundled.

## Testing Scope & Honest Environment Limits
- **Verified**: Static checks, full Godot 4.3 headless scene/physics/state runtime tests across all 100 levels, and real Android SDK 34 APK signing/badging/archive inspection.
- **Not Verified in Container**: Physical Android touchscreen playtesting and GPU-rendered visual screenshots could not be captured because this Linux container runs headless without an X11/Wayland display server (`Xvfb` is not installed) or Android device/emulator.
