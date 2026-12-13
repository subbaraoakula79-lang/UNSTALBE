extends Control
class_name ControlEditor

## Interactive Full-Screen Per-Button Android Touch Control Studio for UNSTABLE.
## Supports independent configuration for LEFT, RIGHT, and JUMP:
## - Free drag-and-drop positioning inside Android safe areas
## - Live corner resize handle + Small / Medium / Large / Custom sizing
## - 3 crisp shapes per button: Circle, Rounded Square, Pill
## - Independent per-button opacity slider (30% - 100%)
## - Layout presets: Standard, Left-Handed, Right-Handed, Custom
## - Live Test Mode to test simultaneous multitouch movement + jump before saving
## - Reset Positions, Reset to Default, Cancel, Save (persisted locally via SaveManager)

signal editor_saved(settings: Dictionary)
signal editor_closed()

var _draft: Dictionary = {}
var _selected_kind: String = "left" # "left" | "right" | "jump"
var _dragging_kind: String = ""     # "" | "left" | "right" | "jump"
var _resizing_kind: String = ""     # "" | "left" | "right" | "jump"
var _drag_pointer_id: int = -1
var _drag_offset: Vector2 = Vector2.ZERO
var _resize_start_dist: float = 1.0
var _resize_start_scale: float = 1.0
var _anim_time: float = 0.0

# Live Test Mode sandbox (test actual multitouch movement & jump before saving!)
var _test_mode: bool = false
var _test_fingers: Dictionary = {}
var _test_left: bool = false
var _test_right: bool = false
var _test_jump: bool = false
var _test_px: float = 0.34
var _test_py: float = 0.0
var _test_vy: float = 0.0
var _test_facing: int = 1
var _test_on_ground: bool = true

var _top_bar: PanelContainer = null
var _preset_btns: Dictionary = {}
var _target_btns: Dictionary = {}
var _size_btns: Dictionary = {}
var _shape_btns: Dictionary = {}
var _opacity_slider: HSlider = null
var _opacity_lbl: Label = null
var _scale_lbl: Label = null
var _test_btn: Button = null
var _status_lbl: Label = null


func _ready() -> void:
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	_draft = SettingsManager.to_dictionary()
	_sync_draft_positions_from_preset_if_needed()
	_build_toolbar()
	_refresh_toolbar_states()
	queue_redraw()


func open_with_current_settings() -> void:
	_draft = SettingsManager.to_dictionary()
	_sync_draft_positions_from_preset_if_needed()
	_selected_kind = "left"
	_dragging_kind = ""
	_resizing_kind = ""
	_drag_pointer_id = -1
	_set_test_mode(false)
	_refresh_toolbar_states()
	visible = true
	queue_redraw()


func _set_test_mode(enabled: bool) -> void:
	_test_mode = enabled
	_dragging_kind = ""
	_resizing_kind = ""
	_drag_pointer_id = -1
	_test_fingers.clear()
	_test_left = false
	_test_right = false
	_test_jump = false
	_test_px = 0.34
	_test_py = 0.0
	_test_vy = 0.0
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
			_test_px = clampf(_test_px + dir * 0.28 * dt, 0.23, 0.74)
		if _test_jump and _test_on_ground:
			_test_vy = -520.0
			_test_on_ground = false
			AudioManager.play_sfx("jump")
		if not _test_on_ground:
			_test_vy += 1280.0 * dt
			_test_py += _test_vy * dt
			if _test_py >= 0.0:
				_test_py = 0.0
				_test_vy = 0.0
				_test_on_ground = true
		queue_redraw()
	elif not SettingsManager.reduced_motion:
		queue_redraw()


func _get_safe_pads(vp: Vector2) -> Dictionary:
	var pad_l: float = 44.0
	var pad_r: float = 44.0
	var pad_t: float = 24.0
	var pad_b: float = 34.0
	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var scr: Vector2i = DisplayServer.screen_get_size()
	if scr.x > 0 and scr.y > 0:
		pad_l = maxf(38.0, (float(safe_rect.position.x) / float(scr.x)) * vp.x)
		pad_r = maxf(38.0, (float(scr.x - safe_rect.end.x) / float(scr.x)) * vp.x)
		pad_t = maxf(22.0, (float(safe_rect.position.y) / float(scr.y)) * vp.y)
		pad_b = maxf(30.0, (float(scr.y - safe_rect.end.y) / float(scr.y)) * vp.y)
	return {"l": pad_l, "r": pad_r, "t": pad_t, "b": pad_b}


func _get_vp() -> Vector2:
	var vp: Vector2 = size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = Vector2(1920.0, 1080.0)
	return vp


func _get_toolbar_clearance(vp: Vector2) -> float:
	return 174.0 * (vp.y / 1080.0)


func _ensure_draft_controls() -> void:
	if typeof(_draft.get("controls")) != TYPE_DICTIONARY:
		_draft["controls"] = SaveManager.get_default_controls_map()


func _sync_draft_positions_from_preset_if_needed() -> void:
	_ensure_draft_controls()
	var lay: String = str(_draft.get("control_layout", "standard"))
	if lay != "custom":
		var vp: Vector2 = _get_vp()
		var pads: Dictionary = _get_safe_pads(vp)
		var rects: Dictionary = SettingsManager.compute_touch_rects(vp, pads["l"], pads["r"], pads["t"], pads["b"], _draft)
		for k in ["left", "right", "jump"]:
			var r: Rect2 = rects[k]
			var np: Array = [r.get_center().x / vp.x, r.get_center().y / vp.y]
			_draft["controls"][k]["pos"] = np
			_draft["custom_%s_pos" % k] = np.duplicate()


func get_live_rects() -> Dictionary:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	return SettingsManager.compute_touch_rects(vp, pads["l"], pads["r"], pads["t"], pads["b"], _draft)


func _get_resize_handle_rect(btn_rect: Rect2) -> Rect2:
	var hs: float = 28.0
	return Rect2(btn_rect.end.x - hs * 0.5, btn_rect.end.y - hs * 0.5, hs, hs)


# Programmatic APIs (used by both interactive UI & automated verification suite)
func select_button(kind: String) -> void:
	if not (kind in ["left", "right", "jump"]):
		return
	_selected_kind = kind
	_refresh_toolbar_states()
	queue_redraw()


func apply_preset(preset_name: String) -> void:
	if not (preset_name in ["standard", "left_handed", "right_handed"]):
		return
	_draft["control_layout"] = preset_name
	_draft["swap_controls"] = (preset_name == "left_handed")
	_sync_draft_positions_from_preset_if_needed()
	_refresh_toolbar_states()
	queue_redraw()


func set_button_size_preset(sz: String, target_kind: String = "") -> void:
	if not (sz in ["small", "medium", "large"]):
		return
	_ensure_draft_controls()
	var sc: float = SettingsManager.size_to_scale(sz)
	if target_kind == "":
		# Apply to currently selected button (or all if caller expects legacy global? apply to selected!)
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
	_ensure_draft_controls()
	var sc: float = clampf(scale_val, 0.72, 1.45)
	_draft["controls"][kind]["scale"] = sc
	_draft["controls"][kind]["size_preset"] = SettingsManager.scale_to_size(sc)
	_refresh_toolbar_states()
	queue_redraw()


func set_button_shape(kind: String, shape_name: String) -> void:
	if not (kind in ["left", "right", "jump"]) or not (shape_name in SettingsManager.VALID_SHAPES):
		return
	_ensure_draft_controls()
	_draft["controls"][kind]["shape"] = shape_name
	_refresh_toolbar_states()
	queue_redraw()


func set_button_opacity(op: float, target_kind: String = "") -> void:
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
	_ensure_draft_controls()
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var cfg: Dictionary = _draft["controls"][kind]
	var btn_sz: Vector2 = SettingsManager.get_button_pixel_size(kind, float(cfg.get("scale", 1.0)), str(cfg.get("shape", "circle")), vp.y / 1080.0)
	var clamped: Vector2 = SettingsManager.clamp_button_center_sz(
		Vector2(norm_pos.x * vp.x, norm_pos.y * vp.y),
		btn_sz,
		vp,
		pads["l"],
		pads["r"],
		pads["t"] + _get_toolbar_clearance(vp),
		pads["b"]
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	var np: Array = [clamped.x / vp.x, clamped.y / vp.y]
	_draft["controls"][kind]["pos"] = np
	_draft["custom_%s_pos" % kind] = np.duplicate()
	_refresh_toolbar_states()
	queue_redraw()


func reset_positions_only() -> void:
	_ensure_draft_controls()
	_draft["control_layout"] = "standard"
	_draft["swap_controls"] = false
	_sync_draft_positions_from_preset_if_needed()
	_refresh_toolbar_states()
	queue_redraw()


func reset_to_defaults() -> void:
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
	_sync_draft_positions_from_preset_if_needed()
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


func _build_toolbar() -> void:
	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_TOP_WIDE)
	margin.mouse_filter = Control.MOUSE_FILTER_PASS
	margin.add_theme_constant_override("margin_left", 36)
	margin.add_theme_constant_override("margin_right", 36)
	margin.add_theme_constant_override("margin_top", 16)
	add_child(margin)

	_top_bar = PanelContainer.new()
	UITheme.style_panel(_top_bar, Color(0.137, 0.082, 0.047, 0.96), UITheme.BG_PRIMARY, 3, 18, 12, 4)
	margin.add_child(_top_bar)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 8)
	_top_bar.add_child(vbox)

	# Row 1: Title + Layout Presets + Test Toggle + Reset Pos + Reset Default + Cancel + Save
	var row1 := HBoxContainer.new()
	row1.add_theme_constant_override("separation", 8)
	vbox.add_child(row1)

	var title_lbl := Label.new()
	title_lbl.text = "TOUCH CONTROLS"
	UITheme.apply_label(title_lbl, 21, UITheme.ACCENT_YELLOW, 700, 1)
	row1.add_child(title_lbl)

	var spacer1 := Control.new()
	spacer1.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row1.add_child(spacer1)

	for p_item in [
		["standard", "STANDARD"],
		["left_handed", "LEFT-HAND"],
		["right_handed", "RIGHT-HAND"]
	]:
		var btn := Button.new()
		btn.text = p_item[1]
		btn.custom_minimum_size = Vector2(126, 40)
		var captured_p: String = p_item[0]
		btn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			apply_preset(captured_p)
		)
		row1.add_child(btn)
		_preset_btns[captured_p] = btn

	_test_btn = Button.new()
	_test_btn.text = "▶ TEST"
	_test_btn.custom_minimum_size = Vector2(114, 40)
	_test_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		_set_test_mode(not _test_mode)
	)
	row1.add_child(_test_btn)

	var reset_pos_btn := Button.new()
	reset_pos_btn.text = "RESET POS"
	reset_pos_btn.custom_minimum_size = Vector2(122, 40)
	UITheme.style_ghost_button(reset_pos_btn, 15)
	reset_pos_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		reset_positions_only()
	)
	row1.add_child(reset_pos_btn)

	var reset_btn := Button.new()
	reset_btn.text = "DEFAULT"
	reset_btn.custom_minimum_size = Vector2(106, 40)
	UITheme.style_ghost_button(reset_btn, 15)
	reset_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		reset_to_defaults()
	)
	row1.add_child(reset_btn)

	var cancel_btn := Button.new()
	cancel_btn.text = "CANCEL"
	cancel_btn.custom_minimum_size = Vector2(106, 40)
	UITheme.style_ghost_button(cancel_btn, 15)
	cancel_btn.pressed.connect(cancel_and_close)
	row1.add_child(cancel_btn)

	var save_btn := Button.new()
	save_btn.text = "✓ SAVE"
	save_btn.custom_minimum_size = Vector2(128, 40)
	UITheme.style_primary_button(save_btn, 18)
	save_btn.pressed.connect(save_and_close)
	row1.add_child(save_btn)

	# Row 2: Per-Button Inspector (Target Button | Size S/M/L + Scale | 3 Shapes | Individual Opacity)
	var row2 := HBoxContainer.new()
	row2.add_theme_constant_override("separation", 8)
	vbox.add_child(row2)

	var tgt_lbl := Label.new()
	tgt_lbl.text = "EDIT:"
	tgt_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(tgt_lbl, 15, UITheme.TEXT_SECONDARY, 600, 1)
	row2.add_child(tgt_lbl)

	for t_item in [["left", "LEFT"], ["right", "RIGHT"], ["jump", "JUMP"]]:
		var tbtn := Button.new()
		tbtn.text = t_item[1]
		tbtn.custom_minimum_size = Vector2(78, 36)
		var cap_t: String = t_item[0]
		tbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			select_button(cap_t)
		)
		row2.add_child(tbtn)
		_target_btns[cap_t] = tbtn

	var sz_lbl := Label.new()
	sz_lbl.text = " SIZE:"
	sz_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(sz_lbl, 15, UITheme.TEXT_SECONDARY, 600, 1)
	row2.add_child(sz_lbl)

	for s_item in [["small", "S"], ["medium", "M"], ["large", "L"]]:
		var sbtn := Button.new()
		sbtn.text = s_item[1]
		sbtn.custom_minimum_size = Vector2(46, 36)
		var captured_s: String = s_item[0]
		sbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			set_button_size_preset(captured_s, _selected_kind)
		)
		row2.add_child(sbtn)
		_size_btns[captured_s] = sbtn

	_scale_lbl = Label.new()
	_scale_lbl.custom_minimum_size = Vector2(54, 0)
	_scale_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(_scale_lbl, 15, UITheme.ACCENT_YELLOW, 700)
	row2.add_child(_scale_lbl)

	var shp_lbl := Label.new()
	shp_lbl.text = " SHAPE:"
	shp_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(shp_lbl, 15, UITheme.TEXT_SECONDARY, 600, 1)
	row2.add_child(shp_lbl)

	for sh_item in [["circle", "CIRCLE"], ["rounded_square", "ROUNDED"], ["pill", "PILL"]]:
		var shbtn := Button.new()
		shbtn.text = sh_item[1]
		shbtn.custom_minimum_size = Vector2(96, 36)
		var cap_sh: String = sh_item[0]
		shbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			set_button_shape(_selected_kind, cap_sh)
		)
		row2.add_child(shbtn)
		_shape_btns[cap_sh] = shbtn

	var op_title := Label.new()
	op_title.text = " OPACITY:"
	op_title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(op_title, 15, UITheme.TEXT_SECONDARY, 600, 1)
	row2.add_child(op_title)

	_opacity_slider = HSlider.new()
	_opacity_slider.min_value = 30.0
	_opacity_slider.max_value = 100.0
	_opacity_slider.step = 5.0
	_opacity_slider.custom_minimum_size = Vector2(150, 32)
	_opacity_slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	UITheme.style_slider(_opacity_slider)
	_opacity_slider.value_changed.connect(func(v: float):
		_ensure_draft_controls()
		_draft["controls"][_selected_kind]["opacity"] = clampf(v / 100.0, 0.30, 1.0)
		if _opacity_lbl != null:
			_opacity_lbl.text = "%d%%" % int(roundf(v))
		queue_redraw()
	)
	row2.add_child(_opacity_slider)

	_opacity_lbl = Label.new()
	_opacity_lbl.custom_minimum_size = Vector2(48, 0)
	_opacity_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(_opacity_lbl, 16, UITheme.ACCENT_YELLOW, 700)
	row2.add_child(_opacity_lbl)

	var spacer2 := Control.new()
	spacer2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row2.add_child(spacer2)

	_status_lbl = Label.new()
	_status_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(_status_lbl, 15, UITheme.TEXT_SECONDARY, 500)
	row2.add_child(_status_lbl)


func _refresh_toolbar_states() -> void:
	_ensure_draft_controls()
	var lay: String = str(_draft.get("control_layout", "standard"))
	for k in _preset_btns.keys():
		var b: Button = _preset_btns[k]
		if k == lay:
			UITheme.style_state_button(b, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 15, 700)
		else:
			UITheme.style_secondary_button(b, 15, UITheme.HAIRLINE_LIGHT)

	if _test_btn != null:
		_test_btn.text = "✎ EDIT" if _test_mode else "▶ TEST"
		if _test_mode:
			UITheme.style_state_button(_test_btn, UITheme.ACCENT_LIME, UITheme.ACCENT_LIME, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 15, 700)
		else:
			UITheme.style_secondary_button(_test_btn, 15, UITheme.ACCENT_YELLOW)

	for k in _target_btns.keys():
		var tb: Button = _target_btns[k]
		if k == _selected_kind:
			UITheme.style_state_button(tb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 14, 700)
		else:
			UITheme.style_secondary_button(tb, 14, UITheme.HAIRLINE_LIGHT)

	var sel_cfg: Dictionary = _draft["controls"][_selected_kind]
	var sel_sz: String = str(sel_cfg.get("size_preset", "medium"))
	var sel_sc: float = float(sel_cfg.get("scale", 1.0))
	for k in _size_btns.keys():
		var sb: Button = _size_btns[k]
		if k == sel_sz:
			UITheme.style_state_button(sb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 14, 700)
		else:
			UITheme.style_secondary_button(sb, 14, UITheme.HAIRLINE_LIGHT)

	if _scale_lbl != null:
		_scale_lbl.text = "%d%%" % int(roundf(sel_sc * 100.0))

	var sel_shp: String = str(sel_cfg.get("shape", "circle"))
	for k in _shape_btns.keys():
		var shb: Button = _shape_btns[k]
		if k == sel_shp:
			UITheme.style_state_button(shb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 14, 700)
		else:
			UITheme.style_secondary_button(shb, 14, UITheme.HAIRLINE_LIGHT)

	var op_pct: int = int(roundf(float(sel_cfg.get("opacity", 0.80)) * 100.0))
	if _opacity_slider != null:
		_opacity_slider.set_value_no_signal(float(op_pct))
	if _opacity_lbl != null:
		_opacity_lbl.text = "%d%%" % op_pct
	if _status_lbl != null:
		if _test_mode:
			_status_lbl.text = "LIVE MULTITOUCH TEST ACTIVE"
		else:
			_status_lbl.text = "DRAG BUTTON OR CORNER HANDLE · %s" % lay.replace("_", " ").to_upper()


func _hit_button_at(pos: Vector2) -> String:
	var rects: Dictionary = get_live_rects()
	var shapes: Dictionary = rects["shapes"]
	for k in ["jump", "right", "left"]:
		if SettingsManager.hit_test_touch_pad(pos, rects[k], str(shapes[k]), 10.0):
			return k
	return ""


func _hit_resize_handle(pos: Vector2) -> String:
	var rects: Dictionary = get_live_rects()
	var hr: Rect2 = _get_resize_handle_rect(rects[_selected_kind])
	if hr.grow(10.0).has_point(pos):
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


func _gui_input(event: InputEvent) -> void:
	if not visible:
		return
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)

	# LIVE TEST MODE: Real multitouch testing of LEFT/RIGHT + JUMP without moving buttons
	if _test_mode:
		if event is InputEventScreenTouch:
			var ev_t: InputEventScreenTouch = event
			if ev_t.pressed and not ev_t.canceled:
				var hit_t: String = _hit_button_at(ev_t.position)
				if hit_t != "":
					_test_fingers[ev_t.index] = hit_t
					accept_event()
			else:
				_test_fingers.erase(ev_t.index)
			_recompute_test_flags()
		elif event is InputEventScreenDrag:
			var ev_d: InputEventScreenDrag = event
			var hit_d: String = _hit_button_at(ev_d.position)
			if hit_d != "":
				_test_fingers[ev_d.index] = hit_d
			else:
				_test_fingers.erase(ev_d.index)
			_recompute_test_flags()
		elif event is InputEventMouseButton:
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
		return

	# EDIT MODE: Select, drag position, or drag corner resize handle
	if event is InputEventScreenTouch:
		var ev: InputEventScreenTouch = event
		if ev.pressed and not ev.canceled:
			if _dragging_kind == "" and _resizing_kind == "":
				var r_hit: String = _hit_resize_handle(ev.position)
				if r_hit != "":
					_begin_resize(r_hit, ev.index, ev.position)
					accept_event()
					return
				var hit: String = _hit_button_at(ev.position)
				if hit != "":
					_begin_drag(hit, ev.index, ev.position)
					accept_event()
		elif ev.index == _drag_pointer_id:
			_dragging_kind = ""
			_resizing_kind = ""
			_drag_pointer_id = -1
			queue_redraw()
			accept_event()
	elif event is InputEventScreenDrag:
		var evd: InputEventScreenDrag = event
		if evd.index == _drag_pointer_id:
			if _resizing_kind != "":
				_apply_resize_drag(evd.position)
				accept_event()
			elif _dragging_kind != "":
				_apply_drag_position(evd.position + _drag_offset, vp, pads)
				accept_event()
	elif event is InputEventMouseButton:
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
				_dragging_kind = ""
				_resizing_kind = ""
				_drag_pointer_id = -1
				queue_redraw()
				accept_event()
	elif event is InputEventMouseMotion:
		var mm: InputEventMouseMotion = event
		if _drag_pointer_id == -2:
			if _resizing_kind != "":
				_apply_resize_drag(mm.position)
				accept_event()
			elif _dragging_kind != "":
				_apply_drag_position(mm.position + _drag_offset, vp, pads)
				accept_event()


func _begin_drag(kind: String, ptr_id: int, pos: Vector2) -> void:
	_selected_kind = kind
	_dragging_kind = kind
	_resizing_kind = ""
	_drag_pointer_id = ptr_id
	var rects: Dictionary = get_live_rects()
	_drag_offset = (rects[kind] as Rect2).get_center() - pos
	_sync_draft_positions_from_preset_if_needed()
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	_refresh_toolbar_states()
	queue_redraw()


func _begin_resize(kind: String, ptr_id: int, pos: Vector2) -> void:
	_ensure_draft_controls()
	_selected_kind = kind
	_resizing_kind = kind
	_dragging_kind = ""
	_drag_pointer_id = ptr_id
	var rects: Dictionary = get_live_rects()
	var center: Vector2 = (rects[kind] as Rect2).get_center()
	_resize_start_dist = maxf(24.0, center.distance_to(pos))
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


func _apply_drag_position(target_center: Vector2, vp: Vector2, pads: Dictionary) -> void:
	_ensure_draft_controls()
	var cfg: Dictionary = _draft["controls"][_dragging_kind]
	var btn_sz: Vector2 = SettingsManager.get_button_pixel_size(_dragging_kind, float(cfg.get("scale", 1.0)), str(cfg.get("shape", "circle")), vp.y / 1080.0)
	var clamped: Vector2 = SettingsManager.clamp_button_center_sz(
		target_center,
		btn_sz,
		vp,
		pads["l"],
		pads["r"],
		pads["t"] + _get_toolbar_clearance(vp),
		pads["b"]
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	var np: Array = [clamped.x / vp.x, clamped.y / vp.y]
	_draft["controls"][_dragging_kind]["pos"] = np
	_draft["custom_%s_pos" % _dragging_kind] = np.duplicate()
	queue_redraw()


func _draw() -> void:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var v_ratio: float = vp.y / 1080.0

	# 1. Sun-Baked Vault warm ochre/sandstone chamber backdrop with subtle pixel stone grid
	var bands: int = 8
	for b in range(bands):
		var t: float = float(b) / float(bands - 1)
		draw_rect(Rect2(0.0, (float(b) / float(bands)) * vp.y, vp.x, vp.y / float(bands) + 2.0), UITheme.BG_SANDSTONE_TOP.lerp(UITheme.BG_SANDSTONE_BOT, t))

	var grid_col := Color(0.137, 0.082, 0.047, 0.08)
	var cell: float = maxf(24.0, roundf(36.0 * v_ratio))
	var gx: float = cell
	while gx < vp.x:
		draw_line(Vector2(gx, 0.0), Vector2(gx, vp.y), grid_col, 1.0)
		gx += cell
	var gy: float = cell
	while gy < vp.y:
		draw_line(Vector2(0.0, gy), Vector2(vp.x, gy), grid_col, 1.0)
		gy += cell

	# Thick espresso vault perimeter frame
	var wall_t: float = 22.0 * v_ratio
	draw_rect(Rect2(0.0, 0.0, vp.x, wall_t), UITheme.BG_SECONDARY)
	draw_rect(Rect2(0.0, vp.y - wall_t * 1.2, vp.x, wall_t * 1.2), UITheme.BG_SECONDARY)
	draw_rect(Rect2(0.0, 0.0, wall_t, vp.y), UITheme.BG_SECONDARY)
	draw_rect(Rect2(vp.x - wall_t, 0.0, wall_t, vp.y), UITheme.BG_SECONDARY)

	# Flat geometric espresso platform + Live Runner + Golden Doorway
	var plat_y: float = vp.y * 0.68
	draw_rect(Rect2(vp.x * 0.20, plat_y, vp.x * 0.60, vp.y * 0.11), UITheme.BG_SECONDARY)
	draw_rect(Rect2(vp.x * 0.20, plat_y, vp.x * 0.60, 4.0 * v_ratio), UITheme.SURFACE)
	draw_rect(Rect2(vp.x * 0.20, plat_y, vp.x * 0.60, vp.y * 0.11), UITheme.BG_PRIMARY, false, 3.0)

	var char_sc: float = 3.2 * v_ratio
	var runner_x: float = vp.x * (_test_px if _test_mode else 0.34)
	var runner_y: float = plat_y - 22.0 * char_sc + (_test_py * v_ratio if _test_mode else 0.0)
	draw_set_transform(Vector2(runner_x, runner_y), 0.0, Vector2(char_sc, char_sc))
	CharacterSpriteDrawer.draw_character(self, ProgressManager.selected_character_id, 0.0, 0.0, 16.0, 22.0, _test_facing if _test_mode else 1, _anim_time, _test_mode and (_test_left or _test_right), _test_on_ground if _test_mode else true)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	var door_sc: float = 2.6 * v_ratio
	draw_set_transform(Vector2(vp.x * 0.68, plat_y - 38.0 * door_sc), 0.0, Vector2(door_sc, door_sc))
	DoorVisual.draw_identical_door(self, 0.0, 0.0, 28.0, 38.0, _anim_time)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# 2. Safe-area guide frame (shown in edit mode)
	if not _test_mode:
		var top_clear: float = pads["t"] + _get_toolbar_clearance(vp)
		var guide_rect := Rect2(pads["l"], top_clear, vp.x - pads["l"] - pads["r"], vp.y - pads["b"] - top_clear)
		draw_rect(guide_rect, Color(0.137, 0.082, 0.047, 0.20), false, 2.0)
		UITheme.draw_cyan_corner_accents(self, guide_rect, UITheme.BG_PRIMARY, 24.0 * v_ratio, 3.0)

	# 3. Render LEFT, RIGHT, and JUMP with each button's exact independent Size, Shape (3 shapes), and Opacity
	var rects: Dictionary = get_live_rects()
	var shapes: Dictionary = rects["shapes"]
	var opacities: Dictionary = rects["opacities"]

	for item in [["left", "LEFT", _test_left], ["right", "RIGHT", _test_right], ["jump", "JUMP", _test_jump]]:
		var k: String = item[0]
		var lbl: String = item[1]
		var r: Rect2 = rects[k]
		var is_act: bool = (bool(item[2]) if _test_mode else (_dragging_kind == k or _resizing_kind == k))
		var is_sel: bool = (not _test_mode) and (_selected_kind == k)
		SettingsManager.draw_touch_pad(self, r, lbl, str(shapes[k]), is_act, float(opacities[k]), is_sel)

		if not _test_mode:
			draw_string(UITheme.font_bold(), Vector2(r.position.x, r.position.y - 10.0), lbl, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, 15, UITheme.BG_PRIMARY)
			if is_sel:
				# Crisp corner resize handle on selected button
				var hr: Rect2 = _get_resize_handle_rect(r)
				draw_rect(hr, UITheme.ACCENT_YELLOW)
				draw_rect(hr, UITheme.BG_PRIMARY, false, 2.5)
				draw_line(Vector2(hr.position.x + 7.0, hr.position.y + 7.0), Vector2(hr.end.x - 7.0, hr.end.y - 7.0), UITheme.BG_PRIMARY, 2.5)
				draw_line(Vector2(hr.end.x - 13.0, hr.end.y - 7.0), Vector2(hr.end.x - 7.0, hr.end.y - 7.0), UITheme.BG_PRIMARY, 2.5)
				draw_line(Vector2(hr.end.x - 7.0, hr.end.y - 13.0), Vector2(hr.end.x - 7.0, hr.end.y - 7.0), UITheme.BG_PRIMARY, 2.5)
