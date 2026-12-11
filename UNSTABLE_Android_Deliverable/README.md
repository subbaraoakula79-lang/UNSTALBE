# UNSTABLE — Native Android Landscape Game (Godot 4.3+ / GDScript)

**UNSTABLE** is a native offline Android 2D trap-platformer built with **Godot Engine 4.3+** and **GDScript**, locked strictly to **landscape orientation** (`1920×1080`, `canvas_items` stretch with `expand` aspect).

---

## Key Features Implemented

- **Native Android Landscape Lock (`orientation = 4`)**: `project.godot` and both presets in `export_presets.cfg` enforce `SCREEN_SENSOR_LANDSCAPE` (`4`) with fullscreen immersive display, edge-to-edge rendering, and `DisplayServer.get_display_safe_area()` padding for Android cutouts and camera notches.
- **100 Unique Levels Across 10 Worlds (`data/levels_100.json`)**:
  - 10 handcrafted/structured worlds × 10 levels = **100 levels** (`level_001`–`level_100`) with deterministic platform width variations, progressive trap combinations, zero exact-geometry duplicates, and mandatory sequential unlocking (`1` door unlocks the next).
- **Two-Key Door System & Key Persistence on Death**:
  - Every level contains **2 collectible golden keys** and requires **2/2** to unlock the exit door (HUD badge displays `0/2`, `1/2`, `2/2`).
  - Collecting a key persists its state for the active level session across **any death** (pits, spikes, saws, blades, tridents, decoy doors, locked doors): dying respawns the player at the level start and resets traps/platforms while **preserving collected keys** (`1/2` or `2/2`). Keys reset to `0/2` only on explicit level reset, returning to the Main Menu, or advancing to another level.
  - Real and fake/decoy doors share `DoorVisual.gd` so frame, size, colour, neon glow, and animation are identical with **zero status dots above doors**.
- **Unexpected Surprise Traps (`GameRoomController.gd` & `SurpriseTrapHelper.gd`)**:
  - Normal and collapsing platforms look identical before activation (no warning borders or cracks).
  - Dormant floor spikes (`POPUP_SPIKES`) remain hidden until triggered with zero floor marker lines.
  - **Surprise Cutting-Blade Walls (`WALL_BLADE_EMERGE`)** emerge from hidden wall slots on approach, spin across corridors, and retract cleanly.
  - **Sudden Trident Wall Traps (`WALL_TRIDENT`)** burst from hidden wall slots in selected middle/late levels, hold briefly, and retract smoothly back inside the wall to avoid softlocks.
- **5 Distinct Playable Characters (`CharacterSpriteDrawer.gd`)**:
  - **Niko** (obsidian + cyan core/rim highlight, clearly visible against dark-purple floors), **Pip** (Scout Bot), **Mira** (Pathfinder), **Bolt** (Daredevil), and **Phantom** (`char_echo`, Crown of 100).
- **100% Offline Local Storage**:
  - `SaveManager.gd` writes atomic JSON saves to `user://unstable_save_v1.json` with backup recovery (`user://unstable_save_v1.bak`).

---

## Deliverable Contents

```
UNSTABLE_Android_Deliverable/
├── README.md
├── ANDROID_APK_BUILD_GUIDE.md
├── TEST_REPORT.md
├── UNSTABLE_godot_project.zip
└── godot_project/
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

## Quick Open in Godot 4.3+

1. Extract `UNSTABLE_godot_project.zip` or open `godot_project/project.godot` directly in **Godot 4.3+** (Standard edition).
2. Run main scene `res://scenes/ui/MainMenu.tscn`.
3. Follow `ANDROID_APK_BUILD_GUIDE.md` to compile `UNSTABLE_debug.apk` or a signed `UNSTABLE_release.apk` for Android.
