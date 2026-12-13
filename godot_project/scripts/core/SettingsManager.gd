extends Node
class_name SettingsManagerSingleton

## Manages music/SFX volume & toggles, vibration, reduced motion,
## and full independent per-button customizable Android touch controls:
## - Independent Position (drag anywhere inside safe area)
## - Independent Size (small / medium / large / custom 0.72..1.45)
## - Independent Shape (3 crisp shapes: circle, rounded_square, pill)
## - Independent Opacity (0.30..1.00)
## - Layout Presets (standard, left_handed, right_handed, custom)
## - Shared safe-area rect calculation, shape-accurate hit-testing & Sun-Baked Vault rendering.

signal settings_changed(settings: Dictionary)

const VALID_SHAPES: Array[String] = ["circle", "rounded_square", "pill"]

var music_volume: float = 0.65
var music_enabled: bool = true
var sfx_volume: float = 0.9
var sfx_enabled: bool = true
var vibration_enabled: bool = true
var reduced_motion: bool = false
var touch_controls_visible: bool = true

# Global + Per-Button Customizable Touch Controls
var control_layout: String = "standard" # "standard" | "left_handed" | "right_handed" | "custom"
var button_size: String = "medium"      # "small" | "medium" | "large" | "custom"
var control_scale: float = 1.0          # 0.72 .. 1.45
var button_opacity: float = 0.80        # 0.30 .. 1.0
var swap_controls: bool = false
var custom_left_pos: Array = [0.085, 0.855]
var custom_right_pos: Array = [0.192, 0.855]
var custom_jump_pos: Array = [0.905, 0.850]
var controls: Dictionary = {}


func _ready() -> void:
	controls = SaveManager.get_default_controls_map()
	var data: Dictionary = SaveManager.load_save()
	if data.has("settings"):
		apply_settings(data["settings"], false)


func size_to_scale(sz: String) -> float:
	match sz:
		"small":
			return 0.84
		"large":
			return 1.22
		_:
			return 1.0


func scale_to_size(sc: float) -> String:
	if absf(sc - 0.84) <= 0.03:
		return "small"
	if absf(sc - 1.0) <= 0.03:
		return "medium"
	if absf(sc - 1.22) <= 0.03:
		return "large"
	return "custom"


func get_button_config(kind: String, override_settings: Dictionary = {}) -> Dictionary:
	var src_ctrls: Dictionary = override_settings.get("controls", controls) if typeof(override_settings.get("controls", null)) == TYPE_DICTIONARY else controls
	if src_ctrls.has(kind) and typeof(src_ctrls[kind]) == TYPE_DICTIONARY:
		return src_ctrls[kind]
	var fallback_pos: Array = [0.085, 0.855] if kind == "left" else ([0.192, 0.855] if kind == "right" else [0.905, 0.850])
	return {
		"pos": fallback_pos,
		"size_preset": button_size,
		"scale": control_scale,
		"shape": "circle",
		"opacity": button_opacity
	}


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
	if controls.is_empty():
		controls = SaveManager.get_default_controls_map()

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

	var global_size_changed: bool = false
	var global_opacity_changed: bool = false

	if s.has("button_size") and not s.has("control_scale"):
		var bsz: String = str(s.get("button_size", button_size))
		if bsz in ["small", "medium", "large", "custom"]:
			button_size = bsz
			if bsz != "custom":
				control_scale = size_to_scale(bsz)
				global_size_changed = true
	elif s.has("control_scale"):
		var new_sc: float = clampf(float(s.get("control_scale", control_scale)), 0.72, 1.45)
		if absf(new_sc - control_scale) > 0.005:
			global_size_changed = true
		control_scale = new_sc
		if s.has("button_size") and str(s.get("button_size", "")) in ["small", "medium", "large", "custom"]:
			button_size = str(s.get("button_size", "medium"))
		else:
			button_size = scale_to_size(control_scale)

	if s.has("button_opacity"):
		var new_op: float = clampf(float(s.get("button_opacity", button_opacity)), 0.30, 1.0)
		if absf(new_op - button_opacity) > 0.005:
			global_opacity_changed = true
		button_opacity = new_op

	if typeof(s.get("controls")) == TYPE_DICTIONARY:
		var incoming_ctrls: Dictionary = s["controls"]
		for k in ["left", "right", "jump"]:
			var fb_pos: Array = custom_left_pos if k == "left" else (custom_right_pos if k == "right" else custom_jump_pos)
			var raw_b: Dictionary = incoming_ctrls.get(k, controls.get(k, {}))
			var sc_b: float = clampf(float(raw_b.get("scale", control_scale)), 0.72, 1.45)
			var sz_b: String = str(raw_b.get("size_preset", scale_to_size(sc_b)))
			if not (sz_b in ["small", "medium", "large", "custom"]):
				sz_b = scale_to_size(sc_b)
			var shp_b: String = str(raw_b.get("shape", "circle"))
			if not (shp_b in VALID_SHAPES):
				shp_b = "circle"
			var op_b: float = clampf(float(raw_b.get("opacity", button_opacity)), 0.30, 1.0)
			var pos_b: Array = raw_b.get("pos", fb_pos) if typeof(raw_b.get("pos")) == TYPE_ARRAY and (raw_b["pos"] as Array).size() >= 2 else fb_pos
			controls[k] = {
				"pos": [clampf(float(pos_b[0]), 0.04, 0.96), clampf(float(pos_b[1]), 0.16, 0.95)],
				"size_preset": sz_b,
				"scale": sc_b,
				"shape": shp_b,
				"opacity": op_b
			}
	else:
		# Backward-compatible update from global sliders or legacy callers
		if typeof(s.get("custom_left_pos")) == TYPE_ARRAY and (s["custom_left_pos"] as Array).size() >= 2:
			var a: Array = s["custom_left_pos"]
			controls["left"]["pos"] = [clampf(float(a[0]), 0.04, 0.96), clampf(float(a[1]), 0.16, 0.95)]
		if typeof(s.get("custom_right_pos")) == TYPE_ARRAY and (s["custom_right_pos"] as Array).size() >= 2:
			var b: Array = s["custom_right_pos"]
			controls["right"]["pos"] = [clampf(float(b[0]), 0.04, 0.96), clampf(float(b[1]), 0.16, 0.95)]
		if typeof(s.get("custom_jump_pos")) == TYPE_ARRAY and (s["custom_jump_pos"] as Array).size() >= 2:
			var c: Array = s["custom_jump_pos"]
			controls["jump"]["pos"] = [clampf(float(c[0]), 0.04, 0.96), clampf(float(c[1]), 0.16, 0.95)]
		if global_size_changed:
			for k in ["left", "right", "jump"]:
				controls[k]["scale"] = control_scale
				controls[k]["size_preset"] = button_size
		if global_opacity_changed:
			for k in ["left", "right", "jump"]:
				controls[k]["opacity"] = button_opacity

	# Keep convenience position arrays synced
	custom_left_pos = controls["left"]["pos"].duplicate()
	custom_right_pos = controls["right"]["pos"].duplicate()
	custom_jump_pos = controls["jump"]["pos"].duplicate()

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
	s["controls"] = defaults["controls"].duplicate(true)
	apply_settings(s, persist)


func reset_all_settings(persist: bool = true) -> void:
	apply_settings(SaveManager.get_default_settings(), persist)


func get_button_pixel_size(kind: String, scale_val: float, shape: String, v_ratio: float) -> Vector2:
	var base_d: float = (158.0 if kind == "jump" else 148.0) * clampf(scale_val, 0.72, 1.45) * v_ratio
	if shape == "pill":
		return Vector2(base_d * 1.24, base_d * 0.84)
	return Vector2(base_d, base_d)


func clamp_button_center_sz(
	center: Vector2,
	btn_size: Vector2,
	vp: Vector2,
	pad_l: float,
	pad_r: float,
	pad_t: float,
	pad_b: float
) -> Vector2:
	var hx: float = btn_size.x * 0.5
	var hy: float = btn_size.y * 0.5
	var v_ratio: float = vp.y / 1080.0
	var min_x: float = pad_l + hx
	var max_x: float = maxf(min_x, vp.x - pad_r - hx)
	var min_y: float = pad_t + 88.0 * v_ratio + hy
	var max_y: float = maxf(min_y, vp.y - pad_b - hy)
	return Vector2(clampf(center.x, min_x, max_x), clampf(center.y, min_y, max_y))


func clamp_button_center(
	center: Vector2,
	diam: float,
	vp: Vector2,
	pad_l: float,
	pad_r: float,
	pad_t: float,
	pad_b: float
) -> Vector2:
	return clamp_button_center_sz(center, Vector2(diam, diam), vp, pad_l, pad_r, pad_t, pad_b)


## Computes exact live screen Rect2 + shape + opacity for LEFT, RIGHT, and JUMP touch pads.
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
	var v_ratio: float = vp.y / 1080.0

	var cfg_l: Dictionary = get_button_config("left", override_settings)
	var cfg_r: Dictionary = get_button_config("right", override_settings)
	var cfg_j: Dictionary = get_button_config("jump", override_settings)

	var sz_l: Vector2 = get_button_pixel_size("left", float(cfg_l.get("scale", control_scale)), str(cfg_l.get("shape", "circle")), v_ratio)
	var sz_r: Vector2 = get_button_pixel_size("right", float(cfg_r.get("scale", control_scale)), str(cfg_r.get("shape", "circle")), v_ratio)
	var sz_j: Vector2 = get_button_pixel_size("jump", float(cfg_j.get("scale", control_scale)), str(cfg_j.get("shape", "circle")), v_ratio)

	var gap: float = 28.0 * v_ratio
	var r_left: Rect2
	var r_right: Rect2
	var r_jump: Rect2

	if layout_name == "custom":
		var pl: Array = cfg_l.get("pos", custom_left_pos)
		var pr: Array = cfg_r.get("pos", custom_right_pos)
		var pj: Array = cfg_j.get("pos", custom_jump_pos)
		var c_l: Vector2 = clamp_button_center_sz(Vector2(float(pl[0]) * vp.x, float(pl[1]) * vp.y), sz_l, vp, pad_l, pad_r, pad_t, pad_b)
		var c_r: Vector2 = clamp_button_center_sz(Vector2(float(pr[0]) * vp.x, float(pr[1]) * vp.y), sz_r, vp, pad_l, pad_r, pad_t, pad_b)
		var c_j: Vector2 = clamp_button_center_sz(Vector2(float(pj[0]) * vp.x, float(pj[1]) * vp.y), sz_j, vp, pad_l, pad_r, pad_t, pad_b)
		r_left = Rect2(c_l - sz_l * 0.5, sz_l)
		r_right = Rect2(c_r - sz_r * 0.5, sz_r)
		r_jump = Rect2(c_j - sz_j * 0.5, sz_j)
	elif layout_name == "left_handed":
		r_jump = Rect2(pad_l, vp.y - pad_b - sz_j.y, sz_j.x, sz_j.y)
		r_right = Rect2(vp.x - pad_r - sz_r.x, vp.y - pad_b - sz_r.y, sz_r.x, sz_r.y)
		r_left = Rect2(r_right.position.x - gap - sz_l.x, vp.y - pad_b - sz_l.y, sz_l.x, sz_l.y)
	elif layout_name == "right_handed":
		r_left = Rect2(pad_l, vp.y - pad_b - sz_l.y, sz_l.x, sz_l.y)
		r_right = Rect2(pad_l + sz_l.x + gap, vp.y - pad_b - sz_r.y, sz_r.x, sz_r.y)
		r_jump = Rect2(vp.x - pad_r - sz_j.x - 30.0 * v_ratio, vp.y - pad_b - sz_j.y - 30.0 * v_ratio, sz_j.x, sz_j.y)
	else:
		# "standard"
		r_left = Rect2(pad_l, vp.y - pad_b - sz_l.y, sz_l.x, sz_l.y)
		r_right = Rect2(pad_l + sz_l.x + gap, vp.y - pad_b - sz_r.y, sz_r.x, sz_r.y)
		r_jump = Rect2(vp.x - pad_r - sz_j.x, vp.y - pad_b - sz_j.y, sz_j.x, sz_j.y)

	return {
		"left": r_left,
		"right": r_right,
		"jump": r_jump,
		"diam_dir": maxf(sz_l.x, sz_l.y),
		"diam_jump": maxf(sz_j.x, sz_j.y),
		"shapes": {
			"left": str(cfg_l.get("shape", "circle")),
			"right": str(cfg_r.get("shape", "circle")),
			"jump": str(cfg_j.get("shape", "circle"))
		},
		"opacities": {
			"left": clampf(float(cfg_l.get("opacity", button_opacity)), 0.30, 1.0),
			"right": clampf(float(cfg_r.get("opacity", button_opacity)), 0.30, 1.0),
			"jump": clampf(float(cfg_j.get("opacity", button_opacity)), 0.30, 1.0)
		}
	}


## Accurate shape-aware hit-test with ergonomic touch slop (changing shape never breaks touch detection).
func hit_test_touch_pad(pos: Vector2, rect: Rect2, shape: String, slop: float = 6.0) -> bool:
	var grown: Rect2 = rect.grow(slop)
	if not grown.has_point(pos):
		return false
	if shape == "circle":
		var c: Vector2 = grown.get_center()
		var rx: float = grown.size.x * 0.5
		var ry: float = grown.size.y * 0.5
		if rx <= 0.0 or ry <= 0.0:
			return false
		var nx: float = (pos.x - c.x) / rx
		var ny: float = (pos.y - c.y) / ry
		return (nx * nx + ny * ny) <= 1.04
	return true


## Shared Architectural Touch Pad Renderer matching Web 1:1 across all 3 shapes:
##   "circle" | "rounded_square" | "pill"
func draw_touch_pad(
	canvas: CanvasItem,
	r: Rect2,
	kind: String,
	shape: String,
	active: bool,
	opacity: float,
	selected: bool = false
) -> void:
	var op: float = 1.0 if active else clampf(opacity, 0.30, 1.0)
	var is_jump: bool = (kind == "JUMP")
	var bg_col: Color
	var rim_col: Color
	if active:
		bg_col = UITheme.ACCENT_YELLOW
		rim_col = UITheme.BG_PRIMARY
	else:
		bg_col = Color(UITheme.BG_PRIMARY.r, UITheme.BG_PRIMARY.g, UITheme.BG_PRIMARY.b, 0.88 * op)
		if selected:
			rim_col = UITheme.ACCENT_YELLOW
		elif is_jump:
			rim_col = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, clampf(0.88 * op + 0.08, 0.42, 0.96))
		else:
			rim_col = Color(UITheme.HAIRLINE_LIGHT.r, UITheme.HAIRLINE_LIGHT.g, UITheme.HAIRLINE_LIGHT.b, clampf(0.92 * op + 0.06, 0.45, 0.98))

	var draw_r: Rect2 = r.grow(-r.size.x * 0.04) if active else r
	var rim_w: int = 3
	var shadow_off: float = 0.0 if active else 4.0

	if shape == "circle":
		var c: Vector2 = draw_r.get_center()
		var rad: float = minf(draw_r.size.x, draw_r.size.y) * 0.5
		if shadow_off > 0.0:
			canvas.draw_circle(c + Vector2(0.0, shadow_off), rad, Color(0.051, 0.035, 0.024, 0.72 * op))
		if active:
			canvas.draw_arc(c, rad + 4.0, 0.0, TAU, 36, Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.45), 4.0, true)
		elif selected:
			canvas.draw_arc(c, rad + 4.0, 0.0, TAU, 36, Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.90), 3.0, true)
		canvas.draw_circle(c, rad, bg_col)
		canvas.draw_arc(c, rad, 0.0, TAU, 36, rim_col, float(rim_w), true)
	else:
		var corner_r: int = int(roundf(minf(draw_r.size.x, draw_r.size.y) * 0.5)) if shape == "pill" else int(roundf(minf(draw_r.size.x, draw_r.size.y) * 0.22))
		if active or selected:
			var ring_sb := StyleBoxFlat.new()
			ring_sb.bg_color = Color(0, 0, 0, 0)
			ring_sb.border_color = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.45) if active else Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.90)
			ring_sb.set_border_width_all(3)
			ring_sb.set_corner_radius_all(corner_r + 3)
			canvas.draw_style_box(ring_sb, draw_r.grow(3.5))
		var sb := StyleBoxFlat.new()
		sb.bg_color = bg_col
		sb.border_color = rim_col
		sb.set_border_width_all(rim_w)
		sb.set_corner_radius_all(corner_r)
		if shadow_off > 0.0:
			sb.shadow_color = Color(0.051, 0.035, 0.024, 0.78 * op)
			sb.shadow_offset = Vector2(0, shadow_off)
		canvas.draw_style_box(sb, draw_r)

	# Stepped Pixel-Art Arrow Glyph matching Web TouchButtonGlyph (14x14 grid)
	var icon_col: Color
	if active:
		icon_col = UITheme.BG_PRIMARY
	elif is_jump:
		icon_col = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, clampf(op + 0.14, 0.52, 1.0))
	else:
		icon_col = Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, clampf(op + 0.14, 0.52, 1.0))

	var g_sz: float = minf(draw_r.size.x, draw_r.size.y) * (0.44 if is_jump else 0.40)
	var u: float = g_sz / 14.0
	var gx0: float = draw_r.get_center().x - g_sz * 0.5
	var gy0: float = draw_r.get_center().y - g_sz * 0.5
	if kind == "LEFT":
		canvas.draw_rect(Rect2(gx0 + 2.0 * u, gy0 + 6.0 * u, 2.0 * u, 2.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 4.0 * u, gy0 + 4.0 * u, 2.0 * u, 6.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 6.0 * u, gy0 + 2.0 * u, 2.0 * u, 10.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 8.0 * u, gy0 + 5.0 * u, 4.0 * u, 4.0 * u), icon_col)
	elif kind == "RIGHT":
		canvas.draw_rect(Rect2(gx0 + 10.0 * u, gy0 + 6.0 * u, 2.0 * u, 2.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 8.0 * u, gy0 + 4.0 * u, 2.0 * u, 6.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 6.0 * u, gy0 + 2.0 * u, 2.0 * u, 10.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 2.0 * u, gy0 + 5.0 * u, 4.0 * u, 4.0 * u), icon_col)
	else:
		canvas.draw_rect(Rect2(gx0 + 6.0 * u, gy0 + 1.5 * u, 2.0 * u, 2.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 4.0 * u, gy0 + 3.5 * u, 6.0 * u, 2.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 2.0 * u, gy0 + 5.5 * u, 10.0 * u, 2.0 * u), icon_col)
		canvas.draw_rect(Rect2(gx0 + 5.0 * u, gy0 + 7.5 * u, 4.0 * u, 4.5 * u), icon_col)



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
		"custom_jump_pos": custom_jump_pos.duplicate(),
		"controls": controls.duplicate(true)
	}
