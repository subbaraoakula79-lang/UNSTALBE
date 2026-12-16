extends Control
class_name ControlEditor

## 1:1 Full-Screen Collapsible Floating Touch Control Editor for UNSTABLE.
## - Exact 1:1 gameplay coordinate system: buttons are positioned and rendered
##   using SettingsManager.get_gameplay_safe_pads() + SettingsManager.compute_touch_rects(),
##   identical pixel-for-pixel to live Gameplay in GameRoomController.
## - Collapsible floating editor panel anchored cleanly at top-center (zero position sliders).
## - Supports direct touch dragging, enlarged corner resize handle (>= 48x48px touch zone),
##   Circle / Rounded Square / Pill shapes, independent size & opacity,
##   Save, Cancel, Reset, Undo, Standard / Left-Handed / Right-Handed presets,
##   and real multitouch Live Test sandbox.

signal editor_saved(settings: Dictionary)
signal editor_closed()

const ROOM_W: float = 640.0
const ROOM_H: float = 360.0

var _draft: Dictionary = {}
var _undo_stack: Array[Dictionary] = []
var _selected_kind: String = "left" # "left" | "right" | "jump"
var _dragging_kind: String = ""     # "" | "left" | "right" | "jump"
var _resizing_kind: String = ""     # "" | "left" | "right" | "jump"
var _drag_pointer_id: int = -1
var _drag_offset: Vector2 = Vector2.ZERO
var _resize_start_dist: float = 1.0
var _resize_start_scale: float = 1.0
var _slider_snapshot_pushed: bool = false
var _panel_collapsed: bool = false
var _pre_test_collapsed: bool = false
var _anim_time: float = 0.0
var _active_touch_ids: Dictionary = {}
var _last_touch_ms: int = -10000

# Live Test Mode sandbox (real multitouch movement & jump directly on 1:1 gameplay preview)
var _test_mode: bool = false
var _test_fingers: Dictionary = {}
var _test_left: bool = false
var _test_right: bool = false
var _test_jump: bool = false
var _test_prev_jump: bool = false
var _test_px: float = 0.28
var _test_py: float = 0.0
var _test_vx: float = 0.0
var _test_vy: float = 0.0
var _test_jump_air: float = 0.0
var _test_facing: int = 1
var _test_on_ground: bool = true
var _idle_redraw_accum: float = 0.0

var _sb_tag: StyleBoxFlat = null
var _sb_handle: StyleBoxFlat = null
var _sb_pause_preview: StyleBoxFlat = null

# Floating collapsible UI references (_left_panel & _top_bar alias _floating_panel for compatibility)
var _floating_panel: PanelContainer = null
var _left_panel: PanelContainer = null
var _top_bar: PanelContainer = null
var _bottom_bar: PanelContainer = null
var _inspector_scroll: ScrollContainer = null
var _inspector_divider: ColorRect = null
var _collapse_btn: Button = null
var _editing_badge_lbl: Label = null
var _preset_btns: Dictionary = {}
var _target_btns: Dictionary = {}
var _size_btns: Dictionary = {}
var _shape_btns: Dictionary = {}
var _scale_slider: HSlider = null
var _scale_lbl: Label = null
var _opacity_slider: HSlider = null
var _opacity_lbl: Label = null
var _test_btn: Button = null
var _undo_btn: Button = null


func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	_draft = SettingsManager.to_dictionary()
	_ensure_draft_controls()
	_build_studio_chrome()
	_layout_floating_panel()
	resized.connect(_on_editor_resized)
	_refresh_toolbar_states()
	queue_redraw()


func _on_editor_resized() -> void:
	_layout_floating_panel()
	queue_redraw()


func _get_vp() -> Vector2:
	var vp: Vector2 = size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = Vector2(1920.0, 1080.0)
	return vp


func _get_safe_pads(vp: Vector2) -> Dictionary:
	return SettingsManager.get_gameplay_safe_pads(vp)


func is_panel_collapsed() -> bool:
	return _panel_collapsed


func set_panel_collapsed(collapsed: bool) -> void:
	_panel_collapsed = collapsed
	if _inspector_scroll != null:
		_inspector_scroll.visible = not collapsed
	if _inspector_divider != null:
		_inspector_divider.visible = not collapsed
	if _collapse_btn != null:
		_collapse_btn.text = "▾ EDIT" if collapsed else "▴ HIDE"
	_layout_floating_panel()
	queue_redraw()


func _layout_floating_panel() -> void:
	if _floating_panel == null:
		return
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var compact: bool = vp.y < 560.0
	var pad_l: float = float(pads["l"])
	var pad_r: float = float(pads["r"])
	var pad_t: float = float(pads["t"])
	var pad_b: float = float(pads["b"])

	# Leave clearance on left/right so top-left LEVEL 01 & top-right PAUSE stay fully unobstructed
	var v_ratio: float = vp.y / 1080.0
	var side_hud_clear: float = clampf(152.0 * v_ratio, 86.0, 176.0)
	var max_w_between_hud: float = vp.x - pad_l - pad_r - side_hud_clear * 1.35
	var desired_w: float = 780.0 if not _panel_collapsed else 620.0
	var target_w: float = clampf(desired_w, 360.0, maxf(360.0, minf(vp.x - pad_l - pad_r - 16.0, maxf(540.0, max_w_between_hud))))
	var panel_x: float = (vp.x - target_w) * 0.5
	var panel_y: float = pad_t + (4.0 if compact else 8.0)

	# Thumb-friendly inspector height that stays clear of lower touch pads
	var max_panel_h: float = maxf(60.0, (vp.y - panel_y - pad_b) * (0.60 if compact else 0.54))
	var panel_h: float = (58.0 if compact else 64.0) if _panel_collapsed else minf(264.0 if compact else 296.0, max_panel_h)

	_floating_panel.anchor_left = 0.0
	_floating_panel.anchor_top = 0.0
	_floating_panel.anchor_right = 0.0
	_floating_panel.anchor_bottom = 0.0
	_floating_panel.offset_left = panel_x
	_floating_panel.offset_top = panel_y
	_floating_panel.offset_right = panel_x + target_w
	_floating_panel.offset_bottom = panel_y + panel_h
	_floating_panel.position = Vector2(panel_x, panel_y)
	_floating_panel.size = Vector2(target_w, panel_h)


func open_with_current_settings() -> void:
	_draft = SettingsManager.to_dictionary()
	_ensure_draft_controls()
	_undo_stack.clear()
	_selected_kind = "left"
	_dragging_kind = ""
	_resizing_kind = ""
	_drag_pointer_id = -1
	_active_touch_ids.clear()
	_slider_snapshot_pushed = false
	_panel_collapsed = false
	_set_test_mode(false)
	set_panel_collapsed(false)
	_layout_floating_panel()
	_refresh_toolbar_states()
	visible = true
	queue_redraw()


func _push_undo_snapshot() -> void:
	_ensure_draft_controls()
	_undo_stack.append(_draft.duplicate(true))
	if _undo_stack.size() > 30:
		_undo_stack.remove_at(0)
	_refresh_undo_button()


func can_undo() -> bool:
	return not _undo_stack.is_empty()


func undo_last_change() -> bool:
	if _undo_stack.is_empty():
		return false
	_draft = _undo_stack.pop_back()
	_ensure_draft_controls()
	_refresh_toolbar_states()
	queue_redraw()
	return true


func _refresh_undo_button() -> void:
	if _undo_btn == null:
		return
	_undo_btn.disabled = _undo_stack.is_empty()


func _set_test_mode(enabled: bool) -> void:
	if enabled and not _test_mode:
		_pre_test_collapsed = _panel_collapsed
		set_panel_collapsed(true)
	elif not enabled and _test_mode:
		set_panel_collapsed(_pre_test_collapsed)
	_test_mode = enabled
	_dragging_kind = ""
	_resizing_kind = ""
	_drag_pointer_id = -1
	_test_fingers.clear()
	_test_left = false
	_test_right = false
	_test_jump = false
	_test_prev_jump = false
	_test_px = 0.28
	_test_py = 0.0
	_test_vx = 0.0
	_test_vy = 0.0
	_test_jump_air = 0.0
	_test_facing = 1
	_test_on_ground = true
	_refresh_toolbar_states()
	queue_redraw()


func _process(delta: float) -> void:
	if not visible:
		return
	var dt: float = minf(delta, 0.05)
	if not SettingsManager.reduced_motion:
		_anim_time += dt

	if _test_mode:
		var dir: float = (1.0 if _test_right else 0.0) - (1.0 if _test_left else 0.0)
		if dir != 0.0:
			_test_facing = 1 if dir > 0.0 else -1
		var target_vx: float = dir * 212.0
		var is_rev: bool = dir != 0.0 and absf(_test_vx) > 1.0 and signf(dir) != signf(_test_vx)
		var accel: float = (3600.0 if (dir == 0.0 or is_rev) else 2300.0) if _test_on_ground else 1720.0
		_test_vx = move_toward(_test_vx, target_vx, accel * dt)
		_test_px = clampf(_test_px + (_test_vx / ROOM_W) * dt, 0.06, 0.94)

		var j_just_pressed: bool = _test_jump and not _test_prev_jump
		var j_just_released: bool = _test_prev_jump and not _test_jump
		_test_prev_jump = _test_jump

		var jumped_now: bool = false
		if (_test_jump or j_just_pressed) and _test_on_ground:
			_test_vy = -376.0
			_test_on_ground = false
			_test_jump_air = 0.0
			jumped_now = true
			AudioManager.play_sfx("jump")

		if not _test_on_ground:
			_test_jump_air += dt
			if _test_jump and _test_jump_air < 0.15:
				_test_vy -= 225.0 * dt
			if j_just_released and not jumped_now and _test_jump_air >= 0.075 and _test_vy < 0.0:
				_test_vy *= 0.52

			var grav: float = 920.0 * (1.38 if (_test_vy > 0.0 or not _test_jump) else 1.0)
			_test_vy = minf(_test_vy + grav * dt, 520.0)
			var prev_py: float = _test_py
			_test_py += _test_vy * dt

			# Floating ledge landing/collision inside preview chamber
			if _test_vy >= 0.0 and prev_py <= -64.0 and _test_py >= -64.0 and _test_px >= 0.415 and _test_px <= 0.645:
				_test_py = -64.0
				_test_vy = 0.0
				_test_on_ground = true
			elif _test_py >= 0.0:
				_test_py = 0.0
				_test_vy = 0.0
				_test_on_ground = true
		else:
			if _test_py < -1.0 and (_test_px < 0.415 or _test_px > 0.645):
				_test_on_ground = false
		queue_redraw()
	elif not SettingsManager.reduced_motion:
		_idle_redraw_accum += dt
		if _idle_redraw_accum >= 0.033:
			_idle_redraw_accum = 0.0
			queue_redraw()


func _ensure_draft_controls() -> void:
	if typeof(_draft.get("controls")) != TYPE_DICTIONARY:
		_draft["controls"] = SaveManager.get_default_controls_map()


## Exact 1:1 live gameplay touch control rects (shared coordinate system with GameRoomController).
func get_live_rects() -> Dictionary:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	return SettingsManager.compute_touch_rects(
		vp,
		float(pads["l"]),
		float(pads["r"]),
		float(pads["t"]),
		float(pads["b"]),
		_draft
	)


func _get_resize_handle_rect(btn_rect: Rect2) -> Rect2:
	var hs: float = 34.0
	return Rect2(btn_rect.end.x - hs * 0.5, btn_rect.end.y - hs * 0.5, hs, hs)


# Programmatic APIs (used by interactive UI & automated verification suite)
func select_button(kind: String) -> void:
	if not (kind in ["left", "right", "jump"]):
		return
	_selected_kind = kind
	_slider_snapshot_pushed = false
	_refresh_toolbar_states()
	queue_redraw()


func apply_preset(preset_name: String) -> void:
	if not (preset_name in ["standard", "left_handed", "right_handed"]):
		return
	_push_undo_snapshot()
	_ensure_draft_controls()
	_draft["control_layout"] = preset_name
	_draft["swap_controls"] = (preset_name == "left_handed")
	var preset_pos: Dictionary = SettingsManager.get_preset_normalized_positions(preset_name)
	for k in ["left", "right", "jump"]:
		var pv: Vector2 = preset_pos[k]
		var np: Array = [pv.x, pv.y]
		_draft["controls"][k]["pos"] = np
		_draft["custom_%s_pos" % k] = np.duplicate()
	_refresh_toolbar_states()
	queue_redraw()


func set_button_size_preset(sz: String, target_kind: String = "") -> void:
	if not (sz in ["small", "medium", "large"]):
		return
	_push_undo_snapshot()
	_ensure_draft_controls()
	var sc: float = SettingsManager.size_to_scale(sz)
	if target_kind == "":
		var k: String = _selected_kind
		_draft["controls"][k]["size_preset"] = sz
		_draft["controls"][k]["scale"] = sc
		_draft["button_size"] = sz
		_draft["control_scale"] = sc
	elif target_kind == "all":
		for k in ["left", "right", "jump"]:
			_draft["controls"][k]["size_preset"] = sz
			_draft["controls"][k]["scale"] = sc
		_draft["button_size"] = sz
		_draft["control_scale"] = sc
	elif target_kind in ["left", "right", "jump"]:
		_draft["controls"][target_kind]["size_preset"] = sz
		_draft["controls"][target_kind]["scale"] = sc
	_refresh_toolbar_states()
	queue_redraw()


func set_button_custom_scale(kind: String, scale_val: float) -> void:
	if not (kind in ["left", "right", "jump"]):
		return
	_push_undo_snapshot()
	_ensure_draft_controls()
	var sc: float = clampf(scale_val, 0.72, 1.45)
	_draft["controls"][kind]["scale"] = sc
	_draft["controls"][kind]["size_preset"] = SettingsManager.scale_to_size(sc)
	_refresh_toolbar_states()
	queue_redraw()


func set_button_shape(kind: String, shape_name: String) -> void:
	if not (kind in ["left", "right", "jump"]) or not (shape_name in SettingsManager.VALID_SHAPES):
		return
	_push_undo_snapshot()
	_ensure_draft_controls()
	_draft["controls"][kind]["shape"] = shape_name
	_refresh_toolbar_states()
	queue_redraw()


func set_button_opacity(op: float, target_kind: String = "") -> void:
	_push_undo_snapshot()
	_ensure_draft_controls()
	var clean_op: float = clampf(op, 0.30, 1.0)
	if target_kind == "":
		_draft["controls"][_selected_kind]["opacity"] = clean_op
		_draft["button_opacity"] = clean_op
	elif target_kind == "all":
		for k in ["left", "right", "jump"]:
			_draft["controls"][k]["opacity"] = clean_op
		_draft["button_opacity"] = clean_op
	elif target_kind in ["left", "right", "jump"]:
		_draft["controls"][target_kind]["opacity"] = clean_op
	_refresh_toolbar_states()
	queue_redraw()


func set_button_normalized_pos(kind: String, norm_pos: Vector2) -> void:
	if not (kind in ["left", "right", "jump"]):
		return
	_push_undo_snapshot()
	_ensure_draft_controls()
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var cfg: Dictionary = _draft["controls"][kind]
	var btn_sz: Vector2 = SettingsManager.get_button_pixel_size(
		kind,
		float(cfg.get("scale", 1.0)),
		str(cfg.get("shape", "circle")),
		vp.y / 1080.0
	)
	var clamped_center: Vector2 = SettingsManager.clamp_button_center_sz(
		Vector2(norm_pos.x * vp.x, norm_pos.y * vp.y),
		btn_sz,
		vp,
		float(pads["l"]),
		float(pads["r"]),
		float(pads["t"]),
		float(pads["b"])
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	var nx: float = clampf(clamped_center.x / maxf(1.0, vp.x), 0.04, 0.96)
	var ny: float = clampf(clamped_center.y / maxf(1.0, vp.y), 0.16, 0.95)
	var np: Array = [nx, ny]
	_draft["controls"][kind]["pos"] = np
	_draft["custom_%s_pos" % kind] = np.duplicate()
	_refresh_toolbar_states()
	queue_redraw()


func reset_positions_only() -> void:
	apply_preset("standard")


func reset_to_defaults() -> void:
	_push_undo_snapshot()
	var def: Dictionary = SaveManager.get_default_settings()
	_draft["control_layout"] = def["control_layout"]
	_draft["button_size"] = def["button_size"]
	_draft["control_scale"] = def["control_scale"]
	_draft["button_opacity"] = def["button_opacity"]
	_draft["swap_controls"] = def["swap_controls"]
	_draft["custom_left_pos"] = def["custom_left_pos"].duplicate()
	_draft["custom_right_pos"] = def["custom_right_pos"].duplicate()
	_draft["custom_jump_pos"] = def["custom_jump_pos"].duplicate()
	_draft["controls"] = def["controls"].duplicate(true)
	_refresh_toolbar_states()
	queue_redraw()


func save_and_close() -> void:
	_set_test_mode(false)
	SettingsManager.apply_settings(_draft, true)
	AudioManager.play_sfx("ui_click")
	editor_saved.emit(SettingsManager.to_dictionary())
	visible = false
	editor_closed.emit()


func cancel_and_close() -> void:
	_set_test_mode(false)
	AudioManager.play_sfx("ui_back")
	visible = false
	editor_closed.emit()


func _make_section_header(text: String) -> Label:
	var lbl := Label.new()
	lbl.text = text
	UITheme.apply_label(lbl, 11, UITheme.TEXT_SECONDARY, 900, 1)
	return lbl


func _build_studio_chrome() -> void:
	# Single Collapsible Floating Level Devil Charcoal Inspector anchored at top-center
	_floating_panel = PanelContainer.new()
	_left_panel = _floating_panel
	_top_bar = _floating_panel
	_bottom_bar = _floating_panel
	UITheme.style_panel(_floating_panel, Color(0.137, 0.125, 0.161, 0.96), UITheme.BG_DARKEST, 3, 14, 8, 4)
	add_child(_floating_panel)

	var root_v := VBoxContainer.new()
	root_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root_v.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_v.add_theme_constant_override("separation", 6)
	_floating_panel.add_child(root_v)

	# 1. ALWAYS-VISIBLE FLOATING TOP BAR: Collapse | Badge | Live Test | Undo | Cancel | Save
	var top_row := HBoxContainer.new()
	top_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_row.add_theme_constant_override("separation", 8)
	root_v.add_child(top_row)

	_collapse_btn = Button.new()
	_collapse_btn.text = "▴ HIDE"
	_collapse_btn.custom_minimum_size = Vector2(90, 44)
	UITheme.style_ghost_button(_collapse_btn, 13)
	_collapse_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		set_panel_collapsed(not _panel_collapsed)
	)
	top_row.add_child(_collapse_btn)

	_editing_badge_lbl = Label.new()
	_editing_badge_lbl.text = "EDIT: LEFT"
	_editing_badge_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_editing_badge_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_editing_badge_lbl.clip_text = true
	UITheme.apply_label(_editing_badge_lbl, 13, UITheme.ACCENT_YELLOW, 900, 1)
	top_row.add_child(_editing_badge_lbl)

	_test_btn = Button.new()
	_test_btn.text = "TEST"
	_test_btn.custom_minimum_size = Vector2(86, 44)
	_test_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		_set_test_mode(not _test_mode)
	)
	top_row.add_child(_test_btn)

	_undo_btn = Button.new()
	_undo_btn.text = "UNDO"
	_undo_btn.custom_minimum_size = Vector2(76, 44)
	UITheme.style_ghost_button(_undo_btn, 13)
	_undo_btn.pressed.connect(func():
		if undo_last_change():
			AudioManager.play_sfx("ui_back")
	)
	top_row.add_child(_undo_btn)

	var cancel_btn := Button.new()
	cancel_btn.text = "CANCEL"
	cancel_btn.custom_minimum_size = Vector2(88, 44)
	UITheme.style_ghost_button(cancel_btn, 13)
	cancel_btn.pressed.connect(cancel_and_close)
	top_row.add_child(cancel_btn)

	var save_btn := Button.new()
	save_btn.text = "SAVE"
	save_btn.custom_minimum_size = Vector2(90, 44)
	UITheme.style_primary_button(save_btn, 14)
	save_btn.pressed.connect(save_and_close)
	top_row.add_child(save_btn)

	_inspector_divider = ColorRect.new()
	_inspector_divider.custom_minimum_size = Vector2(0, 1)
	_inspector_divider.color = UITheme.HAIRLINE
	root_v.add_child(_inspector_divider)

	# 2. COLLAPSIBLE INSPECTOR BODY (No position sliders — drag buttons directly in 1:1 space)
	_inspector_scroll = ScrollContainer.new()
	_inspector_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_inspector_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_inspector_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	root_v.add_child(_inspector_scroll)

	var body := VBoxContainer.new()
	body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 6)
	_inspector_scroll.add_child(body)

	# Row 1: BUTTON TARGET + SHAPE side-by-side
	var row1 := HBoxContainer.new()
	row1.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row1.add_theme_constant_override("separation", 12)
	body.add_child(row1)

	var target_col := VBoxContainer.new()
	target_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	target_col.add_theme_constant_override("separation", 3)
	row1.add_child(target_col)
	target_col.add_child(_make_section_header("BUTTON"))
	var target_row := HBoxContainer.new()
	target_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	target_row.add_theme_constant_override("separation", 5)
	target_col.add_child(target_row)
	for t_item in [["left", "LEFT"], ["right", "RIGHT"], ["jump", "JUMP"]]:
		var tbtn := Button.new()
		tbtn.text = t_item[1]
		tbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tbtn.custom_minimum_size = Vector2(0, 40)
		var cap_t: String = t_item[0]
		tbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			select_button(cap_t)
		)
		target_row.add_child(tbtn)
		_target_btns[cap_t] = tbtn

	var shape_col := VBoxContainer.new()
	shape_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shape_col.add_theme_constant_override("separation", 4)
	row1.add_child(shape_col)
	shape_col.add_child(_make_section_header("SHAPE"))
	var shape_row := HBoxContainer.new()
	shape_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shape_row.add_theme_constant_override("separation", 6)
	shape_col.add_child(shape_row)
	for sh_item in [["circle", "CIRCLE"], ["rounded_square", "SQUARE"], ["pill", "PILL"]]:
		var shbtn := Button.new()
		shbtn.text = sh_item[1]
		shbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		shbtn.custom_minimum_size = Vector2(0, 40)
		var cap_sh: String = sh_item[0]
		shbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			set_button_shape(_selected_kind, cap_sh)
		)
		shape_row.add_child(shbtn)
		_shape_btns[cap_sh] = shbtn

	# Row 2: SIZE (S/M/L + slider) + OPACITY slider side-by-side
	var row2 := HBoxContainer.new()
	row2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row2.add_theme_constant_override("separation", 14)
	body.add_child(row2)

	var sz_col := VBoxContainer.new()
	sz_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sz_col.add_theme_constant_override("separation", 4)
	row2.add_child(sz_col)
	var sz_hdr := HBoxContainer.new()
	sz_hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sz_col.add_child(sz_hdr)
	var sz_title := _make_section_header("SIZE")
	sz_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sz_hdr.add_child(sz_title)
	_scale_lbl = Label.new()
	_scale_lbl.text = "100%"
	UITheme.apply_label(_scale_lbl, 12, UITheme.ACCENT_YELLOW, 900, 1)
	sz_hdr.add_child(_scale_lbl)

	var sz_ctrl_row := HBoxContainer.new()
	sz_ctrl_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sz_ctrl_row.add_theme_constant_override("separation", 6)
	sz_col.add_child(sz_ctrl_row)
	for s_item in [["small", "S"], ["medium", "M"], ["large", "L"]]:
		var sbtn := Button.new()
		sbtn.text = s_item[1]
		sbtn.custom_minimum_size = Vector2(38, 38)
		var cap_s: String = s_item[0]
		sbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			set_button_size_preset(cap_s, _selected_kind)
		)
		sz_ctrl_row.add_child(sbtn)
		_size_btns[cap_s] = sbtn

	_scale_slider = HSlider.new()
	_scale_slider.min_value = 72.0
	_scale_slider.max_value = 145.0
	_scale_slider.step = 2.0
	_scale_slider.custom_minimum_size = Vector2(88, 34)
	_scale_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_scale_slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	UITheme.style_slider(_scale_slider)
	_scale_slider.drag_started.connect(func(): _push_undo_snapshot())
	_scale_slider.value_changed.connect(func(v: float):
		_ensure_draft_controls()
		var sc: float = clampf(v / 100.0, 0.72, 1.45)
		_draft["controls"][_selected_kind]["scale"] = sc
		_draft["controls"][_selected_kind]["size_preset"] = SettingsManager.scale_to_size(sc)
		if _scale_lbl != null:
			_scale_lbl.text = "%d%%" % int(roundf(v))
		_refresh_size_buttons_only()
		queue_redraw()
	)
	sz_ctrl_row.add_child(_scale_slider)

	var op_col := VBoxContainer.new()
	op_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	op_col.add_theme_constant_override("separation", 4)
	row2.add_child(op_col)
	var op_hdr := HBoxContainer.new()
	op_hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	op_col.add_child(op_hdr)
	var op_title := _make_section_header("OPACITY")
	op_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	op_hdr.add_child(op_title)
	_opacity_lbl = Label.new()
	_opacity_lbl.text = "80%"
	UITheme.apply_label(_opacity_lbl, 12, UITheme.ACCENT_YELLOW, 900, 1)
	op_hdr.add_child(_opacity_lbl)

	_opacity_slider = HSlider.new()
	_opacity_slider.min_value = 30.0
	_opacity_slider.max_value = 100.0
	_opacity_slider.step = 5.0
	_opacity_slider.custom_minimum_size = Vector2(0, 38)
	_opacity_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_opacity_slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	UITheme.style_slider(_opacity_slider)
	_opacity_slider.drag_started.connect(func(): _push_undo_snapshot())
	_opacity_slider.value_changed.connect(func(v: float):
		_ensure_draft_controls()
		_draft["controls"][_selected_kind]["opacity"] = clampf(v / 100.0, 0.30, 1.0)
		if _opacity_lbl != null:
			_opacity_lbl.text = "%d%%" % int(roundf(v))
		queue_redraw()
	)
	op_col.add_child(_opacity_slider)

	# Row 3: PRESETS (Standard / Left-Handed / Right-Handed) + RESET LAYOUT
	var preset_hdr := _make_section_header("PRESETS  ·  DRAG PADS OR PULL CORNER TO RESIZE")
	body.add_child(preset_hdr)
	var preset_row := HBoxContainer.new()
	preset_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	preset_row.add_theme_constant_override("separation", 6)
	body.add_child(preset_row)
	for p_item in [["standard", "STANDARD"], ["left_handed", "LEFT-HAND"], ["right_handed", "RIGHT-HAND"]]:
		var pbtn := Button.new()
		pbtn.text = p_item[1]
		pbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pbtn.custom_minimum_size = Vector2(0, 40)
		var cap_p: String = p_item[0]
		pbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			apply_preset(cap_p)
		)
		preset_row.add_child(pbtn)
		_preset_btns[cap_p] = pbtn

	var reset_btn := Button.new()
	reset_btn.text = "RESET"
	reset_btn.custom_minimum_size = Vector2(88, 40)
	UITheme.style_ghost_button(reset_btn, 12)
	reset_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		reset_to_defaults()
	)
	preset_row.add_child(reset_btn)


func _refresh_size_buttons_only() -> void:
	_ensure_draft_controls()
	var sel_sz: String = str(_draft["controls"][_selected_kind].get("size_preset", "medium"))
	for k in _size_btns.keys():
		var sb: Button = _size_btns[k]
		if k == sel_sz:
			UITheme.style_state_button(sb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_DARKEST, UITheme.BG_DARKEST, 2, 11, 900, 6, 0)
		else:
			UITheme.style_state_button(sb, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, 11, 800, 6, 0)


func _refresh_toolbar_states() -> void:
	_ensure_draft_controls()
	if _editing_badge_lbl != null:
		_editing_badge_lbl.text = "LIVE TEST" if _test_mode else ("EDIT: %s" % _selected_kind.to_upper())
		_editing_badge_lbl.add_theme_color_override("font_color", UITheme.ACCENT_LIME if _test_mode else UITheme.ACCENT_YELLOW)

	var lay: String = str(_draft.get("control_layout", "standard"))
	for k in _preset_btns.keys():
		var b: Button = _preset_btns[k]
		if k == lay:
			UITheme.style_state_button(b, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_DARKEST, UITheme.BG_DARKEST, 2, 11, 900, 6, 0)
		else:
			UITheme.style_state_button(b, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_SECONDARY, UITheme.HAIRLINE_LIGHT, 2, 11, 800, 6, 0)

	if _test_btn != null:
		_test_btn.text = "● TEST" if _test_mode else "TEST"
		if _test_mode:
			UITheme.style_state_button(_test_btn, UITheme.ACCENT_LIME, UITheme.ACCENT_LIME, UITheme.BG_DARKEST, UITheme.BG_DARKEST, 2, 12, 900, 8, 0)
		else:
			UITheme.style_state_button(_test_btn, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW, 2, 12, 800, 8, 0)

	for k in _target_btns.keys():
		var tb: Button = _target_btns[k]
		if k == _selected_kind:
			UITheme.style_state_button(tb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_DARKEST, UITheme.BG_DARKEST, 2, 11, 900, 6, 0)
		else:
			UITheme.style_state_button(tb, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, 11, 800, 6, 0)

	var sel_cfg: Dictionary = _draft["controls"][_selected_kind]
	var sel_sc: float = float(sel_cfg.get("scale", 1.0))
	_refresh_size_buttons_only()

	var sc_pct: int = int(roundf(sel_sc * 100.0))
	if _scale_slider != null:
		_scale_slider.set_value_no_signal(float(sc_pct))
	if _scale_lbl != null:
		_scale_lbl.text = "%d%%" % sc_pct

	var sel_shp: String = str(sel_cfg.get("shape", "circle"))
	for k in _shape_btns.keys():
		var shb: Button = _shape_btns[k]
		if k == sel_shp:
			UITheme.style_state_button(shb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_DARKEST, UITheme.BG_DARKEST, 2, 11, 900, 6, 0)
		else:
			UITheme.style_state_button(shb, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, 11, 800, 6, 0)

	var op_pct: int = int(roundf(float(sel_cfg.get("opacity", 0.80)) * 100.0))
	if _opacity_slider != null:
		_opacity_slider.set_value_no_signal(float(op_pct))
	if _opacity_lbl != null:
		_opacity_lbl.text = "%d%%" % op_pct

	_refresh_undo_button()


func _hit_button_at(pos: Vector2) -> String:
	var rects: Dictionary = get_live_rects()
	var shapes: Dictionary = rects["shapes"]
	for k in ["jump", "right", "left"]:
		if SettingsManager.hit_test_touch_pad(pos, rects[k], str(shapes[k]), 14.0):
			return k
	return ""


func _hit_resize_handle(pos: Vector2) -> String:
	var rects: Dictionary = get_live_rects()
	var hr: Rect2 = _get_resize_handle_rect(rects[_selected_kind])
	# Generous >= 62x62px touch zone on Android
	if hr.grow(16.0).has_point(pos):
		return _selected_kind
	return ""


func _recompute_test_flags() -> void:
	_test_left = false
	_test_right = false
	_test_jump = false
	for act in _test_fingers.values():
		if act == "left": _test_left = true
		elif act == "right": _test_right = true
		elif act == "jump": _test_jump = true


func _is_point_over_toolbar(local_pos: Vector2) -> bool:
	if _floating_panel == null or not _floating_panel.visible:
		return false
	var panel_rect := Rect2(_floating_panel.position, _floating_panel.size)
	return panel_rect.has_point(local_pos)


func _to_local_pos(screen_pos: Vector2) -> Vector2:
	return get_global_transform_with_canvas().affine_inverse() * screen_pos


## Native Android touch & drag handler: Godot 4 delivers InputEventScreenTouch and
## InputEventScreenDrag to _input() rather than Control._gui_input().
func _input(event: InputEvent) -> void:
	if not visible:
		return
	if event is InputEventScreenTouch or event is InputEventScreenDrag:
		var local_pos: Vector2 = _to_local_pos(event.position)
		if _handle_screen_touch_event(event, local_pos):
			var vp_node := get_viewport()
			if vp_node != null:
				vp_node.set_input_as_handled()


func _handle_screen_touch_event(event: InputEvent, pos: Vector2) -> bool:
	_last_touch_ms = Time.get_ticks_msec()

	# LIVE TEST MODE: Real multitouch testing of LEFT/RIGHT + JUMP + continuous D-pad thumb-slide
	if _test_mode:
		if event is InputEventScreenTouch:
			var ev_t: InputEventScreenTouch = event
			if ev_t.pressed and not ev_t.canceled:
				if _is_point_over_toolbar(pos):
					return false
				_active_touch_ids[ev_t.index] = true
				var hit_t: String = _hit_button_at(pos)
				if hit_t != "":
					_test_fingers[ev_t.index] = hit_t
					_recompute_test_flags()
					return true
			else:
				_active_touch_ids.erase(ev_t.index)
				var had_t: bool = _test_fingers.has(ev_t.index)
				_test_fingers.erase(ev_t.index)
				_recompute_test_flags()
				return had_t
		elif event is InputEventScreenDrag:
			var ev_d: InputEventScreenDrag = event
			if not _test_fingers.has(ev_d.index) and _is_point_over_toolbar(pos):
				return false
			var hit_d: String = _hit_button_at(pos)
			if hit_d != "":
				_test_fingers[ev_d.index] = hit_d
				_recompute_test_flags()
				return true
			var prev_act: String = str(_test_fingers.get(ev_d.index, ""))
			if prev_act == "left" or prev_act == "right":
				var rects_d: Dictionary = get_live_rects()
				var rl: Rect2 = rects_d["left"]
				var rr: Rect2 = rects_d["right"]
				var min_y: float = minf(rl.position.y, rr.position.y) - 44.0
				var max_y: float = maxf(rl.end.y, rr.end.y) + 44.0
				var min_x: float = minf(rl.position.x, rr.position.x) - 36.0
				var max_x: float = maxf(rl.end.x, rr.end.x) + 36.0
				if pos.y >= min_y and pos.y <= max_y and pos.x >= min_x and pos.x <= max_x:
					var dl: float = absf(pos.x - rl.get_center().x)
					var dr: float = absf(pos.x - rr.get_center().x)
					_test_fingers[ev_d.index] = "left" if dl <= dr else "right"
				else:
					_test_fingers.erase(ev_d.index)
				_recompute_test_flags()
				return true
			elif prev_act != "":
				_test_fingers.erase(ev_d.index)
				_recompute_test_flags()
				return true
		return false

	# EDIT MODE: Select, drag directly in 1:1 viewport space, or pull enlarged corner resize handle
	if event is InputEventScreenTouch:
		var ev: InputEventScreenTouch = event
		if ev.pressed and not ev.canceled:
			if _is_point_over_toolbar(pos):
				return false
			_active_touch_ids[ev.index] = true
			if _dragging_kind == "" and _resizing_kind == "":
				var r_hit: String = _hit_resize_handle(pos)
				if r_hit != "":
					_begin_resize(r_hit, ev.index, pos)
					return true
				var hit: String = _hit_button_at(pos)
				if hit != "":
					_begin_drag(hit, ev.index, pos)
					return true
		else:
			_active_touch_ids.erase(ev.index)
			if ev.index == _drag_pointer_id:
				_finish_drag_or_resize()
				return true
	elif event is InputEventScreenDrag:
		var evd: InputEventScreenDrag = event
		if evd.index == _drag_pointer_id:
			if _resizing_kind != "":
				_apply_resize_drag(pos)
				return true
			elif _dragging_kind != "":
				_apply_drag_position(pos + _drag_offset)
				return true
	return false


func _gui_input(event: InputEvent) -> void:
	if not visible:
		return

	# Support direct calls to _gui_input(InputEventScreenTouch/Drag) (e.g. headless verification tests)
	if event is InputEventScreenTouch or event is InputEventScreenDrag:
		if _handle_screen_touch_event(event, event.position):
			accept_event()
		return

	# Ignore Android's emulated mouse events while a real touchscreen gesture is active or just ended
	if not _active_touch_ids.is_empty() or (Time.get_ticks_msec() - _last_touch_ms) < 280:
		return

	# LIVE TEST MODE (Desktop mouse fallback)
	if _test_mode:
		if event is InputEventMouseButton:
			var mb_t: InputEventMouseButton = event
			if mb_t.button_index == MOUSE_BUTTON_LEFT:
				if mb_t.pressed:
					var hit_m: String = _hit_button_at(mb_t.position)
					if hit_m != "":
						_test_fingers[-2] = hit_m
						accept_event()
				else:
					_test_fingers.erase(-2)
				_recompute_test_flags()
		elif event is InputEventMouseMotion and _test_fingers.has(-2):
			var mm_t: InputEventMouseMotion = event
			var hit_mm: String = _hit_button_at(mm_t.position)
			if hit_mm != "":
				_test_fingers[-2] = hit_mm
			else:
				var prev_m: String = str(_test_fingers.get(-2, ""))
				if prev_m == "left" or prev_m == "right":
					var rects_m: Dictionary = get_live_rects()
					var rl_m: Rect2 = rects_m["left"]
					var rr_m: Rect2 = rects_m["right"]
					var dl_m: float = absf(mm_t.position.x - rl_m.get_center().x)
					var dr_m: float = absf(mm_t.position.x - rr_m.get_center().x)
					if mm_t.position.y >= minf(rl_m.position.y, rr_m.position.y) - 44.0 and mm_t.position.y <= maxf(rl_m.end.y, rr_m.end.y) + 44.0:
						_test_fingers[-2] = "left" if dl_m <= dr_m else "right"
					else:
						_test_fingers.erase(-2)
				else:
					_test_fingers.erase(-2)
			_recompute_test_flags()
		return

	# EDIT MODE (Desktop mouse fallback)
	if event is InputEventMouseButton:
		var mb: InputEventMouseButton = event
		if mb.button_index == MOUSE_BUTTON_LEFT:
			if mb.pressed:
				var r_hit_m: String = _hit_resize_handle(mb.position)
				if r_hit_m != "":
					_begin_resize(r_hit_m, -2, mb.position)
					accept_event()
					return
				var hit_m2: String = _hit_button_at(mb.position)
				if hit_m2 != "":
					_begin_drag(hit_m2, -2, mb.position)
					accept_event()
			elif _drag_pointer_id == -2:
				_finish_drag_or_resize()
				accept_event()
	elif event is InputEventMouseMotion:
		var mm: InputEventMouseMotion = event
		if _drag_pointer_id == -2:
			if _resizing_kind != "":
				_apply_resize_drag(mm.position)
				accept_event()
			elif _dragging_kind != "":
				_apply_drag_position(mm.position + _drag_offset)
				accept_event()


func _finish_drag_or_resize() -> void:
	if _dragging_kind != "":
		# Persist resolved collision-free normalized centers back into _draft so positions stay exact
		var vp: Vector2 = _get_vp()
		var resolved: Dictionary = get_live_rects()
		for k in ["left", "right", "jump"]:
			var c: Vector2 = (resolved[k] as Rect2).get_center()
			var np: Array = [clampf(c.x / maxf(1.0, vp.x), 0.04, 0.96), clampf(c.y / maxf(1.0, vp.y), 0.16, 0.95)]
			_draft["controls"][k]["pos"] = np
			_draft["custom_%s_pos" % k] = np.duplicate()
	_dragging_kind = ""
	_resizing_kind = ""
	_drag_pointer_id = -1
	queue_redraw()


func _begin_drag(kind: String, ptr_id: int, pos: Vector2) -> void:
	_push_undo_snapshot()
	_ensure_draft_controls()
	_selected_kind = kind
	_dragging_kind = kind
	_resizing_kind = ""
	_drag_pointer_id = ptr_id
	var rects: Dictionary = get_live_rects()
	_drag_offset = (rects[kind] as Rect2).get_center() - pos
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	_refresh_toolbar_states()
	queue_redraw()


func _begin_resize(kind: String, ptr_id: int, pos: Vector2) -> void:
	_push_undo_snapshot()
	_ensure_draft_controls()
	_selected_kind = kind
	_resizing_kind = kind
	_dragging_kind = ""
	_drag_pointer_id = ptr_id
	var rects: Dictionary = get_live_rects()
	var center: Vector2 = (rects[kind] as Rect2).get_center()
	_resize_start_dist = maxf(22.0, center.distance_to(pos))
	_resize_start_scale = float(_draft["controls"][kind].get("scale", 1.0))
	_refresh_toolbar_states()
	queue_redraw()


func _apply_resize_drag(pos: Vector2) -> void:
	var rects: Dictionary = get_live_rects()
	var center: Vector2 = (rects[_resizing_kind] as Rect2).get_center()
	var dist_now: float = maxf(18.0, center.distance_to(pos))
	var new_scale: float = clampf(_resize_start_scale * (dist_now / _resize_start_dist), 0.72, 1.45)
	_draft["controls"][_resizing_kind]["scale"] = new_scale
	_draft["controls"][_resizing_kind]["size_preset"] = SettingsManager.scale_to_size(new_scale)
	_refresh_toolbar_states()
	queue_redraw()


func _apply_drag_position(target_center_screen: Vector2) -> void:
	_ensure_draft_controls()
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var cfg: Dictionary = _draft["controls"][_dragging_kind]
	var btn_sz: Vector2 = SettingsManager.get_button_pixel_size(
		_dragging_kind,
		float(cfg.get("scale", 1.0)),
		str(cfg.get("shape", "circle")),
		vp.y / 1080.0
	)
	var clamped_center: Vector2 = SettingsManager.clamp_button_center_sz(
		target_center_screen,
		btn_sz,
		vp,
		float(pads["l"]),
		float(pads["r"]),
		float(pads["t"]),
		float(pads["b"])
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	var nx: float = clampf(clamped_center.x / maxf(1.0, vp.x), 0.04, 0.96)
	var ny: float = clampf(clamped_center.y / maxf(1.0, vp.y), 0.16, 0.95)
	var np: Array = [nx, ny]
	_draft["controls"][_dragging_kind]["pos"] = np
	_draft["custom_%s_pos" % _dragging_kind] = np.duplicate()
	queue_redraw()


func _draw() -> void:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var v_ratio: float = vp.y / 1080.0

	# 1. Exact 1:1 Full-Screen Gameplay Chamber Preview (identical aspect & framing to GameRoomController)
	UITheme.draw_chamber_amber_backdrop(self, Rect2(Vector2.ZERO, vp), 1)
	var room_scale: float = minf(vp.x / ROOM_W, vp.y / ROOM_H)
	var drawn_w: float = ROOM_W * room_scale
	var drawn_h: float = ROOM_H * room_scale
	var room_origin := Vector2((vp.x - drawn_w) * 0.5, (vp.y - drawn_h) * 0.5)

	# Flat Level Devil Deep Ink floor & floating ledge inside 1:1 parchment chamber
	var floor_y: float = room_origin.y + drawn_h * 0.72
	var terrain_fill := UITheme.BG_DARKEST
	var terrain_cap := Color("#2C2733")
	var terrain_border := UITheme.BG_DARKEST
	draw_rect(Rect2(room_origin.x, floor_y, drawn_w, room_origin.y + drawn_h - floor_y), terrain_fill)
	draw_rect(Rect2(room_origin.x, floor_y, drawn_w, maxf(2.0, 2.5 * room_scale)), terrain_cap)

	var plat_r := Rect2(room_origin.x + drawn_w * 0.42, floor_y - 64.0 * room_scale, drawn_w * 0.22, 18.0 * room_scale)
	draw_rect(plat_r, terrain_fill)
	draw_rect(Rect2(plat_r.position.x, plat_r.position.y, plat_r.size.x, maxf(2.0, 2.5 * room_scale)), terrain_cap)
	draw_rect(plat_r, terrain_border, false, 2.0)

	# Glowing Golden Exit Door on right side
	var door_sc: float = room_scale
	var door_x: float = room_origin.x + drawn_w * 0.84 - 14.0 * door_sc
	var door_y: float = floor_y - 38.0 * door_sc
	draw_set_transform(Vector2(door_x, door_y), 0.0, Vector2(door_sc, door_sc))
	DoorVisual.draw_identical_door(self, 0.0, 0.0, 28.0, 38.0, _anim_time)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Runner Character (breathes in Edit Mode, runs & jumps onto floating ledge in Live Test Mode)
	var char_sc: float = room_scale
	var bob_y: float = (sin(_anim_time * 3.2) * 1.2 * room_scale) if (not _test_mode and not SettingsManager.reduced_motion) else 0.0
	var run_x: float = room_origin.x + _test_px * drawn_w - 8.0 * char_sc
	var run_y: float = floor_y - 22.0 * char_sc + (_test_py * room_scale) + bob_y
	draw_set_transform(Vector2(run_x, run_y), 0.0, Vector2(char_sc, char_sc))
	CharacterSpriteDrawer.draw_character(
		self,
		ProgressManager.selected_character_id,
		0.0,
		0.0,
		16.0,
		22.0,
		_test_facing,
		_anim_time,
		_test_mode and (_test_left or _test_right),
		_test_on_ground
	)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Framed Deep Ink bezels on ultra-wide screens (identical to GameRoomController)
	var bezel_col := UITheme.BG_DARKEST
	if room_origin.x > 0.5:
		draw_rect(Rect2(0.0, 0.0, room_origin.x, vp.y), bezel_col)
		draw_rect(Rect2(room_origin.x + drawn_w, 0.0, vp.x - (room_origin.x + drawn_w), vp.y), bezel_col)
	if room_origin.y > 0.5:
		draw_rect(Rect2(0.0, 0.0, vp.x, room_origin.y), bezel_col)
		draw_rect(Rect2(0.0, room_origin.y + drawn_h, vp.x, vp.y - (room_origin.y + drawn_h)), bezel_col)
	if room_origin.x > 0.5 or room_origin.y > 0.5:
		draw_rect(Rect2(room_origin, Vector2(drawn_w, drawn_h)), UITheme.BG_DARKEST, false, 3.0)

	# 2. Exact Minimal Level Devil Gameplay HUD Reference (top-left LEVEL 01 Ink/Amber badge + top-right Cream PAUSE square)
	var hud_h: float = clampf(56.0 * v_ratio, 42.0, 62.0)
	var badge_w: float = maxf(120.0, 152.0 * v_ratio)
	var badge_r := Rect2(float(pads["l"]), float(pads["t"]), badge_w, hud_h)
	var sb_lvl_prev := UITheme.make_stylebox(UITheme.BG_DARKEST, UITheme.BG_DARKEST, 3, 0, 0, 4, 3)
	draw_style_box(sb_lvl_prev, badge_r)
	var fsize: int = maxi(15, int(round(21.0 * v_ratio)))
	var hud_font: Font = UITheme.get_font(900, 1)
	var lvl_y: float = badge_r.position.y + (badge_r.size.y + float(fsize) * 0.72) * 0.5
	draw_string(hud_font, Vector2(badge_r.position.x, lvl_y), "LEVEL 01", HORIZONTAL_ALIGNMENT_CENTER, badge_r.size.x, fsize, UITheme.ACCENT_YELLOW)

	var pause_r := Rect2(vp.x - float(pads["r"]) - hud_h, float(pads["t"]), hud_h, hud_h)
	if _sb_pause_preview == null:
		_sb_pause_preview = UITheme.make_stylebox(UITheme.ESPRESSO_BTN, UITheme.BG_DARKEST, 3, 0, 0, 4, 3)
	draw_style_box(_sb_pause_preview, pause_r)
	var bar_w: float = maxf(4.0, pause_r.size.x * 0.11)
	var bar_h: float = pause_r.size.y * 0.36
	var pcy: float = pause_r.position.y + (pause_r.size.y - bar_h) * 0.5
	var pcx: float = pause_r.position.x + pause_r.size.x * 0.5
	draw_rect(Rect2(pcx - bar_w * 1.45, pcy, bar_w, bar_h), UITheme.TEXT_INK)
	draw_rect(Rect2(pcx + bar_w * 0.45, pcy, bar_w, bar_h), UITheme.TEXT_INK)

	# 3. Safe-Area Usable Touch Boundary Guide
	var rects: Dictionary = get_live_rects()
	var safe_r: Rect2 = rects.get("safe_rect", Rect2(float(pads["l"]), float(pads["t"]) + hud_h + 12.0, vp.x - float(pads["l"]) - float(pads["r"]), vp.y - float(pads["t"]) - float(pads["b"]) - hud_h - 12.0))
	draw_rect(safe_r, Color(0.086, 0.078, 0.102, 0.25), false, 1.5)
	UITheme.draw_cyan_corner_accents(self, safe_r, UITheme.ACCENT_LIME if _test_mode else UITheme.BG_DARKEST, maxf(14.0, 20.0 * v_ratio), 2.5)

	# 4. Render 1:1 Draggable / Resizable Floating Touch Pads (LEFT, RIGHT, JUMP)
	var shapes: Dictionary = rects["shapes"]
	var opacities: Dictionary = rects["opacities"]

	if _sb_tag == null:
		_sb_tag = UITheme.make_stylebox(UITheme.BG_PRIMARY, UITheme.HAIRLINE_LIGHT, 2, 0, 0, 6, 0)
	if _sb_handle == null:
		_sb_handle = UITheme.make_stylebox(UITheme.ACCENT_YELLOW, UITheme.BG_DARKEST, 2, 0, 0, 7, 2)

	for item in [["left", "LEFT", _test_left], ["right", "RIGHT", _test_right], ["jump", "JUMP", _test_jump]]:
		var k: String = item[0]
		var lbl: String = item[1]
		var r: Rect2 = rects[k]
		var is_act: bool = (bool(item[2]) if _test_mode else (_dragging_kind == k or _resizing_kind == k))
		var is_sel: bool = (not _test_mode) and (_selected_kind == k)
		SettingsManager.draw_touch_pad(self, r, lbl, str(shapes[k]), is_act, float(opacities[k]), is_sel)

		if not _test_mode:
			if is_sel:
				var sel_frame: Rect2 = r.grow(6.0)
				draw_rect(sel_frame, Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.80), false, 2.0)
				UITheme.draw_cyan_corner_accents(self, sel_frame, UITheme.TEXT_MAIN, 10.0, 2.2)

			var tag_w: float = maxf(54.0, r.size.x * 0.56)
			var tag_h: float = 20.0
			var tag_r := Rect2(r.get_center().x - tag_w * 0.5, maxf(safe_r.position.y, r.position.y - tag_h - 8.0), tag_w, tag_h)
			_sb_tag.bg_color = UITheme.ACCENT_YELLOW if is_sel else UITheme.BG_PRIMARY
			_sb_tag.border_color = UITheme.BG_DARKEST if is_sel else UITheme.HAIRLINE_LIGHT
			draw_style_box(_sb_tag, tag_r)
			draw_string(UITheme.get_font(900, 1), Vector2(tag_r.position.x, tag_r.position.y + 15.0), lbl, HORIZONTAL_ALIGNMENT_CENTER, tag_w, 10, UITheme.BG_DARKEST if is_sel else UITheme.TEXT_MAIN)

			if is_sel:
				var hr: Rect2 = _get_resize_handle_rect(r)
				draw_style_box(_sb_handle, hr)
				draw_line(Vector2(hr.position.x + 7.0, hr.position.y + 7.0), Vector2(hr.end.x - 7.0, hr.end.y - 7.0), UITheme.BG_DARKEST, 2.4)
				draw_line(Vector2(hr.end.x - 13.0, hr.end.y - 7.0), Vector2(hr.end.x - 7.0, hr.end.y - 7.0), UITheme.BG_DARKEST, 2.4)
				draw_line(Vector2(hr.end.x - 7.0, hr.end.y - 13.0), Vector2(hr.end.x - 7.0, hr.end.y - 7.0), UITheme.BG_DARKEST, 2.4)
