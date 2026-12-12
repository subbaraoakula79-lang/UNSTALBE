extends Node
class_name SettingsManagerSingleton

## Manages music/SFX volume & toggles, vibration, reduced motion,
## and full customizable Android touch controls (layout presets, custom drag positions,
## button size, button opacity, and shared safe-area rect calculation).

signal settings_changed(settings: Dictionary)

var music_volume: float = 0.65
var music_enabled: bool = true
var sfx_volume: float = 0.9
var sfx_enabled: bool = true
var vibration_enabled: bool = true
var reduced_motion: bool = false
var touch_controls_visible: bool = true

# Customizable Touch Controls
var control_layout: String = "standard" # "standard" | "left_handed" | "right_handed" | "custom"
var button_size: String = "medium"      # "small" | "medium" | "large"
var control_scale: float = 1.0          # 0.85 (small), 1.0 (medium), 1.20 (large)
var button_opacity: float = 0.80        # 0.35 .. 1.0
var swap_controls: bool = false         # Kept synced with control_layout == "left_handed"
var custom_left_pos: Array = [0.085, 0.855]
var custom_right_pos: Array = [0.192, 0.855]
var custom_jump_pos: Array = [0.905, 0.850]

func _ready() -> void:
	var data: Dictionary = SaveManager.load_save()
	if data.has("settings"):
		apply_settings(data["settings"], false)

func size_to_scale(sz: String) -> float:
	match sz:
		"small":
			return 0.85
		"large":
			return 1.20
		_:
			return 1.0

func scale_to_size(sc: float) -> String:
	if sc <= 0.92:
		return "small"
	if sc >= 1.12:
		return "large"
	return "medium"

func get_preset_normalized_positions(layout_name: String) -> Dictionary:
	match layout_name:
		"left_handed":
			return {
				"left": Vector2(0.808, 0.855),
				"right": Vector2(0.915, 0.855),
				"jump": Vector2(0.095, 0.850)
			}
		"right_handed":
			return {
				"left": Vector2(0.082, 0.865),
				"right": Vector2(0.188, 0.865),
				"jump": Vector2(0.875, 0.815)
			}
		_:
			return {
				"left": Vector2(0.085, 0.855),
				"right": Vector2(0.192, 0.855),
				"jump": Vector2(0.905, 0.850)
			}

func apply_settings(s: Dictionary, persist: bool = true) -> void:
	music_volume = clampf(float(s.get("music_volume", music_volume)), 0.0, 1.0)
	music_enabled = bool(s.get("music_enabled", music_enabled))
	sfx_volume = clampf(float(s.get("sfx_volume", sfx_volume)), 0.0, 1.0)
	sfx_enabled = bool(s.get("sfx_enabled", sfx_enabled))
	vibration_enabled = bool(s.get("vibration_enabled", vibration_enabled))
	reduced_motion = bool(s.get("reduced_motion", reduced_motion))
	touch_controls_visible = bool(s.get("touch_controls_visible", touch_controls_visible))

	if s.has("control_layout"):
		var lay: String = str(s.get("control_layout", control_layout))
		if lay in ["standard", "left_handed", "right_handed", "custom"]:
			control_layout = lay
		swap_controls = (control_layout == "left_handed")
	elif s.has("swap_controls"):
		swap_controls = bool(s.get("swap_controls", swap_controls))
		control_layout = "left_handed" if swap_controls else "standard"

	if s.has("button_size") and not s.has("control_scale"):
		var bsz: String = str(s.get("button_size", button_size))
		if bsz in ["small", "medium", "large"]:
			button_size = bsz
			control_scale = size_to_scale(button_size)
	elif s.has("control_scale"):
		control_scale = clampf(float(s.get("control_scale", control_scale)), 0.80, 1.30)
		if s.has("button_size") and str(s.get("button_size", "")) in ["small", "medium", "large"]:
			button_size = str(s.get("button_size", "medium"))
		else:
			button_size = scale_to_size(control_scale)

	button_opacity = clampf(float(s.get("button_opacity", button_opacity)), 0.35, 1.0)

	if typeof(s.get("custom_left_pos")) == TYPE_ARRAY and (s["custom_left_pos"] as Array).size() >= 2:
		var a: Array = s["custom_left_pos"]
		custom_left_pos = [clampf(float(a[0]), 0.05, 0.95), clampf(float(a[1]), 0.22, 0.94)]
	if typeof(s.get("custom_right_pos")) == TYPE_ARRAY and (s["custom_right_pos"] as Array).size() >= 2:
		var b: Array = s["custom_right_pos"]
		custom_right_pos = [clampf(float(b[0]), 0.05, 0.95), clampf(float(b[1]), 0.22, 0.94)]
	if typeof(s.get("custom_jump_pos")) == TYPE_ARRAY and (s["custom_jump_pos"] as Array).size() >= 2:
		var c: Array = s["custom_jump_pos"]
		custom_jump_pos = [clampf(float(c[0]), 0.05, 0.95), clampf(float(c[1]), 0.22, 0.94)]

	if persist:
		var data: Dictionary = SaveManager.load_save()
		data["settings"] = to_dictionary()
		SaveManager.commit_save(data)

	settings_changed.emit(to_dictionary())

func reset_touch_controls(persist: bool = true) -> void:
	var s: Dictionary = to_dictionary()
	var defaults: Dictionary = SaveManager.get_default_settings()
	s["control_layout"] = defaults["control_layout"]
	s["button_size"] = defaults["button_size"]
	s["control_scale"] = defaults["control_scale"]
	s["button_opacity"] = defaults["button_opacity"]
	s["swap_controls"] = defaults["swap_controls"]
	s["touch_controls_visible"] = true
	s["custom_left_pos"] = defaults["custom_left_pos"].duplicate()
	s["custom_right_pos"] = defaults["custom_right_pos"].duplicate()
	s["custom_jump_pos"] = defaults["custom_jump_pos"].duplicate()
	apply_settings(s, persist)

func reset_all_settings(persist: bool = true) -> void:
	apply_settings(SaveManager.get_default_settings(), persist)

## Clamps a circular touch button center so it always remains comfortably inside Android safe areas
## and clear of the top HUD strip.
func clamp_button_center(
	center: Vector2,
	diam: float,
	vp: Vector2,
	pad_l: float,
	pad_r: float,
	pad_t: float,
	pad_b: float
) -> Vector2:
	var r: float = diam * 0.5
	var v_ratio: float = vp.y / 1080.0
	var min_x: float = pad_l + r
	var max_x: float = maxf(min_x, vp.x - pad_r - r)
	var min_y: float = pad_t + 88.0 * v_ratio + r
	var max_y: float = maxf(min_y, vp.y - pad_b - r)
	return Vector2(clampf(center.x, min_x, max_x), clampf(center.y, min_y, max_y))

## Computes the exact live screen Rect2 for LEFT, RIGHT, and JUMP touch pads.
## Shared 1:1 by GameRoomController, SettingsPanelBuilder mini-preview, and ControlEditor.
func compute_touch_rects(
	vp: Vector2,
	pad_l: float,
	pad_r: float,
	pad_t: float,
	pad_b: float,
	override_settings: Dictionary = {}
) -> Dictionary:
	var layout_name: String = str(override_settings.get("control_layout", control_layout))
	var sc_val: float = clampf(float(override_settings.get("control_scale", control_scale)), 0.80, 1.30)
	var v_ratio: float = vp.y / 1080.0
	var scale_k: float = sc_val * v_ratio

	var diam_dir: float = 148.0 * scale_k
	var diam_jump: float = 158.0 * scale_k
	var gap: float = 28.0 * scale_k

	var r_left: Rect2
	var r_right: Rect2
	var r_jump: Rect2

	if layout_name == "custom":
		var cl: Array = override_settings.get("custom_left_pos", custom_left_pos)
		var cr: Array = override_settings.get("custom_right_pos", custom_right_pos)
		var cj: Array = override_settings.get("custom_jump_pos", custom_jump_pos)
		var c_left: Vector2 = clamp_button_center(Vector2(float(cl[0]) * vp.x, float(cl[1]) * vp.y), diam_dir, vp, pad_l, pad_r, pad_t, pad_b)
		var c_right: Vector2 = clamp_button_center(Vector2(float(cr[0]) * vp.x, float(cr[1]) * vp.y), diam_dir, vp, pad_l, pad_r, pad_t, pad_b)
		var c_jump: Vector2 = clamp_button_center(Vector2(float(cj[0]) * vp.x, float(cj[1]) * vp.y), diam_jump, vp, pad_l, pad_r, pad_t, pad_b)
		r_left = Rect2(c_left - Vector2(diam_dir * 0.5, diam_dir * 0.5), Vector2(diam_dir, diam_dir))
		r_right = Rect2(c_right - Vector2(diam_dir * 0.5, diam_dir * 0.5), Vector2(diam_dir, diam_dir))
		r_jump = Rect2(c_jump - Vector2(diam_jump * 0.5, diam_jump * 0.5), Vector2(diam_jump, diam_jump))
	elif layout_name == "left_handed":
		var y_bot: float = vp.y - pad_b - diam_dir
		var y_jump: float = vp.y - pad_b - diam_jump
		r_jump = Rect2(pad_l, y_jump, diam_jump, diam_jump)
		r_right = Rect2(vp.x - pad_r - diam_dir, y_bot, diam_dir, diam_dir)
		r_left = Rect2(vp.x - pad_r - diam_dir * 2.0 - gap, y_bot, diam_dir, diam_dir)
	elif layout_name == "right_handed":
		var y_bot: float = vp.y - pad_b - diam_dir
		var y_jump: float = vp.y - pad_b - diam_jump - 34.0 * v_ratio
		r_left = Rect2(pad_l, y_bot, diam_dir, diam_dir)
		r_right = Rect2(pad_l + diam_dir + gap, y_bot, diam_dir, diam_dir)
		r_jump = Rect2(vp.x - pad_r - diam_jump - 34.0 * v_ratio, y_jump, diam_jump, diam_jump)
	else:
		# "standard"
		var y_bot: float = vp.y - pad_b - diam_dir
		var y_jump: float = vp.y - pad_b - diam_jump
		r_left = Rect2(pad_l, y_bot, diam_dir, diam_dir)
		r_right = Rect2(pad_l + diam_dir + gap, y_bot, diam_dir, diam_dir)
		r_jump = Rect2(vp.x - pad_r - diam_jump, y_jump, diam_jump, diam_jump)

	return {
		"left": r_left,
		"right": r_right,
		"jump": r_jump,
		"diam_dir": diam_dir,
		"diam_jump": diam_jump
	}

func get_effective_music_volume() -> float:
	if not music_enabled:
		return 0.0
	return music_volume

func get_effective_sfx_volume() -> float:
	if not sfx_enabled:
		return 0.0
	return sfx_volume

func to_dictionary() -> Dictionary:
	return {
		"music_volume": music_volume,
		"music_enabled": music_enabled,
		"sfx_volume": sfx_volume,
		"sfx_enabled": sfx_enabled,
		"vibration_enabled": vibration_enabled,
		"reduced_motion": reduced_motion,
		"touch_controls_visible": touch_controls_visible,
		"control_layout": control_layout,
		"button_size": button_size,
		"control_scale": control_scale,
		"button_opacity": button_opacity,
		"swap_controls": (control_layout == "left_handed"),
		"custom_left_pos": custom_left_pos.duplicate(),
		"custom_right_pos": custom_right_pos.duplicate(),
		"custom_jump_pos": custom_jump_pos.duplicate()
	}
