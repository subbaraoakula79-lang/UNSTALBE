extends RefCounted
class_name SettingsPanelBuilder

## Compact 2-Column Chunky Tile Settings Builder matching Web SettingsModal 1:1.
## Left Column: Audio (compact sliders + chunky mute buttons) + Gameplay & Comfort (2 chunky toggle tiles).
## Right Column: Touch Controls (On-Screen toggle tile + Edit Controls crimson tile) + 3 chunky preset tiles + Lobby Danger Zone.
## Eliminates stretched thin bars and empty vertical voids on landscape phones.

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
	_on_save_close: Callable = Callable(),
	on_cancel_reset: Callable = Callable()
) -> void:
	var columns := HBoxContainer.new()
	columns.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	columns.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	columns.add_theme_constant_override("separation", 20)
	container.add_child(columns)

	var left_col := VBoxContainer.new()
	left_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_col.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	left_col.add_theme_constant_override("separation", 12)
	columns.add_child(left_col)

	var v_div := ColorRect.new()
	v_div.custom_minimum_size = Vector2(3, 0)
	v_div.size_flags_vertical = Control.SIZE_EXPAND_FILL
	v_div.color = UITheme.BG_DARKEST
	columns.add_child(v_div)

	var right_col := VBoxContainer.new()
	right_col.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	right_col.size_flags_vertical = Control.SIZE_SHRINK_BEGIN
	right_col.add_theme_constant_override("separation", 12)
	columns.add_child(right_col)

	# ==========================================================================
	# LEFT COLUMN: AUDIO SLIDERS + 2 CHUNKY COMFORT TILES
	# ==========================================================================
	left_col.add_child(_build_section_header("AUDIO", false))
	left_col.add_child(_build_audio_slider_card(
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

	left_col.add_child(_build_audio_slider_card(
		"SFX",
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

	left_col.add_child(_build_section_header("GAMEPLAY & COMFORT", true))
	var comfort_row := HBoxContainer.new()
	comfort_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	comfort_row.add_theme_constant_override("separation", 12)
	left_col.add_child(comfort_row)

	comfort_row.add_child(_build_toggle_tile(
		"VIBRATION",
		SettingsManager.vibration_enabled,
		82.0,
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["vibration_enabled"] = not SettingsManager.vibration_enabled
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	comfort_row.add_child(_build_toggle_tile(
		"REDUCED\nMOTION",
		SettingsManager.reduced_motion,
		82.0,
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["reduced_motion"] = not SettingsManager.reduced_motion
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	# ==========================================================================
	# RIGHT COLUMN: TOUCH CONTROLS (2 CHUNKY TILES) + 3 PRESET TILES + DANGER ZONE
	# ==========================================================================
	right_col.add_child(_build_section_header("TOUCH CONTROLS", false))

	var touch_top_row := HBoxContainer.new()
	touch_top_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	touch_top_row.add_theme_constant_override("separation", 12)
	right_col.add_child(touch_top_row)

	touch_top_row.add_child(_build_toggle_tile(
		"ON-SCREEN",
		SettingsManager.touch_controls_visible,
		88.0,
		func():
			var s: Dictionary = SettingsManager.to_dictionary()
			s["touch_controls_visible"] = not SettingsManager.touch_controls_visible
			SettingsManager.apply_settings(s, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
	))

	var studio_btn := Button.new()
	studio_btn.text = "EDIT CONTROLS"
	studio_btn.icon = UITheme.get_button_icon("controls", 26, UITheme.TEXT_MAIN)
	studio_btn.custom_minimum_size = Vector2(0, 88)
	studio_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_primary_tile_button(studio_btn, 14)
	studio_btn.pressed.connect(func():
		AudioManager.play_sfx("ui_click")
		if on_open_control_editor.is_valid():
			on_open_control_editor.call()
	)
	touch_top_row.add_child(studio_btn)

	right_col.add_child(_build_section_header("LAYOUT PRESET", true))

	var preset_row := HBoxContainer.new()
	preset_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	preset_row.add_theme_constant_override("separation", 10)
	right_col.add_child(preset_row)

	for pr in [
		["standard", "◄ ►   ▲\nSTANDARD"],
		["left_handed", "▲   ◄ ►\nLEFT-HAND"],
		["right_handed", "◄ ► ▲\nRIGHT-HAND"]
	]:
		var pbtn := Button.new()
		pbtn.text = pr[1]
		pbtn.alignment = HORIZONTAL_ALIGNMENT_CENTER
		pbtn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		pbtn.custom_minimum_size = Vector2(0, 74)
		var is_act: bool = (SettingsManager.control_layout == pr[0])
		if is_act:
			UITheme.style_state_button(pbtn, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.TEXT_INK, UITheme.BG_DARKEST, 3, 13, 900, 5, 4)
		else:
			UITheme.style_state_button(pbtn, UITheme.BG_DARKEST, UITheme.SURFACE_HOVER, UITheme.TEXT_SECONDARY, UITheme.HAIRLINE_LIGHT, 2, 13, 800, 5, 2)
		var cap_pr: String = pr[0]
		pbtn.pressed.connect(func():
			SettingsManager.apply_preset(cap_pr, true)
			AudioManager.play_sfx("ui_click")
			on_rebuild.call()
		)
		preset_row.add_child(pbtn)

	# Isolated Compact Danger Zone (Lobby Settings only; In-Game DONE lives in top-right header)
	if allow_reset_progress:
		var danger_wrap := VBoxContainer.new()
		danger_wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		danger_wrap.add_theme_constant_override("separation", 8)
		right_col.add_child(danger_wrap)

		var div_d := ColorRect.new()
		div_d.custom_minimum_size = Vector2(0, 2)
		div_d.color = Color(UITheme.DANGER.r, UITheme.DANGER.g, UITheme.DANGER.b, 0.38)
		danger_wrap.add_child(div_d)

		if confirming_reset:
			var conf_panel := PanelContainer.new()
			conf_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			UITheme.style_panel(conf_panel, Color("#261319"), UITheme.DANGER, 2, 12, 10, 6)
			danger_wrap.add_child(conf_panel)

			var conf_v := VBoxContainer.new()
			conf_v.add_theme_constant_override("separation", 8)
			conf_panel.add_child(conf_v)

			var warn_lbl := Label.new()
			warn_lbl.text = "Reset all 20 levels & best times?"
			warn_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			warn_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
			UITheme.apply_label(warn_lbl, 13, UITheme.TEXT_MAIN, 800, 0)
			conf_v.add_child(warn_lbl)

			var btn_row := HBoxContainer.new()
			btn_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			btn_row.add_theme_constant_override("separation", 10)
			conf_v.add_child(btn_row)

			var yes_btn := Button.new()
			yes_btn.text = "YES, RESET"
			yes_btn.custom_minimum_size = Vector2(0, 48)
			yes_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			UITheme.style_danger_button(yes_btn, true, 14)
			yes_btn.pressed.connect(on_reset_tap)
			btn_row.add_child(yes_btn)

			var cancel_btn := Button.new()
			cancel_btn.text = "CANCEL"
			cancel_btn.custom_minimum_size = Vector2(0, 48)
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
			var dz_row := HBoxContainer.new()
			dz_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			dz_row.add_theme_constant_override("separation", 12)
			danger_wrap.add_child(dz_row)

			var dz_lbl := Label.new()
			dz_lbl.text = "SAVE DATA"
			dz_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			dz_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
			UITheme.apply_label(dz_lbl, 12, UITheme.DANGER, 900, 2)
			dz_row.add_child(dz_lbl)

			var prog_reset_btn := Button.new()
			prog_reset_btn.custom_minimum_size = Vector2(188, 48)
			prog_reset_btn.text = "RESET PROGRESS"
			UITheme.style_danger_button(prog_reset_btn, false, 14)
			prog_reset_btn.pressed.connect(on_reset_tap)
			dz_row.add_child(prog_reset_btn)

static func _build_section_header(title: String, with_divider: bool) -> VBoxContainer:
	var wrap := VBoxContainer.new()
	wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	wrap.add_theme_constant_override("separation", 5)
	if with_divider:
		var div := ColorRect.new()
		div.custom_minimum_size = Vector2(0, 2)
		div.color = UITheme.BG_DARKEST
		wrap.add_child(div)
	var lbl := Label.new()
	lbl.text = title
	UITheme.apply_label(lbl, 12, UITheme.ACCENT_YELLOW, 900, 2)
	wrap.add_child(lbl)
	return wrap

static func _build_audio_slider_card(
	title_txt: String,
	is_enabled: bool,
	vol_val: float,
	on_toggle: Callable,
	on_vol_changed: Callable
) -> PanelContainer:
	var card := PanelContainer.new()
	card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	card.custom_minimum_size = Vector2(0, 66)
	card.add_theme_stylebox_override("panel", UITheme.make_stylebox(UITheme.BG_SECONDARY, UITheme.BG_DARKEST, 3, 14, 8, 5, 3))

	var row := HBoxContainer.new()
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	row.add_theme_constant_override("separation", 12)
	card.add_child(row)

	var name_lbl := Label.new()
	name_lbl.text = title_txt
	name_lbl.custom_minimum_size = Vector2(68, 0)
	name_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(name_lbl, 15, UITheme.TEXT_MAIN, 900, 1)
	row.add_child(name_lbl)

	var slider := HSlider.new()
	slider.min_value = 0.0
	slider.max_value = 100.0
	slider.step = 5.0
	slider.value = roundf(vol_val * 100.0) if is_enabled else 0.0
	slider.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	slider.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	slider.custom_minimum_size = Vector2(96, 40)
	UITheme.style_slider(slider)
	row.add_child(slider)

	var mute_btn := Button.new()
	mute_btn.custom_minimum_size = Vector2(54, 48)
	mute_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	mute_btn.text = ""
	mute_btn.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	mute_btn.expand_icon = false
	_apply_audio_mute_btn_style(mute_btn, is_enabled)
	mute_btn.pressed.connect(func():
		on_toggle.call(not is_enabled)
	)
	row.add_child(mute_btn)

	slider.value_changed.connect(func(v: float):
		var on_now: bool = v > 0.5
		_apply_audio_mute_btn_style(mute_btn, on_now)
		on_vol_changed.call(clampf(v / 100.0, 0.0, 1.0))
	)
	return card

static func _apply_audio_mute_btn_style(btn: Button, is_on: bool) -> void:
	btn.tooltip_text = "Mute" if is_on else "Unmute"
	btn.icon = UITheme.get_button_icon("sound_on" if is_on else "sound_off", 22, UITheme.TEXT_INK if is_on else UITheme.TEXT_SECONDARY)
	UITheme.style_toggle_button(btn, is_on, 13, true)
	btn.add_theme_color_override("icon_normal_color", UITheme.TEXT_INK if is_on else UITheme.TEXT_SECONDARY)
	btn.add_theme_color_override("icon_hover_color", UITheme.TEXT_INK if is_on else UITheme.TEXT_MAIN)
	btn.add_theme_color_override("icon_pressed_color", UITheme.TEXT_INK if is_on else UITheme.TEXT_MAIN)

static func _build_toggle_tile(
	title_txt: String,
	active: bool,
	min_h: float,
	on_pressed: Callable
) -> Button:
	var btn := Button.new()
	btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	btn.custom_minimum_size = Vector2(0, min_h)
	btn.alignment = HORIZONTAL_ALIGNMENT_CENTER
	var state_badge: String = "● ON" if active else "○ OFF"
	btn.text = "%s\n%s" % [title_txt, state_badge]
	if active:
		UITheme.style_state_button(btn, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.TEXT_INK, UITheme.BG_DARKEST, 3, 14, 900, 5, 4)
	else:
		UITheme.style_state_button(btn, UITheme.BG_DARKEST, UITheme.SURFACE_HOVER, UITheme.TEXT_SECONDARY, UITheme.HAIRLINE_LIGHT, 2, 14, 800, 5, 2)
	btn.pressed.connect(on_pressed)
	return btn
