# UNSTABLE — Changelog (Gameplay, Trap AI & Modern Colorful Pixel Art Redesign)

## Gameplay 2.0 — Zero Keys, Sequential Doors, Door-Entry Animation, Custom Touch Editor & Exact Reference UI
- **Complete Key Removal**: Removed all 200 key pickups, key inventory, key HUD/UI, and `key_collect` SFX/haptics while preserving level/character progression saves.
- **Sequential Door Appearance System**: Added `DoorSequenceSystem.gd` enforcing at most 1 visible door at any moment across all 100 levels (61 multi-door sequential levels + 39 direct levels); fake doors look identical to genuine doors, vanish/trigger fair surprises, and advance to the next door.
- **4-Phase Character Entering Final Door Animation**: Genuine exit now locks conflicting inputs, smoothly opens the door (`door_open`), walks/scales/fades the character behind `DoorVisual.draw_door_frame_overlay`, closes the door (`door_close`), and transitions cleanly to level completion & next-level unlock.
- **Hidden Calm-Before-Chaos Traps & Fast Wall Blades/Tridents**: Added fast horizontal (`WALL_EMERGE`) and vertical ceiling/floor (`VERTICAL_WALL_EMERGE`) wall blades, fast `WALL_TRIDENT` strikes, `activationDelay`, `triggerBehind`, and `chainAfterTrapId` sequenced traps with strict visible-only hitboxes and `>= 42px` safe spawn clearance.
- **Customizable Touch Controls & Live Editor**: Extended `SaveManager` & `SettingsManager` with persisted `control_layout`, `button_size`, `button_opacity`, and safe-area-clamped custom button positions; added full-screen drag-and-drop `ControlEditor.gd` launched from Settings (both Main Menu and Pause).
- **Exact Reference UI Recreation (Zero Purple)**: Recreated Main Menu, Gameplay HUD (`WORLD X - LEVEL Y`, no keys), Level Map, Character Select, 2-column Settings with live mini preview, and cyan-accented Pause panel using the exact `#06152B / #092441 / #103454 / #20DDF5 / #FFD21C / #78E83E / #FF633F / #F4F8FF` palette.

- **Visual Identity (Modern Colorful Pixel Art, Zero Purple)**:
  - Updated `UITheme.gd`, `MainMenu.gd`, `MainMenu.tscn`, `DoorVisual.gd`, `CharacterSpriteDrawer.gd`, `GameRoomController.gd`, and all 10 world palettes in `levels_100.json`.
  - Deep navy twilight skies, pale-cyan moon & pixel castle silhouettes, bright yellow primary CTAs (`#FFD447`), cyan highlights (`#35D6E8`), lime-green platform turf caps (`#8CE95A`), coral-orange danger hazards (`#FF5E5B` / `#FF7A45`), and all 5 upgraded pixel-art characters (Niko with coral-orange scarf & cyan eyes, Pip bot, Mira hooded rogue, Bolt lime sprinter, Phantom icy cyan ghost).
- **Seamless Platforms & Zero Dormant Trap Hints**:
  - Replaced per-block outlines in `GameRoomController.gd` with neighbor-aware seamless terrain joining (`_has_normal_neighbor`) and world-aligned pixel stone details.
  - Normal and dormant collapsing platforms render 100% identically prior to trigger; real and fake doors render 100% identically via `DoorVisual.gd`; dormant spikes, wall blades, and wall tridents remain completely hidden until activated.
- **Reusable Multi-Mode Moving Blade System & Varied Wall Tridents**:
  - Added `godot_project/scripts/gameplay/BladeBehaviorSystem.gd` supporting 6 authored deterministic modes: `STATIONARY_SPIN`, `PATROL_HORIZONTAL`, `PATROL_VERTICAL`, `WALL_EMERGE`, `TIMED_SURGE`, and `TRIGGER_ACTIVATE` (with a >=42px minimum clearance guard preventing spawn-on-player).
  - Upgraded `SurpriseTrapHelper.gd` with per-level `holdDuration`, `retractSpeed`, `triggerDistance`, smooth eased emergence, and strictly clipped protruding collision hitbox (`get_wall_trident_hitbox`).
- **Deliberate Variety & Silence Before The Storm Across 100 Levels**:
  - Authored varied blade modes, 18 unique `WALL_BLADE_EMERGE` traps, 19 varied `WALL_TRIDENT` placements, and calmer opening rooms across 65 individually tuned levels + all 10 world palettes in `levels_100.json`.
  - Removed constant pre-warning chimes on subtle falling platforms so surprise traps activate crisply without noisy pre-alarms.
- **Circular Low-Opacity Mobile Touch Controls**:
  - Updated gameplay touch controls to clean circular translucent pads with crisp directional arrows, simultaneous multi-touch movement + jump, and zero overlap across 5 tested Android landscape aspect ratios.
