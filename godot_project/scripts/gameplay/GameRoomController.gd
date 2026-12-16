extends Node2D

## Complete Native Godot 4.3+ Android Game Engine for UNSTABLE (Gameplay 2.0).
## - ZERO key collectibles, ZERO key counters, ZERO key exit gating.
## - Sequential Door Appearance System via DoorSequenceSystem (max 1 visible door at a time).
## - Smooth 4-phase Character Entering Final Door Animation (door opens -> character walks in
##   behind doorway frame -> door closes -> crisp level transition & sequential unlock).
## - Calm-before-chaos hidden traps, fast horizontal & vertical wall-emerging blades,
##   fast wall-emerging tridents, delayed/behind/chained surprise triggers.
## - Full customizable multi-touch controls via SettingsManager + in-game ControlEditor.

const ROOM_W: float = 640.0
const ROOM_H: float = 360.0

const MOVE_SPEED: float = 212.0
const GROUND_ACCEL: float = 2300.0
const GROUND_DECEL: float = 3600.0
const ICE_DECEL: float = 320.0
const AIR_ACCEL: float = 1720.0
const JUMP_SPEED: float = 376.0
const JUMP_HOLD_BOOST: float = 225.0
const VARIABLE_JUMP_CUT: float = 0.52
const MIN_JUMP_THRUST_TIME: float = 0.075
const GRAVITY_ACCEL: float = 920.0
const FALL_GRAVITY_MULT: float = 1.38
const MAX_FALL_SPEED: float = 520.0
const COYOTE_TIME_MAX: float = 0.135
const JUMP_BUFFER_MAX: float = 0.15

# Door-Entry Animation Phase Durations (fast, crisp, satisfying ~0.90s total)
const ENTRY_OPEN_DUR: float = 0.20
const ENTRY_WALK_DUR: float = 0.34
const ENTRY_CLOSE_DUR: float = 0.20
const ENTRY_DONE_DUR: float = 0.16

var level_def: Dictionary = {}
var world_palette: Dictionary = {}
var room_w: float = 640.0
var room_h: float = 360.0
var cam_x: float = 0.0
var cam_y: float = 0.0
var room_rotation_deg: int = 0
var visual_rotation_deg: float = 0.0
var triggered_rotation_ids: Dictionary = {}
var elapsed_time: float = 0.0
var is_paused_room: bool = false
var is_level_cleared: bool = false
var transition_alpha: float = 1.0

# Player runtime state
var px: float = 48.0
var py: float = 200.0
var pw: float = 16.0
var ph: float = 22.0
var pvx: float = 0.0
var pvy: float = 0.0
var on_ground: bool = false
var facing: int = 1
var coyote_timer: float = 0.0
var jump_buffer_timer: float = 0.0
var jump_air_timer: float = 0.0
var bounce_air_lock: float = 0.0
var spawn_grace: float = 0.35
var is_dead: bool = false
var death_timer: float = 0.0
var death_reason: String = ""
var active_surface: String = "NORMAL"

# Sequential Door System & Character Door-Entry Animation State
var door_seq: DoorSequenceSystem = DoorSequenceSystem.new()
var is_entering_door: bool = false
var door_entry_phase: String = "" # "" | "OPENING" | "ENTERING" | "CLOSING" | "COMPLETE"
var door_entry_timer: float = 0.0
var door_entry_start_pos: Vector2 = Vector2.ZERO
var door_entry_target_pos: Vector2 = Vector2.ZERO
var player_visual_scale: float = 1.0
var player_visual_alpha: float = 1.0
var vis_squash_x: float = 1.0
var vis_squash_y: float = 1.0
var hitstop_timer: float = 0.0
var shake_timer: float = 0.0
var shake_mag: float = 0.0
var pre_land_svy: float = 0.0
var spike_spark_timer: float = 0.0
var _dash_trail_timer: float = 0.0
var _auto_advance_pending: bool = false
var _auto_advance_timer: float = 0.0
var _auto_advance_next_id: String = ""

# Room runtime entities (zero key switches, zero simultaneous fake doors)
var platforms: Array[Dictionary] = []
var hazards: Array[Dictionary] = []
var teleport_pads: Array[Dictionary] = []
var chaos_events: Array[Dictionary] = []
var completed_trap_ids: Dictionary = {}
var landed_platform_ids: Dictionary = {}
var active_checkpoint: Dictionary = {}
var activated_checkpoint_ids: Dictionary = {}
var boss_state: Dictionary = {}
var status_banner: String = ""
var status_banner_timer: float = 0.0
var fragment_collected: bool = false
var particles: Array[Dictionary] = []
var shadow_trail: Array[Dictionary] = []
var chaos_bridges_spawned: bool = false
var chaos_shifted: bool = false
var teleport_cooldown: float = 0.0

# Multi-touch Android finger tracking (supports simultaneous move + jump)
var touch_fingers: Dictionary = {} # finger_id -> "left" | "right" | "jump"
var touch_left: bool = false
var touch_right: bool = false
var touch_jump: bool = false
var prev_jump_held: bool = false
var jump_just_pressed_q: bool = false
var jump_just_released_q: bool = false
var restart_flash_timer: float = 0.0

# Touch button screen rects, shapes & opacities (computed dynamically via SettingsManager.compute_touch_rects)
var rect_left: Rect2 = Rect2(44, 900, 148, 148)
var rect_right: Rect2 = Rect2(220, 900, 148, 148)
var rect_jump: Rect2 = Rect2(1710, 892, 158, 158)
var touch_shapes: Dictionary = {"left": "circle", "right": "circle", "jump": "circle"}
var touch_opacities: Dictionary = {"left": 0.80, "right": 0.80, "jump": 0.80}
var death_count: int = 0
var rect_restart: Rect2 = Rect2(1706, 24, 76, 76)
var rect_pause: Rect2 = Rect2(1796, 24, 78, 78)
var stage_badge_pos: Vector2 = Vector2(44, 24)
var stage_badge_size: Vector2 = Vector2(310, 56)
var pause_pressed_visual: bool = false
var restart_pressed_visual: bool = false
var is_settings_open: bool = false

var _sb_pause_idle: StyleBoxFlat = null
var _sb_pause_active: StyleBoxFlat = null
var _sb_stage_badge: StyleBoxFlat = null
var _sb_toast: StyleBoxFlat = null
var _control_editor: ControlEditor = null
var _control_editor_return_to: String = "pause" # "pause" | "settings"
var _confirming_pause_exit: bool = false

# Overlay UI
@onready var overlay_layer: CanvasLayer = $OverlayLayer
@onready var modal_dimmer: ColorRect = $OverlayLayer/ModalDimmer
@onready var pause_panel: PanelContainer = $OverlayLayer/PauseOverlay
@onready var pause_subtitle: Label = $OverlayLayer/PauseOverlay/VBox/SubtitleLabel
@onready var settings_panel: PanelContainer = $OverlayLayer/SettingsOverlay
@onready var settings_content: VBoxContainer = $OverlayLayer/SettingsOverlay/VBox/Scroll/SettingsContent
@onready var settings_back_btn: Button = $OverlayLayer/SettingsOverlay/VBox/Header/BackButton
@onready var clear_panel: PanelContainer = $OverlayLayer/ClearOverlay
@onready var clear_title: Label = $OverlayLayer/ClearOverlay/VBox/TitleLabel
@onready var clear_subtitle: Label = $OverlayLayer/ClearOverlay/VBox/SubtitleLabel
@onready var next_btn: Button = $OverlayLayer/ClearOverlay/VBox/NextButton
@onready var gameover_panel: PanelContainer = $OverlayLayer/GameOverOverlay
@onready var gameover_title: Label = $OverlayLayer/GameOverOverlay/VBox/TitleLabel
@onready var gameover_subtitle: Label = $OverlayLayer/GameOverOverlay/VBox/SubtitleLabel

func _ready() -> void:
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
	get_window().mode = Window.MODE_FULLSCREEN
	get_tree().auto_accept_quit = false
	_style_overlays()
	_setup_control_editor()
	_apply_safe_area_controls()
	get_tree().root.size_changed.connect(_apply_safe_area_controls)
	if SettingsManager.has_signal("settings_changed"):
		SettingsManager.settings_changed.connect(_on_settings_changed)
	AudioManager.set_screen_context("gameplay", true)
	_load_room(ProgressManager.current_level_id)

func _setup_control_editor() -> void:
	_control_editor = ControlEditor.new()
	_control_editor.visible = false
	overlay_layer.add_child(_control_editor)
	_control_editor.editor_saved.connect(func(_s: Dictionary):
		_apply_safe_area_controls()
		_restore_after_control_editor()
		queue_redraw()
	)
	_control_editor.editor_closed.connect(func():
		_restore_after_control_editor()
	)

func _restore_after_control_editor() -> void:
	_clear_touches()
	if _control_editor_return_to == "settings":
		is_settings_open = true
		settings_panel.visible = true
		pause_panel.visible = false
		modal_dimmer.visible = true
		AudioManager.set_screen_context("settings", true)
		_rebuild_pause_settings()
	elif is_paused_room:
		is_settings_open = false
		settings_panel.visible = false
		pause_panel.visible = true
		modal_dimmer.visible = true
		AudioManager.set_screen_context("pause", true)

func _on_settings_changed(_s: Dictionary) -> void:
	_apply_safe_area_controls()
	if not SettingsManager.touch_controls_visible:
		_clear_touches()
	queue_redraw()

func _notification(what: int) -> void:
	match what:
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_WM_WINDOW_FOCUS_OUT:
			_clear_touches()
			if not is_level_cleared and not is_entering_door:
				_set_paused(true)
			ProgressManager._commit_to_save()
		NOTIFICATION_APPLICATION_RESUMED:
			DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
			get_window().mode = Window.MODE_FULLSCREEN
			_apply_safe_area_controls()
		NOTIFICATION_WM_GO_BACK_REQUEST:
			if _control_editor != null and _control_editor.visible:
				_control_editor.cancel_and_close()
			elif is_level_cleared:
				_go_main_menu()
			elif is_settings_open:
				_on_close_pause_settings_pressed()
			elif not is_entering_door:
				_set_paused(not is_paused_room)

func _style_overlays() -> void:
	# Elevated Level Devil Dark Charcoal Modal Cards with 3px Deep Ink borders
	UITheme.style_panel(pause_panel, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, 22, 18, 4)
	UITheme.style_panel(settings_panel, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, 22, 18, 4)
	UITheme.style_panel(clear_panel, UITheme.BG_PRIMARY, UITheme.BG_DARKEST, 3, 24, 20, 4)
	if gameover_panel != null:
		UITheme.style_panel(gameover_panel, UITheme.BG_PRIMARY, UITheme.DANGER, 3, 24, 20, 4)

	UITheme.style_square_back_button(settings_back_btn, 52.0)

	var settings_done_btn: Button = settings_panel.get_node_or_null("VBox/Header/DoneButton")
	if settings_done_btn != null:
		settings_done_btn.custom_minimum_size = Vector2(116, 52)
		UITheme.style_state_button(settings_done_btn, UITheme.ACCENT_YELLOW, UITheme.ACCENT_YELLOW_HOVER, UITheme.TEXT_INK, UITheme.BG_DARKEST, 3, 16, 900, 4, 4)

	var settings_title: Label = settings_panel.get_node_or_null("VBox/Header/TitleLabel")
	if settings_title != null:
		UITheme.apply_label(settings_title, 28, UITheme.TEXT_MAIN, 900, 3)

	var pause_title: Label = pause_panel.get_node_or_null("VBox/TitleLabel")
	if pause_title != null:
		UITheme.apply_label(pause_title, 28, UITheme.ACCENT_YELLOW, 900, 3)
	UITheme.apply_label(pause_subtitle, 15, UITheme.TEXT_SECONDARY, 700, 1)

	var resume_btn: Button = pause_panel.get_node_or_null("VBox/ResumeButton")
	var restart_btn: Button = pause_panel.get_node_or_null("VBox/ActionGrid/RestartButton")
	var p_edit_ctrl_btn: Button = pause_panel.get_node_or_null("VBox/ActionGrid/EditControlsButton")
	var p_settings_btn: Button = pause_panel.get_node_or_null("VBox/ActionGrid/SettingsButton")
	var p_menu_btn: Button = pause_panel.get_node_or_null("VBox/ActionGrid/MenuButton")
	var p_exit_btn: Button = pause_panel.get_node_or_null("VBox/ExitButton")
	var p_confirm_exit_btn: Button = pause_panel.get_node_or_null("VBox/ConfirmExitRow/ConfirmExitButton")
	var p_cancel_exit_btn: Button = pause_panel.get_node_or_null("VBox/ConfirmExitRow/CancelExitButton")
	if resume_btn != null:
		UITheme.style_primary_button(resume_btn, 22)
		resume_btn.icon = UITheme.get_button_icon("play", 22, UITheme.TEXT_MAIN)
		resume_btn.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	if restart_btn != null:
		UITheme.style_tile_button(restart_btn, 15, true)
		restart_btn.icon = UITheme.get_button_icon("restart", 24, UITheme.TEXT_MAIN)
	if p_edit_ctrl_btn != null:
		UITheme.style_tile_button(p_edit_ctrl_btn, 15, true, UITheme.ACCENT_YELLOW)
		p_edit_ctrl_btn.icon = UITheme.get_button_icon("controls", 24, UITheme.ACCENT_YELLOW)
	if p_settings_btn != null:
		UITheme.style_tile_button(p_settings_btn, 15, true)
		p_settings_btn.icon = UITheme.get_button_icon("gear", 24, UITheme.TEXT_MAIN)
	if p_menu_btn != null:
		UITheme.style_tile_button(p_menu_btn, 15, true)
		p_menu_btn.icon = UITheme.get_button_icon("menu", 24, UITheme.TEXT_MAIN)
	if p_exit_btn != null:
		UITheme.style_danger_button(p_exit_btn, false, 16)
		p_exit_btn.icon = UITheme.get_button_icon("exit", 20, Color("#FCA5A5"))
		p_exit_btn.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	if p_confirm_exit_btn != null:
		UITheme.style_danger_button(p_confirm_exit_btn, true, 16)
	if p_cancel_exit_btn != null:
		UITheme.style_ghost_button(p_cancel_exit_btn, 16)

	UITheme.apply_label(clear_title, 28, UITheme.ACCENT_YELLOW, 900, 2)
	UITheme.apply_label(clear_subtitle, 16, UITheme.TEXT_SECONDARY, 800, 1)
	var c_replay_btn: Button = clear_panel.get_node_or_null("VBox/SecondaryRow/ReplayButton")
	var c_menu_btn: Button = clear_panel.get_node_or_null("VBox/SecondaryRow/MenuButton")
	if next_btn != null:
		UITheme.style_primary_button(next_btn, 21)
	if c_replay_btn != null:
		UITheme.style_secondary_button(c_replay_btn, 16, UITheme.HAIRLINE_LIGHT)
	if c_menu_btn != null:
		UITheme.style_state_button(c_menu_btn, UITheme.BG_SECONDARY, UITheme.SURFACE_HOVER, UITheme.TEXT_MAIN, UITheme.HAIRLINE_LIGHT, 2, 16, 800, 4, 2)

	if gameover_panel != null:
		UITheme.apply_label(gameover_title, 26, UITheme.DANGER, 900, 2)
		UITheme.apply_label(gameover_subtitle, 15, UITheme.TEXT_SECONDARY, 700, 1)
		var g_retry_btn: Button = gameover_panel.get_node_or_null("VBox/RetryButton")
		var g_menu_btn: Button = gameover_panel.get_node_or_null("VBox/MenuButton")
		if g_retry_btn != null:
			UITheme.style_primary_button(g_retry_btn, 20)
		if g_menu_btn != null:
			UITheme.style_secondary_button(g_menu_btn, 17, UITheme.HAIRLINE_LIGHT)

	# Level Devil Minimal HUD styles: Deep Ink + Signal Amber badge, Warm Cream Pause square
	_sb_pause_idle = UITheme.make_stylebox(UITheme.ESPRESSO_BTN, UITheme.BG_DARKEST, 3, 0, 0, 4, 3)
	_sb_pause_active = UITheme.make_stylebox(UITheme.ACCENT_YELLOW, UITheme.BG_DARKEST, 3, 0, 0, 4, 1)
	_sb_stage_badge = UITheme.make_stylebox(UITheme.BG_DARKEST, UITheme.BG_DARKEST, 3, 0, 0, 4, 3)
	_sb_toast = null

func _get_viewport_size() -> Vector2:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return Vector2(1920.0, 1080.0)
	return vp

func _fit_centered_overlay(panel: Control, vp: Vector2, pad_l: float, pad_r: float, pad_t: float, pad_b: float, target_w: float, target_h: float) -> void:
	if panel == null:
		return
	var avail_w: float = maxf(240.0, vp.x - pad_l - pad_r)
	var avail_h: float = maxf(220.0, vp.y - pad_t - pad_b)
	var w: float = minf(target_w, avail_w)
	var h: float = minf(target_h, avail_h)
	panel.anchor_left = 0.0
	panel.anchor_top = 0.0
	panel.anchor_right = 0.0
	panel.anchor_bottom = 0.0
	var cx: float = pad_l + (avail_w - w) * 0.5
	var cy: float = pad_t + (avail_h - h) * 0.5
	panel.offset_left = cx
	panel.offset_top = cy
	panel.offset_right = cx + w
	panel.offset_bottom = cy + h
	panel.position = Vector2(cx, cy)
	panel.size = Vector2(w, h)

func _compact_dialog_buttons(panel: PanelContainer, btn_h: float, sep: int, pad_x: int, pad_y: int) -> void:
	if panel == null:
		return
	var sb := panel.get_theme_stylebox("panel")
	if sb is StyleBoxFlat:
		var flat := sb as StyleBoxFlat
		flat.content_margin_left = float(pad_x)
		flat.content_margin_right = float(pad_x)
		flat.content_margin_top = float(pad_y)
		flat.content_margin_bottom = float(pad_y)
	var vb: VBoxContainer = panel.get_node_or_null("VBox")
	if vb != null:
		vb.add_theme_constant_override("separation", sep)
		for ch in vb.get_children():
			if ch is Button:
				var b := ch as Button
				var is_resume: bool = (b.name == "ResumeButton")
				b.custom_minimum_size = Vector2(minf(b.custom_minimum_size.x, 220.0), (btn_h + 10.0) if is_resume else btn_h)
			elif ch is GridContainer:
				var gr := ch as GridContainer
				gr.add_theme_constant_override("h_separation", sep)
				gr.add_theme_constant_override("v_separation", sep)
				for sub in gr.get_children():
					if sub is Button:
						var gb := sub as Button
						gb.custom_minimum_size = Vector2(120.0, btn_h + 18.0)
			elif ch is HBoxContainer:
				for sub in (ch as HBoxContainer).get_children():
					if sub is Button:
						var sb_btn := sub as Button
						sb_btn.custom_minimum_size = Vector2(minf(sb_btn.custom_minimum_size.x, 120.0), maxf(40.0, btn_h))

func _apply_safe_area_controls() -> void:
	var vp: Vector2 = _get_viewport_size()
	var v_ratio: float = vp.y / 1080.0
	var pads: Dictionary = SettingsManager.get_gameplay_safe_pads(vp)
	var pad_l: float = float(pads["l"])
	var pad_r: float = float(pads["r"])
	var pad_t: float = float(pads["t"])
	var pad_b: float = float(pads["b"])

	var touch_rects: Dictionary = SettingsManager.compute_touch_rects(vp, pad_l, pad_r, pad_t, pad_b)
	rect_left = touch_rects["left"]
	rect_right = touch_rects["right"]
	rect_jump = touch_rects["jump"]
	touch_shapes = touch_rects.get("shapes", {"left": "circle", "right": "circle", "jump": "circle"})
	touch_opacities = touch_rects.get("opacities", {"left": SettingsManager.button_opacity, "right": SettingsManager.button_opacity, "jump": SettingsManager.button_opacity})

	# Minimal Gameplay HUD (PDF Sec 11): ONLY current level number badge (top-left) and Pause button (top-right)
	var hud_h: float = clampf(58.0 * v_ratio, 44.0, 64.0)
	var hud_gap: float = clampf(12.0 * v_ratio, 8.0, 16.0)
	rect_pause = Rect2(vp.x - pad_r - hud_h, pad_t, hud_h, hud_h)
	rect_restart = Rect2(0.0, 0.0, 0.0, 0.0)

	stage_badge_pos = Vector2(pad_l, pad_t)
	var max_badge_w: float = maxf(116.0, rect_pause.position.x - pad_l - hud_gap)
	stage_badge_size = Vector2(minf(maxf(120.0, 152.0 * v_ratio), max_badge_w), hud_h)

	# Thumb-friendly chunky dialog heights & padding on both compact and 1080p+ Android screens
	var compact_ui: bool = vp.y < 600.0
	var dlg_btn_h: float = 42.0 if compact_ui else clampf(54.0 * maxf(0.88, v_ratio), 48.0, 60.0)
	var dlg_sep: int = 8 if compact_ui else 12
	var dlg_pad_x: int = 18 if compact_ui else 26
	var dlg_pad_y: int = 14 if compact_ui else 22
	_compact_dialog_buttons(pause_panel, dlg_btn_h, dlg_sep, dlg_pad_x, dlg_pad_y)
	_compact_dialog_buttons(clear_panel, dlg_btn_h + 4.0, dlg_sep + 2, dlg_pad_x, dlg_pad_y)
	_compact_dialog_buttons(gameover_panel, dlg_btn_h + 4.0, dlg_sep + 2, dlg_pad_x, dlg_pad_y)

	# Clamp and center all modal overlays safely inside viewport safe areas
	var pause_w: float = clampf(560.0 * maxf(0.84, v_ratio), 380.0, 620.0)
	var dialog_w: float = clampf(500.0 * maxf(0.84, v_ratio), 340.0, 560.0)
	var dialog_h_scale: float = clampf(v_ratio, 0.78, 1.08)
	var settings_w: float = clampf(minf(vp.x * 0.78, 860.0 * maxf(0.84, v_ratio)), 560.0, 920.0)
	var settings_h: float = clampf(minf(vp.y * 0.76, 445.0 * maxf(0.84, v_ratio)), 355.0, 500.0)
	_fit_centered_overlay(pause_panel, vp, pad_l, pad_r, pad_t, pad_b, pause_w, 480.0 * dialog_h_scale)
	_fit_centered_overlay(settings_panel, vp, pad_l, pad_r, pad_t, pad_b, settings_w, settings_h)
	_fit_centered_overlay(clear_panel, vp, pad_l, pad_r, pad_t, pad_b, dialog_w, 360.0 * dialog_h_scale)
	_fit_centered_overlay(gameover_panel, vp, pad_l, pad_r, pad_t, pad_b, dialog_w, 360.0 * dialog_h_scale)

func _load_room(level_id: String, keep_checkpoint: bool = false) -> void:
	ProgressManager.current_level_id = level_id
	level_def = LevelDatabase.get_level_by_id(level_id)
	world_palette = _find_world_palette(str(level_def.get("worldId", "world_01")))
	room_w = maxf(ROOM_W, float(level_def.get("roomWidth", ROOM_W)))
	room_h = maxf(ROOM_H, float(level_def.get("roomHeight", ROOM_H)))
	cam_x = 0.0
	cam_y = 0.0
	room_rotation_deg = 0
	visual_rotation_deg = 0.0
	triggered_rotation_ids.clear()
	elapsed_time = 0.0
	is_paused_room = false
	is_settings_open = false
	is_level_cleared = false
	is_entering_door = false
	door_entry_phase = ""
	door_entry_timer = 0.0
	player_visual_scale = 1.0
	player_visual_alpha = 1.0
	vis_squash_x = 1.0
	vis_squash_y = 1.0
	hitstop_timer = 0.0
	shake_timer = 0.0
	shake_mag = 0.0
	pre_land_svy = 0.0
	spike_spark_timer = 0.0
	_auto_advance_pending = false
	_auto_advance_timer = 0.0
	_auto_advance_next_id = ""
	transition_alpha = 0.0 if SettingsManager.reduced_motion else 1.0
	chaos_bridges_spawned = false
	chaos_shifted = false
	teleport_cooldown = 0.0
	status_banner = ""
	status_banner_timer = 0.0
	completed_trap_ids.clear()
	landed_platform_ids.clear()
	if not keep_checkpoint:
		active_checkpoint.clear()
		activated_checkpoint_ids.clear()
		death_count = 0
	_clear_touches()
	modal_dimmer.visible = false
	pause_panel.visible = false
	settings_panel.visible = false
	clear_panel.visible = false
	if gameover_panel != null:
		gameover_panel.visible = false
	if _control_editor != null:
		_control_editor.visible = false

	var sp: Dictionary = level_def.get("spawn", {"x": 48, "y": 200})
	if keep_checkpoint and not active_checkpoint.is_empty():
		px = float(active_checkpoint.get("spawnX", sp.get("x", 48)))
		py = float(active_checkpoint.get("spawnY", sp.get("y", 200)))
		fragment_collected = bool(active_checkpoint.get("fragmentCollected", false))
	else:
		px = float(sp.get("x", 48))
		py = float(sp.get("y", 200))
		fragment_collected = false
	cam_x = clampf(px + pw * 0.5 - ROOM_W * 0.42, 0.0, maxf(0.0, room_w - ROOM_W))
	cam_y = clampf(py + ph * 0.5 - ROOM_H * 0.5, 0.0, maxf(0.0, room_h - ROOM_H))
	pvx = 0.0
	pvy = 0.0
	on_ground = false
	facing = 1
	active_surface = "NORMAL"
	coyote_timer = 0.0
	jump_buffer_timer = 0.0
	jump_air_timer = 0.0
	bounce_air_lock = 0.0
	spawn_grace = 0.35
	is_dead = false
	death_timer = 0.0
	death_reason = ""
	particles.clear()
	shadow_trail.clear()

	# No boss fight in any level (including Level 20 — FINAL LIE)
	boss_state.clear()

	# Platforms
	platforms.clear()
	for p in level_def.get("platforms", []):
		var d: Dictionary = p
		var vis: String = str(d.get("visibility", "ALWAYS"))
		var start_hidden: bool = bool(d.get("appearOnChaosOnly", false)) or (vis == "APPEAR_ON_TRIGGER") or (vis == "DECOY_FAKE")
		platforms.append({
			"def": d,
			"x": float(d.get("x", 0)),
			"y": float(d.get("y", 0)),
			"px": float(d.get("x", 0)),
			"py": float(d.get("y", 0)),
			"w": float(d.get("w", 32)),
			"h": float(d.get("h", 16)),
			"vx": 0.0,
			"vy": 0.0,
			"solid": not start_hidden,
			"appeared": not start_hidden,
			"local_triggered": false,
			"crumble_state": "STABLE",
			"crumble_timer": 0.0,
			"fall_vy": 0.0,
			"danger_timer": 0.0,
			"danger_active": 0.0,
			"is_dangerous": false,
			"crush_triggered": false,
			"crush_phase": "IDLE",
			"crush_timer": 0.0
		})

	# Teleport Pads
	teleport_pads.clear()
	for tp in level_def.get("teleportPads", []):
		var td: Dictionary = tp
		teleport_pads.append({
			"x": float(td.get("x", 0)),
			"y": float(td.get("y", 0)),
			"w": float(td.get("w", 24)),
			"h": float(td.get("h", 14)),
			"target_x": float(td.get("targetX", 60)),
			"target_y": float(td.get("targetY", 100)),
			"is_fake": bool(td.get("isFakeTrap", false))
		})

	# Chaos Events (positional triggers only — zero key/switch triggers)
	chaos_events.clear()
	for ev in level_def.get("chaosEvents", []):
		var ed: Dictionary = ev
		chaos_events.append({
			"def": ed,
			"triggered": false
		})

	# Hazards (Zero-Hint Pop-Up/Following/Moving Spikes, Ceiling Spikes, Blades, Wall Blades & Wall Tridents)
	hazards.clear()
	var lvl_num_for_seed: int = int(level_def.get("number", 1))
	var follow_encounter_idx: int = 0
	for hz in level_def.get("hazards", []):
		var hd: Dictionary = hz
		var htype: String = str(hd.get("type", "STATIC_SPIKES"))
		var is_blade: bool = (htype == "SAW_GEAR" or htype == "WALL_BLADE_EMERGE")
		var initially_dormant: bool = (
			htype == "POPUP_SPIKES"
			or htype == "FOLLOWING_SPIKES"
			or htype == "FALLING_CEILING_SPIKE"
			or htype == "RETRACTING_SPIKES"
			or htype == "WALL_TRIDENT"
			or htype == "CHASING_SAW_BLADE"
			or bool(hd.get("hiddenUntilTrigger", false))
			or (is_blade and BladeBehaviorSystem.is_initially_dormant(hd, htype))
		)
		var follow_pattern: String = ""
		if htype == "FOLLOWING_SPIKES":
			follow_pattern = _resolve_following_pattern(hd, lvl_num_for_seed, follow_encounter_idx)
			follow_encounter_idx += 1
		var is_fake_decoy: bool = bool(hd.get("isFakeDecoy", false))
		var is_lethal_start: bool = (not initially_dormant) and (not is_fake_decoy)
		var hz_entry: Dictionary = {
			"def": hd,
			"id": str(hd.get("id", "")),
			"type": htype,
			"x": float(hd.get("x", 0)),
			"y": float(hd.get("y", 0)),
			"w": float(hd.get("w", 24)),
			"h": float(hd.get("h", 14)),
			"vx": 0.0,
			"vy": 0.0,
			"spin": 0.0,
			"state": "DORMANT" if initially_dormant else "ACTIVE",
			"timer": float(hd.get("initialDelay", hd.get("cyclePhase", 0.0))),
			"delay_timer": 0.0,
			"lethal": is_lethal_start,
			"dash_triggered": false,
			"completed_once": false,
			"follow_active": false,
			"follow_dir": 0,
			"follow_pattern": follow_pattern,
			"follow_phase": "DORMANT",
			"emerge_progress": 0.0 if initially_dormant else 1.0,
			"active_age": 0.0 if initially_dormant else 0.1,
			"sweep_completed": false,
			"is_fake_decoy": is_fake_decoy
		}
		if is_blade:
			BladeBehaviorSystem.init_blade_runtime(hz_entry, hd, htype)
		hazards.append(hz_entry)

	# Sequential Door Appearance System (strictly at most 1 visible door at any moment)
	door_seq.setup(level_def)

	queue_redraw()

func _find_world_palette(world_id: String) -> Dictionary:
	for w in LevelDatabase.worlds:
		if typeof(w) == TYPE_DICTIONARY and str(w.get("id", "")) == world_id:
			return w.get("palette", {})
	return {
		"bgTop": "#DFAA5E",
		"bgBottom": "#CF8D40",
		"tilePrimary": "#23150C",
		"tileBorder": "#180D07",
		"accent": "#FACC15",
		"capTop": "#352013"
	}

func _clear_touches() -> void:
	touch_fingers.clear()
	touch_left = false
	touch_right = false
	touch_jump = false
	pause_pressed_visual = false
	restart_pressed_visual = false
	prev_jump_held = false
	jump_just_pressed_q = false
	jump_just_released_q = false

func _recompute_touch_flags() -> void:
	var prev_j: bool = touch_jump
	touch_left = false
	touch_right = false
	touch_jump = false
	for action in touch_fingers.values():
		if action == "left":
			touch_left = true
		elif action == "right":
			touch_right = true
		elif action == "jump":
			touch_jump = true
	if touch_jump and not prev_j:
		jump_just_pressed_q = true
	elif prev_j and not touch_jump:
		jump_just_released_q = true

func _hit_touch_action(vp_pos: Vector2, pad_slop: float = 0.0) -> String:
	if rect_pause.grow(pad_slop * 0.5).has_point(vp_pos):
		return "pause"
	if rect_restart.size.x > 0.0 and rect_restart.grow(pad_slop * 0.5).has_point(vp_pos):
		return "restart"
	if SettingsManager.touch_controls_visible:
		if SettingsManager.hit_test_touch_pad(vp_pos, rect_left, str(touch_shapes.get("left", "circle")), pad_slop):
			return "left"
		if SettingsManager.hit_test_touch_pad(vp_pos, rect_right, str(touch_shapes.get("right", "circle")), pad_slop):
			return "right"
		if SettingsManager.hit_test_touch_pad(vp_pos, rect_jump, str(touch_shapes.get("jump", "circle")), pad_slop):
			return "jump"
	return ""

func _trigger_manual_reset() -> void:
	restart_flash_timer = 0.16
	AudioManager.play_sfx("ui_click")
	_load_room(ProgressManager.current_level_id, false)

func reset_room_manually() -> void:
	_trigger_manual_reset()

func _respawn_after_death() -> void:
	# Instant crisp restart of CURRENT level only (preserves active checkpoint if reached)
	_load_room(ProgressManager.current_level_id, true)
	AudioManager.play_sfx("respawn")

func _input(event: InputEvent) -> void:
	if _control_editor != null and _control_editor.visible:
		return

	if is_entering_door:
		# Player movement & conflicting controls are cleanly locked during door entry animation
		return

	if is_paused_room or is_level_cleared:
		if not is_level_cleared:
			if event.is_action_pressed("pause"):
				if is_settings_open:
					_on_close_pause_settings_pressed()
				else:
					_set_paused(false)
			elif event.is_action_pressed("restart") and not is_settings_open:
				_trigger_manual_reset()
		return

	if event is InputEventScreenTouch:
		var ev: InputEventScreenTouch = event
		if ev.pressed and not ev.canceled:
			var act: String = _hit_touch_action(ev.position, 6.0)
			if act == "pause":
				pause_pressed_visual = true
				AudioManager.play_sfx("ui_click")
				_set_paused(true)
				return
			elif act == "restart":
				restart_pressed_visual = true
				_trigger_manual_reset()
				return
			elif act != "":
				touch_fingers[ev.index] = act
		else:
			touch_fingers.erase(ev.index)
			pause_pressed_visual = false
			restart_pressed_visual = false
		_recompute_touch_flags()
	elif event is InputEventScreenDrag:
		var evd: InputEventScreenDrag = event
		var act: String = _hit_touch_action(evd.position, 14.0)
		if act == "left" or act == "right" or act == "jump":
			touch_fingers[evd.index] = act
		else:
			# Continuous Left <-> Right thumb slide across small gap without losing grip
			var prev_act: String = str(touch_fingers.get(evd.index, ""))
			if SettingsManager.touch_controls_visible and (prev_act == "left" or prev_act == "right"):
				var min_dpad_y: float = minf(rect_left.position.y, rect_right.position.y) - 44.0
				var max_dpad_y: float = maxf(rect_left.end.y, rect_right.end.y) + 44.0
				var min_dpad_x: float = minf(rect_left.position.x, rect_right.position.x) - 36.0
				var max_dpad_x: float = maxf(rect_left.end.x, rect_right.end.x) + 36.0
				if evd.position.y >= min_dpad_y and evd.position.y <= max_dpad_y and evd.position.x >= min_dpad_x and evd.position.x <= max_dpad_x:
					var dl: float = absf(evd.position.x - rect_left.get_center().x)
					var dr: float = absf(evd.position.x - rect_right.get_center().x)
					touch_fingers[evd.index] = "left" if dl <= dr else "right"
				else:
					touch_fingers.erase(evd.index)
			else:
				touch_fingers.erase(evd.index)
		_recompute_touch_flags()
	elif event.is_action_pressed("restart"):
		_trigger_manual_reset()
	elif event.is_action_pressed("pause"):
		AudioManager.play_sfx("ui_click")
		_set_paused(true)

func _physics_process(delta: float) -> void:
	if _auto_advance_pending:
		_auto_advance_timer = maxf(0.0, _auto_advance_timer - delta)
		if not SettingsManager.reduced_motion:
			transition_alpha = clampf(1.0 - (_auto_advance_timer / 0.28), 0.0, 1.0)
		if _auto_advance_timer <= 0.0:
			var next_lvl: String = _auto_advance_next_id
			_auto_advance_pending = false
			_auto_advance_next_id = ""
			_load_room(next_lvl)
			return
		queue_redraw()
		return

	if transition_alpha > 0.0 and not is_entering_door:
		transition_alpha = maxf(0.0, transition_alpha - delta * 4.8)
	if restart_flash_timer > 0.0:
		restart_flash_timer = maxf(0.0, restart_flash_timer - delta)
	if shake_timer > 0.0:
		shake_timer = maxf(0.0, shake_timer - delta)

	if is_paused_room or is_level_cleared:
		queue_redraw()
		return

	var dt: float = minf(delta, 0.05)
	if hitstop_timer > 0.0:
		hitstop_timer = maxf(0.0, hitstop_timer - dt)
		queue_redraw()
		return

	_step_simulation(dt)
	queue_redraw()

func _aabb(ax: float, ay: float, aw: float, ah: float, bx: float, by: float, bw: float, bh: float) -> bool:
	return ax < bx + bw and ax + aw > bx and ay < by + bh and ay + ah > by

func _kill_player(reason: String) -> void:
	if is_dead or is_entering_door or is_level_cleared:
		return
	_clear_touches()
	is_dead = true
	death_count += 1
	death_timer = 0.28 # Quick crisp retry cadence
	death_reason = reason
	if not SettingsManager.reduced_motion:
		hitstop_timer = 0.042
		shake_timer = 0.14
		shake_mag = 3.5
	AudioManager.play_sfx("player_death")
	var spark_colors: Array[Color] = [UITheme.DANGER, UITheme.TEXT_MAIN, UITheme.ACCENT_YELLOW]
	for i in range(14):
		var ang: float = (TAU / 14.0) * float(i)
		particles.append({
			"x": px + pw * 0.5,
			"y": py + ph * 0.5,
			"vx": cos(ang) * 155.0,
			"vy": sin(ang) * 155.0 - 44.0,
			"life": 0.28,
			"color": spark_colors[i % spark_colors.size()]
		})

func show_game_over_overlay(reason: String = "") -> void:
	if gameover_panel == null:
		return
	_clear_touches()
	AudioManager.set_screen_context("game_over", true)
	if reason != "":
		gameover_subtitle.text = reason
	elif death_reason != "":
		gameover_subtitle.text = death_reason
	modal_dimmer.visible = true
	gameover_panel.visible = true

func _spawn_door_burst(cx: float, cy: float, col_a: Color, col_b: Color) -> void:
	for i in range(10):
		var ang: float = (TAU / 10.0) * float(i)
		particles.append({
			"x": cx,
			"y": cy,
			"vx": cos(ang) * 110.0,
			"vy": sin(ang) * 110.0 - 25.0,
			"life": 0.26,
			"color": col_a if (i % 2 == 0) else col_b
		})

func _start_door_entry_sequence() -> void:
	if is_entering_door or is_level_cleared or is_dead:
		return
	is_entering_door = true
	door_entry_phase = "OPENING"
	door_entry_timer = 0.0
	_clear_touches()
	pvx = 0.0
	pvy = 0.0
	on_ground = true
	player_visual_scale = 1.0
	player_visual_alpha = 1.0

	var dr: Rect2 = door_seq.get_active_door_rect()
	door_entry_start_pos = Vector2(px, py)
	# Center character inside doorway opening, standing on door sill
	door_entry_target_pos = Vector2(
		dr.position.x + (dr.size.x - pw) * 0.5,
		dr.position.y + dr.size.y - ph - 1.0
	)
	facing = 1 if (door_entry_target_pos.x >= px) else -1
	door_seq.begin_entry_animation()
	AudioManager.play_sfx("door_open")

func _step_door_entry_animation(dt: float) -> void:
	elapsed_time += dt
	door_entry_timer += dt

	if door_entry_phase == "OPENING":
		var t: float = clampf(door_entry_timer / ENTRY_OPEN_DUR, 0.0, 1.0)
		var smooth_t: float = t * t * (3.0 - 2.0 * t)
		door_seq.open_amount = smooth_t
		# Subtle step toward doorway threshold
		px = lerpf(door_entry_start_pos.x, lerpf(door_entry_start_pos.x, door_entry_target_pos.x, 0.28), smooth_t)
		py = lerpf(door_entry_start_pos.y, door_entry_target_pos.y, smooth_t * 0.45)
		if door_entry_timer >= ENTRY_OPEN_DUR:
			door_entry_phase = "ENTERING"
			door_entry_timer = 0.0
			door_entry_start_pos = Vector2(px, py)
			door_seq.open_amount = 1.0

	elif door_entry_phase == "ENTERING":
		var t: float = clampf(door_entry_timer / ENTRY_WALK_DUR, 0.0, 1.0)
		var smooth_t: float = t * t * (3.0 - 2.0 * t)
		px = lerpf(door_entry_start_pos.x, door_entry_target_pos.x, smooth_t)
		py = lerpf(door_entry_start_pos.y, door_entry_target_pos.y, smooth_t)
		# Smooth inward depth scale + fade into doorway interior
		player_visual_scale = lerpf(1.0, 0.68, smooth_t)
		player_visual_alpha = clampf(1.0 - smooth_t * 1.12, 0.0, 1.0)
		if door_entry_timer >= ENTRY_WALK_DUR:
			door_entry_phase = "CLOSING"
			door_entry_timer = 0.0
			player_visual_alpha = 0.0
			AudioManager.play_sfx("door_close")

	elif door_entry_phase == "CLOSING":
		var t: float = clampf(door_entry_timer / ENTRY_CLOSE_DUR, 0.0, 1.0)
		var smooth_t: float = t * t * (3.0 - 2.0 * t)
		door_seq.open_amount = 1.0 - smooth_t
		if door_entry_timer >= ENTRY_CLOSE_DUR:
			door_entry_phase = "COMPLETE"
			door_entry_timer = 0.0
			door_seq.open_amount = 0.0

	elif door_entry_phase == "COMPLETE":
		var t: float = clampf(door_entry_timer / ENTRY_DONE_DUR, 0.0, 1.0)
		if not SettingsManager.reduced_motion:
			transition_alpha = clampf(t * 0.65, 0.0, 0.65)
		if door_entry_timer >= ENTRY_DONE_DUR:
			is_entering_door = false
			door_entry_phase = ""
			transition_alpha = 0.0
			_complete_level()

func _wake_linked_trap(trap_id: String) -> void:
	if trap_id == "":
		return
	for hz in hazards:
		if str(hz.get("id", "")) == trap_id and str(hz["state"]) == "DORMANT":
			var ht: String = str(hz["type"])
			var is_decoy: bool = bool(hz["def"].get("isFakeDecoy", false))
			if ht == "POPUP_SPIKES" or ht == "STATIC_SPIKES" or ht == "CEILING_SPIKES" or ht == "MOVING_SPIKES":
				hz["state"] = "ACTIVE"
				hz["timer"] = 0.0
				hz["emerge_progress"] = 1.0
				hz["lethal"] = not is_decoy
				hz["completed_once"] = true
			elif ht == "WALL_BLADE_EMERGE" or ht == "SAW_GEAR" or ht == "WALL_TRIDENT":
				hz["dash_triggered"] = true
				hz["state"] = "ACTIVE"
				hz["timer"] = 0.0
				hz["lethal"] = not is_decoy
			AudioManager.play_sfx("trap_activate")

func _step_simulation(dt: float) -> void:
	if status_banner_timer > 0.0:
		status_banner_timer -= dt
		if status_banner_timer <= 0.0:
			status_banner = ""

	vis_squash_x = lerpf(vis_squash_x, 1.0, clampf(14.0 * dt, 0.0, 1.0))
	vis_squash_y = lerpf(vis_squash_y, 1.0, clampf(14.0 * dt, 0.0, 1.0))

	# Update particles (supports custom gravity, pixel size, and smooth fade)
	for i in range(particles.size() - 1, -1, -1):
		var pt: Dictionary = particles[i]
		pt["x"] = float(pt["x"]) + float(pt["vx"]) * dt
		pt["y"] = float(pt["y"]) + float(pt["vy"]) * dt
		pt["vy"] = float(pt["vy"]) + float(pt.get("grav", 380.0)) * dt
		pt["life"] = float(pt["life"]) - dt
		if float(pt["life"]) <= 0.0:
			particles.remove_at(i)

	if is_entering_door:
		_step_door_entry_animation(dt)
		return

	if is_dead:
		death_timer -= dt
		if death_timer <= 0.0:
			_respawn_after_death()
		return

	elapsed_time += dt
	spawn_grace = maxf(0.0, spawn_grace - dt)
	bounce_air_lock = maxf(0.0, bounce_air_lock - dt)
	teleport_cooldown = maxf(0.0, teleport_cooldown - dt)
	spike_spark_timer = maxf(0.0, spike_spark_timer - dt)

	# 0. Evaluate Positional Chaos Events (zero key dependencies)
	var active_door_r: Rect2 = door_seq.get_active_door_rect()
	for cev in chaos_events:
		if bool(cev["triggered"]):
			continue
		var ed: Dictionary = cev["def"]
		var ttype: String = str(ed.get("triggerType", ""))
		var thresh: float = float(ed.get("threshold", 0))
		var hit_ev: bool = false
		if ttype == "X_THRESHOLD" and px >= thresh:
			hit_ev = true
		elif ttype == "NEAR_DOOR" and active_door_r.size.x > 0.0:
			var ddist: float = Vector2(px - active_door_r.position.x, py - active_door_r.position.y).length()
			if ddist <= thresh:
				hit_ev = true
		if hit_ev:
			cev["triggered"] = true
			var etype: String = str(ed.get("effectType", ""))
			if etype == "SPAWN_SAFETY_BRIDGE" or etype == "SHIFT_PLATFORMS" or etype == "REVEAL_TRUE_EXIT":
				chaos_shifted = true
			if etype == "SPAWN_SAFETY_BRIDGE":
				chaos_bridges_spawned = true
				for plat in platforms:
					if str(plat["def"].get("visibility", "ALWAYS")) == "APPEAR_ON_TRIGGER" or bool(plat["def"].get("appearOnChaosOnly", false)):
						plat["appeared"] = true
						plat["solid"] = true
			AudioManager.play_sfx("switch")

	# 1. Update platforms (shifting, splits, crumbling, crushers, oscillating, FAKE_WALL, DISAPPEARING_CEILING)
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5
	for plat in platforms:
		var d: Dictionary = plat["def"]
		plat["px"] = plat["x"]
		plat["py"] = plat["y"]

		var plat_cx: float = float(plat["x"]) + float(plat["w"]) * 0.5
		var plat_cy: float = float(plat["y"]) + float(plat["h"]) * 0.5
		var plat_vis: String = str(d.get("visibility", "ALWAYS"))
		var on_same_deck: bool = absf(pcy - plat_cy) <= 96.0 or absf((py + ph) - float(plat["y"])) <= 72.0 or (pcy >= float(plat["y"]) - 96.0 and pcy <= float(plat["y"]) + float(plat["h"]) + 96.0) or (plat_vis == "DISAPPEARING_CEILING" and room_h <= 400.0)

		if not bool(plat["local_triggered"]):
			var p_chain_id: String = str(d.get("chainAfterTrapId", ""))
			var p_land_id: String = str(d.get("triggerOnLandPlatformId", ""))
			if p_chain_id != "" and completed_trap_ids.has(p_chain_id):
				plat["local_triggered"] = true
				AudioManager.play_sfx("trap_activate")
			elif p_land_id != "" and landed_platform_ids.has(p_land_id):
				plat["local_triggered"] = true
				AudioManager.play_sfx("trap_activate")
			elif typeof(d.get("triggerRect", null)) == TYPE_DICTIONARY:
				var ptr: Dictionary = d["triggerRect"]
				if _aabb(px, py, pw, ph, float(ptr.get("x", 0)), float(ptr.get("y", 0)), float(ptr.get("w", 0)), float(ptr.get("h", 0))):
					plat["local_triggered"] = true
					AudioManager.play_sfx("trap_activate")
			elif d.has("triggerX") and on_same_deck:
				var trig_x: float = float(d["triggerX"])
				var px0: float = float(d.get("x", 0))
				var pw0: float = float(d.get("w", 32))
				var hit_lr: bool = trig_x <= px0 + pw0 * 0.5 and px >= trig_x and px <= px0 + pw0 + 48.0
				var hit_rl: bool = trig_x > px0 + pw0 * 0.5 and px <= trig_x and px + pw >= px0 - 48.0
				if hit_lr or hit_rl:
					plat["local_triggered"] = true
					AudioManager.play_sfx("trap_activate")
			elif d.has("triggerDistance"):
				if Vector2(pcx - plat_cx, pcy - plat_cy).length() <= float(d["triggerDistance"]):
					plat["local_triggered"] = true
					AudioManager.play_sfx("trap_activate")

		if d.has("crushProximityX") and not bool(plat["crush_triggered"]) and str(plat["crush_phase"]) == "IDLE":
			var prox_x: float = float(d["crushProximityX"])
			var ox: float = float(d.get("x", 0))
			var ow: float = float(d.get("w", 32))
			var oy: float = float(d.get("y", 0))
			var oh: float = float(d.get("h", 16))
			var crush_t: float = float(d.get("crushTargetY", oy))
			var impact_cy: float = (oy + crush_t) * 0.5 if crush_t < oy else (crush_t + oh * 0.5)
			if absf(pcy - impact_cy) <= 78.0 and spawn_grace <= 0.0:
				var in_lr: bool = prox_x <= ox + ow * 0.5 and px >= prox_x and px <= ox + ow + 44.0
				var in_rl: bool = prox_x > ox + ow * 0.5 and px <= prox_x and px + pw >= ox - 44.0
				var close_h: bool = absf(pcx - plat_cx) <= 36.0
				if in_lr or in_rl or close_h:
					plat["crush_triggered"] = true
					plat["crush_phase"] = "SLAMMING"
					AudioManager.play_sfx("trap_activate")

		if d.has("fallProximityX") and str(plat["crumble_state"]) == "STABLE" and on_same_deck and px >= float(d["fallProximityX"]):
			plat["crumble_state"] = "SHAKING"
			plat["crumble_timer"] = 0.08

		# Crumble / drop state
		if str(plat["crumble_state"]) == "SHAKING":
			plat["crumble_timer"] = float(plat["crumble_timer"]) - dt
			if float(plat["crumble_timer"]) <= 0.0:
				if bool(d.get("fallOnTouch", false)) or d.has("fallProximityX"):
					plat["crumble_state"] = "FALLING"
				else:
					plat["crumble_state"] = "CRUMBLED"
					plat["crumble_timer"] = 1.9
		elif str(plat["crumble_state"]) == "FALLING":
			plat["fall_vy"] = float(plat["fall_vy"]) + 960.0 * dt
			plat["y"] = float(plat["y"]) + float(plat["fall_vy"]) * dt
			if float(plat["y"]) > room_h + 40.0:
				plat["crumble_state"] = "CRUMBLED"
				plat["crumble_timer"] = 2.4
		elif str(plat["crumble_state"]) == "CRUMBLED":
			plat["crumble_timer"] = float(plat["crumble_timer"]) - dt
			if float(plat["crumble_timer"]) <= 0.0:
				plat["crumble_state"] = "STABLE"
				plat["y"] = float(d.get("y", 0))
				plat["fall_vy"] = 0.0

		# Spike-sprouting ledges (auto-retract after 1.35s so zero softlocks)
		if float(plat["danger_timer"]) > 0.0:
			plat["danger_timer"] = float(plat["danger_timer"]) - dt
			if float(plat["danger_timer"]) <= 0.0:
				plat["is_dangerous"] = true
				plat["danger_active"] = 1.35
				AudioManager.play_sfx("spike_emerge")
		elif bool(plat["is_dangerous"]):
			plat["danger_active"] = float(plat["danger_active"]) - dt
			if float(plat["danger_active"]) <= 0.0:
				plat["is_dangerous"] = false

		# Target position & motion
		var bx: float = float(d.get("x", 0))
		var by: float = float(d.get("y", 0))
		var plat_shifted: bool = chaos_shifted or bool(plat["local_triggered"])
		if plat_shifted:
			if d.has("chaosTargetX"):
				bx = float(d["chaosTargetX"])
			if d.has("chaosTargetY"):
				by = float(d["chaosTargetY"])

		if str(plat["crush_phase"]) == "COOLDOWN":
			plat["crush_timer"] = float(plat["crush_timer"]) - dt
			if float(plat["crush_timer"]) <= 0.0:
				plat["crush_phase"] = "IDLE"
				plat["crush_triggered"] = false

		if bool(plat["crush_triggered"]) and d.has("crushTargetY"):
			var cspd: float = float(d.get("crushSpeed", 340.0))
			var ty: float = float(d["crushTargetY"])
			var phs: String = str(plat["crush_phase"])
			if phs == "SLAMMING":
				plat["y"] = move_toward(float(plat["y"]), ty, cspd * dt)
				if absf(float(plat["y"]) - ty) <= 0.5:
					plat["y"] = ty
					plat["crush_phase"] = "HOLDING"
					plat["crush_timer"] = 0.72
					if not SettingsManager.reduced_motion:
						shake_timer = 0.10
						shake_mag = 2.0
			elif phs == "HOLDING":
				plat["crush_timer"] = float(plat["crush_timer"]) - dt
				if float(plat["crush_timer"]) <= 0.0:
					plat["crush_phase"] = "RETRACTING"
			elif phs == "RETRACTING":
				var oy: float = float(d.get("y", 0))
				plat["y"] = move_toward(float(plat["y"]), oy, cspd * 0.55 * dt)
				if absf(float(plat["y"]) - oy) <= 0.5:
					plat["y"] = oy
					plat["crush_triggered"] = false
					plat["crush_phase"] = "COOLDOWN"
					plat["crush_timer"] = 0.65
		elif d.has("moveAxis") and d.has("moveRange") and d.has("moveSpeed") and str(plat["crumble_state"]) != "CRUMBLED":
			var dir_sign: float = -1.0 if (bool(d.get("reverseOnChaos", false)) and plat_shifted) else 1.0
			var off: float = sin(elapsed_time * float(d["moveSpeed"]) * dir_sign + float(d.get("movePhase", 0.0))) * float(d["moveRange"])
			if str(d["moveAxis"]) == "x":
				plat["x"] = bx + off
				plat["y"] = by
			else:
				plat["x"] = bx
				plat["y"] = by + off
		elif str(plat["crumble_state"]) != "CRUMBLED" and str(plat["crumble_state"]) != "FALLING":
			plat["x"] = move_toward(float(plat["x"]), bx, 440.0 * dt)
			plat["y"] = move_toward(float(plat["y"]), by, 580.0 * dt)

		plat["vx"] = (float(plat["x"]) - float(plat["px"])) / dt
		plat["vy"] = (float(plat["y"]) - float(plat["py"])) / dt

		var dropped_split: bool = bool(plat["local_triggered"]) and d.has("chaosTargetY") and float(d["chaosTargetY"]) >= float(d.get("y", 0)) + 50.0 and float(plat["y"]) - float(d.get("y", 0)) > 18.0
		var vis_p: String = str(d.get("visibility", "ALWAYS"))
		var base_solid: bool = true
		if bool(d.get("appearOnChaosOnly", false)):
			base_solid = chaos_shifted
		elif vis_p == "FAKE_WALL" or vis_p == "DISAPPEARING_CEILING":
			base_solid = not bool(plat["local_triggered"])
		elif vis_p == "APPEAR_ON_TRIGGER":
			base_solid = bool(plat["appeared"]) or bool(plat["local_triggered"]) or chaos_bridges_spawned or chaos_shifted
		elif vis_p == "DECOY_FAKE":
			base_solid = false
		plat["solid"] = base_solid and str(plat["crumble_state"]) != "CRUMBLED" and not dropped_split

		if spawn_grace <= 0.0 and bool(plat["crush_triggered"]) and str(plat["crush_phase"]) == "SLAMMING" and absf(float(plat["vy"])) > 20.0:
			if _aabb(px + 2, py + 2, pw - 4, ph - 4, plat["x"], plat["y"], plat["w"], plat["h"]):
				_kill_player("CRUSHED BY SUDDEN SLAM!")
				return

	# 1b. Rotating Room Events & Smooth Rotation Orientation
	for rev_raw in level_def.get("rotationEvents", []):
		var rev: Dictionary = rev_raw
		var rid: String = str(rev.get("id", ""))
		if rid != "" and triggered_rotation_ids.has(rid):
			continue
		var rtype: String = str(rev.get("triggerType", ""))
		var hit_rot: bool = false
		if rtype == "X_THRESHOLD" and rev.has("threshold"):
			hit_rot = px >= float(rev["threshold"])
		elif rtype == "ENTER_REGION" and typeof(rev.get("triggerRect", null)) == TYPE_DICTIONARY:
			var rtr: Dictionary = rev["triggerRect"]
			hit_rot = _aabb(px, py, pw, ph, float(rtr.get("x", 0)), float(rtr.get("y", 0)), float(rtr.get("w", 0)), float(rtr.get("h", 0)))
		elif rtype == "TIME_ELAPSED" and rev.has("threshold"):
			hit_rot = elapsed_time >= float(rev["threshold"])
		elif rtype == "LAND_PLATFORM" and rev.has("platformId"):
			hit_rot = landed_platform_ids.has(str(rev["platformId"]))
		if hit_rot:
			if rid != "":
				triggered_rotation_ids[rid] = true
			room_rotation_deg = int(rev.get("targetDeg", 0))
			if SettingsManager.reduced_motion:
				visual_rotation_deg = float(room_rotation_deg)
			var btxt: String = str(rev.get("bannerText", ""))
			if btxt != "":
				status_banner = btxt
				status_banner_timer = 1.1
			AudioManager.play_sfx("switch")

	if SettingsManager.reduced_motion:
		visual_rotation_deg = float(room_rotation_deg)
	else:
		var r_diff: float = fmod(float(room_rotation_deg) - visual_rotation_deg + 540.0, 360.0) - 180.0
		var r_step: float = 360.0 * dt
		if absf(r_diff) <= r_step:
			visual_rotation_deg = float(room_rotation_deg)
		else:
			visual_rotation_deg = fmod(visual_rotation_deg + signf(r_diff) * r_step + 360.0, 360.0)

	# Screen-aligned cardinal axes (0 / 90 / 180 / 270 deg) so controls & gravity stay intuitive
	var rot_norm: int = ((int(roundf(float(room_rotation_deg) / 90.0)) * 90) % 360 + 360) % 360
	var rx: int = 1 if rot_norm == 0 else (-1 if rot_norm == 180 else 0)
	var ry: int = -1 if rot_norm == 90 else (1 if rot_norm == 270 else 0)
	var dx: int = 1 if rot_norm == 90 else (-1 if rot_norm == 270 else 0)
	var dy: int = 1 if rot_norm == 0 else (-1 if rot_norm == 180 else 0)

	# 2. Gather combined Keyboard + Android Multi-Touch Input
	var left_held: bool = touch_left or Input.is_action_pressed("move_left")
	var right_held: bool = touch_right or Input.is_action_pressed("move_right")
	var jump_held: bool = touch_jump or Input.is_action_pressed("jump")
	var jump_just_pressed: bool = jump_just_pressed_q or Input.is_action_just_pressed("jump") or (jump_held and not prev_jump_held)
	var jump_just_released: bool = jump_just_released_q or Input.is_action_just_released("jump") or (prev_jump_held and not jump_held)
	jump_just_pressed_q = false
	jump_just_released_q = false
	prev_jump_held = jump_held

	var raw_dir: float = (1.0 if right_held else 0.0) - (1.0 if left_held else 0.0)
	if raw_dir != 0.0:
		facing = 1 if raw_dir > 0.0 else -1

	var svx: float = pvx * float(rx) + pvy * float(ry)
	var svy: float = pvx * float(dx) + pvy * float(dy)

	var spd_mult: float = 1.0
	if active_surface == "STICKY_SLOW":
		spd_mult = 0.65
	elif active_surface == "SPEED_BOOST":
		spd_mult = 1.32

	var target_svx: float = raw_dir * MOVE_SPEED * spd_mult
	var decel_rate: float = ICE_DECEL if active_surface == "ICE_SLIPPERY" else GROUND_DECEL
	var is_reversing: bool = raw_dir != 0.0 and absf(svx) > 1.0 and signf(raw_dir) != signf(svx)
	var accel: float = (decel_rate if (raw_dir == 0.0 or is_reversing) else GROUND_ACCEL) if on_ground else AIR_ACCEL
	svx = move_toward(svx, target_svx, accel * dt)

	# 3. Coyote Time, Jump Buffer & Variable Jump (in screen-vertical space)
	if on_ground:
		coyote_timer = COYOTE_TIME_MAX
		jump_air_timer = 0.0
	else:
		coyote_timer = maxf(0.0, coyote_timer - dt)
		jump_air_timer += dt

	if jump_just_pressed:
		jump_buffer_timer = JUMP_BUFFER_MAX
	else:
		jump_buffer_timer = maxf(0.0, jump_buffer_timer - dt)

	var jumped_now: bool = false
	if jump_buffer_timer > 0.0 and coyote_timer > 0.0:
		svy = -JUMP_SPEED
		on_ground = false
		jump_buffer_timer = 0.0
		coyote_timer = 0.0
		jump_air_timer = 0.0
		jumped_now = true
		vis_squash_x = 0.84
		vis_squash_y = 1.18
		if not SettingsManager.reduced_motion:
			var jump_col := Color(SettingsManager.jump_fx_color)
			for di in range(6):
				var spread: float = (float(di) - 2.5) * 24.0
				particles.append({
					"x": px + pw * 0.5 + (float(di) - 2.5) * 2.2,
					"y": py + ph - 1.0,
					"vx": spread,
					"vy": -46.0 - float(di % 3) * 18.0,
					"life": 0.24,
					"max_life": 0.24,
					"size": 3.5 if (di % 2 == 0) else 2.5,
					"grav": 260.0,
					"color": UITheme.TEXT_MAIN if (di == 2) else jump_col
				})
		AudioManager.play_sfx("jump")

	if not on_ground and jump_held and jump_air_timer < 0.15:
		svy -= JUMP_HOLD_BOOST * dt

	if jump_just_released and not jumped_now and bounce_air_lock <= 0.0 and jump_air_timer >= MIN_JUMP_THRUST_TIME:
		if svy < 0.0:
			svy *= VARIABLE_JUMP_CUT

	var grav_eff: float = GRAVITY_ACCEL * (FALL_GRAVITY_MULT if (not on_ground and (svy > 0.0 or not jump_held)) else 1.0)
	svy = minf(svy + grav_eff * dt, MAX_FALL_SPEED)

	# 4. Carry player on moving floor + horizontal collision + 6px ledge step-up
	var was_on_ground: bool = on_ground
	active_surface = "NORMAL"
	if was_on_ground:
		var probe_x: float = px + float(dx) * 2.0
		var probe_y: float = py + float(dy) * 2.0
		for plat in platforms:
			if not bool(plat["solid"]):
				continue
			if _aabb(probe_x, probe_y, pw, ph, plat["px"], plat["py"], plat["w"], plat["h"]):
				px += float(plat["x"]) - float(plat["px"])
				if not bool(plat["local_triggered"]) or (float(plat["y"]) - float(plat["py"])) * float(dy) <= 0.0:
					py += float(plat["y"]) - float(plat["py"])
				active_surface = str(plat["def"].get("surfaceType", "NORMAL"))
				break

	px += float(rx) * svx * dt
	py += float(ry) * svx * dt
	for plat in platforms:
		if not bool(plat["solid"]) or str(plat["def"].get("surfaceType", "")) == "BOUNCE_PAD":
			continue
		if _aabb(px, py, pw, ph, plat["x"], plat["y"], plat["w"], plat["h"]):
			if rx != 0:
				var foot_depth: float = (py + ph - float(plat["y"])) if dy > 0 else (float(plat["y"]) + float(plat["h"]) - py)
				if foot_depth > 0.0 and foot_depth <= 6.0 and svy >= -40.0:
					py = (float(plat["y"]) - ph) if dy > 0 else (float(plat["y"]) + float(plat["h"]))
					on_ground = true
					svy = 0.0
				else:
					var move_sign_x: float = float(rx) * svx
					if move_sign_x > 0.0:
						px = float(plat["x"]) - pw
					elif move_sign_x < 0.0:
						px = float(plat["x"]) + float(plat["w"])
					svx = 0.0
			elif ry != 0:
				var foot_depth_v: float = (px + pw - float(plat["x"])) if dx > 0 else (float(plat["x"]) + float(plat["w"]) - px)
				if foot_depth_v > 0.0 and foot_depth_v <= 6.0 and svy >= -40.0:
					px = (float(plat["x"]) - pw) if dx > 0 else (float(plat["x"]) + float(plat["w"]))
					on_ground = true
					svy = 0.0
				else:
					var move_sign_y: float = float(ry) * svx
					if move_sign_y > 0.0:
						py = float(plat["y"]) - ph
					elif move_sign_y < 0.0:
						py = float(plat["y"]) + float(plat["h"])
					svx = 0.0

	px = clampf(px, 0.0, maxf(0.0, room_w - pw))

	# 5. Vertical movement + 6px head-bonk corner correction + bounce pads
	pre_land_svy = svy
	var v_delta: float = svy * dt
	var v_steps: int = 2 if absf(v_delta) > 7.0 else 1
	var step_dv: float = v_delta / float(v_steps)
	on_ground = false

	for _s in range(v_steps):
		px += float(dx) * step_dv
		py += float(dy) * step_dv
		var hit_v: bool = false
		for plat in platforms:
			if not bool(plat["solid"]):
				continue
			if _aabb(px, py, pw, ph, plat["x"], plat["y"], plat["w"], plat["h"]):
				if dy != 0:
					var world_vy: float = float(dy) * svy
					if svy > 0.0:
						py = (float(plat["y"]) - ph) if world_vy > 0.0 else (float(plat["y"]) + float(plat["h"]))
						on_ground = true
						active_surface = str(plat["def"].get("surfaceType", "NORMAL"))
					elif svy < 0.0:
						var ov_l: float = px + pw - float(plat["x"])
						var ov_r: float = float(plat["x"]) + float(plat["w"]) - px
						var nudged: bool = false
						if ov_l > 0.0 and ov_l <= 6.0 and not _collides_other_solid(float(plat["x"]) - pw, py, plat):
							px = float(plat["x"]) - pw
							nudged = true
						elif ov_r > 0.0 and ov_r <= 6.0 and not _collides_other_solid(float(plat["x"]) + float(plat["w"]), py, plat):
							px = float(plat["x"]) + float(plat["w"])
							nudged = true
						if nudged:
							continue
						py = (float(plat["y"]) + float(plat["h"])) if world_vy < 0.0 else (float(plat["y"]) - ph)
				elif dx != 0:
					var world_vx: float = float(dx) * svy
					if svy > 0.0:
						px = (float(plat["x"]) - pw) if world_vx > 0.0 else (float(plat["x"]) + float(plat["w"]))
						on_ground = true
						active_surface = str(plat["def"].get("surfaceType", "NORMAL"))
					elif svy < 0.0:
						px = (float(plat["x"]) + float(plat["w"])) if world_vx < 0.0 else (float(plat["x"]) - pw)

				if on_ground:
					if not was_on_ground and pre_land_svy > 120.0:
						vis_squash_x = 1.20
						vis_squash_y = 0.80
						if not SettingsManager.reduced_motion:
							var land_col := Color(SettingsManager.jump_fx_color)
							for lj in range(5):
								var lspread: float = float(lj - 2) * 32.0
								particles.append({
									"x": px + pw * 0.5 + float(lj - 2) * 3.0,
									"y": py + ph - 1.0,
									"vx": lspread,
									"vy": -34.0 - float(lj % 2) * 18.0,
									"life": 0.22,
									"max_life": 0.22,
									"size": 3.0,
									"grav": 300.0,
									"color": UITheme.TEXT_MAIN if (lj == 2) else land_col
								})
						if pre_land_svy > 180.0:
							AudioManager.play_sfx("land")
					var pd: Dictionary = plat["def"]
					var pid_land: String = str(pd.get("id", ""))
					if pid_land != "":
						landed_platform_ids[pid_land] = true
					if (bool(pd.get("crumbleAfterTouch", false)) or bool(pd.get("fallOnTouch", false))) and str(plat["crumble_state"]) == "STABLE":
						plat["crumble_state"] = "SHAKING"
						plat["crumble_timer"] = float(pd.get("crumbleDelay", 0.16 if bool(pd.get("fallOnTouch", false)) else 0.30))
					if bool(pd.get("becomesDangerousOnTouch", false)) and float(plat["danger_timer"]) <= 0.0 and not bool(plat["is_dangerous"]):
						plat["danger_timer"] = 0.36
					if bool(plat["is_dangerous"]):
						_kill_player("PLATFORM SPROUTED SPIKES!")
						return
					if str(pd.get("surfaceType", "")) == "BOUNCE_PAD":
						var mult: float = maxf(1.32, float(pd.get("bounceMultiplier", 1.42)))
						svy = -maxf(465.0, JUMP_SPEED * mult)
						on_ground = false
						coyote_timer = 0.0
						jump_air_timer = 0.0
						bounce_air_lock = 0.28
						AudioManager.play_sfx("jump")
					else:
						svy = 0.0
				else:
					svy = 0.0
				hit_v = true
				break
		if hit_v:
			break

	# Glitch-free walk-on bounce pad trigger
	if svy >= -60.0 and bounce_air_lock <= 0.16 and dy == 1:
		for plat in platforms:
			if not bool(plat["solid"]) or str(plat["def"].get("surfaceType", "")) != "BOUNCE_PAD":
				continue
			if px + pw > float(plat["x"]) - 2.0 and px < float(plat["x"]) + float(plat["w"]) + 2.0 and py + ph >= float(plat["y"]) - 3.0 and py + ph <= float(plat["y"]) + float(plat["h"]) + 4.0:
				var mult: float = maxf(1.32, float(plat["def"].get("bounceMultiplier", 1.42)))
				py = float(plat["y"]) - ph
				svy = -maxf(465.0, JUMP_SPEED * mult)
				on_ground = false
				coyote_timer = 0.0
				jump_air_timer = 0.0
				bounce_air_lock = 0.28
				AudioManager.play_sfx("jump")
				break

	pvx = float(rx) * svx + float(dx) * svy
	pvy = float(ry) * svx + float(dy) * svy

	# Custom Dash / Run FX particle trail while sprinting or reversing direction
	if not SettingsManager.reduced_motion and not is_dead and not is_entering_door:
		_dash_trail_timer -= dt
		if (absf(svx) > 85.0 or is_reversing) and _dash_trail_timer <= 0.0:
			_dash_trail_timer = 0.045
			var dash_col := Color(SettingsManager.dash_fx_color)
			var back_x: float = px + (2.0 if facing > 0 else (pw - 2.0))
			var back_y: float = py + ph * 0.65 + sin(elapsed_time * 24.0) * 3.0
			particles.append({
				"x": back_x,
				"y": back_y,
				"vx": -float(facing) * 26.0,
				"vy": -10.0,
				"life": 0.24,
				"max_life": 0.24,
				"size": 3.8 if is_reversing else 3.2,
				"grav": 20.0,
				"color": dash_col
			})

	if py > room_h + 8.0 or py < -36.0:
		_kill_player("FELL INTO SUDDEN PIT!")
		return

	# 5b. Checkpoints & Teleport Pads
	for cp_raw in level_def.get("checkpoints", []):
		var cp: Dictionary = cp_raw
		var cpid: String = str(cp.get("id", ""))
		if cpid == "" or activated_checkpoint_ids.has(cpid):
			continue
		var cw: float = float(cp.get("w", 20.0))
		var ch: float = float(cp.get("h", 30.0))
		if _aabb(px, py, pw, ph, float(cp.get("x", 0)), float(cp.get("y", 0)), cw, ch):
			activated_checkpoint_ids[cpid] = true
			active_checkpoint = {
				"id": cpid,
				"x": float(cp.get("x", 0)),
				"y": float(cp.get("y", 0)),
				"spawnX": float(cp.get("spawnX", px)),
				"spawnY": float(cp.get("spawnY", py)),
				"fragmentCollected": fragment_collected
			}
			status_banner = str(cp.get("label", "CHECKPOINT SAVED"))
			status_banner_timer = 1.15
			AudioManager.play_sfx("switch")

	if teleport_cooldown <= 0.0:
		for tp in teleport_pads:
			if _aabb(px, py, pw, ph, tp["x"], tp["y"], tp["w"], tp["h"]):
				if bool(tp["is_fake"]):
					_kill_player("PORTAL TRAP!")
					return
				px = float(tp["target_x"])
				py = float(tp["target_y"])
				pvy = 0.0
				teleport_cooldown = 0.65
				AudioManager.play_sfx("switch")
				break

	# 6. Hazards (Zero-Hint Pop-Up/Following/Moving Spikes, Ceiling Spikes, Wall Blades, Tridents, Chasing Blades)
	pcx = px + pw * 0.5
	pcy = py + ph * 0.5
	for hz in hazards:
		var hd: Dictionary = hz["def"]
		var ht: String = str(hz["type"])
		var hcx: float = float(hz["x"]) + float(hz["w"]) * 0.5
		var hcy: float = float(hz["y"]) + float(hz["h"]) * 0.5
		var on_same_haz_deck: bool = absf(pcy - hcy) <= 82.0
		var is_decoy_hz: bool = bool(hd.get("isFakeDecoy", false))

		if ht == "WALL_BLADE_EMERGE" or ht == "SAW_GEAR":
			var cue_b: String = BladeBehaviorSystem.step_blade(hz, hd, px, py, pw, ph, elapsed_time, spawn_grace, dt, completed_trap_ids, landed_platform_ids, pvx, pvy, room_w, room_h)
			if cue_b != "":
				AudioManager.play_sfx(cue_b)
		elif ht == "WALL_TRIDENT":
			var cue_t: String = SurpriseTrapHelper.step_wall_trident(hz, hd, px, py, pw, ph, spawn_grace, dt, completed_trap_ids, room_w, elapsed_time, landed_platform_ids, pvx, pvy, room_h)
			if cue_t != "":
				AudioManager.play_sfx(cue_t)
		elif ht == "FOLLOWING_SPIKES":
			var f_pattern: String = str(hz.get("follow_pattern", "BEHIND_PLAYER"))
			var f_min_x: float = float(hd.get("followMinX", minf(float(hd.get("x", 0)), float(hd.get("dashTargetX", float(hd.get("x", 0)) - 140.0)))))
			var f_max_x: float = float(hd.get("followMaxX", maxf(float(hd.get("x", 0)), float(hd.get("dashTargetX", float(hd.get("x", 0)) + 180.0)))))
			var floor_y: float = float(hd.get("y", 0))
			var hw_f: float = float(hd.get("w", 24.0))
			if bool(hz.get("sweep_completed", false)) or str(hz.get("follow_phase", "")) == "DONE":
				hz["state"] = "DORMANT"
				hz["lethal"] = false
				hz["follow_active"] = false
				hz["follow_dir"] = 0
				hz["emerge_progress"] = 0.0
				hz["y"] = floor_y
			elif str(hz["state"]) == "DORMANT":
				hz["lethal"] = false
				hz["follow_active"] = false
				hz["follow_dir"] = 0
				hz["emerge_progress"] = 0.0
				hz["x"] = float(hd.get("x", 0))
				hz["y"] = floor_y
				if spawn_grace <= 0.0:
					var inside_zone: bool = false
					if typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
						var ftr: Dictionary = hd["triggerRect"]
						inside_zone = _aabb(px, py, pw, ph, float(ftr.get("x", 0)), float(ftr.get("y", 0)), float(ftr.get("w", 0)), float(ftr.get("h", 0)))
					else:
						var z_min_x: float = float(hd.get("triggerX", f_min_x + 20.0))
						var z_max_x: float = f_max_x
						inside_zone = px >= z_min_x and px <= z_max_x and on_same_haz_deck
					if inside_zone:
						if f_pattern == "BEHIND_PLAYER":
							if raw_dir != 0.0:
								var behind_gap: float = 32.0
								var spawn_x_f: float = clampf(px - hw_f - behind_gap, f_min_x, f_max_x) if raw_dir > 0.0 else clampf(px + pw + behind_gap, f_min_x, f_max_x)
								var clear_gap: float = maxf(px - (spawn_x_f + hw_f), spawn_x_f - (px + pw))
								var strictly_behind: bool = (spawn_x_f + hw_f <= px - 18.0) if raw_dir > 0.0 else (spawn_x_f >= px + pw + 18.0)
								if clear_gap >= 20.0 and strictly_behind:
									hz["x"] = spawn_x_f
									hz["y"] = floor_y
									hz["state"] = "ACTIVE"
									hz["follow_phase"] = "EMERGING"
									hz["emerge_progress"] = 0.25
									hz["follow_active"] = true
									hz["follow_dir"] = 1 if raw_dir > 0.0 else -1
									hz["lethal"] = not is_decoy_hz
									hz["completed_once"] = true
						elif f_pattern == "SWEEP_RTL":
							var spawn_rtl: float = f_max_x
							var clear_rtl: float = maxf(px - (spawn_rtl + hw_f), spawn_rtl - (px + pw))
							if clear_rtl >= 34.0:
								hz["x"] = spawn_rtl
								hz["y"] = floor_y
								hz["state"] = "ACTIVE"
								hz["follow_phase"] = "EMERGING"
								hz["emerge_progress"] = 0.25
								hz["follow_active"] = true
								hz["follow_dir"] = -1
								hz["lethal"] = not is_decoy_hz
								hz["completed_once"] = true
						elif f_pattern == "SWEEP_LTR":
							var spawn_ltr: float = f_min_x
							var clear_ltr: float = maxf(px - (spawn_ltr + hw_f), spawn_ltr - (px + pw))
							if clear_ltr >= 28.0:
								hz["x"] = spawn_ltr
								hz["y"] = floor_y
								hz["state"] = "ACTIVE"
								hz["follow_phase"] = "EMERGING"
								hz["emerge_progress"] = 0.25
								hz["follow_active"] = true
								hz["follow_dir"] = 1
								hz["lethal"] = not is_decoy_hz
								hz["completed_once"] = true
			elif str(hz.get("follow_phase", "")) == "RETRACTING":
				hz["y"] = floor_y
				hz["follow_dir"] = 0
				var ep_ret: float = maxf(0.0, float(hz.get("emerge_progress", 1.0)) - dt / 0.11)
				hz["emerge_progress"] = ep_ret
				hz["lethal"] = ep_ret > 0.01 and not is_decoy_hz
				if ep_ret <= 0.01:
					hz["emerge_progress"] = 0.0
					hz["lethal"] = false
					hz["follow_active"] = false
					hz["sweep_completed"] = true
					hz["follow_phase"] = "DONE"
					hz["state"] = "DORMANT"
			elif str(hz["state"]) == "ACTIVE":
				hz["y"] = floor_y
				var ep_act: float = minf(1.0, float(hz.get("emerge_progress", 0.0)) + dt / 0.09)
				hz["emerge_progress"] = ep_act
				if ep_act >= 1.0:
					hz["follow_phase"] = "ACTIVE"
				hz["lethal"] = ep_act > 0.01 and not is_decoy_hz
				if f_pattern == "BEHIND_PLAYER":
					var f_spd: float = float(hd.get("followSpeed", 168.0))
					var f_dir: int = 1 if raw_dir > 0.0 else (-1 if raw_dir < 0.0 else 0)
					hz["follow_dir"] = f_dir
					if f_dir != 0:
						hz["x"] = clampf(float(hz["x"]) + float(f_dir) * f_spd * dt, f_min_x, f_max_x)
				elif f_pattern == "SWEEP_RTL":
					var rtl_spd: float = float(hd.get("sweepSpeed", hd.get("dashSpeed", maxf(205.0, float(hd.get("followSpeed", 160.0)) * 1.45))))
					hz["follow_dir"] = -1
					hz["x"] = move_toward(float(hz["x"]), f_min_x, rtl_spd * dt)
					if absf(float(hz["x"]) - f_min_x) <= 1.0:
						hz["x"] = f_min_x
						hz["follow_dir"] = 0
						if bool(hd.get("retractAfterSweep", true)):
							hz["follow_phase"] = "RETRACTING"
				elif f_pattern == "SWEEP_LTR":
					var ltr_spd: float = float(hd.get("sweepSpeed", hd.get("dashSpeed", maxf(205.0, float(hd.get("followSpeed", 160.0)) * 1.45))))
					hz["follow_dir"] = 1
					hz["x"] = move_toward(float(hz["x"]), f_max_x, ltr_spd * dt)
					if absf(float(hz["x"]) - f_max_x) <= 1.0:
						hz["x"] = f_max_x
						hz["follow_dir"] = 0
						if bool(hd.get("retractAfterSweep", true)):
							hz["follow_phase"] = "RETRACTING"
				if int(hz.get("follow_dir", 0)) != 0 and spike_spark_timer <= 0.0 and not SettingsManager.reduced_motion:
					spike_spark_timer = 0.055
					particles.append({
						"x": float(hz["x"]) + hw_f * 0.5,
						"y": floor_y + float(hz["h"]) - 1.0,
						"vx": -float(hz.get("follow_dir", 1)) * 42.0,
						"vy": -36.0,
						"life": 0.14,
						"color": UITheme.DANGER if int(elapsed_time * 20.0) % 2 == 0 else UITheme.ACCENT_YELLOW
					})
		elif ht == "POPUP_SPIKES":
			if str(hz["state"]) == "DORMANT":
				hz["lethal"] = false
				hz["emerge_progress"] = 0.0
				var chain_id: String = str(hd.get("chainAfterTrapId", ""))
				var land_id: String = str(hd.get("triggerOnLandPlatformId", ""))
				var triggered_pop: bool = false
				if chain_id != "":
					triggered_pop = completed_trap_ids.has(chain_id)
				elif land_id != "":
					triggered_pop = landed_platform_ids.has(land_id)
				elif hd.has("triggerAtTime"):
					triggered_pop = elapsed_time >= float(hd["triggerAtTime"])
				elif typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
					var tr_p: Dictionary = hd["triggerRect"]
					triggered_pop = _aabb(px, py, pw, ph, float(tr_p.get("x", 0)), float(tr_p.get("y", 0)), float(tr_p.get("w", 0)), float(tr_p.get("h", 0)))
				elif bool(hd.get("triggerBehind", false)) and hd.has("triggerX"):
					triggered_pop = on_same_haz_deck and px >= float(hd["triggerX"])
				elif on_same_haz_deck and Vector2(pcx - hcx, pcy - hcy).length() <= float(hd.get("triggerDistance", 46.0)):
					triggered_pop = true
				if triggered_pop and spawn_grace <= 0.0:
					if bool(hd.get("spawnAheadOfPlayer", false)):
						if raw_dir != 0.0 and (on_ground or on_same_haz_deck):
							var hw_a: float = float(hd.get("w", 36.0))
							var gap_px: float = clampf(float(hd.get("aheadGapPx", 2.0)), 1.5, 4.0)
							var min_ax: float = float(hd.get("aheadMinX", 16.0))
							var max_ax: float = float(hd.get("aheadMaxX", room_w - 16.0 - hw_a))
							var cand_x: float = clampf(px + pw + gap_px, min_ax, max_ax) if raw_dir > 0.0 else clampf(px - hw_a - gap_px, min_ax, max_ax)
							var clear_ahead: float = (cand_x - (px + pw)) if raw_dir > 0.0 else (px - (cand_x + hw_a))
							if clear_ahead >= 1.5:
								hz["x"] = cand_x
								hz["y"] = float(hd.get("y", 0))
								hz["state"] = "ACTIVE"
								hz["emerge_progress"] = 1.0
								hz["lethal"] = not is_decoy_hz
								hz["completed_once"] = true
								AudioManager.play_sfx("spike_emerge")
					else:
						var dly: float = float(hd.get("activationDelay", 0.0))
						if dly > 0.01:
							hz["state"] = "DELAY"
							hz["delay_timer"] = dly
						else:
							hz["state"] = "ACTIVE"
							hz["emerge_progress"] = 1.0
							hz["lethal"] = not is_decoy_hz
							hz["completed_once"] = true
							AudioManager.play_sfx("spike_emerge")
			elif str(hz["state"]) == "DELAY":
				hz["lethal"] = false
				hz["emerge_progress"] = 0.0
				hz["delay_timer"] = float(hz["delay_timer"]) - dt
				if float(hz["delay_timer"]) <= 0.0:
					hz["state"] = "ACTIVE"
					hz["emerge_progress"] = 1.0
					hz["lethal"] = not is_decoy_hz
					hz["completed_once"] = true
					AudioManager.play_sfx("spike_emerge")
		elif ht == "FALLING_CEILING_SPIKE":
			if str(hz["state"]) == "DORMANT":
				hz["lethal"] = false
				hz["emerge_progress"] = 0.0
				var hit_fc: bool = false
				if typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
					var tr_fc: Dictionary = hd["triggerRect"]
					hit_fc = _aabb(px, py, pw, ph, float(tr_fc.get("x", 0)), float(tr_fc.get("y", 0)), float(tr_fc.get("w", 0)), float(tr_fc.get("h", 0)))
				else:
					hit_fc = absf(pcx - hcx) <= float(hd.get("triggerDistance", 44.0)) and pcy > hcy and (pcy - hcy) <= 220.0
				if hit_fc and spawn_grace <= 0.0:
					var dly_fc: float = float(hd.get("activationDelay", 0.0))
					if dly_fc > 0.01:
						hz["state"] = "DELAY"
						hz["delay_timer"] = dly_fc
					else:
						hz["state"] = "ACTIVE"
						hz["emerge_progress"] = 1.0
						hz["lethal"] = true
						hz["completed_once"] = true
						AudioManager.play_sfx("spike_emerge")
			elif str(hz["state"]) == "DELAY":
				hz["lethal"] = false
				hz["emerge_progress"] = 0.0
				hz["delay_timer"] = float(hz["delay_timer"]) - dt
				if float(hz["delay_timer"]) <= 0.0:
					hz["state"] = "ACTIVE"
					hz["emerge_progress"] = 1.0
					hz["lethal"] = true
					hz["completed_once"] = true
					AudioManager.play_sfx("spike_emerge")
			elif str(hz["state"]) == "ACTIVE":
				hz["emerge_progress"] = 1.0
				if not bool(hz.get("landed_floor", false)):
					var next_fy: float = float(hz["y"]) + float(hd.get("fallSpeed", 360.0)) * dt
					var h_w_fc: float = float(hz["w"])
					var h_h_fc: float = float(hz["h"])
					var h_x_fc: float = float(hz["x"])
					for plat in platforms:
						if not bool(plat["solid"]) or str(plat["def"].get("surfaceType", "")) == "BOUNCE_PAD":
							continue
						var pl_x: float = float(plat["x"])
						var pl_y: float = float(plat["y"])
						var pl_w: float = float(plat["w"])
						if h_x_fc + h_w_fc > pl_x + 2.0 and h_x_fc < pl_x + pl_w - 2.0:
							if float(hz["y"]) + h_h_fc <= pl_y + 4.0 and next_fy + h_h_fc >= pl_y:
								next_fy = pl_y - h_h_fc
								hz["landed_floor"] = true
								break
					if next_fy + h_h_fc >= room_h:
						next_fy = room_h - h_h_fc
						hz["landed_floor"] = true
					hz["y"] = next_fy
		elif (ht == "STATIC_SPIKES" or ht == "CEILING_SPIKES" or ht == "MOVING_SPIKES") and bool(hd.get("hiddenUntilTrigger", false)) and str(hz["state"]) == "DORMANT":
			hz["lethal"] = false
			hz["emerge_progress"] = 0.0
			var hit_hidden: bool = false
			if str(hd.get("chainAfterTrapId", "")) != "":
				hit_hidden = completed_trap_ids.has(str(hd["chainAfterTrapId"]))
			elif str(hd.get("triggerOnLandPlatformId", "")) != "":
				hit_hidden = landed_platform_ids.has(str(hd["triggerOnLandPlatformId"]))
			elif hd.has("triggerAtTime"):
				hit_hidden = elapsed_time >= float(hd["triggerAtTime"])
			elif typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
				var tr_hs: Dictionary = hd["triggerRect"]
				hit_hidden = _aabb(px, py, pw, ph, float(tr_hs.get("x", 0)), float(tr_hs.get("y", 0)), float(tr_hs.get("w", 0)), float(tr_hs.get("h", 0)))
			elif hd.has("triggerX") and on_same_haz_deck:
				hit_hidden = (px >= float(hd["triggerX"])) if bool(hd.get("triggerBehind", false)) else (absf(pcx - float(hd["triggerX"])) <= 36.0 or px >= float(hd["triggerX"]))
			elif hd.has("triggerDistance"):
				hit_hidden = Vector2(pcx - hcx, pcy - hcy).length() <= float(hd["triggerDistance"])
			if hit_hidden and spawn_grace <= 0.0:
				var dly_hs: float = float(hd.get("activationDelay", 0.0))
				if dly_hs > 0.01:
					hz["state"] = "DELAY"
					hz["delay_timer"] = dly_hs
				else:
					hz["state"] = "ACTIVE"
					hz["emerge_progress"] = 0.25 if ht == "MOVING_SPIKES" else 1.0
					if ht == "MOVING_SPIKES":
						hz["follow_phase"] = "EMERGING"
					hz["lethal"] = (float(hz["emerge_progress"]) > 0.01) and not is_decoy_hz
					hz["dash_triggered"] = true
					hz["completed_once"] = true
					if ht != "MOVING_SPIKES":
						AudioManager.play_sfx("spike_emerge")
		elif (ht == "STATIC_SPIKES" or ht == "CEILING_SPIKES" or ht == "MOVING_SPIKES") and str(hz["state"]) == "DELAY":
			hz["lethal"] = false
			hz["emerge_progress"] = 0.0
			hz["delay_timer"] = float(hz["delay_timer"]) - dt
			if float(hz["delay_timer"]) <= 0.0:
				hz["state"] = "ACTIVE"
				hz["emerge_progress"] = 0.25 if ht == "MOVING_SPIKES" else 1.0
				if ht == "MOVING_SPIKES":
					hz["follow_phase"] = "EMERGING"
				hz["lethal"] = (float(hz["emerge_progress"]) > 0.01) and not is_decoy_hz
				hz["dash_triggered"] = true
				hz["completed_once"] = true
				if ht != "MOVING_SPIKES":
					AudioManager.play_sfx("spike_emerge")
		elif ht == "CHASING_SPIKE_WALL":
			var tx: float = float(hd.get("dashTargetX", 450.0))
			var sx: float = float(hd.get("triggerX", 85.0))
			var left_wall: bool = tx < float(hd.get("x", 0))
			var in_vspan: bool = pcy >= float(hd.get("y", 0)) - 16.0 and pcy <= float(hd.get("y", 0)) + float(hd.get("h", 180)) + 16.0
			if not bool(hz["dash_triggered"]) and in_vspan:
				if (not left_wall and px >= sx) or (left_wall and px <= sx):
					hz["dash_triggered"] = true
					hz["state"] = "ACTIVE"
					hz["emerge_progress"] = 1.0
					hz["lethal"] = not is_decoy_hz
					AudioManager.play_sfx("trap_activate")
			if bool(hz["dash_triggered"]):
				hz["x"] = move_toward(float(hz["x"]), tx, float(hd.get("dashSpeed", 108.0)) * dt)
		elif ht == "CHASING_SAW_BLADE":
			var mode: String = str(hd.get("chaseMode", "RAIL_X"))
			var max_spd: float = float(hd.get("chaseSpeed", 92.0 if mode == "HOMING" else 124.0))
			var b_accel: float = float(hd.get("chaseAccel", 230.0 if mode == "HOMING" else 390.0))
			var in_band: bool = mode == "HOMING" or absf(pcy - hcy) <= 88.0
			var chase_hi_x: float = float(hd.get("chaseMaxX", room_w - 40.0))
			var chase_lo_x: float = float(hd.get("chaseMinX", 18.0))
			if str(hz["state"]) == "DORMANT":
				hz["lethal"] = false
				var trigger_now: bool = false
				if hd.has("triggerX") and in_band:
					var has_max: bool = hd.has("chaseMaxX") or hd.has("dashTargetX")
					var max_x: float = float(hd.get("chaseMaxX", hd.get("dashTargetX", float(hd.get("x", 0)))))
					var min_x: float = float(hd.get("chaseMinX", float(hd.get("x", 0))))
					var chases_right: bool = (max_x > float(hd.get("x", 0))) if (has_max and max_x > float(hd.get("x", 0))) else (false if (hd.has("chaseMinX") and min_x < float(hd.get("x", 0))) else float(hd["triggerX"]) >= float(hd.get("x", 0)))
					if (chases_right and px >= float(hd["triggerX"])) or (not chases_right and px <= float(hd["triggerX"])):
						trigger_now = true
				if hd.has("triggerDistance") and Vector2(pcx - hcx, pcy - hcy).length() <= float(hd["triggerDistance"]):
					trigger_now = true
				if trigger_now:
					hz["state"] = "ACTIVE"
					hz["lethal"] = not is_decoy_hz
					AudioManager.play_sfx("blade_chase")
			elif str(hz["state"]) == "ACTIVE":
				hz["lethal"] = not is_decoy_hz
				if mode == "HOMING":
					var diff: Vector2 = Vector2(pcx - hcx, pcy - hcy)
					var d_dir: Vector2 = diff.normalized() if diff.length() > 1.0 else Vector2.ZERO
					hz["vx"] = move_toward(float(hz["vx"]), d_dir.x * max_spd, b_accel * dt)
					hz["vy"] = move_toward(float(hz["vy"]), d_dir.y * max_spd, b_accel * dt)
					hz["x"] = clampf(float(hz["x"]) + float(hz["vx"]) * dt, chase_lo_x, chase_hi_x)
					hz["y"] = clampf(float(hz["y"]) + float(hz["vy"]) * dt, 26.0, room_h - 34.0)
				else:
					var goal_x: float = clampf(pcx - float(hz["w"]) * 0.5, chase_lo_x, chase_hi_x) if in_band else float(hd.get("x", 0))
					var dir_x: float = 0.0 if absf(goal_x - float(hz["x"])) <= 3.0 else (1.0 if goal_x > float(hz["x"]) else -1.0)
					var cap_s: float = max_spd if in_band else max_spd * 0.58
					hz["vx"] = move_toward(float(hz["vx"]), dir_x * cap_s, b_accel * dt)
					hz["x"] = clampf(float(hz["x"]) + float(hz["vx"]) * dt, chase_lo_x, chase_hi_x)
				hz["spin"] = float(hz["spin"]) + (10.0 + Vector2(float(hz["vx"]), float(hz["vy"])).length() * 0.08) * dt

		if (ht == "STATIC_SPIKES" or ht == "POPUP_SPIKES" or ht == "MOVING_SPIKES") and hd.has("triggerX") and hd.has("dashTargetX"):
			if bool(hz.get("sweep_completed", false)) or str(hz.get("follow_phase", "")) == "DONE":
				hz["state"] = "DORMANT"
				hz["lethal"] = false
				hz["emerge_progress"] = 0.0
			elif str(hz.get("follow_phase", "")) == "RETRACTING":
				hz["y"] = float(hd.get("y", 0))
				var ep_mr: float = maxf(0.0, float(hz.get("emerge_progress", 1.0)) - dt / 0.11)
				hz["emerge_progress"] = ep_mr
				hz["lethal"] = ep_mr > 0.01 and not is_decoy_hz
				if ep_mr <= 0.01:
					hz["emerge_progress"] = 0.0
					hz["lethal"] = false
					hz["sweep_completed"] = true
					hz["follow_phase"] = "DONE"
					hz["state"] = "DORMANT"
			else:
				if not bool(hz["dash_triggered"]) and on_same_haz_deck and spawn_grace <= 0.0:
					var htx: float = float(hd["triggerX"])
					var hx0: float = float(hd.get("x", 0))
					var hw0: float = float(hd.get("w", 24))
					var hl_trig: bool = htx <= hx0 and px >= htx and px <= hx0 + hw0 + 48.0
					var hr_trig: bool = htx > hx0 and px <= htx and px + pw >= hx0 - 48.0
					if hl_trig or hr_trig:
						hz["dash_triggered"] = true
						if (ht == "POPUP_SPIKES" or bool(hd.get("hiddenUntilTrigger", false))) and str(hz["state"]) == "DORMANT":
							var dly_m: float = float(hd.get("activationDelay", 0.0))
							if dly_m > 0.01:
								hz["state"] = "DELAY"
								hz["delay_timer"] = dly_m
							else:
								hz["state"] = "ACTIVE"
								hz["emerge_progress"] = 0.25 if ht == "MOVING_SPIKES" else 1.0
								if ht == "MOVING_SPIKES":
									hz["follow_phase"] = "EMERGING"
								hz["lethal"] = (float(hz["emerge_progress"]) > 0.01) and not is_decoy_hz
								hz["completed_once"] = true
						if ht != "MOVING_SPIKES":
							AudioManager.play_sfx("trap_activate")
				if bool(hz["dash_triggered"]) and str(hz["state"]) == "ACTIVE":
					if ht == "MOVING_SPIKES":
						hz["y"] = float(hd.get("y", 0))
						var ep_ma: float = minf(1.0, float(hz.get("emerge_progress", 1.0)) + dt / 0.09)
						hz["emerge_progress"] = ep_ma
						if ep_ma >= 1.0:
							hz["follow_phase"] = "ACTIVE"
						hz["lethal"] = ep_ma > 0.01 and not is_decoy_hz
					var target_mx: float = float(hd["dashTargetX"])
					hz["x"] = move_toward(float(hz["x"]), target_mx, float(hd.get("dashSpeed", 270.0)) * dt)
					if ht == "MOVING_SPIKES" and bool(hd.get("retractAfterSweep", true)) and absf(float(hz["x"]) - target_mx) <= 1.0:
						hz["x"] = target_mx
						hz["follow_phase"] = "RETRACTING"

		# Track completed trap IDs for sequenced trap chains
		var hid: String = str(hz.get("id", ""))
		if hid != "" and bool(hz.get("completed_once", false)):
			completed_trap_ids[hid] = true

		# Synchronize visible active age so collision NEVER triggers while spike is visually absent (PDF Sec 7 & 22D)
		if str(hz["state"]) == "ACTIVE" and float(hz.get("emerge_progress", 0.0)) > 0.01:
			hz["active_age"] = float(hz.get("active_age", 0.0)) + dt
		else:
			hz["active_age"] = 0.0

		# Collision test (strict visible-only hitboxes; spike visibility & collision stay 100% locked)
		if bool(hz["lethal"]) and spawn_grace <= 0.0:
			if ht == "SAW_GEAR" or ht == "CHASING_SAW_BLADE" or ht == "WALL_BLADE_EMERGE":
				if ht == "CHASING_SAW_BLADE" or BladeBehaviorSystem.is_visible_in_room(hz, room_w, room_h):
					var r: float = minf(float(hz["w"]), float(hz["h"])) * 0.5 - 2.0
					var cx_b: float = float(hz["x"]) + float(hz["w"]) * 0.5
					var cy_b: float = float(hz["y"]) + float(hz["h"]) * 0.5
					var near_x: float = clampf(cx_b, px + 3.0, px + pw - 3.0)
					var near_y: float = clampf(cy_b, py + 3.0, py + ph - 3.0)
					if Vector2(cx_b - near_x, cy_b - near_y).length_squared() < r * r:
						_kill_player("SHREDDED BY SURPRISE BLADE!" if ht == "WALL_BLADE_EMERGE" else "SHREDDED BY CUTTING BLADE!")
						return
			elif ht == "WALL_TRIDENT":
				var tr_rect: Rect2 = SurpriseTrapHelper.get_wall_trident_hitbox(hz, room_w, room_h)
				if tr_rect.size.x > 0.0 and _aabb(px + 3.0, py + 3.0, pw - 6.0, ph - 5.0, tr_rect.position.x, tr_rect.position.y, tr_rect.size.x, tr_rect.size.y):
					_kill_player("IMPALED BY WALL TRIDENT!")
					return
			else:
				var emerge_sc: float = clampf(float(hz.get("emerge_progress", 1.0)), 0.0, 1.0)
				var vis_age: float = float(hz.get("active_age", 0.0))
				if str(hz["state"]) != "ACTIVE" or emerge_sc <= 0.01:
					hz["lethal"] = false
				elif emerge_sc >= 0.25 and vis_age >= 0.045:
					var raw_hh: float = float(hz["h"])
					var eff_hh: float = raw_hh * emerge_sc
					if eff_hh >= 2.0:
						var is_ceiling_hz: bool = (ht == "CEILING_SPIKES" or ht == "FALLING_CEILING_SPIKE")
						var eff_hy: float = float(hz["y"]) if is_ceiling_hz else (float(hz["y"]) + (raw_hh - eff_hh))
						if _aabb(px + 2.5, py + 2.5, pw - 5.0, ph - 4.0, float(hz["x"]) + 1.5, eff_hy + 1.5, maxf(3.0, float(hz["w"]) - 3.0), maxf(2.0, eff_hh - 2.0)):
							_kill_player("HIT BY TRAP SPIKES!")
							return

	# 7. Door Deception & Sequential Exit System (identical lethal fake doors, timed & approach moves, committed entry lock)
	var door_evt: Dictionary = door_seq.step(px, py, pw, ph, dt, elapsed_time, completed_trap_ids, landed_platform_ids)
	var dev_type: String = str(door_evt.get("event", ""))
	if dev_type == "DOOR_APPEARED":
		var dr_a: Rect2 = door_seq.get_active_door_rect()
		_spawn_door_burst(dr_a.get_center().x, dr_a.get_center().y, UITheme.ACCENT_YELLOW, UITheme.ACCENT_CYAN)
		AudioManager.play_sfx("door_appear")
	elif dev_type == "FAKE_KILL":
		_kill_player("FAKE DOOR — IT WAS A LIE!")
		return
	elif dev_type == "FAKE_VANISH":
		var dr_v: Rect2 = door_seq.get_active_door_rect()
		_spawn_door_burst(dr_v.get_center().x, dr_v.get_center().y, UITheme.ACCENT_CYAN, UITheme.TEXT_MAIN)
		AudioManager.play_sfx("door_vanish")
	elif dev_type == "FAKE_TRAP":
		var dr_t: Rect2 = door_seq.get_active_door_rect()
		_spawn_door_burst(dr_t.get_center().x, dr_t.get_center().y, UITheme.ACCENT_CORAL, UITheme.ACCENT_YELLOW)
		AudioManager.play_sfx("door_vanish")
		_wake_linked_trap(str(door_evt.get("linkedTrapId", "")))
	elif dev_type == "DOOR_DODGED" or dev_type == "DOOR_MOVED":
		AudioManager.play_sfx("trap_activate")
	elif dev_type == "GENUINE_TOUCH":
		_start_door_entry_sequence()

	# 7b. Level 13 Trap Shadow deterministic echo trail inside Chamber 3 (zero-hint outside Chamber 3)
	if str(level_def.get("id", "")) == "level_013" and px >= 760.0 and px <= 1152.0:
		shadow_trail.append({
			"t": elapsed_time,
			"x": px,
			"y": py,
			"facing": facing
		})
		while shadow_trail.size() > 64 or (shadow_trail.size() > 0 and elapsed_time - float(shadow_trail[0]["t"]) > 0.6):
			shadow_trail.remove_at(0)
	else:
		shadow_trail.clear()

	# 8. Smooth horizontal & vertical camera tracking across multi-section / vertical chambers
	var max_cam_x: float = maxf(0.0, room_w - ROOM_W)
	if max_cam_x > 0.5:
		var look_ahead: float = float(rx) * float(facing) * 72.0
		var target_cam_x: float = clampf(px + pw * 0.5 + look_ahead - ROOM_W * 0.42, 0.0, max_cam_x)
		var cam_rate: float = 14.0 if SettingsManager.reduced_motion else 7.8
		cam_x = lerpf(cam_x, target_cam_x, clampf(cam_rate * dt, 0.0, 1.0))
	else:
		cam_x = 0.0

	var max_cam_y: float = maxf(0.0, room_h - ROOM_H)
	if max_cam_y > 0.5:
		var v_bias: float = 32.0 if svy > 80.0 else 0.0
		var target_cam_y: float = clampf(py + ph * 0.5 + v_bias - ROOM_H * 0.45, 0.0, max_cam_y)
		var cam_rate_y: float = 14.0 if SettingsManager.reduced_motion else 7.8
		cam_y = lerpf(cam_y, target_cam_y, clampf(cam_rate_y * dt, 0.0, 1.0))
	else:
		cam_y = 0.0

func _collides_other_solid(cand_x: float, cand_y: float, ignore_plat: Dictionary) -> bool:
	for other in platforms:
		if other == ignore_plat or not bool(other["solid"]):
			continue
		if _aabb(cand_x, cand_y, pw, ph, other["x"], other["y"], other["w"], other["h"]):
			return true
	return false

func _has_normal_neighbor(plat: Dictionary, side: String) -> bool:
	var ax: float = float(plat["x"])
	var ay: float = float(plat["y"])
	var aw: float = float(plat["w"])
	var ah: float = float(plat["h"])
	for other in platforms:
		if other == plat or not bool(other["solid"]):
			continue
		if str(other["crumble_state"]) != "STABLE":
			continue
		var osurf: String = str(other["def"].get("surfaceType", "NORMAL"))
		if osurf == "BOUNCE_PAD" or osurf == "ICE_SLIPPERY":
			continue
		var bx: float = float(other["x"])
		var by: float = float(other["y"])
		var bw: float = float(other["w"])
		var bh: float = float(other["h"])
		if side == "left":
			if absf((bx + bw) - ax) <= 1.5 and minf(ay + ah, by + bh) - maxf(ay, by) >= 4.0:
				return true
		elif side == "right":
			if absf(bx - (ax + aw)) <= 1.5 and minf(ay + ah, by + bh) - maxf(ay, by) >= 4.0:
				return true
		elif side == "top":
			if absf((by + bh) - ay) <= 1.5 and minf(ax + aw, bx + bw) - maxf(ax, bx) >= 4.0:
				return true
		elif side == "bottom":
			if absf(by - (ay + ah)) <= 1.5 and minf(ax + aw, bx + bw) - maxf(ax, bx) >= 4.0:
				return true
	return false

func _resolve_following_pattern(hd: Dictionary, level_number: int, encounter_index: int) -> String:
	var raw: String = str(hd.get("followPattern", ""))
	if raw == "BEHIND_PLAYER" or raw == "SWEEP_RTL" or raw == "SWEEP_LTR":
		return raw
	var pool: Array = ["BEHIND_PLAYER", "SWEEP_RTL", "SWEEP_LTR"]
	var raw_pool: Variant = hd.get("patternPool", null)
	if typeof(raw_pool) == TYPE_ARRAY and (raw_pool as Array).size() > 0:
		pool = raw_pool as Array
	var seed_off: int = int(hd.get("patternSeed", 0))
	var hash_val: int = absi(((level_number * 1103 + encounter_index * 419 + seed_off * 257 + 37) * 7919 + 104729) % 1000003)
	return str(pool[hash_val % pool.size()])

func _get_world_and_level_nums() -> Vector2i:
	var n: int = int(level_def.get("number", 1))
	var w_num: int = clampi(int((n - 1) / 5) + 1, 1, 4)
	var l_num: int = ((n - 1) % 5) + 1
	return Vector2i(w_num, l_num)

func _complete_level() -> void:
	if is_level_cleared or is_dead:
		return
	is_level_cleared = true
	_clear_touches()
	AudioManager.set_screen_context("level_complete", true)
	AudioManager.play_sfx("level_complete")
	var clear_ms: int = maxi(1, int(roundf(elapsed_time * 1000.0)))
	var next_id: String = ProgressManager.record_level_completed(ProgressManager.current_level_id, fragment_collected, clear_ms)
	var done_n: int = ProgressManager.get_total_completed_count()
	if next_id == "":
		clear_title.text = "ALL 20 ROOMS CLEARED"
		clear_subtitle.text = "FINAL TIME  %.1fs  ·  %02d / 20" % [elapsed_time, done_n]
	else:
		clear_title.text = "LEVEL %02d CLEARED" % int(level_def.get("number", 1))
		clear_subtitle.text = "%.1fs  ·  CLEARED: %02d / 20" % [elapsed_time, done_n]
	next_btn.visible = next_id != ""
	if next_id == "" or DisplayServer.get_name() == "headless":
		modal_dimmer.visible = true
		clear_panel.visible = true
	else:
		modal_dimmer.visible = false
		clear_panel.visible = false
		_auto_advance_pending = true
		_auto_advance_timer = 0.28
		_auto_advance_next_id = next_id

func _sync_pause_exit_ui() -> void:
	if pause_panel == null:
		return
	var p_exit_btn: Button = pause_panel.get_node_or_null("VBox/ExitButton")
	var p_conf_row: HBoxContainer = pause_panel.get_node_or_null("VBox/ConfirmExitRow")
	if p_exit_btn != null:
		p_exit_btn.visible = not _confirming_pause_exit
	if p_conf_row != null:
		p_conf_row.visible = _confirming_pause_exit

func _set_paused(p: bool) -> void:
	if is_level_cleared or is_entering_door:
		return
	is_paused_room = p
	is_settings_open = false
	_confirming_pause_exit = false
	_sync_pause_exit_ui()
	settings_panel.visible = false
	pause_panel.visible = p
	modal_dimmer.visible = p
	AudioManager.set_screen_context("pause" if p else "gameplay", true)
	if p:
		_clear_touches()
		var lvl_n: int = int(level_def.get("number", 1))
		pause_subtitle.text = "LEVEL %02d · %s" % [lvl_n, str(level_def.get("title", "")).to_upper()]

func _rebuild_pause_settings() -> void:
	for child in settings_content.get_children():
		settings_content.remove_child(child)
		child.queue_free()
	SettingsPanelBuilder.build_settings_content(
		settings_content,
		_rebuild_pause_settings,
		false,
		false,
		func(): pass,
		func():
			if _control_editor != null:
				_clear_touches()
				_control_editor_return_to = "settings"
				settings_panel.visible = false
				modal_dimmer.visible = false
				AudioManager.set_screen_context("touch_studio", true)
				_control_editor.open_with_current_settings(),
		func():
			_on_close_pause_settings_pressed()
	)

func _on_pause_edit_controls_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_clear_touches()
	_confirming_pause_exit = false
	_sync_pause_exit_ui()
	if _control_editor != null:
		_control_editor_return_to = "pause"
		is_settings_open = false
		pause_panel.visible = false
		settings_panel.visible = false
		modal_dimmer.visible = false
		AudioManager.set_screen_context("touch_studio", true)
		_control_editor.open_with_current_settings()

func _on_pause_settings_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_confirming_pause_exit = false
	_sync_pause_exit_ui()
	is_settings_open = true
	pause_panel.visible = false
	_rebuild_pause_settings()
	settings_panel.visible = true
	modal_dimmer.visible = true
	AudioManager.set_screen_context("settings", true)

func _on_close_pause_settings_pressed() -> void:
	SettingsManager.apply_settings(SettingsManager.to_dictionary(), true)
	AudioManager.play_sfx("ui_back")
	_confirming_pause_exit = false
	_sync_pause_exit_ui()
	is_settings_open = false
	settings_panel.visible = false
	pause_panel.visible = true
	modal_dimmer.visible = true
	AudioManager.set_screen_context("pause", true)

func _go_main_menu() -> void:
	AudioManager.play_sfx("ui_back")
	ProgressManager._commit_to_save()
	get_tree().change_scene_to_file("res://scenes/ui/MainMenu.tscn")

func _on_resume_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_set_paused(false)

func _on_restart_pressed() -> void:
	_trigger_manual_reset()

func _on_menu_pressed() -> void:
	_go_main_menu()

func _on_pause_exit_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	_confirming_pause_exit = true
	_sync_pause_exit_ui()

func _on_pause_exit_cancelled() -> void:
	AudioManager.play_sfx("ui_back")
	_confirming_pause_exit = false
	_sync_pause_exit_ui()

func _on_pause_exit_confirmed() -> void:
	AudioManager.play_sfx("ui_back")
	_clear_touches()
	ProgressManager._commit_to_save()
	if DisplayServer.get_name() != "headless":
		get_tree().quit()

func _on_next_level_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	var nxt: String = LevelDatabase.get_next_level_id(ProgressManager.current_level_id)
	if nxt != "":
		_load_room(nxt)
	else:
		_go_main_menu()

func _draw() -> void:
	var vp: Vector2 = _get_viewport_size()
	var tile_fill := UITheme.BG_DARKEST
	var tile_border := UITheme.BG_DARKEST
	var cap_top_col := Color("#2C2733")

	# 1. Refined Sun-Baked Sandstone Chamber Backdrop (subtle grid, crisp contrast, ZERO purple)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	UITheme.draw_chamber_amber_backdrop(self, Rect2(Vector2.ZERO, vp))

	var room_scale: float = minf(vp.x / ROOM_W, vp.y / ROOM_H)
	var drawn_w: float = ROOM_W * room_scale
	var drawn_h: float = ROOM_H * room_scale
	var room_origin := Vector2((vp.x - drawn_w) * 0.5, (vp.y - drawn_h) * 0.5)
	var cam_px: float = roundf(cam_x)
	var cam_py: float = roundf(cam_y)
	var is_rotated: bool = absf(visual_rotation_deg) > 0.05
	var rot_rad: float = deg_to_rad(visual_rotation_deg)
	var shake_off := Vector2.ZERO
	if shake_timer > 0.0 and not SettingsManager.reduced_motion:
		var s_amp: float = shake_mag * room_scale * clampf(shake_timer / 0.14, 0.0, 1.0)
		shake_off = Vector2(sin(elapsed_time * 130.0) * s_amp, cos(elapsed_time * 170.0) * s_amp * 0.7)
	var room_center_screen := room_origin + Vector2(drawn_w * 0.5, drawn_h * 0.5) + shake_off
	var room_transform_origin: Vector2 = room_center_screen + (Vector2(-cam_px - ROOM_W * 0.5, -cam_py - ROOM_H * 0.5) * room_scale).rotated(rot_rad)
	var cull_m: float = 220.0 if is_rotated else 64.0

	# 2. Render Logical Gameplay Room Scaled Crisp & Centered with Smooth Scrolling & Rotation
	draw_set_transform(room_transform_origin, rot_rad, Vector2(room_scale, room_scale))

	# Teleport Pads
	for tp in teleport_pads:
		var tx: float = float(tp["x"])
		var ty: float = float(tp["y"])
		var tw: float = float(tp["w"])
		var th: float = float(tp["h"])
		if tx + tw < cam_px - cull_m or tx > cam_px + ROOM_W + cull_m or ty + th < cam_py - cull_m or ty > cam_py + ROOM_H + cull_m:
			continue
		var beam_col := Color(UITheme.DANGER.r, UITheme.DANGER.g, UITheme.DANGER.b, 0.22) if bool(tp["is_fake"]) else Color(UITheme.ACCENT_YELLOW.r, UITheme.ACCENT_YELLOW.g, UITheme.ACCENT_YELLOW.b, 0.22)
		var rim_c: Color = UITheme.DANGER if bool(tp["is_fake"]) else UITheme.ACCENT_YELLOW
		draw_rect(Rect2(tx + 2.0, ty - 14.0, tw - 4.0, th + 10.0), beam_col)
		draw_rect(Rect2(tx, ty + th - 4.0, tw, 4.0), rim_c)

	# Checkpoints (Clean architectural flag beacons)
	for cp_raw in level_def.get("checkpoints", []):
		var cp: Dictionary = cp_raw
		var cpid: String = str(cp.get("id", ""))
		var cxp: float = float(cp.get("x", 0.0))
		var cyp: float = float(cp.get("y", 0.0))
		var cwp: float = float(cp.get("w", 20.0))
		var chp: float = float(cp.get("h", 30.0))
		if cxp + cwp < cam_px - cull_m or cxp > cam_px + ROOM_W + cull_m or cyp + chp < cam_py - cull_m or cyp > cam_py + ROOM_H + cull_m:
			continue
		var cp_active: bool = activated_checkpoint_ids.has(cpid)
		var flag_cx: float = roundf(cxp + cwp * 0.5)
		var flag_by: float = roundf(cyp + chp)
		draw_rect(Rect2(flag_cx - 7.0, flag_by - 4.0, 14.0, 4.0), UITheme.BG_PRIMARY)
		draw_rect(Rect2(flag_cx - 1.0, flag_by - 28.0, 3.0, 24.0), UITheme.BG_PRIMARY)
		var flutter: float = roundf(sin(elapsed_time * 7.0) * 1.2) if cp_active else 0.0
		draw_rect(Rect2(flag_cx + 2.0, flag_by - 27.0 + flutter, 11.0, 8.0), UITheme.ACCENT_YELLOW if cp_active else Color("#5B4634"))
		draw_rect(Rect2(flag_cx + 2.0, flag_by - 24.0 + flutter, 8.0, 2.0), UITheme.DANGER if cp_active else Color("#3B2B1E"))
		if cp_active:
			draw_rect(Rect2(flag_cx - 2.0, flag_by - 30.0, 5.0, 3.0), UITheme.TEXT_MAIN)

	# Flush Obsidian #1C130C Terrain (ZERO brick/mortar clutter; FAKE_WALL & DISAPPEARING_CEILING look 100% identical)
	for plat in platforms:
		if not bool(plat["solid"]):
			continue
		var shake_x: float = roundf(sin(elapsed_time * 55.0) * 2.0) if str(plat["crumble_state"]) == "SHAKING" else 0.0
		var rx: float = roundf(float(plat["x"])) + shake_x
		var ry: float = roundf(float(plat["y"]))
		var rw: float = float(plat["w"])
		var rh: float = float(plat["h"])
		if rx + rw < cam_px - cull_m or rx > cam_px + ROOM_W + cull_m or ry + rh < cam_py - cull_m or ry > cam_py + ROOM_H + cull_m:
			continue
		var surf: String = str(plat["def"].get("surfaceType", "NORMAL"))
		if surf == "ICE_SLIPPERY":
			draw_rect(Rect2(rx, ry, rw, rh), Color("#153D56"))
		else:
			draw_rect(Rect2(rx, ry, rw, rh), tile_fill)

	for plat in platforms:
		if not bool(plat["solid"]):
			continue
		var shake_x: float = roundf(sin(elapsed_time * 55.0) * 2.0) if str(plat["crumble_state"]) == "SHAKING" else 0.0
		var rx: float = roundf(float(plat["x"])) + shake_x
		var ry: float = roundf(float(plat["y"]))
		var rw: float = float(plat["w"])
		var rh: float = float(plat["h"])
		if rx + rw < cam_px - cull_m or rx > cam_px + ROOM_W + cull_m or ry + rh < cam_py - cull_m or ry > cam_py + ROOM_H + cull_m:
			continue
		var surf: String = str(plat["def"].get("surfaceType", "NORMAL"))

		if surf == "BOUNCE_PAD":
			draw_rect(Rect2(rx, ry, rw, 3.0), UITheme.ACCENT_YELLOW)
			draw_rect(Rect2(rx + 4.0, ry - 2.0, rw - 8.0, 2.0), Color("#FEF08A"))
		elif surf == "ICE_SLIPPERY":
			draw_rect(Rect2(rx, ry, rw, 2.5), UITheme.ACCENT_CYAN)
			draw_rect(Rect2(rx + 3.0, ry + 5.0, maxf(0.0, rw - 6.0), 1.5), Color(UITheme.ACCENT_CYAN.r, UITheme.ACCENT_CYAN.g, UITheme.ACCENT_CYAN.b, 0.35))
		else:
			var is_joinable: bool = str(plat["crumble_state"]) == "STABLE"
			var has_top: bool = is_joinable and _has_normal_neighbor(plat, "top")
			var has_bot: bool = is_joinable and _has_normal_neighbor(plat, "bottom")
			var has_left: bool = is_joinable and _has_normal_neighbor(plat, "left")
			var has_right: bool = is_joinable and _has_normal_neighbor(plat, "right")

			if not has_top and ry > 18.0:
				draw_rect(Rect2(rx, ry, rw, 2.0), cap_top_col)
			if not has_bot and ry + rh < room_h - 10.0:
				draw_rect(Rect2(rx, ry + rh - 2.0, rw, 2.0), tile_border)
			if not has_left and rx > 2.0:
				draw_rect(Rect2(rx, ry, 2.0, rh), tile_border)
			if not has_right and rx + rw < room_w - 2.0:
				draw_rect(Rect2(rx + rw - 2.0, ry, 2.0, rh), tile_border)

		if bool(plat["is_dangerous"]):
			_draw_danger_floor_spikes(rx + 4.0, ry - 10.0, rw - 8.0, 10.0)

	# Active Sequential Door (AT MOST ONE visible door at any moment — fake & genuine 100% identical!)
	door_seq.draw_active_door(self, elapsed_time)

	# Hazards (ZERO-HINT RULE: dormant or delayed traps render 0 pixels!)
	for hz in hazards:
		var hd_d: Dictionary = hz["def"]
		var ht: String = str(hz["type"])
		var h_st: String = str(hz["state"])
		var hx: float = roundf(float(hz["x"]))
		var hy: float = roundf(float(hz["y"]))
		var hw: float = float(hz["w"])
		var hh: float = float(hz["h"])
		if hx + hw < cam_px - cull_m or hx > cam_px + ROOM_W + cull_m or hy + hh < cam_py - cull_m or hy > cam_py + ROOM_H + cull_m:
			continue

		if (h_st == "DORMANT" or h_st == "DELAY") and (
			ht == "POPUP_SPIKES"
			or ht == "FOLLOWING_SPIKES"
			or ht == "FALLING_CEILING_SPIKE"
			or ht == "RETRACTING_SPIKES"
			or ht == "WALL_BLADE_EMERGE"
			or ht == "WALL_TRIDENT"
			or ht == "CHASING_SAW_BLADE"
			or bool(hd_d.get("hiddenUntilTrigger", false))
		):
			continue

		if (h_st == "ACTIVE") and (str(hz.get("id", "")).find("shadow") >= 0 or bool(hd_d.get("trapShadow", false))):
			var shadow_pulse: float = 0.30 + 0.14 * sin(elapsed_time * 8.0)
			draw_rect(Rect2(hx - 2.0, hy + hh - 3.0, hw + 4.0, 4.0), Color(0.05, 0.03, 0.02, shadow_pulse))

		if ht == "POPUP_SPIKES" or ht == "FOLLOWING_SPIKES" or ht == "MOVING_SPIKES" or ht == "RETRACTING_SPIKES":
			if h_st == "ACTIVE":
				_draw_danger_floor_spikes(hx, hy, hw, hh, float(hz.get("emerge_progress", 1.0)))
			continue

		if ht == "WALL_BLADE_EMERGE" or ht == "SAW_GEAR":
			BladeBehaviorSystem.draw_blade(self, hz, room_w, room_h)
			continue
		if ht == "WALL_TRIDENT":
			SurpriseTrapHelper.draw_wall_trident(self, hz, room_w, room_h)
			continue
		if ht == "CHASING_SAW_BLADE":
			BladeBehaviorSystem.draw_blade(self, hz, room_w, room_h)
			continue

		if ht == "CEILING_SPIKES" or ht == "FALLING_CEILING_SPIKE":
			if h_st == "ACTIVE":
				_draw_danger_ceiling_spikes(hx, hy, hw, hh)
		elif ht == "CHASING_SPIKE_WALL":
			draw_rect(Rect2(hx, hy, hw, hh), tile_fill)
			draw_rect(Rect2(hx, hy, 2.0, hh), UITheme.DANGER)
			draw_rect(Rect2(hx + hw - 2.0, hy, 2.0, hh), UITheme.DANGER)
		else:
			_draw_danger_floor_spikes(hx, hy, hw, hh, float(hz.get("emerge_progress", 1.0)))

	# Level 13 Trap Shadow trailing echo silhouette (0.34s behind player step inside Trap Shadow Hall)
	if str(level_def.get("id", "")) == "level_013" and not shadow_trail.is_empty() and not is_dead and not is_entering_door:
		var target_st: float = elapsed_time - 0.34
		var best_sample: Dictionary = {}
		for sample in shadow_trail:
			if float(sample["t"]) <= target_st:
				best_sample = sample
		if not best_sample.is_empty():
			var sx_e: float = roundf(float(best_sample["x"]))
			var sy_e: float = roundf(float(best_sample["y"]))
			if absf(sx_e - px) > 3.0 or absf(sy_e - py) > 3.0:
				var sf_e: int = int(best_sample.get("facing", 1))
				draw_rect(Rect2(sx_e + 2.0, sy_e, pw - 4.0, 9.0), Color(0.05, 0.03, 0.02, 0.56))
				draw_rect(Rect2(sx_e + 3.0, sy_e + 9.0, pw - 6.0, 9.0), Color(0.05, 0.03, 0.02, 0.48))
				draw_rect(Rect2(sx_e + 3.0, sy_e + 18.0, 3.0, 4.0), Color(0.05, 0.03, 0.02, 0.42))
				draw_rect(Rect2(sx_e + pw - 6.0, sy_e + 18.0, 3.0, 4.0), Color(0.05, 0.03, 0.02, 0.42))
				var eye_ex: float = (sx_e + pw - 6.0) if sf_e > 0 else (sx_e + 4.0)
				draw_rect(Rect2(eye_ex, sy_e + 3.0, 2.0, 2.0), Color(UITheme.DANGER.r, UITheme.DANGER.g, UITheme.DANGER.b, 0.85))
				draw_rect(Rect2(sx_e + 1.0, sy_e, pw - 2.0, ph), Color(UITheme.DANGER.r, UITheme.DANGER.g, UITheme.DANGER.b, 0.22), false, 1.0)

	# Player Character (with smooth inward scale & fade during final door entry, brief spawn drop-in visual, upright even when room rotates)
	var spawn_drop_vis: float = 0.0
	if not SettingsManager.reduced_motion and elapsed_time < 0.20 and not is_entering_door:
		var drop_t: float = 1.0 - clampf(elapsed_time / 0.20, 0.0, 1.0)
		spawn_drop_vis = -12.0 * drop_t * drop_t

	if not is_dead and player_visual_alpha > 0.02:
		if is_entering_door:
			var sc_p: float = player_visual_scale
			var draw_ox: float = roundf(px) + pw * (1.0 - sc_p) * 0.5
			var draw_oy: float = roundf(py) + ph * (1.0 - sc_p)
			var pc_w_e := Vector2(draw_ox + pw * sc_p * 0.5, draw_oy + ph * sc_p * 0.5)
			var p_scr_e: Vector2 = room_transform_origin + (pc_w_e * room_scale).rotated(rot_rad)
			draw_set_transform(p_scr_e - Vector2(pw * 0.5, ph * 0.5) * (room_scale * sc_p), 0.0, Vector2(room_scale * sc_p, room_scale * sc_p))
			CharacterSpriteDrawer.draw_character(
				self,
				ProgressManager.selected_character_id,
				0.0,
				0.0,
				pw,
				ph,
				facing,
				elapsed_time,
				door_entry_phase == "ENTERING",
				true
			)
			draw_set_transform(room_transform_origin, rot_rad, Vector2(room_scale, room_scale))
			door_seq.draw_active_door_overlay(self)
		else:
			if is_rotated:
				var pc_w := Vector2(roundf(px) + pw * 0.5, roundf(py + spawn_drop_vis) + ph * 0.5)
				var p_scr: Vector2 = room_transform_origin + (pc_w * room_scale).rotated(rot_rad)
				draw_set_transform(p_scr - Vector2(pw * 0.5, ph * 0.5) * room_scale, 0.0, Vector2(room_scale, room_scale))
				CharacterSpriteDrawer.draw_character(
					self,
					ProgressManager.selected_character_id,
					0.0,
					0.0,
					pw,
					ph,
					facing,
					elapsed_time,
					absf(pvx) > 15.0 or absf(pvy) > 15.0,
					on_ground
				)
				draw_set_transform(room_transform_origin, rot_rad, Vector2(room_scale, room_scale))
			else:
				var sq_x: float = vis_squash_x
				var sq_y: float = vis_squash_y
				var draw_w: float = pw * sq_x
				var draw_h: float = ph * sq_y
				var draw_px: float = roundf(px + (pw - draw_w) * 0.5)
				var draw_py: float = roundf(py + spawn_drop_vis + (ph - draw_h))
				CharacterSpriteDrawer.draw_character(
					self,
					ProgressManager.selected_character_id,
					draw_px,
					draw_py,
					draw_w,
					draw_h,
					facing,
					elapsed_time,
					absf(pvx) > 15.0,
					on_ground
				)

	# Particles (with custom pixel size & smooth fadeout)
	for pt in particles:
		var psz: float = float(pt.get("size", 3.0))
		var max_l: float = maxf(0.05, float(pt.get("max_life", 0.20)))
		var alpha_p: float = clampf(float(pt["life"]) / max_l, 0.0, 1.0)
		var pcol: Color = pt["color"]
		draw_rect(Rect2(float(pt["x"]) - psz * 0.5, float(pt["y"]) - psz * 0.5, psz, psz), Color(pcol.r, pcol.g, pcol.b, pcol.a * alpha_p))

	# 3. Viewport Screen Space — Framed Level Devil Deep Ink Aspect Bezels BEFORE HUD & Touch Controls
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var bezel_col := UITheme.BG_DARKEST
	if room_origin.x > 0.5:
		draw_rect(Rect2(0.0, 0.0, room_origin.x, vp.y), bezel_col)
		draw_rect(Rect2(room_origin.x + drawn_w, 0.0, vp.x - (room_origin.x + drawn_w), vp.y), bezel_col)
	if room_origin.y > 0.5:
		draw_rect(Rect2(0.0, 0.0, vp.x, room_origin.y), bezel_col)
		draw_rect(Rect2(0.0, room_origin.y + drawn_h, vp.x, vp.y - (room_origin.y + drawn_h)), bezel_col)
	if room_origin.x > 0.5 or room_origin.y > 0.5:
		draw_rect(Rect2(room_origin, Vector2(drawn_w, drawn_h)), UITheme.BG_DARKEST, false, 3.0)

	if SettingsManager.touch_controls_visible and not is_entering_door:
		SettingsManager.draw_touch_pad(self, rect_left, "LEFT", str(touch_shapes.get("left", "circle")), touch_left, float(touch_opacities.get("left", SettingsManager.button_opacity)))
		SettingsManager.draw_touch_pad(self, rect_right, "RIGHT", str(touch_shapes.get("right", "circle")), touch_right, float(touch_opacities.get("right", SettingsManager.button_opacity)))
		SettingsManager.draw_touch_pad(self, rect_jump, "JUMP", str(touch_shapes.get("jump", "circle")), touch_jump, float(touch_opacities.get("jump", SettingsManager.button_opacity)))
	_draw_pause_hud_button(rect_pause, pause_pressed_visual)

	# Minimal Golden Vault Gameplay HUD: crisp Espresso/Gold LEVEL XX badge + compact Pause button (||)
	var v_ratio: float = vp.y / 1080.0
	var fsize: int = maxi(15, int(round(21.0 * v_ratio)))
	var hud_font: Font = UITheme.get_font(900, 1)
	var lvl_num: int = int(level_def.get("number", 1))
	var lvl_txt: String = "LEVEL %02d" % lvl_num
	var badge_r := Rect2(stage_badge_pos, stage_badge_size)
	if _sb_stage_badge != null:
		draw_style_box(_sb_stage_badge, badge_r)
	var text_y: float = stage_badge_pos.y + (stage_badge_size.y + float(fsize) * 0.72) * 0.5
	draw_string(hud_font, Vector2(stage_badge_pos.x, text_y), lvl_txt, HORIZONTAL_ALIGNMENT_CENTER, stage_badge_size.x, fsize, UITheme.ACCENT_YELLOW)

	# 4. Crisp Geometric Shutter Reveal Overlay
	if transition_alpha > 0.01:
		UITheme.draw_shutter_wipe(self, vp, 1.0 - transition_alpha, false, "%02d" % lvl_num)

func _draw_danger_floor_spikes(hx: float, hy: float, hw: float, hh: float, emerge_progress: float = 1.0) -> void:
	var clamped_emerge: float = clampf(emerge_progress, 0.0, 1.0)
	if clamped_emerge <= 0.01 or hw < 3.0 or hh < 3.0:
		return
	var floor_y: float = hy + hh
	var eff_h: float = maxf(3.0, hh * clamped_emerge)
	var vis_top: float = floor_y - eff_h
	# High-contrast espresso base plinth so spikes pop on every Android GLES3 GPU
	draw_rect(Rect2(hx, floor_y - minf(3.0, eff_h * 0.35), hw, minf(3.0, eff_h * 0.35)), UITheme.BG_PRIMARY)
	var single_narrow: bool = hw < 11.0
	var sx: float = hx if single_narrow else (hx + 1.0)
	var end_x: float = (hx + 0.5) if single_narrow else (hx + hw - 9.0)
	while sx <= end_x:
		var tw: float = minf(10.0, hw) if single_narrow else 10.0
		var apex_x: float = sx + tw * 0.5
		# Dark espresso silhouette frame for maximum visibility against gold Sun-Baked Vault backdrop
		draw_colored_polygon(
			PackedVector2Array([Vector2(sx - 0.5, floor_y), Vector2(apex_x, vis_top - 1.0), Vector2(sx + tw + 0.5, floor_y)]),
			UITheme.BG_PRIMARY
		)
		# Outer crimson triangle clipped cleanly to [vis_top, floor_y]
		draw_colored_polygon(
			PackedVector2Array([Vector2(sx + 0.5, floor_y), Vector2(apex_x, vis_top), Vector2(sx + tw - 0.5, floor_y)]),
			UITheme.DANGER
		)
		# Dark crimson base band
		var base_h: float = minf(3.0, eff_h * 0.35)
		draw_rect(Rect2(sx + 1.0, floor_y - base_h, maxf(2.0, tw - 2.0), base_h), Color("#9E1C1A"))
		# Bright ivory tip highlight strictly inside [vis_top, floor_y]
		var tip_h: float = minf(4.0, eff_h * 0.45)
		draw_colored_polygon(
			PackedVector2Array([Vector2(apex_x - maxf(1.0, tw * 0.16), vis_top + tip_h), Vector2(apex_x, vis_top + 0.5), Vector2(apex_x + maxf(1.0, tw * 0.16), vis_top + tip_h)]),
			UITheme.TEXT_MAIN
		)
		if single_narrow:
			break
		sx += 12.0

func _draw_danger_ceiling_spikes(hx: float, hy: float, hw: float, hh: float) -> void:
	if hw < 3.0 or hh < 3.0:
		return
	draw_rect(Rect2(hx, hy, hw, minf(3.0, hh * 0.35)), UITheme.BG_PRIMARY)
	var single_narrow: bool = hw < 11.0
	var sx: float = hx if single_narrow else (hx + 1.0)
	var end_x: float = (hx + 0.5) if single_narrow else (hx + hw - 9.0)
	while sx <= end_x:
		var tw: float = minf(10.0, hw) if single_narrow else 10.0
		var apex_x: float = sx + tw * 0.5
		var tip_y: float = hy + hh
		draw_colored_polygon(
			PackedVector2Array([Vector2(sx - 0.5, hy), Vector2(sx + tw + 0.5, hy), Vector2(apex_x, tip_y + 1.0)]),
			UITheme.BG_PRIMARY
		)
		draw_colored_polygon(
			PackedVector2Array([Vector2(sx + 0.5, hy), Vector2(sx + tw - 0.5, hy), Vector2(apex_x, tip_y)]),
			UITheme.DANGER
		)
		draw_rect(Rect2(sx + 1.0, hy, maxf(2.0, tw - 2.0), minf(3.0, hh * 0.35)), Color("#9E1C1A"))
		var tip_h: float = minf(4.0, hh * 0.45)
		draw_colored_polygon(
			PackedVector2Array([Vector2(apex_x - maxf(1.0, tw * 0.16), tip_y - tip_h), Vector2(apex_x, tip_y - 0.5), Vector2(apex_x + maxf(1.0, tw * 0.16), tip_y - tip_h)]),
			UITheme.TEXT_MAIN
		)
		if single_narrow:
			break
		sx += 12.0

func _draw_restart_hud_button(r: Rect2, active: bool) -> void:
	var sb: StyleBoxFlat = _sb_pause_active if active else _sb_pause_idle
	if sb != null:
		draw_style_box(sb, r)
	var ic_col: Color = UITheme.BG_PRIMARY if active else Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.94)
	var c: Vector2 = r.get_center()
	var rad: float = minf(r.size.x, r.size.y) * 0.24
	var sw: float = maxf(2.4, rad * 0.22)
	draw_arc(c, rad, deg_to_rad(30.0), deg_to_rad(305.0), 18, ic_col, sw, true)
	var head_p := c + Vector2(cos(deg_to_rad(305.0)), sin(deg_to_rad(305.0))) * rad
	draw_polyline(PackedVector2Array([head_p + Vector2(-rad * 0.38, -rad * 0.08), head_p, head_p + Vector2(-rad * 0.08, -rad * 0.40)]), ic_col, sw, true)

func _draw_pause_hud_button(r: Rect2, active: bool) -> void:
	var sb: StyleBoxFlat = _sb_pause_active if active else _sb_pause_idle
	if sb != null:
		draw_style_box(sb, r)
	var bar_col: Color = UITheme.TEXT_INK
	var bar_w: float = maxf(5.0, r.size.x * 0.11)
	var bar_h: float = r.size.y * 0.36
	var cy: float = r.position.y + (r.size.y - bar_h) * 0.5
	var cx: float = r.position.x + r.size.x * 0.5
	draw_rect(Rect2(cx - bar_w * 1.45, cy, bar_w, bar_h), bar_col)
	draw_rect(Rect2(cx + bar_w * 0.45, cy, bar_w, bar_h), bar_col)
