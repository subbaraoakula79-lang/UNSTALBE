extends Node
class_name SaveManagerSingleton

## Offline atomic local save manager for UNSTABLE (100 levels across 10 worlds).
## Uses Godot user:// storage with temporary-file flush + backup recovery.

signal save_loaded(data: Dictionary)
signal save_committed(data: Dictionary)
signal save_corrupted_recovered()

const SAVE_VERSION: int = 1
const TOTAL_LEVELS: int = 100
const SAVE_PATH: String = "user://unstable_save_v1.json"
const TEMP_PATH: String = "user://unstable_save_v1.tmp"
const BACKUP_PATH: String = "user://unstable_save_v1.bak"

const VALID_CHARACTER_IDS: Array[String] = [
	"char_niko", "char_pip", "char_mira", "char_bolt", "char_echo"
]

var valid_level_ids: Array[String] = []
var _current_data: Dictionary = {}

func _ready() -> void:
	valid_level_ids.clear()
	for i in range(1, TOTAL_LEVELS + 1):
		valid_level_ids.append("level_%03d" % i)
	load_save()

func get_valid_level_ids() -> Array[String]:
	if valid_level_ids.is_empty():
		for i in range(1, TOTAL_LEVELS + 1):
			valid_level_ids.append("level_%03d" % i)
	return valid_level_ids

func get_default_save() -> Dictionary:
	return {
		"save_version": SAVE_VERSION,
		"completed_level_ids": [],
		"unlocked_level_ids": ["level_001"],
		"selected_character_id": "char_niko",
		"unlocked_character_ids": ["char_niko"],
		"world_fragments": 0,
		"collected_fragment_levels": [],
		"best_times_ms": {},
		"settings": {
			"music_volume": 0.8,
			"sfx_volume": 0.9,
			"vibration_enabled": true,
			"reduced_motion": false,
			"control_scale": 1.0,
			"swap_controls": false
		}
	}

func validate_and_sanitize(raw: Variant) -> Dictionary:
	var clean: Dictionary = get_default_save()
	if typeof(raw) != TYPE_DICTIONARY:
		return clean

	var dict: Dictionary = raw as Dictionary
	var ids: Array[String] = get_valid_level_ids()

	var completed: Array[String] = []
	if typeof(dict.get("completed_level_ids")) == TYPE_ARRAY:
		for item in dict["completed_level_ids"]:
			var id_str: String = str(item)
			if id_str in ids and not (id_str in completed):
				completed.append(id_str)
	clean["completed_level_ids"] = completed

	# Strict mandatory sequential unlocking: level_001 + completed levels + immediate next level
	var unlocked: Array[String] = ["level_001"]
	for c_id in completed:
		if not (c_id in unlocked):
			unlocked.append(c_id)
		var idx: int = ids.find(c_id)
		if idx >= 0 and idx + 1 < ids.size():
			var next_id: String = ids[idx + 1]
			if not (next_id in unlocked):
				unlocked.append(next_id)
	clean["unlocked_level_ids"] = unlocked

	var unlocked_chars: Array[String] = ["char_niko"]
	if typeof(dict.get("unlocked_character_ids")) == TYPE_ARRAY:
		for item in dict["unlocked_character_ids"]:
			var c_str: String = str(item)
			if c_str in VALID_CHARACTER_IDS and not (c_str in unlocked_chars):
				unlocked_chars.append(c_str)
	clean["unlocked_character_ids"] = unlocked_chars

	var sel_char: String = str(dict.get("selected_character_id", "char_niko"))
	clean["selected_character_id"] = sel_char if sel_char in unlocked_chars else "char_niko"
	clean["world_fragments"] = clampi(int(dict.get("world_fragments", 0)), 0, TOTAL_LEVELS)

	if typeof(dict.get("settings")) == TYPE_DICTIONARY:
		var s: Dictionary = dict["settings"]
		clean["settings"] = {
			"music_volume": clampf(float(s.get("music_volume", 0.8)), 0.0, 1.0),
			"sfx_volume": clampf(float(s.get("sfx_volume", 0.9)), 0.0, 1.0),
			"vibration_enabled": bool(s.get("vibration_enabled", true)),
			"reduced_motion": bool(s.get("reduced_motion", false)),
			"control_scale": clampf(float(s.get("control_scale", 1.0)), 0.75, 1.35),
			"swap_controls": bool(s.get("swap_controls", false))
		}

	return clean

func load_save() -> Dictionary:
	if FileAccess.file_exists(SAVE_PATH):
		var parsed: Variant = _read_json_file(SAVE_PATH)
		if parsed != null:
			_current_data = validate_and_sanitize(parsed)
			save_loaded.emit(_current_data)
			return _current_data

	if FileAccess.file_exists(BACKUP_PATH):
		var backup_parsed: Variant = _read_json_file(BACKUP_PATH)
		if backup_parsed != null:
			_current_data = validate_and_sanitize(backup_parsed)
			save_corrupted_recovered.emit()
			commit_save(_current_data)
			return _current_data

	_current_data = get_default_save()
	commit_save(_current_data)
	return _current_data

func save_game() -> bool:
	if _current_data.is_empty():
		_current_data = get_default_save()
	return commit_save(_current_data)

func reset_all_progress() -> Dictionary:
	var preserved_settings: Dictionary = _current_data.get("settings", get_default_save()["settings"])
	var fresh: Dictionary = get_default_save()
	fresh["settings"] = preserved_settings
	commit_save(fresh)
	return _current_data

func commit_save(new_data: Dictionary) -> bool:
	_current_data = validate_and_sanitize(new_data)
	var json_str: String = JSON.stringify(_current_data, "\t")

	var tmp_file := FileAccess.open(TEMP_PATH, FileAccess.WRITE)
	if tmp_file == null:
		return false
	tmp_file.store_string(json_str)
	tmp_file.flush()
	tmp_file.close()

	if FileAccess.file_exists(SAVE_PATH):
		DirAccess.copy_absolute(
			ProjectSettings.globalize_path(SAVE_PATH),
			ProjectSettings.globalize_path(BACKUP_PATH)
		)

	DirAccess.rename_absolute(
		ProjectSettings.globalize_path(TEMP_PATH),
		ProjectSettings.globalize_path(SAVE_PATH)
	)
	save_committed.emit(_current_data)
	return true

func _read_json_file(path: String) -> Variant:
	var file := FileAccess.open(path, FileAccess.READ)
	if file == null:
		return null
	var content: String = file.get_as_text()
	file.close()
	var json := JSON.new()
	if json.parse(content) != OK:
		return null
	return json.data
