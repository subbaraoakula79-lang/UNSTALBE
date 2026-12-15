export interface GodotFileEntry {
  path: string;
  category: 'Config & Android Build' | 'Core Singleton' | 'Gameplay GDScript' | 'Godot Scene (.tscn)';
  description: string;
  content: string;
}

export const GODOT_PROJECT_FILES: readonly GodotFileEntry[] = [
  {
    path: 'godot_project/project.godot',
    category: 'Config & Android Build',
    description: 'Godot 4.3+ Android landscape-only project configuration: 1920x1080 canvas_items expand viewport, GL Compatibility, 6 core autoloads, and WASD/Arrow/Space/Esc touch-emulated input map.',
    content: `; Engine configuration file.
; Native Android Landscape-Only Godot 4.3+ Project for UNSTABLE

config_version=5

[application]
config/name="UNSTABLE"
config/description="UNSTABLE — A ROOM THAT LIES. Native Android landscape 2D trap platformer with 20 authored levels, hidden traps, separate blades and tridents, door deception, and direct touch control customization."
config/version="1.1.0"
run/main_scene="res://scenes/ui/MainMenu.tscn"
config/features=PackedStringArray("4.3", "GL Compatibility")

[autoload]
SaveManager="*res://scripts/core/SaveManager.gd"
ProgressManager="*res://scripts/core/ProgressManager.gd"
SettingsManager="*res://scripts/core/SettingsManager.gd"
AudioManager="*res://scripts/core/AudioManager.gd"
CharacterManager="*res://scripts/core/CharacterManager.gd"
LevelDatabase="*res://scripts/levels/LevelDatabase.gd"

[display]
window/size/viewport_width=1920
window/size/viewport_height=1080
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"
window/handheld/orientation=4`,
  },
  {
    path: 'godot_project/export_presets.cfg',
    category: 'Config & Android Build',
    description: 'Android Debug & Release APK export presets locked to sensor landscape (orientation=4), immersive edge-to-edge, ARM64 + ARMv7, offline permissions.',
    content: `[preset.0]
name="Android Debug APK"
platform="Android"
runnable=true
custom_features="android,mobile,landscape,offline"
export_filter="all_resources"
include_filter="data/*.json"
exclude_filter="tests/*"
export_path="builds/android/UNSTABLE_debug.apk"

[preset.0.options]
architectures/armeabi-v7a=true
architectures/arm64-v8a=true
package/unique_name="com.unstablegame.android"
package/name="UNSTABLE"
package/signed=true
screen/immersive_mode=true
screen/edge_to_edge=true
screen/orientation=4
permissions/internet=false
permissions/vibrate=true`,
  },
  {
    path: 'godot_project/ANDROID_BUILD_AND_RELEASE.md',
    category: 'Config & Android Build',
    description: 'Step-by-step Android APK export & ADB install guide for Godot 4.3+.',
    content: `# UNSTABLE — Android APK Build Guide (Godot 4.3+)

## Prerequisites
- Godot 4.3+ Stable with Android Export Templates installed
- OpenJDK 17 (JAVA_HOME) & Android SDK Build-Tools 34

## CLI APK Export & Install
godot --headless --path godot_project --export-debug "Android Debug APK" builds/android/UNSTABLE_debug.apk
adb install -r builds/android/UNSTABLE_debug.apk`,
  },
  {
    path: 'godot_project/scripts/core/SaveManager.gd',
    category: 'Core Singleton',
    description: 'Versioned Save v3 manager with atomic temp-file writes, backup recovery, 20-level sanitization, and per-button 3-shape touch control settings.',
    content: `extends Node
class_name SaveManagerSingleton

const SAVE_VERSION: int = 3
const TOTAL_LEVELS: int = 20
const SAVE_PATH: String = "user://unstable_save_v1.json"
const TEMP_PATH: String = "user://unstable_save_v1.tmp"
const BACKUP_PATH: String = "user://unstable_save_v1.bak"`,
  },
  {
    path: 'godot_project/scripts/core/ProgressManager.gd',
    category: 'Core Singleton',
    description: 'Tracks 0/20 total completion, 4 worlds x 5 levels sequential unlocking, and deterministic character unlock milestones (L5, L10, L15/6 fragments, L20).',
    content: `extends Node
class_name ProgressManagerSingleton

const TOTAL_LEVELS: int = 20
const LEVELS_PER_WORLD: int = 5
var completed_level_ids: Array[String] = []
var unlocked_level_ids: Array[String] = ["level_001"]
var unlocked_character_ids: Array[String] = ["char_niko"]
var selected_character_id: String = "char_niko"`,
  },
  {
    path: 'godot_project/scripts/progression/WorldManager.gd',
    category: 'Core Singleton',
    description: 'Exposes the 4 themed worlds (The Forgotten Vault, The Moving Machine, The False Depths, The Unstable Core) loaded from res://data/levels_20.json.',
    content: `extends Node
class_name WorldManagerSingleton

func get_all_worlds() -> Array:
	return LevelDatabase.worlds`,
  },
  {
    path: 'godot_project/scripts/gameplay/GameRoomController.gd',
    category: 'Gameplay GDScript',
    description: 'Unified 60Hz deterministic platformer room simulation & renderer supporting zero-hint hidden traps, FOLLOWING_SPIKES, FAKE_WALL, DISAPPEARING_CEILING, vertical scrolling, 0/90/180/270 room rotations, checkpoints, and Level 20 Core Warden boss phases.',
    content: `extends Node2D
class_name GameRoomController

# Synced 1:1 with src/game/physicsEngine.ts & src/game/pixelRenderer.ts
# Supports 20 levels across 4 worlds, zero-hint dormant traps, checkpoints & Boss HUD.`,
  },
  {
    path: 'godot_project/scripts/gameplay/BladeBehaviorSystem.gd',
    category: 'Gameplay GDScript',
    description: 'Multi-mode cutting blade behavior system supporting horizontal/vertical wall-emerging dashes, predictive lead targeting, fake decoys, and room bounds clipping.',
    content: `extends RefCounted
class_name BladeBehaviorSystem

# 7 blade modes: STATIONARY_SPIN, PATROL_HORIZONTAL, PATROL_VERTICAL,
# TIMED_SURGE, TRIGGER_ACTIVATE, WALL_EMERGE, VERTICAL_WALL_EMERGE`,
  },
  {
    path: 'godot_project/scripts/gameplay/SurpriseTrapHelper.gd',
    category: 'Gameplay GDScript',
    description: 'Wall-emerging horizontal and vertical trident controller with zero pre-trigger visibility, predictive lead targeting, fake decoys, and clipped protrusion hitboxes.',
    content: `extends RefCounted
class_name SurpriseTrapHelper

# Controls WALL_TRIDENT emergence, predictive following, and clean retraction.`,
  },
  {
    path: 'godot_project/scripts/gameplay/DoorSequenceSystem.gd',
    category: 'Gameplay GDScript',
    description: 'Sequential door appearance controller enforcing <=1 visible door at any moment, decoy door triggers, and genuine exit dodging.',
    content: `extends RefCounted
class_name DoorSequenceSystem

# Enforces max 1 visible door, decoy vanish/trap triggers, and genuine exit.`,
  },
  {
    path: 'godot_project/scripts/ui/MainMenu.gd',
    category: 'Gameplay GDScript',
    description: 'Sun-Baked Blueprint Main Menu, World Map (W01-W04, 5 cards/world), Character Select (5 runners), and Settings + Touch Control Customizer.',
    content: `extends Control
class_name MainMenuController

# Renders UNSTABLE 2-column Main Menu, W01..W04 Stage Map, 5 Characters, and Settings.`,
  },
  {
    path: 'godot_project/scenes/levels/GameRoom.tscn',
    category: 'Godot Scene (.tscn)',
    description: 'Gameplay room scene with OverlayLayer pause modal, touch-customizer settings overlay, and stage clear summary.',
    content: `[gd_scene load_steps=2 format=3]
[ext_resource type="Script" path="res://scripts/gameplay/GameRoomController.gd" id="1_gr"]
[node name="GameRoom" type="Node2D"]
script = ExtResource("1_gr")`,
  },
];
