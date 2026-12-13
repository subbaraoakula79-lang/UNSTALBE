# UNSTABLE — 20-Level Validation & Test Report

## TypeScript 60Hz Physics & Unit Verification (Executed in Sandbox)
- **Playability Solver (`npx --yes tsx src/game/verifyAll20Levels.ts`)**: **20 / 20 PASS** — every stage from `level_001` through `level_020` (`THE UNSTABLE CORE`) solved frame-by-frame at 60Hz using real player inputs and checkpoint respawns.
- **Automated Test Suite (`npx --yes tsx --test src/utils/apkDownload.test.ts src/game/rules.test.ts`)**: **15 / 15 PASS** — verifies 20 levels / 4 worlds / 5 characters, zero keys, `>= 1` sequential door per level, 2s spawn safety, zero-hint dormant hazard non-lethality, `FOLLOWING_SPIKES` ground-lock & reset, `FAKE_WALL` / `DISAPPEARING_CEILING` / `APPEAR_ON_TRIGGER` / `isFakeDecoy`, `180°` room rotation screen-aligned controls, Level 20 5-phase Core Warden checkpoints, Save v3 sanitization rejecting `level_021+`, and APK manifest helpers.

## Godot Project Sync & Honest Sandbox Limits
- **`godot_project/tests/verify_unstable_suite.gd`**: Updated for 20 levels / 4 worlds, `range(1, 21)`, `level_004` `FOLLOWING_SPIKES`, `level_012` `APPEAR_ON_TRIGGER`, `level_014` vertical scrolling (`1620px`), and `level_020` Core Warden boss + checkpoints.
- **Not Executed in Sandbox**: Native Godot CLI (`godot4`) and Android SDK (`apksigner` / `adb`) are not installed inside this cloud container, so `verify_unstable_suite.gd` could not be executed via Godot headless here and **no updated `.apk` binary was compiled here**. Use `ANDROID_APK_BUILD_GUIDE.md` on a Godot 4.3+ + Android SDK environment to run the Godot suite and export the `.apk`.
