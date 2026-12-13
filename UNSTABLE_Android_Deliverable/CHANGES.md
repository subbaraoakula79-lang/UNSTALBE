# UNSTABLE — Changelog (`CHANGES.md`)

All updates were applied directly inside `godot_project/` and mirrored in the web simulation (`src/game/`).

- **20-Level / 4-World Trim**: Replaced `data/levels_100.json` with `data/levels_20.json` (Levels 1–20 across `world_01`–`world_04`), updated `WorldManager.gd`, `ProgressManager.gd`, `SaveManager.gd` (v3 sanitization clamping out obsolete `level_021+`), `MainMenu.gd` (`W01`–`W04`), and `verify_unstable_suite.gd`.
- **Zero Keys & Sequential Doors (`DoorSequenceSystem.gd`)**: Enforces at most 1 visible door at a time, 4-phase door-entry animation, and clean fake-door bypass handling (`step_sequence`) so alternate lower paths never softlock.
- **Hidden Zero-Hint Traps & Boss Checkpoints (`GameRoomController.gd`)**: Dormant/delayed hazards render 0 pixels and stay non-lethal until activated; supports ground-locked `FOLLOWING_SPIKES`, `FAKE_WALL` (floor-to-ceiling span trigger fix), `DISAPPEARING_CEILING` (360px slab trigger fix), `APPEAR_ON_TRIGGER`, `isFakeDecoy` bluff hazards, `rotationEvents` (0°/180° screen-aligned controls), Level 14 vertical scrolling (`960×1620`), and Level 20 5-phase **THE CORE WARDEN** boss checkpoints (`respawn_from_checkpoint`).
- **Playability Geometry Fixes (`levels_20.json`)**: Segmented overly wide single-block crumble spans in Levels 5, 18, and 20 and made Level 20 Phase V `CHASING_SPIKE_WALL` (`l20_p5_wall`) `hiddenUntilTrigger: true` so it emerges behind the runner instead of blocking the gap landing zone.
