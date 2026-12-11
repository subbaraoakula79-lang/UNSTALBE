extends Node
class_name WorldManagerSingleton

## Manages the 4 themed worlds (5 levels per world) and world-level unlock gates.

const WORLD_DEFINITIONS: Array[Dictionary] = [
	{
		"id": "world_01",
		"number": 1,
		"title": "THE GREEN GLITCH",
		"levels": ["level_001", "level_002", "level_003", "level_004", "level_005"]
	},
	{
		"id": "world_02",
		"number": 2,
		"title": "GRAVITY DISTRICT",
		"levels": ["level_006", "level_007", "level_008", "level_009", "level_010"]
	},
	{
		"id": "world_03",
		"number": 3,
		"title": "ECHO ARCHIVES",
		"levels": ["level_011", "level_012", "level_013", "level_014", "level_015"]
	},
	{
		"id": "world_04",
		"number": 4,
		"title": "THE ORDER CORE",
		"levels": ["level_016", "level_017", "level_018", "level_019", "level_020"]
	}
]

func get_world(world_id: String) -> Dictionary:
	for w in WORLD_DEFINITIONS:
		if w["id"] == world_id:
			return w
	return WORLD_DEFINITIONS[0]
