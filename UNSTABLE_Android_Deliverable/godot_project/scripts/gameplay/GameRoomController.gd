extends Node2D

## Complete Native Godot 4.3+ Android Game Engine for UNSTABLE.
## Runs all 100 levels from res://data/levels_100.json with 16:9 (1920x1080) landscape
## full-screen scaling, zero black-bar framing on wide phones, dark-purple pixel art,
## zero pre-activation collapsing-block hints, zero dark spike warning lines,
## cutting blades, teleport pads, multi-touch controls, and Android safe areas.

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

# Room runtime entities
var platforms: Array[Dictionary] = []
var switches: Array[Dictionary] = []
var hazards: Array[Dictionary] = []
var fake_doors: Array[Dictionary] = []
var teleport_pads: Array[Dictionary] = []
var chaos_events: Array[Dictionary] = []
var door: Dictionary = {}
var fragment_pos: Vector2 = Vector2(-999, -999)
var fragment_collected: bool = false
var particles: Array[Dictionary] = []
var chaos_bridges_spawned: bool = false
var chaos_shifted: bool = false
var teleport_cooldown: float = 0.0
var persisted_level_id: String = ""
var persisted_key_ids: Array[String] = []

# Multi-touch Android finger tracking (supports simultaneous move + jump)
var touch_fingers: Dictionary = {} # finger_id -> "left" | "right" | "jump" | "restart"
var touch_left: bool = false
var touch_right: bool = false
var touch_jump: bool = false
var prev_jump_held: bool = false
var jump_just_pressed_q: bool = false
var jump_just_released_q: bool = false
var restart_flash_timer: float = 0.0

# Touch button screen rects (computed dynamically in full viewport pixel coordinates with safe-area margins)
var rect_left: Rect2 = Rect2(44, 900, 174, 136)
var rect_right: Rect2 = Rect2(246, 900, 174, 136)
var rect_jump: Rect2 = Rect2(1504, 900, 192, 136)
var rect_restart: Rect2 = Rect2(1732, 910, 132, 120)
var rect_pause: Rect2 = Rect2(1660, 26, 96, 84)
var rect_exit: Rect2 = Rect2(1776, 26, 96, 84)
var stage_badge_pos: Vector2 = Vector2(44, 26)
var stage_badge_size: Vector2 = Vector2(276, 72)

# Overlay UI
@onready var overlay_layer: CanvasLayer = $OverlayLayer
@onready var pause_panel: PanelContainer = $OverlayLayer/PauseOverlay
@onready var clear_panel: PanelContainer = $OverlayLayer/ClearOverlay
@onready var clear_title: Label = $OverlayLayer/ClearOverlay/VBox/TitleLabel
@onready var next_btn: Button = $OverlayLayer/ClearOverlay/VBox/NextButton

func _ready() -> void:
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
	get_window().mode = Window.MODE_FULLSCREEN
	get_tree().auto_accept_quit = false
	_style_overlays()
	_apply_safe_area_controls()
	get_tree().root.size_changed.connect(_apply_safe_area_controls)
	_load_room(ProgressManager.current_level_id)

func _notification(what: int) -> void:
	match what:
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT:
			_clear_touches()
			if not is_level_cleared:
				_set_paused(true)
			ProgressManager._commit_to_save()
		NOTIFICATION_APPLICATION_RESUMED:
			DisplayServer.screen_set_orientation(DisplayServer.SCREEN_SENSOR_LANDSCAPE)
			get_window().mode = Window.MODE_FULLSCREEN
			_apply_safe_area_controls()
		NOTIFICATION_WM_GO_BACK_REQUEST:
			if is_level_cleared:
				_go_main_menu()
			else:
				_set_paused(not is_paused_room)

func _style_overlays() -> void:
	var panel_sb := StyleBoxFlat.new()
	panel_sb.bg_color = Color("#160A29")
	panel_sb.border_color = Color("#9359E8")
	panel_sb.set_border_width_all(6)
	panel_sb.set_content_margin_all(32)
	pause_panel.add_theme_stylebox_override("panel", panel_sb)
	clear_panel.add_theme_stylebox_override("panel", panel_sb)

	var btn_norm := StyleBoxFlat.new()
	btn_norm.bg_color = Color("#FACC15")
	btn_norm.border_color = Color("#E879F9")
	btn_norm.set_border_width_all(4)
	btn_norm.set_content_margin_all(14)

	var btn_hover := btn_norm.duplicate() as StyleBoxFlat
	btn_hover.bg_color = Color("#FDE047")

	for overlay: PanelContainer in [pause_panel, clear_panel]:
		var vbox: Node = overlay.get_node_or_null("VBox")
		if vbox == null:
			continue
		for child in vbox.get_children():
			if child is Button:
				var b: Button = child
				b.add_theme_stylebox_override("normal", btn_norm)
				b.add_theme_stylebox_override("hover", btn_hover)
				b.add_theme_stylebox_override("pressed", btn_hover)
				b.add_theme_color_override("font_color", Color("#160A29"))
				b.add_theme_color_override("font_hover_color", Color("#160A29"))
				b.add_theme_color_override("font_pressed_color", Color("#160A29"))
			elif child is Label:
				(child as Label).add_theme_color_override("font_color", Color("#F5F3FF"))

func _get_viewport_size() -> Vector2:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return Vector2(1920.0, 1080.0)
	return vp

func _apply_safe_area_controls() -> void:
	var vp: Vector2 = _get_viewport_size()
	var pad_l: float = 42.0
	var pad_r: float = 42.0
	var pad_t: float = 24.0
	var pad_b: float = 34.0

	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var scr: Vector2i = DisplayServer.screen_get_size()
	if scr.x > 0 and scr.y > 0:
		pad_l = maxf(36.0, (float(safe_rect.position.x) / float(scr.x)) * vp.x)
		pad_r = maxf(36.0, (float(scr.x - safe_rect.end.x) / float(scr.x)) * vp.x)
		pad_t = maxf(22.0, (float(safe_rect.position.y) / float(scr.y)) * vp.y)
		pad_b = maxf(30.0, (float(scr.y - safe_rect.end.y) / float(scr.y)) * vp.y)

	var scale_k: float = clampf(SettingsManager.control_scale, 0.85, 1.25) * (vp.y / 1080.0)
	var btn_w: float = 176.0 * scale_k
	var btn_h: float = 136.0 * scale_k
	var gap: float = 26.0 * scale_k
	var rst_w: float = 132.0 * scale_k
	var y_bot: float = vp.y - pad_b - btn_h

	if SettingsManager.swap_controls:
		rect_jump = Rect2(pad_l, y_bot, btn_w + 18.0 * scale_k, btn_h)
		rect_restart = Rect2(pad_l + btn_w + 18.0 * scale_k + gap, y_bot + 8.0 * scale_k, rst_w, btn_h - 14.0 * scale_k)
		rect_right = Rect2(vp.x - pad_r - btn_w, y_bot, btn_w, btn_h)
		rect_left = Rect2(vp.x - pad_r - btn_w * 2.0 - gap, y_bot, btn_w, btn_h)
	else:
		rect_left = Rect2(pad_l, y_bot, btn_w, btn_h)
		rect_right = Rect2(pad_l + btn_w + gap, y_bot, btn_w, btn_h)
		rect_restart = Rect2(vp.x - pad_r - rst_w, y_bot + 8.0 * scale_k, rst_w, btn_h - 14.0 * scale_k)
		rect_jump = Rect2(vp.x - pad_r - rst_w - gap - (btn_w + 18.0 * scale_k), y_bot, btn_w + 18.0 * scale_k, btn_h)

	var top_btn_w: float = 98.0 * (vp.y / 1080.0)
	var top_btn_h: float = 82.0 * (vp.y / 1080.0)
	rect_exit = Rect2(vp.x - pad_r - top_btn_w, pad_t, top_btn_w, top_btn_h)
	rect_pause = Rect2(vp.x - pad_r - top_btn_w * 2.0 - 18.0, pad_t, top_btn_w, top_btn_h)

	stage_badge_pos = Vector2(pad_l, pad_t)
	stage_badge_size = Vector2(270.0 * (vp.y / 1080.0), 72.0 * (vp.y / 1080.0))

func _load_room(level_id: String, preserve_collected_keys: bool = false) -> void:
	if not preserve_collected_keys or level_id != persisted_level_id:
		persisted_level_id = level_id
		persisted_key_ids.clear()
	ProgressManager.current_level_id = level_id
	level_def = LevelDatabase.get_level_by_id(level_id)
	world_palette = _find_world_palette(str(level_def.get("worldId", "world_01")))
	elapsed_time = 0.0
	is_paused_room = false
	is_level_cleared = false
	transition_alpha = 1.0
	chaos_bridges_spawned = false
	chaos_shifted = false
	teleport_cooldown = 0.0
	_clear_touches()
	pause_panel.visible = false
	clear_panel.visible = false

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

	# Switches (including RELOCATING, MOVING_KEY, and death-persisted keys for current attempt session)
	switches.clear()
	for sw in level_def.get("switches", []):
		var sd: Dictionary = sw
		var sid: String = str(sd.get("id", ""))
		var already_collected: bool = preserve_collected_keys and sid != "" and (sid in persisted_key_ids)
		switches.append({
			"def": sd,
			"x": float(sd.get("x", 0)),
			"y": float(sd.get("y", 0)),
			"w": float(sd.get("w", 24)),
			"h": float(sd.get("h", 10)),
			"activated": already_collected,
			"relocated": already_collected,
			"timer": 0.0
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

	# Chaos Events (e.g., SPAWN_SAFETY_BRIDGE)
	chaos_events.clear()
	for ev in level_def.get("chaosEvents", []):
		var ed: Dictionary = ev
		chaos_events.append({
			"def": ed,
			"triggered": false
		})

	# Hazards (Spikes, Ceiling Spikes, Saws, Chasing Cutting Blades, Surprise Wall Blades & Tridents)
	hazards.clear()
	for hz in level_def.get("hazards", []):
		var hd: Dictionary = hz
		var htype: String = str(hd.get("type", "STATIC_SPIKES"))
		var initially_dormant: bool = (
			htype == "POPUP_SPIKES"
			or htype == "FALLING_CEILING_SPIKE"
			or htype == "CHASING_SAW_BLADE"
			or htype == "WALL_BLADE_EMERGE"
			or htype == "WALL_TRIDENT"
		)
		var is_lethal_start: bool = (not initially_dormant) or (htype == "CHASING_SAW_BLADE" and not bool(hd.get("hiddenUntilTrigger", false)))
		hazards.append({
			"def": hd,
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
			"lethal": is_lethal_start,
			"dash_triggered": false
		})

	# Fake Decoy Doors
	fake_doors.clear()
	for fd in level_def.get("fakeDoors", []):
		var fdict: Dictionary = fd
		fake_doors.append({
			"x": float(fdict.get("x", 0)),
			"y": float(fdict.get("y", 0)),
			"w": float(fdict.get("w", 28)),
			"h": float(fdict.get("h", 38)),
			"trap": str(fdict.get("trapType", "SPIKE_AMBUSH")),
			"triggered": false
		})

	# Exit Door (always requires 2 keys across all levels; unlocks immediately if both keys persisted)
	var dd: Dictionary = level_def.get("door", {})
	var req_sym: int = 2
	door = {
		"def": dd,
		"x": float(dd.get("x", 560)),
		"y": float(dd.get("y", 260)),
		"w": float(dd.get("w", 28)),
		"h": float(dd.get("h", 38)),
		"required": req_sym,
		"open": _count_activated_switches() >= req_sym,
		"dodged": false
	}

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
		"bgTop": "#2E1A4D",
		"bgBottom": "#3D2266",
		"tilePrimary": "#0B0813",
		"tileBorder": "#9359E8",
		"accent": "#FACC15"
	}

func _clear_touches() -> void:
	touch_fingers.clear()
	touch_left = false
	touch_right = false
	touch_jump = false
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

func _hit_touch_action(vp_pos: Vector2) -> String:
	if rect_left.has_point(vp_pos):
		return "left"
	if rect_right.has_point(vp_pos):
		return "right"
	if rect_jump.has_point(vp_pos):
		return "jump"
	if rect_restart.has_point(vp_pos):
		return "restart"
	if rect_pause.has_point(vp_pos):
		return "pause"
	if rect_exit.has_point(vp_pos):
		return "exit"
	return ""

func _trigger_manual_reset() -> void:
	restart_flash_timer = 0.16
	AudioManager.play_sfx("switch")
	_load_room(ProgressManager.current_level_id, false)

func _input(event: InputEvent) -> void:
	if is_paused_room or is_level_cleared:
		if not is_level_cleared:
			if event.is_action_pressed("pause"):
				_set_paused(false)
			elif event.is_action_pressed("restart"):
				_trigger_manual_reset()
		return

	if event is InputEventScreenTouch:
		var ev: InputEventScreenTouch = event
		if ev.pressed:
			var act: String = _hit_touch_action(ev.position)
			if act == "restart":
				_trigger_manual_reset()
				return
			elif act == "pause":
				_set_paused(true)
				return
			elif act == "exit":
				_go_main_menu()
				return
			elif act != "":
				touch_fingers[ev.index] = act
		else:
			touch_fingers.erase(ev.index)
		_recompute_touch_flags()
	elif event is InputEventScreenDrag:
		var evd: InputEventScreenDrag = event
		var act: String = _hit_touch_action(evd.position)
		if act == "left" or act == "right" or act == "jump":
			touch_fingers[evd.index] = act
		else:
			touch_fingers.erase(evd.index)
		_recompute_touch_flags()
	elif event.is_action_pressed("restart"):
		_trigger_manual_reset()
	elif event.is_action_pressed("pause"):
		_set_paused(true)

func _physics_process(delta: float) -> void:
	if transition_alpha > 0.0:
		transition_alpha = maxf(0.0, transition_alpha - delta * 4.5)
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

func _count_activated_switches() -> int:
	var c: int = 0
	for sw in switches:
		if sw["activated"] and bool(sw["def"].get("countsForDoor", true)):
			c += 1
	return c

func _kill_player(reason: String) -> void:
	if is_dead:
		return
	is_dead = true
	death_timer = 0.34
	death_reason = reason
	AudioManager.play_sfx("player_death")
	var spark_colors: Array[Color] = [Color("#E879F9"), Color("#A855F7"), Color("#FACC15")]
	for i in range(12):
		var ang: float = (TAU / 12.0) * float(i)
		particles.append({
			"x": px + pw * 0.5,
			"y": py + ph * 0.5,
			"vx": cos(ang) * 145.0,
			"vy": sin(ang) * 145.0 - 42.0,
			"life": 0.34,
			"color": spark_colors[i % spark_colors.size()]
		})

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

	if is_dead:
		death_timer -= dt
		if death_timer <= 0.0:
			# Respawn at level start while preserving collected keys (0/2, 1/2, or 2/2)
			_load_room(ProgressManager.current_level_id, true)
			AudioManager.play_sfx("respawn")
		return

	elapsed_time += dt
	spawn_grace = maxf(0.0, spawn_grace - dt)
	bounce_air_lock = maxf(0.0, bounce_air_lock - dt)
	teleport_cooldown = maxf(0.0, teleport_cooldown - dt)

	var activated_count: int = _count_activated_switches()
	var door_open_now: bool = activated_count >= int(door["required"])
	if door_open_now and not bool(door["open"]):
		door["open"] = true
		AudioManager.play_sfx("door_unlock")

	# 0. Evaluate Chaos Events (SPAWN_SAFETY_BRIDGE, SHIFT_PLATFORMS, REVEAL_TRUE_EXIT)
	for cev in chaos_events:
		if bool(cev["triggered"]):
			continue
		var ed: Dictionary = cev["def"]
		var ttype: String = str(ed.get("triggerType", ""))
		var thresh: float = float(ed.get("threshold", 0))
		var hit_ev: bool = false
		if ttype == "X_THRESHOLD" and px >= thresh:
			hit_ev = true
		elif ttype == "DOOR_UNLOCKED" and bool(door["open"]):
			hit_ev = true
		elif ttype == "NEAR_DOOR":
			var ddist: float = Vector2(px - float(door["x"]), py - float(door["y"])).length()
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
			var switch_event_hit: bool = (d.has("triggerOnSwitchCount") and activated_count >= int(d["triggerOnSwitchCount"])) or (bool(d.get("triggerOnDoorOpen", false)) and bool(door["open"]))
			if switch_event_hit:
				plat["local_triggered"] = true
				if d.has("crushTargetY"):
					plat["crush_triggered"] = true
					plat["crush_phase"] = "SLAMMING"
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
			plat["crumble_timer"] = 0.12
			AudioManager.play_sfx("trap_warning")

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
		var appeared_ok: bool = bool(plat["appeared"]) or chaos_bridges_spawned or chaos_shifted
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

	# 5b. Teleport Pads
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

	# 6. Switches (including RELOCATING and MOVING_KEY) & Fragment
	for sw in switches:
		var sd: Dictionary = sw["def"]
		if str(sd.get("type", "")) == "MOVING_KEY" and sd.has("patrolRangeX") and sd.has("patrolSpeed"):
			var k_off: float = sin(elapsed_time * float(sd["patrolSpeed"])) * float(sd["patrolRangeX"])
			sw["x"] = float(sd.get("x", 0)) + k_off
		elif sd.has("patrolAxis") and sd.has("patrolRange") and sd.has("patrolSpeed"):
			var soff: float = sin(elapsed_time * float(sd["patrolSpeed"])) * float(sd["patrolRange"])
			sw["x"] = float(sd.get("x", 0)) + (soff if str(sd["patrolAxis"]) == "x" else 0.0)
			sw["y"] = float(sd.get("y", 0)) + (soff if str(sd["patrolAxis"]) == "y" else 0.0)

		if not bool(sw["activated"]) and str(sd.get("type", "")) == "RELOCATING" and not bool(sw["relocated"]):
			var sw_cx: float = float(sw["x"]) + float(sw["w"]) * 0.5
			var sw_cy: float = float(sw["y"]) + float(sw["h"]) * 0.5
			if Vector2(px + pw * 0.5 - sw_cx, py + ph * 0.5 - sw_cy).length() <= 36.0:
				sw["relocated"] = true
				sw["x"] = float(sd.get("relocateToX", sw["x"]))
				sw["y"] = float(sd.get("relocateToY", sw["y"]))
				AudioManager.play_sfx("trap_activate")
				continue

		if _aabb(px, py, pw, ph, sw["x"], sw["y"] - 4.0, sw["w"], sw["h"] + 4.0):
			if not bool(sw["activated"]):
				sw["activated"] = true
				var sid: String = str(sd.get("id", ""))
				if sid != "" and not (sid in persisted_key_ids):
					persisted_key_ids.append(sid)
				AudioManager.play_sfx("key_collect")

	activated_count = _count_activated_switches()
	if activated_count >= int(door["required"]) and not bool(door["open"]):
		door["open"] = true
		AudioManager.play_sfx("door_unlock")

	if not fragment_collected and fragment_pos.x > 0.0:
		if Vector2(px + pw * 0.5 - fragment_pos.x, py + ph * 0.5 - fragment_pos.y).length() <= 18.0:
			fragment_collected = true
			AudioManager.play_sfx("switch")

	# 7. Hazards (Spikes, Ceiling Spikes, Saws, RAIL_X & HOMING Chasing Cutting Blades)
	pcx = px + pw * 0.5
	pcy = py + ph * 0.5
	for hz in hazards:
		var hd: Dictionary = hz["def"]
		var ht: String = str(hz["type"])
		var hcx: float = float(hz["x"]) + float(hz["w"]) * 0.5
		var hcy: float = float(hz["y"]) + float(hz["h"]) * 0.5
		var on_same_haz_deck: bool = absf(pcy - hcy) <= 82.0

		var hz_event_hit: bool = (hd.has("triggerOnSwitchCount") and activated_count >= int(hd["triggerOnSwitchCount"])) or (bool(hd.get("triggerOnDoorOpen", false)) and bool(door["open"]))
		if hz_event_hit and not bool(hz["dash_triggered"]):
			hz["dash_triggered"] = true
			if ht == "POPUP_SPIKES" and str(hz["state"]) == "DORMANT":
				hz["state"] = "TELEGRAPHING"
				hz["timer"] = minf(0.16, float(hd.get("telegraphDuration", 0.14)))
				AudioManager.play_sfx("trap_activate")
			elif ht == "CHASING_SAW_BLADE" and str(hz["state"]) == "DORMANT":
				hz["state"] = "TELEGRAPHING"
				hz["timer"] = minf(0.16, float(hd.get("telegraphDuration", 0.14)))
				AudioManager.play_sfx("blade_chase")
			else:
				AudioManager.play_sfx("trap_activate")

		if ht == "WALL_BLADE_EMERGE":
			var cue_b: String = SurpriseTrapHelper.step_wall_blade_emerge(hz, hd, px, py, pw, ph, spawn_grace, dt)
			if cue_b != "":
				AudioManager.play_sfx(cue_b)
		elif ht == "WALL_TRIDENT":
			var cue_t: String = SurpriseTrapHelper.step_wall_trident(hz, hd, px, py, pw, ph, spawn_grace, dt)
			if cue_t != "":
				AudioManager.play_sfx(cue_t)
		elif ht == "SAW_GEAR":
			hz["spin"] = float(hz["spin"]) + 9.0 * dt
			if hd.has("patrolAxis") and hd.has("patrolRange") and hd.has("patrolSpeed"):
				var po: float = sin(elapsed_time * float(hd["patrolSpeed"])) * float(hd["patrolRange"])
				hz["x"] = float(hd.get("x", 0)) + (po if str(hd["patrolAxis"]) == "x" else 0.0)
				hz["y"] = float(hd.get("y", 0)) + (po if str(hd["patrolAxis"]) == "y" else 0.0)
			elif hd.has("moveAxis") and hd.has("moveRange") and hd.has("moveSpeed"):
				var mo: float = sin(elapsed_time * float(hd["moveSpeed"])) * float(hd["moveRange"])
				hz["x"] = float(hd.get("x", 0)) + (mo if str(hd["moveAxis"]) == "x" else 0.0)
				hz["y"] = float(hd.get("y", 0)) + (mo if str(hd["moveAxis"]) == "y" else 0.0)
		elif ht == "POPUP_SPIKES":
			if str(hz["state"]) == "DORMANT":
				if Vector2(pcx - hcx, pcy - hcy).length() <= float(hd.get("triggerDistance", 46.0)):
					hz["state"] = "TELEGRAPHING"
					hz["timer"] = float(hd.get("telegraphDuration", 0.16))
			elif str(hz["state"]) == "TELEGRAPHING":
				hz["timer"] = float(hz["timer"]) - dt
				if float(hz["timer"]) <= 0.0:
					hz["state"] = "ACTIVE"
					hz["lethal"] = true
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

		if ht != "CHASING_SPIKE_WALL" and ht != "CHASING_SAW_BLADE" and ht != "WALL_BLADE_EMERGE" and ht != "WALL_TRIDENT" and hd.has("triggerX") and hd.has("dashTargetX") and not bool(hz["dash_triggered"]) and on_same_haz_deck:
			var htx: float = float(hd["triggerX"])
			var hx0: float = float(hd.get("x", 0))
			var hw0: float = float(hd.get("w", 24))
			var hl_trig: bool = htx <= hx0 and px >= htx and px <= hx0 + hw0 + 48.0
			var hr_trig: bool = htx > hx0 and px <= htx and px + pw >= hx0 - 48.0
			if hl_trig or hr_trig:
				hz["dash_triggered"] = true
				AudioManager.play_sfx("blade_chase" if ht == "SAW_GEAR" else "trap_activate")

		if ht != "CHASING_SPIKE_WALL" and ht != "CHASING_SAW_BLADE" and ht != "WALL_BLADE_EMERGE" and ht != "WALL_TRIDENT" and bool(hz["dash_triggered"]) and hd.has("dashTargetX"):
			hz["x"] = move_toward(float(hz["x"]), float(hd["dashTargetX"]), float(hd.get("dashSpeed", 270.0)) * dt)

		# Collision test (circular hitbox for blade traps, forgiving AABB for spikes & tridents)
		if bool(hz["lethal"]) and spawn_grace <= 0.0:
			if ht == "SAW_GEAR" or ht == "CHASING_SAW_BLADE" or ht == "WALL_BLADE_EMERGE":
				var r: float = minf(float(hz["w"]), float(hz["h"])) * 0.5 - 2.0
				var cx_b: float = float(hz["x"]) + float(hz["w"]) * 0.5
				var cy_b: float = float(hz["y"]) + float(hz["h"]) * 0.5
				var near_x: float = clampf(cx_b, px + 3.0, px + pw - 3.0)
				var near_y: float = clampf(cy_b, py + 3.0, py + ph - 3.0)
				if Vector2(cx_b - near_x, cy_b - near_y).length_squared() < r * r:
					_kill_player("SHREDDED BY SURPRISE BLADE!" if ht == "WALL_BLADE_EMERGE" else "SHREDDED BY CUTTING BLADE!")
					return
			else:
				if _aabb(px + 3.0, py + 3.0, pw - 6.0, ph - 5.0, float(hz["x"]) + 2.0, float(hz["y"]) + 2.0, maxf(4.0, float(hz["w"]) - 4.0), maxf(4.0, float(hz["h"]) - 4.0)):
					_kill_player("IMPALED BY WALL TRIDENT!" if ht == "WALL_TRIDENT" else "HIT BY TRAP SPIKES!")
					return

	# 8. Decoy Doors & Real Exit Door (all doors visually identical; <2 keys kills & restarts)
	for fd in fake_doors:
		if _aabb(px, py, pw, ph, float(fd["x"]) + 2.0, float(fd["y"]) + 2.0, float(fd["w"]) - 4.0, float(fd["h"]) - 2.0):
			_kill_player("DECOY DOOR TRAP!")
			return

	var ddef: Dictionary = door["def"]
	if bool(door["open"]) and not bool(door["dodged"]) and ddef.has("dodgesOnceTo"):
		var dist_d: float = Vector2(pcx - (float(door["x"]) + float(door["w"]) * 0.5), pcy - (float(door["y"]) + float(door["h"]) * 0.5)).length()
		if dist_d <= float(ddef.get("dodgeTriggerDistance", 48.0)):
			door["dodged"] = true
			AudioManager.play_sfx("trap_activate")
	if bool(door["dodged"]) and ddef.has("dodgesOnceTo"):
		var dest: Dictionary = ddef["dodgesOnceTo"]
		var dspd: float = float(ddef.get("dodgeSpeed", 340.0))
		door["x"] = move_toward(float(door["x"]), float(dest.get("x", door["x"])), dspd * dt)
		door["y"] = move_toward(float(door["y"]), float(dest.get("y", door["y"])), dspd * dt)

	if _aabb(px, py, pw, ph, float(door["x"]) + 2.0, float(door["y"]) + 2.0, float(door["w"]) - 4.0, float(door["h"]) - 2.0):
		if bool(door["open"]):
			_complete_level()
		else:
			_kill_player("DOOR LOCKED — NEED 2 KEYS!")
			return

func _collides_other_solid(cand_x: float, cand_y: float, ignore_plat: Dictionary) -> bool:
	for other in platforms:
		if other == ignore_plat or not bool(other["solid"]):
			continue
		if _aabb(cand_x, cand_y, pw, ph, other["x"], other["y"], other["w"], other["h"]):
			return true
	return false

func _complete_level() -> void:
	is_level_cleared = true
	_clear_touches()
	AudioManager.play_sfx("level_complete")
	var next_id: String = ProgressManager.record_level_completed(ProgressManager.current_level_id, fragment_collected)
	clear_title.text = "DOOR %s CLEARED!" % str(level_def.get("ruleCardText", "1-1"))
	next_btn.visible = next_id != ""
	clear_panel.visible = true

func _set_paused(p: bool) -> void:
	is_paused_room = p
	pause_panel.visible = p
	if p:
		_clear_touches()

func _go_main_menu() -> void:
	persisted_key_ids.clear()
	persisted_level_id = ""
	ProgressManager._commit_to_save()
	get_tree().change_scene_to_file("res://scenes/ui/MainMenu.tscn")

func _on_resume_pressed() -> void:
	_set_paused(false)

func _on_restart_pressed() -> void:
	_trigger_manual_reset()

func _on_menu_pressed() -> void:
	_go_main_menu()

func _on_next_level_pressed() -> void:
	persisted_key_ids.clear()
	persisted_level_id = ""
	var nxt: String = LevelDatabase.get_next_level_id(ProgressManager.current_level_id)
	if nxt != "":
		_load_room(nxt, false)
	else:
		_go_main_menu()

func _draw() -> void:
	var vp: Vector2 = _get_viewport_size()
	var bg_top: Color = Color(str(world_palette.get("bgTop", "#2E1A4D")))
	var bg_bot: Color = Color(str(world_palette.get("bgBottom", "#3D2266")))
	var tile_fill: Color = Color(str(world_palette.get("tilePrimary", "#0B0813")))
	var tile_border: Color = Color(str(world_palette.get("tileBorder", "#9359E8")))

	# 1. Full-screen Landscape Dark-Purple Gradient & Cavern Wing Extensions (zero black framing)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	var band_count: int = 8
	for b in range(band_count):
		var t: float = float(b) / float(band_count - 1)
		var y0: float = (float(b) / float(band_count)) * vp.y
		var bh: float = vp.y / float(band_count) + 2.0
		draw_rect(Rect2(0.0, y0, vp.x, bh), bg_top.lerp(bg_bot, t))

	var room_scale: float = minf(vp.x / ROOM_W, vp.y / ROOM_H)
	var drawn_w: float = ROOM_W * room_scale
	var drawn_h: float = ROOM_H * room_scale
	var room_origin := Vector2((vp.x - drawn_w) * 0.5, (vp.y - drawn_h) * 0.5)

	if room_origin.x > 1.0:
		draw_rect(Rect2(0.0, 0.0, room_origin.x, vp.y), tile_fill)
		draw_rect(Rect2(room_origin.x - 4.0, 0.0, 4.0, vp.y), tile_border)
		var rx_wing: float = room_origin.x + drawn_w
		draw_rect(Rect2(rx_wing, 0.0, vp.x - rx_wing, vp.y), tile_fill)
		draw_rect(Rect2(rx_wing, 0.0, 4.0, vp.y), tile_border)

	# 2. Render 640x360 Logical Gameplay Room Scaled Crisp & Centered to Fill 16:9 / Wide Landscape
	draw_set_transform(room_origin, 0.0, Vector2(room_scale, room_scale))

	# Subtle pixel grid inside cavern room
	var grid_col := Color(tile_border.r, tile_border.g, tile_border.b, 0.09)
	for gx in range(32, int(ROOM_W), 32):
		draw_line(Vector2(float(gx), 0.0), Vector2(float(gx), ROOM_H), grid_col, 1.0)
	for gy in range(32, int(ROOM_H), 32):
		draw_line(Vector2(0.0, float(gy)), Vector2(ROOM_W, float(gy)), grid_col, 1.0)

	# Teleport Pads
	for tp in teleport_pads:
		var tx: float = float(tp["x"])
		var ty: float = float(tp["y"])
		var tw: float = float(tp["w"])
		var th: float = float(tp["h"])
		var beam_col := Color(0.957, 0.247, 0.369, 0.32) if bool(tp["is_fake"]) else Color(0.133, 0.827, 0.933, 0.32)
		var rim_c := Color("#F43F5E") if bool(tp["is_fake"]) else Color("#22D3EE")
		draw_rect(Rect2(tx + 2.0, ty - 14.0, tw - 4.0, th + 10.0), beam_col)
		draw_rect(Rect2(tx, ty + th - 5.0, tw, 5.0), rim_c)

	# Platforms (100% consistent dark-purple look across normal & collapsible platforms before activation!)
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
			draw_rect(Rect2(rx, ry, rw, rh), Color("#1F1608"))
			draw_rect(Rect2(rx, ry, rw, 2.0), Color("#FACC15"))
			draw_rect(Rect2(rx + 4.0, ry - 2.0, rw - 8.0, 2.0), Color("#FEF08A"))
		elif surf == "ICE_SLIPPERY":
			draw_rect(Rect2(rx, ry, rw, rh), Color("#0C2438"))
			draw_rect(Rect2(rx, ry, rw, 2.0), Color("#38BDF8"))
			draw_rect(Rect2(rx, ry + rh - 2.0, rw, 2.0), Color("#38BDF8"))
		else:
			draw_rect(Rect2(rx, ry, rw, rh), tile_fill)
			if ry > 2.0:
				draw_rect(Rect2(rx, ry, rw, 2.0), tile_border)
			if ry + rh < 350.0:
				draw_rect(Rect2(rx, ry + rh - 2.0, rw, 2.0), tile_border)
			if rx > 2.0:
				draw_rect(Rect2(rx, ry, 2.0, rh), tile_border)
			if rx + rw < 638.0:
				draw_rect(Rect2(rx + rw - 2.0, ry, 2.0, rh), tile_border)

		if bool(plat["is_dangerous"]):
			_draw_crimson_floor_spikes(rx + 4.0, ry - 10.0, rw - 8.0, 10.0)

	# Collectible Golden Pixel Keys (2 keys per level)
	for sw in switches:
		if bool(sw["activated"]):
			continue
		var sx: float = roundf(float(sw["x"]))
		var sw_w: float = float(sw["w"])
		var bob: float = roundf(sin(elapsed_time * 5.0) * 1.5)
		var ky: float = roundf(float(sw["y"])) - 8.0 + bob
		var kx: float = sx + floorf(sw_w * 0.5) - 5.0
		draw_rect(Rect2(kx - 1.0, ky - 1.0, 12.0, 16.0), Color("#0B0813"))
		draw_rect(Rect2(kx, ky, 10.0, 8.0), Color("#FACC15"))
		draw_rect(Rect2(kx + 3.0, ky + 2.0, 4.0, 4.0), Color("#0B0813"))
		draw_rect(Rect2(kx + 4.0, ky + 8.0, 3.0, 7.0), Color("#FEF08A"))
		draw_rect(Rect2(kx + 7.0, ky + 10.0, 3.0, 2.0), Color("#FEF08A"))
		draw_rect(Rect2(kx + 7.0, ky + 13.0, 2.0, 2.0), Color("#FEF08A"))

	# World Fragment
	if not fragment_collected and fragment_pos.x > 0.0:
		var fy: float = fragment_pos.y + sin(elapsed_time * 4.0) * 2.0
		draw_rect(Rect2(fragment_pos.x - 7.0, fy - 7.0, 14.0, 14.0), Color("#FACC15"), false, 2.0)
		draw_rect(Rect2(fragment_pos.x - 3.0, fy - 3.0, 6.0, 6.0), Color("#9359E8"))

	# Fake Doors & Real Exit Door (100% identical appearance, colour & glow via shared DoorVisual; zero red dots)
	for fd in fake_doors:
		DoorVisual.draw_identical_door(self, float(fd["x"]), float(fd["y"]), float(fd["w"]), float(fd["h"]), elapsed_time)
	DoorVisual.draw_identical_door(self, float(door["x"]), float(door["y"]), float(door["w"]), float(door["h"]), elapsed_time)

	# Hazards (NO dark horizontal warning line under POPUP_SPIKES!)
	for hz in hazards:
		var ht: String = str(hz["type"])
		var hx: float = roundf(float(hz["x"]))
		var hy: float = roundf(float(hz["y"]))
		var hw: float = float(hz["w"])
		var hh: float = float(hz["h"])

		if ht == "POPUP_SPIKES":
			if str(hz["state"]) == "DORMANT":
				continue
			elif str(hz["state"]) == "TELEGRAPHING":
				var sx_t: float = hx + 2.0
				while sx_t <= hx + hw - 10.0:
					draw_rect(Rect2(sx_t + 2.0, hy + hh - 5.0, 6.0, 4.0), Color("#EF4444"))
					sx_t += 12.0
				continue
			else:
				_draw_crimson_floor_spikes(hx, hy, hw, hh)
				continue

		if ht == "WALL_BLADE_EMERGE":
			SurpriseTrapHelper.draw_wall_blade(self, hz)
			continue
		if ht == "WALL_TRIDENT":
			SurpriseTrapHelper.draw_wall_trident(self, hz)
			continue

		if ht == "CHASING_SAW_BLADE" and str(hz["state"]) == "DORMANT" and bool(hz["def"].get("hiddenUntilTrigger", false)):
			continue

		if ht == "SAW_GEAR" or ht == "CHASING_SAW_BLADE":
			var cx: float = hx + hw * 0.5
			var cy: float = hy + hh * 0.5
			var rad: float = minf(hw, hh) * 0.5
			var spin: float = float(hz["spin"])
			for t in range(10):
				var a: float = spin + (TAU / 10.0) * float(t)
				var p1 := Vector2(cx + cos(a - 0.22) * (rad * 0.72), cy + sin(a - 0.22) * (rad * 0.72))
				var p2 := Vector2(cx + cos(a) * (rad * 1.12), cy + sin(a) * (rad * 1.12))
				var p3 := Vector2(cx + cos(a + 0.22) * (rad * 0.72), cy + sin(a + 0.22) * (rad * 0.72))
				draw_colored_polygon(PackedVector2Array([p1, p2, p3]), Color("#DC2626"))
			draw_circle(Vector2(cx, cy), rad * 0.76, Color("#E2E8F0"))
			draw_circle(Vector2(cx, cy), rad * 0.30, Color("#DC2626"))
		elif ht == "FALLING_CEILING_SPIKE":
			_draw_crimson_ceiling_spikes(hx, hy, hw, hh)
		elif ht == "CHASING_SPIKE_WALL":
			draw_rect(Rect2(hx, hy, hw, hh), Color("#140A05"))
			draw_rect(Rect2(hx, hy, 2.0, hh), Color("#DC2626"))
			draw_rect(Rect2(hx + hw - 2.0, hy, 2.0, hh), Color("#DC2626"))
		else:
			_draw_crimson_floor_spikes(hx, hy, hw, hh)

	# Player Character (all 5 characters distinct, crisp, visible over dark-purple rooms)
	if not is_dead:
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

	# Shutter transition inside logical room
	if transition_alpha > 0.0:
		draw_rect(Rect2(0, 0, ROOM_W, ROOM_H), Color(0.10, 0.055, 0.18, transition_alpha))

	# 3. Reset to Viewport Screen Space (1920x1080+) for Landscape Android Touch Controls & HUD
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
	_draw_touch_pad(rect_left, "<", touch_left)
	_draw_touch_pad(rect_right, ">", touch_right)
	_draw_touch_pad(rect_jump, "^", touch_jump)
	_draw_touch_pad(rect_restart, "R", restart_flash_timer > 0.0)
	_draw_touch_pad(rect_pause, "||", false)
	_draw_touch_pad(rect_exit, "X", false, Color(0.545, 0.102, 0.220, 0.88))

	# Top-left stage stamp + key counter ("0/2", "1/2", "2/2") scaled cleanly to 1080p
	var badge := Rect2(stage_badge_pos, stage_badge_size)
	var keys_got: int = _count_activated_switches()
	var keys_req: int = int(door["required"])
	draw_rect(badge, Color(0.086, 0.039, 0.161, 0.90))
	draw_rect(badge, Color("#9359E8"), false, 4.0)
	var stage_txt: String = "%s    %d/%d" % [str(level_def.get("ruleCardText", "1-1")), keys_got, keys_req]
	var fsize: int = maxi(24, int(round(32.0 * (vp.y / 1080.0))))
	var key_col: Color = Color("#4ADE80") if keys_got >= keys_req else Color("#FACC15")
	draw_string(ThemeDB.fallback_font, badge.position + Vector2(22.0, badge.size.y * 0.68), stage_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, fsize, key_col)
	# Crisp small key glyph next to counter
	var k_icon_x: float = badge.position.x + badge.size.x - 52.0
	var k_icon_y: float = badge.position.y + badge.size.y * 0.30
	draw_rect(Rect2(k_icon_x, k_icon_y, 14.0, 11.0), key_col)
	draw_rect(Rect2(k_icon_x + 4.0, k_icon_y + 3.0, 6.0, 5.0), Color("#160A29"))
	draw_rect(Rect2(k_icon_x + 6.0, k_icon_y + 11.0, 4.0, 12.0), key_col)
	draw_rect(Rect2(k_icon_x + 10.0, k_icon_y + 15.0, 4.0, 3.0), key_col)
	draw_rect(Rect2(k_icon_x + 10.0, k_icon_y + 20.0, 3.0, 3.0), key_col)

	# Brief unobtrusive death/respawn feedback banner (confirms keys preserved)
	if is_dead and death_reason != "":
		var toast_txt: String = "%s  ·  KEYS SAVED %d/%d" % [death_reason, keys_got, keys_req] if keys_got > 0 else death_reason
		var tw_est: float = clampf(float(toast_txt.length()) * float(fsize) * 0.56 + 48.0, 360.0, vp.x * 0.62)
		var th_est: float = badge.size.y * 0.92
		var toast_rect := Rect2((vp.x - tw_est) * 0.5, stage_badge_pos.y, tw_est, th_est)
		draw_rect(toast_rect, Color(0.086, 0.039, 0.161, 0.94))
		draw_rect(toast_rect, Color("#E879F9"), false, 3.0)
		draw_string(ThemeDB.fallback_font, Vector2(toast_rect.position.x + 20.0, toast_rect.position.y + toast_rect.size.y * 0.68), toast_txt, HORIZONTAL_ALIGNMENT_CENTER, toast_rect.size.x - 40.0, maxi(20, fsize - 4), Color("#F5F3FF"))

func _draw_crimson_floor_spikes(hx: float, hy: float, hw: float, hh: float) -> void:
	var sx: float = hx + 1.0
	while sx <= hx + hw - 9.0:
		draw_rect(Rect2(sx, hy + hh - 3.0, 10.0, 3.0), Color("#B91C1C"))
		draw_rect(Rect2(sx + 1.0, hy + hh - 7.0, 8.0, 4.0), Color("#EF4444"))
		draw_rect(Rect2(sx + 2.0, hy + hh - 10.0, 6.0, 3.0), Color("#EF4444"))
		draw_rect(Rect2(sx + 3.0, hy + hh - 13.0, 4.0, 3.0), Color("#F87171"))
		sx += 12.0

func _draw_crimson_ceiling_spikes(hx: float, hy: float, hw: float, hh: float) -> void:
	var sx: float = hx + 1.0
	while sx <= hx + hw - 9.0:
		draw_rect(Rect2(sx, hy, 10.0, 3.0), Color("#B91C1C"))
		draw_rect(Rect2(sx + 1.0, hy + 3.0, 8.0, 4.0), Color("#EF4444"))
		draw_rect(Rect2(sx + 2.0, hy + 7.0, 6.0, 3.0), Color("#EF4444"))
		draw_rect(Rect2(sx + 3.0, hy + 10.0, 4.0, minf(hh - 10.0, 4.0)), Color("#F87171"))
		sx += 12.0

func _draw_touch_pad(r: Rect2, label: String, active: bool, base_col: Color = Color(0.086, 0.039, 0.161, 0.80)) -> void:
	draw_rect(r, Color("#FACC15") if active else base_col)
	draw_rect(r, Color("#E879F9") if active else Color("#9359E8"), false, 4.0)
	var font_sz: int = maxi(28, int(round(r.size.y * 0.42)))
	var fg := Color("#160A29") if active else Color("#F5F3FF")
	draw_string(ThemeDB.fallback_font, r.position + Vector2(r.size.x * 0.5 - float(font_sz) * 0.45, r.size.y * 0.5 + float(font_sz) * 0.34), label, HORIZONTAL_ALIGNMENT_LEFT, -1, font_sz, fg)
