extends Node
class_name CharacterManagerSingleton

## Manages the 5 original playable characters, their pixel-art sprite frames, and optional non-blocking abilities.
## Implements PRD Section 6 (Characters and abilities).

const CHARACTERS: Dictionary = {
	"char_niko": {
		"id": "char_niko",
		"name": "Niko",
		"role": "The Runner",
		"personality": "Quick, fearless, and always ready for a sudden floor trap",
		"ability_name": "Trap Sense",
		"ability_desc": "Standard balanced Level Devil runner with crisp jump response.",
		"unlock_text": "Default Character (Unlocked)",
		"primary_color": "#181826",
		"secondary_color": "#38BDF8",
		"accent_color": "#FFFFFF",
		"outline_color": "#38BDF8"
	},
	"char_pip": {
		"id": "char_pip",
		"name": "Pip",
		"role": "The Scout Bot",
		"personality": "Compact, analytical, and built to survive falling ceilings",
		"ability_name": "Hazard Scanner",
		"ability_desc": "Robotic frame with high-contrast visor for spotting hidden traps.",
		"unlock_text": "Complete World 1 (Level 10)",
		"primary_color": "#F8FAFC",
		"secondary_color": "#94A3B8",
		"accent_color": "#38BDF8",
		"outline_color": "#0F172A"
	},
	"char_mira": {
		"id": "char_mira",
		"name": "Mira",
		"role": "The Pathfinder",
		"personality": "Calm and observant along the winding road of 100 rooms",
		"ability_name": "Road Mapper",
		"ability_desc": "Cloaked explorer who reads moving platforms and sudden pits.",
		"unlock_text": "Complete World 3 (Level 30)",
		"primary_color": "#DB2777",
		"secondary_color": "#4C1D95",
		"accent_color": "#FDE68A",
		"outline_color": "#FBCFE8"
	},
	"char_bolt": {
		"id": "char_bolt",
		"name": "Bolt",
		"role": "The Daredevil",
		"personality": "Energetic mechanic who sprints past saw gears and spike walls",
		"ability_name": "Gear Runner",
		"ability_desc": "Built for high-speed escapes from advancing spike walls.",
		"unlock_text": "Complete 50 Levels or Collect 20 Fragments",
		"primary_color": "#22C55E",
		"secondary_color": "#EA580C",
		"accent_color": "#F59E0B",
		"outline_color": "#FEF08A"
	},
	"char_echo": {
		"id": "char_echo",
		"name": "Phantom",
		"role": "Grandmaster of Lies",
		"personality": "Legend who conquered every trap along the 100-level road",
		"ability_name": "Crown of 100",
		"ability_desc": "Radiant spectral runner unlocked after conquering Level 100.",
		"unlock_text": "Complete Level 100 (All 10 Worlds)",
		"primary_color": "#E0F2FE",
		"secondary_color": "#38BDF8",
		"accent_color": "#FACC15",
		"outline_color": "#7DD3FC"
	}
}

func get_character_data(char_id: String) -> Dictionary:
	if CHARACTERS.has(char_id):
		return CHARACTERS[char_id]
	return CHARACTERS["char_niko"]
