# UNSTABLE — Changelog (20-Level Redesign & Sun-Baked Blueprint UI)

## 20-Level / 4-World Final Release Structure
- **Scope Focused to 20 Levels / 4 Worlds**: Removed Worlds 5–10 and Levels 21–100 across `levels_20.json`, `WorldManager.gd`, `ProgressManager.gd`, `SaveManager.gd` (v3 sanitization), `MainMenu.gd`, and `verify_unstable_suite.gd`. World 1–4 contain 5 stages each (`level_001`–`level_020`), ending with the 5-phase **THE CORE WARDEN** boss gauntlet in Level 20.
- **Zero-Hint Hidden Traps**: All dormant/delayed traps (`POPUP_SPIKES`, `FOLLOWING_SPIKES`, `FALLING_CEILING_SPIKE`, `RETRACTING_SPIKES`, `WALL_BLADE_EMERGE`, `WALL_TRIDENT`, `CHASING_SAW_BLADE`, and `hiddenUntilTrigger` spikes/walls) render 0 pixels and stay non-lethal until activated.
- **New Trap & Chamber Mechanics**:
  - Ground-locked `FOLLOWING_SPIKES` triggered only on movement inside the trigger zone, reversing with horizontal player direction and resetting cleanly on death.
  - `FAKE_WALL`, `DISAPPEARING_CEILING`, `APPEAR_ON_TRIGGER`, `isFakeDecoy` harmless bluff traps, sequential decoy door bypass protection (`DoorSequenceSystem.gd`), `rotationEvents` (0°/180° with screen-aligned controls/gravity), vertical shaft scrolling in Level 14 (`960×1620`), and checkpoint persistence across ordinary death respawn.
- **Retro-Geometric Sun-Baked Blueprint UI**:
  - Updated `UITheme.gd`, `MainMenu.gd`, `GameRoomController.gd`, and `SettingsPanelBuilder.gd` to `#D49A42` / `#18120C` / `#F5C724` / `#F7F3E8` / `#E63946` with per-world tint shifts (`W01`–`W04`), `SAVED: 00 / 20`, no mobile `EXIT` button, 2-row customizer toolbar in Settings, and compact in-game HUD.
