extends Node
class_name CharacterManagerSingleton

## Manages the 5 original playable characters, their pixel-art sprite frames, and optional non-blocking abilities.
## Implements PRD Section 6 (Characters and abilities).

const CHARACTERS: Dictionary = {
	"char_niko": {
		"id": "char_niko",
		"name": "NIKO",
		"role": "Main Explorer",
		"personality": "Curious, brave explorer carrying a glowing Reality Core.",
		"ability_name": "Reality Pulse",
		"ability_desc": "Briefly highlights unstable platforms and hidden switches.",
		"unlock_text": "Default character",
		"primary_color": "#38BDF8",
		"accent_color": "#A855F7"
	},
	"char_pip": {
		"id": "char_pip",
		"name": "PIP",
		"role": "Intelligent Robot",
		"personality": "Cheerful, analytical compact robot with antenna and screen face.",
		"ability_name": "Scan Hint",
		"ability_desc": "Outlines nearby interactive switches and door trigger routes.",
		"unlock_text": "Complete World 1 (Level 5)",
		"primary_color": "#34D399",
		"accent_color": "#FBBF24"
	},
	"char_mira": {
		"id": "char_mira",
		"name": "MIRA",
		"role": "Mysterious Cartographer",
		"personality": "Calm, observant cartographer wearing a star-map scarf.",
		"ability_name": "Map Peek",
		"ability_desc": "Shows a trajectory preview of moving platform routes.",
		"unlock_text": "Complete Level 10 (World 2)",
		"primary_color": "#C084FC",
		"accent_color": "#F472B6"
	},
	"char_bolt": {
		"id": "char_bolt",
		"name": "BOLT",
		"role": "Inventive Mechanic",
		"personality": "Energetic, inventive mechanic with oversized kinetic gloves.",
		"ability_name": "Quick Interaction",
		"ability_desc": "Instant switch activation resonance with crisp kinetic sparks.",
		"unlock_text": "Collect 8 World Fragments / Complete 8 Levels",
		"primary_color": "#FB923C",
		"accent_color": "#38BDF8"
	},
	"char_echo": {
		"id": "char_echo",
		"name": "ECHO",
		"role": "Memory Anomaly",
		"personality": "Quiet, mysterious translucent memory-like figure with cyan outline.",
		"ability_name": "Echo Preview",
		"ability_desc": "Displays a luminous trail along your recorded action path.",
		"unlock_text": "Complete Level 20 (All Worlds Cleared)",
		"primary_color": "#22D3EE",
		"accent_color": "#E2E8F0"
	}
}

func get_character_data(char_id: String) -> Dictionary:
	if CHARACTERS.has(char_id):
		return CHARACTERS[char_id]
	return CHARACTERS["char_niko"]
