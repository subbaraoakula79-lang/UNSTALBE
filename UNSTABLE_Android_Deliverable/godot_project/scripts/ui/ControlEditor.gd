extends Control
class_name ControlEditor

## Interactive Full-Screen Android Touch Control Layout Editor for UNSTABLE.
## Lets players drag LEFT, RIGHT, and JUMP pads freely within safe areas,
## pick layout presets (Standard / Left-Handed / Right-Handed), adjust button size
## (Small / Medium / Large) and opacity (35%-100%), reset to default, and save cleanly.

signal editor_saved(settings: Dictionary)
signal editor_closed()

var _draft: Dictionary = {}
var _dragging_kind: String = "" # "" | "left" | "right" | "jump"
var _drag_pointer_id: int = -1
var _drag_offset: Vector2 = Vector2.ZERO
var _anim_time: float = 0.0

var _top_bar: PanelContainer = null
var _preset_btns: Dictionary = {}
var _size_btns: Dictionary = {}
var _opacity_slider: HSlider = null
var _opacity_lbl: Label = null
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
	_dragging_kind = ""
	_drag_pointer_id = -1
	_refresh_toolbar_states()
	visible = true
	queue_redraw()

func _process(delta: float) -> void:
	if not visible:
		return
	if not SettingsManager.reduced_motion:
		_anim_time += minf(delta, 0.05)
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

func _sync_draft_positions_from_preset_if_needed() -> void:
	var lay: String = str(_draft.get("control_layout", "standard"))
	if lay != "custom":
		var vp: Vector2 = _get_vp()
		var pads: Dictionary = _get_safe_pads(vp)
		var rects: Dictionary = SettingsManager.compute_touch_rects(vp, pads["l"], pads["r"], pads["t"], pads["b"], _draft)
		var rl: Rect2 = rects["left"]
		var rr: Rect2 = rects["right"]
		var rj: Rect2 = rects["jump"]
		_draft["custom_left_pos"] = [rl.get_center().x / vp.x, rl.get_center().y / vp.y]
		_draft["custom_right_pos"] = [rr.get_center().x / vp.x, rr.get_center().y / vp.y]
		_draft["custom_jump_pos"] = [rj.get_center().x / vp.x, rj.get_center().y / vp.y]

func get_live_rects() -> Dictionary:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	return SettingsManager.compute_touch_rects(vp, pads["l"], pads["r"], pads["t"], pads["b"], _draft)

# Programmatic APIs (also used by automated verification tests)
func apply_preset(preset_name: String) -> void:
	if not (preset_name in ["standard", "left_handed", "right_handed"]):
		return
	_draft["control_layout"] = preset_name
	_draft["swap_controls"] = (preset_name == "left_handed")
	_sync_draft_positions_from_preset_if_needed()
	_refresh_toolbar_states()
	queue_redraw()

func set_button_size_preset(sz: String) -> void:
	if not (sz in ["small", "medium", "large"]):
		return
	_draft["button_size"] = sz
	_draft["control_scale"] = SettingsManager.size_to_scale(sz)
	_refresh_toolbar_states()
	queue_redraw()

func set_button_opacity(op: float) -> void:
	_draft["button_opacity"] = clampf(op, 0.35, 1.0)
	_refresh_toolbar_states()
	queue_redraw()

func set_button_normalized_pos(kind: String, norm_pos: Vector2) -> void:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var rects: Dictionary = get_live_rects()
	var diam: float = float(rects["diam_jump"]) if kind == "jump" else float(rects["diam_dir"])
	var clamped: Vector2 = SettingsManager.clamp_button_center(
		Vector2(norm_pos.x * vp.x, norm_pos.y * vp.y),
		diam,
		vp,
		pads["l"],
		pads["r"],
		pads["t"] + 128.0 * (vp.y / 1080.0),
		pads["b"]
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	var key: String = "custom_%s_pos" % kind
	_draft[key] = [clamped.x / vp.x, clamped.y / vp.y]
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
	_sync_draft_positions_from_preset_if_needed()
	_refresh_toolbar_states()
	queue_redraw()

func save_and_close() -> void:
	SettingsManager.apply_settings(_draft, true)
	AudioManager.play_sfx("ui_click")
	editor_saved.emit(SettingsManager.to_dictionary())
	visible = false
	editor_closed.emit()

func cancel_and_close() -> void:
	AudioManager.play_sfx("ui_back")
	visible = false
	editor_closed.emit()

func _build_toolbar() -> void:
	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_TOP_WIDE)
	margin.mouse_filter = Control.MOUSE_FILTER_PASS
	margin.add_theme_constant_override("margin_left", 42)
	margin.add_theme_constant_override("margin_right", 42)
	margin.add_theme_constant_override("margin_top", 22)
	add_child(margin)

	_top_bar = PanelContainer.new()
	UITheme.style_panel(_top_bar, Color(0.035, 0.141, 0.255, 0.94), UITheme.ACCENT_CYAN, 2, 22, 14, 14)
	margin.add_child(_top_bar)

	var vbox := VBoxContainer.new()
	vbox.add_theme_constant_override("separation", 10)
	_top_bar.add_child(vbox)

	# Row 1: Title + Presets + Save / Reset / Cancel
	var row1 := HBoxContainer.new()
	row1.add_theme_constant_override("separation", 12)
	vbox.add_child(row1)

	var title_lbl := Label.new()
	title_lbl.text = "CUSTOM LAYOUT EDITOR"
	UITheme.apply_label(title_lbl, 24, UITheme.ACCENT_CYAN, 700, 1)
	row1.add_child(title_lbl)

	var spacer1 := Control.new()
	spacer1.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row1.add_child(spacer1)

	for p_item in [
		["standard", "STANDARD"],
		["left_handed", "LEFT-HANDED"],
		["right_handed", "RIGHT-HANDED"]
	]:
		var btn := Button.new()
		btn.text = p_item[1]
		btn.custom_minimum_size = Vector2(158, 44)
		var captured_p: String = p_item[0]
		btn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			apply_preset(captured_p)
		)
		row1.add_child(btn)
		_preset_btns[captured_p] = btn

	var reset_btn := Button.new()
	reset_btn.text = "RESET"
	reset_btn.custom_minimum_size = Vector2(118, 44)
	UITheme.style_ghost_button(reset_btn, 18)
	reset_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		reset_to_defaults()
	)
	row1.add_child(reset_btn)

	var cancel_btn := Button.new()
	cancel_btn.text = "CANCEL"
	cancel_btn.custom_minimum_size = Vector2(124, 44)
	UITheme.style_ghost_button(cancel_btn, 18)
	cancel_btn.pressed.connect(cancel_and_close)
	row1.add_child(cancel_btn)

	var save_btn := Button.new()
	save_btn.text = "✓ SAVE"
	save_btn.custom_minimum_size = Vector2(152, 44)
	UITheme.style_primary_button(save_btn, 20)
	save_btn.pressed.connect(save_and_close)
	row1.add_child(save_btn)

	# Row 2: Size presets + Opacity slider + Live drag hint
	var row2 := HBoxContainer.new()
	row2.add_theme_constant_override("separation", 14)
	vbox.add_child(row2)

	var sz_lbl := Label.new()
	sz_lbl.text = "SIZE:"
	sz_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(sz_lbl, 18, UITheme.TEXT_SECONDARY, 600, 1)
	row2.add_child(sz_lbl)

	for s_item in [["small", "SMALL"], ["medium", "MEDIUM"], ["large", "LARGE"]]:
		var sbtn := Button.new()
		sbtn.text = s_item[1]
		sbtn.custom_minimum_size = Vector2(110, 40)
		var captured_s: String = s_item[0]
		sbtn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			set_button_size_preset(captured_s)
		)
		row2.add_child(sbtn)
		_size_btns[captured_s] = sbtn

	var op_title := Label.new()
	op_title.text = "   OPACITY:"
	op_title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(op_title, 18, UITheme.TEXT_SECONDARY, 600, 1)
	row2.add_child(op_title)

	_opacity_slider = HSlider.new()
	_opacity_slider.min_value = 35.0
	_opacity_slider.max_value = 100.0
	_opacity_slider.step = 5.0
	_opacity_slider.custom_minimum_size = Vector2(220, 34)
	_opacity_slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	UITheme.style_slider(_opacity_slider)
	_opacity_slider.value_changed.connect(func(v: float):
		_draft["button_opacity"] = clampf(v / 100.0, 0.35, 1.0)
		if _opacity_lbl != null:
			_opacity_lbl.text = "%d%%" % int(roundf(v))
		queue_redraw()
	)
	row2.add_child(_opacity_slider)

	_opacity_lbl = Label.new()
	_opacity_lbl.custom_minimum_size = Vector2(58, 0)
	_opacity_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(_opacity_lbl, 19, UITheme.ACCENT_CYAN, 700)
	row2.add_child(_opacity_lbl)

	var spacer2 := Control.new()
	spacer2.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row2.add_child(spacer2)

	_status_lbl = Label.new()
	_status_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(_status_lbl, 18, UITheme.TEXT_SECONDARY, 500)
	row2.add_child(_status_lbl)

func _refresh_toolbar_states() -> void:
	var lay: String = str(_draft.get("control_layout", "standard"))
	for k in _preset_btns.keys():
		var b: Button = _preset_btns[k]
		if k == lay:
			UITheme.style_state_button(b, UITheme.ACCENT_CYAN, UITheme.ACCENT_CYAN_HOVER, UITheme.BG_PRIMARY, UITheme.ACCENT_CYAN, 1, 17, 700)
		else:
			UITheme.style_secondary_button(b, 17, UITheme.HAIRLINE_LIGHT)

	var bsz: String = str(_draft.get("button_size", "medium"))
	for k in _size_btns.keys():
		var sb: Button = _size_btns[k]
		if k == bsz:
			UITheme.style_state_button(sb, UITheme.ACCENT_CYAN, UITheme.ACCENT_CYAN_HOVER, UITheme.BG_PRIMARY, UITheme.ACCENT_CYAN, 1, 17, 700)
		else:
			UITheme.style_secondary_button(sb, 17, UITheme.HAIRLINE_LIGHT)

	var op_pct: int = int(roundf(float(_draft.get("button_opacity", 0.80)) * 100.0))
	if _opacity_slider != null:
		_opacity_slider.set_value_no_signal(float(op_pct))
	if _opacity_lbl != null:
		_opacity_lbl.text = "%d%%" % op_pct
	if _status_lbl != null:
		var mode_txt: String = lay.replace("_", " ").to_upper()
		_status_lbl.text = "DRAG ANY BUTTON TO REPOSITION  ·  %s" % mode_txt

func _hit_button_at(pos: Vector2) -> String:
	var rects: Dictionary = get_live_rects()
	for k in ["jump", "right", "left"]:
		var r: Rect2 = rects[k]
		if r.grow(14.0).has_point(pos):
			return k
	return ""

func _gui_input(event: InputEvent) -> void:
	if not visible:
		return
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)

	if event is InputEventScreenTouch:
		var ev: InputEventScreenTouch = event
		if ev.pressed and not ev.canceled:
			if _dragging_kind == "":
				var hit: String = _hit_button_at(ev.position)
				if hit != "":
					_dragging_kind = hit
					_drag_pointer_id = ev.index
					var rects: Dictionary = get_live_rects()
					_drag_offset = (rects[hit] as Rect2).get_center() - ev.position
					_sync_draft_positions_from_preset_if_needed()
					_draft["control_layout"] = "custom"
					_draft["swap_controls"] = false
					_refresh_toolbar_states()
					queue_redraw()
					accept_event()
		elif ev.index == _drag_pointer_id:
			_dragging_kind = ""
			_drag_pointer_id = -1
			queue_redraw()
			accept_event()
	elif event is InputEventScreenDrag:
		var evd: InputEventScreenDrag = event
		if _dragging_kind != "" and evd.index == _drag_pointer_id:
			_apply_drag_position(evd.position + _drag_offset, vp, pads)
			accept_event()
	elif event is InputEventMouseButton:
		var mb: InputEventMouseButton = event
		if mb.button_index == MOUSE_BUTTON_LEFT:
			if mb.pressed:
				var hit: String = _hit_button_at(mb.position)
				if hit != "":
					_dragging_kind = hit
					_drag_pointer_id = -2
					var rects: Dictionary = get_live_rects()
					_drag_offset = (rects[hit] as Rect2).get_center() - mb.position
					_sync_draft_positions_from_preset_if_needed()
					_draft["control_layout"] = "custom"
					_draft["swap_controls"] = false
					_refresh_toolbar_states()
					queue_redraw()
					accept_event()
			elif _drag_pointer_id == -2:
				_dragging_kind = ""
				_drag_pointer_id = -1
				queue_redraw()
				accept_event()
	elif event is InputEventMouseMotion:
		var mm: InputEventMouseMotion = event
		if _dragging_kind != "" and _drag_pointer_id == -2:
			_apply_drag_position(mm.position + _drag_offset, vp, pads)
			accept_event()

func _apply_drag_position(target_center: Vector2, vp: Vector2, pads: Dictionary) -> void:
	var rects: Dictionary = get_live_rects()
	var diam: float = float(rects["diam_jump"]) if _dragging_kind == "jump" else float(rects["diam_dir"])
	var clamped: Vector2 = SettingsManager.clamp_button_center(
		target_center,
		diam,
		vp,
		pads["l"],
		pads["r"],
		pads["t"] + 128.0 * (vp.y / 1080.0),
		pads["b"]
	)
	_draft["control_layout"] = "custom"
	_draft["swap_controls"] = false
	_draft["custom_%s_pos" % _dragging_kind] = [clamped.x / vp.x, clamped.y / vp.y]
	queue_redraw()

func _draw() -> void:
	var vp: Vector2 = _get_vp()
	var pads: Dictionary = _get_safe_pads(vp)
	var v_ratio: float = vp.y / 1080.0

	# 1. Atmospheric live gameplay-style twilight background
	var bands: int = 10
	for b in range(bands):
		var t: float = float(b) / float(bands - 1)
		draw_rect(Rect2(0.0, (float(b) / float(bands)) * vp.y, vp.x, vp.y / float(bands) + 2.0), UITheme.BG_PRIMARY.lerp(Color("#12395D"), t))

	# Moon + Pixel castle silhouettes
	var moon_c := Vector2(vp.x * 0.72, vp.y * 0.34)
	draw_circle(moon_c, vp.y * 0.12, Color(0.125, 0.867, 0.961, 0.08))
	draw_circle(moon_c, vp.y * 0.075, Color("#BEEFF7", 0.32))

	var sil_col := Color(0.035, 0.115, 0.215, 0.84)
	var base_y: float = vp.y * 0.86
	for tw in [[0.06, 0.07, 0.28], [0.16, 0.05, 0.36], [0.42, 0.09, 0.30], [0.58, 0.06, 0.42], [0.76, 0.10, 0.38]]:
		draw_rect(Rect2(vp.x * float(tw[0]), base_y - vp.y * float(tw[2]), vp.x * float(tw[1]), vp.y * float(tw[2]) + vp.y * 0.2), sil_col)

	# Preview stone-and-grass platform + Niko + Golden Door
	var plat_y: float = vp.y * 0.68
	draw_rect(Rect2(vp.x * 0.22, plat_y, vp.x * 0.56, vp.y * 0.09), Color("#153552"))
	draw_rect(Rect2(vp.x * 0.22, plat_y, vp.x * 0.56, 8.0 * v_ratio), UITheme.ACCENT_LIME)
	draw_rect(Rect2(vp.x * 0.22, plat_y + 8.0 * v_ratio, vp.x * 0.56, 4.0 * v_ratio), Color("#46993A"))

	var char_sc: float = 3.2 * v_ratio
	draw_set_transform(Vector2(vp.x * 0.34, plat_y - 22.0 * char_sc), 0.0, Vector2(char_sc, char_sc))
	CharacterSpriteDrawer.draw_character(self, ProgressManager.selected_character_id, 0.0, 0.0, 16.0, 22.0, 1, _anim_time, false, true)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	var door_sc: float = 2.6 * v_ratio
	draw_set_transform(Vector2(vp.x * 0.66, plat_y - 38.0 * door_sc), 0.0, Vector2(door_sc, door_sc))
	DoorVisual.draw_identical_door(self, 0.0, 0.0, 28.0, 38.0, _anim_time)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# 2. Safe-area dashed/corner guide frame
	var guide_rect := Rect2(
		pads["l"],
		pads["t"] + 128.0 * v_ratio,
		vp.x - pads["l"] - pads["r"],
		vp.y - pads["b"] - (pads["t"] + 128.0 * v_ratio)
	)
	draw_rect(guide_rect, Color(UITheme.ACCENT_CYAN.r, UITheme.ACCENT_CYAN.g, UITheme.ACCENT_CYAN.b, 0.14), false, 1.5)
	UITheme.draw_cyan_corner_accents(self, guide_rect, UITheme.ACCENT_CYAN, 26.0 * v_ratio, 2.5)

	# 3. Draggable circular touch controls rendered with exact live opacity & size
	var rects: Dictionary = get_live_rects()
	var op: float = clampf(float(_draft.get("button_opacity", 0.80)), 0.35, 1.0)
	_draw_draggable_pad(rects["left"], "LEFT", _dragging_kind == "left", op)
	_draw_draggable_pad(rects["right"], "RIGHT", _dragging_kind == "right", op)
	_draw_draggable_pad(rects["jump"], "JUMP", _dragging_kind == "jump", op)

func _draw_draggable_pad(r: Rect2, kind: String, active: bool, opacity: float) -> void:
	var c: Vector2 = r.get_center()
	var rad: float = minf(r.size.x, r.size.y) * 0.5
	var bg_col := Color(0.06, 0.18, 0.30, 0.52 * opacity) if not active else Color(0.125, 0.867, 0.961, 0.38 * opacity)
	var rim_col: Color = UITheme.ACCENT_CYAN if active else Color(0.84, 0.93, 1.0, 0.62 * opacity)
	draw_circle(c, rad, bg_col)
	draw_arc(c, rad, 0.0, TAU, 40, rim_col, 3.0 if active else 2.0, true)

	var icon_col := Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, clampf(opacity + 0.14, 0.45, 1.0))
	var sz: float = rad * 0.46
	var sw: float = maxf(3.0, sz * 0.22)
	if kind == "LEFT":
		draw_line(Vector2(c.x + sz * 0.65, c.y), Vector2(c.x - sz * 0.55, c.y), icon_col, sw, true)
		draw_polyline(PackedVector2Array([Vector2(c.x - sz * 0.05, c.y - sz * 0.58), Vector2(c.x - sz * 0.65, c.y), Vector2(c.x - sz * 0.05, c.y + sz * 0.58)]), icon_col, sw, true)
	elif kind == "RIGHT":
		draw_line(Vector2(c.x - sz * 0.65, c.y), Vector2(c.x + sz * 0.55, c.y), icon_col, sw, true)
		draw_polyline(PackedVector2Array([Vector2(c.x + sz * 0.05, c.y - sz * 0.58), Vector2(c.x + sz * 0.65, c.y), Vector2(c.x + sz * 0.05, c.y + sz * 0.58)]), icon_col, sw, true)
	else:
		draw_line(Vector2(c.x, c.y + sz * 0.65), Vector2(c.x, c.y - sz * 0.55), icon_col, sw, true)
		draw_polyline(PackedVector2Array([Vector2(c.x - sz * 0.58, c.y - sz * 0.05), Vector2(c.x, c.y - sz * 0.65), Vector2(c.x + sz * 0.58, c.y - sz * 0.05)]), icon_col, sw, true)

	# Small crisp label below button during editing
	var lbl_col: Color = UITheme.ACCENT_YELLOW if active else Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.78)
	draw_string(UITheme.font_semibold(), Vector2(r.position.x, r.position.y - 10.0), kind, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, 16, lbl_col)
