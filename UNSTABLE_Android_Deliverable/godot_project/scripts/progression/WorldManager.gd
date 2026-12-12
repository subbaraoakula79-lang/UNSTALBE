extends Node
class_name WorldManagerSingleton

## Manages the 10 themed worlds (10 levels per world, 100 total) loaded from LevelDatabase.

func get_all_worlds() -> Array:
	return LevelDatabase.worlds

func get_world(world_id: String) -> Dictionary:
	for w in LevelDatabase.worlds:
		if typeof(w) == TYPE_DICTIONARY and str(w.get("id", "")) == world_id:
			return w
	if LevelDatabase.worlds.size() > 0 and typeof(LevelDatabase.worlds[0]) == TYPE_DICTIONARY:
		return LevelDatabase.worlds[0]
	return {
		"id": "world_01",
		"number": 1,
		"title": "Substation Zero",
		"levelIds": []
	}
