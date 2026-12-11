extends Node
class_name SettingsManagerSingleton

## Manages audio volume, vibration, reduced motion, and mobile touch control scaling/placement.
## Implements PRD Section 8.3 (Accessibility and comfort) & FR-10.

signal settings_changed(settings: Dictionary)

var music_volume: float = 0.8
var sfx_volume: float = 0.9
var vibration_enabled: bool = true
var reduced_motion: bool = false
var control_scale: float = 1.0
var swap_controls: bool = false

func _ready() -> void:
	var data: Dictionary = SaveManager.load_save()
	if data.has("settings"):
		apply_settings(data["settings"], false)

func apply_settings(s: Dictionary, persist: bool = true) -> void:
	music_volume = clampf(float(s.get("music_volume", 0.8)), 0.0, 1.0)
	sfx_volume = clampf(float(s.get("sfx_volume", 0.9)), 0.0, 1.0)
	vibration_enabled = bool(s.get("vibration_enabled", true))
	reduced_motion = bool(s.get("reduced_motion", false))
	control_scale = clampf(float(s.get("control_scale", 1.0)), 0.75, 1.35)
	swap_controls = bool(s.get("swap_controls", false))

	if persist:
		var data: Dictionary = SaveManager.load_save()
		data["settings"] = to_dictionary()
		SaveManager.commit_save(data)

	settings_changed.emit(to_dictionary())

func to_dictionary() -> Dictionary:
	return {
		"music_volume": music_volume,
		"sfx_volume": sfx_volume,
		"vibration_enabled": vibration_enabled,
		"reduced_motion": reduced_motion,
		"control_scale": control_scale,
		"swap_controls": swap_controls
	}
