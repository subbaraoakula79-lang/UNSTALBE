# UNSTABLE — Asset & Plugin Evaluation Report + Asset Licence Manifest

## 1. Evaluated Third-Party Plugins & Art Packs

| Asset / Plugin | Source URL | Licence | Godot 4.3 & Android Compatibility | Integration Decision & Rationale |
| :--- | :--- | :--- | :--- | :--- |
| **TouchKit (Full)** by callmenath | `https://callmenath.itch.io/touchkit` | Commercial paid store licence (~$4.99 USD on itch.io) | Godot 4 GDScript / Android compatible | **Not integrated.** Requires separate paid purchase/redistribution licence and does not expose UNSTABLE's Sun-Baked Vault styling or exact per-button 3-shape studio. Replaced cleanly by UNSTABLE's upgraded native GDScript `SettingsManager` + `ControlEditor`. |
| **TouchKit Lite** by callmenath | `https://callmenath.itch.io/touchkit-lite` | MIT License (Free) | Godot 4 GDScript / Android compatible | **Not integrated.** Omits the in-game layout editor, resize handles, custom shapes, and save persistence (gated to paid Full version); installing it would duplicate UNSTABLE's native multitouch finger-ID engine and create overlapping input layers. |
| **Kenney Pixel Platformer** | `https://kenney.nl/assets/pixel-platformer` | CC0 1.0 Universal (Public Domain) | Standard PNG sprites/tiles, Android compatible | **Evaluated, intentionally not mixed.** While legally free for commercial use, its pastel cartoon tile style clashes with UNSTABLE's cohesive **Sun-Baked Vault** warm sandstone / deep espresso geometric aesthetic and five original characters. |
| **Kenney Platformer Art Pixel** | `https://kenney.nl/assets/platformer-art-pixel` | CC0 1.0 Universal (Public Domain) | Standard PNG sprites/tiles, Android compatible | **Evaluated, intentionally not mixed.** Kept 100% cohesive procedural Sun-Baked Vault chamber geometry and all five original UNSTABLE characters. |

---

## 2. Active Bundled Asset Licence Manifest

All assets shipped inside `UNSTABLE_debug.apk` / `UNSTABLE_Android.apk` are verified clean for commercial and offline Android distribution:

| Asset Name | Location in Project | Author / Source | Licence |
| :--- | :--- | :--- | :--- |
| **Inter Variable Font** (`Inter-Variable.ttf`) | `res://assets/fonts/Inter-Variable.ttf` | Rasmus Andersson (Inter Font Project) | SIL Open Font License 1.1 (`res://assets/fonts/OFL.txt`) |
| **UNSTABLE Launcher Icons** (`icon.png`, `icon_adaptive.png`) | `res://assets/ui/` | Original UNSTABLE Project Asset | Project Proprietary / Original |
| **5 Original Characters** (Niko, Pip, Mira, Bolt, Phantom) | Procedural pixel renderer (`CharacterSpriteDrawer.gd`) | Original UNSTABLE Project Asset | Project Proprietary / Original |
| **Sun-Baked Vault Chambers, Traps, Blades, Tridents & Doors** | Procedural pixel renderers (`GameRoomController.gd`, `BladeBehaviorSystem.gd`, `SurpriseTrapHelper.gd`, `DoorVisual.gd`) | Original UNSTABLE Project Asset | Project Proprietary / Original |
| **Offline Procedural Ambient Music & SFX** | Runtime PCM synth (`AudioManager.gd`) | Original UNSTABLE Project Asset | Project Proprietary / Original |
| **Native Per-Button Touch Controls & Control Studio** | `SettingsManager.gd`, `ControlEditor.gd`, `SettingsPanelBuilder.gd` | Original UNSTABLE Project Asset | Project Proprietary / Original |
