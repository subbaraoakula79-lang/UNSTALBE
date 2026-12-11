export interface GodotFileEntry {
  path: string;
  category: 'Config & Android Build' | 'Core Singleton' | 'Gameplay GDScript' | 'Godot Scene (.tscn)';
  description: string;
  content: string;
}

export const GODOT_PROJECT_FILES: readonly GodotFileEntry[] = [
  {
    path: 'UNSTABLE/project.godot',
    category: 'Config & Android Build',
    description: 'Godot 4.x Android landscape-only project configuration: 640x360 16:9 viewport, integer pixel scaling, autoload singletons, and touch input map.',
    content: `; Engine configuration file for UNSTABLE (Godot 4.3 Android Mobile Renderer)
config_version=5

[application]
config/name="UNSTABLE"
config/description="A Room-Based Reality-Bending 2D Trap Platformer for Android with 4 Worlds, 20 Levels, and 5 Playable Characters."
config/version="1.0.0"
run/main_scene="res://scenes/main_menu/MainMenu.tscn"
config/features=PackedStringArray("4.3", "Mobile")

[autoload]
SaveManager="*res://scripts/save/SaveManager.gd"
ProgressManager="*res://scripts/progression/ProgressManager.gd"
WorldManager="*res://scripts/progression/WorldManager.gd"
LevelManager="*res://scripts/gameplay/LevelManager.gd"
SettingsManager="*res://scripts/settings/SettingsManager.gd"
AudioManager="*res://scripts/audio/AudioManager.gd"
CharacterManager="*res://scripts/characters/CharacterManager.gd"
LevelDatabase="*res://scripts/gameplay/LevelDatabase.gd"

[display]
window/size/viewport_width=640
window/size/viewport_height=360
window/stretch/mode="canvas_items"
window/stretch/aspect="expand"
window/stretch/scale_mode="integer"
window/handheld/orientation=0

[rendering]
textures/canvas_textures/default_texture_filter=0
renderer/rendering_method="mobile"
2d/snap/snap_2d_transforms_to_pixel=true
2d/snap/snap_2d_vertices_to_pixel=true`,
  },
  {
    path: 'UNSTABLE/export_presets.cfg',
    category: 'Config & Android Build',
    description: 'Android Debug APK and Google Play Release AAB export presets locked to landscape (orientation=0), minSdk 24, targetSdk 34, ARM64 + ARMv7.',
    content: `[preset.0]
name="Android APK (Debug / Device Test)"
platform="Android"
runnable=true
custom_features="android,mobile,landscape"
export_filter="all_resources"
exclude_filter="tests/*"
export_path="builds/android/UNSTABLE_v1.0.0_debug.apk"

[preset.0.options]
gradle_build/use_gradle_build=true
gradle_build/export_format=0
gradle_build/min_sdk=24
gradle_build/target_sdk=34
architectures/armeabi-v7a=true
architectures/arm64-v8a=true
package/unique_name="com.unstablegame.android"
package/name="UNSTABLE"
package/signed=true
screen/immersive_mode=true
screen/orientation=0
permissions/vibrate=true

[preset.1]
name="Android AAB (Google Play Release)"
platform="Android"
runnable=false
custom_features="android,mobile,landscape,release"
export_filter="all_resources"
exclude_filter="tests/*"
export_path="builds/android/UNSTABLE_v1.0.0_release.aab"

[preset.1.options]
gradle_build/use_gradle_build=true
gradle_build/export_format=1
gradle_build/min_sdk=24
gradle_build/target_sdk=34
architectures/armeabi-v7a=true
architectures/arm64-v8a=true
package/unique_name="com.unstablegame.android"
package/name="UNSTABLE"
package/signed=true
screen/immersive_mode=true
screen/orientation=0
permissions/vibrate=true`,
  },
  {
    path: 'UNSTABLE/ANDROID_BUILD_AND_RELEASE.md',
    category: 'Config & Android Build',
    description: 'Step-by-step Android APK installation and Google Play AAB release signing & CLI export guide.',
    content: `# UNSTABLE — Android APK & Google Play Release AAB Build Guide

## 1. Engine & Android SDK Prerequisites
- Godot 4.3 Stable with Android Export Templates
- OpenJDK 17 (JAVA_HOME)
- Android SDK Platform 34, Build-Tools 34.0.0, NDK 25.2.9519653

## 2. Building Android Debug/Test APK via CLI
godot --headless --path godot_project --export-debug "Android APK (Debug / Device Test)" builds/android/UNSTABLE_v1.0.0_debug.apk
adb install -r builds/android/UNSTABLE_v1.0.0_debug.apk

## 3. Building Signed Release AAB for Google Play Console
godot --headless --path godot_project --export-release "Android AAB (Google Play Release)" builds/android/UNSTABLE_v1.0.0_release.aab`,
  },
  {
    path: 'UNSTABLE/scripts/traps/TrapController.gd',
    category: 'Gameplay GDScript',
    description: 'Authored surprise trap controller for telegraphed pop-up spikes, crumbling bridges, sliding floor gaps, and dodging doors.',
    content: `extends Node2D
class_name TrapController

enum TrapType { POPUP_SPIKES, CRUMBLING_BRIDGE, SLIDING_FLOOR_GAP, DODGING_DOOR, LASER_GATE }
enum TrapState { DORMANT, TELEGRAPHING, ACTIVE_HAZARD, RECOVERED }

signal trap_telegraphed(trap_id: String, warning_msg: String)
signal trap_activated(trap_id: String, trap_type: TrapType)

@export var trap_id: String = "trap_w01_l01_spikes"
@export var trap_type: TrapType = TrapType.POPUP_SPIKES
@export var trigger_distance_px: float = 52.0
@export var telegraph_duration_sec: float = 0.38
@export var active_duration_sec: float = 1.6

var current_state: TrapState = TrapState.DORMANT
var state_timer: float = 0.0
var has_triggered: bool = false`,
  },
  {
    path: 'UNSTABLE/scripts/gameplay/LevelManager.gd',
    category: 'Core Singleton',
    description: 'Android lifecycle-aware LevelManager handling NOTIFICATION_WM_GO_BACK_REQUEST (Android back gesture) and NOTIFICATION_APPLICATION_PAUSED.',
    content: `extends Node
class_name LevelManagerSingleton

signal level_loaded(level_id: String, world_id: String)
signal level_restarted(level_id: String)
signal game_paused(is_paused: bool)

var current_level_id: String = "level_001"
var is_room_paused: bool = false

func _ready() -> void:
	get_tree().auto_accept_quit = false
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_LANDSCAPE)

func _notification(what: int) -> void:
	match what:
		NOTIFICATION_WM_GO_BACK_REQUEST:
			set_paused(not is_room_paused)
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT:
			set_paused(true)
			ProgressManager._commit_to_save()`,
  },
  {
    path: 'UNSTABLE/scripts/progression/WorldManager.gd',
    category: 'Core Singleton',
    description: 'Manages the 4 themed worlds (5 levels per world) and world-level unlock gates.',
    content: `extends Node
class_name WorldManagerSingleton

const WORLD_DEFINITIONS: Array[Dictionary] = [
	{"id": "world_01", "number": 1, "title": "THE GREEN GLITCH", "levels": ["level_001", "level_002", "level_003", "level_004", "level_005"]},
	{"id": "world_02", "number": 2, "title": "GRAVITY DISTRICT", "levels": ["level_006", "level_007", "level_008", "level_009", "level_010"]},
	{"id": "world_03", "number": 3, "title": "ECHO ARCHIVES", "levels": ["level_011", "level_012", "level_013", "level_014", "level_015"]},
	{"id": "world_04", "number": 4, "title": "THE ORDER CORE", "levels": ["level_016", "level_017", "level_018", "level_019", "level_020"]}
]`,
  },
  {
    path: 'UNSTABLE/scripts/save/SaveManager.gd',
    category: 'Core Singleton',
    description: 'Versioned local save manager with atomic temp-file writes, last-known-good backup recovery, and strict ID/range validation.',
    content: `extends Node
class_name SaveManagerSingleton

const SAVE_VERSION: int = 1
const SAVE_PATH: String = "user://unstable_save_v1.json"
const TEMP_PATH: String = "user://unstable_save_v1.tmp"
const BACKUP_PATH: String = "user://unstable_save_v1.bak"`,
  },
  {
    path: 'UNSTABLE/scripts/progression/ProgressManager.gd',
    category: 'Core Singleton',
    description: 'Tracks 0/20 total progress, 5-level world gates, single-count completion rules, and deterministic character unlocks.',
    content: `extends Node
class_name ProgressManagerSingleton

const TOTAL_LEVELS: int = 20
var completed_level_ids: Array[String] = []
var unlocked_level_ids: Array[String] = ["level_001"]
var unlocked_character_ids: Array[String] = ["char_niko"]
var selected_character_id: String = "char_niko"`,
  },
  {
    path: 'UNSTABLE/scripts/player/PlayerController.gd',
    category: 'Gameplay GDScript',
    description: '2D CharacterBody2D controller for Niko and all 5 characters with coyote time (0.10s), jump input buffer (0.12s), and gravity reversal.',
    content: `extends CharacterBody2D
class_name PlayerController

@export var move_speed: float = 200.0
@export var jump_velocity: float = -340.0
@export var base_gravity: float = 980.0
@export var coyote_time_max: float = 0.10
@export var jump_buffer_max: float = 0.12`,
  },
  {
    path: 'UNSTABLE/scripts/doors/DoorController.gd',
    category: 'Gameplay GDScript',
    description: 'Mandatory Exit Door system with LOCKED -> UNLOCKED -> OPEN -> COMPLETED states and symbol verification.',
    content: `extends Area2D
class_name DoorController

enum DoorState { LOCKED, UNLOCKING, OPEN, COMPLETED }
signal door_unlocked(level_id: String)
signal level_completed(level_id: String)`,
  },
  {
    path: 'UNSTABLE/scripts/gameplay/ChaosDirector.gd',
    category: 'Gameplay GDScript',
    description: 'Authored surprise event director with telegraphed warning cues, deterministic triggers, and guaranteed recovery routes.',
    content: `extends Node
class_name ChaosDirector

signal chaos_warning_started(event_id: String, description: String)
signal chaos_event_executed(event_id: String, description: String)`,
  },
  {
    path: 'UNSTABLE/scripts/gameplay/RealityManager.gd',
    category: 'Gameplay GDScript',
    description: 'Controls Reality Flip (NORMAL vs DISTORTED), active Rule Cards, and Echo Niko 60Hz ghost recording & playback.',
    content: `extends Node
class_name RealityManager

enum RealityState { NORMAL, DISTORTED }
signal reality_flipped(new_state: RealityState)
signal echo_state_changed(mode: String)`,
  },
  {
    path: 'UNSTABLE/scripts/gameplay/UIManager.gd',
    category: 'Gameplay GDScript',
    description: 'Landscape 16:9 Android HUD and multi-touch controls respecting DisplayServer.get_display_safe_area().',
    content: `extends CanvasLayer
class_name UIManager

signal touch_left_changed(pressed: bool)
signal touch_right_changed(pressed: bool)
signal touch_jump_pressed()
signal touch_reality_pulse_pressed()`,
  },
];
