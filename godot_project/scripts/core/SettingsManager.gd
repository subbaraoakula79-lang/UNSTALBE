extends Node
class_name SettingsManagerSingleton

## Manages music/SFX volume & toggles, vibration, reduced motion,
## and 1:1 independent per-button customizable Android floating touch controls:
## - Independent Position (drag anywhere inside Android safe area; never silently discarded)
## - Independent Size (small / medium / large / custom 0.72..1.45)
## - Independent Shape (3 crisp shapes: circle, rounded_square, pill)
## - Independent Opacity (0.30..1.00)
## - Layout Presets (standard, left_handed, right_handed, custom)
## - Single deterministic collision-free + safe-area rect solver shared 1:1 by
##   live Gameplay (GameRoomController) and Edit Mode (ControlEditor).

signal settings_changed(settings: Dictionary)

const VALID_SHAPES: Array[String] = ["circle", "rounded_square", "pill"]
const BUTTON_ORDER: Array[String] = ["left", "right", "jump"]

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
var custom_left_pos: Array = [0.072, 0.862]
var custom_right_pos: Array = [0.172, 0.862]
var custom_jump_pos: Array = [0.916, 0.855]
var controls: Dictionary = {}
var _sb_pad_ring: StyleBoxFlat = null
var _sb_pad_body: StyleBoxFlat = null
var _sb_pad_shadow: StyleBoxFlat = null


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
	var preset_pos: Dictionary = get_preset_normalized_positions(str(override_settings.get("control_layout", control_layout)))
	var pv: Vector2 = preset_pos.get(kind, Vector2(0.085, 0.855))
	return {
		"pos": [pv.x, pv.y],
		"size_preset": button_size,
		"scale": control_scale,
		"shape": "circle",
		"opacity": button_opacity
	}


func get_preset_normalized_positions(layout_name: String) -> Dictionary:
	match layout_name:
		"left_handed":
			return {
				"left": Vector2(0.828, 0.862),
				"right": Vector2(0.928, 0.862),
				"jump": Vector2(0.084, 0.855)
			}
		"right_handed":
			return {
				"left": Vector2(0.072, 0.868),
				"right": Vector2(0.172, 0.868),
				"jump": Vector2(0.888, 0.822)
			}
		_:
			return {
				"left": Vector2(0.072, 0.862),
				"right": Vector2(0.172, 0.862),
				"jump": Vector2(0.916, 0.855)
			}


func _positions_match_existing(incoming_ctrls: Dictionary) -> bool:
	for k in BUTTON_ORDER:
		if not incoming_ctrls.has(k) or typeof(incoming_ctrls[k]) != TYPE_DICTIONARY:
			return false
		var inc_pos: Variant = incoming_ctrls[k].get("pos", null)
		var cur_pos: Variant = controls.get(k, {}).get("pos", null)
		if typeof(inc_pos) != TYPE_ARRAY or typeof(cur_pos) != TYPE_ARRAY:
			return false
		var ia: Array = inc_pos
		var ca: Array = cur_pos
		if ia.size() < 2 or ca.size() < 2:
			return false
		if absf(float(ia[0]) - float(ca[0])) > 0.002 or absf(float(ia[1]) - float(ca[1])) > 0.002:
			return false
	return true


func apply_preset(layout_name: String, persist: bool = true) -> void:
	if not (layout_name in ["standard", "left_handed", "right_handed"]):
		return
	if controls.is_empty():
		controls = SaveManager.get_default_controls_map()
	var s: Dictionary = to_dictionary()
	var preset_pos: Dictionary = get_preset_normalized_positions(layout_name)
	s["control_layout"] = layout_name
	s["swap_controls"] = (layout_name == "left_handed")
	for k in BUTTON_ORDER:
		var pv: Vector2 = preset_pos[k]
		s["controls"][k]["pos"] = [pv.x, pv.y]
		s["custom_%s_pos" % k] = [pv.x, pv.y]
	apply_settings(s, persist)


func apply_settings(s: Dictionary, persist: bool = true) -> void:
	if controls.is_empty():
		controls = SaveManager.get_default_controls_map()

	var prev_layout: String = control_layout

	music_volume = clampf(float(s.get("music_volume", music_volume)), 0.0, 1.0)
	music_enabled = bool(s.get("music_enabled", music_enabled))
	sfx_volume = clampf(float(s.get("sfx_volume", sfx_volume)), 0.0, 1.0)
	sfx_enabled = bool(s.get("sfx_enabled", sfx_enabled))
	vibration_enabled = bool(s.get("vibration_enabled", vibration_enabled))
	reduced_motion = bool(s.get("reduced_motion", reduced_motion))
	touch_controls_visible = bool(s.get("touch_controls_visible", touch_controls_visible))

	var layout_changed_to_preset: bool = false
	if s.has("control_layout"):
		var lay: String = str(s.get("control_layout", control_layout))
		if lay in ["standard", "left_handed", "right_handed", "custom"]:
			if lay != prev_layout and lay != "custom":
				layout_changed_to_preset = true
			control_layout = lay
		swap_controls = (control_layout == "left_handed")
	elif s.has("swap_controls"):
		var new_swap: bool = bool(s.get("swap_controls", swap_controls))
		if new_swap != swap_controls:
			layout_changed_to_preset = true
		swap_controls = new_swap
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
		var should_apply_preset_pos: bool = layout_changed_to_preset and _positions_match_existing(incoming_ctrls)
		var preset_positions: Dictionary = get_preset_normalized_positions(control_layout)
		for k in BUTTON_ORDER:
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
			var pos_b: Array
			if should_apply_preset_pos:
				var pv: Vector2 = preset_positions[k]
				pos_b = [pv.x, pv.y]
			elif typeof(raw_b.get("pos")) == TYPE_ARRAY and (raw_b["pos"] as Array).size() >= 2:
				pos_b = raw_b["pos"]
			else:
				pos_b = fb_pos
			controls[k] = {
				"pos": [clampf(float(pos_b[0]), 0.04, 0.96), clampf(float(pos_b[1]), 0.16, 0.95)],
				"size_preset": sz_b,
				"scale": sc_b,
				"shape": shp_b,
				"opacity": op_b
			}
	else:
		# Backward-compatible update from global sliders or legacy callers (never silently discards positions!)
		if layout_changed_to_preset:
			var preset_positions2: Dictionary = get_preset_normalized_positions(control_layout)
			for k in BUTTON_ORDER:
				var pv2: Vector2 = preset_positions2[k]
				controls[k]["pos"] = [pv2.x, pv2.y]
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
			for k in BUTTON_ORDER:
				controls[k]["scale"] = control_scale
				controls[k]["size_preset"] = button_size
		if global_opacity_changed:
			for k in BUTTON_ORDER:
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


## Shared Android safe-area inset computation used 1:1 by live Gameplay and ControlEditor.
func get_gameplay_safe_pads(vp: Vector2) -> Dictionary:
	var v_ratio: float = vp.y / 1080.0
	var pad_l: float = maxf(16.0, 34.0 * v_ratio)
	var pad_r: float = maxf(16.0, 34.0 * v_ratio)
	var pad_t: float = maxf(12.0, 22.0 * v_ratio)
	var pad_b: float = maxf(16.0, 28.0 * v_ratio)

	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var scr: Vector2i = DisplayServer.screen_get_size()
	if scr.x > 0 and scr.y > 0:
		pad_l = maxf(pad_l, (float(safe_rect.position.x) / float(scr.x)) * vp.x)
		pad_r = maxf(pad_r, (float(scr.x - safe_rect.end.x) / float(scr.x)) * vp.x)
		pad_t = maxf(pad_t, (float(safe_rect.position.y) / float(scr.y)) * vp.y)
		pad_b = maxf(pad_b, (float(scr.y - safe_rect.end.y) / float(scr.y)) * vp.y)

	return {"l": pad_l, "r": pad_r, "t": pad_t, "b": pad_b}


func get_top_hud_clearance(vp: Vector2) -> float:
	var v_ratio: float = vp.y / 1080.0
	var hud_h: float = clampf(56.0 * v_ratio, 42.0, 62.0)
	return hud_h + maxf(10.0, 14.0 * v_ratio)


func get_button_pixel_size(kind: String, scale_val: float, shape: String, v_ratio: float) -> Vector2:
	var sc: float = clampf(scale_val, 0.72, 1.45)
	var base_d: float = maxf(46.0, (142.0 if kind == "jump" else 132.0) * v_ratio) * sc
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
	var top_clear: float = get_top_hud_clearance(vp)
	var min_x: float = pad_l + hx
	var max_x: float = maxf(min_x, vp.x - pad_r - hx)
	var min_y: float = pad_t + top_clear + hy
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


## Deterministic collision-free + safe-area floating touch layout solver.
## Always honors each button's own normalized pos (never silently discards custom positions),
## clamps cleanly inside Android safe-area + top HUD clearance, and separates overlapping buttons
## deterministically across 16:9, 19.5:9, 20:9, and 800x480 viewports.
## Shared 1:1 by live Gameplay (GameRoomController) and Edit Mode (ControlEditor).
func compute_touch_rects(
	vp: Vector2,
	pad_l: float,
	pad_r: float,
	pad_t: float,
	pad_b: float,
	override_settings: Dictionary = {}
) -> Dictionary:
	var v_ratio: float = vp.y / 1080.0
	var top_clear: float = get_top_hud_clearance(vp)
	var usable_w: float = maxf(180.0, vp.x - pad_l - pad_r)
	var usable_h: float = maxf(120.0, vp.y - pad_t - top_clear - pad_b)
	var min_gap: float = maxf(8.0, 14.0 * v_ratio)

	var cfgs: Dictionary = {}
	var sizes: Dictionary = {}
	var centers: Dictionary = {}
	var shapes: Dictionary = {}
	var opacities: Dictionary = {}

	for k in BUTTON_ORDER:
		var cfg: Dictionary = get_button_config(k, override_settings)
		cfgs[k] = cfg
		var shp: String = str(cfg.get("shape", "circle"))
		if not (shp in VALID_SHAPES):
			shp = "circle"
		shapes[k] = shp
		opacities[k] = clampf(float(cfg.get("opacity", button_opacity)), 0.30, 1.0)

		var raw_sz: Vector2 = get_button_pixel_size(k, float(cfg.get("scale", control_scale)), shp, v_ratio)
		var max_w: float = usable_w * 0.30
		var max_h: float = usable_h * 0.46
		var fit_s: float = minf(1.0, minf(max_w / maxf(1.0, raw_sz.x), max_h / maxf(1.0, raw_sz.y)))
		var sz: Vector2 = raw_sz * fit_s
		sizes[k] = sz

		var fallback_pos: Array = custom_left_pos if k == "left" else (custom_right_pos if k == "right" else custom_jump_pos)
		var p_arr: Array = cfg.get("pos", fallback_pos) if typeof(cfg.get("pos")) == TYPE_ARRAY and (cfg["pos"] as Array).size() >= 2 else fallback_pos
		var raw_c := Vector2(float(p_arr[0]) * vp.x, float(p_arr[1]) * vp.y)
		centers[k] = clamp_button_center_sz(raw_c, sz, vp, pad_l, pad_r, pad_t, pad_b)

	# Deterministic pairwise AABB separation with minimum clearance & safe-area re-clamping
	var pairs: Array = [["left", "right"], ["left", "jump"], ["right", "jump"]]
	for _iter in range(10):
		var had_overlap: bool = false
		for pair in pairs:
			var a: String = pair[0]
			var b: String = pair[1]
			var ca: Vector2 = centers[a]
			var cb: Vector2 = centers[b]
			var sa: Vector2 = sizes[a]
			var sb: Vector2 = sizes[b]

			var dx: float = cb.x - ca.x
			var dy: float = cb.y - ca.y
			var req_x: float = (sa.x + sb.x) * 0.5 + min_gap
			var req_y: float = (sa.y + sb.y) * 0.5 + min_gap
			var ov_x: float = req_x - absf(dx)
			var ov_y: float = req_y - absf(dy)

			if ov_x > 0.01 and ov_y > 0.01:
				had_overlap = true
				if ov_x <= ov_y:
					var sx: float = 1.0 if dx >= -0.01 else -1.0
					var half_x: float = ov_x * 0.5 + 0.5
					var na: Vector2 = clamp_button_center_sz(ca - Vector2(sx * half_x, 0.0), sa, vp, pad_l, pad_r, pad_t, pad_b)
					var nb: Vector2 = clamp_button_center_sz(cb + Vector2(sx * half_x, 0.0), sb, vp, pad_l, pad_r, pad_t, pad_b)
					# If one button hit a wall, transfer remaining push to the other
					var rem_x: float = req_x - absf(nb.x - na.x)
					if rem_x > 0.01:
						nb = clamp_button_center_sz(nb + Vector2(sx * (rem_x + 0.5), 0.0), sb, vp, pad_l, pad_r, pad_t, pad_b)
						var rem_x2: float = req_x - absf(nb.x - na.x)
						if rem_x2 > 0.01:
							na = clamp_button_center_sz(na - Vector2(sx * (rem_x2 + 0.5), 0.0), sa, vp, pad_l, pad_r, pad_t, pad_b)
					ca = na
					cb = nb
				else:
					var sy: float = -1.0 if absf(dy) < 0.01 else (1.0 if dy > 0.0 else -1.0)
					var half_y: float = ov_y * 0.5 + 0.5
					var na_y: Vector2 = clamp_button_center_sz(ca - Vector2(0.0, sy * half_y), sa, vp, pad_l, pad_r, pad_t, pad_b)
					var nb_y: Vector2 = clamp_button_center_sz(cb + Vector2(0.0, sy * half_y), sb, vp, pad_l, pad_r, pad_t, pad_b)
					var rem_y: float = req_y - absf(nb_y.y - na_y.y)
					if rem_y > 0.01:
						nb_y = clamp_button_center_sz(nb_y + Vector2(0.0, sy * (rem_y + 0.5)), sb, vp, pad_l, pad_r, pad_t, pad_b)
						var rem_y2: float = req_y - absf(nb_y.y - na_y.y)
						if rem_y2 > 0.01:
							na_y = clamp_button_center_sz(na_y - Vector2(0.0, sy * (rem_y2 + 0.5)), sa, vp, pad_l, pad_r, pad_t, pad_b)
					ca = na_y
					cb = nb_y

				# Fallback orthogonal nudge if still overlapping after hitting corner bounds
				var rem_after_x: float = req_x - absf(cb.x - ca.x)
				var rem_after_y: float = req_y - absf(cb.y - ca.y)
				if rem_after_x > 0.01 and rem_after_y > 0.01:
					var push_dir_y: float = -1.0 if cb.y > (pad_t + top_clear + usable_h * 0.5) else 1.0
					cb = clamp_button_center_sz(cb + Vector2(0.0, push_dir_y * (rem_after_y + 1.0)), sb, vp, pad_l, pad_r, pad_t, pad_b)

				centers[a] = ca
				centers[b] = cb
		if not had_overlap:
			break

	var r_left := Rect2((centers["left"] as Vector2) - (sizes["left"] as Vector2) * 0.5, sizes["left"])
	var r_right := Rect2((centers["right"] as Vector2) - (sizes["right"] as Vector2) * 0.5, sizes["right"])
	var r_jump := Rect2((centers["jump"] as Vector2) - (sizes["jump"] as Vector2) * 0.5, sizes["jump"])
	var safe_r := Rect2(pad_l, pad_t + top_clear, usable_w, usable_h)

	return {
		"left": r_left,
		"right": r_right,
		"jump": r_jump,
		"diam_dir": maxf((sizes["left"] as Vector2).x, (sizes["left"] as Vector2).y),
		"diam_jump": maxf((sizes["jump"] as Vector2).x, (sizes["jump"] as Vector2).y),
		"shapes": shapes,
		"opacities": opacities,
		"safe_rect": safe_r,
		"min_gap": min_gap
	}


## Accurate shape-aware hit-test with ergonomic touch slop (visual rect & hitbox stay 100% synced).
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


## High-Visibility Espresso & Golden Vault Floating Touch Pad Renderer matching Web 1:1
## across all 3 shapes: "circle" | "rounded_square" | "pill"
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
	var inner_hi: Color

	if active:
		bg_col = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.96)
		rim_col = UITheme.BG_DARKEST
		inner_hi = Color(1.0, 0.98, 0.85, 0.45)
	else:
		# Sleek frosted obsidian-slate arcade pad with unmistakable contrast over sandstone & dark margins
		bg_col = Color(0.075, 0.090, 0.125, clampf(0.76 * op + 0.10, 0.34, 0.90))
		if selected:
			rim_col = UITheme.ACCENT_YELLOW
			inner_hi = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.32)
		elif is_jump:
			rim_col = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, clampf(0.88 * op + 0.12, 0.52, 0.98))
			inner_hi = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.22 * op)
		else:
			rim_col = Color(0.86, 0.90, 0.96, clampf(0.76 * op + 0.14, 0.44, 0.94))
			inner_hi = Color(0.95, 0.97, 1.0, 0.16 * op)

	var draw_r: Rect2 = r.grow(-r.size.x * 0.035) if active else r
	var rim_w: float = 2.8 if (selected or active) else 2.4
	var shadow_off: float = 0.0 if active else 3.5

	if shape == "circle":
		var c: Vector2 = draw_r.get_center()
		var rad: float = minf(draw_r.size.x, draw_r.size.y) * 0.5
		if shadow_off > 0.0:
			canvas.draw_circle(c + Vector2(0.0, shadow_off), rad, Color(0.03, 0.04, 0.06, 0.56 * op))
		if active:
			canvas.draw_arc(c, rad + 4.0, 0.0, TAU, 36, Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.45), 3.0, true)
		elif selected:
			canvas.draw_arc(c, rad + 4.5, 0.0, TAU, 36, Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.94), 2.5, true)
		canvas.draw_circle(c, rad, bg_col)
		canvas.draw_arc(c, maxf(2.0, rad - 3.0), PI * 1.15, PI * 1.85, 16, inner_hi, 1.8, true)
		canvas.draw_arc(c, rad, 0.0, TAU, 36, rim_col, rim_w, true)
	else:
		var corner_r: int = int(roundf(minf(draw_r.size.x, draw_r.size.y) * 0.5)) if shape == "pill" else int(roundf(minf(draw_r.size.x, draw_r.size.y) * 0.24))
		if shadow_off > 0.0:
			if _sb_pad_shadow == null:
				_sb_pad_shadow = StyleBoxFlat.new()
			_sb_pad_shadow.bg_color = Color(0.03, 0.04, 0.06, 0.56 * op)
			_sb_pad_shadow.set_corner_radius_all(corner_r)
			canvas.draw_style_box(_sb_pad_shadow, Rect2(draw_r.position + Vector2(0.0, shadow_off), draw_r.size))
		if active or selected:
			if _sb_pad_ring == null:
				_sb_pad_ring = StyleBoxFlat.new()
				_sb_pad_ring.bg_color = Color(0, 0, 0, 0)
				_sb_pad_ring.set_border_width_all(2)
			_sb_pad_ring.border_color = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.45) if active else Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.94)
			_sb_pad_ring.set_corner_radius_all(corner_r + 3)
			canvas.draw_style_box(_sb_pad_ring, draw_r.grow(3.5))
		if _sb_pad_body == null:
			_sb_pad_body = StyleBoxFlat.new()
		_sb_pad_body.bg_color = bg_col
		_sb_pad_body.border_color = rim_col
		_sb_pad_body.set_border_width_all(int(roundf(rim_w)))
		_sb_pad_body.set_corner_radius_all(corner_r)
		_sb_pad_body.shadow_size = 0
		canvas.draw_style_box(_sb_pad_body, draw_r)
		var bevel_inset: float = maxf(6.0, float(corner_r) * 0.55)
		if draw_r.size.x > bevel_inset * 2.0 + 4.0:
			canvas.draw_line(
				Vector2(draw_r.position.x + bevel_inset, draw_r.position.y + 3.5),
				Vector2(draw_r.end.x - bevel_inset, draw_r.position.y + 3.5),
				inner_hi,
				1.8
			)

	# Unmistakable bold directional arrow polygons (◀, ▶, ▲) — zero '+' ambiguity!
	var icon_col: Color
	if active:
		icon_col = UITheme.BG_DARKEST
	elif is_jump:
		icon_col = Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, clampf(op + 0.25, 0.72, 1.0))
	else:
		icon_col = Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, clampf(op + 0.25, 0.72, 1.0))

	var c_ic: Vector2 = draw_r.get_center()
	var g: float = minf(draw_r.size.x, draw_r.size.y) * (0.24 if is_jump else 0.22)
	if kind == "LEFT":
		# Crisp solid left-pointing directional arrow (◀)
		var poly_l := PackedVector2Array([
			Vector2(c_ic.x - g * 1.05, c_ic.y),
			Vector2(c_ic.x + g * 0.65, c_ic.y - g * 1.02),
			Vector2(c_ic.x + g * 0.65, c_ic.y + g * 1.02)
		])
		canvas.draw_colored_polygon(poly_l, icon_col)
	elif kind == "RIGHT":
		# Crisp solid right-pointing directional arrow (▶)
		var poly_r := PackedVector2Array([
			Vector2(c_ic.x + g * 1.05, c_ic.y),
			Vector2(c_ic.x - g * 0.65, c_ic.y - g * 1.02),
			Vector2(c_ic.x - g * 0.65, c_ic.y + g * 1.02)
		])
		canvas.draw_colored_polygon(poly_r, icon_col)
	else:
		# Crisp solid upward jump arrow (▲) with sleek thrust bar underneath
		var poly_u := PackedVector2Array([
			Vector2(c_ic.x, c_ic.y - g * 1.05),
			Vector2(c_ic.x + g * 1.05, c_ic.y + g * 0.42),
			Vector2(c_ic.x - g * 1.05, c_ic.y + g * 0.42)
		])
		canvas.draw_colored_polygon(poly_u, icon_col)
		canvas.draw_rect(Rect2(c_ic.x - g * 0.78, c_ic.y + g * 0.64, g * 1.56, maxf(3.0, g * 0.30)), icon_col)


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
