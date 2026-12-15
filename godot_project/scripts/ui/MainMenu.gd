extends Control

## Modern Native Android Landscape Main Menu & Screen Hub for UNSTABLE.
## Polished Sun-Baked Vault Indie UI/UX:
## - Boot / Loading Screen (~0.85s): smooth obsidian atmosphere, parting vault doors, broken-corner portal & sleek single capsule bar
## - Main Menu: clean obsidian atmosphere, UNSTABLE + A ROOM THAT LIES lockup, Start CTA + 3 balanced secondary actions, frameless portal & runner hero diorama, compact bottom capsule SAVED XX / 20
## - Level Select: single-screen 5x4 Vault Door Grid (20 levels, no worlds) with vault doorway emblems & live status indicators
## - Characters: 5 illuminated pedestals (Niko, Pip, Mira, Bolt, Phantom) with one-tap equip for unlocked runners & celebratory hop
## - Progress Stats Dashboard & Centered Settings Modal + Touch Control Studio

static var _boot_shown: bool = false

@onready var safe_margin: MarginContainer = $SafeAreaMargin
@onready var center_hbox: HBoxContainer = $SafeAreaMargin/RootVBox/CenterHBox
@onready var left_column: VBoxContainer = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn
@onready var logo_canvas: Control = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/LogoCanvas
@onready var menu_buttons: VBoxContainer = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons
@onready var play_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/PlayButton
@onready var roadmap_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/RoadMapButton
@onready var characters_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/CharactersButton
@onready var settings_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SettingsButton
@onready var showcase_column: VBoxContainer = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn
@onready var runner_preview: Control = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/RunnerPreview
@onready var world_status_label: Label = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/WorldStatusLabel
@onready var character_chip: Label = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/CharacterChip

@onready var modal_backdrop: Control = $ModalBackdrop
@onready var modal_margin: MarginContainer = $ModalBackdrop/ModalMargin
@onready var modal_panel: VBoxContainer = $ModalBackdrop/ModalMargin/ModalPanel
@onready var modal_content: VBoxContainer = $ModalBackdrop/ModalMargin/ModalPanel/ModalContent
@onready var shutter_overlay: Control = $ShutterOverlay

var _active_modal: String = "" # "" | "roadmap" | "characters" | "settings" | "progress"
var _preview_character_id: String = "char_niko"
var _confirming_reset: bool = false
var _bg_time: float = 0.0
var _is_transitioning: bool = false
var _dust: Array[Dictionary] = []
var _character_portraits: Array[Control] = []
var _control_editor: ControlEditor = null

# Boot / Loading Screen state
var _boot_overlay: Control = null
var _boot_active: bool = false
var _boot_progress: float = 0.0
const BOOT_DURATION: float = 0.85

# Geometric Shutter Transition state
var _shutter_active: bool = false
var _shutter_closing: bool = false
var _shutter_progress: float = 0.0
var _shutter_label: String = ""
var _shutter_done_cb: Callable = Callable()

# Clickable bottom progress capsule rect (computed in _draw)
var _bottom_bar_rect: Rect2 = Rect2()
var _anim_redraw_accum: float = 0.0
var _sb_cap_bg: StyleBoxFlat = null
var _sb_cap_track: StyleBoxFlat = null
var _sb_cap_fill: StyleBoxFlat = null
var _sb_boot_frame: StyleBoxFlat = null
var _sb_boot_badge: StyleBoxFlat = null
var _sb_boot_track: StyleBoxFlat = null
var _sb_boot_fill: StyleBoxFlat = null
var _sb_tile: StyleBoxFlat = null

func _ready() -> void:
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
	get_window().mode = Window.MODE_FULLSCREEN
	_preview_character_id = ProgressManager.selected_character_id
	_init_ambient_dust()
	_apply_theme()
	_setup_control_editor()
	_setup_boot_overlay()
	_apply_android_safe_area()
	get_tree().root.size_changed.connect(_apply_android_safe_area)
	if ProgressManager.has_signal("progress_updated"):
		ProgressManager.progress_updated.connect(_refresh_labels)

	logo_canvas.draw.connect(_draw_logo_canvas)
	runner_preview.draw.connect(_draw_stage_preview_card)
	runner_preview.gui_input.connect(_on_preview_card_input)
	modal_backdrop.draw.connect(_draw_modal_backdrop)
	shutter_overlay.draw.connect(_draw_shutter_overlay)

	_refresh_labels()
	if not _boot_shown and DisplayServer.get_name() != "headless" and not SettingsManager.reduced_motion:
		_boot_shown = true
		AudioManager.set_screen_context("loading", true)
		_start_boot_sequence()
	else:
		_boot_shown = true
		AudioManager.set_screen_context("lobby")
		if DisplayServer.get_name() != "headless" and not SettingsManager.reduced_motion:
			_play_shutter(false, "")

func _setup_boot_overlay() -> void:
	_boot_overlay = Control.new()
	_boot_overlay.set_anchors_preset(Control.PRESET_FULL_RECT)
	_boot_overlay.visible = false
	_boot_overlay.z_index = 70
	_boot_overlay.mouse_filter = Control.MOUSE_FILTER_STOP
	_boot_overlay.draw.connect(_draw_boot_overlay)
	_boot_overlay.gui_input.connect(func(ev: InputEvent):
		if _boot_active:
			if (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed) or (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed):
				_finish_boot_sequence()
	)
	add_child(_boot_overlay)

func _start_boot_sequence() -> void:
	_boot_active = true
	_boot_progress = 0.08
	_boot_overlay.visible = true
	_boot_overlay.modulate.a = 1.0
	_boot_overlay.queue_redraw()
	AudioManager.set_screen_context("loading", true)

func _finish_boot_sequence() -> void:
	if not _boot_active:
		return
	_boot_active = false
	_boot_progress = 1.0
	_boot_overlay.visible = false
	AudioManager.set_screen_context("lobby")
	if not SettingsManager.reduced_motion and DisplayServer.get_name() != "headless":
		_play_shutter(false, "")

func _play_shutter(closing: bool, label: String, on_done: Callable = Callable()) -> void:
	if SettingsManager.reduced_motion or DisplayServer.get_name() == "headless":
		shutter_overlay.visible = false
		_shutter_active = false
		if on_done.is_valid():
			on_done.call()
		return
	_shutter_active = true
	_shutter_closing = closing
	_shutter_progress = 0.0
	_shutter_label = label
	_shutter_done_cb = on_done
	shutter_overlay.visible = true
	shutter_overlay.queue_redraw()

func _draw_shutter_overlay() -> void:
	if not _shutter_active:
		return
	var vp: Vector2 = shutter_overlay.size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = get_viewport_rect().size
	UITheme.draw_shutter_wipe(shutter_overlay, vp, _shutter_progress, _shutter_closing, _shutter_label)

func _draw_boot_overlay() -> void:
	var vp: Vector2 = _boot_overlay.size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var top_bar_h: float = maxf(18.0, 24.0 * s)
	var bot_bar_h: float = maxf(30.0, 38.0 * s)

	# 1. Golden Blueprint Grid + Top & Bottom Espresso Vault Frame Bars
	UITheme.draw_golden_blueprint_backdrop(_boot_overlay, Rect2(Vector2.ZERO, vp), top_bar_h, bot_bar_h)

	var cx: float = vp.x * 0.5
	var usable_h: float = vp.y - top_bar_h - bot_bar_h
	var cy: float = top_bar_h + usable_h * 0.34

	# 2. Framed Dark Espresso Vault Doors parting cleanly to reveal the broken-corner portal
	var frame_w: float = clampf(240.0 * s, 152.0, vp.x * 0.28)
	var frame_h: float = clampf(156.0 * s, 102.0, usable_h * 0.34)
	var frame_r := Rect2(cx - frame_w * 0.5, cy - frame_h * 0.55, frame_w, frame_h)
	var open_t: float = smoothstep(0.06, 0.94, _boot_progress)

	if _sb_boot_frame == null:
		_sb_boot_frame = UITheme.make_stylebox(UITheme.ESPRESSO_FRAME, UITheme.BG_DARKEST, 3, 0, 0, 8, 8)
	_boot_overlay.draw_style_box(_sb_boot_frame, frame_r)
	UITheme.draw_cyan_corner_accents(_boot_overlay, frame_r.grow(5.0), UITheme.ESPRESSO_FRAME, 14.0 * s, 2.5)
	var pr_w: float = frame_h * 0.48
	var pr_h: float = frame_h * 0.66
	UITheme.draw_broken_corner_portal(_boot_overlay, Rect2(cx - pr_w * 0.5, frame_r.position.y + (frame_h - pr_h) * 0.5, pr_w, pr_h), _bg_time, UITheme.ACCENT_YELLOW)

	# Sliding vault leaves
	var leaf_max_w: float = frame_w * 0.5 - 6.0
	var leaf_w: float = maxf(0.0, leaf_max_w * (1.0 - open_t * 0.92))
	if leaf_w > 2.0:
		var l_rect := Rect2(frame_r.position.x + 6.0, frame_r.position.y + 6.0, leaf_w, frame_h - 12.0)
		var r_rect := Rect2(frame_r.end.x - 6.0 - leaf_w, frame_r.position.y + 6.0, leaf_w, frame_h - 12.0)
		_boot_overlay.draw_rect(l_rect, UITheme.BG_SECONDARY)
		_boot_overlay.draw_rect(r_rect, UITheme.BG_SECONDARY)
		_boot_overlay.draw_rect(Rect2(l_rect.end.x - 3.0, l_rect.position.y + 10.0 * s, 3.0, l_rect.size.y - 20.0 * s), UITheme.ACCENT_YELLOW)
		_boot_overlay.draw_rect(Rect2(r_rect.position.x, r_rect.position.y + 10.0 * s, 3.0, r_rect.size.y - 20.0 * s), UITheme.ACCENT_YELLOW)

	# 3. Bold Fractured UNSTABLE + A ROOM THAT LIES directly on Golden Blueprint canvas
	var logo_w: float = clampf(380.0 * s, 240.0, vp.x * 0.58)
	var logo_h: float = clampf(124.0 * s, 82.0, usable_h * 0.30)
	UITheme.draw_architectural_logo(_boot_overlay, Rect2(cx - logo_w * 0.5, frame_r.end.y + 12.0 * s, logo_w, logo_h), _bg_time)

	# 4. 20-Segment Golden Vault Loading Bar
	var pb_w: float = clampf(340.0 * s, 196.0, vp.x * 0.44)
	var pb_h: float = maxf(14.0, 18.0 * s)
	var pb_x: float = cx - pb_w * 0.5
	var pb_y: float = frame_r.end.y + logo_h + 22.0 * s
	var seg_filled: int = clampi(int(roundf(_boot_progress * 20.0)), 1, 20)
	UITheme.draw_segmented_progress_bar(_boot_overlay, Rect2(pb_x, pb_y, pb_w, pb_h), seg_filled, 20)

	var bot_fs: int = maxi(10, int(roundf(12.0 * s)))
	var by_text: float = vp.y - (bot_bar_h - float(bot_fs) * 0.72) * 0.5
	_boot_overlay.draw_string(UITheme.get_font(800, 2), Vector2(0.0, by_text), "CALIBRATING VAULT ROOMS...", HORIZONTAL_ALIGNMENT_CENTER, vp.x, bot_fs, UITheme.TEXT_SECONDARY)

func _setup_control_editor() -> void:
	_control_editor = ControlEditor.new()
	_control_editor.visible = false
	_control_editor.z_index = 40
	add_child(_control_editor)
	_control_editor.editor_saved.connect(func(_s: Dictionary):
		if _active_modal == "settings":
			AudioManager.set_screen_context("settings")
			_build_settings_ui()
		elif _active_modal == "":
			AudioManager.set_screen_context("lobby")
	)
	_control_editor.editor_closed.connect(func():
		if _active_modal == "settings":
			AudioManager.set_screen_context("settings")
			_build_settings_ui()
		elif _active_modal == "":
			AudioManager.set_screen_context("lobby")
	)

func _init_ambient_dust() -> void:
	_dust.clear()
	for i in range(18):
		var fi: float = float(i)
		_dust.append({
			"nx": fposmod(fi * 0.193 + 0.07, 1.0),
			"ny": fposmod(fi * 0.271 + 0.13, 1.0),
			"size": 2.0 + float(i % 3),
			"spd": 0.014 + float(i % 4) * 0.005
		})

func _process(delta: float) -> void:
	var dt: float = minf(delta, 0.05)
	if not SettingsManager.reduced_motion:
		_bg_time += dt
	if _boot_active:
		_boot_progress = minf(1.0, _boot_progress + dt / BOOT_DURATION)
		_boot_overlay.queue_redraw()
		if _boot_progress >= 1.0:
			_finish_boot_sequence()
	if _shutter_active:
		_shutter_progress += dt / 0.24
		if _shutter_progress >= 1.0:
			_shutter_progress = 1.0
			_shutter_active = false
			shutter_overlay.visible = false
			if _shutter_done_cb.is_valid():
				var cb: Callable = _shutter_done_cb
				_shutter_done_cb = Callable()
				cb.call()
		else:
			shutter_overlay.queue_redraw()
	if not SettingsManager.reduced_motion:
		_anim_redraw_accum += dt
		if _anim_redraw_accum >= 0.033:
			_anim_redraw_accum = 0.0
			queue_redraw()
			logo_canvas.queue_redraw()
			runner_preview.queue_redraw()
			for p in _character_portraits:
				if is_instance_valid(p):
					p.queue_redraw()

func _apply_theme() -> void:
	play_button.text = "PLAY"
	UITheme.style_primary_button(play_button, 21)
	play_button.icon = UITheme.get_button_icon("play", 20, UITheme.BG_DARKEST)
	play_button.icon_alignment = HORIZONTAL_ALIGNMENT_LEFT

	roadmap_button.text = "LEVELS"
	UITheme.style_secondary_button(roadmap_button, 17, UITheme.BG_DARKEST)
	roadmap_button.icon = UITheme.get_button_icon("map", 20, UITheme.TEXT_MAIN)
	roadmap_button.icon_alignment = HORIZONTAL_ALIGNMENT_LEFT

	characters_button.text = "CHARACTERS"
	UITheme.style_secondary_button(characters_button, 17, UITheme.BG_DARKEST)
	characters_button.icon = UITheme.get_button_icon("runner", 20, UITheme.TEXT_MAIN)
	characters_button.icon_alignment = HORIZONTAL_ALIGNMENT_LEFT

	settings_button.text = "SETTINGS"
	UITheme.style_secondary_button(settings_button, 17, UITheme.BG_DARKEST)
	settings_button.icon = UITheme.get_button_icon("gear", 20, UITheme.TEXT_MAIN)
	settings_button.icon_alignment = HORIZONTAL_ALIGNMENT_LEFT

	UITheme.apply_label(world_status_label, 16, UITheme.TEXT_MAIN, 900, 2)
	UITheme.apply_label(character_chip, 13, UITheme.TEXT_SECONDARY, 800, 1)

func _apply_android_safe_area() -> void:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var top_bar_h: float = maxf(18.0, 24.0 * s)
	var bot_bar_h: float = maxf(34.0, 42.0 * s)

	var pad_l: float = maxf(24.0, 56.0 * s)
	var pad_r: float = maxf(24.0, 56.0 * s)
	var pad_t: float = top_bar_h + maxf(12.0, 18.0 * s)
	var pad_b: float = bot_bar_h + maxf(12.0, 18.0 * s)

	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var scr: Vector2i = DisplayServer.screen_get_size()
	if scr.x > 0 and scr.y > 0:
		pad_l = maxf(pad_l, (float(safe_rect.position.x) / float(scr.x)) * vp.x + 12.0)
		pad_r = maxf(pad_r, (float(scr.x - safe_rect.end.x) / float(scr.x)) * vp.x + 12.0)
		pad_t = maxf(pad_t, (float(safe_rect.position.y) / float(scr.y)) * vp.y + top_bar_h + 8.0)
		pad_b = maxf(pad_b, (float(scr.y - safe_rect.end.y) / float(scr.y)) * vp.y + bot_bar_h + 8.0)

	safe_margin.add_theme_constant_override("margin_left", int(roundf(pad_l)))
	safe_margin.add_theme_constant_override("margin_right", int(roundf(pad_r)))
	safe_margin.add_theme_constant_override("margin_top", int(roundf(pad_t)))
	safe_margin.add_theme_constant_override("margin_bottom", int(roundf(pad_b)))

	center_hbox.add_theme_constant_override("separation", int(roundf(maxf(24.0, 48.0 * s))))
	left_column.custom_minimum_size = Vector2(clampf(390.0 * s, 250.0, 460.0), 0.0)
	left_column.add_theme_constant_override("separation", int(roundf(maxf(10.0, 16.0 * s))))
	logo_canvas.custom_minimum_size = Vector2(clampf(360.0 * s, 240.0, 440.0), clampf(132.0 * s, 82.0, 152.0))
	menu_buttons.add_theme_constant_override("separation", int(roundf(maxf(8.0, 11.0 * s))))

	play_button.alignment = HORIZONTAL_ALIGNMENT_CENTER
	var p_btn_h: float = clampf(54.0 * s, 38.0, 62.0)
	var s_btn_h: float = clampf(48.0 * s, 34.0, 56.0)
	var btn_fs_p: int = maxi(15, int(roundf(21.0 * s)))
	var btn_fs_s: int = maxi(13, int(roundf(17.0 * s)))
	play_button.custom_minimum_size = Vector2(0.0, p_btn_h)
	UITheme.style_primary_button(play_button, btn_fs_p)
	for sec_b in [roadmap_button, characters_button, settings_button]:
		sec_b.alignment = HORIZONTAL_ALIGNMENT_CENTER
		sec_b.custom_minimum_size = Vector2(0.0, s_btn_h)
		UITheme.style_secondary_button(sec_b, btn_fs_s, UITheme.BG_DARKEST)

	runner_preview.custom_minimum_size = Vector2(clampf(460.0 * s, 260.0, 620.0), clampf(290.0 * s, 168.0, 380.0))
	UITheme.apply_label(world_status_label, maxi(12, int(roundf(16.0 * s))), UITheme.TEXT_MAIN, 900, 2)
	UITheme.apply_label(character_chip, maxi(10, int(roundf(13.0 * s))), UITheme.TEXT_SECONDARY, 800, 1)

	var m_pad_x: int = int(roundf(maxf(18.0, 32.0 * s)))
	var m_pad_t: int = int(roundf(top_bar_h + maxf(10.0, 14.0 * s)))
	var m_pad_b: int = int(roundf(bot_bar_h + maxf(8.0, 12.0 * s)))
	modal_margin.add_theme_constant_override("margin_left", m_pad_x)
	modal_margin.add_theme_constant_override("margin_right", m_pad_x)
	modal_margin.add_theme_constant_override("margin_top", m_pad_t)
	modal_margin.add_theme_constant_override("margin_bottom", m_pad_b)

	if _active_modal == "roadmap":
		_build_roadmap_ui()
	elif _active_modal == "characters":
		_build_characters_ui()
	elif _active_modal == "settings":
		_build_settings_ui()
	elif _active_modal == "progress":
		_build_progress_ui()

func _refresh_labels() -> void:
	var rec_id: String = ProgressManager.get_recommended_level_id()
	var lvl_def: Dictionary = LevelDatabase.get_level_by_id(rec_id)
	var num: int = int(lvl_def.get("number", 1))
	var lvl_title: String = str(lvl_def.get("title", "FIRST MISTAKE")).to_upper()
	var char_data: Dictionary = LevelDatabase.get_character_by_id(ProgressManager.selected_character_id)

	world_status_label.text = "LEVEL %02d · %s" % [num, lvl_title]
	character_chip.text = "RUNNER: %s" % str(char_data.get("name", "Niko")).to_upper()
	queue_redraw()
	runner_preview.queue_redraw()

func _draw() -> void:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var top_bar_h: float = maxf(18.0, 24.0 * s)
	var bot_bar_h: float = maxf(34.0, 42.0 * s)

	# 1. Unified Golden Blueprint Grid + Top & Bottom Dark Espresso Vault Frame Bars
	UITheme.draw_golden_blueprint_backdrop(self, Rect2(Vector2.ZERO, vp), top_bar_h, bot_bar_h)

	# 2. Bottom Espresso Bar Content: Left SAVED: XX / 20 + 20-Segment Gold Bar (clickable -> Progress), Right 20 LEVELS
	var done: int = ProgressManager.get_total_completed_count()
	var total: int = ProgressManager.TOTAL_LEVELS
	var pad_x: float = maxf(18.0, 28.0 * s)
	var bar_y: float = vp.y - bot_bar_h
	var bf: int = maxi(11, int(roundf(14.0 * s)))
	var f_saved: Font = UITheme.get_font(900, 1)
	var baseline_y: float = bar_y + (bot_bar_h + float(bf) * 0.72) * 0.5

	var saved_txt: String = "SAVED: %02d / %d" % [done, total]
	var saved_text_w: float = f_saved.get_string_size(saved_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, bf).x
	draw_string(f_saved, Vector2(pad_x, baseline_y), saved_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, bf, UITheme.TEXT_MAIN)

	var seg_x: float = pad_x + saved_text_w + maxf(14.0, 18.0 * s)
	var seg_w: float = clampf(210.0 * s, 124.0, vp.x * 0.34)
	var seg_h: float = maxf(12.0, 16.0 * s)
	var seg_y: float = bar_y + (bot_bar_h - seg_h) * 0.5
	UITheme.draw_segmented_progress_bar(self, Rect2(seg_x, seg_y, seg_w, seg_h), done, total)
	_bottom_bar_rect = Rect2(pad_x - 6.0, bar_y, (seg_x + seg_w) - pad_x + 14.0, bot_bar_h)

	var right_txt: String = "%d LEVELS" % total
	draw_string(f_saved, Vector2(0.0, baseline_y), right_txt, HORIZONTAL_ALIGNMENT_RIGHT, vp.x - pad_x, bf, UITheme.ACCENT_YELLOW)

func _draw_logo_canvas() -> void:
	var sz: Vector2 = logo_canvas.size
	if sz.x <= 4.0 or sz.y <= 4.0:
		return
	UITheme.draw_architectural_logo(logo_canvas, Rect2(Vector2.ZERO, sz), _bg_time)

func _draw_stage_preview_card() -> void:
	var sz: Vector2 = runner_preview.size
	if sz.x <= 12.0 or sz.y <= 12.0:
		return
	var s: float = clampf(minf(sz.x / 460.0, sz.y / 290.0), 0.55, 1.35)
	var outer := Rect2(2.0, 2.0, sz.x - 4.0, sz.y - 4.0)

	# 1. Neo-Retro Arcade Console Monitor Frame (Matte Obsidian Chassis + Crisp Gold Corner Brackets)
	runner_preview.draw_rect(outer, Color("#0E1118"))
	var inner_pad: float = maxf(5.0, 7.0 * s)
	var inner := outer.grow(-inner_pad)
	runner_preview.draw_rect(outer, UITheme.HAIRLINE_LIGHT, false, 2.0)
	UITheme.draw_cyan_corner_accents(runner_preview, outer, UITheme.ACCENT_YELLOW, maxf(14.0, 20.0 * s), 2.5)

	# 2. Console Monitor Header Strip ("STAGE PREVIEW" + Live Emerald Indicator Dot)
	var hdr_h: float = clampf(30.0 * s, 22.0, 36.0)
	var hdr_r := Rect2(inner.position.x, inner.position.y, inner.size.x, hdr_h)
	runner_preview.draw_rect(hdr_r, Color("#141821"))
	runner_preview.draw_line(Vector2(hdr_r.position.x, hdr_r.end.y), Vector2(hdr_r.end.x, hdr_r.end.y), UITheme.HAIRLINE, 1.5)
	var led_pulse: float = 0.65 + 0.35 * sin(_bg_time * 3.8)
	runner_preview.draw_circle(Vector2(hdr_r.position.x + 14.0 * s, hdr_r.position.y + hdr_h * 0.5), maxf(3.0, 4.0 * s), Color(UITheme.ACCENT_LIME.r, UITheme.ACCENT_LIME.g, UITheme.ACCENT_LIME.b, led_pulse))
	var hdr_fs: int = maxi(11, int(roundf(13.5 * s)))
	runner_preview.draw_string(UITheme.get_font(900, 2), Vector2(hdr_r.position.x, hdr_r.position.y + hdr_h * 0.72), "STAGE PREVIEW", HORIZONTAL_ALIGNMENT_CENTER, hdr_r.size.x, hdr_fs, UITheme.TEXT_MAIN)

	# 3. Sunlit Sandstone Chamber Interior (warm contrast against dark console chassis)
	var stage_r := Rect2(inner.position.x, hdr_r.end.y, inner.size.x, inner.size.y - hdr_h)
	UITheme.draw_chamber_amber_backdrop(runner_preview, stage_r, 1)

	# 4. Crisp Obsidian-Charcoal Masonry Ledges + Center Spike Pit
	var floor_y: float = stage_r.position.y + stage_r.size.y * 0.64
	var floor_h: float = stage_r.end.y - floor_y
	var pit_x0: float = stage_r.position.x + stage_r.size.x * 0.41
	var pit_x1: float = stage_r.position.x + stage_r.size.x * 0.65
	var pit_floor_y: float = floor_y + floor_h * 0.56

	var left_ledge := Rect2(stage_r.position.x, floor_y, pit_x0 - stage_r.position.x, floor_h)
	var right_ledge := Rect2(pit_x1, floor_y, stage_r.end.x - pit_x1, floor_h)
	var pit_base := Rect2(pit_x0, pit_floor_y, pit_x1 - pit_x0, stage_r.end.y - pit_floor_y)
	var pit_void := Rect2(pit_x0, floor_y, pit_x1 - pit_x0, pit_floor_y - floor_y)
	runner_preview.draw_rect(pit_void, Color("#0D1017"))
	runner_preview.draw_rect(left_ledge, Color("#1E2430"))
	runner_preview.draw_rect(right_ledge, Color("#1E2430"))
	runner_preview.draw_rect(pit_base, Color("#1A1E26"))

	# Crisp masonry stone joints + cool slate bevel cap
	var brick_w: float = maxf(18.0, 28.0 * s)
	for ledge in [left_ledge, right_ledge]:
		var lr: Rect2 = ledge
		runner_preview.draw_rect(Rect2(lr.position.x, lr.position.y, lr.size.x, 3.0 * s), Color("#3B4559"))
		runner_preview.draw_rect(Rect2(lr.position.x, lr.position.y, lr.size.x, 1.5), UITheme.BG_DARKEST)
		var bx: float = lr.position.x + brick_w
		while bx < lr.end.x - 4.0:
			runner_preview.draw_line(Vector2(bx, lr.position.y), Vector2(bx, lr.end.y), UITheme.BG_DARKEST, 1.5)
			bx += brick_w
		runner_preview.draw_line(Vector2(lr.position.x, lr.position.y + lr.size.y * 0.5), Vector2(lr.end.x, lr.position.y + lr.size.y * 0.5), UITheme.BG_DARKEST, 1.5)

	# Crimson & Ivory Hazard Spikes inside the center pit
	var spike_count: int = 6
	var sp_w: float = (pit_x1 - pit_x0 - 8.0 * s) / float(spike_count)
	var sp_h: float = maxf(10.0, 15.0 * s)
	for ti in range(spike_count):
		var tx0: float = pit_x0 + 4.0 * s + float(ti) * sp_w
		var apex_x: float = tx0 + sp_w * 0.5
		runner_preview.draw_colored_polygon(PackedVector2Array([Vector2(tx0, pit_floor_y), Vector2(apex_x, pit_floor_y - sp_h), Vector2(tx0 + sp_w, pit_floor_y)]), UITheme.BG_DARKEST)
		runner_preview.draw_colored_polygon(PackedVector2Array([Vector2(tx0 + 1.5, pit_floor_y), Vector2(apex_x, pit_floor_y - sp_h + 2.0), Vector2(tx0 + sp_w - 1.5, pit_floor_y)]), UITheme.DANGER)
		runner_preview.draw_colored_polygon(PackedVector2Array([Vector2(apex_x - sp_w * 0.16, pit_floor_y - sp_h * 0.58), Vector2(apex_x, pit_floor_y - sp_h + 2.0), Vector2(apex_x + sp_w * 0.16, pit_floor_y - sp_h * 0.58)]), UITheme.TEXT_MAIN)

	# 5. Glowing Golden Vault Exit Door on the Right Ledge
	var pulse: float = 0.5 + 0.5 * sin(_bg_time * 2.8)
	var door_w: float = clampf(46.0 * s, 32.0, 56.0)
	var door_h: float = clampf(68.0 * s, 46.0, 82.0)
	var door_x: float = pit_x1 + (stage_r.end.x - pit_x1 - door_w) * 0.54
	var door_y: float = floor_y - door_h
	var door_r := Rect2(door_x, door_y, door_w, door_h)
	runner_preview.draw_circle(door_r.get_center(), door_h * 0.62, Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.26 + 0.08 * pulse))
	var d_sb := UITheme.make_stylebox(UITheme.BG_DARKEST, UITheme.ACCENT_YELLOW, 3, 0, 0, int(roundf(10.0 * s)), 0)
	d_sb.corner_radius_bottom_left = 0
	d_sb.corner_radius_bottom_right = 0
	runner_preview.draw_style_box(d_sb, door_r)

	# 6. Active Pixel Runner standing/striding on the Left Ledge
	var char_sc: float = clampf(2.4 * s, 1.5, 3.2)
	var bob: float = absf(sin(_bg_time * 4.5)) * 2.0 * s if not SettingsManager.reduced_motion else 0.0
	var cx: float = stage_r.position.x + (pit_x0 - stage_r.position.x) * 0.55 - 8.0 * char_sc
	var cy: float = floor_y - 22.0 * char_sc - bob
	runner_preview.draw_set_transform(Vector2(cx, cy), 0.0, Vector2(char_sc, char_sc))
	CharacterSpriteDrawer.draw_character(runner_preview, ProgressManager.selected_character_id, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, true, true)
	runner_preview.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Crisp inner screen outline over stage interior
	runner_preview.draw_rect(inner, UITheme.BG_DARKEST, false, 2.0)

func _on_preview_card_input(ev: InputEvent) -> void:
	if _active_modal != "" or _boot_active or _is_transitioning:
		return
	if (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed) or (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed and (ev as InputEventMouseButton).button_index == MOUSE_BUTTON_LEFT):
		_on_play_pressed()

func _gui_input(event: InputEvent) -> void:
	if _boot_active or _is_transitioning:
		return
	if _active_modal == "" and _bottom_bar_rect.size.x > 0.0:
		var tapped_pos := Vector2(-1, -1)
		if event is InputEventScreenTouch and (event as InputEventScreenTouch).pressed:
			tapped_pos = (event as InputEventScreenTouch).position
		elif event is InputEventMouseButton and (event as InputEventMouseButton).pressed and (event as InputEventMouseButton).button_index == MOUSE_BUTTON_LEFT:
			tapped_pos = (event as InputEventMouseButton).position
		if tapped_pos.x >= 0.0 and _bottom_bar_rect.has_point(tapped_pos):
			AudioManager.play_sfx("ui_click")
			_open_modal("progress")
			accept_event()

func _unhandled_input(event: InputEvent) -> void:
	if _boot_active:
		if event.is_action_pressed("ui_accept") or event.is_action_pressed("ui_cancel"):
			_finish_boot_sequence()
			get_viewport().set_input_as_handled()
		return
	if event.is_action_pressed("ui_cancel"):
		if _control_editor != null and _control_editor.visible:
			_control_editor.cancel_and_close()
			get_viewport().set_input_as_handled()
		elif _active_modal != "":
			_on_close_modal_pressed()
			get_viewport().set_input_as_handled()

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:
		if _boot_active:
			_finish_boot_sequence()
		elif _control_editor != null and _control_editor.visible:
			_control_editor.cancel_and_close()
		elif _active_modal != "":
			_on_close_modal_pressed()

func _transition_to_level(level_id: String) -> void:
	if _is_transitioning:
		return
	_is_transitioning = true
	ProgressManager.current_level_id = level_id
	AudioManager.play_sfx("ui_click")
	AudioManager.set_screen_context("gameplay")
	var lvl_def: Dictionary = LevelDatabase.get_level_by_id(level_id)
	var num: int = int(lvl_def.get("number", 1))
	var badge: String = "LEVEL %02d" % num
	_play_shutter(true, badge, func():
		get_tree().change_scene_to_file("res://scenes/levels/GameRoom.tscn")
	)

func _on_play_pressed() -> void:
	var rec_id: String = ProgressManager.get_recommended_level_id()
	_transition_to_level(rec_id)

func _on_roadmap_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_open_modal("roadmap")

func _on_characters_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_preview_character_id = ProgressManager.selected_character_id
	_open_modal("characters")

func _on_settings_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_confirming_reset = false
	_open_modal("settings")

func _on_progress_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_open_modal("progress")

func _on_close_modal_pressed() -> void:
	AudioManager.play_sfx("ui_back")
	_active_modal = ""
	_confirming_reset = false
	modal_backdrop.visible = false
	_refresh_labels()
	AudioManager.set_screen_context("lobby")

func _draw_modal_backdrop() -> void:
	var vp: Vector2 = modal_backdrop.size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var top_bar_h: float = maxf(18.0, 24.0 * s)
	var bot_bar_h: float = maxf(30.0, 36.0 * s)
	UITheme.draw_golden_blueprint_backdrop(modal_backdrop, Rect2(Vector2.ZERO, vp), top_bar_h, bot_bar_h)

func _open_modal(kind: String) -> void:
	_active_modal = kind
	_clear_modal_content()
	modal_backdrop.visible = true
	modal_backdrop.queue_redraw()
	match kind:
		"roadmap":
			AudioManager.set_screen_context("level_select")
			_build_roadmap_ui()
		"characters":
			AudioManager.set_screen_context("character_select")
			_build_characters_ui()
		"settings":
			AudioManager.set_screen_context("settings")
			_build_settings_ui()
		"progress":
			AudioManager.set_screen_context("progress")
			_build_progress_ui()

func _clear_modal_content() -> void:
	_character_portraits.clear()
	for child in modal_content.get_children():
		modal_content.remove_child(child)
		child.queue_free()

func _make_back_button(s: float) -> Button:
	var btn := Button.new()
	UITheme.style_square_back_button(btn, maxf(40.0, 46.0 * s))
	btn.pressed.connect(_on_close_modal_pressed)
	return btn

# ==============================================================================
# SINGLE 20-LEVEL SELECTION SCREEN (5x4 VAULT DOORS — NO WORLDS)
# ==============================================================================
func _build_roadmap_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var total_done: int = ProgressManager.get_total_completed_count()
	var rec_id: String = ProgressManager.get_recommended_level_id()

	# 1. Clean Top Header Bar (Compact Square Back + Bold Dark Espresso Title + Stats Chip)
	var top_row := HBoxContainer.new()
	top_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_row.add_theme_constant_override("separation", int(roundf(maxf(10.0, 16.0 * s))))
	modal_content.add_child(top_row)

	top_row.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "LEVELS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(20, int(roundf(28.0 * s))), UITheme.TEXT_INK, 900, 3)
	top_row.add_child(title_lbl)

	var star_btn := Button.new()
	star_btn.text = "%02d / %d" % [total_done, ProgressManager.TOTAL_LEVELS]
	star_btn.icon = UITheme.get_button_icon("star", maxi(15, int(roundf(18.0 * s))), UITheme.ACCENT_YELLOW)
	star_btn.custom_minimum_size = Vector2(maxf(98.0, 118.0 * s), maxf(40.0, 46.0 * s))
	UITheme.style_state_button(star_btn, UITheme.ESPRESSO_BTN, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.BG_DARKEST, 2, maxi(13, int(roundf(15.0 * s))), 800, 8, 3)
	star_btn.pressed.connect(_on_progress_pressed)
	top_row.add_child(star_btn)

	# 2. Single 20-Level Vault Door Grid (5 columns x 4 rows)
	var grid_wrap := CenterContainer.new()
	grid_wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	grid_wrap.size_flags_vertical = Control.SIZE_EXPAND_FILL
	modal_content.add_child(grid_wrap)

	var grid := GridContainer.new()
	grid.columns = 5
	var gap_x: float = maxf(8.0, 12.0 * s)
	var gap_y: float = maxf(8.0, 10.0 * s)
	grid.add_theme_constant_override("h_separation", int(roundf(gap_x)))
	grid.add_theme_constant_override("v_separation", int(roundf(gap_y)))
	grid_wrap.add_child(grid)

	var avail_w: float = maxf(580.0, vp.x - maxf(56.0, 112.0 * s))
	var avail_h: float = maxf(240.0, vp.y - maxf(148.0, 188.0 * s))
	var tile_w: float = clampf((avail_w - gap_x * 4.0) / 5.0, 110.0, 236.0)
	var tile_h: float = clampf((avail_h - gap_y * 3.0) / 4.0, 60.0, 122.0)

	for lv_raw in LevelDatabase.levels:
		if typeof(lv_raw) != TYPE_DICTIONARY:
			continue
		var lv: Dictionary = lv_raw
		var lid: String = str(lv["id"])
		var num: int = int(lv["number"])
		var lv_title: String = str(lv.get("title", "LEVEL %02d" % num)).to_upper()
		var is_cleared: bool = ProgressManager.is_level_completed(lid)
		var is_unlocked: bool = ProgressManager.is_level_unlocked(lid)
		var is_active: bool = (lid == rec_id) and is_unlocked and not is_cleared
		var best_ms: int = int(ProgressManager.best_times_ms.get(lid, 0))

		var tile := Control.new()
		tile.custom_minimum_size = Vector2(tile_w, tile_h)
		tile.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if is_unlocked else Control.CURSOR_ARROW

		var cap_lid: String = lid
		var cap_num: int = num
		var cap_title: String = lv_title
		var cap_unlocked: bool = is_unlocked
		var cap_cleared: bool = is_cleared
		var cap_active: bool = is_active
		var cap_best: int = best_ms

		tile.draw.connect(func():
			_draw_level_tile(tile, cap_num, cap_title, cap_unlocked, cap_cleared, cap_active, cap_best)
		)
		tile.gui_input.connect(func(ev: InputEvent):
			if not cap_unlocked:
				return
			if (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed) or (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed and (ev as InputEventMouseButton).button_index == MOUSE_BUTTON_LEFT):
				_transition_to_level(cap_lid)
		)
		grid.add_child(tile)

func _draw_level_tile(ctrl: Control, level_num: int, lv_title: String, is_unlocked: bool, is_cleared: bool, is_active: bool, best_ms: int) -> void:
	var sz: Vector2 = ctrl.size
	if sz.x <= 8.0 or sz.y <= 8.0:
		return
	var s: float = clampf(minf(sz.x / 188.0, sz.y / 98.0), 0.56, 1.25)
	var r := Rect2(0.0, 0.0, sz.x, sz.y - 3.0)
	var num_str := "%02d" % level_num

	if _sb_tile == null:
		_sb_tile = StyleBoxFlat.new()
		_sb_tile.set_corner_radius_all(12)
		_sb_tile.shadow_offset = Vector2(0, 3)

	if is_active:
		_sb_tile.bg_color = UITheme.ACCENT_YELLOW
		_sb_tile.border_color = Color(1.0, 0.94, 0.65, 0.8)
		_sb_tile.set_border_width_all(2)
		_sb_tile.shadow_color = Color(0, 0, 0, 0.35)
		_sb_tile.shadow_size = 6
		ctrl.draw_style_box(_sb_tile, r)
		UITheme.draw_vault_door_emblem(ctrl, Vector2(r.end.x - 22.0 * s, 26.0 * s), 24.0 * s, UITheme.BG_DARKEST, UITheme.BG_SECONDARY, UITheme.ACCENT_YELLOW)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 33.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 60.0 * s, maxi(18, int(roundf(25.0 * s))), UITheme.BG_DARKEST)
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(12.0 * s, r.end.y - 13.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(11.5 * s))), UITheme.BG_DARKEST)
	elif is_cleared:
		_sb_tile.bg_color = UITheme.BG_SECONDARY
		_sb_tile.border_color = Color(0.133, 0.773, 0.369, 0.72)
		_sb_tile.set_border_width_all(1)
		_sb_tile.shadow_color = Color(0, 0, 0, 0.3)
		_sb_tile.shadow_size = 4
		ctrl.draw_style_box(_sb_tile, r)
		UITheme.draw_vault_door_emblem(ctrl, Vector2(r.position.x + 22.0 * s, 25.0 * s), 20.0 * s, UITheme.ACCENT_LIME, UITheme.BG_DARKEST, UITheme.ACCENT_LIME)
		ctrl.draw_string(UITheme.font_display(), Vector2(36.0 * s, 32.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 54.0 * s, maxi(17, int(roundf(23.0 * s))), UITheme.TEXT_MAIN)
		var chk_txt: String = ("✓ %.1fs" % (float(best_ms) / 1000.0)) if best_ms > 0 else "✓ CLEAR"
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(0.0, 25.0 * s), chk_txt, HORIZONTAL_ALIGNMENT_RIGHT, r.size.x - 10.0 * s, maxi(9, int(roundf(10.5 * s))), UITheme.ACCENT_LIME)
		ctrl.draw_string(UITheme.get_font(700, 0), Vector2(12.0 * s, r.end.y - 13.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(11.0 * s))), UITheme.TEXT_SECONDARY)
	elif is_unlocked:
		_sb_tile.bg_color = UITheme.BG_SECONDARY
		_sb_tile.border_color = UITheme.HAIRLINE_LIGHT
		_sb_tile.set_border_width_all(1)
		_sb_tile.shadow_color = Color(0, 0, 0, 0.3)
		_sb_tile.shadow_size = 4
		ctrl.draw_style_box(_sb_tile, r)
		UITheme.draw_vault_door_emblem(ctrl, Vector2(r.position.x + 22.0 * s, 25.0 * s), 20.0 * s, UITheme.ACCENT_YELLOW, UITheme.BG_DARKEST, UITheme.ACCENT_YELLOW)
		ctrl.draw_string(UITheme.font_display(), Vector2(36.0 * s, 32.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 54.0 * s, maxi(17, int(roundf(23.0 * s))), UITheme.TEXT_MAIN)
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(0.0, 25.0 * s), "OPEN", HORIZONTAL_ALIGNMENT_RIGHT, r.size.x - 10.0 * s, maxi(9, int(roundf(10.5 * s))), UITheme.ACCENT_YELLOW)
		ctrl.draw_string(UITheme.get_font(700, 0), Vector2(12.0 * s, r.end.y - 13.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(11.0 * s))), UITheme.TEXT_SECONDARY)
	else:
		_sb_tile.bg_color = UITheme.LOCKED_BG
		_sb_tile.border_color = UITheme.LOCKED_BORDER
		_sb_tile.set_border_width_all(1)
		_sb_tile.shadow_size = 0
		ctrl.draw_style_box(_sb_tile, r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 32.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 56.0 * s, maxi(17, int(roundf(22.0 * s))), Color(UITheme.LOCKED.r, UITheme.LOCKED.g, UITheme.LOCKED.b, 0.72))
		UITheme.draw_padlock_icon(ctrl, Vector2(r.end.x - 20.0 * s, 22.0 * s), 17.0 * s, Color(UITheme.LOCKED.r, UITheme.LOCKED.g, UITheme.LOCKED.b, 0.72))
		ctrl.draw_string(UITheme.get_font(600, 0), Vector2(12.0 * s, r.end.y - 13.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(11.0 * s))), Color(UITheme.LOCKED.r, UITheme.LOCKED.g, UITheme.LOCKED.b, 0.55))

# ==============================================================================
# CHARACTERS — 5 Illuminated Pedestals (One-Tap Equip for Unlocked Runners)
# ==============================================================================
func _build_characters_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	if _preview_character_id == "":
		_preview_character_id = ProgressManager.selected_character_id

	# 1. Clean Top Header Bar
	var hdr := HBoxContainer.new()
	hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_content.add_child(hdr)
	hdr.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "CHARACTERS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(20, int(roundf(28.0 * s))), UITheme.TEXT_INK, 900, 3)
	hdr.add_child(title_lbl)

	var count_lbl := Label.new()
	count_lbl.text = "5 / 5 UNLOCKED"
	count_lbl.custom_minimum_size = Vector2(maxf(112.0, 146.0 * s), 0.0)
	count_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	count_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(count_lbl, maxi(12, int(roundf(14.0 * s))), UITheme.TEXT_INK, 900, 1)
	hdr.add_child(count_lbl)

	# 2. 5 Illuminated Pedestals Row (All 5 original characters unlocked from the start)
	var cards_row := HBoxContainer.new()
	cards_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cards_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	cards_row.alignment = BoxContainer.ALIGNMENT_CENTER
	cards_row.add_theme_constant_override("separation", int(roundf(maxf(10.0, 16.0 * s))))
	modal_content.add_child(cards_row)

	var preview_char_data: Dictionary = LevelDatabase.get_character_by_id(_preview_character_id)

	for ch in LevelDatabase.characters:
		var cid: String = str(ch["id"])
		var cname: String = str(ch["name"]).to_upper()
		var crole: String = str(ch.get("role", "Runner")).to_upper()
		var equipped: bool = (cid == ProgressManager.selected_character_id)
		var focused: bool = (cid == _preview_character_id)
		if focused:
			preview_char_data = ch

		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.size_flags_vertical = Control.SIZE_EXPAND_FILL
		card.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		if equipped:
			UITheme.style_panel(card, UITheme.BG_SECONDARY, UITheme.ACCENT_YELLOW, 2, int(roundf(12.0 * s)), int(roundf(14.0 * s)), 16)
		elif focused:
			UITheme.style_panel(card, UITheme.BG_SECONDARY, UITheme.HAIRLINE_LIGHT, 2, int(roundf(12.0 * s)), int(roundf(14.0 * s)), 16)
		else:
			UITheme.style_panel(card, UITheme.BG_PRIMARY, UITheme.HAIRLINE, 1, int(roundf(12.0 * s)), int(roundf(14.0 * s)), 16)

		var cv := VBoxContainer.new()
		cv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		cv.size_flags_vertical = Control.SIZE_EXPAND_FILL
		cv.alignment = BoxContainer.ALIGNMENT_CENTER
		cv.add_theme_constant_override("separation", int(roundf(maxf(6.0, 10.0 * s))))
		card.add_child(cv)

		# Pedestal Status Badge
		var tag := Label.new()
		tag.text = "● EQUIPPED" if equipped else "READY"
		tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var tag_col: Color = UITheme.ACCENT_YELLOW if equipped else UITheme.ACCENT_LIME
		UITheme.apply_label(tag, maxi(10, int(roundf(12.0 * s))), tag_col, 900, 2)
		cv.add_child(tag)

		# Illuminated Frameless Pedestal Stage
		var spr := Control.new()
		spr.custom_minimum_size = Vector2(maxf(88.0, 130.0 * s), maxf(104.0, 158.0 * s))
		spr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		spr.size_flags_vertical = Control.SIZE_EXPAND_FILL
		var cap_cid: String = cid
		var cap_eq: bool = equipped
		var cap_foc: bool = focused
		spr.draw.connect(func():
			var r_s := Rect2(Vector2.ZERO, spr.size)
			var cx_p: float = r_s.size.x * 0.5
			var floor_p: float = r_s.size.y * 0.86
			if cap_eq or cap_foc:
				spr.draw_circle(Vector2(cx_p, r_s.size.y * 0.50), minf(r_s.size.x, r_s.size.y) * 0.42, Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.12 if cap_eq else 0.06))
			# Sleek pedestal sill line
			var beam_col: Color = UITheme.ACCENT_YELLOW if cap_eq else UITheme.HAIRLINE_LIGHT
			spr.draw_rect(Rect2(r_s.size.x * 0.18, floor_p, r_s.size.x * 0.64, 3.0), beam_col)

			var psc: float = clampf(minf(r_s.size.x / 18.0, r_s.size.y / 24.5), 2.5, 4.8)
			var hop: float = -absf(sin(_bg_time * 4.5)) * 4.0 * s if (cap_eq and not SettingsManager.reduced_motion) else 0.0
			var px0: float = (r_s.size.x - 16.0 * psc) * 0.5
			var py0: float = floor_p - 22.0 * psc + hop
			spr.draw_set_transform(Vector2(px0, py0), 0.0, Vector2(psc, psc))
			CharacterSpriteDrawer.draw_character(spr, cap_cid, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, cap_eq or cap_foc, true)
			spr.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		)
		_character_portraits.append(spr)
		cv.add_child(spr)

		var name_l := Label.new()
		name_l.text = cname
		name_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		UITheme.apply_label(name_l, maxi(15, int(roundf(20.0 * s))), UITheme.TEXT_MAIN, 900, 2)
		cv.add_child(name_l)

		var sub_l := Label.new()
		sub_l.text = crole
		sub_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		sub_l.clip_text = true
		UITheme.apply_label(sub_l, maxi(10, int(roundf(12.0 * s))), UITheme.ACCENT_YELLOW if equipped else UITheme.TEXT_SECONDARY, 700, 0)
		cv.add_child(sub_l)

		card.gui_input.connect(func(ev: InputEvent):
			if (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed) or (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed and (ev as InputEventMouseButton).button_index == MOUSE_BUTTON_LEFT):
				AudioManager.play_sfx("ui_click")
				_preview_character_id = cap_cid
				ProgressManager.select_character(cap_cid)
				_refresh_labels()
				_build_characters_ui()
		)
		cards_row.add_child(card)

	# 3. Bottom Runner Info & Action Spotlight Bar
	var bar := PanelContainer.new()
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_panel(bar, UITheme.BG_PRIMARY, UITheme.HAIRLINE_LIGHT, 1, int(roundf(18.0 * s)), int(roundf(12.0 * s)), 14)
	modal_content.add_child(bar)

	var bh := HBoxContainer.new()
	bh.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bh.add_theme_constant_override("separation", int(roundf(16.0 * s)))
	bar.add_child(bh)

	var p_cid: String = str(preview_char_data.get("id", "char_niko"))
	var p_eq: bool = (p_cid == ProgressManager.selected_character_id)

	var info_v := VBoxContainer.new()
	info_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	info_v.alignment = BoxContainer.ALIGNMENT_CENTER
	info_v.add_theme_constant_override("separation", 3)
	bh.add_child(info_v)

	var p_title := Label.new()
	p_title.text = "%s  ·  %s" % [str(preview_char_data.get("name", "Niko")).to_upper(), str(preview_char_data.get("role", "Balanced Runner")).to_upper()]
	UITheme.apply_label(p_title, maxi(14, int(roundf(18.0 * s))), UITheme.ACCENT_YELLOW, 900, 1)
	info_v.add_child(p_title)

	var p_desc := Label.new()
	p_desc.text = str(preview_char_data.get("abilityDesc", "Agile vault runner."))
	p_desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	UITheme.apply_label(p_desc, maxi(12, int(roundf(14.0 * s))), UITheme.TEXT_MAIN, 600, 0)
	info_v.add_child(p_desc)

	var act_btn := Button.new()
	act_btn.custom_minimum_size = Vector2(maxf(158.0, 210.0 * s), maxf(44.0, 50.0 * s))
	act_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	if p_eq:
		act_btn.text = "✓  ACTIVE"
		UITheme.style_state_button(act_btn, UITheme.ACCENT_LIME, UITheme.ACCENT_LIME, UITheme.BG_DARKEST, UITheme.ACCENT_LIME, 1, maxi(14, int(roundf(16.0 * s))), 900, 10, 0)
	else:
		act_btn.text = "EQUIP RUNNER"
		UITheme.style_primary_button(act_btn, maxi(14, int(roundf(16.0 * s))))
		act_btn.pressed.connect(func():
			if ProgressManager.select_character(p_cid):
				AudioManager.play_sfx("ui_click")
				_refresh_labels()
				_build_characters_ui()
		)
	bh.add_child(act_btn)

# ==============================================================================
# PROGRESS / STATS DASHBOARD
# ==============================================================================
func _build_progress_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)

	var hdr := HBoxContainer.new()
	hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_content.add_child(hdr)
	hdr.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "PROGRESS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(20, int(roundf(28.0 * s))), UITheme.TEXT_INK, 900, 3)
	hdr.add_child(title_lbl)

	var sp_r := Control.new()
	sp_r.custom_minimum_size = Vector2(maxf(40.0, 46.0 * s), 1.0)
	hdr.add_child(sp_r)

	var body_v := VBoxContainer.new()
	body_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_v.size_flags_vertical = Control.SIZE_EXPAND_FILL
	body_v.alignment = BoxContainer.ALIGNMENT_CENTER
	body_v.add_theme_constant_override("separation", int(roundf(maxf(14.0, 20.0 * s))))
	modal_content.add_child(body_v)

	var stats_row := HBoxContainer.new()
	stats_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stats_row.add_theme_constant_override("separation", int(roundf(maxf(12.0, 18.0 * s))))
	body_v.add_child(stats_row)

	var cleared_n: int = ProgressManager.get_total_completed_count()
	var runners_n: int = ProgressManager.unlocked_character_ids.size()
	var times_n: int = ProgressManager.best_times_ms.size()

	for st_item in [
		["STAGES CLEARED", "%d / %d" % [cleared_n, ProgressManager.TOTAL_LEVELS], UITheme.ACCENT_YELLOW],
		["RUNNERS", "%d / 5" % runners_n, UITheme.ACCENT_LIME],
		["BEST TIMES", "%d RECORDED" % times_n, UITheme.TEXT_MAIN]
	]:
		var scard := PanelContainer.new()
		scard.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		UITheme.style_panel(scard, UITheme.BG_PRIMARY, UITheme.HAIRLINE_LIGHT, 1, int(roundf(18.0 * s)), int(roundf(16.0 * s)), 14)
		stats_row.add_child(scard)

		var sv := VBoxContainer.new()
		sv.alignment = BoxContainer.ALIGNMENT_CENTER
		sv.add_theme_constant_override("separation", 6)
		scard.add_child(sv)

		var lbl_k := Label.new()
		lbl_k.text = st_item[0]
		lbl_k.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		UITheme.apply_label(lbl_k, maxi(11, int(roundf(13.0 * s))), UITheme.TEXT_SECONDARY, 800, 2)
		sv.add_child(lbl_k)

		var lbl_v := Label.new()
		lbl_v.text = st_item[1]
		lbl_v.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		UITheme.apply_label(lbl_v, maxi(20, int(roundf(30.0 * s))), st_item[2], 900, 1)
		sv.add_child(lbl_v)

	var ranges_row := HBoxContainer.new()
	ranges_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	ranges_row.add_theme_constant_override("separation", int(roundf(maxf(10.0, 14.0 * s))))
	body_v.add_child(ranges_row)

	var tier_labels: Array[String] = ["LEVELS 01–05", "LEVELS 06–10", "LEVELS 11–15", "LEVELS 16–20"]
	for wi in range(4):
		var wn: int = wi + 1
		var wd: int = ProgressManager.get_world_completed_count(wn)
		var wcard := PanelContainer.new()
		wcard.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		UITheme.style_panel(wcard, UITheme.BG_SECONDARY, UITheme.ACCENT_LIME if wd >= 5 else UITheme.HAIRLINE, 1, int(roundf(14.0 * s)), int(roundf(14.0 * s)), 12)
		ranges_row.add_child(wcard)

		var wv := VBoxContainer.new()
		wv.alignment = BoxContainer.ALIGNMENT_CENTER
		wv.add_theme_constant_override("separation", 6)
		wcard.add_child(wv)

		var wt := Label.new()
		wt.text = "%d / 5 CLEARED" % wd
		wt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		UITheme.apply_label(wt, maxi(13, int(roundf(16.0 * s))), UITheme.ACCENT_LIME if wd >= 5 else UITheme.ACCENT_YELLOW, 900, 1)
		wv.add_child(wt)

		var wname := Label.new()
		wname.text = tier_labels[wi]
		wname.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		UITheme.apply_label(wname, maxi(10, int(roundf(12.0 * s))), UITheme.TEXT_SECONDARY, 700, 1)
		wv.add_child(wname)

	var rec_id: String = ProgressManager.get_recommended_level_id()
	var rec_def: Dictionary = LevelDatabase.get_level_by_id(rec_id)
	var rec_num: int = int(rec_def.get("number", 1))
	var rec_title: String = str(rec_def.get("title", "FIRST MISTAKE")).to_upper()

	var cont_btn := Button.new()
	cont_btn.text = "CONTINUE LEVEL %02d · %s  ▶" % [rec_num, rec_title]
	cont_btn.custom_minimum_size = Vector2(maxf(280.0, 380.0 * s), maxf(48.0, 58.0 * s))
	cont_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	UITheme.style_primary_button(cont_btn, maxi(14, int(roundf(18.0 * s))))
	cont_btn.pressed.connect(func():
		_transition_to_level(rec_id)
	)
	body_v.add_child(cont_btn)

# ==============================================================================
# SETTINGS MODAL
# ==============================================================================
func _build_settings_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)

	var hdr := HBoxContainer.new()
	hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_content.add_child(hdr)
	hdr.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "SETTINGS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(20, int(roundf(28.0 * s))), UITheme.TEXT_INK, 900, 3)
	hdr.add_child(title_lbl)

	var stats_btn := Button.new()
	stats_btn.text = "STATS"
	stats_btn.custom_minimum_size = Vector2(maxf(84.0, 106.0 * s), maxf(40.0, 46.0 * s))
	UITheme.style_secondary_button(stats_btn, maxi(13, int(roundf(14.5 * s))), UITheme.BG_DARKEST)
	stats_btn.pressed.connect(_on_progress_pressed)
	hdr.add_child(stats_btn)

	var scroll := ScrollContainer.new()
	scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	modal_content.add_child(scroll)

	var center := CenterContainer.new()
	center.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	center.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.add_child(center)

	var card := PanelContainer.new()
	card.custom_minimum_size = Vector2(clampf(960.0 * s, 540.0, vp.x - 56.0), 0.0)
	UITheme.style_panel(card, UITheme.BG_PRIMARY, UITheme.ACCENT_YELLOW, 2, int(roundf(22.0 * s)), int(roundf(18.0 * s)), 14)
	center.add_child(card)

	var box := VBoxContainer.new()
	box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	card.add_child(box)

	SettingsPanelBuilder.build_settings_content(
		box,
		_build_settings_ui,
		true,
		_confirming_reset,
		_on_reset_progress_tap,
		func():
			if _control_editor != null:
				AudioManager.set_screen_context("touch_studio")
				_control_editor.open_with_current_settings(),
		_on_close_modal_pressed,
		func():
			_confirming_reset = false
			_build_settings_ui()
	)

func _on_reset_progress_tap() -> void:
	if not _confirming_reset:
		_confirming_reset = true
		AudioManager.play_sfx("ui_click")
		_build_settings_ui()
		return
	ProgressManager.reset_all_progress()
	_confirming_reset = false
	_preview_character_id = ProgressManager.selected_character_id
	AudioManager.play_sfx("ui_back")
	_refresh_labels()
	_build_settings_ui()
