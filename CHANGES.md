# UNSTABLE — Changelog (`CHANGES.md`)

All changes below were made directly inside the existing `godot_project/` architecture without rewriting the project or removing existing features.

---

## 1. GDScript Compilation & Gameplay Bug Fixes
- **`godot_project/scripts/gameplay/GameRoomController.gd`**:
  - Fixed Godot 4.3 parse error at `_style_overlays()` (`Cannot infer the type of "vbox"`) by explicitly typing `for overlay: PanelContainer in [pause_panel, clear_panel]: var vbox: Node = overlay.get_node_or_null("VBox")`.
  - Fixed same-frame door unlock timing after collecting Key 2: immediately recomputes `activated_count` and unlocks `door["open"]` right after switch collection before step 7/8 hazard and door checks so touching the door on the exact same frame never triggers a false locked-door kill.
  - Verified and retained full key persistence across all ordinary death sources (`_kill_player` → `_load_room(ProgressManager.current_level_id, true)`) so `1/2` and `2/2` collected keys survive death while traps, platforms, blades, and tridents reset cleanly; keys reset to `0/2` only on explicit manual reset (`R` / Reset Level), returning to Main Menu, switching levels, or Reset Progress.
  - Added a brief, unobtrusive dark-purple neon death/respawn feedback banner showing the death cause and saved key count (`KEYS SAVED 1/2` / `2/2`) during the 0.34s death burst.

## 2. Dark-Purple Neon Pixel-Art Visual Unification
- **`godot_project/scenes/ui/MainMenu.tscn` & `godot_project/scripts/ui/MainMenu.gd`**:
  - Replaced legacy warm brown/ochre menu colors with UNSTABLE's unified dark-purple neon violet/magenta pixel-art aesthetic (`#160A29` obsidian violet, `#261245` deep purple panels, `#9359E8` neon violet borders, `#E879F9` magenta accents, `#FACC15` neon gold primary CTA, `#F5F3FF` crisp lavender-white typography).
- **`godot_project/scripts/gameplay/GameRoomController.gd`**:
  - Unified Pause Overlay, Clear Overlay, top-left stage/key HUD badge, neon death particles, and Android multi-touch controls (`<`, `>`, `^`, `R`, `||`, `X`) to the same dark-purple neon violet/magenta palette.
  - Confirmed zero pre-activation visual hints on collapsing platforms and dormant floor spikes, and 100% identical real/fake doors via shared `DoorVisual.gd` with zero dots above doors.

## 3. Procedural Retro Audio & Haptic Feedback
- **`godot_project/scripts/core/AudioManager.gd`**:
  - Added dedicated procedural offline retro SFX: `key_collect` (dual ascending chime), `spike_emerge` (sharp metallic snap), `trident_thrust` (punchy metallic lunge), and `respawn` (materialization shimmer), plus balanced volumes and mobile haptic pulses.
- **`godot_project/scripts/gameplay/SurpriseTrapHelper.gd` & `GameRoomController.gd`**:
  - Wired `trident_thrust` to `WALL_TRIDENT`, `spike_emerge` to `POPUP_SPIKES` & spike-sprouting ledges, `key_collect` to key pickups, and `respawn` to post-death respawns.

## 4. Native Android Export Configuration & Genuine APK Build
- **`godot_project/project.godot`**:
  - Enabled `textures/vram_compression/import_etc2_astc=true` (required by Godot 4.3 Android export).
  - Configured `renderer/rendering_method="gl_compatibility"` and `renderer/rendering_method.mobile="gl_compatibility"` (OpenGL ES 3.0) to remove mandatory Vulkan hardware restrictions and ensure broad Android 5.0–15 device compatibility.
- **`godot_project/export_presets.cfg`**:
  - Configured standard Godot 4.3 Android template export (`gradle_build/use_gradle_build=false`, cleared Gradle-only SDK overrides) so both headless CLI and GUI exports build a genuine aligned, signed `UNSTABLE_debug.apk` cleanly (`com.unstablegame.android`, `arm64-v8a` + `armeabi-v7a`, `screenOrientation=11` landscape-only, `VIBRATE` only / zero `INTERNET` permission).

## 5. Automated Testing, CI Workflow & Documentation
- **`godot_project/tests/verify_unstable_suite.gd`**: Added permanent reproducible Godot 4.3 headless automated test suite (excluded from APK exports via `exclude_filter="tests/*"`) testing all 19 scripts, 3 scenes, 6 autoloads, 12 SFX, key persistence, real/fake door rules, trap lifecycles, character persistence, and all 100 levels.
- **`.github/workflows/android-apk.yml`**: Added reproducible GitHub Actions workflow using Godot 4.3-stable, OpenJDK 17, and Android SDK Build-Tools 34.0.0 to run the Godot 4.3 test suite and export/verify `UNSTABLE_debug.apk`.
- **`.gitignore`**: Added ignore rules for Godot import cache (`godot_project/.godot/`), build outputs (`godot_project/builds/`), `.apk`, and `.keystore`/`.jks` files.
- **Documentation**: Updated `README.md`, `ANDROID_APK_BUILD_GUIDE.md`, `TEST_REPORT.md`, `CHANGES.md`, and `LEVEL_VALIDATION_RESULTS.md` (and synced `UNSTABLE_Android_Deliverable/` + rebuilt `UNSTABLE_godot_project.zip` and `UNSTABLE_debug.apk`).
