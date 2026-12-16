extends Node
class_name SaveManagerSingleton

## Offline atomic local save manager for UNSTABLE (20 levels, world-free).
## Uses Godot user:// storage with temporary-file flush + backup recovery.
## Save v3 persists level completion, sequential unlocking, 5 characters, audio/haptics,
## and independent per-button customizable touch controls (position, size/scale, 3 shapes,
## individual opacity, and layout presets) with seamless v1/v2 migration.

signal save_loaded(data: Dictionary)
signal save_committed(data: Dictionary)
signal save_corrupted_recovered()

const SAVE_VERSION: int = 3
const TOTAL_LEVELS: int = 20
const SAVE_PATH: String = "user://unstable_save_v1.json"
const TEMP_PATH: String = "user://unstable_save_v1.tmp"
const BACKUP_PATH: String = "user://unstable_save_v1.bak"

const VALID_CHARACTER_IDS: Array[String] = [
	"char_niko", "char_pip", "char_mira", "char_bolt", "char_echo"
]
const VALID_CONTROL_LAYOUTS: Array[String] = [
	"standard", "left_handed", "right_handed", "custom"
]
const VALID_BUTTON_SIZES: Array[String] = [
	"small", "medium", "large", "custom"
]
const VALID_BUTTON_SHAPES: Array[String] = [
	"circle", "rounded_square", "pill"
]
const DEFAULT_DASH_FX_COLOR: String = "#F4B829"
const DEFAULT_JUMP_FX_COLOR: String = "#DF4A3E"
const VALID_TRAIL_FX_COLORS: Array[Dictionary] = [
	{"id": "amber", "label": "Amber", "hex": "#F4B829"},
	{"id": "crimson", "label": "Crimson", "hex": "#DF4A3E"},
	{"id": "cyan", "label": "Cyan", "hex": "#38BDF8"},
	{"id": "mint", "label": "Mint", "hex": "#22C55E"},
	{"id": "flare", "label": "Flare", "hex": "#FB923C"},
	{"id": "cream", "label": "Cream", "hex": "#FBF8F0"},
	{"id": "ink", "label": "Ink", "hex": "#16141A"}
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

func get_default_controls_map() -> Dictionary:
	return {
		"left": {
			"pos": [0.072, 0.862],
			"size_preset": "medium",
			"scale": 1.0,
			"shape": "circle",
			"opacity": 0.80
		},
		"right": {
			"pos": [0.172, 0.862],
			"size_preset": "medium",
			"scale": 1.0,
			"shape": "circle",
			"opacity": 0.80
		},
		"jump": {
			"pos": [0.916, 0.855],
			"size_preset": "medium",
			"scale": 1.0,
			"shape": "circle",
			"opacity": 0.80
		}
	}

func get_default_settings() -> Dictionary:
	return {
		"music_volume": 0.65,
		"music_enabled": true,
		"sfx_volume": 0.9,
		"sfx_enabled": true,
		"vibration_enabled": true,
		"reduced_motion": false,
		"touch_controls_visible": true,
		"control_layout": "standard",
		"button_size": "medium",
		"control_scale": 1.0,
		"button_opacity": 0.80,
		"swap_controls": false,
		"custom_left_pos": [0.072, 0.862],
		"custom_right_pos": [0.172, 0.862],
		"custom_jump_pos": [0.916, 0.855],
		"controls": get_default_controls_map(),
		"dash_fx_color": DEFAULT_DASH_FX_COLOR,
		"jump_fx_color": DEFAULT_JUMP_FX_COLOR
	}

func get_default_save() -> Dictionary:
	return {
		"save_version": SAVE_VERSION,
		"completed_level_ids": [],
		"unlocked_level_ids": ["level_001"],
		"selected_character_id": "char_niko",
		"unlocked_character_ids": VALID_CHARACTER_IDS.duplicate(),
		"world_fragments": 0,
		"collected_fragment_levels": [],
		"best_times_ms": {},
		"settings": get_default_settings()
	}

func _sanitize_norm_pos(raw_val: Variant, fallback: Array) -> Array:
	if typeof(raw_val) == TYPE_ARRAY:
		var arr: Array = raw_val
		if arr.size() >= 2:
			return [
				clampf(float(arr[0]), 0.04, 0.96),
				clampf(float(arr[1]), 0.16, 0.95)
			]
	return [float(fallback[0]), float(fallback[1])]

func is_zero_purple_color(c: Color) -> bool:
	return not (c.r > 0.25 and c.b > 0.25 and c.g < minf(c.r, c.b) * 0.72)

func sanitize_trail_color(raw_val: Variant, fallback: String) -> String:
	if typeof(raw_val) != TYPE_STRING:
		return fallback
	var s: String = str(raw_val).strip_edges().to_upper()
	if s.length() == 6 and not s.begins_with("#"):
		s = "#" + s
	if s.length() != 7 or not s.begins_with("#"):
		return fallback
	var hex_part: String = s.substr(1)
	if not hex_part.is_valid_hex_number(false):
		return fallback
	var c := Color(s)
	if not is_zero_purple_color(c):
		return fallback
	return s

func _size_to_scale(sz: String) -> float:
	match sz:
		"small":
			return 0.84
		"large":
			return 1.22
		_:
			return 1.0

func _scale_to_size(sc: float) -> String:
	if absf(sc - 0.84) <= 0.03:
		return "small"
	if absf(sc - 1.0) <= 0.03:
		return "medium"
	if absf(sc - 1.22) <= 0.03:
		return "large"
	return "custom"

func _sanitize_button_cfg(raw_cfg: Variant, fallback_pos: Array, fallback_scale: float, fallback_opacity: float) -> Dictionary:
	var cfg: Dictionary = raw_cfg if typeof(raw_cfg) == TYPE_DICTIONARY else {}
	var sc: float = clampf(float(cfg.get("scale", fallback_scale)), 0.72, 1.45)
	var sz_p: String = str(cfg.get("size_preset", _scale_to_size(sc)))
	if not (sz_p in VALID_BUTTON_SIZES):
		sz_p = _scale_to_size(sc)
	var shp: String = str(cfg.get("shape", "circle"))
	if not (shp in VALID_BUTTON_SHAPES):
		shp = "circle"
	var op: float = clampf(float(cfg.get("opacity", fallback_opacity)), 0.30, 1.0)
	return {
		"pos": _sanitize_norm_pos(cfg.get("pos"), fallback_pos),
		"size_preset": sz_p,
		"scale": sc,
		"shape": shp,
		"opacity": op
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

	# Preserve existing valid unlocked levels + sequential unlocks from completed levels (no duplicates)
	var unlocked: Array[String] = ["level_001"]
	if typeof(dict.get("unlocked_level_ids")) == TYPE_ARRAY:
		for item in dict["unlocked_level_ids"]:
			var u_id: String = str(item)
			if u_id in ids and not (u_id in unlocked):
				unlocked.append(u_id)
	for c_id in completed:
		if not (c_id in unlocked):
			unlocked.append(c_id)
		var idx: int = ids.find(c_id)
		if idx >= 0 and idx + 1 < ids.size():
			var next_id: String = ids[idx + 1]
			if not (next_id in unlocked):
				unlocked.append(next_id)
	clean["unlocked_level_ids"] = unlocked

	# All 5 original characters are always unlocked from the beginning (no unlock progression or currency).
	# Obsolete legacy key-system fields (e.g. keys, collected_keys, has_key) are omitted during sanitization.
	var unlocked_chars: Array[String] = VALID_CHARACTER_IDS.duplicate()
	clean["unlocked_character_ids"] = unlocked_chars

	var sel_char: String = str(dict.get("selected_character_id", "char_niko"))
	clean["selected_character_id"] = sel_char if sel_char in VALID_CHARACTER_IDS else "char_niko"
	clean["world_fragments"] = clampi(int(dict.get("world_fragments", 0)), 0, TOTAL_LEVELS)

	if typeof(dict.get("best_times_ms")) == TYPE_DICTIONARY:
		var bt_clean: Dictionary = {}
		var raw_bt: Dictionary = dict["best_times_ms"]
		for k in raw_bt.keys():
			if str(k) in ids:
				bt_clean[str(k)] = maxi(0, int(raw_bt[k]))
		clean["best_times_ms"] = bt_clean

	if typeof(dict.get("settings")) == TYPE_DICTIONARY:
		var s: Dictionary = dict["settings"]
		var m_vol: float = clampf(float(s.get("music_volume", 0.65)), 0.0, 1.0)
		var s_vol: float = clampf(float(s.get("sfx_volume", 0.9)), 0.0, 1.0)
		var legacy_swap: bool = bool(s.get("swap_controls", false))
		var layout_str: String = str(s.get("control_layout", "left_handed" if legacy_swap else "standard"))
		if not (layout_str in VALID_CONTROL_LAYOUTS):
			layout_str = "standard"

		var raw_scale: float = clampf(float(s.get("control_scale", 1.0)), 0.72, 1.45)
		var btn_sz: String = str(s.get("button_size", _scale_to_size(raw_scale)))
		if not (btn_sz in VALID_BUTTON_SIZES):
			btn_sz = _scale_to_size(raw_scale)
		if not s.has("control_scale") and btn_sz != "custom":
			raw_scale = _size_to_scale(btn_sz)

		var btn_op: float = clampf(float(s.get("button_opacity", 0.80)), 0.30, 1.0)
		var cl_pos: Array = _sanitize_norm_pos(s.get("custom_left_pos"), [0.085, 0.855])
		var cr_pos: Array = _sanitize_norm_pos(s.get("custom_right_pos"), [0.192, 0.855])
		var cj_pos: Array = _sanitize_norm_pos(s.get("custom_jump_pos"), [0.905, 0.850])

		var raw_ctrls: Dictionary = s.get("controls", {}) if typeof(s.get("controls")) == TYPE_DICTIONARY else {}
		var clean_ctrls: Dictionary = {
			"left": _sanitize_button_cfg(raw_ctrls.get("left"), cl_pos, raw_scale, btn_op),
			"right": _sanitize_button_cfg(raw_ctrls.get("right"), cr_pos, raw_scale, btn_op),
			"jump": _sanitize_button_cfg(raw_ctrls.get("jump"), cj_pos, raw_scale, btn_op)
		}

		clean["settings"] = {
			"music_volume": m_vol,
			"music_enabled": bool(s.get("music_enabled", m_vol > 0.01)),
			"sfx_volume": s_vol,
			"sfx_enabled": bool(s.get("sfx_enabled", s_vol > 0.01)),
			"vibration_enabled": bool(s.get("vibration_enabled", true)),
			"reduced_motion": bool(s.get("reduced_motion", false)),
			"touch_controls_visible": bool(s.get("touch_controls_visible", true)),
			"control_layout": layout_str,
			"button_size": btn_sz,
			"control_scale": raw_scale,
			"button_opacity": btn_op,
			"swap_controls": (layout_str == "left_handed"),
			"custom_left_pos": clean_ctrls["left"]["pos"].duplicate(),
			"custom_right_pos": clean_ctrls["right"]["pos"].duplicate(),
			"custom_jump_pos": clean_ctrls["jump"]["pos"].duplicate(),
			"controls": clean_ctrls,
			"dash_fx_color": sanitize_trail_color(s.get("dash_fx_color", DEFAULT_DASH_FX_COLOR), DEFAULT_DASH_FX_COLOR),
			"jump_fx_color": sanitize_trail_color(s.get("jump_fx_color", DEFAULT_JUMP_FX_COLOR), DEFAULT_JUMP_FX_COLOR)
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
	var preserved_settings: Dictionary = _current_data.get("settings", get_default_settings())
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
