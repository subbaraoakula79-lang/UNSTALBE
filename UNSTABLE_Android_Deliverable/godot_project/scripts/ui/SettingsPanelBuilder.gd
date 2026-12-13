extends RefCounted
class_name SettingsPanelBuilder

## Exact Gameplay 2.0 Settings UI Builder shared by MainMenu and in-game Pause Settings.
## Matches the attached reference image's clean 2-column layout:
## Left: MUSIC slider + speaker, SFX slider + speaker, VIBRATION toggle, Touch Visibility & Reduced Motion.
## Right: TOUCH CONTROLS -> CUSTOM LAYOUT button, BUTTON SIZE slider, BUTTON OPACITY slider,
##        and a Live Mini Gameplay Preview showing real-time control placement/size/opacity.
## Bottom: RESET TO DEFAULT, optional RESET PROGRESS (Main Menu only), and prominent yellow SAVE button.

static func make_stylebox(
	bg: Color,
	border: Color = Color(0, 0, 0, 0),
	border_w: int = 0,
	pad_x: int = 20,
	pad_y: int = 12,
	radius: int = 10
) -> StyleBoxFlat:
	return UITheme.make_stylebox(bg, border, border_w, pad_x, pad_y, radius)

static func style_button(
	btn: Button,
	bg: Color,
	hover_bg: Color,
	fg: Color,
	border: Color = UITheme.HAIRLINE
) -> void:
	UITheme.style_state_button(btn, bg, hover_bg, fg, border, 1, 22, 600)

static func build_settings_content(
	container: VBoxContainer,
	on_rebuild: Callable,
	allow_reset_progress: bool,
	confirming_reset: bool,
	on_reset_tap: Callable,
	on_open_control_editor: Callable = Callable(),
	on_save_close: Callable = Callable()
) -> void:
	var root_box := VBoxContainer.new()
	root_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root_box.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_box.add_theme_constant_override("separation", 18)
	container.add_child(root_box)

	# ---------------------------------------------------------
	# MAIN TWO-COLUMN BODY (Matches Reference Settings Screen)
	# ---------------------------------------------------------
	var cols := HBoxContainer.new()
	cols.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cols.size_flags_vertical = Control.SIZE_EXPAND_FILL
	cols.add_theme_constant_override("separation", 24)
	root_box.add_child(cols)

	# Live mini preview reference so sliders redraw it immediately
	var preview_ctrl := Control.new()
	preview_ctrl.custom_minimum_size = Vector2(300, 176)
	preview_ctrl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	preview_ctrl.size_flags_vertical = Control.SIZE_EXPAND_FILL
	preview_ctrl.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
	preview_ctrl.draw.connect(func():
		_draw_live_control_preview(preview_ctrl)
	)
	if on_open_control_editor.is_valid():
		preview_ctrl.gui_input.connect(func(ev: InputEvent):
			if (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed) or (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed):
				AudioManager.play_sfx("ui_click")
				on_open_control_editor.call()
		)

	# LEFT COLUMN — AUDIO & HAPTICS PANEL
	var left_card := PanelContainer.new()
	left_card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_card.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_card.size_flags_stretch_ratio = 0.92
	UITheme.style_panel(left_card, UITheme.BG_PRIMARY.lightened(0.04), UITheme.HAIRLINE, 1, 24, 22, 14)
	cols.add_child(left_card)

	var left_v := VBoxContainer.new()
	left_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_v.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_v.add_theme_constant_override("separation", 20)
	left_v.alignment = BoxContainer.ALIGNMENT_CENTER
	left_card.add_child(left_v)

	left_v.add_child(_build_audio_slider_row(
		"♪   MUSIC",
		SettingsManager.music_enabled,
		SettingsManager.music_volume,
		func(enabled: bool):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["music_enabled"] = enabled
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call(),
		func(vol: float):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["music_volume"] = vol
			if vol > 0.01 and not SettingsManager.music_enabled:
				s["music_enabled"] = true
			SettingsManager.apply_settings(s, true)
	))

	left_v.add_child(_build_audio_slider_row(
		"🔊  SFX",
		SettingsManager.sfx_enabled,
		SettingsManager.sfx_volume,
		func(enabled: bool):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["sfx_enabled"] = enabled
			SettingsManager.apply_settings(s, true)
			if enabled:
				AudioManager.play_sfx("ui_click")
			on_rebuild.call(),
		func(vol: float):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["sfx_volume"] = vol
			if vol > 0.01 and not SettingsManager.sfx_enabled:
				s["sfx_enabled"] = true
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
	))

	# Vibration pill toggle
	left_v.add_child(_build_compact_toggle_row(
		"VIBRATION",
		SettingsManager.vibration_enabled,
		"ON" if SettingsManager.vibration_enabled else "OFF",
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["vibration_enabled"] = not SettingsManager.vibration_enabled
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	var div_l := ColorRect.new()
	div_l.custom_minimum_size = Vector2(0, 1)
	div_l.color = UITheme.HAIRLINE
	left_v.add_child(div_l)

	# Touch visibility & Reduced Motion compact toggles
	left_v.add_child(_build_compact_toggle_row(
		"TOUCH CONTROLS",
		SettingsManager.touch_controls_visible,
		"VISIBLE" if SettingsManager.touch_controls_visible else "HIDDEN",
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["touch_controls_visible"] = not SettingsManager.touch_controls_visible
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	left_v.add_child(_build_compact_toggle_row(
		"REDUCED MOTION",
		SettingsManager.reduced_motion,
		"ON" if SettingsManager.reduced_motion else "OFF",
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["reduced_motion"] = not SettingsManager.reduced_motion
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	# Vertical cyan accent divider between Left & Right columns (matching reference)
	var v_div := ColorRect.new()
	v_div.custom_minimum_size = Vector2(2, 0)
	v_div.color = Color(UITheme.ACCENT_CYAN.r, UITheme.ACCENT_CYAN.g, UITheme.ACCENT_CYAN.b, 0.35)
	cols.add_child(v_div)

	# RIGHT COLUMN — TOUCH CONTROLS + LIVE PREVIEW
	var right_col := VBoxContainer.new()
	right_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_col.size_flags_vertical = Control.SIZE_EXPAND_FILL
	right_col.size_flags_stretch_ratio = 1.18
	right_col.add_theme_constant_override("separation", 16)
	cols.add_child(right_col)

	var tc_hdr := Label.new()
	tc_hdr.text = "TOUCH CONTROLS"
	UITheme.apply_label(tc_hdr, 20, UITheme.ACCENT_CYAN, 700, 2)
	right_col.add_child(tc_hdr)

	var tc_body := HBoxContainer.new()
	tc_body.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tc_body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	tc_body.add_theme_constant_override("separation", 18)
	right_col.add_child(tc_body)

	# Sub-column A: Custom Layout button + Size & Opacity sliders
	var tc_controls := VBoxContainer.new()
	tc_controls.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	tc_controls.size_flags_stretch_ratio = 1.05
	tc_controls.add_theme_constant_override("separation", 16)
	tc_body.add_child(tc_controls)

	var custom_btn := Button.new()
	var lay_display: String = SettingsManager.control_layout.replace("_", " ").to_upper()
	custom_btn.text = "CUSTOM LAYOUT   (%s)   >" % lay_display
	custom_btn.custom_minimum_size = Vector2(0, 58)
	UITheme.style_secondary_button(custom_btn, 19, UITheme.ACCENT_CYAN)
	custom_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		if on_open_control_editor.is_valid():
			on_open_control_editor.call()
		else:
			# Fallback preset cycle if opened without editor hook
			var order := ["standard", "left_handed", "right_handed"]
			var cur_i: int = order.find(SettingsManager.control_layout)
			var nxt: String = order[(cur_i + 1) % order.size()]
			var s: Dictionary = SettingsManager.to_dictionary()
			s["control_layout"] = nxt
			SettingsManager.apply_settings(s, true)
			on_rebuild.call()
	)
	tc_controls.add_child(custom_btn)

	# Button Size Slider (0 = SMALL, 1 = MEDIUM, 2 = LARGE)
	var size_row := HBoxContainer.new()
	size_row.add_theme_constant_override("separation", 12)
	tc_controls.add_child(size_row)

	var size_title := Label.new()
	size_title.text = "BUTTON SIZE"
	size_title.custom_minimum_size = Vector2(150, 0)
	size_title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(size_title, 18, UITheme.TEXT_MAIN, 600, 1)
	size_row.add_child(size_title)

	var size_slider := HSlider.new()
	size_slider.min_value = 0.0
	size_slider.max_value = 2.0
	size_slider.step = 1.0
	var cur_sz_idx: float = 0.0 if SettingsManager.button_size == "small" else (2.0 if SettingsManager.button_size == "large" else 1.0)
	size_slider.value = cur_sz_idx
	size_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	size_slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	size_slider.custom_minimum_size = Vector2(130, 38)
	UITheme.style_slider(size_slider)
	size_row.add_child(size_slider)

	var size_val_lbl := Label.new()
	size_val_lbl.custom_minimum_size = Vector2(92, 0)
	size_val_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	size_val_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	size_val_lbl.text = SettingsManager.button_size.to_upper()
	UITheme.apply_label(size_val_lbl, 18, UITheme.TEXT_MAIN, 700, 1)
	size_row.add_child(size_val_lbl)

	size_slider.value_changed.connect(func(v: float):
		var sz_name: String = "small" if v < 0.5 else ("large" if v > 1.5 else "medium")
		size_val_lbl.text = sz_name.to_upper()
		var s: Dictionary = SettingsManager.to_dictionary()
		s["button_size"] = sz_name
		s["control_scale"] = SettingsManager.size_to_scale(sz_name)
		SettingsManager.apply_settings(s, true)
		preview_ctrl.queue_redraw()
	)

	# Button Opacity Slider (35% .. 100%)
	var op_row := HBoxContainer.new()
	op_row.add_theme_constant_override("separation", 12)
	tc_controls.add_child(op_row)

	var op_title := Label.new()
	op_title.text = "BUTTON OPACITY"
	op_title.custom_minimum_size = Vector2(150, 0)
	op_title.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(op_title, 18, UITheme.TEXT_MAIN, 600, 1)
	op_row.add_child(op_title)

	var op_slider := HSlider.new()
	op_slider.min_value = 35.0
	op_slider.max_value = 100.0
	op_slider.step = 5.0
	op_slider.value = roundf(SettingsManager.button_opacity * 100.0)
	op_slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	op_slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	op_slider.custom_minimum_size = Vector2(130, 38)
	UITheme.style_slider(op_slider)
	op_row.add_child(op_slider)

	var op_val_lbl := Label.new()
	op_val_lbl.custom_minimum_size = Vector2(92, 0)
	op_val_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	op_val_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	op_val_lbl.text = "%d%%" % int(roundf(SettingsManager.button_opacity * 100.0))
	UITheme.apply_label(op_val_lbl, 18, UITheme.TEXT_MAIN, 700, 1)
	op_row.add_child(op_val_lbl)

	op_slider.value_changed.connect(func(v: float):
		op_val_lbl.text = "%d%%" % int(roundf(v))
		var s: Dictionary = SettingsManager.to_dictionary()
		s["button_opacity"] = clampf(v / 100.0, 0.35, 1.0)
		SettingsManager.apply_settings(s, true)
		preview_ctrl.queue_redraw()
	)

	# Quick preset chips under sliders
	var preset_row := HBoxContainer.new()
	preset_row.add_theme_constant_override("separation", 8)
	tc_controls.add_child(preset_row)
	for pr in [["standard", "STANDARD"], ["left_handed", "LEFT-HAND"], ["right_handed", "RIGHT-HAND"]]:
		var pbtn := Button.new()
		pbtn.text = pr[1]
		pbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pbtn.custom_minimum_size = Vector2(0, 42)
		var is_act: bool = (SettingsManager.control_layout == pr[0])
		if is_act:
			UITheme.style_state_button(pbtn, UITheme.ACCENT_CYAN_DIM.blend(UITheme.SURFACE), UITheme.SURFACE_HOVER, UITheme.ACCENT_CYAN, UITheme.ACCENT_CYAN, 1, 15, 700)
		else:
			UITheme.style_secondary_button(pbtn, 15, UITheme.HAIRLINE)
		var cap_pr: String = pr[0]
		pbtn.pressed.connect(func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["control_layout"] = cap_pr
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
		)
		preset_row.add_child(pbtn)

	# Sub-column B: Live Mini Gameplay Preview Box (Matches Reference!)
	var preview_frame := PanelContainer.new()
	preview_frame.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	preview_frame.size_flags_vertical = Control.SIZE_EXPAND_FILL
	preview_frame.size_flags_stretch_ratio = 0.85
	UITheme.style_panel(preview_frame, UITheme.BG_PRIMARY, UITheme.HAIRLINE_LIGHT, 2, 6, 6, 12)
	preview_frame.add_child(preview_ctrl)
	tc_body.add_child(preview_frame)

	# ---------------------------------------------------------
	# BOTTOM ACTION BAR (RESET TO DEFAULT + OPTIONAL RESET PROGRESS + YELLOW SAVE)
	# ---------------------------------------------------------
	var bottom_row := HBoxContainer.new()
	bottom_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bottom_row.add_theme_constant_override("separation", 16)
	root_box.add_child(bottom_row)

	if allow_reset_progress:
		var prog_reset_btn := Button.new()
		prog_reset_btn.custom_minimum_size = Vector2(236, 56)
		prog_reset_btn.text = "CONFIRM ERASE SAVE" if confirming_reset else "RESET PROGRESS"
		UITheme.style_danger_button(prog_reset_btn, confirming_reset, 18)
		prog_reset_btn.pressed.connect(on_reset_tap)
		bottom_row.add_child(prog_reset_btn)

	var spacer_b := Control.new()
	spacer_b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bottom_row.add_child(spacer_b)

	var reset_def_btn := Button.new()
	reset_def_btn.custom_minimum_size = Vector2(260, 58)
	reset_def_btn.text = "↺  RESET TO DEFAULT"
	UITheme.style_secondary_button(reset_def_btn, 19, UITheme.HAIRLINE_LIGHT)
	reset_def_btn.pressed.connect(func():
		SettingsManager.reset_touch_controls(true)
		AudioManager.play_sfx("ui_click")
		on_rebuild.call()
	)
	bottom_row.add_child(reset_def_btn)

	var save_btn := Button.new()
	save_btn.custom_minimum_size = Vector2(230, 58)
	save_btn.text = "✓  SAVE"
	UITheme.style_primary_button(save_btn, 22)
	save_btn.pressed.connect(func():
		SettingsManager.apply_settings(SettingsManager.to_dictionary(), true)
		AudioManager.play_sfx("ui_click")
		if on_save_close.is_valid():
			on_save_close.call()
	)
	bottom_row.add_child(save_btn)

static func _draw_live_control_preview(ctrl: Control) -> void:
	var sz: Vector2 = ctrl.size
	if sz.x <= 4.0 or sz.y <= 4.0:
		return

	# Sun-Baked Vault warm sandstone chamber backdrop
	ctrl.draw_rect(Rect2(0.0, 0.0, sz.x, sz.y), UITheme.BG_SANDSTONE)
	var grid_col := Color(0.137, 0.082, 0.047, 0.09)
	var step_x: float = 20.0
	var gx: float = step_x
	while gx < sz.x:
		ctrl.draw_line(Vector2(gx, 0.0), Vector2(gx, sz.y), grid_col, 1.0)
		gx += step_x
	var gy: float = step_x
	while gy < sz.y:
		ctrl.draw_line(Vector2(0.0, gy), Vector2(sz.x, gy), grid_col, 1.0)
		gy += step_x

	# Thick espresso vault ceiling, floor, and side pillars
	var wall_col := UITheme.BG_SECONDARY
	ctrl.draw_rect(Rect2(0.0, 0.0, sz.x, sz.y * 0.08), wall_col)
	ctrl.draw_rect(Rect2(0.0, sz.y * 0.84, sz.x, sz.y * 0.16), wall_col)
	ctrl.draw_rect(Rect2(0.0, 0.0, sz.x * 0.05, sz.y), wall_col)
	ctrl.draw_rect(Rect2(sz.x * 0.95, 0.0, sz.x * 0.05, sz.y), wall_col)
	# Stepped center espresso platform block
	ctrl.draw_rect(Rect2(sz.x * 0.30, sz.y * 0.64, sz.x * 0.36, sz.y * 0.20), wall_col)

	# Crisp corner frame guides
	UITheme.draw_cyan_corner_accents(ctrl, Rect2(8.0, 8.0, sz.x - 16.0, sz.y - 16.0), UITheme.BG_PRIMARY, 14.0, 2.0)

	# Live touch buttons mapped from the EXACT same SettingsManager.compute_touch_rects geometry!
	var virtual_vp := Vector2(1920.0, 1080.0)
	var rects: Dictionary = SettingsManager.compute_touch_rects(virtual_vp, 44.0, 44.0, 24.0, 34.0)
	var shapes: Dictionary = rects["shapes"]
	var opacities: Dictionary = rects["opacities"]
	var sx: float = sz.x / virtual_vp.x
	var sy: float = sz.y / virtual_vp.y

	for item in [["left", "LEFT"], ["right", "RIGHT"], ["jump", "JUMP"]]:
		var k: String = item[0]
		var r: Rect2 = rects[k]
		var scaled_r := Rect2(r.position.x * sx, r.position.y * sy, maxf(18.0, r.size.x * sx), maxf(16.0, r.size.y * sy))
		SettingsManager.draw_touch_pad(ctrl, scaled_r, item[1], str(shapes[k]), false, float(opacities[k]), false)

	# Crisp caption at top of preview
	ctrl.draw_string(UITheme.font_bold(), Vector2(12.0, 26.0), "TAP TO EDIT", HORIZONTAL_ALIGNMENT_CENTER, sz.x - 24.0, 12, UITheme.BG_PRIMARY)

static func _build_audio_slider_row(
	title_txt: String,
	is_enabled: bool,
	vol_val: float,
	on_toggle: Callable,
	on_vol_changed: Callable
) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL

	var name_lbl := Label.new()
	name_lbl.custom_minimum_size = Vector2(138, 0)
	name_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	name_lbl.text = title_txt
	UITheme.apply_label(name_lbl, 20, UITheme.TEXT_MAIN, 600, 1)
	row.add_child(name_lbl)

	var slider := HSlider.new()
	slider.min_value = 0.0
	slider.max_value = 100.0
	slider.step = 5.0
	slider.value = roundf(vol_val * 100.0)
	slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	slider.custom_minimum_size = Vector2(160, 38)
	UITheme.style_slider(slider)
	row.add_child(slider)

	var toggle_btn := Button.new()
	toggle_btn.custom_minimum_size = Vector2(88, 44)
	toggle_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	toggle_btn.text = "%d%%" % int(roundf(vol_val * 100.0)) if is_enabled else "MUTE"
	UITheme.style_toggle_button(toggle_btn, is_enabled, 16, false)
	toggle_btn.pressed.connect(func():
		on_toggle.call(not is_enabled)
	)
	row.add_child(toggle_btn)

	slider.value_changed.connect(func(v: float):
		toggle_btn.text = "%d%%" % int(roundf(v))
		on_vol_changed.call(clampf(v / 100.0, 0.0, 1.0))
	)
	return row

static func _build_compact_toggle_row(
	title_txt: String,
	active: bool,
	state_txt: String,
	on_pressed: Callable
) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL

	var t_lbl := Label.new()
	t_lbl.text = title_txt
	t_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	t_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(t_lbl, 20, UITheme.TEXT_MAIN, 600, 1)
	row.add_child(t_lbl)

	var btn := Button.new()
	btn.custom_minimum_size = Vector2(118, 44)
	btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	btn.text = state_txt
	UITheme.style_toggle_button(btn, active, 17, false)
	btn.pressed.connect(on_pressed)
	row.add_child(btn)
	return row
