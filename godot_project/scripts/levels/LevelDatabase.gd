extends Node

## Loads all 20 verified levels and 5 immediately unlocked characters from res://data/levels_20.json.
const DATA_PATH := "res://data/levels_20.json"

var worlds: Array = []
var characters: Array = []
var levels: Array = []
var _levels_by_id: Dictionary = {}

func _ready() -> void:
	_load_database()

func _load_database() -> void:
	if not FileAccess.file_exists(DATA_PATH):
		push_error("LevelDatabase: missing %s" % DATA_PATH)
		return
	var file := FileAccess.open(DATA_PATH, FileAccess.READ)
	if file == null:
		push_error("LevelDatabase: failed to open %s" % DATA_PATH)
		return
	var parsed: Variant = JSON.parse_string(file.get_as_text())
	file.close()
	if typeof(parsed) != TYPE_DICTIONARY:
		push_error("LevelDatabase: invalid JSON payload")
		return
	worlds = parsed.get("worlds", [])
	characters = parsed.get("characters", [])
	if characters.is_empty():
		var normalized_chars: Array = []
		for cid_key in ["char_niko", "char_pip", "char_mira", "char_bolt", "char_echo"]:
			if CharacterManager.CHARACTERS.has(cid_key):
				var raw_c: Dictionary = CharacterManager.CHARACTERS[cid_key].duplicate(true)
				raw_c["abilityName"] = raw_c.get("ability_name", "Vault Runner")
				raw_c["abilityDesc"] = raw_c.get("ability_desc", "Agile vault runner.")
				raw_c["unlockCondition"] = raw_c.get("unlock_text", "Unlocked from the start")
				normalized_chars.append(raw_c)
		characters = normalized_chars
	levels = parsed.get("levels", [])
	_levels_by_id.clear()
	for lvl in levels:
		if typeof(lvl) == TYPE_DICTIONARY and lvl.has("id"):
			_levels_by_id[String(lvl["id"])] = lvl

func get_level_by_id(level_id: String) -> Dictionary:
	return _levels_by_id.get(level_id, levels[0] if levels.size() > 0 else {})

func get_level_count() -> int:
	return levels.size()

func get_next_level_id(current_level_id: String) -> String:
	for i in range(levels.size()):
		if String(levels[i].get("id", "")) == current_level_id and i + 1 < levels.size():
			return String(levels[i + 1].get("id", ""))
	return ""

func get_world_by_id(world_id: String) -> Dictionary:
	for w in worlds:
		if typeof(w) == TYPE_DICTIONARY and String(w.get("id", "")) == world_id:
			return w
	return worlds[0] if worlds.size() > 0 else {"id": world_id, "number": 1, "title": "Sun-Baked Vault"}

func get_levels_for_world(world_id: String) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for lvl in levels:
		if typeof(lvl) == TYPE_DICTIONARY and String(lvl.get("worldId", "")) == world_id:
			out.append(lvl)
	return out

func get_character_by_id(char_id: String) -> Dictionary:
	for ch in characters:
		if typeof(ch) == TYPE_DICTIONARY and String(ch.get("id", "")) == char_id:
			return ch
	return characters[0] if characters.size() > 0 else {"id": "char_niko", "name": "Niko", "role": "Balanced Runner", "abilityDesc": "Agile vault runner."}

