extends Node
class_name ProgressManagerSingleton

## Manages mandatory sequential unlocking across all 20 levels (4 worlds x 5 rooms)
## and milestone unlocks for all 5 playable characters.

signal progress_updated()
signal level_unlocked(level_id: String)
signal world_unlocked(world_id: String)
signal character_unlocked(character_id: String)

const TOTAL_LEVELS: int = 20
const LEVELS_PER_WORLD: int = 5

var completed_level_ids: Array[String] = []
var unlocked_level_ids: Array[String] = ["level_001"]
var unlocked_character_ids: Array[String] = ["char_niko"]
var selected_character_id: String = "char_niko"
var world_fragments: int = 0
var best_times_ms: Dictionary = {}
var current_level_id: String = "level_001"

func _ready() -> void:
	var data: Dictionary = SaveManager.load_save()
	_sync_from_save(data)
	current_level_id = get_recommended_level_id()

func _sync_from_save(data: Dictionary) -> void:
	completed_level_ids.assign(data.get("completed_level_ids", []))
	unlocked_level_ids.assign(data.get("unlocked_level_ids", ["level_001"]))
	unlocked_character_ids.assign(data.get("unlocked_character_ids", ["char_niko"]))
	selected_character_id = str(data.get("selected_character_id", "char_niko"))
	world_fragments = int(data.get("world_fragments", 0))
	best_times_ms = (data.get("best_times_ms", {}) as Dictionary).duplicate()
	_evaluate_character_unlocks()
	progress_updated.emit()

func record_level_completed(level_id: String, collected_fragment: bool = false, clear_time_ms: int = 0) -> String:
	var valid_ids: Array[String] = SaveManager.get_valid_level_ids()
	if not (level_id in valid_ids):
		return ""

	if not (level_id in completed_level_ids):
		completed_level_ids.append(level_id)

	if clear_time_ms > 0:
		var prev_ms: int = int(best_times_ms.get(level_id, 0))
		if prev_ms <= 0 or clear_time_ms < prev_ms:
			best_times_ms[level_id] = clear_time_ms

	if collected_fragment:
		world_fragments = clampi(world_fragments + 1, 0, TOTAL_LEVELS)

	var next_level_id: String = ""
	var idx: int = valid_ids.find(level_id)
	if idx >= 0 and idx + 1 < valid_ids.size():
		next_level_id = valid_ids[idx + 1]
		if not (next_level_id in unlocked_level_ids):
			unlocked_level_ids.append(next_level_id)
			level_unlocked.emit(next_level_id)
		if (idx + 1) % LEVELS_PER_WORLD == 0:
			var next_world_num: int = int((idx + 1) / LEVELS_PER_WORLD) + 1
			world_unlocked.emit("world_%02d" % next_world_num)

	_evaluate_character_unlocks()
	_commit_to_save()
	progress_updated.emit()
	return next_level_id

func _evaluate_character_unlocks() -> void:
	var total_done: int = completed_level_ids.size()
	if (total_done >= 5 or ("level_005" in completed_level_ids)) and not ("char_pip" in unlocked_character_ids):
		unlocked_character_ids.append("char_pip")
		character_unlocked.emit("char_pip")
	if (total_done >= 10 or ("level_010" in completed_level_ids)) and not ("char_mira" in unlocked_character_ids):
		unlocked_character_ids.append("char_mira")
		character_unlocked.emit("char_mira")
	if (world_fragments >= 6 or total_done >= 15 or ("level_015" in completed_level_ids)) and not ("char_bolt" in unlocked_character_ids):
		unlocked_character_ids.append("char_bolt")
		character_unlocked.emit("char_bolt")
	if (total_done >= 20 or ("level_020" in completed_level_ids)) and not ("char_echo" in unlocked_character_ids):
		unlocked_character_ids.append("char_echo")
		character_unlocked.emit("char_echo")

func reset_all_progress() -> void:
	var fresh: Dictionary = SaveManager.reset_all_progress()
	_sync_from_save(fresh)
	current_level_id = "level_001"

func get_recommended_level_id() -> String:
	for lvl_id in SaveManager.get_valid_level_ids():
		if (lvl_id in unlocked_level_ids) and not (lvl_id in completed_level_ids):
			return lvl_id
	return "level_001"

func get_total_completed_count() -> int:
	return completed_level_ids.size()

func get_world_completed_count(world_number: int) -> int:
	var start_num: int = (world_number - 1) * LEVELS_PER_WORLD + 1
	var count: int = 0
	for offset in range(LEVELS_PER_WORLD):
		var lvl_id := "level_%03d" % (start_num + offset)
		if lvl_id in completed_level_ids:
			count += 1
	return count

func is_level_unlocked(level_id: String) -> bool:
	return level_id in unlocked_level_ids

func is_level_completed(level_id: String) -> bool:
	return level_id in completed_level_ids

func select_character(character_id: String) -> bool:
	if character_id in unlocked_character_ids:
		selected_character_id = character_id
		_commit_to_save()
		progress_updated.emit()
		return true
	return false

func _commit_to_save() -> void:
	var data: Dictionary = SaveManager.load_save()
	data["completed_level_ids"] = completed_level_ids
	data["unlocked_level_ids"] = unlocked_level_ids
	data["unlocked_character_ids"] = unlocked_character_ids
	data["selected_character_id"] = selected_character_id
	data["world_fragments"] = world_fragments
	data["best_times_ms"] = best_times_ms.duplicate()
	SaveManager.commit_save(data)
