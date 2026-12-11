extends Control

## Native Android Landscape Main Menu for UNSTABLE.
## Features UNSTABLE's signature dark-purple neon violet/magenta pixel-art aesthetic,
## interactive 100-door Road Map (10 Worlds), 5-character selector,
## Settings (SFX, Vibration, Swap Controls, Reset All Levels),
## Android display cutout safe-area adaptation, and pause/resume lifecycle.

const COL_OCHRE := Color("#9359E8")
const COL_ESPRESSO := Color("#160A29")
const COL_ESPRESSO_LIGHT := Color("#261245")
const COL_CREAM := Color("#F5F3FF")
const COL_GOLD := Color("#FACC15")
const COL_GOLD_PRESSED := Color("#EAB308")
const COL_MAGENTA := Color("#E879F9")
const COL_DANGER := Color("#DC2626")
const COL_LOCKED := Color("#120920")
const COL_CLEARED := Color("#15803D")

@onready var safe_margin: MarginContainer = $SafeAreaMargin
@onready var status_badge: Label = $SafeAreaMargin/RootVBox/TopBar/StatusBadge
@onready var exit_button: Button = $SafeAreaMargin/RootVBox/TopBar/ExitButton
@onready var character_chip: Label = $SafeAreaMargin/RootVBox/CenterHBox/BrandColumn/CharacterChip
@onready var play_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/MenuButtons/PlayButton
@onready var roadmap_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/MenuButtons/RoadMapButton
@onready var characters_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/MenuButtons/SecondaryRow/CharactersButton
@onready var settings_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/MenuButtons/SecondaryRow/SettingsButton
@onready var progress_label: Label = $SafeAreaMargin/RootVBox/BottomBar/ProgressLabel

@onready var modal_backdrop: ColorRect = $ModalBackdrop
@onready var modal_margin: MarginContainer = $ModalBackdrop/ModalMargin
@onready var modal_panel: PanelContainer = $ModalBackdrop/ModalMargin/ModalPanel
@onready var modal_title: Label = $ModalBackdrop/ModalMargin/ModalPanel/ModalVBox/ModalHeader/ModalTitle
@onready var close_modal_button: Button = $ModalBackdrop/ModalMargin/ModalPanel/ModalVBox/ModalHeader/CloseModalButton
@onready var modal_content: VBoxContainer = $ModalBackdrop/ModalMargin/ModalPanel/ModalVBox/ModalContent

var _active_modal: String = ""
var _selected_world_index: int = 0
var _confirming_reset: bool = false

func _ready() -> void:
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
	get_window().mode = Window.MODE_FULLSCREEN
	_apply_level_devil_theme()
	_apply_android_safe_area()
	get_tree().root.size_changed.connect(_apply_android_safe_area)
	if ProgressManager.has_signal("progress_updated"):
		ProgressManager.progress_updated.connect(_refresh_labels)
	_refresh_labels()

func _notification(what: int) -> void:
	match what:
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT:
			SaveManager.save_game()
		NOTIFICATION_APPLICATION_RESUMED:
			DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
			get_window().mode = Window.MODE_FULLSCREEN
			_apply_android_safe_area()
			_refresh_labels()
		NOTIFICATION_WM_GO_BACK_REQUEST:
			if modal_backdrop.visible:
				_on_close_modal_pressed()
			else:
				_on_exit_pressed()

func _make_box(bg: Color, border: Color, border_w: int = 6, pad_x: int = 24, pad_y: int = 14) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(border_w)
	sb.set_content_margin_all(pad_y)
	sb.content_margin_left = pad_x
	sb.content_margin_right = pad_x
	sb.shadow_color = COL_ESPRESSO
	sb.shadow_size = 0
	sb.shadow_offset = Vector2(6, 6)
	return sb

func _style_button(btn: Button, bg: Color, hover_bg: Color, fg: Color, border: Color = COL_ESPRESSO) -> void:
	btn.add_theme_stylebox_override("normal", _make_box(bg, border))
	btn.add_theme_stylebox_override("hover", _make_box(hover_bg, border))
	btn.add_theme_stylebox_override("pressed", _make_box(hover_bg.darkened(0.12), border))
	btn.add_theme_stylebox_override("focus", _make_box(hover_bg, COL_GOLD))
	btn.add_theme_stylebox_override("disabled", _make_box(COL_LOCKED, COL_ESPRESSO))
	btn.add_theme_color_override("font_color", fg)
	btn.add_theme_color_override("font_hover_color", fg)
	btn.add_theme_color_override("font_pressed_color", fg)
	btn.add_theme_color_override("font_disabled_color", Color(0.52, 0.44, 0.36, 1.0))

func _apply_level_devil_theme() -> void:
	_style_button(play_button, COL_GOLD, COL_GOLD_PRESSED, COL_ESPRESSO, COL_MAGENTA)
	_style_button(roadmap_button, COL_ESPRESSO_LIGHT, COL_OCHRE, COL_CREAM, COL_OCHRE)
	_style_button(characters_button, COL_ESPRESSO_LIGHT, COL_OCHRE, COL_CREAM, COL_OCHRE)
	_style_button(settings_button, COL_ESPRESSO_LIGHT, COL_OCHRE, COL_CREAM, COL_OCHRE)
	_style_button(exit_button, COL_DANGER, COL_DANGER.lightened(0.1), COL_CREAM, COL_MAGENTA)
	_style_button(close_modal_button, COL_DANGER, COL_DANGER.lightened(0.1), COL_CREAM, COL_MAGENTA)
	modal_panel.add_theme_stylebox_override("panel", _make_box(COL_ESPRESSO, COL_OCHRE, 6, 36, 28))

func _apply_android_safe_area() -> void:
	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var screen_size: Vector2i = DisplayServer.screen_get_size()
	if screen_size.x <= 0 or screen_size.y <= 0:
		return
	var vp_size: Vector2 = get_viewport_rect().size
	var scale_x: float = vp_size.x / float(screen_size.x)
	var scale_y: float = vp_size.y / float(screen_size.y)
	var left_pad: int = maxi(48, int(round(safe_rect.position.x * scale_x)))
	var top_pad: int = maxi(40, int(round(safe_rect.position.y * scale_y)))
	var right_pad: int = maxi(48, int(round((screen_size.x - safe_rect.end.x) * scale_x)))
	var bottom_pad: int = maxi(40, int(round((screen_size.y - safe_rect.end.y) * scale_y)))

	for margin in [safe_margin, modal_margin]:
		if margin != null:
			margin.add_theme_constant_override("margin_left", left_pad)
			margin.add_theme_constant_override("margin_top", top_pad)
			margin.add_theme_constant_override("margin_right", right_pad)
			margin.add_theme_constant_override("margin_bottom", bottom_pad)

func _refresh_labels() -> void:
	var total: int = LevelDatabase.get_level_count()
	var done: int = ProgressManager.get_total_completed_count()
	var next_id: String = ProgressManager.get_recommended_level_id()
	var next_lvl: Dictionary = LevelDatabase.get_level_by_id(next_id)
	var tag: String = String(next_lvl.get("ruleCardText", "1-1"))

	play_button.text = "PLAY (%s)" % tag
	status_badge.text = "DOORS CLEARED: %d / %d" % [done, total]
	progress_label.text = "10 WORLDS · %d DOORS · OFFLINE ANDROID" % total

	var char_name: String = "NIKO"
	for c in LevelDatabase.characters:
		if String(c.get("id", "")) == ProgressManager.selected_character_id:
			char_name = String(c.get("name", "Niko")).to_upper()
			break
	character_chip.text = "RUNNER: %s" % char_name

func _launch_level(level_id: String) -> void:
	ProgressManager.current_level_id = level_id
	AudioManager.play_sfx("switch")
	get_tree().change_scene_to_file("res://scenes/levels/GameRoom.tscn")

func _on_play_pressed() -> void:
	_launch_level(ProgressManager.get_recommended_level_id())

func _on_roadmap_pressed() -> void:
	AudioManager.play_sfx("switch")
	var rec_lvl: Dictionary = LevelDatabase.get_level_by_id(ProgressManager.get_recommended_level_id())
	var lvl_num: int = int(rec_lvl.get("number", 1))
	_selected_world_index = clampi(int((lvl_num - 1) / 10), 0, maxi(0, LevelDatabase.worlds.size() - 1))
	_open_modal("roadmap", "ROAD MAP — 100 DOORS")

func _on_characters_pressed() -> void:
	AudioManager.play_sfx("switch")
	_open_modal("characters", "PLAYABLE CHARACTERS")

func _on_settings_pressed() -> void:
	AudioManager.play_sfx("switch")
	_confirming_reset = false
	_open_modal("settings", "SETTINGS")

func _on_close_modal_pressed() -> void:
	AudioManager.play_sfx("switch")
	_active_modal = ""
	_confirming_reset = false
	modal_backdrop.visible = false

func _on_exit_pressed() -> void:
	SaveManager.save_game()
	get_tree().quit()

func _open_modal(kind: String, title_text: String) -> void:
	_active_modal = kind
	modal_title.text = title_text
	modal_backdrop.visible = true
	_rebuild_modal_content()

func _clear_modal_content() -> void:
	for child in modal_content.get_children():
		child.queue_free()

func _rebuild_modal_content() -> void:
	_clear_modal_content()
	match _active_modal:
		"roadmap":
			_build_roadmap_ui()
		"characters":
			_build_characters_ui()
		"settings":
			_build_settings_ui()

func _build_roadmap_ui() -> void:
	var worlds: Array = LevelDatabase.worlds
	if worlds.is_empty():
		var empty_lbl := Label.new()
		empty_lbl.text = "No worlds loaded from res://data/levels_100.json."
		modal_content.add_child(empty_lbl)
		return

	# Row of 10 World tabs (W1..W10)
	var tabs_row := HBoxContainer.new()
	tabs_row.add_theme_constant_override("separation", 12)
	tabs_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_content.add_child(tabs_row)

	for i in range(worlds.size()):
		var w_btn := Button.new()
		w_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		w_btn.custom_minimum_size = Vector2(0, 72)
		w_btn.add_theme_font_size_override("font_size", 28)
		w_btn.text = "W%d" % (i + 1)
		if i == _selected_world_index:
			_style_button(w_btn, COL_GOLD, COL_GOLD_PRESSED, COL_ESPRESSO, COL_CREAM)
		else:
			_style_button(w_btn, COL_ESPRESSO_LIGHT, COL_OCHRE, COL_CREAM, COL_ESPRESSO)
		var captured_i := i
		w_btn.pressed.connect(func():
			AudioManager.play_sfx("switch")
			_selected_world_index = captured_i
			_rebuild_modal_content()
		)
		tabs_row.add_child(w_btn)

	# Selected World Header
	var world_dict: Dictionary = worlds[_selected_world_index]
	var w_num: int = int(world_dict.get("number", _selected_world_index + 1))
	var w_done: int = ProgressManager.get_world_completed_count(w_num)
	var header_lbl := Label.new()
	header_lbl.add_theme_color_override("font_color", COL_CREAM)
	header_lbl.add_theme_font_size_override("font_size", 34)
	header_lbl.text = "WORLD %d: %s  (%d / 10 CLEARED)" % [
		w_num,
		String(world_dict.get("title", "")).to_upper(),
		w_done
	]
	modal_content.add_child(header_lbl)

	# 5x2 Grid of 10 Doors in this World
	var grid := GridContainer.new()
	grid.columns = 5
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 20)
	grid.add_theme_constant_override("v_separation", 20)
	modal_content.add_child(grid)

	var level_ids: Array = world_dict.get("levelIds", [])
	for j in range(level_ids.size()):
		var lvl_id: String = String(level_ids[j])
		var unlocked: bool = ProgressManager.is_level_unlocked(lvl_id)
		var cleared: bool = ProgressManager.is_level_completed(lvl_id)
		var lvl_dict: Dictionary = LevelDatabase.get_level_by_id(lvl_id)
		var code: String = String(lvl_dict.get("ruleCardText", "%d-%d" % [w_num, j + 1]))

		var d_btn := Button.new()
		d_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		d_btn.size_flags_vertical = Control.SIZE_EXPAND_FILL
		d_btn.add_theme_font_size_override("font_size", 32)
		if cleared:
			d_btn.text = "%s\nCLEARED" % code
			_style_button(d_btn, COL_CLEARED, COL_CLEARED.lightened(0.1), COL_CREAM, COL_GOLD)
		elif unlocked:
			d_btn.text = "%s\nOPEN" % code
			_style_button(d_btn, COL_OCHRE, COL_GOLD, COL_ESPRESSO, COL_GOLD)
		else:
			d_btn.text = "%s\nLOCKED" % code
			d_btn.disabled = true
			_style_button(d_btn, COL_LOCKED, COL_LOCKED, COL_CREAM)

		var captured_id := lvl_id
		d_btn.pressed.connect(func():
			_launch_level(captured_id)
		)
		grid.add_child(d_btn)

func _build_characters_ui() -> void:
	var row := HBoxContainer.new()
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	row.add_theme_constant_override("separation", 20)
	modal_content.add_child(row)

	for c_raw in LevelDatabase.characters:
		var c: Dictionary = c_raw
		var cid: String = String(c.get("id", ""))
		var unlocked: bool = cid in ProgressManager.unlocked_character_ids
		var selected: bool = cid == ProgressManager.selected_character_id

		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.size_flags_vertical = Control.SIZE_EXPAND_FILL
		card.add_theme_stylebox_override(
			"panel",
			_make_box(COL_ESPRESSO_LIGHT, COL_GOLD if selected else COL_OCHRE, 5, 18, 18)
		)

		var vbox := VBoxContainer.new()
		vbox.add_theme_constant_override("separation", 16)
		vbox.alignment = BoxContainer.ALIGNMENT_CENTER
		card.add_child(vbox)

		var portrait := Control.new()
		portrait.custom_minimum_size = Vector2(88, 96)
		portrait.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		var captured_id_for_draw := cid
		portrait.draw.connect(func():
			_draw_character_portrait(portrait, captured_id_for_draw)
		)
		vbox.add_child(portrait)
		portrait.queue_redraw()

		var name_lbl := Label.new()
		name_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		name_lbl.add_theme_font_size_override("font_size", 32)
		name_lbl.add_theme_color_override("font_color", COL_GOLD if selected else COL_CREAM)
		name_lbl.text = String(c.get("name", "Runner")).to_upper()
		vbox.add_child(name_lbl)

		var req_lbl := Label.new()
		req_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		req_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		req_lbl.add_theme_font_size_override("font_size", 22)
		req_lbl.add_theme_color_override("font_color", COL_OCHRE)
		req_lbl.text = String(c.get("unlockRequirementText", "Unlocked"))
		vbox.add_child(req_lbl)

		var sel_btn := Button.new()
		sel_btn.custom_minimum_size = Vector2(0, 72)
		sel_btn.add_theme_font_size_override("font_size", 26)
		if selected:
			sel_btn.text = "ACTIVE"
			_style_button(sel_btn, COL_GOLD, COL_GOLD, COL_ESPRESSO)
		elif unlocked:
			sel_btn.text = "SELECT"
			_style_button(sel_btn, COL_OCHRE, COL_GOLD, COL_ESPRESSO)
		else:
			sel_btn.text = "LOCKED"
			sel_btn.disabled = true
			_style_button(sel_btn, COL_LOCKED, COL_LOCKED, COL_CREAM)

		var captured_cid := cid
		sel_btn.pressed.connect(func():
			if ProgressManager.select_character(captured_cid):
				AudioManager.play_sfx("switch")
				_refresh_labels()
				_rebuild_modal_content()
		)
		vbox.add_child(sel_btn)
		row.add_child(card)

func _build_settings_ui() -> void:
	var sfx_on: bool = SettingsManager.sfx_volume > 0.05
	var vib_on: bool = SettingsManager.vibration_enabled
	var swap_on: bool = SettingsManager.swap_controls

	var list := VBoxContainer.new()
	list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	list.size_flags_vertical = Control.SIZE_EXPAND_FILL
	list.add_theme_constant_override("separation", 28)
	list.alignment = BoxContainer.ALIGNMENT_CENTER
	modal_content.add_child(list)

	# Row 1: SFX & Vibration
	var toggles_row := HBoxContainer.new()
	toggles_row.add_theme_constant_override("separation", 28)
	toggles_row.alignment = BoxContainer.ALIGNMENT_CENTER
	list.add_child(toggles_row)

	var sfx_btn := Button.new()
	sfx_btn.custom_minimum_size = Vector2(480, 92)
	sfx_btn.add_theme_font_size_override("font_size", 32)
	sfx_btn.text = "SFX: ON" if sfx_on else "SFX: OFF"
	_style_button(sfx_btn, COL_OCHRE if sfx_on else COL_ESPRESSO_LIGHT, COL_GOLD, COL_ESPRESSO if sfx_on else COL_CREAM)
	sfx_btn.pressed.connect(func():
		var s: Dictionary = SettingsManager.to_dictionary()
		var next_vol: float = 0.0 if SettingsManager.sfx_volume > 0.05 else 0.9
		s["sfx_volume"] = next_vol
		SettingsManager.apply_settings(s, true)
		if next_vol > 0.0:
			AudioManager.play_sfx("switch")
		_rebuild_modal_content()
	)
	toggles_row.add_child(sfx_btn)

	var vib_btn := Button.new()
	vib_btn.custom_minimum_size = Vector2(480, 92)
	vib_btn.add_theme_font_size_override("font_size", 32)
	vib_btn.text = "VIBRATION: ON" if vib_on else "VIBRATION: OFF"
	_style_button(vib_btn, COL_OCHRE if vib_on else COL_ESPRESSO_LIGHT, COL_GOLD, COL_ESPRESSO if vib_on else COL_CREAM)
	vib_btn.pressed.connect(func():
		var s: Dictionary = SettingsManager.to_dictionary()
		s["vibration_enabled"] = not SettingsManager.vibration_enabled
		SettingsManager.apply_settings(s, true)
		AudioManager.play_sfx("switch")
		_rebuild_modal_content()
	)
	toggles_row.add_child(vib_btn)

	# Row 2: Swap Touch Controls (Left/Right handed Android layout)
	var swap_btn := Button.new()
	swap_btn.custom_minimum_size = Vector2(988, 92)
	swap_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	swap_btn.add_theme_font_size_override("font_size", 30)
	swap_btn.text = "TOUCH CONTROLS: SWAPPED (JUMP LEFT)" if swap_on else "TOUCH CONTROLS: STANDARD (JUMP RIGHT)"
	_style_button(swap_btn, COL_ESPRESSO_LIGHT, COL_OCHRE, COL_CREAM)
	swap_btn.pressed.connect(func():
		var s: Dictionary = SettingsManager.to_dictionary()
		s["swap_controls"] = not SettingsManager.swap_controls
		SettingsManager.apply_settings(s, true)
		AudioManager.play_sfx("switch")
		_rebuild_modal_content()
	)
	list.add_child(swap_btn)

	# Row 3: Reset All Levels (exclusively inside Settings, 2-step confirmation)
	var reset_btn := Button.new()
	reset_btn.custom_minimum_size = Vector2(988, 92)
	reset_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	reset_btn.add_theme_font_size_override("font_size", 30)
	if _confirming_reset:
		reset_btn.text = "TAP AGAIN TO CONFIRM: RESET ALL 100 LEVELS"
		_style_button(reset_btn, COL_DANGER, COL_DANGER.lightened(0.1), COL_CREAM, COL_GOLD)
	else:
		reset_btn.text = "RESET ALL LEVELS (LOCK DOORS 2–100)"
		_style_button(reset_btn, COL_DANGER.darkened(0.2), COL_DANGER, COL_CREAM)
	reset_btn.pressed.connect(func():
		if not _confirming_reset:
			_confirming_reset = true
			AudioManager.play_sfx("trap_activate")
			_rebuild_modal_content()
		else:
			ProgressManager.reset_all_progress()
			_confirming_reset = false
			AudioManager.play_sfx("player_death")
			_refresh_labels()
			_rebuild_modal_content()
	)
	list.add_child(reset_btn)

func _draw_character_portrait(ctrl: Control, char_id: String) -> void:
	ctrl.draw_rect(Rect2(0.0, 0.0, 88.0, 96.0), Color("#1A102B"))
	ctrl.draw_rect(Rect2(0.0, 0.0, 88.0, 96.0), COL_OCHRE, false, 3.0)
	var scale_f: float = 3.0
	ctrl.draw_set_transform(Vector2(20.0, 20.0), 0.0, Vector2(scale_f, scale_f))
	CharacterSpriteDrawer.draw_character(ctrl, char_id, 0.0, 0.0, 16.0, 22.0, 1, 0.0, false, true)
	ctrl.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
