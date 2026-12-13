extends Control

## Official Native Android Landscape Main Menu for UNSTABLE.
## 1:1 Visual, Layout, Animation & Feature Parity with Web:
## - Boot / Loading Screen with Niko mid-leap, cracked colliding yellow block halves, twin golden doorways & 20-segment progress bar
## - Main Menu with top/bottom espresso architectural bars & hazard-stripe corners, custom UNSTABLE logo, 4 icon buttons, clickable Stage Preview card, clickable bottom SAVED bar
## - Level Map (Dark Blueprint, 5 rich diorama cards, active yellow hazard stripe, drawn golden padlocks, W01..W04 tabs + swipe, clickable star stats pill)
## - Characters (Amber Blueprint, 5 previewable cards + bottom Selected Character Action Bar with ability descriptions)
## - Progress Stats Dashboard (Amber Blueprint, Stages Cleared / Fragments / Best Times / 4-World Breakdown / Continue CTA)
## - Settings (Amber Blueprint, clean centered card + STATS button + Touch Control Studio)
## - Snappy 6-column shutter wipe transitions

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
@onready var runner_preview: Control = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/RunnerPreview
@onready var world_status_label: Label = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/WorldStatusLabel
@onready var character_chip: Label = $SafeAreaMargin/RootVBox/CenterHBox/ShowcaseColumn/CharacterChip

@onready var modal_backdrop: Control = $ModalBackdrop
@onready var modal_margin: MarginContainer = $ModalBackdrop/ModalMargin
@onready var modal_panel: VBoxContainer = $ModalBackdrop/ModalMargin/ModalPanel
@onready var modal_content: VBoxContainer = $ModalBackdrop/ModalMargin/ModalPanel/ModalContent
@onready var shutter_overlay: Control = $ShutterOverlay

var _active_modal: String = "" # "" | "roadmap" | "characters" | "settings" | "progress"
var _selected_world_index: int = 0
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
const BOOT_DURATION: float = 1.25

# 6-Column Shutter Transition state
var _shutter_active: bool = false
var _shutter_closing: bool = false
var _shutter_progress: float = 0.0
var _shutter_label: String = ""
var _shutter_done_cb: Callable = Callable()

# Touch swipe tracking for Level Map world switching
var _swipe_pointer: int = -1
var _swipe_start_x: float = 0.0

# Clickable bottom progress bar rect (computed in _draw)
var _bottom_bar_rect: Rect2 = Rect2()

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
		_start_boot_sequence()
	else:
		_boot_shown = true
		if DisplayServer.get_name() != "headless" and not SettingsManager.reduced_motion:
			_play_shutter(false, "READY")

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
	_boot_progress = 0.12
	_boot_overlay.visible = true
	_boot_overlay.modulate.a = 1.0
	_boot_overlay.queue_redraw()

func _finish_boot_sequence() -> void:
	if not _boot_active:
		return
	_boot_active = false
	_boot_progress = 1.0
	_boot_overlay.visible = false
	if not SettingsManager.reduced_motion and DisplayServer.get_name() != "headless":
		_play_shutter(false, "READY")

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
	var cur_world: int = _get_active_world_number()

	# Warm amber blueprint grid matching Web BootLoadingContent
	UITheme.draw_blueprint_grid(_boot_overlay, Rect2(Vector2.ZERO, vp), false, cur_world, maxf(24.0, roundf(36.0 * s)))

	# Top & bottom dark espresso trim bars
	var bar_h: float = maxf(30.0, 42.0 * s)
	_boot_overlay.draw_rect(Rect2(0.0, 0.0, vp.x, bar_h), UITheme.BG_PRIMARY)
	_boot_overlay.draw_line(Vector2(0.0, bar_h), Vector2(vp.x, bar_h), UITheme.BG_DARKEST, 3.0)
	_boot_overlay.draw_rect(Rect2(0.0, vp.y - bar_h, vp.x, bar_h), UITheme.BG_PRIMARY)
	_boot_overlay.draw_line(Vector2(0.0, vp.y - bar_h), Vector2(vp.x, vp.y - bar_h), UITheme.BG_DARKEST, 3.0)

	var hdr_fs: int = maxi(12, int(roundf(15.0 * s)))
	_boot_overlay.draw_string(UITheme.font_bold(), Vector2(22.0 * s, bar_h * 0.68), "LOADING PROTOCOL", HORIZONTAL_ALIGNMENT_LEFT, vp.x * 0.45, hdr_fs, UITheme.BG_SANDSTONE)
	_boot_overlay.draw_string(UITheme.font_bold(), Vector2(vp.x * 0.5, bar_h * 0.68), "BUILD v1.0.4", HORIZONTAL_ALIGNMENT_RIGHT, vp.x * 0.5 - 22.0 * s, hdr_fs, UITheme.BG_SANDSTONE)

	var done_count: int = ProgressManager.get_total_completed_count()
	_boot_overlay.draw_string(UITheme.font_bold(), Vector2(22.0 * s, vp.y - bar_h * 0.30), "SAVED: %02d / %d" % [done_count, ProgressManager.TOTAL_LEVELS], HORIZONTAL_ALIGNMENT_LEFT, vp.x * 0.45, hdr_fs, UITheme.BG_SANDSTONE)
	_boot_overlay.draw_string(UITheme.font_bold(), Vector2(vp.x * 0.5, vp.y - bar_h * 0.30), "4 WORLDS  ·  20 LEVELS", HORIZONTAL_ALIGNMENT_RIGHT, vp.x * 0.5 - 22.0 * s, hdr_fs, UITheme.BG_SANDSTONE)

	# Ambient dust particles
	for d in _dust:
		var mx: float = float(d["nx"]) * vp.x
		var my: float = fposmod(float(d["ny"]) - _bg_time * float(d["spd"]) * 1.6, 1.0) * vp.y
		var dsz: float = float(d["size"]) * s
		_boot_overlay.draw_rect(Rect2(roundf(mx), roundf(my), dsz, dsz), Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.25))

	var cx: float = vp.x * 0.5
	var cy: float = vp.y * 0.47

	# Mid-leap Pixel Niko with Crimson Scarf & Cyan Eyes above logo
	var char_sc: float = 3.2 * s
	var hop_y: float = -absf(sin(_bg_time * 5.2)) * 8.0 * s
	_boot_overlay.draw_set_transform(Vector2(cx - 8.0 * char_sc, cy - 156.0 * s + hop_y), 0.0, Vector2(char_sc, char_sc))
	CharacterSpriteDrawer.draw_character(_boot_overlay, ProgressManager.selected_character_id, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, true, false)
	_boot_overlay.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Bold Dark Espresso UNSTABLE Title (matching Web BootLoadingContent)
	var title_fs: int = maxi(42, int(roundf(74.0 * s)))
	var title_y: float = cy - 12.0 * s
	_boot_overlay.draw_string(UITheme.font_display(), Vector2(3.0 * s, title_y + 3.0 * s), "UNSTABLE", HORIZONTAL_ALIGNMENT_CENTER, vp.x, title_fs, Color(0.969, 0.953, 0.910, 0.35))
	_boot_overlay.draw_string(UITheme.font_display(), Vector2(0.0, title_y), "UNSTABLE", HORIZONTAL_ALIGNMENT_CENTER, vp.x, title_fs, UITheme.BG_PRIMARY)

	# Two Tilted Collapsing Hazard-Yellow Block Halves + Falling Crumbs
	var block_y: float = cy + 16.0 * s
	# Left half (-8 deg)
	_boot_overlay.draw_set_transform(Vector2(cx - 24.0 * s, block_y + 14.0 * s), deg_to_rad(-8.0), Vector2.ONE)
	var lh := Rect2(-22.0 * s, -12.0 * s, 44.0 * s, 24.0 * s)
	_boot_overlay.draw_rect(lh, UITheme.ACCENT_YELLOW)
	UITheme.draw_hazard_stripes(_boot_overlay, Rect2(lh.position.x, lh.position.y + 16.0 * s, lh.size.x, 8.0 * s), 4.0 * s)
	_boot_overlay.draw_rect(lh, UITheme.BG_PRIMARY, false, 2.5 * s)
	# Right half (+11 deg)
	_boot_overlay.draw_set_transform(Vector2(cx + 26.0 * s, block_y + 16.0 * s), deg_to_rad(11.0), Vector2.ONE)
	var rh := Rect2(-22.0 * s, -12.0 * s, 44.0 * s, 24.0 * s)
	_boot_overlay.draw_rect(rh, UITheme.ACCENT_YELLOW)
	UITheme.draw_hazard_stripes(_boot_overlay, Rect2(rh.position.x, rh.position.y + 16.0 * s, rh.size.x, 8.0 * s), 4.0 * s)
	_boot_overlay.draw_rect(rh, UITheme.BG_PRIMARY, false, 2.5 * s)
	_boot_overlay.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	# Falling pixel crumbs
	var fall_off: float = fposmod(_bg_time * 24.0, 14.0) * s
	_boot_overlay.draw_rect(Rect2(cx - 8.0 * s, block_y + 34.0 * s + fall_off * 0.4, 5.0 * s, 5.0 * s), UITheme.BG_PRIMARY)
	_boot_overlay.draw_rect(Rect2(cx + 6.0 * s, block_y + 38.0 * s + fall_off * 0.7, 4.0 * s, 4.0 * s), UITheme.ACCENT_YELLOW)
	_boot_overlay.draw_rect(Rect2(cx - 1.0 * s, block_y + 44.0 * s + fall_off * 0.5, 4.0 * s, 4.0 * s), UITheme.BG_PRIMARY)

	# Tagline
	var tag_fs: int = maxi(13, int(roundf(18.0 * s)))
	_boot_overlay.draw_string(UITheme.get_font(800, 4), Vector2(0.0, cy + 92.0 * s), "THINK  ·  JUMP  ·  SURVIVE", HORIZONTAL_ALIGNMENT_CENTER, vp.x, tag_fs, UITheme.BG_PRIMARY)

	# Twin Open Golden Doorways Flanking the 20-Segment LOADING... Bar
	var pb_w: float = clampf(430.0 * s, 210.0, vp.x * 0.46)
	var pb_h: float = maxf(24.0, 30.0 * s)
	var pb_x: float = cx - pb_w * 0.5
	var pb_y: float = cy + 148.0 * s

	var door_w: float = 42.0 * s
	var door_h: float = 54.0 * s
	var door_y: float = pb_y + pb_h - door_h
	_draw_boot_flank_door(_boot_overlay, Rect2(pb_x - door_w - 20.0 * s, door_y, door_w, door_h))
	_draw_boot_flank_door(_boot_overlay, Rect2(pb_x + pb_w + 20.0 * s, door_y, door_w, door_h))

	var load_fs: int = maxi(13, int(roundf(18.0 * s)))
	_boot_overlay.draw_string(UITheme.get_font(800, 3), Vector2(0.0, pb_y - 10.0 * s), "LOADING...", HORIZONTAL_ALIGNMENT_CENTER, vp.x, load_fs, UITheme.BG_PRIMARY)

	var pb_box := Rect2(pb_x, pb_y, pb_w, pb_h)
	_boot_overlay.draw_rect(pb_box, UITheme.BG_PRIMARY)
	_boot_overlay.draw_rect(pb_box, UITheme.BG_DARKEST, false, 3.0)
	var segs: int = 20
	var inner_pad: float = 5.0 * s
	var seg_gap: float = maxf(2.0, 3.0 * s)
	var seg_w: float = (pb_w - inner_pad * 2.0 - seg_gap * float(segs - 1)) / float(segs)
	var filled_segs: int = int(floorf(_boot_progress * float(segs) + 0.001))
	for si in range(segs):
		var sx: float = pb_x + inner_pad + float(si) * (seg_w + seg_gap)
		var scol: Color = UITheme.ACCENT_YELLOW if si < filled_segs else Color("#2C2016")
		_boot_overlay.draw_rect(Rect2(sx, pb_y + inner_pad, seg_w, pb_h - inner_pad * 2.0), scol)

func _draw_boot_flank_door(ctrl: CanvasItem, r: Rect2) -> void:
	ctrl.draw_rect(r, UITheme.BG_PRIMARY)
	ctrl.draw_rect(Rect2(r.position.x + r.size.x * 0.14, r.position.y + r.size.y * 0.10, r.size.x * 0.72, r.size.y * 0.90), UITheme.ACCENT_YELLOW)
	ctrl.draw_rect(Rect2(r.position.x + r.size.x * 0.24, r.position.y + r.size.y * 0.16, r.size.x * 0.52, r.size.y * 0.84), Color("#FFF4B8"))
	UITheme.draw_hazard_stripes(ctrl, Rect2(r.position.x + r.size.x * 0.06, r.position.y + r.size.y * 0.10, r.size.x * 0.12, r.size.y * 0.90), 4.0)
	ctrl.draw_rect(r, UITheme.BG_DARKEST, false, 2.0)

func _setup_control_editor() -> void:
	_control_editor = ControlEditor.new()
	_control_editor.visible = false
	_control_editor.z_index = 40
	add_child(_control_editor)
	_control_editor.editor_saved.connect(func(_s: Dictionary):
		if _active_modal == "settings":
			_build_settings_ui()
	)
	_control_editor.editor_closed.connect(func():
		if _active_modal == "settings":
			_build_settings_ui()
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

func _get_active_world_number() -> int:
	var rec_id: String = ProgressManager.get_recommended_level_id()
	var lvl_def: Dictionary = LevelDatabase.get_level_by_id(rec_id)
	var num: int = int(lvl_def.get("number", 1))
	return clampi(int((num - 1) / 5) + 1, 1, 4)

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
		queue_redraw()
		logo_canvas.queue_redraw()
		runner_preview.queue_redraw()
		for p in _character_portraits:
			if is_instance_valid(p):
				p.queue_redraw()

func _apply_theme() -> void:
	UITheme.style_primary_button(play_button, 22)
	play_button.icon = UITheme.get_button_icon("play", 20, UITheme.BG_PRIMARY)
	play_button.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER

	UITheme.style_secondary_button(roadmap_button, 19, UITheme.BG_PRIMARY)
	roadmap_button.icon = UITheme.get_button_icon("map", 20, UITheme.TEXT_MAIN)
	roadmap_button.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER

	UITheme.style_secondary_button(characters_button, 19, UITheme.BG_PRIMARY)
	characters_button.icon = UITheme.get_button_icon("runner", 20, UITheme.TEXT_MAIN)
	characters_button.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER

	UITheme.style_secondary_button(settings_button, 19, UITheme.BG_PRIMARY)
	settings_button.icon = UITheme.get_button_icon("gear", 20, UITheme.TEXT_MAIN)
	settings_button.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER

	UITheme.apply_label(world_status_label, 16, UITheme.BG_PRIMARY, 900, 1)
	UITheme.apply_label(character_chip, 14, UITheme.BG_PRIMARY, 700, 1)

func _apply_android_safe_area() -> void:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var top_bar_h: float = maxf(26.0, 34.0 * s)
	var bot_bar_h: float = maxf(36.0, 48.0 * s)

	var pad_l: float = maxf(20.0, 48.0 * s)
	var pad_r: float = maxf(20.0, 48.0 * s)
	var pad_t: float = top_bar_h + maxf(10.0, 18.0 * s)
	var pad_b: float = bot_bar_h + maxf(10.0, 18.0 * s)

	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var scr: Vector2i = DisplayServer.screen_get_size()
	if scr.x > 0 and scr.y > 0:
		pad_l = maxf(pad_l, (float(safe_rect.position.x) / float(scr.x)) * vp.x + 12.0)
		pad_r = maxf(pad_r, (float(scr.x - safe_rect.end.x) / float(scr.x)) * vp.x + 12.0)
		pad_t = maxf(pad_t, (float(safe_rect.position.y) / float(scr.y)) * vp.y + top_bar_h + 6.0)
		pad_b = maxf(pad_b, (float(scr.y - safe_rect.end.y) / float(scr.y)) * vp.y + bot_bar_h + 6.0)

	safe_margin.add_theme_constant_override("margin_left", int(roundf(pad_l)))
	safe_margin.add_theme_constant_override("margin_right", int(roundf(pad_r)))
	safe_margin.add_theme_constant_override("margin_top", int(roundf(pad_t)))
	safe_margin.add_theme_constant_override("margin_bottom", int(roundf(pad_b)))

	center_hbox.add_theme_constant_override("separation", int(roundf(maxf(20.0, 44.0 * s))))
	left_column.custom_minimum_size = Vector2(clampf(360.0 * s, 210.0, 420.0), 0.0)
	left_column.add_theme_constant_override("separation", int(roundf(maxf(10.0, 18.0 * s))))
	logo_canvas.custom_minimum_size = Vector2(clampf(320.0 * s, 210.0, 420.0), clampf(124.0 * s, 76.0, 152.0))
	menu_buttons.add_theme_constant_override("separation", int(roundf(maxf(8.0, 14.0 * s))))

	play_button.alignment = HORIZONTAL_ALIGNMENT_CENTER
	for sec_b in [roadmap_button, characters_button, settings_button]:
		sec_b.alignment = HORIZONTAL_ALIGNMENT_CENTER

	var btn_h: float = clampf(56.0 * s, 40.0, 64.0)
	var btn_fs_p: int = maxi(15, int(roundf(22.0 * s)))
	var btn_fs_s: int = maxi(14, int(roundf(19.0 * s)))
	play_button.custom_minimum_size = Vector2(0.0, btn_h)
	UITheme.style_primary_button(play_button, btn_fs_p)
	for sec_b in [roadmap_button, characters_button, settings_button]:
		sec_b.custom_minimum_size = Vector2(0.0, btn_h)
		UITheme.style_secondary_button(sec_b, btn_fs_s, UITheme.BG_PRIMARY)

	runner_preview.custom_minimum_size = Vector2(clampf(460.0 * s, 250.0, 580.0), clampf(296.0 * s, 176.0, 384.0))
	UITheme.apply_label(world_status_label, maxi(12, int(roundf(16.0 * s))), UITheme.BG_PRIMARY, 900, 1)
	UITheme.apply_label(character_chip, maxi(11, int(roundf(14.0 * s))), UITheme.BG_PRIMARY, 700, 1)

	# Full-screen modal safe margins (anchors handle sizing cleanly)
	var m_pad_x: int = int(roundf(maxf(16.0, 28.0 * s)))
	var m_pad_y: int = int(roundf(maxf(12.0, 18.0 * s)))
	modal_margin.add_theme_constant_override("margin_left", m_pad_x)
	modal_margin.add_theme_constant_override("margin_right", m_pad_x)
	modal_margin.add_theme_constant_override("margin_top", m_pad_y)
	modal_margin.add_theme_constant_override("margin_bottom", m_pad_y)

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
	var world_num: int = clampi(int((num - 1) / 5) + 1, 1, 4)
	var stage_in_world: int = ((num - 1) % 5) + 1
	var w_info: Dictionary = LevelDatabase.get_world_by_id("world_%02d" % world_num)
	var w_title: String = str(w_info.get("title", "SUN-BAKED VAULT")).to_upper()
	var char_data: Dictionary = LevelDatabase.get_character_by_id(ProgressManager.selected_character_id)

	world_status_label.text = "WORLD %d - STAGE %d  ·  %s" % [world_num, stage_in_world, w_title]
	character_chip.text = "RUNNER: %s" % str(char_data.get("name", "Niko")).to_upper()
	queue_redraw()
	runner_preview.queue_redraw()

func _draw() -> void:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var cur_world: int = _get_active_world_number()

	# 1. Warm Amber Blueprint Grid Background (subtly world-tinted)
	UITheme.draw_blueprint_grid(self, Rect2(Vector2.ZERO, vp), false, cur_world, maxf(24.0, roundf(34.0 * s)))

	# 2. Top Architectural Espresso Bar with Diagonal Hazard Stripes on BOTH corners
	var top_h: float = maxf(26.0, 34.0 * s)
	var stripe_w: float = maxf(36.0, 56.0 * s)
	draw_rect(Rect2(0.0, 0.0, vp.x, top_h), UITheme.BG_PRIMARY)
	draw_line(Vector2(0.0, top_h), Vector2(vp.x, top_h), UITheme.BG_DARKEST, 3.0)
	UITheme.draw_hazard_stripes(self, Rect2(0.0, 0.0, stripe_w, top_h), 7.0)
	UITheme.draw_hazard_stripes(self, Rect2(vp.x - stripe_w, 0.0, stripe_w, top_h), 7.0)
	draw_line(Vector2(stripe_w, 0.0), Vector2(stripe_w, top_h), UITheme.BG_DARKEST, 2.0)
	draw_line(Vector2(vp.x - stripe_w, 0.0), Vector2(vp.x - stripe_w, top_h), UITheme.BG_DARKEST, 2.0)

	# 3. Bottom Architectural Espresso Bar with Diagonal Hazard Stripes + 20-Segment SAVED Progress Bar
	var bot_h: float = maxf(36.0, 48.0 * s)
	var by: float = vp.y - bot_h
	_bottom_bar_rect = Rect2(0.0, by, vp.x, bot_h)
	draw_rect(_bottom_bar_rect, UITheme.BG_PRIMARY)
	draw_line(Vector2(0.0, by), Vector2(vp.x, by), UITheme.BG_DARKEST, 3.0)
	UITheme.draw_hazard_stripes(self, Rect2(0.0, by, stripe_w, bot_h), 7.0)
	UITheme.draw_hazard_stripes(self, Rect2(vp.x - stripe_w, by, stripe_w, bot_h), 7.0)
	draw_line(Vector2(stripe_w, by), Vector2(stripe_w, vp.y), UITheme.BG_DARKEST, 2.0)
	draw_line(Vector2(vp.x - stripe_w, by), Vector2(vp.x - stripe_w, vp.y), UITheme.BG_DARKEST, 2.0)

	var done: int = ProgressManager.get_total_completed_count()
	var total: int = ProgressManager.TOTAL_LEVELS
	var bf: int = maxi(12, int(roundf(14.0 * s)))
	var f_saved: Font = UITheme.get_font(900, 1)
	var f_right: Font = UITheme.get_font(800, 1)
	var saved_txt: String = "SAVED: %02d / %d" % [done, total]
	var right_txt: String = "4 WORLDS  ·  20 STAGES"
	var left_x: float = stripe_w + 18.0 * s
	var right_edge_x: float = vp.x - stripe_w - 18.0 * s
	var left_w: float = f_saved.get_string_size(saved_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, bf).x
	var right_w: float = f_right.get_string_size(right_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, bf).x
	var baseline_y: float = by + (bot_h + float(bf) * 0.72) * 0.5

	draw_string(f_saved, Vector2(left_x, baseline_y), saved_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, bf, UITheme.TEXT_MAIN)
	draw_string(f_right, Vector2(right_edge_x - right_w, baseline_y), right_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, bf, UITheme.BG_SANDSTONE)

	# Symmetrically Centered 20-Segment Hazard Yellow Progress Strip
	var avail_left: float = left_x + left_w + 18.0 * s
	var avail_right: float = right_edge_x - right_w - 18.0 * s
	var max_strip_w: float = maxf(96.0, avail_right - avail_left)
	var seg_box_w: float = minf(max_strip_w, clampf(420.0 * s, 140.0, 460.0))
	var seg_box_x: float = avail_left + (max_strip_w - seg_box_w) * 0.5
	var seg_box_h: float = maxf(14.0, 18.0 * s)
	var seg_box_y: float = by + (bot_h - seg_box_h) * 0.5
	var seg_box := Rect2(seg_box_x, seg_box_y, seg_box_w, seg_box_h)
	draw_rect(seg_box, UITheme.BG_SECONDARY)
	draw_rect(seg_box, UITheme.HAIRLINE_LIGHT, false, 1.5)
	var pad: float = 3.0
	var gap: float = 2.0
	var sw: float = (seg_box_w - pad * 2.0 - gap * 19.0) / 20.0
	for si in range(20):
		var sc: Color = UITheme.ACCENT_YELLOW if (si < done) else UITheme.HAIRLINE
		draw_rect(Rect2(seg_box_x + pad + float(si) * (sw + gap), seg_box_y + pad, maxf(1.5, sw), seg_box_h - pad * 2.0), sc)

func _draw_logo_canvas() -> void:
	var sz: Vector2 = logo_canvas.size
	if sz.x <= 4.0 or sz.y <= 4.0:
		return
	UITheme.draw_architectural_logo(logo_canvas, Rect2(Vector2.ZERO, sz), _bg_time)

func _draw_stage_preview_card() -> void:
	var sz: Vector2 = runner_preview.size
	if sz.x <= 12.0 or sz.y <= 12.0:
		return
	var s: float = clampf(minf(sz.x / 420.0, sz.y / 280.0), 0.55, 1.35)
	var cur_world: int = _get_active_world_number()

	# Outer rounded dark espresso card with hard bottom shadow
	var card_r := Rect2(0.0, 0.0, sz.x, sz.y - 6.0)
	var card_sb := UITheme.make_stylebox(UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 4, 0, 0, 14, 7)
	runner_preview.draw_style_box(card_sb, card_r)

	# Dark Header Strip ("— STAGE PREVIEW —")
	var hdr_h: float = maxf(26.0, 34.0 * s)
	var hdr_fs: int = maxi(12, int(roundf(15.0 * s)))
	runner_preview.draw_line(Vector2(20.0 * s, hdr_h * 0.5), Vector2(sz.x * 0.25, hdr_h * 0.5), UITheme.HAIRLINE_LIGHT, 2.0)
	runner_preview.draw_line(Vector2(sz.x * 0.75, hdr_h * 0.5), Vector2(sz.x - 20.0 * s, hdr_h * 0.5), UITheme.HAIRLINE_LIGHT, 2.0)
	runner_preview.draw_string(UITheme.get_font(900, 2), Vector2(0.0, hdr_h * 0.68), "STAGE PREVIEW", HORIZONTAL_ALIGNMENT_CENTER, sz.x, hdr_fs, UITheme.TEXT_MAIN)

	# Bottom Hazard-Stripe Trim Strip inside card
	var haz_h: float = maxf(10.0, 13.0 * s)
	var inner_pad: float = 6.0
	var chamber_r := Rect2(inner_pad, hdr_h, sz.x - inner_pad * 2.0, card_r.size.y - hdr_h - haz_h - inner_pad)
	UITheme.draw_blueprint_grid(runner_preview, chamber_r, false, cur_world, maxf(16.0, roundf(24.0 * s)))

	# Calm, Trap-Free Architectural Masonry Floor & Elevated Stone Step (ZERO hidden trap clues!)
	var floor_y: float = chamber_r.position.y + chamber_r.size.y * 0.68
	var floor_r := Rect2(chamber_r.position.x, floor_y, chamber_r.size.x, chamber_r.end.y - floor_y)
	_draw_preview_masonry(runner_preview, floor_r, s)

	var ledge_w: float = chamber_r.size.x * 0.24
	var ledge_h: float = maxf(12.0, 16.0 * s)
	var ledge_r := Rect2(chamber_r.position.x + chamber_r.size.x * 0.37, floor_y - 34.0 * s, ledge_w, ledge_h)
	_draw_preview_masonry(runner_preview, ledge_r, s)

	# Glowing Golden Architectural Exit Door on the right side
	var door_sc: float = 2.05 * s
	var door_w: float = 28.0 * door_sc
	var door_h: float = 38.0 * door_sc
	var door_x: float = chamber_r.end.x - door_w - chamber_r.size.x * 0.11
	var door_y: float = floor_y - door_h
	runner_preview.draw_set_transform(Vector2(door_x, door_y), 0.0, Vector2(door_sc, door_sc))
	DoorVisual.draw_identical_door(runner_preview, 0.0, 0.0, 28.0, 38.0, _bg_time)
	runner_preview.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Breathing Pixel Character standing calmly ready on the left floor
	var char_sc: float = 2.65 * s
	var bob: float = sin(_bg_time * 3.4) * 1.4 * s if not SettingsManager.reduced_motion else 0.0
	var cx: float = chamber_r.position.x + chamber_r.size.x * 0.18 - 8.0 * char_sc
	var cy: float = floor_y - 22.0 * char_sc + bob
	runner_preview.draw_rect(Rect2(cx + 2.0 * char_sc, floor_y - 2.0, 12.0 * char_sc, 4.0), Color(0.05, 0.03, 0.02, 0.40))
	runner_preview.draw_set_transform(Vector2(cx, cy), 0.0, Vector2(char_sc, char_sc))
	CharacterSpriteDrawer.draw_character(runner_preview, ProgressManager.selected_character_id, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, false, true)
	runner_preview.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)

	# Inner chamber border + bottom hazard stripe strip
	runner_preview.draw_rect(chamber_r, UITheme.BG_PRIMARY, false, 2.5)
	var haz_r := Rect2(inner_pad, chamber_r.end.y, sz.x - inner_pad * 2.0, haz_h)
	UITheme.draw_hazard_stripes(runner_preview, haz_r, 6.0)
	runner_preview.draw_line(Vector2(haz_r.position.x, haz_r.position.y), Vector2(haz_r.end.x, haz_r.position.y), UITheme.BG_DARKEST, 2.0)

func _draw_preview_masonry(ctrl: CanvasItem, r: Rect2, s: float) -> void:
	ctrl.draw_rect(r, UITheme.BG_SECONDARY)
	ctrl.draw_rect(Rect2(r.position.x, r.position.y, r.size.x, 4.0 * s), Color("#3D2B1D"))
	var bw: float = maxf(20.0, 32.0 * s)
	var bh: float = maxf(16.0, 24.0 * s)
	var row: int = 0
	var y: float = r.position.y
	while y < r.end.y:
		ctrl.draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), UITheme.BG_PRIMARY, 1.5)
		var x: float = r.position.x + (bw * 0.5 if row % 2 == 1 else 0.0)
		while x < r.end.x:
			ctrl.draw_line(Vector2(x, y), Vector2(x, minf(r.end.y, y + bh)), UITheme.BG_PRIMARY, 1.5)
			x += bw
		y += bh
		row += 1
	ctrl.draw_rect(r, UITheme.BG_PRIMARY, false, 2.5)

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
	# Horizontal swipe support on Level Map
	if _active_modal == "roadmap":
		if event is InputEventScreenTouch:
			var et: InputEventScreenTouch = event
			if et.pressed:
				_swipe_pointer = et.index
				_swipe_start_x = et.position.x
			elif et.index == _swipe_pointer:
				var dx: float = et.position.x - _swipe_start_x
				_swipe_pointer = -1
				if absf(dx) > 70.0:
					if dx < 0.0 and _selected_world_index < 3:
						_selected_world_index += 1
						AudioManager.play_sfx("ui_click")
						_build_roadmap_ui()
					elif dx > 0.0 and _selected_world_index > 0:
						_selected_world_index -= 1
						AudioManager.play_sfx("ui_click")
						_build_roadmap_ui()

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
	var lvl_def: Dictionary = LevelDatabase.get_level_by_id(level_id)
	var num: int = int(lvl_def.get("number", 1))
	var w_num: int = clampi(int((num - 1) / 5) + 1, 1, 4)
	var st_num: int = ((num - 1) % 5) + 1
	var badge: String = "%d-%d" % [w_num, st_num]
	_play_shutter(true, badge, func():
		get_tree().change_scene_to_file("res://scenes/levels/GameRoom.tscn")
	)

func _on_play_pressed() -> void:
	var rec_id: String = ProgressManager.get_recommended_level_id()
	_transition_to_level(rec_id)

func _on_roadmap_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	var rec_id: String = ProgressManager.get_recommended_level_id()
	var lvl_def: Dictionary = LevelDatabase.get_level_by_id(rec_id)
	_selected_world_index = clampi(int((int(lvl_def.get("number", 1)) - 1) / 5), 0, 3)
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

func _draw_modal_backdrop() -> void:
	var vp: Vector2 = modal_backdrop.size
	if vp.x <= 1.0 or vp.y <= 1.0:
		vp = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var is_dark: bool = (_active_modal == "roadmap")
	var w_num: int = (_selected_world_index + 1) if is_dark else _get_active_world_number()
	UITheme.draw_blueprint_grid(modal_backdrop, Rect2(Vector2.ZERO, vp), is_dark, w_num, maxf(24.0, roundf(34.0 * s)))

func _open_modal(kind: String) -> void:
	_active_modal = kind
	_clear_modal_content()
	modal_backdrop.visible = true
	modal_backdrop.queue_redraw()
	match kind:
		"roadmap":
			_build_roadmap_ui()
		"characters":
			_build_characters_ui()
		"settings":
			_build_settings_ui()
		"progress":
			_build_progress_ui()

func _clear_modal_content() -> void:
	_character_portraits.clear()
	for child in modal_content.get_children():
		modal_content.remove_child(child)
		child.queue_free()

func _make_back_button(s: float) -> Button:
	var btn := Button.new()
	btn.text = "BACK"
	btn.icon = UITheme.get_button_icon("back", maxi(14, int(roundf(18.0 * s))), UITheme.TEXT_MAIN)
	btn.custom_minimum_size = Vector2(maxf(88.0, 114.0 * s), maxf(36.0, 44.0 * s))
	UITheme.style_ghost_button(btn, maxi(13, int(roundf(16.0 * s))))
	btn.pressed.connect(_on_close_modal_pressed)
	return btn

# ==============================================================================
# LEVEL MAP — 1:1 Parity with Web WorldLevelSelectModal
# ==============================================================================
func _build_roadmap_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	var w_num: int = clampi(_selected_world_index + 1, 1, 4)
	var w_id: String = "world_%02d" % w_num
	var w_info: Dictionary = LevelDatabase.get_world_by_id(w_id)
	var w_done: int = ProgressManager.get_world_completed_count(w_num)
	var rec_id: String = ProgressManager.get_recommended_level_id()

	# 1. Top Navigation Bar: [← BACK]  [◀ WORLD X: TITLE ▶]  [★ X / 5]
	var top_row := HBoxContainer.new()
	top_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top_row.add_theme_constant_override("separation", int(roundf(maxf(8.0, 14.0 * s))))
	modal_content.add_child(top_row)

	top_row.add_child(_make_back_button(s))

	var center_nav := HBoxContainer.new()
	center_nav.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	center_nav.alignment = BoxContainer.ALIGNMENT_CENTER
	center_nav.add_theme_constant_override("separation", int(roundf(maxf(8.0, 14.0 * s))))
	top_row.add_child(center_nav)

	var prev_w := Button.new()
	prev_w.text = "◀"
	prev_w.custom_minimum_size = Vector2(maxf(38.0, 46.0 * s), maxf(36.0, 44.0 * s))
	prev_w.disabled = (_selected_world_index <= 0)
	UITheme.style_ghost_button(prev_w, maxi(14, int(roundf(17.0 * s))))
	prev_w.pressed.connect(func():
		if _selected_world_index > 0:
			_selected_world_index -= 1
			AudioManager.play_sfx("ui_click")
			_build_roadmap_ui()
	)
	center_nav.add_child(prev_w)

	var w_title_lbl := Label.new()
	w_title_lbl.text = "WORLD %d: %s" % [w_num, str(w_info.get("title", "SUN-BAKED VAULT")).to_upper()]
	w_title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	w_title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(w_title_lbl, maxi(16, int(roundf(26.0 * s))), UITheme.ACCENT_YELLOW, 900, 2)
	center_nav.add_child(w_title_lbl)

	var next_w := Button.new()
	next_w.text = "▶"
	next_w.custom_minimum_size = Vector2(maxf(38.0, 46.0 * s), maxf(36.0, 44.0 * s))
	next_w.disabled = (_selected_world_index >= 3)
	UITheme.style_ghost_button(next_w, maxi(14, int(roundf(17.0 * s))))
	next_w.pressed.connect(func():
		if _selected_world_index < 3:
			_selected_world_index += 1
			AudioManager.play_sfx("ui_click")
			_build_roadmap_ui()
	)
	center_nav.add_child(next_w)

	var star_btn := Button.new()
	star_btn.text = "%d / 5" % w_done
	star_btn.icon = UITheme.get_button_icon("star", maxi(15, int(roundf(18.0 * s))), UITheme.ACCENT_YELLOW)
	star_btn.custom_minimum_size = Vector2(maxf(92.0, 114.0 * s), maxf(36.0, 44.0 * s))
	UITheme.style_state_button(star_btn, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.ACCENT_YELLOW, 2, maxi(13, int(roundf(16.0 * s))), 800, 10, 3)
	star_btn.pressed.connect(_on_progress_pressed)
	top_row.add_child(star_btn)

	# 2. Center 5-Stage Grid of Rich Mini-Diorama Cards
	var cards_wrap := CenterContainer.new()
	cards_wrap.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cards_wrap.size_flags_vertical = Control.SIZE_EXPAND_FILL
	modal_content.add_child(cards_wrap)

	var grid := HBoxContainer.new()
	grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var card_sep: float = maxf(10.0, 16.0 * s)
	grid.add_theme_constant_override("separation", int(roundf(card_sep)))
	cards_wrap.add_child(grid)

	var avail_grid_w: float = maxf(640.0, vp.x - maxf(48.0, 88.0 * s))
	var card_w: float = clampf((avail_grid_w - card_sep * 4.0) / 5.0, 134.0, 260.0)
	var card_h: float = clampf(vp.y * 0.58, 224.0, 390.0)
	var world_levels: Array[Dictionary] = LevelDatabase.get_levels_for_world(w_id)

	for i in range(world_levels.size()):
		var lv: Dictionary = world_levels[i]
		var lid: String = str(lv["id"])
		var num: int = int(lv["number"])
		var stage_idx: int = i + 1
		var is_cleared: bool = ProgressManager.is_level_completed(lid)
		var is_unlocked: bool = ProgressManager.is_level_unlocked(lid)
		var is_active: bool = (lid == rec_id) and is_unlocked and not is_cleared
		var best_ms: int = int(ProgressManager.best_times_ms.get(lid, 0))

		var card := Control.new()
		card.custom_minimum_size = Vector2(card_w, card_h)
		card.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND if is_unlocked else Control.CURSOR_ARROW

		var cap_lid: String = lid
		var cap_unlocked: bool = is_unlocked
		var cap_cleared: bool = is_cleared
		var cap_active: bool = is_active
		var cap_stage: int = stage_idx
		var cap_num: int = num
		var cap_best: int = best_ms
		var cap_world: int = w_num

		card.draw.connect(func():
			_draw_stage_card(card, cap_stage, cap_num, cap_world, cap_unlocked, cap_cleared, cap_active, cap_best)
		)
		card.gui_input.connect(func(ev: InputEvent):
			if not cap_unlocked:
				return
			if (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed) or (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed and (ev as InputEventMouseButton).button_index == MOUSE_BUTTON_LEFT):
				_transition_to_level(cap_lid)
		)
		grid.add_child(card)

	# 3. Bottom World Tabs Bar: [‹] [W01] [W02] [W03] [W04] [›]
	var footer := HBoxContainer.new()
	footer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	footer.alignment = BoxContainer.ALIGNMENT_CENTER
	footer.add_theme_constant_override("separation", int(roundf(maxf(8.0, 12.0 * s))))
	modal_content.add_child(footer)

	var fl := Button.new()
	fl.text = "‹"
	fl.custom_minimum_size = Vector2(maxf(38.0, 46.0 * s), maxf(38.0, 46.0 * s))
	fl.disabled = (_selected_world_index <= 0)
	UITheme.style_ghost_button(fl, maxi(16, int(roundf(20.0 * s))))
	fl.pressed.connect(func():
		if _selected_world_index > 0:
			_selected_world_index -= 1
			AudioManager.play_sfx("ui_click")
			_build_roadmap_ui()
	)
	footer.add_child(fl)

	for wi in range(4):
		var wn: int = wi + 1
		var w_first_id := "level_%03d" % ((wn - 1) * 5 + 1)
		var w_unl: bool = ProgressManager.is_level_unlocked(w_first_id)
		var w_clr: bool = ProgressManager.get_world_completed_count(wn) >= 5
		var is_sel: bool = (wi == _selected_world_index)

		var tab := Button.new()
		tab.text = "W%02d" % wn
		tab.custom_minimum_size = Vector2(maxf(72.0, 96.0 * s), maxf(40.0, 48.0 * s))
		if is_sel:
			UITheme.style_state_button(tab, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 3, maxi(14, int(roundf(18.0 * s))), 900, 12, 4)
		elif w_clr:
			UITheme.style_state_button(tab, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.ACCENT_LIME, UITheme.ACCENT_LIME, 2, maxi(14, int(roundf(17.0 * s))), 800, 12, 3)
		elif w_unl:
			UITheme.style_state_button(tab, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, maxi(14, int(roundf(17.0 * s))), 800, 12, 3)
		else:
			UITheme.style_state_button(tab, UITheme.LOCKED_BG, UITheme.LOCKED_BG, UITheme.LOCKED, UITheme.LOCKED_BORDER, 2, maxi(14, int(roundf(17.0 * s))), 700, 12, 0)
		var cap_wi: int = wi
		tab.pressed.connect(func():
			AudioManager.play_sfx("ui_click")
			_selected_world_index = cap_wi
			_build_roadmap_ui()
		)
		footer.add_child(tab)

	var fr := Button.new()
	fr.text = "›"
	fr.custom_minimum_size = Vector2(maxf(38.0, 46.0 * s), maxf(38.0, 46.0 * s))
	fr.disabled = (_selected_world_index >= 3)
	UITheme.style_ghost_button(fr, maxi(16, int(roundf(20.0 * s))))
	fr.pressed.connect(func():
		if _selected_world_index < 3:
			_selected_world_index += 1
			AudioManager.play_sfx("ui_click")
			_build_roadmap_ui()
	)
	footer.add_child(fr)

func _draw_stage_card(ctrl: Control, stage_idx: int, level_num: int, world_num: int, is_unlocked: bool, is_cleared: bool, is_active: bool, best_ms: int) -> void:
	var sz: Vector2 = ctrl.size
	if sz.x <= 8.0 or sz.y <= 8.0:
		return
	var s: float = clampf(sz.x / 195.0, 0.66, 1.35)
	var r := Rect2(0.0, 0.0, sz.x, sz.y - 6.0)

	if is_active:
		# 1. CURRENTLY SELECTED: Solid Hazard-Yellow Card + Top Hazard Ribbon + Espresso PLAY CTA
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.ACCENT_YELLOW, UITheme.BG_DARKEST, 3, 0, 0, 14, 6), r)
		var haz_r := Rect2(3.0, 3.0, r.size.x - 6.0, 12.0 * s)
		UITheme.draw_hazard_stripes(ctrl, haz_r, 6.0)
		ctrl.draw_line(Vector2(3.0, haz_r.end.y), Vector2(r.end.x - 3.0, haz_r.end.y), UITheme.BG_PRIMARY, 2.0)

		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 40.0 * s), "%02d" % stage_idx, HORIZONTAL_ALIGNMENT_LEFT, 68.0 * s, maxi(20, int(roundf(26.0 * s))), UITheme.BG_PRIMARY)
		var tag_w: float = 68.0 * s
		var tag_r := Rect2(r.end.x - tag_w - 10.0 * s, 21.0 * s, tag_w, 20.0 * s)
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 1, 0, 0, 6, 0), tag_r)
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(tag_r.position.x, tag_r.position.y + tag_r.size.y * 0.72), "CURRENT", HORIZONTAL_ALIGNMENT_CENTER, tag_r.size.x, maxi(9, int(roundf(10.5 * s))), UITheme.ACCENT_YELLOW)

		var dio_r := Rect2(10.0 * s, 50.0 * s, r.size.x - 20.0 * s, r.size.y - 106.0 * s)
		_draw_mini_stage_diorama(ctrl, dio_r, world_num, false)

		var foot_r := Rect2(12.0 * s, r.end.y - 44.0 * s, r.size.x - 24.0 * s, 32.0 * s)
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 2, 0, 0, 8, 0), foot_r)
		ctrl.draw_string(UITheme.get_font(900, 2), Vector2(foot_r.position.x, foot_r.position.y + foot_r.size.y * 0.68), "▶  PLAY", HORIZONTAL_ALIGNMENT_CENTER, foot_r.size.x, maxi(12, int(roundf(15.0 * s))), UITheme.ACCENT_YELLOW)

	elif is_cleared:
		# 2. COMPLETED: Dark Espresso Card + Emerald Border + Green Check Badge + Best Time
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.BG_SECONDARY, UITheme.ACCENT_LIME, 3, 0, 0, 14, 5), r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 36.0 * s), "%02d" % stage_idx, HORIZONTAL_ALIGNMENT_LEFT, 68.0 * s, maxi(20, int(roundf(26.0 * s))), UITheme.TEXT_MAIN)
		var chk_r := Rect2(r.end.x - 36.0 * s, 12.0 * s, 24.0 * s, 24.0 * s)
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.ACCENT_LIME, UITheme.BG_PRIMARY, 2, 0, 0, 6, 0), chk_r)
		ctrl.draw_string(UITheme.font_bold(), Vector2(chk_r.position.x, chk_r.position.y + chk_r.size.y * 0.78), "✓", HORIZONTAL_ALIGNMENT_CENTER, chk_r.size.x, maxi(13, int(roundf(16.0 * s))), UITheme.BG_PRIMARY)

		var dio_r := Rect2(10.0 * s, 46.0 * s, r.size.x - 20.0 * s, r.size.y - 102.0 * s)
		_draw_mini_stage_diorama(ctrl, dio_r, world_num, true)

		var best_txt: String = ("BEST %.1fs" % (float(best_ms) / 1000.0)) if best_ms > 0 else ("LVL %02d" % level_num)
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(0.0, r.end.y - 30.0 * s), "COMPLETED", HORIZONTAL_ALIGNMENT_CENTER, r.size.x, maxi(10, int(roundf(12.0 * s))), UITheme.ACCENT_LIME)
		ctrl.draw_string(UITheme.get_font(800, 1), Vector2(0.0, r.end.y - 12.0 * s), best_txt, HORIZONTAL_ALIGNMENT_CENTER, r.size.x, maxi(11, int(roundf(13.0 * s))), UITheme.ACCENT_YELLOW)

	elif is_unlocked:
		# 3. UNLOCKED: Dark Espresso Card + Golden Border + OPEN Tag + Hazard-Yellow PLAY CTA
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.BG_SECONDARY, UITheme.ACCENT_YELLOW, 3, 0, 0, 14, 5), r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 36.0 * s), "%02d" % stage_idx, HORIZONTAL_ALIGNMENT_LEFT, 68.0 * s, maxi(20, int(roundf(26.0 * s))), UITheme.TEXT_MAIN)
		ctrl.draw_string(UITheme.get_font(900, 1), Vector2(0.0, 30.0 * s), "OPEN", HORIZONTAL_ALIGNMENT_RIGHT, r.size.x - 12.0 * s, maxi(10, int(roundf(12.0 * s))), UITheme.ACCENT_YELLOW)

		var dio_r := Rect2(10.0 * s, 46.0 * s, r.size.x - 20.0 * s, r.size.y - 102.0 * s)
		_draw_mini_stage_diorama(ctrl, dio_r, world_num, false)

		var foot_r := Rect2(12.0 * s, r.end.y - 44.0 * s, r.size.x - 24.0 * s, 32.0 * s)
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.ACCENT_YELLOW, UITheme.BG_PRIMARY, 2, 0, 0, 8, 0), foot_r)
		ctrl.draw_string(UITheme.get_font(900, 2), Vector2(foot_r.position.x, foot_r.position.y + foot_r.size.y * 0.68), "▶  PLAY", HORIZONTAL_ALIGNMENT_CENTER, foot_r.size.x, maxi(12, int(roundf(15.0 * s))), UITheme.BG_PRIMARY)

	else:
		# 4. LOCKED: Muted Charcoal Card + Golden Padlock + LOCKED Footer
		ctrl.draw_style_box(UITheme.make_stylebox(UITheme.LOCKED_BG, UITheme.LOCKED_BORDER, 2, 0, 0, 14, 0), r)
		ctrl.draw_string(UITheme.font_display(), Vector2(12.0 * s, 36.0 * s), "%02d" % stage_idx, HORIZONTAL_ALIGNMENT_LEFT, 68.0 * s, maxi(20, int(roundf(26.0 * s))), UITheme.LOCKED)
		ctrl.draw_string(UITheme.get_font(800, 1), Vector2(0.0, 30.0 * s), "LVL %02d" % level_num, HORIZONTAL_ALIGNMENT_RIGHT, r.size.x - 12.0 * s, maxi(10, int(roundf(11.5 * s))), UITheme.LOCKED)
		UITheme.draw_padlock_icon(ctrl, Vector2(r.size.x * 0.5, r.size.y * 0.50), 44.0 * s, UITheme.ACCENT_YELLOW)
		ctrl.draw_string(UITheme.get_font(900, 2), Vector2(0.0, r.end.y - 18.0 * s), "LOCKED", HORIZONTAL_ALIGNMENT_CENTER, r.size.x, maxi(11, int(roundf(13.5 * s))), UITheme.LOCKED)

func _draw_mini_stage_diorama(ctrl: CanvasItem, r: Rect2, world_num: int, dark_mode: bool) -> void:
	if r.size.x <= 10.0 or r.size.y <= 10.0:
		return
	UITheme.draw_blueprint_grid(ctrl, r, dark_mode, world_num, 14.0)
	# Calm, trap-free architectural floor + floating stone ledge (ZERO spikes or trap hints!)
	var fy: float = r.position.y + r.size.y * 0.70
	ctrl.draw_rect(Rect2(r.position.x, fy, r.size.x, r.end.y - fy), UITheme.BG_PRIMARY)
	ctrl.draw_rect(Rect2(r.position.x, fy, r.size.x, 3.0), Color("#3D2B1D"))
	var ledge_w: float = r.size.x * 0.26
	ctrl.draw_rect(Rect2(r.position.x + r.size.x * 0.36, fy - r.size.y * 0.20, ledge_w, 7.0), UITheme.BG_PRIMARY)
	ctrl.draw_rect(Rect2(r.position.x + r.size.x * 0.36, fy - r.size.y * 0.20, ledge_w, 2.0), Color("#3D2B1D"))
	# Mini golden exit door
	var dw: float = clampf(r.size.x * 0.16, 13.0, 24.0)
	var dh: float = dw * 1.35
	var dx: float = r.end.x - dw - r.size.x * 0.10
	ctrl.draw_rect(Rect2(dx, fy - dh, dw, dh), UITheme.BG_PRIMARY)
	ctrl.draw_rect(Rect2(dx + 2.0, fy - dh + 2.0, dw - 4.0, dh - 2.0), UITheme.ACCENT_YELLOW)
	ctrl.draw_rect(Rect2(dx + 4.0, fy - dh + 4.0, dw - 8.0, dh - 4.0), UITheme.BG_PRIMARY)
	# Mini runner silhouette
	var rx: float = r.position.x + r.size.x * 0.16
	ctrl.draw_rect(Rect2(rx, fy - 14.0, 8.0, 14.0), UITheme.BG_PRIMARY if not dark_mode else UITheme.TEXT_MAIN)
	ctrl.draw_rect(Rect2(rx - 4.0, fy - 10.0, 6.0, 2.5), UITheme.DANGER)
	ctrl.draw_rect(r, UITheme.BG_PRIMARY, false, 2.0)

# ==============================================================================
# CHARACTERS — 1:1 Parity with Web CharacterSelectModal
# ==============================================================================
func _build_characters_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)
	if _preview_character_id == "":
		_preview_character_id = ProgressManager.selected_character_id

	# 1. Top Dark Espresso Header Card: [← BACK]  [CHARACTERS]  [X / 5]
	var hdr_panel := PanelContainer.new()
	hdr_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_panel(hdr_panel, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(16.0 * s)), int(roundf(10.0 * s)), 12)
	modal_content.add_child(hdr_panel)

	var hdr := HBoxContainer.new()
	hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_panel.add_child(hdr)

	hdr.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "CHARACTERS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(18, int(roundf(26.0 * s))), UITheme.TEXT_MAIN, 900, 3)
	hdr.add_child(title_lbl)

	var count_lbl := Label.new()
	count_lbl.text = "%d / 5" % ProgressManager.unlocked_character_ids.size()
	count_lbl.custom_minimum_size = Vector2(maxf(74.0, 96.0 * s), 0.0)
	count_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	count_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(count_lbl, maxi(14, int(roundf(18.0 * s))), UITheme.ACCENT_YELLOW, 900, 1)
	hdr.add_child(count_lbl)

	# 2. 5-Card Character Roster Row (Tap to preview!)
	var cards_row := HBoxContainer.new()
	cards_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	cards_row.size_flags_vertical = Control.SIZE_EXPAND_FILL
	cards_row.alignment = BoxContainer.ALIGNMENT_CENTER
	cards_row.add_theme_constant_override("separation", int(roundf(maxf(8.0, 14.0 * s))))
	modal_content.add_child(cards_row)

	var preview_char_data: Dictionary = LevelDatabase.get_character_by_id(_preview_character_id)

	for ch in LevelDatabase.characters:
		var cid: String = str(ch["id"])
		var cname: String = str(ch["name"]).to_upper()
		var crole: String = str(ch.get("role", "Runner")).to_upper()
		var unlock_txt: String = str(ch.get("unlockCondition", "Locked"))
		var unlocked: bool = cid in ProgressManager.unlocked_character_ids
		var equipped: bool = (cid == ProgressManager.selected_character_id)
		var focused: bool = (cid == _preview_character_id)
		if focused:
			preview_char_data = ch

		var card := PanelContainer.new()
		card.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		card.size_flags_vertical = Control.SIZE_EXPAND_FILL
		card.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND
		if focused:
			UITheme.style_panel(card, UITheme.ACCENT_YELLOW, UITheme.BG_DARKEST, 4, int(roundf(12.0 * s)), int(roundf(12.0 * s)), 14)
		elif equipped:
			UITheme.style_panel(card, UITheme.BG_PRIMARY, UITheme.ACCENT_LIME, 3, int(roundf(12.0 * s)), int(roundf(12.0 * s)), 14)
		elif unlocked:
			UITheme.style_panel(card, UITheme.BG_PRIMARY, UITheme.HAIRLINE_LIGHT, 3, int(roundf(12.0 * s)), int(roundf(12.0 * s)), 14)
		else:
			UITheme.style_panel(card, UITheme.LOCKED_BG, UITheme.LOCKED_BORDER, 2, int(roundf(12.0 * s)), int(roundf(12.0 * s)), 14)

		var cv := VBoxContainer.new()
		cv.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		cv.size_flags_vertical = Control.SIZE_EXPAND_FILL
		cv.alignment = BoxContainer.ALIGNMENT_CENTER
		cv.add_theme_constant_override("separation", int(roundf(maxf(6.0, 10.0 * s))))
		card.add_child(cv)

		# Status tag
		var tag := Label.new()
		tag.text = "EQUIPPED" if equipped else ("READY" if unlocked else "LOCKED")
		tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		var tag_col: Color = UITheme.BG_PRIMARY if focused else (UITheme.ACCENT_LIME if equipped else (UITheme.ACCENT_YELLOW if unlocked else UITheme.LOCKED))
		UITheme.apply_label(tag, maxi(10, int(roundf(12.0 * s))), tag_col, 900, 2)
		cv.add_child(tag)

		# Larger Centered Original Pixel Sprite Display Box
		var spr := Control.new()
		spr.custom_minimum_size = Vector2(maxf(86.0, 124.0 * s), maxf(96.0, 146.0 * s))
		spr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		spr.size_flags_vertical = Control.SIZE_EXPAND_FILL
		var cap_cid: String = cid
		var cap_unl: bool = unlocked
		var cap_foc: bool = focused
		spr.draw.connect(func():
			var r_s := Rect2(Vector2.ZERO, spr.size)
			var box_bg: Color = UITheme.BG_PRIMARY if cap_foc else UITheme.BG_SECONDARY
			var box_bd: Color = UITheme.BG_DARKEST if cap_foc else UITheme.HAIRLINE_LIGHT
			spr.draw_style_box(UITheme.make_stylebox(box_bg, box_bd, 2, 0, 0, 10, 0), r_s)
			var psc: float = clampf(minf(r_s.size.x / 20.0, r_s.size.y / 25.5), 2.3, 4.6)
			var px0: float = (r_s.size.x - 16.0 * psc) * 0.5
			var py0: float = (r_s.size.y - 22.0 * psc) * 0.54
			spr.draw_set_transform(Vector2(px0, py0), 0.0, Vector2(psc, psc))
			CharacterSpriteDrawer.draw_character(spr, cap_cid, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, cap_foc, true)
			spr.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
			if not cap_unl:
				spr.draw_rect(r_s, Color(0.094, 0.071, 0.047, 0.56))
				UITheme.draw_padlock_icon(spr, r_s.get_center(), 30.0 * s, UITheme.ACCENT_YELLOW)
		)
		_character_portraits.append(spr)
		cv.add_child(spr)

		var name_l := Label.new()
		name_l.text = cname
		name_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		UITheme.apply_label(name_l, maxi(16, int(roundf(21.0 * s))), UITheme.BG_PRIMARY if focused else (UITheme.TEXT_MAIN if unlocked else UITheme.LOCKED), 900, 2)
		cv.add_child(name_l)

		var sub_l := Label.new()
		sub_l.text = crole if unlocked else unlock_txt
		sub_l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		sub_l.clip_text = true
		UITheme.apply_label(sub_l, maxi(10, int(roundf(12.5 * s))), UITheme.BG_PRIMARY if focused else UITheme.TEXT_SECONDARY, 700, 0)
		cv.add_child(sub_l)

		card.gui_input.connect(func(ev: InputEvent):
			if (ev is InputEventScreenTouch and (ev as InputEventScreenTouch).pressed) or (ev is InputEventMouseButton and (ev as InputEventMouseButton).pressed and (ev as InputEventMouseButton).button_index == MOUSE_BUTTON_LEFT):
				AudioManager.play_sfx("ui_click")
				_preview_character_id = cap_cid
				_build_characters_ui()
		)
		cards_row.add_child(card)

	# 3. Bottom Selected Character Action Bar (Live Portrait + Name/Role + Ability Description + EQUIP RUNNER Button)
	var bar := PanelContainer.new()
	bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_panel(bar, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(18.0 * s)), int(roundf(12.0 * s)), 14)
	modal_content.add_child(bar)

	var bh := HBoxContainer.new()
	bh.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	bh.add_theme_constant_override("separation", int(roundf(16.0 * s)))
	bar.add_child(bh)

	var p_cid: String = str(preview_char_data.get("id", "char_niko"))
	var p_unl: bool = p_cid in ProgressManager.unlocked_character_ids
	var p_eq: bool = (p_cid == ProgressManager.selected_character_id)

	var mini_p := Control.new()
	mini_p.custom_minimum_size = Vector2(maxf(56.0, 74.0 * s), maxf(56.0, 74.0 * s))
	mini_p.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	mini_p.draw.connect(func():
		var mr := Rect2(Vector2.ZERO, mini_p.size)
		mini_p.draw_style_box(UITheme.make_stylebox(UITheme.BG_SECONDARY, UITheme.ACCENT_YELLOW if p_unl else UITheme.LOCKED_BORDER, 2, 0, 0, 10, 0), mr)
		var msc: float = clampf(minf(mr.size.x / 20.0, mr.size.y / 25.0), 2.0, 3.2)
		mini_p.draw_set_transform(Vector2((mr.size.x - 16.0 * msc) * 0.5, (mr.size.y - 22.0 * msc) * 0.54), 0.0, Vector2(msc, msc))
		CharacterSpriteDrawer.draw_character(mini_p, p_cid, 0.0, 0.0, 16.0, 22.0, 1, _bg_time, true, true)
		mini_p.draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	)
	_character_portraits.append(mini_p)
	bh.add_child(mini_p)

	var info_v := VBoxContainer.new()
	info_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	info_v.alignment = BoxContainer.ALIGNMENT_CENTER
	info_v.add_theme_constant_override("separation", 4)
	bh.add_child(info_v)

	var p_title := Label.new()
	p_title.text = "%s  ·  %s" % [str(preview_char_data.get("name", "Niko")).to_upper(), str(preview_char_data.get("role", "Balanced Runner")).to_upper()]
	UITheme.apply_label(p_title, maxi(15, int(roundf(19.0 * s))), UITheme.ACCENT_YELLOW if p_unl else UITheme.LOCKED, 900, 1)
	info_v.add_child(p_title)

	var p_desc := Label.new()
	p_desc.text = str(preview_char_data.get("abilityDesc", "Agile vault runner.")) if p_unl else ("UNLOCK: " + str(preview_char_data.get("unlockCondition", "Clear stages to unlock.")))
	p_desc.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	UITheme.apply_label(p_desc, maxi(12, int(roundf(14.5 * s))), UITheme.TEXT_MAIN if p_unl else UITheme.TEXT_SECONDARY, 600, 0)
	info_v.add_child(p_desc)

	var act_btn := Button.new()
	act_btn.custom_minimum_size = Vector2(maxf(164.0, 224.0 * s), maxf(46.0, 54.0 * s))
	act_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	if p_eq:
		act_btn.text = "✓  EQUIPPED"
		UITheme.style_state_button(act_btn, UITheme.ACCENT_LIME, UITheme.ACCENT_LIME, UITheme.BG_PRIMARY, UITheme.BG_PRIMARY, 2, maxi(14, int(roundf(17.0 * s))), 900, 10, 0)
	elif p_unl:
		act_btn.text = "EQUIP RUNNER"
		UITheme.style_primary_button(act_btn, maxi(14, int(roundf(17.0 * s))))
		act_btn.pressed.connect(func():
			if ProgressManager.select_character(p_cid):
				AudioManager.play_sfx("ui_click")
				_refresh_labels()
				_build_characters_ui()
		)
	else:
		act_btn.text = "LOCKED"
		act_btn.disabled = true
		UITheme.style_ghost_button(act_btn, maxi(14, int(roundf(17.0 * s))))
	bh.add_child(act_btn)

# ==============================================================================
# PROGRESS / STATS DASHBOARD — 1:1 Parity with Web ProgressDashboardModal
# ==============================================================================
func _build_progress_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)

	# 1. Top Header Card
	var hdr_panel := PanelContainer.new()
	hdr_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_panel(hdr_panel, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(16.0 * s)), int(roundf(10.0 * s)), 12)
	modal_content.add_child(hdr_panel)

	var hdr := HBoxContainer.new()
	hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_panel.add_child(hdr)
	hdr.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "PROGRESS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(18, int(roundf(26.0 * s))), UITheme.TEXT_MAIN, 900, 3)
	hdr.add_child(title_lbl)

	var sp_r := Control.new()
	sp_r.custom_minimum_size = Vector2(maxf(88.0, 114.0 * s), 1.0)
	hdr.add_child(sp_r)

	# 2. Centered Stats Body
	var body_v := VBoxContainer.new()
	body_v.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_v.size_flags_vertical = Control.SIZE_EXPAND_FILL
	body_v.alignment = BoxContainer.ALIGNMENT_CENTER
	body_v.add_theme_constant_override("separation", int(roundf(maxf(12.0, 18.0 * s))))
	modal_content.add_child(body_v)

	# Top 3 Stat Cards: STAGES CLEARED | FRAGMENTS | BEST TIMES
	var stats_row := HBoxContainer.new()
	stats_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	stats_row.add_theme_constant_override("separation", int(roundf(maxf(10.0, 16.0 * s))))
	body_v.add_child(stats_row)

	var cleared_n: int = ProgressManager.get_total_completed_count()
	var frag_n: int = ProgressManager.world_fragments
	var times_n: int = ProgressManager.best_times_ms.size()

	for st_item in [
		["STAGES CLEARED", "%d / %d" % [cleared_n, ProgressManager.TOTAL_LEVELS], UITheme.ACCENT_YELLOW],
		["FRAGMENTS", "◆  %d" % frag_n, UITheme.ACCENT_LIME],
		["BEST TIMES", "%d RECORDED" % times_n, UITheme.TEXT_MAIN]
	]:
		var scard := PanelContainer.new()
		scard.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		UITheme.style_panel(scard, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(16.0 * s)), int(roundf(14.0 * s)), 12)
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

	# 4-World Breakdown Row
	var worlds_row := HBoxContainer.new()
	worlds_row.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	worlds_row.add_theme_constant_override("separation", int(roundf(maxf(10.0, 14.0 * s))))
	body_v.add_child(worlds_row)

	for wi in range(4):
		var wn: int = wi + 1
		var w_info: Dictionary = LevelDatabase.get_world_by_id("world_%02d" % wn)
		var wd: int = ProgressManager.get_world_completed_count(wn)
		var wcard := PanelContainer.new()
		wcard.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		UITheme.style_panel(wcard, UITheme.BG_SECONDARY, UITheme.ACCENT_LIME if wd >= 5 else UITheme.HAIRLINE_LIGHT, 2, int(roundf(12.0 * s)), int(roundf(12.0 * s)), 10)
		worlds_row.add_child(wcard)

		var wv := VBoxContainer.new()
		wv.alignment = BoxContainer.ALIGNMENT_CENTER
		wv.add_theme_constant_override("separation", 6)
		wcard.add_child(wv)

		var wt := Label.new()
		wt.text = "W%02d  ·  %d / 5" % [wn, wd]
		wt.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		UITheme.apply_label(wt, maxi(13, int(roundf(16.0 * s))), UITheme.ACCENT_LIME if wd >= 5 else UITheme.ACCENT_YELLOW, 900, 1)
		wv.add_child(wt)

		var wname := Label.new()
		wname.text = str(w_info.get("title", "WORLD")).to_upper()
		wname.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		wname.clip_text = true
		UITheme.apply_label(wname, maxi(10, int(roundf(12.0 * s))), UITheme.TEXT_SECONDARY, 700, 0)
		wv.add_child(wname)

	# Continue CTA Button
	var rec_id: String = ProgressManager.get_recommended_level_id()
	var rec_def: Dictionary = LevelDatabase.get_level_by_id(rec_id)
	var rec_num: int = int(rec_def.get("number", 1))
	var rw: int = clampi(int((rec_num - 1) / 5) + 1, 1, 4)
	var rl: int = ((rec_num - 1) % 5) + 1

	var cont_btn := Button.new()
	cont_btn.text = "CONTINUE  W%d - LVL %d  ▶" % [rw, rl]
	cont_btn.custom_minimum_size = Vector2(maxf(260.0, 360.0 * s), maxf(46.0, 56.0 * s))
	cont_btn.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	UITheme.style_primary_button(cont_btn, maxi(15, int(roundf(20.0 * s))))
	cont_btn.pressed.connect(func():
		_transition_to_level(rec_id)
	)
	body_v.add_child(cont_btn)

# ==============================================================================
# SETTINGS — 1:1 Parity with Web SettingsModal
# ==============================================================================
func _build_settings_ui() -> void:
	_clear_modal_content()
	var vp: Vector2 = get_viewport_rect().size
	var s: float = clampf(minf(vp.x / 1280.0, vp.y / 720.0), 0.56, 1.35)

	# 1. Top Dark Espresso Header Card: [← BACK]  [SETTINGS]  [STATS]
	var hdr_panel := PanelContainer.new()
	hdr_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	UITheme.style_panel(hdr_panel, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(16.0 * s)), int(roundf(10.0 * s)), 12)
	modal_content.add_child(hdr_panel)

	var hdr := HBoxContainer.new()
	hdr.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_panel.add_child(hdr)
	hdr.add_child(_make_back_button(s))

	var title_lbl := Label.new()
	title_lbl.text = "SETTINGS"
	title_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	title_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	title_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	UITheme.apply_label(title_lbl, maxi(18, int(roundf(26.0 * s))), UITheme.TEXT_MAIN, 900, 3)
	hdr.add_child(title_lbl)

	var stats_btn := Button.new()
	stats_btn.text = "STATS"
	stats_btn.custom_minimum_size = Vector2(maxf(88.0, 114.0 * s), maxf(36.0, 44.0 * s))
	UITheme.style_primary_button(stats_btn, maxi(13, int(roundf(16.0 * s))))
	stats_btn.pressed.connect(_on_progress_pressed)
	hdr.add_child(stats_btn)

	# 2. Centered Scrollable Settings Card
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
	card.custom_minimum_size = Vector2(clampf(660.0 * s, 320.0, vp.x - 64.0), 0.0)
	UITheme.style_panel(card, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, int(roundf(22.0 * s)), int(roundf(18.0 * s)), 14)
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
