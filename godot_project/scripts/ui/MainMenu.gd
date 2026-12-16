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
@onready var secondary_tiles_row: HBoxContainer = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SecondaryTilesRow
@onready var play_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/PlayButton
@onready var roadmap_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SecondaryTilesRow/RoadMapButton
@onready var characters_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SecondaryTilesRow/CharactersButton
@onready var settings_button: Button = $SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SecondaryTilesRow/SettingsButton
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
	var top_bar_h: float = maxf(18.0, 22.0 * s)
	var bot_bar_h: float = maxf(30.0, 36.0 * s)

	# 1. Level Devil Warm Parchment Stage + Deep Ink Top/Bottom Chrome Strips
	UITheme.draw_golden_blueprint_backdrop(_boot_overlay, Rect2(Vector2.ZERO, vp), top_bar_h, bot_bar_h)

	var cx: float = vp.x * 0.5
	var usable_h: float = vp.y - top_bar_h - bot_bar_h
	var cy: float = top_bar_h + usable_h * 0.25

	# 2. Level Devil Fractured Portal Mark
	var portal_sz: float = clampf(96.0 * s, 64.0, usable_h * 0.24)
	UITheme.draw_broken_corner_portal(_boot_overlay, Rect2(cx - portal_sz * 0.5, cy - portal_sz * 0.5, portal_sz, portal_sz), _bg_time, UITheme.ACCENT_CRIMSON)

	# 3. Bold Fractured UNSTABLE + A ROOM THAT LIES
	var logo_w: float = clampf(390.0 * s, 250.0, vp.x * 0.60)
	var logo_h: float = clampf(128.0 * s, 84.0, usable_h * 0.30)
	var logo_y: float = cy + portal_sz * 0.5 + 10.0 * s
	UITheme.draw_architectural_logo(_boot_overlay, Rect2(cx - logo_w * 0.5, logo_y, logo_w, logo_h), _bg_time)

	# 4. 16-Segment Level Devil Loading Bar
	var pb_w: float = clampf(340.0 * s, 196.0, vp.x * 0.44)
	var pb_h: float = maxf(16.0, 20.0 * s)
	var pb_x: float = cx - pb_w * 0.5
	var pb_y: float = logo_y + logo_h + 16.0 * s
	var seg_filled: int = clampi(int(roundf(_boot_progress * 16.0)), 1, 16)
	UITheme.draw_segmented_progress_bar(_boot_overlay, Rect2(pb_x, pb_y, pb_w, pb_h), seg_filled, 16)

	# 5. Solid Deep Ink Floor Silhouette + Crimson Hazard Spikes right above bottom strip
	var sil_h: float = maxf(14.0, 18.0 * s)
	var sil_y: float = vp.y - bot_bar_h - sil_h
	_boot_overlay.draw_rect(Rect2(0.0, sil_y, vp.x * 0.38, sil_h), UITheme.BG_DARKEST)
	_boot_overlay.draw_rect(Rect2(vp.x * 0.62, sil_y, vp.x * 0.38, sil_h), UITheme.BG_DARKEST)
	var pit_x0: float = vp.x * 0.38
	var pit_w: float = vp.x * 0.24
	var sp_n: int = 8
	var sp_w: float = pit_w / float(sp_n)
	for si in range(sp_n):
		var sx0: float = pit_x0 + float(si) * sp_w
		_boot_overlay.draw_colored_polygon(PackedVector2Array([
			Vector2(sx0, vp.y - bot_bar_h),
			Vector2(sx0 + sp_w * 0.5, sil_y + 2.0),
			Vector2(sx0 + sp_w, vp.y - bot_bar_h)
		]), UITheme.ACCENT_CRIMSON)

	var bot_fs: int = maxi(10, int(roundf(12.0 * s)))
	var by_text: float = vp.y - (bot_bar_h - float(bot_fs) * 0.72) * 0.5
	_boot_overlay.draw_string(UITheme.get_font(800, 2), Vector2(0.0, by_text), "CALIBRATING ROOMS...", HORIZONTAL_ALIGNMENT_CENTER, vp.x, bot_fs, UITheme.ACCENT_YELLOW)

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
	UITheme.style_primary_button(play_button, 24)
	play_button.icon = UITheme.get_button_icon("play", 24, UITheme.TEXT_MAIN)
	play_button.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER

	roadmap_button.text = "LEVELS"
	UITheme.style_tile_button(roadmap_button, 14, false)
	roadmap_button.icon = UITheme.get_button_icon("map", 26, UITheme.TEXT_INK)

	characters_button.text = "RUNNERS"
	UITheme.style_tile_button(characters_button, 14, false)
	characters_button.icon = UITheme.get_button_icon("runner", 26, UITheme.TEXT_INK)

	settings_button.text = "SETTINGS"
	UITheme.style_tile_button(settings_button, 14, false)
	settings_button.icon = UITheme.get_button_icon("gear", 26, UITheme.TEXT_INK)

	UITheme.apply_label(world_status_label, 16, UITheme.TEXT_INK, 900, 2)
	UITheme.apply_label(character_chip, 13, Color("#4A4452"), 800, 1)

func _apply_android_safe_area() -> void:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.45)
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

	center_hbox.add_theme_constant_override("separation", int(roundf(maxf(24.0, 46.0 * s))))
	var left_w: float = clampf(470.0 * s, 320.0, minf(560.0, (vp.x - pad_l - pad_r) * 0.48))
	left_column.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	left_column.custom_minimum_size = Vector2(left_w, 0.0)
	left_column.add_theme_constant_override("separation", int(roundf(maxf(12.0, 18.0 * s))))
	logo_canvas.custom_minimum_size = Vector2(left_w, clampf(138.0 * s, 88.0, 168.0))
	menu_buttons.add_theme_constant_override("separation", int(roundf(maxf(10.0, 14.0 * s))))
	secondary_tiles_row.add_theme_constant_override("separation", int(roundf(maxf(8.0, 12.0 * s))))

	play_button.alignment = HORIZONTAL_ALIGNMENT_CENTER
	var p_btn_h: float = clampf(72.0 * s, 54.0, 88.0)
	var tile_h: float = clampf(78.0 * s, 60.0, 96.0)
	var btn_fs_p: int = maxi(18, int(roundf(25.0 * s)))
	var btn_fs_t: int = maxi(11, int(roundf(14.0 * s)))
	var ico_p: int = maxi(18, int(roundf(24.0 * s)))
	var ico_t: int = maxi(20, int(roundf(28.0 * s)))
	play_button.custom_minimum_size = Vector2(0.0, p_btn_h)
	UITheme.style_primary_button(play_button, btn_fs_p)
	play_button.icon = UITheme.get_button_icon("play", ico_p, UITheme.TEXT_MAIN)

	var tile_specs: Array = [
		[roadmap_button, "map"],
		[characters_button, "runner"],
		[settings_button, "gear"]
	]
	for ts in tile_specs:
		var tb: Button = ts[0]
		tb.custom_minimum_size = Vector2(0.0, tile_h)
		UITheme.style_tile_button(tb, btn_fs_t, false)
		tb.icon = UITheme.get_button_icon(str(ts[1]), ico_t, UITheme.TEXT_INK)

	runner_preview.custom_minimum_size = Vector2(clampf(480.0 * s, 280.0, 680.0), clampf(300.0 * s, 180.0, 410.0))
	UITheme.apply_label(world_status_label, maxi(13, int(roundf(17.0 * s))), UITheme.TEXT_INK, 900, 2)
	UITheme.apply_label(character_chip, maxi(11, int(roundf(14.0 * s))), Color("#4A4452"), 800, 1)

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
	var outer := Rect2(2.0, 2.0, sz.x - 4.0, sz.y - 8.0)

	# 1. Level Devil Tactile Shadow + Deep Ink Frame
	runner_preview.draw_rect(Rect2(outer.position + Vector2(0.0, 6.0), outer.size), UITheme.BG_DARKEST)
	runner_preview.draw_rect(outer, UITheme.BG_DARKEST)
	var inner_pad: float = maxf(4.0, 5.0 * s)
	var inner := outer.grow(-inner_pad)

	# 2. Deep Ink Header Strip ("STAGE PREVIEW")
	var hdr_h: float = clampf(28.0 * s, 22.0, 34.0)
	var hdr_r := Rect2(inner.position.x, inner.position.y, inner.size.x, hdr_h)
	runner_preview.draw_rect(hdr_r, UITheme.BG_DARKEST)
	var hdr_fs: int = maxi(11, int(roundf(13.0 * s)))
	runner_preview.draw_string(UITheme.get_font(900, 2), Vector2(hdr_r.position.x, hdr_r.position.y + hdr_h * 0.72), "STAGE PREVIEW", HORIZONTAL_ALIGNMENT_CENTER, hdr_r.size.x, hdr_fs, UITheme.ACCENT_YELLOW)

	# 3. Flat Level Devil Warm Parchment Chamber Interior
	var stage_r := Rect2(inner.position.x, hdr_r.end.y, inner.size.x, inner.size.y - hdr_h)
	UITheme.draw_chamber_amber_backdrop(runner_preview, stage_r, 1)

	# 4. Crisp Solid Deep Ink Ledges + Center Spike Pit
	var floor_y: float = stage_r.position.y + stage_r.size.y * 0.65
	var floor_h: float = stage_r.end.y - floor_y
	var pit_x0: float = stage_r.position.x + stage_r.size.x * 0.41
	var pit_x1: float = stage_r.position.x + stage_r.size.x * 0.65
	var pit_floor_y: float = floor_y + floor_h * 0.56

	var left_ledge := Rect2(stage_r.position.x, floor_y, pit_x0 - stage_r.position.x, floor_h)
	var right_ledge := Rect2(pit_x1, floor_y, stage_r.end.x - pit_x1, floor_h)
	var pit_base := Rect2(pit_x0, pit_floor_y, pit_x1 - pit_x0, stage_r.end.y - pit_floor_y)
	runner_preview.draw_rect(left_ledge, UITheme.BG_DARKEST)
	runner_preview.draw_rect(right_ledge, UITheme.BG_DARKEST)
	runner_preview.draw_rect(pit_base, UITheme.BG_DARKEST)

	# Signal Crimson Hazard Spikes inside the center pit
	var spike_count: int = 6
	var sp_w: float = (pit_x1 - pit_x0 - 8.0 * s) / float(spike_count)
	var sp_h: float = maxf(10.0, 15.0 * s)
	for ti in range(spike_count):
		var tx0: float = pit_x0 + 4.0 * s + float(ti) * sp_w
		var apex_x: float = tx0 + sp_w * 0.5
		runner_preview.draw_colored_polygon(PackedVector2Array([Vector2(tx0, pit_floor_y), Vector2(apex_x, pit_floor_y - sp_h), Vector2(tx0 + sp_w, pit_floor_y)]), UITheme.BG_DARKEST)
		runner_preview.draw_colored_polygon(PackedVector2Array([Vector2(tx0 + 1.5, pit_floor_y), Vector2(apex_x, pit_floor_y - sp_h + 2.0), Vector2(tx0 + sp_w - 1.5, pit_floor_y)]), UITheme.ACCENT_CRIMSON)

	# 5. Signal Amber Exit Door on Right Ledge
	var door_w: float = clampf(44.0 * s, 32.0, 54.0)
	var door_h: float = clampf(66.0 * s, 46.0, 80.0)
	var door_x: float = pit_x1 + (stage_r.end.x - pit_x1 - door_w) * 0.54
	var door_y: float = floor_y - door_h
	var door_r := Rect2(door_x, door_y, door_w, door_h)
	runner_preview.draw_rect(door_r, UITheme.ACCENT_YELLOW)
	runner_preview.draw_rect(door_r, UITheme.BG_DARKEST, false, 3.0)
	runner_preview.draw_rect(Rect2(door_x + door_w * 0.72, door_y + door_h * 0.50, 5.0 * s, 5.0 * s), UITheme.BG_DARKEST)

	# 6. Active Pixel Runner with live Dash FX Trail preview on the Left Ledge
	var char_sc: float = clampf(2.4 * s, 1.5, 3.2)
	var bob: float = absf(sin(_bg_time * 4.5)) * 2.5 * s if not SettingsManager.reduced_motion else 0.0
	var cx: float = stage_r.position.x + (pit_x0 - stage_r.position.x) * 0.55 - 8.0 * char_sc
	var cy: float = floor_y - 22.0 * char_sc - bob
	var dash_col := Color(SettingsManager.dash_fx_color)
	for di in range(3):
		var dt_off: float = fposmod(_bg_time * 2.2 + float(di) * 0.33, 1.0)
		var px_t: float = cx - (6.0 + dt_off * 26.0) * s
		var py_t: float = floor_y - (8.0 + float(di) * 5.0) * s
		var psz: float = maxf(3.0, (6.0 - dt_off * 3.5) * s)
		runner_preview.draw_rect(Rect2(px_t, py_t, psz, psz), Color(dash_col.r, dash_col.g, dash_col.b, 1.0 - dt_off * 0.75))
	runner_preview.draw_set_transform(Vector2(cx, cy), 0.0, Vector2(char_sc, char_sc))
	CharacterSpriteDrawer.draw_character(runner_preview, ProgressManager.selected_character_id, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, true, true)
	runner_preview.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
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
	UITheme.style_square_back_button(btn, maxf(46.0, 54.0 * s))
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
	UITheme.style_state_button(star_btn, UITheme.BG_DARKEST, UITheme.BG_PRIMARY, UITheme.ACCENT_YELLOW, UITheme.BG_DARKEST, 3, maxi(13, int(roundf(15.0 * s))), 900, 4, 3)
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
	var r := Rect2(0.0, 0.0, sz.x, sz.y - 4.0)
	var num_str := "%02d" % level_num

	if _sb_tile == null:
		_sb_tile = StyleBoxFlat.new()
		_sb_tile.set_corner_radius_all(4)
		_sb_tile.shadow_offset = Vector2(0, 4)
		_sb_tile.shadow_size = 1

	if is_active:
		# Level Devil Active Target Room: Signal Crimson (#DF4A3E) + Warm Cream ink + Deep Ink 3px border
		_sb_tile.bg_color = UITheme.ACCENT_CRIMSON
		_sb_tile.border_color = UITheme.BG_DARKEST
		_sb_tile.set_border_width_all(3)
		_sb_tile.border_width_bottom = 5
		_sb_tile.shadow_color = UITheme.BG_DARKEST
		ctrl.draw_style_box(_sb_tile, r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 34.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 60.0 * s, maxi(18, int(roundf(25.0 * s))), UITheme.TEXT_MAIN)
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(0.0, 26.0 * s), "PLAY ▶", HORIZONTAL_ALIGNMENT_RIGHT, r.size.x - 10.0 * s, maxi(9, int(roundf(10.5 * s))), UITheme.ACCENT_YELLOW)
		ctrl.draw_string(UITheme.get_font(800, 1), Vector2(12.0 * s, r.end.y - 12.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(11.0 * s))), UITheme.TEXT_MAIN)
	elif is_cleared:
		# Level Devil Cleared Room: Signal Amber (#F4B829) + Deep Ink text + ✓ badge
		_sb_tile.bg_color = UITheme.ACCENT_YELLOW
		_sb_tile.border_color = UITheme.BG_DARKEST
		_sb_tile.set_border_width_all(3)
		_sb_tile.border_width_bottom = 5
		_sb_tile.shadow_color = UITheme.BG_DARKEST
		ctrl.draw_style_box(_sb_tile, r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 34.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 60.0 * s, maxi(18, int(roundf(24.0 * s))), UITheme.TEXT_INK)
		var chk_txt: String = ("✓ %.1fs" % (float(best_ms) / 1000.0)) if best_ms > 0 else "✓ CLEAR"
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(0.0, 26.0 * s), chk_txt, HORIZONTAL_ALIGNMENT_RIGHT, r.size.x - 10.0 * s, maxi(9, int(roundf(10.5 * s))), UITheme.TEXT_INK)
		ctrl.draw_string(UITheme.get_font(800, 0), Vector2(12.0 * s, r.end.y - 12.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(11.0 * s))), UITheme.TEXT_INK)
	elif is_unlocked:
		# Level Devil Open Room: Warm Cream (#FBF8F0) + Deep Ink text
		_sb_tile.bg_color = UITheme.ESPRESSO_BTN
		_sb_tile.border_color = UITheme.BG_DARKEST
		_sb_tile.set_border_width_all(3)
		_sb_tile.border_width_bottom = 5
		_sb_tile.shadow_color = UITheme.BG_DARKEST
		ctrl.draw_style_box(_sb_tile, r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 34.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 60.0 * s, maxi(18, int(roundf(24.0 * s))), UITheme.TEXT_INK)
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(0.0, 26.0 * s), "OPEN", HORIZONTAL_ALIGNMENT_RIGHT, r.size.x - 10.0 * s, maxi(9, int(roundf(10.5 * s))), UITheme.ACCENT_CRIMSON)
		ctrl.draw_string(UITheme.get_font(700, 0), Vector2(12.0 * s, r.end.y - 12.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(11.0 * s))), Color("#4A4452"))
	else:
		# Level Devil Locked Room: Warm Muted Stone (#B4AC96) + Padlock
		_sb_tile.bg_color = UITheme.LOCKED_BG
		_sb_tile.border_color = UITheme.BG_DARKEST
		_sb_tile.set_border_width_all(3)
		_sb_tile.border_width_bottom = 4
		_sb_tile.shadow_color = Color(0.086, 0.078, 0.102, 0.45)
		ctrl.draw_style_box(_sb_tile, r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 34.0 * s), num_str, HORIZONTAL_ALIGNMENT_LEFT, 56.0 * s, maxi(17, int(roundf(22.0 * s))), Color(0.086, 0.078, 0.102, 0.60))
		UITheme.draw_padlock_icon(ctrl, Vector2(r.end.x - 20.0 * s, 23.0 * s), 17.0 * s, Color(0.086, 0.078, 0.102, 0.72))
		ctrl.draw_string(UITheme.get_font(700, 0), Vector2(12.0 * s, r.end.y - 12.0 * s), lv_title, HORIZONTAL_ALIGNMENT_LEFT, r.size.x - 24.0 * s, maxi(10, int(roundf(10.5 * s))), Color(0.086, 0.078, 0.102, 0.56))

# ==============================================================================
# CHARACTERS — Level Devil Split Runner Roster (All 5 Unlocked) + Particle Trail Customizer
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
	title_lbl.text = "SELECT RUNNER"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(20, int(roundf(26.0 * s))), UITheme.TEXT_INK, 900, 3)
	hdr.add_child(title_lbl)

	var count_badge := PanelContainer.new()
	count_badge.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	count_badge.add_theme_stylebox_override("panel", UITheme.make_stylebox(UITheme.BG_DARKEST, UITheme.BG_DARKEST, 2, int(roundf(12.0 * s)), int(roundf(6.0 * s)), 4, 2))
	var count_lbl := Label.new()
	count_lbl.text = "05 / 05 UNLOCKED"
	UITheme.apply_label(count_lbl, maxi(11, int(roundf(13.0 * s))), UITheme.ACCENT_YELLOW, 900, 1)
	count_badge.add_child(count_lbl)
	hdr.add_child(count_badge)

	# 2. Split 2-Column Landscape Stage: Left = 5 Unlocked Runners, Right = Dark Charcoal Inspector + Dash/Jump FX Customizer
	var split := HBoxContainer.new()
	split.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	split.size_flags_vertical = Control.SIZE_EXPAND_FILL
	split.add_theme_constant_override("separation", int(roundf(maxf(14.0, 22.0 * s))))
	modal_content.add_child(split)

	var left_grid := GridContainer.new()
	left_grid.columns = 2
	left_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	left_grid.size_flags_vertical = Control.SIZE_EXPAND_FILL
	left_grid.size_flags_stretch_ratio = 1.15
	left_grid.add_theme_constant_override("h_separation", int(roundf(maxf(10.0, 14.0 * s))))
	left_grid.add_theme_constant_override("v_separation", int(roundf(maxf(10.0, 12.0 * s))))
	split.add_child(left_grid)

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
		var card_bg: Color = UITheme.ACCENT_YELLOW if equipped else UITheme.ESPRESSO_BTN
		UITheme.style_panel(card, card_bg, UITheme.BG_DARKEST, 3, int(roundf(12.0 * s)), int(roundf(10.0 * s)), 4)

		var row := HBoxContainer.new()
		row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		row.size_flags_vertical = Control.SIZE_EXPAND_FILL
		row.add_theme_constant_override("separation", int(roundf(maxf(10.0, 14.0 * s))))
		card.add_child(row)

		var spr := Control.new()
		var spr_dim: float = maxf(64.0, 78.0 * s)
		spr.custom_minimum_size = Vector2(spr_dim, spr_dim)
		spr.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		var cap_cid: String = cid
		var cap_eq: bool = equipped
		spr.draw.connect(func():
			var r_s := Rect2(Vector2.ZERO, spr.size)
			spr.draw_rect(r_s, UITheme.BG_PARCHMENT)
			spr.draw_rect(r_s, UITheme.BG_DARKEST, false, 2.0)
			var psc: float = clampf(minf(r_s.size.x / 20.0, r_s.size.y / 26.0), 1.8, 3.0)
			var hop: float = -absf(sin(_bg_time * 4.5)) * 2.5 * s if (cap_eq and not SettingsManager.reduced_motion) else 0.0
			var px0: float = (r_s.size.x - 16.0 * psc) * 0.5
			var py0: float = (r_s.size.y - 22.0 * psc) * 0.58 + hop
			spr.draw_set_transform(Vector2(px0, py0), 0.0, Vector2(psc, psc))
			CharacterSpriteDrawer.draw_character(spr, cap_cid, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, cap_eq, true)
			spr.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		)
		_character_portraits.append(spr)
		row.add_child(spr)

		var meta_v := VBoxContainer.new()
		meta_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		meta_v.alignment = BoxContainer.ALIGNMENT_CENTER
		meta_v.add_theme_constant_override("separation", 4)
		row.add_child(meta_v)

		var name_l := Label.new()
		name_l.text = cname
		UITheme.apply_label(name_l, maxi(15, int(roundf(19.0 * s))), UITheme.TEXT_INK, 900, 2)
		meta_v.add_child(name_l)

		var sub_l := Label.new()
		sub_l.text = crole
		sub_l.clip_text = true
		UITheme.apply_label(sub_l, maxi(10, int(roundf(11.5 * s))), Color("#4A4452") if not equipped else UITheme.TEXT_INK, 700, 0)
		meta_v.add_child(sub_l)

		var tag_l := Label.new()
		tag_l.text = "● EQUIPPED" if equipped else "UNLOCKED"
		UITheme.apply_label(tag_l, maxi(9, int(roundf(11.0 * s))), UITheme.ACCENT_CRIMSON if equipped else Color("#5C5566"), 900, 1)
		meta_v.add_child(tag_l)

		card.gui_input.connect(func(ev: InputEvent):
			if (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed) or (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed and (ev as InputEventMouseButton).button_index == MOUSE_BUTTON_LEFT):
				AudioManager.play_sfx("ui_click")
				_preview_character_id = cap_cid
				ProgressManager.select_character(cap_cid)
				_refresh_labels()
				_build_characters_ui()
		)
		left_grid.add_child(card)

	# Right Column: Dark Charcoal Inspector + Live Animated FX Preview + Dash/Jump FX Color Pickers
	var inspector := PanelContainer.new()
	inspector.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inspector.size_flags_vertical = Control.SIZE_EXPAND_FILL
	inspector.size_flags_stretch_ratio = 0.95
	UITheme.style_panel(inspector, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(16.0 * s)), int(roundf(14.0 * s)), 4)
	split.add_child(inspector)

	var insp_v := VBoxContainer.new()
	insp_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	insp_v.size_flags_vertical = Control.SIZE_EXPAND_FILL
	insp_v.add_theme_constant_override("separation", int(roundf(maxf(8.0, 10.0 * s))))
	inspector.add_child(insp_v)

	var p_cid: String = str(preview_char_data.get("id", "char_niko"))
	var p_name: String = str(preview_char_data.get("name", "Niko")).to_upper()

	var top_info := HBoxContainer.new()
	top_info.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_info.add_theme_constant_override("separation", 10)
	insp_v.add_child(top_info)

	var text_v := VBoxContainer.new()
	text_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	text_v.add_theme_constant_override("separation", 2)
	top_info.add_child(text_v)

	var p_title := Label.new()
	p_title.text = p_name
	UITheme.apply_label(p_title, maxi(18, int(roundf(22.0 * s))), UITheme.ACCENT_YELLOW, 900, 2)
	text_v.add_child(p_title)

	var p_desc := Label.new()
	p_desc.text = str(preview_char_data.get("abilityDesc", "Agile vault runner."))
	p_desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	UITheme.apply_label(p_desc, maxi(11, int(roundf(12.5 * s))), UITheme.TEXT_SECONDARY, 600, 0)
	text_v.add_child(p_desc)

	# Live Animated Runner + Particle Trail FX Preview Stage
	var fx_stage := Control.new()
	fx_stage.custom_minimum_size = Vector2(0.0, maxf(76.0, 96.0 * s))
	fx_stage.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	fx_stage.size_flags_vertical = Control.SIZE_EXPAND_FILL
	var cap_prev_cid: String = p_cid
	fx_stage.draw.connect(func():
		var rs := Rect2(Vector2.ZERO, fx_stage.size)
		fx_stage.draw_rect(rs, UITheme.BG_PARCHMENT)
		var fl_y: float = rs.size.y * 0.78
		fx_stage.draw_rect(Rect2(0.0, fl_y, rs.size.x, rs.size.y - fl_y), UITheme.BG_DARKEST)
		var cyc: float = fposmod(_bg_time * 1.15, 2.0)
		var is_jumping_demo: bool = cyc >= 1.15
		var jump_t: float = clampf((cyc - 1.15) / 0.75, 0.0, 1.0) if is_jumping_demo else 0.0
		var hop_y: float = sin(jump_t * PI) * (rs.size.y * 0.34) if (is_jumping_demo and not SettingsManager.reduced_motion) else 0.0
		var rx_c: float = rs.size.x * 0.62
		var psc: float = clampf(rs.size.y / 38.0, 1.8, 3.0)
		var dash_c := Color(SettingsManager.dash_fx_color)
		var jump_c := Color(SettingsManager.jump_fx_color)
		# Live Dash / Run FX trailing pixels behind runner
		for di in range(5):
			var phase: float = fposmod(_bg_time * 3.0 + float(di) * 0.20, 1.0)
			var dx_p: float = rx_c - (12.0 + phase * rs.size.x * 0.42)
			var dy_p: float = (fl_y - 10.0 * psc - hop_y * 0.5) + sin(float(di) * 2.1 + _bg_time * 6.0) * 5.0
			var sz_p: float = maxf(3.0, (7.5 - phase * 4.5) * s)
			fx_stage.draw_rect(Rect2(dx_p, dy_p, sz_p, sz_p), Color(dash_c.r, dash_c.g, dash_c.b, 1.0 - phase * 0.78))
		# Live Jump FX burst particles near launch/landing
		var burst_t: float = fposmod(cyc - 1.15, 2.0) if is_jumping_demo else (cyc + 0.85)
		if burst_t >= 0.0 and burst_t <= 0.55:
			var bt: float = burst_t / 0.55
			for ji in range(6):
				var ang: float = -PI * 0.15 - float(ji) * (PI * 0.70 / 5.0)
				var dist: float = (8.0 + bt * 34.0) * s
				var jx: float = rx_c + cos(ang) * dist
				var jy: float = fl_y - 4.0 + sin(ang) * dist * 0.75
				var jsz: float = maxf(3.0, (7.0 - bt * 4.0) * s)
				var jc: Color = UITheme.TEXT_MAIN if (ji % 3 == 0) else jump_c
				fx_stage.draw_rect(Rect2(jx - jsz * 0.5, jy - jsz * 0.5, jsz, jsz), Color(jc.r, jc.g, jc.b, 1.0 - bt * 0.85))
		var rx0: float = rx_c - 8.0 * psc
		var ry0: float = fl_y - 22.0 * psc - hop_y
		fx_stage.draw_set_transform(Vector2(rx0, ry0), 0.0, Vector2(psc, psc))
		CharacterSpriteDrawer.draw_character(fx_stage, cap_prev_cid, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, true, not is_jumping_demo)
		fx_stage.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
		fx_stage.draw_rect(rs, UITheme.BG_DARKEST, false, 3.0)
	)
	_character_portraits.append(fx_stage)
	insp_v.add_child(fx_stage)

	# Particle Trail Customizer: DASH / RUN FX + JUMP FX color swatch rows
	insp_v.add_child(_build_trail_fx_picker_row("DASH / RUN FX", SettingsManager.dash_fx_color, s, func(hex_col: String):
		AudioManager.play_sfx("ui_click")
		SettingsManager.set_trail_fx_colors(hex_col, SettingsManager.jump_fx_color, true)
		_build_characters_ui()
	))
	insp_v.add_child(_build_trail_fx_picker_row("JUMP FX", SettingsManager.jump_fx_color, s, func(hex_col: String):
		AudioManager.play_sfx("ui_click")
		SettingsManager.set_trail_fx_colors(SettingsManager.dash_fx_color, hex_col, true)
		_build_characters_ui()
	))

	# Bottom Signal Crimson CTA: PLAY AS <NAME>
	var act_btn := Button.new()
	act_btn.text = "PLAY AS %s" % p_name
	act_btn.custom_minimum_size = Vector2(0.0, maxf(50.0, 58.0 * s))
	act_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_primary_button(act_btn, maxi(15, int(roundf(18.0 * s))))
	act_btn.pressed.connect(func():
		ProgressManager.select_character(p_cid)
		_refresh_labels()
		_on_play_pressed()
	)
	insp_v.add_child(act_btn)

func _build_trail_fx_picker_row(label_txt: String, active_hex: String, s: float, on_pick: Callable) -> VBoxContainer:
	var wrap := VBoxContainer.new()
	wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	wrap.add_theme_constant_override("separation", 6)

	var lbl := Label.new()
	lbl.text = label_txt
	UITheme.apply_label(lbl, maxi(11, int(roundf(12.5 * s))), UITheme.TEXT_MAIN, 900, 1)
	wrap.add_child(lbl)

	var sw_row := HBoxContainer.new()
	sw_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	sw_row.alignment = BoxContainer.ALIGNMENT_BEGIN
	sw_row.add_theme_constant_override("separation", int(roundf(maxf(8.0, 10.0 * s))))
	wrap.add_child(sw_row)

	var clean_active: String = active_hex.strip_edges().to_upper()
	var sw_dim: float = clampf(44.0 * s, 36.0, 52.0)
	for preset in SaveManagerSingleton.VALID_TRAIL_FX_COLORS:
		var hex_val: String = str(preset["hex"]).to_upper()
		var is_sel: bool = (hex_val == clean_active)
		var sw_btn := Button.new()
		sw_btn.custom_minimum_size = Vector2(sw_dim, sw_dim)
		sw_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		sw_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		sw_btn.tooltip_text = str(preset["label"])
		sw_btn.text = "✓" if is_sel else ""
		var col := Color(hex_val)
		var check_fg: Color = UITheme.TEXT_INK if (col.get_luminance() > 0.55) else UITheme.TEXT_MAIN
		var is_dark_swatch: bool = col.get_luminance() < 0.08
		var border_c: Color = UITheme.TEXT_MAIN if is_sel else (Color("#5A5463") if is_dark_swatch else UITheme.BG_DARKEST)
		UITheme.style_state_button(sw_btn, col, col.lightened(0.08), check_fg, border_c, 3 if is_sel else 2, maxi(13, int(roundf(16.0 * s))), 900, 5, 3)
		var cap_hex: String = hex_val
		sw_btn.pressed.connect(func():
			on_pick.call(cap_hex)
		)
		sw_row.add_child(sw_btn)
	return wrap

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
	cont_btn.custom_minimum_size = Vector2(maxf(320.0, 420.0 * s), maxf(54.0, 64.0 * s))
	cont_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	UITheme.style_primary_button(cont_btn, maxi(16, int(roundf(20.0 * s))))
	cont_btn.pressed.connect(func():
		_transition_to_level(rec_id)
	)
	body_v.add_child(cont_btn)

# ==============================================================================
# SETTINGS MODAL (Full-Width Thumb-Friendly Landscape Cards)
# ==============================================================================
func _build_settings_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.45)

	var hdr := HBoxContainer.new()
	hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	modal_content.add_child(hdr)
	hdr.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "SETTINGS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(22, int(roundf(30.0 * s))), UITheme.TEXT_INK, 900, 3)
	hdr.add_child(title_lbl)

	var stats_btn := Button.new()
	stats_btn.text = "STATS"
	stats_btn.custom_minimum_size = Vector2(maxf(104.0, 126.0 * s), maxf(46.0, 54.0 * s))
	UITheme.style_secondary_button(stats_btn, maxi(14, int(roundf(16.0 * s))), UITheme.BG_DARKEST)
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
	card.custom_minimum_size = Vector2(clampf(minf(vp.x * 0.78, 880.0 * maxf(0.86, s)), 560.0, minf(900.0, vp.x - 44.0)), 0.0)
	card.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	UITheme.style_panel(card, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(22.0 * s)), int(roundf(18.0 * s)), 6)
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
