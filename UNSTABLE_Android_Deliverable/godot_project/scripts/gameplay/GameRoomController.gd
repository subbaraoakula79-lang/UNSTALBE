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
const GROUND_DECEL: float = 2900.0
const ICE_DECEL: float = 320.0
const AIR_ACCEL: float = 1720.0
const JUMP_SPEED: float = 376.0
const JUMP_HOLD_BOOST: float = 225.0
const VARIABLE_JUMP_CUT: float = 0.68
const MIN_JUMP_THRUST_TIME: float = 0.115
const GRAVITY_ACCEL: float = 920.0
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

# Room runtime entities (zero key switches, zero simultaneous fake doors)
var platforms: Array[Dictionary] = []
var hazards: Array[Dictionary] = []
var teleport_pads: Array[Dictionary] = []
var chaos_events: Array[Dictionary] = []
var completed_trap_ids: Dictionary = {}
var fragment_pos: Vector2 = Vector2(-999, -999)
var fragment_collected: bool = false
var particles: Array[Dictionary] = []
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

# Touch button screen rects (computed dynamically via SettingsManager.compute_touch_rects)
var rect_left: Rect2 = Rect2(44, 900, 148, 148)
var rect_right: Rect2 = Rect2(220, 900, 148, 148)
var rect_jump: Rect2 = Rect2(1710, 892, 158, 158)
var rect_pause: Rect2 = Rect2(1796, 24, 78, 78)
var stage_badge_pos: Vector2 = Vector2(44, 24)
var stage_badge_size: Vector2 = Vector2(310, 56)
var pause_pressed_visual: bool = false
var is_settings_open: bool = false

var _sb_pause_idle: StyleBoxFlat = null
var _sb_pause_active: StyleBoxFlat = null
var _sb_stage_badge: StyleBoxFlat = null
var _sb_toast: StyleBoxFlat = null
var _control_editor: ControlEditor = null

# Overlay UI
@onready var overlay_layer: CanvasLayer = $OverlayLayer
@onready var modal_dimmer: ColorRect = $OverlayLayer/ModalDimmer
@onready var pause_panel: PanelContainer = $OverlayLayer/PauseOverlay
@onready var pause_subtitle: Label = $OverlayLayer/PauseOverlay/VBox/SubtitleLabel
@onready var settings_panel: PanelContainer = $OverlayLayer/SettingsOverlay
@onready var settings_content: VBoxContainer = $OverlayLayer/SettingsOverlay/VBox/SettingsContent
@onready var settings_back_btn: Button = $OverlayLayer/SettingsOverlay/VBox/Header/BackButton
@onready var clear_panel: PanelContainer = $OverlayLayer/ClearOverlay
@onready var clear_title: Label = $OverlayLayer/ClearOverlay/VBox/TitleLabel
@onready var clear_subtitle: Label = $OverlayLayer/ClearOverlay/VBox/SubtitleLabel
@onready var next_btn: Button = $OverlayLayer/ClearOverlay/VBox/NextButton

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
	_load_room(ProgressManager.current_level_id)

func _setup_control_editor() -> void:
	_control_editor = ControlEditor.new()
	_control_editor.visible = false
	overlay_layer.add_child(_control_editor)
	_control_editor.editor_saved.connect(func(_s: Dictionary):
		_apply_safe_area_controls()
		if is_settings_open:
			_rebuild_pause_settings()
		queue_redraw()
	)
	_control_editor.editor_closed.connect(func():
		if is_settings_open:
			_rebuild_pause_settings()
	)

func _on_settings_changed(_s: Dictionary) -> void:
	_apply_safe_area_controls()
	if not SettingsManager.touch_controls_visible:
		_clear_touches()
	queue_redraw()

func _notification(what: int) -> void:
	match what:
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT:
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
	# Reference Pause Panel: dark navy with bright cyan frame glow border!
	UITheme.style_panel(pause_panel, UITheme.BG_SECONDARY, UITheme.ACCENT_CYAN, 3, 30, 26, 16)
	UITheme.style_panel(settings_panel, UITheme.BG_SECONDARY, UITheme.ACCENT_CYAN, 2, 28, 22, 16)
	UITheme.style_panel(clear_panel, UITheme.BG_SECONDARY, UITheme.ACCENT_LIME, 2, 30, 26, 16)

	UITheme.style_ghost_button(settings_back_btn, 20)

	var settings_title: Label = settings_panel.get_node_or_null("VBox/Header/TitleLabel")
	if settings_title != null:
		UITheme.apply_label(settings_title, 32, UITheme.TEXT_MAIN, 700, 2)

	var pause_title: Label = pause_panel.get_node_or_null("VBox/TitleLabel")
	if pause_title != null:
		UITheme.apply_label(pause_title, 34, UITheme.TEXT_MAIN, 700, 2)
	UITheme.apply_label(pause_subtitle, 19, UITheme.ACCENT_CYAN, 600, 1)

	var resume_btn: Button = pause_panel.get_node_or_null("VBox/ResumeButton")
	var restart_btn: Button = pause_panel.get_node_or_null("VBox/RestartButton")
	var p_settings_btn: Button = pause_panel.get_node_or_null("VBox/SettingsButton")
	var p_menu_btn: Button = pause_panel.get_node_or_null("VBox/MenuButton")
	if resume_btn != null:
		UITheme.style_primary_button(resume_btn, 24)
	if restart_btn != null:
		UITheme.style_secondary_button(restart_btn, 21)
	if p_settings_btn != null:
		UITheme.style_secondary_button(p_settings_btn, 21)
	if p_menu_btn != null:
		UITheme.style_secondary_button(p_menu_btn, 21, UITheme.HAIRLINE)

	UITheme.apply_label(clear_title, 34, UITheme.ACCENT_LIME, 700, 1)
	UITheme.apply_label(clear_subtitle, 19, UITheme.TEXT_SECONDARY, 500, 1)
	var c_replay_btn: Button = clear_panel.get_node_or_null("VBox/ReplayButton")
	var c_menu_btn: Button = clear_panel.get_node_or_null("VBox/MenuButton")
	if next_btn != null:
		UITheme.style_primary_button(next_btn, 24)
	if c_replay_btn != null:
		UITheme.style_secondary_button(c_replay_btn, 21)
	if c_menu_btn != null:
		UITheme.style_ghost_button(c_menu_btn, 20)

	# Cached HUD pills matching reference Gameplay screen
	_sb_pause_idle = UITheme.make_stylebox(Color(0.035, 0.141, 0.255, 0.72), Color(0.82, 0.92, 1.0, 0.42), 2, 0, 0, 39)
	_sb_pause_active = UITheme.make_stylebox(Color(0.125, 0.867, 0.961, 0.34), UITheme.ACCENT_CYAN, 2, 0, 0, 39)
	_sb_stage_badge = UITheme.make_stylebox(Color(0.035, 0.141, 0.255, 0.82), UITheme.HAIRLINE_LIGHT, 1, 18, 8, 12)
	_sb_toast = UITheme.make_stylebox(Color(0.035, 0.141, 0.255, 0.92), UITheme.DANGER, 1, 0, 0, 10)

func _get_viewport_size() -> Vector2:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return Vector2(1920.0, 1080.0)
	return vp

func _apply_safe_area_controls() -> void:
	var vp: Vector2 = _get_viewport_size()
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

	var touch_rects: Dictionary = SettingsManager.compute_touch_rects(vp, pad_l, pad_r, pad_t, pad_b)
	rect_left = touch_rects["left"]
	rect_right = touch_rects["right"]
	rect_jump = touch_rects["jump"]

	var v_ratio: float = vp.y / 1080.0
	var pause_diam: float = 76.0 * v_ratio
	rect_pause = Rect2(vp.x - pad_r - pause_diam, pad_t, pause_diam, pause_diam)

	stage_badge_pos = Vector2(pad_l, pad_t)
	stage_badge_size = Vector2(304.0 * v_ratio, 54.0 * v_ratio)

func _load_room(level_id: String) -> void:
	ProgressManager.current_level_id = level_id
	level_def = LevelDatabase.get_level_by_id(level_id)
	world_palette = _find_world_palette(str(level_def.get("worldId", "world_01")))
	elapsed_time = 0.0
	is_paused_room = false
	is_settings_open = false
	is_level_cleared = false
	is_entering_door = false
	door_entry_phase = ""
	door_entry_timer = 0.0
	player_visual_scale = 1.0
	player_visual_alpha = 1.0
	transition_alpha = 0.0 if SettingsManager.reduced_motion else 1.0
	chaos_bridges_spawned = false
	chaos_shifted = false
	teleport_cooldown = 0.0
	completed_trap_ids.clear()
	_clear_touches()
	modal_dimmer.visible = false
	pause_panel.visible = false
	settings_panel.visible = false
	clear_panel.visible = false
	if _control_editor != null:
		_control_editor.visible = false

	var sp: Dictionary = level_def.get("spawn", {"x": 48, "y": 200})
	px = float(sp.get("x", 48))
	py = float(sp.get("y", 200))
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

	# Platforms
	platforms.clear()
	for p in level_def.get("platforms", []):
		var d: Dictionary = p
		var vis: String = str(d.get("visibility", "ALWAYS"))
		var start_hidden: bool = bool(d.get("appearOnChaosOnly", false)) or (vis == "APPEAR_ON_TRIGGER")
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

	# Hazards (Spikes, Ceiling Spikes, Multi-Mode Blades, Fast Horizontal/Vertical Wall Blades & Wall Tridents)
	hazards.clear()
	for hz in level_def.get("hazards", []):
		var hd: Dictionary = hz
		var htype: String = str(hd.get("type", "STATIC_SPIKES"))
		var is_blade: bool = (htype == "SAW_GEAR" or htype == "WALL_BLADE_EMERGE")
		var initially_dormant: bool = (
			htype == "POPUP_SPIKES"
			or htype == "FALLING_CEILING_SPIKE"
			or htype == "CHASING_SAW_BLADE"
			or htype == "WALL_TRIDENT"
			or (is_blade and BladeBehaviorSystem.is_initially_dormant(hd, htype))
		)
		var is_lethal_start: bool = (not initially_dormant) or (htype == "CHASING_SAW_BLADE" and not bool(hd.get("hiddenUntilTrigger", false)))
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
			"timer": 0.0,
			"delay_timer": 0.0,
			"lethal": is_lethal_start,
			"dash_triggered": false,
			"completed_once": false
		}
		if is_blade:
			BladeBehaviorSystem.init_blade_runtime(hz_entry, hd, htype)
		hazards.append(hz_entry)

	# Sequential Door Appearance System (strictly at most 1 visible door at any moment)
	door_seq.setup(level_def)

	var frag: Variant = level_def.get("fragment", null)
	fragment_collected = false
	if typeof(frag) == TYPE_DICTIONARY:
		fragment_pos = Vector2(float(frag.get("x", -999)), float(frag.get("y", -999)))
	else:
		fragment_pos = Vector2(-999, -999)

	queue_redraw()

func _find_world_palette(world_id: String) -> Dictionary:
	for w in LevelDatabase.worlds:
		if typeof(w) == TYPE_DICTIONARY and str(w.get("id", "")) == world_id:
			return w.get("palette", {})
	return {
		"bgTop": "#06152B",
		"bgBottom": "#11375B",
		"tilePrimary": "#103454",
		"tileBorder": "#1D4E76",
		"accent": "#20DDF5",
		"capTop": "#78E83E"
	}

func _clear_touches() -> void:
	touch_fingers.clear()
	touch_left = false
	touch_right = false
	touch_jump = false
	pause_pressed_visual = false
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
	if SettingsManager.touch_controls_visible:
		if rect_left.grow(pad_slop).has_point(vp_pos):
			return "left"
		if rect_right.grow(pad_slop).has_point(vp_pos):
			return "right"
		if rect_jump.grow(pad_slop).has_point(vp_pos):
			return "jump"
	return ""

func _trigger_manual_reset() -> void:
	restart_flash_timer = 0.16
	AudioManager.play_sfx("ui_click")
	_load_room(ProgressManager.current_level_id)

func _respawn_after_death() -> void:
	# Instant crisp restart of CURRENT level only (never returns to Level 1)
	_load_room(ProgressManager.current_level_id)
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
			elif act != "":
				touch_fingers[ev.index] = act
		else:
			touch_fingers.erase(ev.index)
			pause_pressed_visual = false
		_recompute_touch_flags()
	elif event is InputEventScreenDrag:
		var evd: InputEventScreenDrag = event
		var act: String = _hit_touch_action(evd.position, 14.0)
		if act == "left" or act == "right" or act == "jump":
			touch_fingers[evd.index] = act
		else:
			touch_fingers.erase(evd.index)
		_recompute_touch_flags()
	elif event.is_action_pressed("restart"):
		_trigger_manual_reset()
	elif event.is_action_pressed("pause"):
		AudioManager.play_sfx("ui_click")
		_set_paused(true)

func _physics_process(delta: float) -> void:
	if transition_alpha > 0.0 and not is_entering_door:
		transition_alpha = maxf(0.0, transition_alpha - delta * 4.8)
	if restart_flash_timer > 0.0:
		restart_flash_timer = maxf(0.0, restart_flash_timer - delta)

	if is_paused_room or is_level_cleared:
		queue_redraw()
		return

	var dt: float = minf(delta, 0.05)
	_step_simulation(dt)
	queue_redraw()

func _aabb(ax: float, ay: float, aw: float, ah: float, bx: float, by: float, bw: float, bh: float) -> bool:
	return ax < bx + bw and ax + aw > bx and ay < by + bh and ay + ah > by

func _kill_player(reason: String) -> void:
	if is_dead or is_entering_door or is_level_cleared:
		return
	is_dead = true
	death_timer = 0.28 # Quick crisp retry cadence
	death_reason = reason
	AudioManager.play_sfx("player_death")
	var spark_colors: Array[Color] = [UITheme.DANGER, UITheme.TEXT_MAIN, UITheme.ACCENT_CYAN]
	for i in range(12):
		var ang: float = (TAU / 12.0) * float(i)
		particles.append({
			"x": px + pw * 0.5,
			"y": py + ph * 0.5,
			"vx": cos(ang) * 145.0,
			"vy": sin(ang) * 145.0 - 42.0,
			"life": 0.28,
			"color": spark_colors[i % spark_colors.size()]
		})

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
			if ht == "POPUP_SPIKES":
				hz["state"] = "TELEGRAPHING"
				hz["timer"] = 0.14
			elif ht == "WALL_BLADE_EMERGE" or ht == "SAW_GEAR" or ht == "WALL_TRIDENT":
				hz["dash_triggered"] = true
				hz["state"] = "ACTIVE"
				hz["timer"] = 0.0
				hz["lethal"] = true
			AudioManager.play_sfx("trap_activate")

func _step_simulation(dt: float) -> void:
	# Update particles
	for i in range(particles.size() - 1, -1, -1):
		var pt: Dictionary = particles[i]
		pt["x"] = float(pt["x"]) + float(pt["vx"]) * dt
		pt["y"] = float(pt["y"]) + float(pt["vy"]) * dt
		pt["vy"] = float(pt["vy"]) + 380.0 * dt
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

	# 1. Update platforms (shifting, splits, crumbling, crushers, oscillating)
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5
	for plat in platforms:
		var d: Dictionary = plat["def"]
		plat["px"] = plat["x"]
		plat["py"] = plat["y"]

		var plat_cx: float = float(plat["x"]) + float(plat["w"]) * 0.5
		var plat_cy: float = float(plat["y"]) + float(plat["h"]) * 0.5
		var on_same_deck: bool = absf(pcy - plat_cy) <= 96.0 or absf((py + ph) - float(plat["y"])) <= 72.0

		if not bool(plat["local_triggered"]):
			if d.has("triggerX") and on_same_deck:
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
			plat["crumble_timer"] = 0.14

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
			if float(plat["y"]) > ROOM_H + 40.0:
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
		var appeared_ok: bool = bool(plat["appeared"]) or bool(plat["local_triggered"]) or chaos_bridges_spawned or chaos_shifted
		plat["solid"] = appeared_ok and str(plat["crumble_state"]) != "CRUMBLED" and not dropped_split

		if spawn_grace <= 0.0 and bool(plat["crush_triggered"]) and str(plat["crush_phase"]) == "SLAMMING" and absf(float(plat["vy"])) > 20.0:
			if _aabb(px + 2, py + 2, pw - 4, ph - 4, plat["x"], plat["y"], plat["w"], plat["h"]):
				_kill_player("CRUSHED BY SUDDEN SLAM!")
				return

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

	var spd_mult: float = 1.0
	if active_surface == "STICKY_SLOW":
		spd_mult = 0.65
	elif active_surface == "SPEED_BOOST":
		spd_mult = 1.32

	var target_vx: float = raw_dir * MOVE_SPEED * spd_mult
	var decel_rate: float = ICE_DECEL if active_surface == "ICE_SLIPPERY" else GROUND_DECEL
	var accel: float = (decel_rate if raw_dir == 0.0 else GROUND_ACCEL) if on_ground else AIR_ACCEL
	pvx = move_toward(pvx, target_vx, accel * dt)

	# 3. Coyote Time, Jump Buffer & Variable Jump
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
		pvy = -JUMP_SPEED
		on_ground = false
		jump_buffer_timer = 0.0
		coyote_timer = 0.0
		jump_air_timer = 0.0
		jumped_now = true
		AudioManager.play_sfx("jump")

	if not on_ground and jump_held and jump_air_timer < 0.15:
		pvy -= JUMP_HOLD_BOOST * dt

	if jump_just_released and not jumped_now and bounce_air_lock <= 0.0 and jump_air_timer >= MIN_JUMP_THRUST_TIME:
		if pvy < 0.0:
			pvy *= VARIABLE_JUMP_CUT

	pvy = minf(pvy + GRAVITY_ACCEL * dt, MAX_FALL_SPEED)

	# 4. Carry player on moving floor + horizontal collision + 6px ledge step-up
	var was_on_ground: bool = on_ground
	active_surface = "NORMAL"
	if was_on_ground:
		var check_y: float = py + ph + 2.0
		for plat in platforms:
			if not bool(plat["solid"]):
				continue
			if px + pw > float(plat["px"]) and px < float(plat["px"]) + float(plat["w"]) and check_y >= float(plat["py"]) and check_y <= float(plat["py"]) + float(plat["h"]) + 4.0:
				px += float(plat["x"]) - float(plat["px"])
				if not bool(plat["local_triggered"]) or float(plat["y"]) <= float(plat["py"]):
					py += float(plat["y"]) - float(plat["py"])
				active_surface = str(plat["def"].get("surfaceType", "NORMAL"))
				break

	px += pvx * dt
	for plat in platforms:
		if not bool(plat["solid"]) or str(plat["def"].get("surfaceType", "")) == "BOUNCE_PAD":
			continue
		if _aabb(px, py, pw, ph, plat["x"], plat["y"], plat["w"], plat["h"]):
			var foot_depth: float = py + ph - float(plat["y"])
			if foot_depth > 0.0 and foot_depth <= 6.0 and pvy >= -40.0:
				py = float(plat["y"]) - ph
				on_ground = true
				pvy = 0.0
			else:
				if pvx > 0.0:
					px = float(plat["x"]) - pw
				elif pvx < 0.0:
					px = float(plat["x"]) + float(plat["w"])
				pvx = 0.0

	# 5. Vertical movement + 6px head-bonk corner correction + bounce pads
	var v_delta: float = pvy * dt
	var v_steps: int = 2 if absf(v_delta) > 7.0 else 1
	var step_dy: float = v_delta / float(v_steps)
	on_ground = false

	for _s in range(v_steps):
		py += step_dy
		var hit_v: bool = false
		for plat in platforms:
			if not bool(plat["solid"]):
				continue
			if _aabb(px, py, pw, ph, plat["x"], plat["y"], plat["w"], plat["h"]):
				if pvy > 0.0:
					py = float(plat["y"]) - ph
					on_ground = true
					active_surface = str(plat["def"].get("surfaceType", "NORMAL"))
				elif pvy < 0.0:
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
					py = float(plat["y"]) + float(plat["h"])

				if on_ground:
					var pd: Dictionary = plat["def"]
					if (bool(pd.get("crumbleAfterTouch", false)) or bool(pd.get("fallOnTouch", false))) and str(plat["crumble_state"]) == "STABLE":
						plat["crumble_state"] = "SHAKING"
						plat["crumble_timer"] = float(pd.get("crumbleDelay", 0.24 if bool(pd.get("fallOnTouch", false)) else 0.34))
					if bool(pd.get("becomesDangerousOnTouch", false)) and float(plat["danger_timer"]) <= 0.0 and not bool(plat["is_dangerous"]):
						plat["danger_timer"] = 0.36
					if bool(plat["is_dangerous"]):
						_kill_player("PLATFORM SPROUTED SPIKES!")
						return
					if str(pd.get("surfaceType", "")) == "BOUNCE_PAD":
						var mult: float = maxf(1.32, float(pd.get("bounceMultiplier", 1.42)))
						pvy = -maxf(465.0, JUMP_SPEED * mult)
						on_ground = false
						coyote_timer = 0.0
						jump_air_timer = 0.0
						bounce_air_lock = 0.28
						AudioManager.play_sfx("jump")
					else:
						pvy = 0.0
				else:
					pvy = 0.0
				hit_v = true
				break
		if hit_v:
			break

	# Glitch-free walk-on bounce pad trigger
	if pvy >= -60.0 and bounce_air_lock <= 0.16:
		for plat in platforms:
			if not bool(plat["solid"]) or str(plat["def"].get("surfaceType", "")) != "BOUNCE_PAD":
				continue
			if px + pw > float(plat["x"]) - 2.0 and px < float(plat["x"]) + float(plat["w"]) + 2.0 and py + ph >= float(plat["y"]) - 3.0 and py + ph <= float(plat["y"]) + float(plat["h"]) + 4.0:
				var mult: float = maxf(1.32, float(plat["def"].get("bounceMultiplier", 1.42)))
				py = float(plat["y"]) - ph
				pvy = -maxf(465.0, JUMP_SPEED * mult)
				on_ground = false
				coyote_timer = 0.0
				jump_air_timer = 0.0
				bounce_air_lock = 0.28
				AudioManager.play_sfx("jump")
				break

	if py > 356.0 or py < -32.0:
		_kill_player("FELL INTO SUDDEN PIT!")
		return

	# 5b. Teleport Pads & Optional World Fragment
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

	if not fragment_collected and fragment_pos.x > 0.0:
		if Vector2(px + pw * 0.5 - fragment_pos.x, py + ph * 0.5 - fragment_pos.y).length() <= 18.0:
			fragment_collected = true
			AudioManager.play_sfx("switch")

	# 6. Hazards (Spikes, Ceiling Spikes, Fast Horizontal/Vertical Wall Blades, Tridents, Chasing Blades)
	pcx = px + pw * 0.5
	pcy = py + ph * 0.5
	for hz in hazards:
		var hd: Dictionary = hz["def"]
		var ht: String = str(hz["type"])
		var hcx: float = float(hz["x"]) + float(hz["w"]) * 0.5
		var hcy: float = float(hz["y"]) + float(hz["h"]) * 0.5
		var on_same_haz_deck: bool = absf(pcy - hcy) <= 82.0

		if ht == "WALL_BLADE_EMERGE" or ht == "SAW_GEAR":
			var cue_b: String = BladeBehaviorSystem.step_blade(hz, hd, px, py, pw, ph, elapsed_time, spawn_grace, dt, completed_trap_ids)
			if cue_b != "":
				AudioManager.play_sfx(cue_b)
		elif ht == "WALL_TRIDENT":
			var cue_t: String = SurpriseTrapHelper.step_wall_trident(hz, hd, px, py, pw, ph, spawn_grace, dt, completed_trap_ids)
			if cue_t != "":
				AudioManager.play_sfx(cue_t)
		elif ht == "POPUP_SPIKES":
			if str(hz["state"]) == "DORMANT":
				var chain_id: String = str(hd.get("chainAfterTrapId", ""))
				var triggered_pop: bool = false
				if chain_id != "" and completed_trap_ids.has(chain_id):
					triggered_pop = true
				elif Vector2(pcx - hcx, pcy - hcy).length() <= float(hd.get("triggerDistance", 46.0)):
					triggered_pop = true
				if triggered_pop and spawn_grace <= 0.0:
					var dly: float = float(hd.get("activationDelay", 0.0))
					if dly > 0.0:
						hz["state"] = "DELAYED"
						hz["delay_timer"] = dly
					else:
						hz["state"] = "TELEGRAPHING"
						hz["timer"] = float(hd.get("telegraphDuration", 0.16))
			elif str(hz["state"]) == "DELAYED":
				hz["delay_timer"] = float(hz["delay_timer"]) - dt
				if float(hz["delay_timer"]) <= 0.0:
					hz["state"] = "TELEGRAPHING"
					hz["timer"] = float(hd.get("telegraphDuration", 0.15))
			elif str(hz["state"]) == "TELEGRAPHING":
				hz["timer"] = float(hz["timer"]) - dt
				if float(hz["timer"]) <= 0.0:
					hz["state"] = "ACTIVE"
					hz["lethal"] = true
					hz["completed_once"] = true
					AudioManager.play_sfx("spike_emerge")
		elif ht == "FALLING_CEILING_SPIKE":
			if str(hz["state"]) == "DORMANT":
				if absf(pcx - hcx) <= float(hd.get("triggerDistance", 42.0)) and pcy > hcy:
					hz["state"] = "TELEGRAPHING"
					hz["timer"] = float(hd.get("telegraphDuration", 0.15))
			elif str(hz["state"]) == "TELEGRAPHING":
				hz["timer"] = float(hz["timer"]) - dt
				if float(hz["timer"]) <= 0.0:
					hz["state"] = "ACTIVE"
					hz["lethal"] = true
					hz["completed_once"] = true
			elif str(hz["state"]) == "ACTIVE":
				hz["y"] = float(hz["y"]) + float(hd.get("fallSpeed", 360.0)) * dt
		elif ht == "CHASING_SPIKE_WALL":
			var tx: float = float(hd.get("dashTargetX", 450.0))
			var sx: float = float(hd.get("triggerX", 85.0))
			var left_wall: bool = tx < float(hd.get("x", 0))
			var in_vspan: bool = pcy >= float(hd.get("y", 0)) - 16.0 and pcy <= float(hd.get("y", 0)) + float(hd.get("h", 180)) + 16.0
			if not bool(hz["dash_triggered"]) and in_vspan:
				if (not left_wall and px >= sx) or (left_wall and px <= sx):
					hz["dash_triggered"] = true
					AudioManager.play_sfx("trap_activate")
			if bool(hz["dash_triggered"]):
				hz["x"] = move_toward(float(hz["x"]), tx, float(hd.get("dashSpeed", 108.0)) * dt)
		elif ht == "CHASING_SAW_BLADE":
			var mode: String = str(hd.get("chaseMode", "RAIL_X"))
			var max_spd: float = float(hd.get("chaseSpeed", 92.0 if mode == "HOMING" else 124.0))
			var b_accel: float = float(hd.get("chaseAccel", 230.0 if mode == "HOMING" else 390.0))
			var in_band: bool = mode == "HOMING" or absf(pcy - hcy) <= 88.0
			if str(hz["state"]) == "DORMANT":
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
					hz["state"] = "TELEGRAPHING"
					hz["timer"] = minf(0.16, float(hd.get("telegraphDuration", 0.14)))
					AudioManager.play_sfx("blade_chase")
			elif str(hz["state"]) == "TELEGRAPHING":
				hz["spin"] = float(hz["spin"]) + 14.0 * dt
				hz["timer"] = float(hz["timer"]) - dt
				if float(hz["timer"]) <= 0.0:
					hz["state"] = "ACTIVE"
					hz["lethal"] = true
			elif str(hz["state"]) == "ACTIVE":
				hz["lethal"] = true
				if mode == "HOMING":
					var diff: Vector2 = Vector2(pcx - hcx, pcy - hcy)
					var d_dir: Vector2 = diff.normalized() if diff.length() > 1.0 else Vector2.ZERO
					hz["vx"] = move_toward(float(hz["vx"]), d_dir.x * max_spd, b_accel * dt)
					hz["vy"] = move_toward(float(hz["vy"]), d_dir.y * max_spd, b_accel * dt)
					hz["x"] = clampf(float(hz["x"]) + float(hz["vx"]) * dt, float(hd.get("chaseMinX", 18.0)), float(hd.get("chaseMaxX", 600.0)))
					hz["y"] = clampf(float(hz["y"]) + float(hz["vy"]) * dt, 26.0, 326.0)
				else:
					var goal_x: float = clampf(pcx - float(hz["w"]) * 0.5, float(hd.get("chaseMinX", 18.0)), float(hd.get("chaseMaxX", 600.0))) if in_band else float(hd.get("x", 0))
					var dir_x: float = 0.0 if absf(goal_x - float(hz["x"])) <= 3.0 else (1.0 if goal_x > float(hz["x"]) else -1.0)
					var cap_s: float = max_spd if in_band else max_spd * 0.58
					hz["vx"] = move_toward(float(hz["vx"]), dir_x * cap_s, b_accel * dt)
					hz["x"] = clampf(float(hz["x"]) + float(hz["vx"]) * dt, float(hd.get("chaseMinX", 18.0)), float(hd.get("chaseMaxX", 600.0)))
				hz["spin"] = float(hz["spin"]) + (10.0 + Vector2(float(hz["vx"]), float(hz["vy"])).length() * 0.08) * dt

		if ht != "CHASING_SPIKE_WALL" and ht != "CHASING_SAW_BLADE" and ht != "WALL_BLADE_EMERGE" and ht != "WALL_TRIDENT" and ht != "SAW_GEAR" and hd.has("triggerX") and hd.has("dashTargetX") and not bool(hz["dash_triggered"]) and on_same_haz_deck:
			var htx: float = float(hd["triggerX"])
			var hx0: float = float(hd.get("x", 0))
			var hw0: float = float(hd.get("w", 24))
			var hl_trig: bool = htx <= hx0 and px >= htx and px <= hx0 + hw0 + 48.0
			var hr_trig: bool = htx > hx0 and px <= htx and px + pw >= hx0 - 48.0
			if hl_trig or hr_trig:
				hz["dash_triggered"] = true
				AudioManager.play_sfx("trap_activate")

		if ht != "CHASING_SPIKE_WALL" and ht != "CHASING_SAW_BLADE" and ht != "WALL_BLADE_EMERGE" and ht != "WALL_TRIDENT" and ht != "SAW_GEAR" and bool(hz["dash_triggered"]) and hd.has("dashTargetX"):
			hz["x"] = move_toward(float(hz["x"]), float(hd["dashTargetX"]), float(hd.get("dashSpeed", 270.0)) * dt)

		# Track completed trap IDs for sequenced trap chains
		var hid: String = str(hz.get("id", ""))
		if hid != "" and bool(hz.get("completed_once", false)):
			completed_trap_ids[hid] = true

		# Collision test (strict visible-only hitboxes)
		if bool(hz["lethal"]) and spawn_grace <= 0.0:
			if ht == "SAW_GEAR" or ht == "CHASING_SAW_BLADE" or ht == "WALL_BLADE_EMERGE":
				if ht == "CHASING_SAW_BLADE" or BladeBehaviorSystem.is_visible_in_room(hz):
					var r: float = minf(float(hz["w"]), float(hz["h"])) * 0.5 - 2.0
					var cx_b: float = float(hz["x"]) + float(hz["w"]) * 0.5
					var cy_b: float = float(hz["y"]) + float(hz["h"]) * 0.5
					var near_x: float = clampf(cx_b, px + 3.0, px + pw - 3.0)
					var near_y: float = clampf(cy_b, py + 3.0, py + ph - 3.0)
					if Vector2(cx_b - near_x, cy_b - near_y).length_squared() < r * r:
						_kill_player("SHREDDED BY SURPRISE BLADE!" if ht == "WALL_BLADE_EMERGE" else "SHREDDED BY CUTTING BLADE!")
						return
			elif ht == "WALL_TRIDENT":
				var tr_rect: Rect2 = SurpriseTrapHelper.get_wall_trident_hitbox(hz)
				if tr_rect.size.x > 0.0 and _aabb(px + 3.0, py + 3.0, pw - 6.0, ph - 5.0, tr_rect.position.x, tr_rect.position.y, tr_rect.size.x, tr_rect.size.y):
					_kill_player("IMPALED BY WALL TRIDENT!")
					return
			else:
				if _aabb(px + 3.0, py + 3.0, pw - 6.0, ph - 5.0, float(hz["x"]) + 2.0, float(hz["y"]) + 2.0, maxf(4.0, float(hz["w"]) - 4.0), maxf(4.0, float(hz["h"]) - 4.0)):
					_kill_player("HIT BY TRAP SPIKES!")
					return

	# 7. Sequential Door Appearance System (at most 1 visible door; fake doors advance, genuine door triggers entry animation)
	var door_evt: Dictionary = door_seq.step(px, py, pw, ph, dt)
	var dev_type: String = str(door_evt.get("event", ""))
	if dev_type == "DOOR_APPEARED":
		var dr_a: Rect2 = door_seq.get_active_door_rect()
		_spawn_door_burst(dr_a.get_center().x, dr_a.get_center().y, UITheme.ACCENT_YELLOW, UITheme.ACCENT_CYAN)
		AudioManager.play_sfx("door_appear")
	elif dev_type == "FAKE_VANISH":
		var dr_v: Rect2 = door_seq.get_active_door_rect()
		_spawn_door_burst(dr_v.get_center().x, dr_v.get_center().y, UITheme.ACCENT_CYAN, UITheme.TEXT_MAIN)
		AudioManager.play_sfx("door_vanish")
	elif dev_type == "FAKE_TRAP":
		var dr_t: Rect2 = door_seq.get_active_door_rect()
		_spawn_door_burst(dr_t.get_center().x, dr_t.get_center().y, UITheme.ACCENT_CORAL, UITheme.ACCENT_YELLOW)
		AudioManager.play_sfx("door_vanish")
		_wake_linked_trap(str(door_evt.get("linkedTrapId", "")))
	elif dev_type == "DOOR_DODGED":
		AudioManager.play_sfx("trap_activate")
	elif dev_type == "GENUINE_TOUCH":
		_start_door_entry_sequence()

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

func _get_world_and_level_nums() -> Vector2i:
	var n: int = int(level_def.get("number", 1))
	var w_num: int = clampi(int((n - 1) / 10) + 1, 1, 10)
	var l_num: int = ((n - 1) % 10) + 1
	return Vector2i(w_num, l_num)

func _complete_level() -> void:
	if is_level_cleared or is_dead:
		return
	is_level_cleared = true
	_clear_touches()
	AudioManager.play_sfx("level_complete")
	var next_id: String = ProgressManager.record_level_completed(ProgressManager.current_level_id, fragment_collected)
	clear_title.text = "✓  DOOR %s CLEARED" % str(level_def.get("ruleCardText", "1-1"))
	clear_subtitle.text = "All 100 doors completed" if next_id == "" else "Next door unlocked"
	next_btn.visible = next_id != ""
	modal_dimmer.visible = true
	clear_panel.visible = true

func _set_paused(p: bool) -> void:
	if is_level_cleared or is_entering_door:
		return
	is_paused_room = p
	is_settings_open = false
	settings_panel.visible = false
	pause_panel.visible = p
	modal_dimmer.visible = p
	if p:
		_clear_touches()
		var wl: Vector2i = _get_world_and_level_nums()
		pause_subtitle.text = "WORLD %d  -  LEVEL %d" % [wl.x, wl.y]

func _rebuild_pause_settings() -> void:
	for child in settings_content.get_children():
		child.queue_free()
	SettingsPanelBuilder.build_settings_content(
		settings_content,
		_rebuild_pause_settings,
		false,
		false,
		func(): pass,
		func():
			if _control_editor != null:
				_control_editor.open_with_current_settings(),
		func():
			_on_close_pause_settings_pressed()
	)

func _on_pause_settings_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	is_settings_open = true
	pause_panel.visible = false
	_rebuild_pause_settings()
	settings_panel.visible = true
	modal_dimmer.visible = true

func _on_close_pause_settings_pressed() -> void:
	AudioManager.play_sfx("ui_back")
	is_settings_open = false
	settings_panel.visible = false
	pause_panel.visible = true
	modal_dimmer.visible = true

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

func _on_next_level_pressed() -> void:
	AudioManager.play_sfx("ui_click")
	var nxt: String = LevelDatabase.get_next_level_id(ProgressManager.current_level_id)
	if nxt != "":
		_load_room(nxt)
	else:
		_go_main_menu()

func _draw() -> void:
	var vp: Vector2 = _get_viewport_size()
	var bg_top: Color = Color(str(world_palette.get("bgTop", "#06152B")))
	var bg_bot: Color = Color(str(world_palette.get("bgBottom", "#11375B")))
	var tile_fill: Color = Color(str(world_palette.get("tilePrimary", "#103454")))
	var tile_border: Color = Color(str(world_palette.get("tileBorder", "#1D4E76")))

	# 1. Full-screen Deep Twilight Navy Atmospheric Sky (ZERO purple)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var band_count: int = 12
	for b in range(band_count):
		var t: float = float(b) / float(band_count - 1)
		var y0: float = (float(b) / float(band_count)) * vp.y
		var bh: float = vp.y / float(band_count) + 2.0
		draw_rect(Rect2(0.0, y0, vp.x, bh), bg_top.lerp(bg_bot, t))

	var room_scale: float = minf(vp.x / ROOM_W, vp.y / ROOM_H)
	var drawn_w: float = ROOM_W * room_scale
	var drawn_h: float = ROOM_H * room_scale
	var room_origin := Vector2((vp.x - drawn_w) * 0.5, (vp.y - drawn_h) * 0.5)

	# Seamless ultra-wide wing extensions
	if room_origin.x > 1.0:
		draw_rect(Rect2(0.0, 0.0, room_origin.x, vp.y), tile_fill.darkened(0.28))
		draw_rect(Rect2(room_origin.x - 1.5, 0.0, 1.5, vp.y), tile_border)
		var rx_wing: float = room_origin.x + drawn_w
		draw_rect(Rect2(rx_wing, 0.0, vp.x - rx_wing, vp.y), tile_fill.darkened(0.28))
		draw_rect(Rect2(rx_wing, 0.0, 1.5, vp.y), tile_border)

	# 2. Render 640x360 Logical Gameplay Room Scaled Crisp & Centered
	draw_set_transform(room_origin, 0.0, Vector2(room_scale, room_scale))

	var accent_col: Color = Color(str(world_palette.get("accent", "#20DDF5")))
	var cap_top_col: Color = Color(str(world_palette.get("capTop", "#78E83E")))
	var cap_sub_col: Color = cap_top_col.darkened(0.32)
	draw_rect(Rect2(16.0, 16.0, ROOM_W - 32.0, ROOM_H - 32.0), Color(0.030, 0.095, 0.175, 0.24))

	# Reference twilight castle skyline + hanging chains + ambient torches (calm, non-distracting)
	draw_circle(Vector2(506.0, 78.0), 48.0, Color(accent_col.r, accent_col.g, accent_col.b, 0.06))
	draw_circle(Vector2(506.0, 78.0), 26.0, Color(0.76, 0.94, 1.0, 0.11))
	var bg_sil := bg_top.lightened(0.08)
	bg_sil.a = 0.44
	draw_rect(Rect2(44.0, 206.0, 62.0, 138.0), bg_sil)
	draw_rect(Rect2(56.0, 188.0, 22.0, 18.0), bg_sil)
	draw_rect(Rect2(154.0, 232.0, 86.0, 112.0), bg_sil)
	draw_rect(Rect2(332.0, 192.0, 74.0, 152.0), bg_sil)
	draw_rect(Rect2(478.0, 214.0, 96.0, 130.0), bg_sil)
	# Subtle atmospheric pixel torches on far left/right walls (warm coral-gold flame flicker)
	var flicker: float = sin(elapsed_time * 9.0) * 1.2 if not SettingsManager.reduced_motion else 0.0
	for torch_pt in [Vector2(28.0, 118.0), Vector2(612.0, 118.0)]:
		draw_rect(Rect2(torch_pt.x - 2.0, torch_pt.y, 4.0, 10.0), Color("#1C3B57"))
		draw_circle(Vector2(torch_pt.x, torch_pt.y - 3.0), 11.0 + flicker, Color(1.0, 0.65, 0.18, 0.12))
		draw_rect(Rect2(torch_pt.x - 3.0, torch_pt.y - 7.0 - flicker * 0.5, 6.0, 7.0), UITheme.ACCENT_CORAL)
		draw_rect(Rect2(torch_pt.x - 1.5, torch_pt.y - 5.0, 3.0, 4.0), UITheme.ACCENT_YELLOW)

	# Teleport Pads
	for tp in teleport_pads:
		var tx: float = float(tp["x"])
		var ty: float = float(tp["y"])
		var tw: float = float(tp["w"])
		var th: float = float(tp["h"])
		var beam_col := Color(UITheme.DANGER.r, UITheme.DANGER.g, UITheme.DANGER.b, 0.22) if bool(tp["is_fake"]) else Color(UITheme.ACCENT_CYAN.r, UITheme.ACCENT_CYAN.g, UITheme.ACCENT_CYAN.b, 0.22)
		var rim_c: Color = UITheme.DANGER if bool(tp["is_fake"]) else UITheme.ACCENT_CYAN
		draw_rect(Rect2(tx + 2.0, ty - 14.0, tw - 4.0, th + 10.0), beam_col)
		draw_rect(Rect2(tx, ty + th - 4.0, tw, 4.0), rim_c)

	# Platforms — Neighbor-aware seamless terrain (zero borders around touching blocks, zero dormant trap hints!)
	var shade_bot: Color = tile_fill.darkened(0.28)
	var edge_hi: Color = tile_fill.lightened(0.08)
	var edge_lo: Color = tile_fill.darkened(0.18)
	var mortar_col: Color = tile_fill.darkened(0.16)

	for plat in platforms:
		if not bool(plat["solid"]):
			continue
		var shake_x: float = roundf(sin(elapsed_time * 55.0) * 2.0) if str(plat["crumble_state"]) == "SHAKING" else 0.0
		var rx: float = roundf(float(plat["x"])) + shake_x
		var ry: float = roundf(float(plat["y"]))
		var rw: float = float(plat["w"])
		var rh: float = float(plat["h"])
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
		var surf: String = str(plat["def"].get("surfaceType", "NORMAL"))

		if surf == "BOUNCE_PAD":
			draw_rect(Rect2(rx, ry, rw, 3.0), UITheme.ACCENT_LIME)
			draw_rect(Rect2(rx + 4.0, ry - 2.0, rw - 8.0, 2.0), Color(UITheme.ACCENT_LIME.r, UITheme.ACCENT_LIME.g, UITheme.ACCENT_LIME.b, 0.78))
		elif surf == "ICE_SLIPPERY":
			draw_rect(Rect2(rx, ry, rw, 2.5), UITheme.ACCENT_CYAN)
			draw_rect(Rect2(rx + 3.0, ry + 5.0, maxf(0.0, rw - 6.0), 1.5), Color(UITheme.ACCENT_CYAN.r, UITheme.ACCENT_CYAN.g, UITheme.ACCENT_CYAN.b, 0.35))
		else:
			var is_joinable: bool = str(plat["crumble_state"]) == "STABLE"
			var has_top: bool = is_joinable and _has_normal_neighbor(plat, "top")
			var has_bot: bool = is_joinable and _has_normal_neighbor(plat, "bottom")
			var has_left: bool = is_joinable and _has_normal_neighbor(plat, "left")
			var has_right: bool = is_joinable and _has_normal_neighbor(plat, "right")

			if rw >= 20.0 and rh >= 14.0:
				var gx_start: float = ceilf((rx + 4.0) / 32.0) * 32.0
				var gy_start: float = ceilf((ry + 6.0) / 20.0) * 20.0
				var gx: float = gx_start
				while gx <= rx + rw - 10.0:
					var gy: float = gy_start
					while gy <= ry + rh - 6.0:
						var stagger: float = 12.0 if (int(gy / 20.0) % 2 == 1) else 0.0
						var bx_p: float = gx + stagger
						if bx_p >= rx + 3.0 and bx_p + 6.0 <= rx + rw - 3.0:
							draw_rect(Rect2(bx_p, gy, 6.0, 2.0), mortar_col)
						gy += 20.0
					gx += 32.0

			if not has_top and ry > 18.0:
				draw_rect(Rect2(rx, ry, rw, 2.5), cap_top_col)
				if rh >= 9.0:
					draw_rect(Rect2(rx, ry + 2.5, rw, 1.5), cap_sub_col)
					var tx_g: float = ceilf((rx + 2.0) / 16.0) * 16.0
					while tx_g <= rx + rw - 6.0:
						if int(tx_g / 16.0) % 2 == 0:
							draw_rect(Rect2(tx_g, ry + 4.0, 4.0, 2.0), cap_sub_col)
						tx_g += 16.0
			if not has_bot and ry + rh < 350.0:
				draw_rect(Rect2(rx, ry + rh - 2.0, rw, 2.0), shade_bot)
			if not has_left and rx > 2.0:
				draw_rect(Rect2(rx, ry, 1.0, rh), edge_hi)
			if not has_right and rx + rw < 638.0:
				draw_rect(Rect2(rx + rw - 1.0, ry, 1.0, rh), edge_lo)

		if bool(plat["is_dangerous"]):
			_draw_danger_floor_spikes(rx + 4.0, ry - 10.0, rw - 8.0, 10.0)

	# Optional World Fragment (cyan + lime diamond)
	if not fragment_collected and fragment_pos.x > 0.0:
		var fy: float = fragment_pos.y + (sin(elapsed_time * 3.8) * 2.0 if not SettingsManager.reduced_motion else 0.0)
		draw_rect(Rect2(fragment_pos.x - 6.0, fy - 6.0, 12.0, 12.0), UITheme.ACCENT_CYAN, false, 1.5)
		draw_rect(Rect2(fragment_pos.x - 3.0, fy - 3.0, 6.0, 6.0), UITheme.ACCENT_LIME)

	# Active Sequential Door (AT MOST ONE visible door at any moment — fake & genuine 100% identical!)
	door_seq.draw_active_door(self, elapsed_time)

	# Hazards (dormant traps completely hidden — zero warning lines!)
	for hz in hazards:
		var ht: String = str(hz["type"])
		var hx: float = roundf(float(hz["x"]))
		var hy: float = roundf(float(hz["y"]))
		var hw: float = float(hz["w"])
		var hh: float = float(hz["h"])

		if ht == "POPUP_SPIKES":
			var st_p: String = str(hz["state"])
			if st_p == "DORMANT" or st_p == "DELAYED":
				continue
			elif st_p == "TELEGRAPHING":
				var sx_t: float = hx + 2.0
				while sx_t <= hx + hw - 10.0:
					draw_rect(Rect2(sx_t + 2.0, hy + hh - 5.0, 6.0, 4.0), UITheme.DANGER)
					sx_t += 12.0
				continue
			else:
				_draw_danger_floor_spikes(hx, hy, hw, hh)
				continue

		if ht == "WALL_BLADE_EMERGE" or ht == "SAW_GEAR":
			BladeBehaviorSystem.draw_blade(self, hz)
			continue
		if ht == "WALL_TRIDENT":
			SurpriseTrapHelper.draw_wall_trident(self, hz)
			continue

		if ht == "CHASING_SAW_BLADE" and str(hz["state"]) == "DORMANT" and bool(hz["def"].get("hiddenUntilTrigger", false)):
			continue

		if ht == "CHASING_SAW_BLADE":
			BladeBehaviorSystem.draw_blade(self, hz)
		elif ht == "FALLING_CEILING_SPIKE":
			_draw_danger_ceiling_spikes(hx, hy, hw, hh)
		elif ht == "CHASING_SPIKE_WALL":
			draw_rect(Rect2(hx, hy, hw, hh), Color("#151F27"))
			draw_rect(Rect2(hx, hy, 2.0, hh), UITheme.DANGER)
			draw_rect(Rect2(hx + hw - 2.0, hy, 2.0, hh), UITheme.DANGER)
		else:
			_draw_danger_floor_spikes(hx, hy, hw, hh)

	# Player Character (with smooth inward scale & fade during final door entry animation!)
	if not is_dead and player_visual_alpha > 0.02:
		if is_entering_door:
			var sc_p: float = player_visual_scale
			var draw_ox: float = roundf(px) + pw * (1.0 - sc_p) * 0.5
			var draw_oy: float = roundf(py) + ph * (1.0 - sc_p)
			draw_set_transform(room_origin + Vector2(draw_ox, draw_oy) * room_scale, 0.0, Vector2(room_scale * sc_p, room_scale * sc_p))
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
			# Restore logical room transform
			draw_set_transform(room_origin, 0.0, Vector2(room_scale, room_scale))
			# Draw doorway frame overlay ABOVE the entering character so player visibly passes inside!
			door_seq.draw_active_door_overlay(self)
		else:
			CharacterSpriteDrawer.draw_character(
				self,
				ProgressManager.selected_character_id,
				roundf(px),
				roundf(py),
				pw,
				ph,
				facing,
				elapsed_time,
				absf(pvx) > 15.0,
				on_ground
			)

	# Particles
	for pt in particles:
		draw_rect(Rect2(float(pt["x"]) - 2.0, float(pt["y"]) - 2.0, 4.0, 4.0), pt["color"])

	# Crisp navy transition veil
	if transition_alpha > 0.0:
		draw_rect(Rect2(0, 0, ROOM_W, ROOM_H), Color(UITheme.BG_PRIMARY.r, UITheme.BG_PRIMARY.g, UITheme.BG_PRIMARY.b, transition_alpha))

	# 3. Viewport Screen Space (1920x1080+) — Reference Gameplay HUD & Customizable Circular Touch Controls
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	if SettingsManager.touch_controls_visible and not is_entering_door:
		var pad_opacity: float = SettingsManager.button_opacity
		_draw_touch_control_pad(rect_left, "LEFT", touch_left, pad_opacity)
		_draw_touch_control_pad(rect_right, "RIGHT", touch_right, pad_opacity)
		_draw_touch_control_pad(rect_jump, "JUMP", touch_jump, pad_opacity)
	_draw_pause_hud_button(rect_pause, pause_pressed_visual)

	# Exact Reference Top-Left Badge: "WORLD X - LEVEL Y" (ZERO key counters!)
	var v_ratio: float = vp.y / 1080.0
	var fsize: int = maxi(18, int(round(22.0 * v_ratio)))
	var hud_font: Font = UITheme.font_bold()
	var wl: Vector2i = _get_world_and_level_nums()
	var world_lvl_txt: String = "WORLD %d - LEVEL %d" % [wl.x, wl.y]
	var badge_rect := Rect2(stage_badge_pos, stage_badge_size)
	if _sb_stage_badge != null:
		draw_style_box(_sb_stage_badge, badge_rect)
	draw_string(hud_font, Vector2(badge_rect.position.x + 20.0 * v_ratio, badge_rect.position.y + badge_rect.size.y * 0.67), world_lvl_txt, HORIZONTAL_ALIGNMENT_LEFT, badge_rect.size.x - 32.0 * v_ratio, fsize, UITheme.TEXT_MAIN)

	# Brief crisp death toast (zero key text)
	if is_dead and death_reason != "":
		var tfsize: int = maxi(17, fsize - 2)
		var tw_est: float = clampf(float(death_reason.length()) * float(tfsize) * 0.56 + 44.0, 280.0, vp.x * 0.48)
		var th_est: float = 46.0 * v_ratio
		var toast_rect := Rect2((vp.x - tw_est) * 0.5, stage_badge_pos.y + 4.0 * v_ratio, tw_est, th_est)
		if _sb_toast != null:
			draw_style_box(_sb_toast, toast_rect)
		draw_string(UITheme.font_semibold(), Vector2(toast_rect.position.x + 16.0, toast_rect.position.y + toast_rect.size.y * 0.67), death_reason, HORIZONTAL_ALIGNMENT_CENTER, toast_rect.size.x - 32.0, tfsize, UITheme.TEXT_MAIN)

func _draw_danger_floor_spikes(hx: float, hy: float, hw: float, hh: float) -> void:
	var sx: float = hx + 1.0
	while sx <= hx + hw - 9.0:
		draw_rect(Rect2(sx, hy + hh - 3.0, 10.0, 3.0), Color("#C94747"))
		draw_rect(Rect2(sx + 1.0, hy + hh - 7.0, 8.0, 4.0), UITheme.DANGER)
		draw_rect(Rect2(sx + 2.0, hy + hh - 10.0, 6.0, 3.0), UITheme.DANGER)
		draw_rect(Rect2(sx + 3.0, hy + hh - 13.0, 4.0, 3.0), Color("#FFD0CC"))
		sx += 12.0

func _draw_danger_ceiling_spikes(hx: float, hy: float, hw: float, hh: float) -> void:
	var sx: float = hx + 1.0
	while sx <= hx + hw - 9.0:
		draw_rect(Rect2(sx, hy, 10.0, 3.0), Color("#C94747"))
		draw_rect(Rect2(sx + 1.0, hy + 3.0, 8.0, 4.0), UITheme.DANGER)
		draw_rect(Rect2(sx + 2.0, hy + 7.0, 6.0, 3.0), UITheme.DANGER)
		draw_rect(Rect2(sx + 3.0, hy + 10.0, 4.0, minf(hh - 10.0, 4.0)), Color("#FFD0CC"))
		sx += 12.0

func _draw_touch_control_pad(r: Rect2, kind: String, active: bool, opacity: float) -> void:
	# Reference circular translucent buttons with bold arrow glyphs & live player opacity
	var c: Vector2 = r.get_center()
	var rad: float = minf(r.size.x, r.size.y) * 0.5
	var op: float = clampf(opacity, 0.35, 1.0)
	var fill_col := Color(0.125, 0.867, 0.961, clampf(0.42 * op + 0.14, 0.25, 0.72)) if active else Color(0.055, 0.165, 0.285, 0.48 * op)
	var rim_col: Color = UITheme.ACCENT_CYAN if active else Color(0.84, 0.93, 1.0, 0.56 * op)
	draw_circle(c, rad, fill_col)
	draw_arc(c, rad, 0.0, TAU, 40, rim_col, 2.8 if active else 2.2, true)

	var icon_col: Color = UITheme.TEXT_MAIN if active else Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, clampf(op * 0.95, 0.38, 0.95))
	var sz: float = rad * 0.44
	var stroke_w: float = maxf(3.5, sz * 0.24)

	if kind == "LEFT":
		draw_line(Vector2(c.x + sz * 0.65, c.y), Vector2(c.x - sz * 0.52, c.y), icon_col, stroke_w, true)
		draw_polyline(PackedVector2Array([
			Vector2(c.x - sz * 0.04, c.y - sz * 0.58),
			Vector2(c.x - sz * 0.64, c.y),
			Vector2(c.x - sz * 0.04, c.y + sz * 0.58)
		]), icon_col, stroke_w, true)
	elif kind == "RIGHT":
		draw_line(Vector2(c.x - sz * 0.65, c.y), Vector2(c.x + sz * 0.52, c.y), icon_col, stroke_w, true)
		draw_polyline(PackedVector2Array([
			Vector2(c.x + sz * 0.04, c.y - sz * 0.58),
			Vector2(c.x + sz * 0.64, c.y),
			Vector2(c.x + sz * 0.04, c.y + sz * 0.58)
		]), icon_col, stroke_w, true)
	else:
		draw_line(Vector2(c.x, c.y + sz * 0.65), Vector2(c.x, c.y - sz * 0.52), icon_col, stroke_w, true)
		draw_polyline(PackedVector2Array([
			Vector2(c.x - sz * 0.58, c.y - sz * 0.04),
			Vector2(c.x, c.y - sz * 0.64),
			Vector2(c.x + sz * 0.58, c.y - sz * 0.04)
		]), icon_col, stroke_w, true)

func _draw_pause_hud_button(r: Rect2, active: bool) -> void:
	var sb: StyleBoxFlat = _sb_pause_active if active else _sb_pause_idle
	if sb != null:
		draw_style_box(sb, r)
	var bar_col: Color = UITheme.ACCENT_CYAN if active else Color(UITheme.TEXT_MAIN.r, UITheme.TEXT_MAIN.g, UITheme.TEXT_MAIN.b, 0.90)
	var bar_w: float = maxf(5.0, r.size.x * 0.10)
	var bar_h: float = r.size.y * 0.36
	var cy: float = r.position.y + (r.size.y - bar_h) * 0.5
	var cx: float = r.position.x + r.size.x * 0.5
	draw_rect(Rect2(cx - bar_w * 1.45, cy, bar_w, bar_h), bar_col)
	draw_rect(Rect2(cx + bar_w * 0.45, cy, bar_w, bar_h), bar_col)
