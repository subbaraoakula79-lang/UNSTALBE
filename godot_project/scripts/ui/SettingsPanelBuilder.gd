extends RefCounted
class_name SettingsPanelBuilder

## Clean Architectural Settings UI Builder matching Web SettingsModal 1:1.
## Organized into four crisp sections: Audio, Gameplay, Touch Controls, Accessibility,
## plus an isolated Danger Zone (Reset Progress with inline confirmation).

static func make_stylebox(
	bg: Color,
	border: Color = Color(0, 0, 0, 0),
	border_w: int = 0,
	pad_x: int = 16,
	pad_y: int = 10,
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
	UITheme.style_state_button(btn, bg, hover_bg, fg, border, 2, 16, 700)

static func build_settings_content(
	container: VBoxContainer,
	on_rebuild: Callable,
	allow_reset_progress: bool,
	confirming_reset: bool,
	on_reset_tap: Callable,
	on_open_control_editor: Callable = Callable(),
	on_save_close: Callable = Callable(),
	on_cancel_reset: Callable = Callable()
) -> void:
	var root_box := VBoxContainer.new()
	root_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	root_box.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_box.add_theme_constant_override("separation", 10)
	container.add_child(root_box)

	# === 1. AUDIO ===
	root_box.add_child(_build_section_header("AUDIO", false))
	root_box.add_child(_build_audio_toggle_row(
		"MUSIC",
		SettingsManager.music_enabled,
		SettingsManager.music_volume,
		func(enabled: bool):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["music_enabled"] = enabled
			if enabled and float(s.get("music_volume", 0.0)) <= 0.01:
				s["music_volume"] = 0.65
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call(),
		func(vol: float):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["music_volume"] = vol
			s["music_enabled"] = vol > 0.01
			SettingsManager.apply_settings(s, true)
	))

	root_box.add_child(_build_audio_toggle_row(
		"SOUND FX",
		SettingsManager.sfx_enabled,
		SettingsManager.sfx_volume,
		func(enabled: bool):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["sfx_enabled"] = enabled
			if enabled and float(s.get("sfx_volume", 0.0)) <= 0.01:
				s["sfx_volume"] = 0.90
			SettingsManager.apply_settings(s, true)
			if enabled:
				AudioManager.play_sfx("ui_click")
			on_rebuild.call(),
		func(vol: float):
			var s: Dictionary = SettingsManager.to_dictionary()
			s["sfx_volume"] = vol
			s["sfx_enabled"] = vol > 0.01
			SettingsManager.apply_settings(s, true)
			if vol > 0.01:
				AudioManager.play_sfx("ui_click")
	))

	# === 2. GAMEPLAY ===
	root_box.add_child(_build_section_header("GAMEPLAY", true))
	root_box.add_child(_build_toggle_row(
		"VIBRATION",
		SettingsManager.vibration_enabled,
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["vibration_enabled"] = not SettingsManager.vibration_enabled
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	# === 3. TOUCH CONTROLS ===
	root_box.add_child(_build_section_header("TOUCH CONTROLS", true))
	root_box.add_child(_build_toggle_row(
		"ON-SCREEN TOUCH CONTROLS",
		SettingsManager.touch_controls_visible,
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["touch_controls_visible"] = not SettingsManager.touch_controls_visible
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	var studio_btn := Button.new()
	studio_btn.text = "CUSTOMIZE TOUCH CONTROLS"
	studio_btn.custom_minimum_size = Vector2(0, 48)
	studio_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_primary_button(studio_btn, 16)
	studio_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		if on_open_control_editor.is_valid():
			on_open_control_editor.call()
	)
	root_box.add_child(studio_btn)

	var preset_row := HBoxContainer.new()
	preset_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	preset_row.add_theme_constant_override("separation", 8)
	root_box.add_child(preset_row)

	for pr in [["standard", "STANDARD"], ["left_handed", "LEFT-HAND"], ["right_handed", "RIGHT-HAND"]]:
		var pbtn := Button.new()
		pbtn.text = pr[1]
		pbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pbtn.custom_minimum_size = Vector2(0, 40)
		var is_act: bool = (SettingsManager.control_layout == pr[0])
		if is_act:
			UITheme.style_state_button(pbtn, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, 13, 900, 8, 2)
		else:
			UITheme.style_state_button(pbtn, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_SECONDARY, UITheme.HAIRLINE_LIGHT, 2, 13, 800, 8, 0)
		var cap_pr: String = pr[0]
		pbtn.pressed.connect(func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["control_layout"] = cap_pr
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
		)
		preset_row.add_child(pbtn)

	# === 4. ACCESSIBILITY ===
	root_box.add_child(_build_section_header("ACCESSIBILITY", true))
	root_box.add_child(_build_toggle_row(
		"REDUCED MOTION",
		SettingsManager.reduced_motion,
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["reduced_motion"] = not SettingsManager.reduced_motion
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	# === 5. ISOLATED DANGER ZONE (RESET PROGRESS WITH CONFIRMATION) ===
	if allow_reset_progress:
		var danger_wrap := VBoxContainer.new()
		danger_wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		danger_wrap.add_theme_constant_override("separation", 8)
		root_box.add_child(danger_wrap)

		var div_d := ColorRect.new()
		div_d.custom_minimum_size = Vector2(0, 2)
		div_d.color = Color(UITheme.DANGER.r, UITheme.DANGER.g, UITheme.DANGER.b, 0.35)
		danger_wrap.add_child(div_d)

		var dz_lbl := Label.new()
		dz_lbl.text = "DANGER ZONE"
		UITheme.apply_label(dz_lbl, 11, UITheme.DANGER, 900, 2)
		danger_wrap.add_child(dz_lbl)

		if confirming_reset:
			var conf_panel := PanelContainer.new()
			conf_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			UITheme.style_panel(conf_panel, Color("#2A1214"), UITheme.DANGER, 2, 14, 12, 10)
			danger_wrap.add_child(conf_panel)

			var conf_v := VBoxContainer.new()
			conf_v.add_theme_constant_override("separation", 10)
			conf_panel.add_child(conf_v)

			var warn_lbl := Label.new()
			warn_lbl.text = "Reset all 20 levels back to World 1 - Stage 1?"
			warn_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			warn_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			UITheme.apply_label(warn_lbl, 14, UITheme.TEXT_MAIN, 700, 0)
			conf_v.add_child(warn_lbl)

			var btn_row := HBoxContainer.new()
			btn_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			btn_row.add_theme_constant_override("separation", 10)
			conf_v.add_child(btn_row)

			var yes_btn := Button.new()
			yes_btn.text = "YES, RESET"
			yes_btn.custom_minimum_size = Vector2(0, 42)
			yes_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			UITheme.style_danger_button(yes_btn, true, 14)
			yes_btn.pressed.connect(on_reset_tap)
			btn_row.add_child(yes_btn)

			var cancel_btn := Button.new()
			cancel_btn.text = "CANCEL"
			cancel_btn.custom_minimum_size = Vector2(0, 42)
			cancel_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			UITheme.style_ghost_button(cancel_btn, 14)
			cancel_btn.pressed.connect(func():
				AudioManager.play_sfx("ui_back")
				if on_cancel_reset.is_valid():
					on_cancel_reset.call()
				else:
					on_rebuild.call()
			)
			btn_row.add_child(cancel_btn)
		else:
			var prog_reset_btn := Button.new()
			prog_reset_btn.custom_minimum_size = Vector2(0, 46)
			prog_reset_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			prog_reset_btn.text = "RESET PROGRESS"
			UITheme.style_danger_button(prog_reset_btn, false, 15)
			prog_reset_btn.pressed.connect(on_reset_tap)
			danger_wrap.add_child(prog_reset_btn)
	elif on_save_close.is_valid():
		var div_done := ColorRect.new()
		div_done.custom_minimum_size = Vector2(0, 2)
		div_done.color = UITheme.HAIRLINE
		root_box.add_child(div_done)

		var done_btn := Button.new()
		done_btn.text = "✓  DONE"
		done_btn.custom_minimum_size = Vector2(0, 46)
		done_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		UITheme.style_secondary_button(done_btn, 15, UITheme.HAIRLINE_LIGHT)
		done_btn.pressed.connect(func():
			SettingsManager.apply_settings(SettingsManager.to_dictionary(), true)
			AudioManager.play_sfx("ui_click")
			on_save_close.call()
		)
		root_box.add_child(done_btn)

static func _build_section_header(title: String, with_divider: bool) -> VBoxContainer:
	var wrap := VBoxContainer.new()
	wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	wrap.add_theme_constant_override("separation", 6)
	if with_divider:
		var spacer := Control.new()
		spacer.custom_minimum_size = Vector2(0, 2)
		wrap.add_child(spacer)
		var div := ColorRect.new()
		div.custom_minimum_size = Vector2(0, 2)
		div.color = UITheme.HAIRLINE
		wrap.add_child(div)
	var lbl := Label.new()
	lbl.text = title
	UITheme.apply_label(lbl, 12, UITheme.ACCENT_YELLOW, 900, 2)
	wrap.add_child(lbl)
	return wrap

static func _build_audio_toggle_row(
	title_txt: String,
	is_enabled: bool,
	vol_val: float,
	on_toggle: Callable,
	on_vol_changed: Callable
) -> PanelContainer:
	var card := PanelContainer.new()
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	card.custom_minimum_size = Vector2(0, 50)
	card.add_theme_stylebox_override("panel", UITheme.make_stylebox(UITheme.BG_SECONDARY, UITheme.HAIRLINE, 2, 14, 7, 10, 0))

	var row := HBoxContainer.new()
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	row.add_theme_constant_override("separation", 12)
	card.add_child(row)

	var name_lbl := Label.new()
	name_lbl.text = title_txt
	name_lbl.custom_minimum_size = Vector2(118, 0)
	name_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(name_lbl, 15, UITheme.TEXT_MAIN, 800, 1)
	row.add_child(name_lbl)

	var slider := HSlider.new()
	slider.min_value = 0.0
	slider.max_value = 100.0
	slider.step = 5.0
	slider.value = roundf(vol_val * 100.0) if is_enabled else 0.0
	slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	slider.custom_minimum_size = Vector2(72, 28)
	UITheme.style_slider(slider)
	row.add_child(slider)

	var toggle_btn := Button.new()
	toggle_btn.custom_minimum_size = Vector2(76, 36)
	toggle_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	toggle_btn.text = "ON" if is_enabled else "OFF"
	UITheme.style_toggle_button(toggle_btn, is_enabled, 13, true)
	toggle_btn.pressed.connect(func():
		on_toggle.call(not is_enabled)
	)
	row.add_child(toggle_btn)

	slider.value_changed.connect(func(v: float):
		var on_now: bool = v > 0.5
		toggle_btn.text = "ON" if on_now else "OFF"
		UITheme.style_toggle_button(toggle_btn, on_now, 13, true)
		on_vol_changed.call(clampf(v / 100.0, 0.0, 1.0))
	)
	return card

static func _build_toggle_row(
	title_txt: String,
	active: bool,
	on_pressed: Callable
) -> PanelContainer:
	var card := PanelContainer.new()
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	card.custom_minimum_size = Vector2(0, 50)
	card.add_theme_stylebox_override("panel", UITheme.make_stylebox(UITheme.BG_SECONDARY, UITheme.HAIRLINE, 2, 14, 7, 10, 0))

	var row := HBoxContainer.new()
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	row.add_theme_constant_override("separation", 12)
	card.add_child(row)

	var t_lbl := Label.new()
	t_lbl.text = title_txt
	t_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	t_lbl.clip_text = true
	t_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(t_lbl, 15, UITheme.TEXT_MAIN, 800, 1)
	row.add_child(t_lbl)

	var btn := Button.new()
	btn.custom_minimum_size = Vector2(76, 36)
	btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	btn.text = "ON" if active else "OFF"
	UITheme.style_toggle_button(btn, active, 13, true)
	btn.pressed.connect(on_pressed)
	row.add_child(btn)
	return card
