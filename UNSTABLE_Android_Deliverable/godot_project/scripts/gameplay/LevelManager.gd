extends Node
class_name LevelManagerSingleton

## Android lifecycle-aware LevelManager & WorldManager for UNSTABLE.
## Handles room loading, restart, pause/resume, Android hardware back button
## (NOTIFICATION_WM_GO_BACK_REQUEST), and OS backgrounding (NOTIFICATION_APPLICATION_PAUSED).

signal level_loaded(level_id: String, world_id: String)
signal level_restarted(level_id: String)
signal game_paused(is_paused: bool)
signal player_failed_attempt(level_id: String, attempt_count: int)

var current_level_id: String = "level_001"
var current_world_id: String = "world_01"
var attempt_count: int = 1
var is_room_paused: bool = false

func _ready() -> void:
	get_tree().auto_accept_quit = false
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)

func _notification(what: int) -> void:
	match what:
		NOTIFICATION_WM_GO_BACK_REQUEST:
			# Android back gesture / hardware back button pauses active room
			if not is_room_paused:
				set_paused(true)
			else:
				set_paused(false)
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT:
			# Immediately pause simulation and flush save state on Android interruption
			set_paused(true)
			ProgressManager._commit_to_save()
		NOTIFICATION_APPLICATION_RESUMED:
			DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)

func load_level(level_id: String) -> void:
	var meta: Dictionary = LevelDatabase.get_level_by_id(level_id)
	current_level_id = str(meta.get("id", "level_001"))
	current_world_id = str(meta.get("worldId", meta.get("world_id", "world_01")))
	attempt_count = 1
	is_room_paused = false
	get_tree().paused = false
	level_loaded.emit(current_level_id, current_world_id)

func restart_current_level(from_hazard_fail: bool = false) -> void:
	if from_hazard_fail:
		attempt_count += 1
		player_failed_attempt.emit(current_level_id, attempt_count)
	is_room_paused = false
	get_tree().paused = false
	level_restarted.emit(current_level_id)

func set_paused(paused: bool) -> void:
	is_room_paused = paused
	get_tree().paused = paused
	game_paused.emit(paused)
