extends Node
class_name CharacterManagerSingleton

## Manages the 5 original playable characters and their modern minimal colour metadata.
## All 5 characters share identical physics and collision hitboxes.

const CHARACTERS: Dictionary = {
	"char_niko": {
		"id": "char_niko",
		"name": "Niko",
		"role": "The Runner",
		"personality": "Quick, fearless, and ready for sudden floor traps",
		"ability_name": "Trap Sense",
		"ability_desc": "Balanced precision runner with crisp jump response.",
		"unlock_text": "Unlocked by default",
		"primary_color": "#314654",
		"secondary_color": "#35D6E8",
		"accent_color": "#F4F7F8",
		"outline_color": "#35D6E8"
	},
	"char_pip": {
		"id": "char_pip",
		"name": "Pip",
		"role": "Scout Bot",
		"personality": "Compact, analytical, and built to survive falling ceilings",
		"ability_name": "Hazard Scanner",
		"ability_desc": "High-contrast pearl chassis with electric-cyan visor.",
		"unlock_text": "Complete World 1 (Level 10)",
		"primary_color": "#F4F7F8",
		"secondary_color": "#9BAAB3",
		"accent_color": "#35D6E8",
		"outline_color": "#35D6E8"
	},
	"char_mira": {
		"id": "char_mira",
		"name": "Mira",
		"role": "Pathfinder",
		"personality": "Calm and observant along the 100-door route",
		"ability_name": "Route Mapper",
		"ability_desc": "Cloaked explorer built for moving platforms and sudden pits.",
		"unlock_text": "Complete World 3 (Level 30)",
		"primary_color": "#E07A5F",
		"secondary_color": "#2B4150",
		"accent_color": "#FFC857",
		"outline_color": "#F7C59F"
	},
	"char_bolt": {
		"id": "char_bolt",
		"name": "Bolt",
		"role": "Kineticist",
		"personality": "Energetic runner who sprints past blades and spike walls",
		"ability_name": "Gear Runner",
		"ability_desc": "Acid-lime and slate kinetic suit built for fast escapes.",
		"unlock_text": "Complete 50 Levels or 20 Fragments",
		"primary_color": "#C5F36A",
		"secondary_color": "#304D5E",
		"accent_color": "#FFC857",
		"outline_color": "#F4F7F8"
	},
	"char_echo": {
		"id": "char_echo",
		"name": "Phantom",
		"role": "Grandmaster",
		"personality": "Legend who conquered every trap across all 100 doors",
		"ability_name": "Crown of 100",
		"ability_desc": "Radiant frost-cyan runner unlocked after Level 100.",
		"unlock_text": "Complete Level 100",
		"primary_color": "#E6FAFF",
		"secondary_color": "#35D6E8",
		"accent_color": "#FFC857",
		"outline_color": "#35D6E8"
	}
}

func get_character_data(char_id: String) -> Dictionary:
	if CHARACTERS.has(char_id):
		return CHARACTERS[char_id]
	return CHARACTERS["char_niko"]
