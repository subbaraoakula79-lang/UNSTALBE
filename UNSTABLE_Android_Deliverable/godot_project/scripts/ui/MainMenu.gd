extends Control

## Official Gameplay 2.0 Native Android Landscape Main Menu for UNSTABLE.
## Matches the reference visual identity:
## Deep twilight navy (#06152B / #092441 / #103454), cyan (#20DDF5),
## primary yellow (#FFD21C), lime green (#78E83E), coral/orange (#FF633F), soft white (#F4F8FF).
## Zero purple, zero key references, integrated ControlEditor launcher from Settings.

@onready var safe_margin: MarginContainer = $SafeAreaMargin
@onready var status_badge: Label = $SafeAreaMargin/RootVBox/BottomBar/StatusBadge
@onready var progress_bar: ProgressBar = $SafeAreaMargin/RootVBox/BottomBar/ProgressBar
@onready var title_label: Label = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/TitleBlock/TitleLabel
@onready var tagline_label: Label = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/TitleBlock/TaglineLabel
@onready var play_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/PlayButton
@onready var roadmap_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/RoadMapButton
@onready var characters_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/CharactersButton
@onready var settings_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SettingsButton
@onready var runner_preview: Control = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/RunnerPreview
@onready var character_chip: Label = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/ShowcaseCaption/CharacterChip
@onready var world_status_label: Label = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/ShowcaseCaption/WorldStatusLabel
@onready var progress_label: Label = $SafeAreaMargin/RootVBox/BottomBar/ProgressLabel

@onready var modal_backdrop: ColorRect = $ModalBackdrop
@onready var modal_margin: MarginContainer = $ModalBackdrop/ModalMargin
@onready var modal_panel: PanelContainer = $ModalBackdrop/ModalMargin/ModalPanel
@onready var modal_title: Label = $ModalBackdrop/ModalMargin/ModalPanel/ModalVBox/ModalHeader/ModalTitle
@onready var close_modal_button: Button = $ModalBackdrop/ModalMargin/ModalPanel/ModalVBox/ModalHeader/CloseModalButton
@onready var modal_content: VBoxContainer = $ModalBackdrop/ModalMargin/ModalPanel/ModalVBox/ModalContent
@onready var fade_overlay: ColorRect = $FadeOverlay

var _active_modal: String = ""
var _selected_world_index: int = 0
var _confirming_reset: bool = false
var _bg_time: float = 0.0
var _is_transitioning: bool = false
var _dust: Array[Dictionary] = []
var _character_portraits: Array[Control] = []
var _selection_pulse_id: String = ""
var _selection_pulse_timer: float = 0.0
var _control_editor: ControlEditor = null

func _ready() -> void:
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
	get_window().mode = Window.MODE_FULLSCREEN
	_init_ambient_dust()
	_apply_reference_theme()
	_setup_control_editor()
	_apply_android_safe_area()
	get_tree().root.size_changed.connect(_apply_android_safe_area)
	if ProgressManager.has_signal("progress_updated"):
		ProgressManager.progress_updated.connect(_refresh_labels)
	runner_preview.draw.connect(_draw_hero_showcase)
	_refresh_labels()
	_play_intro_fade()

func _setup_control_editor() -> void:
	_control_editor = ControlEditor.new()
	_control_editor.visible = false
	_control_editor.z_index = 40
	add_child(_control_editor)
	_control_editor.editor_saved.connect(func(_s: Dictionary):
		if _active_modal == "settings":
			_rebuild_modal_content()
	)
	_control_editor.editor_closed.connect(func():
		if _active_modal == "settings":
			_rebuild_modal_content()
	)

func _init_ambient_dust() -> void:
	_dust.clear()
	for i in range(20):
		var seed_f: float = float(i + 1) * 1.6180339
		_dust.append({
			"nx": fposmod(seed_f * 0.71, 1.0),
			"ny": fposmod(seed_f * 0.37, 1.0),
			"spd": 0.006 + fposmod(seed_f * 0.13, 0.012),
			"size": 2.0 + float(i % 2) * 1.5
		})

func _process(delta: float) -> void:
	var dt: float = minf(delta, 0.05)
	if _selection_pulse_timer > 0.0:
		_selection_pulse_timer = maxf(0.0, _selection_pulse_timer - dt)
		if _active_modal == "characters":
			for p in _character_portraits:
				if is_instance_valid(p):
					p.queue_redraw()
	if not SettingsManager.reduced_motion:
		_bg_time += dt
		queue_redraw()
		if is_instance_valid(runner_preview):
			runner_preview.queue_redraw()
		if _active_modal == "characters":
			for p in _character_portraits:
				if is_instance_valid(p):
					p.queue_redraw()

func _draw() -> void:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return

	# Sun-Baked Vault: warm ochre/sandstone flat chamber backdrop tinted subtly by active world
	var rec_lvl_bg: Dictionary = LevelDatabase.get_level_by_id(ProgressManager.get_recommended_level_id())
	var rec_num_bg: int = int(rec_lvl_bg.get("number", 1))
	var active_w_bg: int = clampi(int((rec_num_bg - 1) / 5) + 1, 1, 4)
	var bg_top_c: Color = UITheme.get_world_sandstone_top(active_w_bg)
	var bg_bot_c: Color = UITheme.get_world_sandstone_bot(active_w_bg)
	var bands: int = 8
	for b in range(bands):
		var t: float = float(b) / float(bands - 1)
		var y0: float = (float(b) / float(bands)) * vp.y
		var bh: float = vp.y / float(bands) + 2.0
		draw_rect(Rect2(0.0, y0, vp.x, bh), bg_top_c.lerp(bg_bot_c, t))

	# Subtle crisp sandstone pixel-stone grid lines
	var grid_col := Color(0.137, 0.082, 0.047, 0.08)
	var cell: float = maxf(28.0, roundf(vp.y * 0.045))
	var gx: float = cell
	while gx < vp.x:
		draw_line(Vector2(gx, 0.0), Vector2(gx, vp.y), grid_col, 1.0)
		gx += cell
	var gy: float = cell
	while gy < vp.y:
		draw_line(Vector2(0.0, gy), Vector2(vp.x, gy), grid_col, 1.0)
		gy += cell

	# Thick solid espresso vault perimeter framing (ceiling, floor, left & right walls)
	var wall_h_top: float = roundf(vp.y * 0.028)
	var wall_h_bot: float = roundf(vp.y * 0.036)
	var wall_w_side: float = roundf(vp.x * 0.018)
	draw_rect(Rect2(0.0, 0.0, vp.x, wall_h_top), UITheme.BG_SECONDARY)
	draw_rect(Rect2(0.0, wall_h_top - 3.0, vp.x, 3.0), UITheme.BG_PRIMARY)
	draw_rect(Rect2(0.0, vp.y - wall_h_bot, vp.x, wall_h_bot), UITheme.BG_SECONDARY)
	draw_rect(Rect2(0.0, vp.y - wall_h_bot, vp.x, 3.0), UITheme.BG_PRIMARY)
	draw_rect(Rect2(0.0, 0.0, wall_w_side, vp.y), UITheme.BG_SECONDARY)
	draw_rect(Rect2(wall_w_side - 3.0, 0.0, 3.0, vp.y), UITheme.BG_PRIMARY)
	draw_rect(Rect2(vp.x - wall_w_side, 0.0, wall_w_side, vp.y), UITheme.BG_SECONDARY)
	draw_rect(Rect2(vp.x - wall_w_side, 0.0, 3.0, vp.y), UITheme.BG_PRIMARY)

	# Stepped espresso corner blocks along bottom floor (iconic Level Devil chamber silhouette)
	var step_l_w: float = roundf(vp.x * 0.075)
	var step_l_h: float = roundf(vp.y * 0.065)
	draw_rect(Rect2(wall_w_side, vp.y - wall_h_bot - step_l_h, step_l_w, step_l_h), UITheme.BG_SECONDARY)
	draw_rect(Rect2(wall_w_side, vp.y - wall_h_bot - step_l_h, step_l_w, 3.0), UITheme.BG_PRIMARY)
	draw_rect(Rect2(wall_w_side + step_l_w - 3.0, vp.y - wall_h_bot - step_l_h, 3.0, step_l_h), UITheme.BG_PRIMARY)

	var step_r_w: float = roundf(vp.x * 0.085)
	var step_r_h: float = roundf(vp.y * 0.095)
	draw_rect(Rect2(vp.x - wall_w_side - step_r_w, vp.y - wall_h_bot - step_r_h, step_r_w, step_r_h), UITheme.BG_SECONDARY)
	draw_rect(Rect2(vp.x - wall_w_side - step_r_w, vp.y - wall_h_bot - step_r_h, step_r_w, 3.0), UITheme.BG_PRIMARY)
	draw_rect(Rect2(vp.x - wall_w_side - step_r_w, vp.y - wall_h_bot - step_r_h, 3.0, step_r_h), UITheme.BG_PRIMARY)

	# Subtle warm sandstone dust motes (very light, never distracting)
	for i in range(_dust.size()):
		var d: Dictionary = _dust[i]
		var mx: float = float(d["nx"]) * vp.x
		var my: float = fposmod(float(d["ny"]) - _bg_time * float(d["spd"]), 1.0) * vp.y
		var sz: float = float(d["size"])
		var alpha: float = 0.14 + 0.08 * sin(_bg_time * 1.4 + mx * 0.01)
		var base_c: Color = UITheme.TEXT_MAIN if (i % 2 == 0) else UITheme.BG_SECONDARY
		draw_rect(Rect2(roundf(mx), roundf(my), sz, sz), Color(base_c.r, base_c.g, base_c.b, alpha))

func _play_intro_fade() -> void:
	if SettingsManager.reduced_motion or DisplayServer.get_name() == "headless":
		fade_overlay.visible = false
		return
	fade_overlay.visible = true
	fade_overlay.color = Color(UITheme.BG_PRIMARY.r, UITheme.BG_PRIMARY.g, UITheme.BG_PRIMARY.b, 1.0)
	var tw := create_tween()
	tw.tween_property(fade_overlay, "color:a", 0.0, 0.18)
	tw.finished.connect(func():
		if is_instance_valid(fade_overlay):
			fade_overlay.visible = false
	)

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
			if _control_editor != null and _control_editor.visible:
				_control_editor.cancel_and_close()
			elif modal_backdrop.visible:
				_on_close_modal_pressed()

func _apply_reference_theme() -> void:
	UITheme.apply_label(title_label, 88, UITheme.TEXT_MAIN, 800, 4)
	title_label.add_theme_color_override("font_shadow_color", UITheme.BG_PRIMARY)
	title_label.add_theme_constant_override("shadow_offset_x", 6)
	title_label.add_theme_constant_override("shadow_offset_y", 6)
	title_label.add_theme_color_override("font_outline_color", UITheme.BG_SECONDARY)
	title_label.add_theme_constant_override("outline_size", 6)

	UITheme.apply_label(tagline_label, 22, UITheme.BG_SECONDARY, 700, 3)
	UITheme.apply_label(status_badge, 21, UITheme.BG_PRIMARY, 800, 1)
	UITheme.apply_label(character_chip, 20, UITheme.BG_PRIMARY, 800, 1)
	UITheme.apply_label(world_status_label, 19, UITheme.BG_SECONDARY, 700, 1)
	UITheme.apply_label(progress_label, 18, UITheme.BG_SECONDARY, 600, 0)
	UITheme.apply_label(modal_title, 34, UITheme.TEXT_MAIN, 700, 2)

	UITheme.style_primary_button(play_button, 30)
	UITheme.style_secondary_button(roadmap_button, 23, UITheme.BG_PRIMARY)
	UITheme.style_secondary_button(characters_button, 23, UITheme.BG_PRIMARY)
	UITheme.style_secondary_button(settings_button, 23, UITheme.BG_PRIMARY)
	UITheme.style_ghost_button(close_modal_button, 20)

	UITheme.style_panel(modal_panel, UITheme.BG_SECONDARY, UITheme.BG_PRIMARY, 3, 32, 24, 4)

	var pb_bg := UITheme.make_stylebox(UITheme.BG_SECONDARY, UITheme.BG_PRIMARY, 2, 0, 0, 2, 0)
	var pb_fill := UITheme.make_stylebox(UITheme.ACCENT_YELLOW, Color(0, 0, 0, 0), 0, 0, 0, 2, 0)
	progress_bar.add_theme_stylebox_override("background", pb_bg)
	progress_bar.add_theme_stylebox_override("fill", pb_fill)

func _apply_android_safe_area() -> void:
	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var screen_size: Vector2i = DisplayServer.screen_get_size()
	if screen_size.x <= 0 or screen_size.y <= 0:
		return
	var vp_size: Vector2 = get_viewport_rect().size
	var scale_x: float = vp_size.x / float(screen_size.x)
	var scale_y: float = vp_size.y / float(screen_size.y)
	var left_pad: int = maxi(68, int(round(safe_rect.position.x * scale_x)))
	var top_pad: int = maxi(38, int(round(safe_rect.position.y * scale_y)))
	var right_pad: int = maxi(68, int(round((screen_size.x - safe_rect.end.x) * scale_x)))
	var bottom_pad: int = maxi(38, int(round((screen_size.y - safe_rect.end.y) * scale_y)))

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
	var next_num: int = int(next_lvl.get("number", 1))
	var cur_world_num: int = clampi(int((next_num - 1) / 5) + 1, 1, 4)
	var cur_lvl_in_world: int = ((next_num - 1) % 5) + 1

	play_button.text = "▶   PLAY"
	status_badge.text = "★  DOORS CLEARED: %02d / %d" % [done, total]
	progress_bar.max_value = float(maxi(1, total))
	progress_bar.value = float(done)
	world_status_label.text = "WORLD %d  -  LEVEL %d" % [cur_world_num, cur_lvl_in_world]
	progress_label.text = "4 Worlds  ·  %d Doors  ·  Offline Save" % total

	var char_name: String = "NIKO"
	for c in LevelDatabase.characters:
		if String(c.get("id", "")) == ProgressManager.selected_character_id:
			char_name = String(c.get("name", "Niko")).to_upper()
			break
	character_chip.text = "RUNNER: %s" % char_name
	if is_instance_valid(runner_preview):
		runner_preview.queue_redraw()

func _draw_hero_showcase() -> void:
	var sz: Vector2 = runner_preview.size
	if sz.x <= 1.0 or sz.y <= 1.0:
		return

	# Sun-Baked Vault: framed geometric sandstone diorama with espresso ledge, crimson spikes, runner & golden doorway
	var box_rect := Rect2(8.0, 12.0, sz.x - 16.0, sz.y - 24.0)
	# Crisp 4px hard espresso drop shadow
	runner_preview.draw_rect(Rect2(box_rect.position + Vector2(6.0, 6.0), box_rect.size), UITheme.BG_PRIMARY)
	runner_preview.draw_rect(box_rect, UITheme.BG_SANDSTONE)
	runner_preview.draw_rect(box_rect, UITheme.BG_PRIMARY, false, 4.0)

	# Espresso floor slab with deceptive gap in center
	var floor_y: float = box_rect.end.y - 54.0
	var gap_x: float = box_rect.position.x + box_rect.size.x * 0.44
	var gap_w: float = 54.0
	runner_preview.draw_rect(Rect2(box_rect.position.x + 2.0, floor_y, gap_x - box_rect.position.x - 2.0, 52.0), UITheme.BG_SECONDARY)
	runner_preview.draw_rect(Rect2(gap_x + gap_w, floor_y, box_rect.end.x - (gap_x + gap_w) - 2.0, 52.0), UITheme.BG_SECONDARY)
	# Subtle stone top rim on espresso blocks
	runner_preview.draw_rect(Rect2(box_rect.position.x + 2.0, floor_y, gap_x - box_rect.position.x - 2.0, 4.0), UITheme.SURFACE)
	runner_preview.draw_rect(Rect2(gap_x + gap_w, floor_y, box_rect.end.x - (gap_x + gap_w) - 2.0, 4.0), UITheme.SURFACE)

	# Sharp crimson hazard spikes peeking inside the deceptive pit
	for s_i in range(3):
		var sx: float = gap_x + 4.0 + float(s_i) * 16.0
		var sy: float = box_rect.end.y - 4.0
		runner_preview.draw_colored_polygon(
			PackedVector2Array([Vector2(sx, sy), Vector2(sx + 7.0, sy - 26.0), Vector2(sx + 14.0, sy)]),
			UITheme.DANGER
		)
		runner_preview.draw_colored_polygon(
			PackedVector2Array([Vector2(sx + 4.0, sy - 10.0), Vector2(sx + 7.0, sy - 26.0), Vector2(sx + 10.0, sy - 10.0)]),
			UITheme.TEXT_MAIN
		)

	# Golden glowing doorway on right side of chamber
	var door_scale: float = 2.6
	runner_preview.draw_set_transform(Vector2(box_rect.end.x - 112.0, floor_y - 38.0 * door_scale), 0.0, Vector2(door_scale, door_scale))
	DoorVisual.draw_identical_door(runner_preview, 0.0, 0.0, 28.0, 38.0, _bg_time)
	runner_preview.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Selected character standing on left espresso ledge facing the doorway
	var char_scale: float = 4.4
	runner_preview.draw_set_transform(Vector2(box_rect.position.x + 68.0, floor_y - 22.0 * char_scale), 0.0, Vector2(char_scale, char_scale))
	CharacterSpriteDrawer.draw_character(
		runner_preview,
		ProgressManager.selected_character_id,
		0.0,
		0.0,
		16.0,
		22.0,
		1,
		_bg_time,
		false,
		true
	)
	runner_preview.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

func _launch_level(level_id: String) -> void:
	if _is_transitioning:
		return
	if not ProgressManager.is_level_unlocked(level_id):
		AudioManager.play_sfx("ui_back")
		return
	_is_transitioning = true
	ProgressManager.current_level_id = level_id
	AudioManager.play_sfx("ui_click")
	if SettingsManager.reduced_motion or DisplayServer.get_name() == "headless":
		get_tree().change_scene_to_file("res://scenes/levels/GameRoom.tscn")
		return
	fade_overlay.visible = true
	fade_overlay.color = Color(UITheme.BG_PRIMARY.r, UITheme.BG_PRIMARY.g, UITheme.BG_PRIMARY.b, 0.0)
	var tw := create_tween()
	tw.tween_property(fade_overlay, "color:a", 1.0, 0.16)
	tw.finished.connect(func():
		get_tree().change_scene_to_file("res://scenes/levels/GameRoom.tscn")
	)

func _on_play_pressed() -> void:
	_launch_level(ProgressManager.get_recommended_level_id())

func _on_roadmap_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	var rec_lvl: Dictionary = LevelDatabase.get_level_by_id(ProgressManager.get_recommended_level_id())
	var lvl_num: int = int(rec_lvl.get("number", 1))
	_selected_world_index = clampi(int((lvl_num - 1) / 5), 0, maxi(0, LevelDatabase.worlds.size() - 1))
	_open_modal("roadmap", "LEVEL MAP")

func _on_characters_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_open_modal("characters", "SELECT CHARACTER")

func _on_settings_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_confirming_reset = false
	_open_modal("settings", "SETTINGS")

func _on_close_modal_pressed() -> void:
	AudioManager.play_sfx("ui_back")
	_active_modal = ""
	_confirming_reset = false
	_character_portraits.clear()
	modal_backdrop.visible = false

func _open_modal(kind: String, title_text: String) -> void:
	_active_modal = kind
	modal_title.text = title_text
	modal_backdrop.visible = true
	_rebuild_modal_content()
	if not SettingsManager.reduced_motion and DisplayServer.get_name() != "headless":
		modal_backdrop.modulate.a = 0.0
		var tw := create_tween()
		tw.tween_property(modal_backdrop, "modulate:a", 1.0, 0.14)

func _clear_modal_content() -> void:
	_character_portraits.clear()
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
		empty_lbl.text = "No worlds loaded from res://data/levels_20.json."
		UITheme.apply_label(empty_lbl, 22, UITheme.TEXT_SECONDARY, 400)
		modal_content.add_child(empty_lbl)
		return

	var current_rec_id: String = ProgressManager.get_recommended_level_id()
	var world_dict: Dictionary = worlds[_selected_world_index]
	var w_num: int = int(world_dict.get("number", _selected_world_index + 1))
	var w_done: int = ProgressManager.get_world_completed_count(w_num)
	var w_title: String = String(world_dict.get("title", "")).to_upper()

	# Header: WORLD X : WORLD NAME + ★ X / 5 badge
	var header_row := HBoxContainer.new()
	header_row.add_theme_constant_override("separation", 14)
	modal_content.add_child(header_row)

	var w_prefix := Label.new()
	w_prefix.text = "WORLD %d :" % w_num
	UITheme.apply_label(w_prefix, 28, UITheme.TEXT_MAIN, 700, 1)
	header_row.add_child(w_prefix)

	var w_name_lbl := Label.new()
	w_name_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	w_name_lbl.text = w_title
	UITheme.apply_label(w_name_lbl, 28, UITheme.ACCENT_YELLOW, 700, 1)
	header_row.add_child(w_name_lbl)

	var score_lbl := Label.new()
	score_lbl.text = "★  %d / 5" % w_done
	UITheme.apply_label(score_lbl, 24, UITheme.ACCENT_YELLOW if w_done > 0 else UITheme.TEXT_SECONDARY, 700, 1)
	header_row.add_child(score_lbl)

	# Reference center row: Left Chevron < | 5x2 Level Tile Grid | Right Chevron >
	var center_row := HBoxContainer.new()
	center_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	center_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	center_row.add_theme_constant_override("separation", 20)
	modal_content.add_child(center_row)

	var prev_w_btn := Button.new()
	prev_w_btn.text = "‹"
	prev_w_btn.custom_minimum_size = Vector2(68, 120)
	prev_w_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	prev_w_btn.disabled = (_selected_world_index <= 0)
	UITheme.style_ghost_button(prev_w_btn, 48)
	prev_w_btn.pressed.connect(func():
		if _selected_world_index > 0:
			AudioManager.play_sfx("ui_click")
			_selected_world_index -= 1
			_rebuild_modal_content()
	)
	center_row.add_child(prev_w_btn)

	var grid := GridContainer.new()
	grid.columns = 5
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	grid.add_theme_constant_override("h_separation", 18)
	grid.add_theme_constant_override("v_separation", 18)
	center_row.add_child(grid)

	var level_ids: Array = world_dict.get("levelIds", [])
	for j in range(level_ids.size()):
		var lvl_id: String = String(level_ids[j])
		var unlocked: bool = ProgressManager.is_level_unlocked(lvl_id)
		var cleared: bool = ProgressManager.is_level_completed(lvl_id)
		var is_current: bool = (lvl_id == current_rec_id) and unlocked and not cleared
		var local_num: int = j + 1

		var d_btn := Button.new()
		d_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		d_btn.size_flags_vertical = Control.SIZE_EXPAND_FILL
		d_btn.custom_minimum_size = Vector2(150, 146)

		if is_current:
			# Current playable level: glowing cyan border highlight (matching reference!)
			d_btn.text = "%d\n▶ PLAY" % local_num
			UITheme.style_state_button(d_btn, UITheme.ACCENT_CYAN_DIM.blend(UITheme.SURFACE), UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.ACCENT_CYAN, 3, 28, 700)
		elif cleared:
			# Completed level: glowing yellow border + gold stars (matching reference!)
			d_btn.text = "%d\n★★★" % local_num
			UITheme.style_state_button(d_btn, UITheme.ACCENT_YELLOW_DIM.blend(UITheme.SURFACE), UITheme.SURFACE_HOVER, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW, 2, 28, 700)
		elif unlocked:
			d_btn.text = "%d\nOPEN" % local_num
			UITheme.style_state_button(d_btn, UITheme.SURFACE, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 1, 26, 600)
		else:
			d_btn.text = "%d\nLOCKED" % local_num
			d_btn.disabled = true
			UITheme.style_state_button(d_btn, UITheme.LOCKED_BG, UITheme.LOCKED_BG, UITheme.LOCKED, Color(0.30, 0.40, 0.50, 0.30), 1, 24, 500)

		var captured_id := lvl_id
		d_btn.pressed.connect(func():
			_launch_level(captured_id)
		)
		grid.add_child(d_btn)

	var next_w_btn := Button.new()
	next_w_btn.text = "›"
	next_w_btn.custom_minimum_size = Vector2(68, 120)
	next_w_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	next_w_btn.disabled = (_selected_world_index >= worlds.size() - 1)
	UITheme.style_ghost_button(next_w_btn, 48)
	next_w_btn.pressed.connect(func():
		if _selected_world_index < worlds.size() - 1:
			AudioManager.play_sfx("ui_click")
			_selected_world_index += 1
			_rebuild_modal_content()
	)
	center_row.add_child(next_w_btn)

	# Bottom 4-World quick selector strip (W01 .. W04)
	var tabs_row := HBoxContainer.new()
	tabs_row.add_theme_constant_override("separation", 14)
	tabs_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_content.add_child(tabs_row)

	for i in range(worlds.size()):
		var w_num_i: int = i + 1
		var w_done_i: int = ProgressManager.get_world_completed_count(w_num_i)
		var first_lvl_id: String = "level_%03d" % (i * 5 + 1)
		var w_unlocked: bool = ProgressManager.is_level_unlocked(first_lvl_id)

		var w_btn := Button.new()
		w_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		w_btn.custom_minimum_size = Vector2(0, 56)
		w_btn.text = "W%02d" % w_num_i
		if i == _selected_world_index:
			UITheme.style_state_button(w_btn, UITheme.ACCENT_CYAN, UITheme.ACCENT_CYAN_HOVER, UITheme.BG_PRIMARY, UITheme.ACCENT_CYAN, 1, 19, 700)
		elif w_done_i == 5:
			UITheme.style_state_button(w_btn, UITheme.SURFACE, UITheme.SURFACE_HOVER, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW, 1, 19, 700)
		elif w_unlocked:
			UITheme.style_state_button(w_btn, UITheme.SURFACE, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE, 1, 19, 600)
		else:
			UITheme.style_state_button(w_btn, UITheme.LOCKED_BG, UITheme.SURFACE, UITheme.LOCKED, Color(0.30, 0.40, 0.50, 0.30), 1, 19, 500)
		var captured_i := i
		w_btn.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			_selected_world_index = captured_i
			_rebuild_modal_content()
		)
		tabs_row.add_child(w_btn)

func _build_characters_ui() -> void:
	var row := HBoxContainer.new()
	row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	row.add_theme_constant_override("separation", 18)
	modal_content.add_child(row)

	for c_raw in LevelDatabase.characters:
		var c: Dictionary = c_raw
		var cid: String = String(c.get("id", ""))
		var unlocked: bool = cid in ProgressManager.unlocked_character_ids
		var selected: bool = cid == ProgressManager.selected_character_id

		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.size_flags_vertical = Control.SIZE_EXPAND_FILL
		var card_bg: Color = UITheme.ACCENT_CYAN_DIM.blend(UITheme.SURFACE) if selected else (UITheme.SURFACE if unlocked else UITheme.LOCKED_BG)
		var card_border: Color = UITheme.ACCENT_CYAN if selected else (UITheme.HAIRLINE_LIGHT if unlocked else Color(0.30, 0.40, 0.50, 0.32))
		UITheme.style_panel(card, card_bg, card_border, 3 if selected else 1, 16, 18, 14)

		var vbox := VBoxContainer.new()
		vbox.add_theme_constant_override("separation", 10)
		vbox.alignment = BoxContainer.ALIGNMENT_CENTER
		card.add_child(vbox)

		var portrait := Control.new()
		portrait.custom_minimum_size = Vector2(140, 148)
		portrait.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		var captured_id_for_draw := cid
		var captured_selected := selected
		var captured_unlocked := unlocked
		portrait.draw.connect(func():
			_draw_character_portrait(portrait, captured_id_for_draw, captured_selected, captured_unlocked)
		)
		vbox.add_child(portrait)
		_character_portraits.append(portrait)
		portrait.queue_redraw()

		var name_lbl := Label.new()
		name_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		name_lbl.text = String(c.get("name", "Runner")).to_upper()
		UITheme.apply_label(name_lbl, 24, UITheme.TEXT_MAIN if (selected or unlocked) else UITheme.LOCKED, 700, 1)
		vbox.add_child(name_lbl)

		var role_data: Dictionary = CharacterManager.get_character_data(cid)
		var req_lbl := Label.new()
		req_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		req_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		req_lbl.custom_minimum_size = Vector2(0, 40)
		req_lbl.text = String(role_data.get("unlock_text", c.get("unlockRequirementText", "Unlocked")))
		UITheme.apply_label(req_lbl, 15, UITheme.TEXT_SECONDARY if unlocked else UITheme.LOCKED, 400)
		vbox.add_child(req_lbl)

		# Reference status badges: yellow ✓ SELECTED, lime ✓ UNLOCKED, muted LOCKED
		var sel_btn := Button.new()
		sel_btn.custom_minimum_size = Vector2(0, 52)
		if selected:
			sel_btn.text = "✓  SELECTED"
			UITheme.style_state_button(sel_btn, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.ACCENT_YELLOW, 1, 18, 700)
		elif unlocked:
			sel_btn.text = "✓  UNLOCKED"
			UITheme.style_state_button(sel_btn, UITheme.BG_PRIMARY, UITheme.SURFACE_HOVER, UITheme.ACCENT_LIME, UITheme.ACCENT_LIME, 1, 18, 700)
		else:
			sel_btn.text = "LOCKED"
			sel_btn.disabled = true
			UITheme.style_state_button(sel_btn, UITheme.LOCKED_BG, UITheme.LOCKED_BG, UITheme.LOCKED, Color(0.30, 0.40, 0.50, 0.30), 1, 18, 600)

		var captured_cid := cid
		sel_btn.pressed.connect(func():
			if ProgressManager.select_character(captured_cid):
				_selection_pulse_id = captured_cid
				_selection_pulse_timer = 0.28
				AudioManager.play_sfx("ui_click")
				_refresh_labels()
				_rebuild_modal_content()
		)
		vbox.add_child(sel_btn)
		row.add_child(card)

func _build_settings_ui() -> void:
	SettingsPanelBuilder.build_settings_content(
		modal_content,
		_rebuild_modal_content,
		true,
		_confirming_reset,
		func():
			if not _confirming_reset:
				_confirming_reset = true
				AudioManager.play_sfx("trap_warning")
				_rebuild_modal_content()
			else:
				ProgressManager.reset_all_progress()
				_confirming_reset = false
				AudioManager.play_sfx("player_death")
				_refresh_labels()
				_rebuild_modal_content(),
		func():
			if _control_editor != null:
				_control_editor.open_with_current_settings(),
		func():
			_on_close_modal_pressed()
	)

func _draw_character_portrait(ctrl: Control, char_id: String, is_selected: bool, is_unlocked: bool) -> void:
	var w: float = ctrl.size.x
	var h: float = ctrl.size.y
	if w <= 1.0:
		w = 140.0
	if h <= 1.0:
		h = 148.0

	# Glowing cyan aura behind selected character (matching reference NIKO card!)
	ctrl.draw_rect(Rect2(0.0, 0.0, w, h), UITheme.BG_PRIMARY)
	if is_selected:
		ctrl.draw_circle(Vector2(w * 0.5, h * 0.48), w * 0.44, Color(UITheme.ACCENT_CYAN.r, UITheme.ACCENT_CYAN.g, UITheme.ACCENT_CYAN.b, 0.22))
		ctrl.draw_circle(Vector2(w * 0.5, h * 0.48), w * 0.28, Color(UITheme.ACCENT_CYAN.r, UITheme.ACCENT_CYAN.g, UITheme.ACCENT_CYAN.b, 0.28))

	ctrl.draw_rect(Rect2(16.0, h - 22.0, w - 32.0, 8.0), UITheme.SURFACE)
	var line_col: Color = UITheme.ACCENT_CYAN if is_selected else (UITheme.ACCENT_LIME if is_unlocked else UITheme.LOCKED)
	ctrl.draw_rect(Rect2(16.0, h - 22.0, w - 32.0, 2.5), line_col)

	var pulse_boost: float = 0.0
	if char_id == _selection_pulse_id and _selection_pulse_timer > 0.0 and not SettingsManager.reduced_motion:
		var t_p: float = _selection_pulse_timer / 0.28
		pulse_boost = sin(t_p * PI) * 0.30
		ctrl.draw_rect(Rect2(2.0, 2.0, w - 4.0, h - 4.0), Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.45 * t_p), false, 2.5)

	var scale_f: float = 3.8 + pulse_boost
	var draw_w: float = 16.0 * scale_f
	var draw_h: float = 22.0 * scale_f
	var ox: float = (w - draw_w) * 0.5
	var oy: float = (h - 22.0) - draw_h
	ctrl.draw_set_transform(Vector2(ox, oy), 0.0, Vector2(scale_f, scale_f))
	CharacterSpriteDrawer.draw_character(
		ctrl,
		char_id,
		0.0,
		0.0,
		16.0,
		22.0,
		1,
		_bg_time,
		is_selected and not SettingsManager.reduced_motion,
		true
	)
	ctrl.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
