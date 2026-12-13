extends Control
class_name ControlEditor

## Professional Full-Screen Android Touch Control Studio for UNSTABLE.
## Layout Architecture:
## - Left Settings Panel: Presets, Button Selection, Shape, Independent Size, Opacity, Reset, Cancel, Save
## - Main Editing Area: Full gameplay chamber preview (zero hidden traps), safe-area boundary,
##   freely draggable buttons, selected-button outline, independent corner resize handles, live runner preview
## - Bottom Action Area: Live Test (multitouch sandbox), Undo, Reset Layout, Save Layout

signal editor_saved(settings: Dictionary)
signal editor_closed()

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
var _anim_time: float = 0.0

# Live Test Mode sandbox (real multitouch movement & jump directly on the gameplay preview)
var _test_mode: bool = false
var _test_fingers: Dictionary = {}
var _test_left: bool = false
var _test_right: bool = false
var _test_jump: bool = false
var _test_px: float = 0.28
var _test_py: float = 0.0
var _test_vy: float = 0.0
var _test_facing: int = 1
var _test_on_ground: bool = true

# UI Panel references (_top_bar aliases _left_panel for backward compatibility with test suite)
var _left_panel: PanelContainer = null
var _top_bar: PanelContainer = null
var _bottom_bar: PanelContainer = null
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
	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	_draft = SettingsManager.to_dictionary()
	_sync_draft_positions_from_preset_if_needed()
	_build_studio_chrome()
	_layout_studio_panels()
	resized.connect(_on_editor_resized)
	_refresh_toolbar_states()
	queue_redraw()


func _on_editor_resized() -> void:
	_layout_studio_panels()
	queue_redraw()


func _get_vp() -> Vector2:
	var vp: Vector2 = size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = Vector2(1920.0, 1080.0)
	return vp


func _get_safe_pads(vp: Vector2) -> Dictionary:
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var pad_l: float = maxf(12.0, 20.0 * s)
	var pad_r: float = maxf(12.0, 20.0 * s)
	var pad_t: float = maxf(10.0, 16.0 * s)
	var pad_b: float = maxf(10.0, 16.0 * s)
	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var scr: Vector2i = DisplayServer.screen_get_size()
	if scr.x > 0 and scr.y > 0:
		pad_l = maxf(pad_l, (float(safe_rect.position.x) / float(scr.x)) * vp.x + 8.0)
		pad_r = maxf(pad_r, (float(scr.x - safe_rect.end.x) / float(scr.x)) * vp.x + 8.0)
		pad_t = maxf(pad_t, (float(safe_rect.position.y) / float(scr.y)) * vp.y + 6.0)
		pad_b = maxf(pad_b, (float(scr.y - safe_rect.end.y) / float(scr.y)) * vp.y + 6.0)
	return {"l": pad_l, "r": pad_r, "t": pad_t, "b": pad_b}


func _get_left_panel_width(vp: Vector2) -> float:
	return clampf(vp.x * 0.245, 208.0, 310.0)


func _get_bottom_bar_height(vp: Vector2) -> float:
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	return clampf(60.0 * s, 48.0, 72.0)


func _get_stage_rect() -> Rect2:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var gap: float = 12.0
	var lw: float = _get_left_panel_width(vp)
	var bh: float = _get_bottom_bar_height(vp)
	var sx: float = float(pads["l"]) + lw + gap
	var sy: float = float(pads["t"])
	var sw: float = maxf(240.0, vp.x - float(pads["r"]) - sx)
	var sh: float = maxf(180.0, vp.y - float(pads["b"]) - bh - gap - sy)
	return Rect2(sx, sy, sw, sh)


func _layout_studio_panels() -> void:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var gap: float = 12.0
	var lw: float = _get_left_panel_width(vp)
	var bh: float = _get_bottom_bar_height(vp)

	if _left_panel != null:
		_left_panel.anchor_left = 0.0
		_left_panel.anchor_top = 0.0
		_left_panel.anchor_right = 0.0
		_left_panel.anchor_bottom = 0.0
		_left_panel.offset_left = float(pads["l"])
		_left_panel.offset_top = float(pads["t"])
		_left_panel.offset_right = float(pads["l"]) + lw
		_left_panel.offset_bottom = vp.y - float(pads["b"])

	if _bottom_bar != null:
		var bx: float = float(pads["l"]) + lw + gap
		var bw: float = maxf(240.0, vp.x - float(pads["r"]) - bx)
		var by: float = vp.y - float(pads["b"]) - bh
		_bottom_bar.anchor_left = 0.0
		_bottom_bar.anchor_top = 0.0
		_bottom_bar.anchor_right = 0.0
		_bottom_bar.anchor_bottom = 0.0
		_bottom_bar.offset_left = bx
		_bottom_bar.offset_top = by
		_bottom_bar.offset_right = bx + bw
		_bottom_bar.offset_bottom = by + bh


func open_with_current_settings() -> void:
	_draft = SettingsManager.to_dictionary()
	_sync_draft_positions_from_preset_if_needed()
	_undo_stack.clear()
	_selected_kind = "left"
	_dragging_kind = ""
	_resizing_kind = ""
	_drag_pointer_id = -1
	_slider_snapshot_pushed = false
	_set_test_mode(false)
	_layout_studio_panels()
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
	_test_mode = enabled
	_dragging_kind = ""
	_resizing_kind = ""
	_drag_pointer_id = -1
	_test_fingers.clear()
	_test_left = false
	_test_right = false
	_test_jump = false
	_test_px = 0.28
	_test_py = 0.0
	_test_vy = 0.0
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
			_test_px = clampf(_test_px + dir * 0.32 * dt, 0.12, 0.84)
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


func _ensure_draft_controls() -> void:
	if typeof(_draft.get("controls")) != TYPE_DICTIONARY:
		_draft["controls"] = SaveManager.get_default_controls_map()


func _sync_draft_positions_from_preset_if_needed() -> void:
	_ensure_draft_controls()
	var lay: String = str(_draft.get("control_layout", "standard"))
	if lay != "custom":
		var preset_pos: Dictionary = SettingsManager.get_preset_normalized_positions(lay)
		for k in ["left", "right", "jump"]:
			var pv: Vector2 = preset_pos[k]
			var np: Array = [pv.x, pv.y]
			_draft["controls"][k]["pos"] = np
			_draft["custom_%s_pos" % k] = np.duplicate()


## Computes exact screen-space rects inside the Main Editing Area so buttons never collide with the Left Panel or Bottom Bar.
func get_live_rects() -> Dictionary:
	var stage_r: Rect2 = _get_stage_rect()
	var s_pad_x: float = maxf(14.0, stage_r.size.x * 0.03)
	var s_pad_t: float = maxf(12.0, stage_r.size.y * 0.04)
	var s_pad_b: float = maxf(14.0, stage_r.size.y * 0.04)
	var local_rects: Dictionary = SettingsManager.compute_touch_rects(
		stage_r.size,
		s_pad_x,
		s_pad_x,
		s_pad_t,
		s_pad_b,
		_draft
	)
	var out: Dictionary = local_rects.duplicate(true)
	for k in ["left", "right", "jump"]:
		var r: Rect2 = local_rects[k]
		out[k] = Rect2(r.position + stage_r.position, r.size)
	return out


func _get_resize_handle_rect(btn_rect: Rect2) -> Rect2:
	var hs: float = 26.0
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
	_draft["control_layout"] = preset_name
	_draft["swap_controls"] = (preset_name == "left_handed")
	_sync_draft_positions_from_preset_if_needed()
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
	var stage_r: Rect2 = _get_stage_rect()
	var cfg: Dictionary = _draft["controls"][kind]
	var btn_sz: Vector2 = SettingsManager.get_button_pixel_size(kind, float(cfg.get("scale", 1.0)), str(cfg.get("shape", "circle")), stage_r.size.y / 1080.0)
	var s_pad_x: float = maxf(14.0, stage_r.size.x * 0.03)
	var s_pad_t: float = maxf(12.0, stage_r.size.y * 0.04)
	var s_pad_b: float = maxf(14.0, stage_r.size.y * 0.04)
	var clamped_local: Vector2 = SettingsManager.clamp_button_center_sz(
		Vector2(norm_pos.x * stage_r.size.x, norm_pos.y * stage_r.size.y),
		btn_sz,
		stage_r.size,
		s_pad_x,
		s_pad_x,
		s_pad_t,
		s_pad_b
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	var nx: float = clampf(clamped_local.x / maxf(1.0, stage_r.size.x), 0.05, 0.95)
	var ny: float = clampf(clamped_local.y / maxf(1.0, stage_r.size.y), 0.16, 0.94)
	var np: Array = [nx, ny]
	_draft["controls"][kind]["pos"] = np
	_draft["custom_%s_pos" % kind] = np.duplicate()
	_refresh_toolbar_states()
	queue_redraw()


func reset_positions_only() -> void:
	_push_undo_snapshot()
	_ensure_draft_controls()
	_draft["control_layout"] = "standard"
	_draft["swap_controls"] = false
	_sync_draft_positions_from_preset_if_needed()
	_refresh_toolbar_states()
	queue_redraw()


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


func _make_section_header(text: String) -> Label:
	var lbl := Label.new()
	lbl.text = text
	UITheme.apply_label(lbl, 11, UITheme.TEXT_SECONDARY, 900, 2)
	return lbl


func _build_studio_chrome() -> void:
	# 1. LEFT SETTINGS PANEL (Presets, Button Selection, Shape, Size, Opacity, Reset, Cancel, Save)
	_left_panel = PanelContainer.new()
	_top_bar = _left_panel
	UITheme.style_panel(_left_panel, Color(0.094, 0.071, 0.047, 0.97), UITheme.HAIRLINE_LIGHT, 2, 12, 12, 12)
	add_child(_left_panel)

	var left_root := VBoxContainer.new()
	left_root.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_root.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_root.add_theme_constant_override("separation", 8)
	_left_panel.add_child(left_root)

	# Panel Header
	var hdr_box := VBoxContainer.new()
	hdr_box.add_theme_constant_override("separation", 2)
	left_root.add_child(hdr_box)

	var title_lbl := Label.new()
	title_lbl.text = "TOUCH STUDIO"
	UITheme.apply_label(title_lbl, 16, UITheme.ACCENT_YELLOW, 900, 2)
	hdr_box.add_child(title_lbl)

	_editing_badge_lbl = Label.new()
	_editing_badge_lbl.text = "EDITING: LEFT"
	UITheme.apply_label(_editing_badge_lbl, 11, UITheme.TEXT_SECONDARY, 800, 1)
	hdr_box.add_child(_editing_badge_lbl)

	var div_top := ColorRect.new()
	div_top.custom_minimum_size = Vector2(0, 2)
	div_top.color = UITheme.HAIRLINE
	left_root.add_child(div_top)

	# Scrollable settings body so 800x480 screens never clip
	var scroll := ScrollContainer.new()
	scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	left_root.add_child(scroll)

	var body := VBoxContainer.new()
	body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 10)
	scroll.add_child(body)

	# Section: PRESETS
	body.add_child(_make_section_header("PRESETS"))
	var preset_row := HBoxContainer.new()
	preset_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	preset_row.add_theme_constant_override("separation", 5)
	body.add_child(preset_row)
	for p_item in [["standard", "STD"], ["left_handed", "LEFT"], ["right_handed", "RIGHT"]]:
		var pbtn := Button.new()
		pbtn.text = p_item[1]
		pbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pbtn.custom_minimum_size = Vector2(0, 32)
		var cap_p: String = p_item[0]
		pbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			apply_preset(cap_p)
		)
		preset_row.add_child(pbtn)
		_preset_btns[cap_p] = pbtn

	# Section: BUTTON SELECTION
	body.add_child(_make_section_header("BUTTON"))
	var target_row := HBoxContainer.new()
	target_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	target_row.add_theme_constant_override("separation", 5)
	body.add_child(target_row)
	for t_item in [["left", "LEFT"], ["right", "RIGHT"], ["jump", "JUMP"]]:
		var tbtn := Button.new()
		tbtn.text = t_item[1]
		tbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		tbtn.custom_minimum_size = Vector2(0, 32)
		var cap_t: String = t_item[0]
		tbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			select_button(cap_t)
		)
		target_row.add_child(tbtn)
		_target_btns[cap_t] = tbtn

	# Section: SHAPE SELECTION
	body.add_child(_make_section_header("SHAPE"))
	var shape_row := HBoxContainer.new()
	shape_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shape_row.add_theme_constant_override("separation", 5)
	body.add_child(shape_row)
	for sh_item in [["circle", "CIRCLE"], ["rounded_square", "SQUARE"], ["pill", "PILL"]]:
		var shbtn := Button.new()
		shbtn.text = sh_item[1]
		shbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		shbtn.custom_minimum_size = Vector2(0, 32)
		var cap_sh: String = sh_item[0]
		shbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			set_button_shape(_selected_kind, cap_sh)
		)
		shape_row.add_child(shbtn)
		_shape_btns[cap_sh] = shbtn

	# Section: INDEPENDENT SIZE
	var sz_hdr := HBoxContainer.new()
	sz_hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_child(sz_hdr)
	var sz_title := _make_section_header("SIZE")
	sz_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sz_hdr.add_child(sz_title)
	_scale_lbl = Label.new()
	_scale_lbl.text = "100%"
	UITheme.apply_label(_scale_lbl, 11, UITheme.ACCENT_YELLOW, 900, 1)
	sz_hdr.add_child(_scale_lbl)

	var sz_row := HBoxContainer.new()
	sz_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sz_row.add_theme_constant_override("separation", 5)
	body.add_child(sz_row)
	for s_item in [["small", "S"], ["medium", "M"], ["large", "L"]]:
		var sbtn := Button.new()
		sbtn.text = s_item[1]
		sbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		sbtn.custom_minimum_size = Vector2(0, 30)
		var cap_s: String = s_item[0]
		sbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			set_button_size_preset(cap_s, _selected_kind)
		)
		sz_row.add_child(sbtn)
		_size_btns[cap_s] = sbtn

	_scale_slider = HSlider.new()
	_scale_slider.min_value = 72.0
	_scale_slider.max_value = 145.0
	_scale_slider.step = 2.0
	_scale_slider.custom_minimum_size = Vector2(0, 26)
	_scale_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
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
	body.add_child(_scale_slider)

	# Section: INDEPENDENT OPACITY
	var op_hdr := HBoxContainer.new()
	op_hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_child(op_hdr)
	var op_title := _make_section_header("OPACITY")
	op_title.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	op_hdr.add_child(op_title)
	_opacity_lbl = Label.new()
	_opacity_lbl.text = "80%"
	UITheme.apply_label(_opacity_lbl, 11, UITheme.ACCENT_YELLOW, 900, 1)
	op_hdr.add_child(_opacity_lbl)

	_opacity_slider = HSlider.new()
	_opacity_slider.min_value = 30.0
	_opacity_slider.max_value = 100.0
	_opacity_slider.step = 5.0
	_opacity_slider.custom_minimum_size = Vector2(0, 26)
	_opacity_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_slider(_opacity_slider)
	_opacity_slider.drag_started.connect(func(): _push_undo_snapshot())
	_opacity_slider.value_changed.connect(func(v: float):
		_ensure_draft_controls()
		_draft["controls"][_selected_kind]["opacity"] = clampf(v / 100.0, 0.30, 1.0)
		if _opacity_lbl != null:
			_opacity_lbl.text = "%d%%" % int(roundf(v))
		queue_redraw()
	)
	body.add_child(_opacity_slider)

	# Left Panel Footer Actions: RESET | CANCEL | SAVE
	var div_bot := ColorRect.new()
	div_bot.custom_minimum_size = Vector2(0, 2)
	div_bot.color = UITheme.HAIRLINE
	left_root.add_child(div_bot)

	var left_util_row := HBoxContainer.new()
	left_util_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_util_row.add_theme_constant_override("separation", 6)
	left_root.add_child(left_util_row)

	var left_reset := Button.new()
	left_reset.text = "RESET"
	left_reset.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_reset.custom_minimum_size = Vector2(0, 34)
	UITheme.style_ghost_button(left_reset, 12)
	left_reset.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		reset_to_defaults()
	)
	left_util_row.add_child(left_reset)

	var left_cancel := Button.new()
	left_cancel.text = "CANCEL"
	left_cancel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_cancel.custom_minimum_size = Vector2(0, 34)
	UITheme.style_ghost_button(left_cancel, 12)
	left_cancel.pressed.connect(cancel_and_close)
	left_util_row.add_child(left_cancel)

	var left_save := Button.new()
	left_save.text = "SAVE"
	left_save.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_save.custom_minimum_size = Vector2(0, 38)
	UITheme.style_primary_button(left_save, 14)
	left_save.pressed.connect(save_and_close)
	left_root.add_child(left_save)

	# 2. BOTTOM ACTION AREA (Live Test | Undo | Reset Layout | Save Layout)
	_bottom_bar = PanelContainer.new()
	UITheme.style_panel(_bottom_bar, Color(0.094, 0.071, 0.047, 0.97), UITheme.HAIRLINE_LIGHT, 2, 12, 8, 12)
	add_child(_bottom_bar)

	var bot_row := HBoxContainer.new()
	bot_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bot_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	bot_row.alignment = BoxContainer.ALIGNMENT_CENTER
	bot_row.add_theme_constant_override("separation", 10)
	_bottom_bar.add_child(bot_row)

	_test_btn = Button.new()
	_test_btn.text = "LIVE TEST"
	_test_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_test_btn.custom_minimum_size = Vector2(0, 36)
	_test_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		_set_test_mode(not _test_mode)
	)
	bot_row.add_child(_test_btn)

	_undo_btn = Button.new()
	_undo_btn.text = "UNDO"
	_undo_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_undo_btn.custom_minimum_size = Vector2(0, 36)
	UITheme.style_ghost_button(_undo_btn, 13)
	_undo_btn.pressed.connect(func():
		if undo_last_change():
			AudioManager.play_sfx("ui_back")
	)
	bot_row.add_child(_undo_btn)

	var bot_reset := Button.new()
	bot_reset.text = "RESET LAYOUT"
	bot_reset.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bot_reset.custom_minimum_size = Vector2(0, 36)
	UITheme.style_ghost_button(bot_reset, 13)
	bot_reset.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		reset_to_defaults()
	)
	bot_row.add_child(bot_reset)

	var bot_save := Button.new()
	bot_save.text = "SAVE LAYOUT"
	bot_save.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bot_save.custom_minimum_size = Vector2(0, 36)
	UITheme.style_primary_button(bot_save, 14)
	bot_save.pressed.connect(save_and_close)
	bot_row.add_child(bot_save)


func _refresh_size_buttons_only() -> void:
	_ensure_draft_controls()
	var sel_sz: String = str(_draft["controls"][_selected_kind].get("size_preset", "medium"))
	for k in _size_btns.keys():
		var sb: Button = _size_btns[k]
		if k == sel_sz:
			UITheme.style_state_button(sb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 11, 900, 8, 0)
		else:
			UITheme.style_state_button(sb, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, 11, 800, 8, 0)


func _refresh_toolbar_states() -> void:
	_ensure_draft_controls()
	if _editing_badge_lbl != null:
		_editing_badge_lbl.text = "LIVE TEST MODE" if _test_mode else ("EDITING: %s" % _selected_kind.to_upper())
		_editing_badge_lbl.add_theme_color_override("font_color", UITheme.ACCENT_LIME if _test_mode else UITheme.TEXT_SECONDARY)

	var lay: String = str(_draft.get("control_layout", "standard"))
	for k in _preset_btns.keys():
		var b: Button = _preset_btns[k]
		if k == lay:
			UITheme.style_state_button(b, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 11, 900, 8, 0)
		else:
			UITheme.style_state_button(b, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_SECONDARY, UITheme.HAIRLINE_LIGHT, 2, 11, 800, 8, 0)

	if _test_btn != null:
		_test_btn.text = "● LIVE TEST ON" if _test_mode else "LIVE TEST"
		if _test_mode:
			UITheme.style_state_button(_test_btn, UITheme.ACCENT_LIME, UITheme.ACCENT_LIME, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 13, 900, 10, 0)
		else:
			UITheme.style_state_button(_test_btn, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW, 2, 13, 800, 10, 0)

	for k in _target_btns.keys():
		var tb: Button = _target_btns[k]
		if k == _selected_kind:
			UITheme.style_state_button(tb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 11, 900, 8, 0)
		else:
			UITheme.style_state_button(tb, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, 11, 800, 8, 0)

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
			UITheme.style_state_button(shb, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 10, 900, 8, 0)
		else:
			UITheme.style_state_button(shb, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, 10, 800, 8, 0)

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

	# EDIT MODE: Select, drag position inside stage, or drag corner resize handle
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
				_apply_drag_position(evd.position + _drag_offset)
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
				_apply_drag_position(mm.position + _drag_offset)
				accept_event()


func _begin_drag(kind: String, ptr_id: int, pos: Vector2) -> void:
	_push_undo_snapshot()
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
	var stage_r: Rect2 = _get_stage_rect()
	var cfg: Dictionary = _draft["controls"][_dragging_kind]
	var btn_sz: Vector2 = SettingsManager.get_button_pixel_size(_dragging_kind, float(cfg.get("scale", 1.0)), str(cfg.get("shape", "circle")), stage_r.size.y / 1080.0)
	var s_pad_x: float = maxf(14.0, stage_r.size.x * 0.03)
	var s_pad_t: float = maxf(12.0, stage_r.size.y * 0.04)
	var s_pad_b: float = maxf(14.0, stage_r.size.y * 0.04)
	var local_target: Vector2 = target_center_screen - stage_r.position
	var clamped_local: Vector2 = SettingsManager.clamp_button_center_sz(
		local_target,
		btn_sz,
		stage_r.size,
		s_pad_x,
		s_pad_x,
		s_pad_t,
		s_pad_b
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	var nx: float = clampf(clamped_local.x / maxf(1.0, stage_r.size.x), 0.05, 0.95)
	var ny: float = clampf(clamped_local.y / maxf(1.0, stage_r.size.y), 0.16, 0.94)
	var np: Array = [nx, ny]
	_draft["controls"][_dragging_kind]["pos"] = np
	_draft["custom_%s_pos" % _dragging_kind] = np.duplicate()
	queue_redraw()


func _draw() -> void:
	var vp: Vector2 = _get_vp()
	var stage_r: Rect2 = _get_stage_rect()
	var s: float = clampf(stage_r.size.y / 720.0, 0.55, 1.35)

	# 1. Outer Dark Espresso Studio Backdrop
	draw_rect(Rect2(Vector2.ZERO, vp), UITheme.BG_DARKEST)

	# 2. Main Editing Area: Full Gameplay Chamber Preview (ZERO hidden trap spikes!)
	draw_style_box(UITheme.make_stylebox(UITheme.BG_PRIMARY, UITheme.HAIRLINE_LIGHT, 3, 0, 0, 14, 0), stage_r.grow(3.0))
	UITheme.draw_blueprint_grid(self, stage_r, false, 1, maxf(20.0, roundf(30.0 * s)))

	# Architectural Gameplay Platforms (Clean, calm, zero spikes/cracks/trap hints)
	var floor_y: float = stage_r.position.y + stage_r.size.y * 0.68
	var floor_h: float = stage_r.end.y - floor_y
	draw_rect(Rect2(stage_r.position.x, floor_y, stage_r.size.x, floor_h), UITheme.BG_PRIMARY)
	draw_rect(Rect2(stage_r.position.x, floor_y, stage_r.size.x, 4.0 * s), UITheme.HAIRLINE_LIGHT)
	# Subtle masonry joints
	var bw: float = maxf(28.0, 44.0 * s)
	var bx: float = stage_r.position.x + bw
	while bx < stage_r.end.x:
		draw_line(Vector2(bx, floor_y + 4.0 * s), Vector2(bx, stage_r.end.y), UITheme.BG_DARKEST, 1.5)
		bx += bw

	# Mid floating architectural step ledge
	var plat_r := Rect2(stage_r.position.x + stage_r.size.x * 0.42, floor_y - 64.0 * s, stage_r.size.x * 0.22, 18.0 * s)
	draw_rect(plat_r, UITheme.BG_PRIMARY)
	draw_rect(Rect2(plat_r.position.x, plat_r.position.y, plat_r.size.x, 3.0 * s), UITheme.HAIRLINE_LIGHT)

	# Glowing Golden Exit Door on right side
	var door_sc: float = clampf(1.85 * s, 1.15, 2.5)
	var door_x: float = stage_r.position.x + stage_r.size.x * 0.84 - 14.0 * door_sc
	var door_y: float = floor_y - 38.0 * door_sc
	draw_set_transform(Vector2(door_x, door_y), 0.0, Vector2(door_sc, door_sc))
	DoorVisual.draw_identical_door(self, 0.0, 0.0, 28.0, 38.0, _anim_time)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Runner Character (breathes in Edit Mode, runs & jumps live in Live Test Mode!)
	var char_sc: float = clampf(2.45 * s, 1.5, 3.2)
	var bob_y: float = (sin(_anim_time * 3.2) * 1.4 * s) if (not _test_mode and not SettingsManager.reduced_motion) else 0.0
	var run_x: float = stage_r.position.x + _test_px * stage_r.size.x - 8.0 * char_sc
	var run_y: float = floor_y - 22.0 * char_sc + (_test_py * 0.45 * s) + bob_y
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

	# 3. Safe-Area Boundary Frame inside Main Editing Area
	var sp_x: float = maxf(14.0, stage_r.size.x * 0.03)
	var sp_t: float = maxf(12.0, stage_r.size.y * 0.04)
	var sp_b: float = maxf(14.0, stage_r.size.y * 0.04)
	var safe_r := Rect2(stage_r.position.x + sp_x, stage_r.position.y + sp_t, stage_r.size.x - sp_x * 2.0, stage_r.size.y - sp_t - sp_b)
	draw_rect(safe_r, Color(0.094, 0.071, 0.047, 0.28), false, 2.0)
	UITheme.draw_cyan_corner_accents(self, safe_r, UITheme.ACCENT_LIME if _test_mode else UITheme.BG_PRIMARY, 18.0 * s, 3.0)

	# Top-center Stage Status Pill
	var pill_txt: String = ("LIVE TEST  ·  Hold LEFT / RIGHT + JUMP to test multitouch") if _test_mode else ("EDIT MODE  ·  Drag buttons freely or pull yellow corner to resize %s" % _selected_kind.to_upper())
	var p_fs: int = maxi(11, int(roundf(13.0 * s)))
	var pill_w: float = clampf(float(pill_txt.length()) * float(p_fs) * 0.56 + 32.0, 220.0, safe_r.size.x - 24.0)
	var pill_h: float = maxf(28.0, 34.0 * s)
	var pill_r := Rect2(stage_r.get_center().x - pill_w * 0.5, safe_r.position.y + 8.0, pill_w, pill_h)
	draw_style_box(UITheme.make_stylebox(Color(0.094, 0.071, 0.047, 0.94), UITheme.ACCENT_LIME if _test_mode else UITheme.HAIRLINE_LIGHT, 2, 0, 0, 10, 3), pill_r)
	draw_string(UITheme.get_font(800, 1), Vector2(pill_r.position.x + 10.0, pill_r.position.y + pill_h * 0.67), pill_txt, HORIZONTAL_ALIGNMENT_CENTER, pill_w - 20.0, p_fs, UITheme.ACCENT_LIME if _test_mode else UITheme.TEXT_MAIN)

	# 4. Render Draggable / Resizable Touch Pads (LEFT, RIGHT, JUMP)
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
			var tag_w: float = maxf(52.0, r.size.x * 0.54)
			var tag_h: float = 20.0
			var tag_r := Rect2(r.get_center().x - tag_w * 0.5, r.position.y - tag_h - 7.0, tag_w, tag_h)
			draw_style_box(UITheme.make_stylebox(UITheme.ACCENT_YELLOW if is_sel else UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 2, 0, 0, 6, 0), tag_r)
			draw_string(UITheme.get_font(900, 1), Vector2(tag_r.position.x, tag_r.position.y + 15.0), lbl, HORIZONTAL_ALIGNMENT_CENTER, tag_w, 10, UITheme.BG_PRIMARY if is_sel else UITheme.TEXT_MAIN)

			if is_sel:
				var hr: Rect2 = _get_resize_handle_rect(r)
				draw_style_box(UITheme.make_stylebox(UITheme.ACCENT_YELLOW, UITheme.BG_PRIMARY, 2, 0, 0, 6, 2), hr)
				draw_line(Vector2(hr.position.x + 6.0, hr.position.y + 6.0), Vector2(hr.end.x - 6.0, hr.end.y - 6.0), UITheme.BG_PRIMARY, 2.4)
				draw_line(Vector2(hr.end.x - 12.0, hr.end.y - 6.0), Vector2(hr.end.x - 6.0, hr.end.y - 6.0), UITheme.BG_PRIMARY, 2.4)
				draw_line(Vector2(hr.end.x - 6.0, hr.end.y - 12.0), Vector2(hr.end.x - 6.0, hr.end.y - 6.0), UITheme.BG_PRIMARY, 2.4)
