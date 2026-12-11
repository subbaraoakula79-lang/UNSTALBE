extends Node2D

## Complete Native Godot 4.3+ Android Game Engine for UNSTABLE.
## Runs all 100 levels from res://data/levels_100.json with exact Level Devil traps,
## cutting blades (SAW_GEAR + RAIL_X/HOMING CHASING_SAW_BLADE), calibrated jump physics
## with 6px head-bonk corner correction, multi-touch Android landscape controls,
## display cutout safe-area insets, and offline Android lifecycle handling.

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
var pw: float = 18.0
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
var door: Dictionary = {}
var fragment_pos: Vector2 = Vector2(-999, -999)
var fragment_collected: bool = false
var particles: Array[Dictionary] = []

# Multi-touch Android finger tracking (supports simultaneous move + jump)
var touch_fingers: Dictionary = {} # finger_id -> "left" | "right" | "jump" | "restart"
var touch_left: bool = false
var touch_right: bool = false
var touch_jump: bool = false
var prev_jump_held: bool = false
var jump_just_pressed_q: bool = false
var jump_just_released_q: bool = false

# Touch button screen rects (computed in 640x360 canvas coordinates with safe-area margins)
var rect_left: Rect2 = Rect2(16, 294, 62, 50)
var rect_right: Rect2 = Rect2(88, 294, 62, 50)
var rect_jump: Rect2 = Rect2(506, 294, 66, 50)
var rect_restart: Rect2 = Rect2(580, 298, 44, 46)
var rect_pause: Rect2 = Rect2(552, 8, 34, 30)
var rect_exit: Rect2 = Rect2(594, 8, 34, 30)

# Overlay UI
@onready var overlay_layer: CanvasLayer = $OverlayLayer
@onready var pause_panel: PanelContainer = $OverlayLayer/PauseOverlay
@onready var clear_panel: PanelContainer = $OverlayLayer/ClearOverlay
@onready var clear_title: Label = $OverlayLayer/ClearOverlay/VBox/TitleLabel
@onready var next_btn: Button = $OverlayLayer/ClearOverlay/VBox/NextButton

func _ready() -> void:
	DisplayServer.screen_set_orientation(DisplayServer.SCREEN_LANDSCAPE)
	get_tree().auto_accept_quit = false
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
			DisplayServer.screen_set_orientation(DisplayServer.SCREEN_LANDSCAPE)
			_apply_safe_area_controls()
		NOTIFICATION_WM_GO_BACK_REQUEST:
			if is_level_cleared:
				_go_main_menu()
			else:
				_set_paused(not is_paused_room)

func _apply_safe_area_controls() -> void:
	var pad_l: float = 16.0
	var pad_r: float = 16.0
	var pad_t: float = 8.0
	var pad_b: float = 12.0
	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	var scr: Vector2i = DisplayServer.screen_get_size()
	if scr.x > 0 and scr.y > 0:
		pad_l = maxf(14.0, (float(safe_rect.position.x) / float(scr.x)) * ROOM_W)
		pad_r = maxf(14.0, (float(scr.x - safe_rect.end.x) / float(scr.x)) * ROOM_W)
		pad_t = maxf(8.0, (float(safe_rect.position.y) / float(scr.y)) * ROOM_H)
		pad_b = maxf(12.0, (float(scr.y - safe_rect.end.y) / float(scr.y)) * ROOM_H)

	var scale_k: float = clampf(SettingsManager.control_scale, 0.85, 1.25)
	var btn_w: float = 62.0 * scale_k
	var btn_h: float = 48.0 * scale_k
	var y_bot: float = ROOM_H - pad_b - btn_h

	if SettingsManager.swap_controls:
		rect_jump = Rect2(pad_l, y_bot, btn_w + 6.0, btn_h)
		rect_restart = Rect2(pad_l + btn_w + 14.0, y_bot + 2.0, 44.0, btn_h - 4.0)
		rect_right = Rect2(ROOM_W - pad_r - btn_w, y_bot, btn_w, btn_h)
		rect_left = Rect2(ROOM_W - pad_r - btn_w * 2.0 - 10.0, y_bot, btn_w, btn_h)
	else:
		rect_left = Rect2(pad_l, y_bot, btn_w, btn_h)
		rect_right = Rect2(pad_l + btn_w + 10.0, y_bot, btn_w, btn_h)
		rect_restart = Rect2(ROOM_W - pad_r - 44.0, y_bot + 2.0, 44.0, btn_h - 4.0)
		rect_jump = Rect2(ROOM_W - pad_r - 44.0 - 10.0 - (btn_w + 6.0), y_bot, btn_w + 6.0, btn_h)

	rect_exit = Rect2(ROOM_W - pad_r - 34.0, pad_t, 34.0, 28.0)
	rect_pause = Rect2(ROOM_W - pad_r - 74.0, pad_t, 34.0, 28.0)

func _load_room(level_id: String) -> void:
	ProgressManager.current_level_id = level_id
	level_def = LevelDatabase.get_level_by_id(level_id)
	world_palette = _find_world_palette(str(level_def.get("worldId", "world_01")))
	elapsed_time = 0.0
	is_paused_room = false
	is_level_cleared = false
	transition_alpha = 1.0
	_clear_touches()
	pause_panel.visible = false
	clear_panel.visible = false

	var sp: Dictionary = level_def.get("spawn", {"x": 48, "y": 200})
	px = float(sp.get("x", 48))
	py = float(sp.get("y", 200))
	pvx = 0.0
	pvy = 0.0
	on_ground = false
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
			"solid": not bool(d.get("appearOnChaosOnly", false)),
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

	# Switches
	switches.clear()
	for sw in level_def.get("switches", []):
		var sd: Dictionary = sw
		switches.append({
			"def": sd,
			"x": float(sd.get("x", 0)),
			"y": float(sd.get("y", 0)),
			"w": float(sd.get("w", 24)),
			"h": float(sd.get("h", 10)),
			"activated": false,
			"timer": 0.0
		})

	# Hazards (Spikes, Ceiling Spikes, Saws, Chasing Cutting Blades)
	hazards.clear()
	for hz in level_def.get("hazards", []):
		var hd: Dictionary = hz
		var htype: String = str(hd.get("type", "STATIC_SPIKES"))
		var initially_dormant: bool = (htype == "POPUP_SPIKES" or htype == "FALLING_CEILING_SPIKE" or htype == "CHASING_SAW_BLADE")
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
			"lethal": (not initially_dormant) or (htype == "CHASING_SAW_BLADE" and not bool(hd.get("hiddenUntilTrigger", false))),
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

	# Exit Door
	var dd: Dictionary = level_def.get("door", {})
	var req_sym: int = int(dd.get("requiredSymbols", 0))
	door = {
		"def": dd,
		"x": float(dd.get("x", 560)),
		"y": float(dd.get("y", 260)),
		"w": float(dd.get("w", 28)),
		"h": float(dd.get("h", 38)),
		"required": req_sym,
		"open": req_sym == 0 or bool(dd.get("startsOpen", false)),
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
		"bgTop": "#3B260A",
		"bgBottom": "#57380F",
		"tilePrimary": "#120C04",
		"tileBorder": "#F59E0B",
		"accent": "#FACC15"
	}

func _clear_touches() -> void:
	touch_fingers.clear()
	touch_left = false
	touch_right = false
	touch_jump = false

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

func _screen_to_room(pos: Vector2) -> Vector2:
	var vp: Vector2 = get_viewport_rect().size
	if vp.x <= 0.0 or vp.y <= 0.0:
		return pos
	return Vector2((pos.x / vp.x) * ROOM_W, (pos.y / vp.y) * ROOM_H)

func _hit_touch_action(p: Vector2) -> String:
	if rect_left.has_point(p):
		return "left"
	if rect_right.has_point(p):
		return "right"
	if rect_jump.has_point(p):
		return "jump"
	if rect_restart.has_point(p):
		return "restart"
	if rect_pause.has_point(p):
		return "pause"
	if rect_exit.has_point(p):
		return "exit"
	return ""

func _input(event: InputEvent) -> void:
	if is_paused_room or is_level_cleared:
		if event.is_action_pressed("pause") and not is_level_cleared:
			_set_paused(false)
		return

	if event is InputEventScreenTouch:
		var ev: InputEventScreenTouch = event
		var rp: Vector2 = _screen_to_room(ev.position)
		if ev.pressed:
			var act: String = _hit_touch_action(rp)
			if act == "restart":
				_load_room(ProgressManager.current_level_id)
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
		var rp: Vector2 = _screen_to_room(evd.position)
		var act: String = _hit_touch_action(rp)
		if act == "left" or act == "right" or act == "jump":
			touch_fingers[evd.index] = act
		else:
			touch_fingers.erase(evd.index)
		_recompute_touch_flags()
	elif event.is_action_pressed("restart"):
		_load_room(ProgressManager.current_level_id)
	elif event.is_action_pressed("pause"):
		_set_paused(true)

func _physics_process(delta: float) -> void:
	if transition_alpha > 0.0:
		transition_alpha = maxf(0.0, transition_alpha - delta * 4.5)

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
	death_timer = 0.28
	death_reason = reason
	AudioManager.play_sfx("player_death")
	for i in range(10):
		var ang: float = (TAU / 10.0) * float(i)
		particles.append({
			"x": px + pw * 0.5,
			"y": py + ph * 0.5,
			"vx": cos(ang) * 140.0,
			"vy": sin(ang) * 140.0 - 40.0,
			"life": 0.28,
			"color": Color("#140A05")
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
			_load_room(ProgressManager.current_level_id)
		return

	elapsed_time += dt
	spawn_grace = maxf(0.0, spawn_grace - dt)
	bounce_air_lock = maxf(0.0, bounce_air_lock - dt)

	var activated_count: int = _count_activated_switches()
	var door_open_now: bool = activated_count >= int(door["required"])
	if door_open_now and not bool(door["open"]):
		door["open"] = true
		AudioManager.play_sfx("door_unlock")

	# 1. Update platforms (shifting, splits, crumbling, crushers, oscillating)
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5
	for plat in platforms:
		var d: Dictionary = plat["def"]
		plat["px"] = plat["x"]
		plat["py"] = plat["y"]

		if not bool(plat["local_triggered"]):
			if d.has("triggerX") and px >= float(d["triggerX"]):
				plat["local_triggered"] = true
				AudioManager.play_sfx("trap_activate")
			elif d.has("triggerDistance"):
				var tcx: float = float(plat["x"]) + float(plat["w"]) * 0.5
				var tcy: float = float(plat["y"]) + float(plat["h"]) * 0.5
				if Vector2(pcx - tcx, pcy - tcy).length() <= float(d["triggerDistance"]):
					plat["local_triggered"] = true
					AudioManager.play_sfx("trap_activate")
			elif d.has("triggerOnSwitchCount") and activated_count >= int(d["triggerOnSwitchCount"]):
				plat["local_triggered"] = true
				if d.has("crushTargetY"):
					plat["crush_triggered"] = true
					plat["crush_phase"] = "SLAMMING"
				AudioManager.play_sfx("trap_activate")

		if d.has("crushTargetY") and not bool(plat["crush_triggered"]) and str(plat["crush_phase"]) == "IDLE":
			if pcx >= float(plat["x"]) - 10.0 and pcx <= float(plat["x"]) + float(plat["w"]) + 10.0 and spawn_grace <= 0.0:
				plat["crush_triggered"] = true
				plat["crush_phase"] = "SLAMMING"
				AudioManager.play_sfx("trap_activate")

		# Crumble / drop state
		if str(plat["crumble_state"]) == "SHAKING":
			plat["crumble_timer"] = float(plat["crumble_timer"]) - dt
			if float(plat["crumble_timer"]) <= 0.0:
				if bool(d.get("fallOnTouch", false)):
					plat["crumble_state"] = "FALLING"
				else:
					plat["crumble_state"] = "CRUMBLED"
					plat["crumble_timer"] = 2.6
		elif str(plat["crumble_state"]) == "FALLING":
			plat["fall_vy"] = float(plat["fall_vy"]) + 960.0 * dt
			plat["y"] = float(plat["y"]) + float(plat["fall_vy"]) * dt
			if float(plat["y"]) > ROOM_H + 40.0:
				plat["crumble_state"] = "CRUMBLED"
				plat["crumble_timer"] = 2.6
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
				AudioManager.play_sfx("trap_activate")
		elif bool(plat["is_dangerous"]):
			plat["danger_active"] = float(plat["danger_active"]) - dt
			if float(plat["danger_active"]) <= 0.0:
				plat["is_dangerous"] = false

		# Target position & motion
		var bx: float = float(d.get("x", 0))
		var by: float = float(d.get("y", 0))
		if bool(plat["local_triggered"]):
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
			var off: float = sin(elapsed_time * float(d["moveSpeed"]) + float(d.get("movePhase", 0.0))) * float(d["moveRange"])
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
		var visible_solid: bool = (not bool(d.get("appearOnChaosOnly", false))) or bool(plat["local_triggered"])
		plat["solid"] = visible_solid and str(plat["crumble_state"]) != "CRUMBLED" and not dropped_split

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

	# 6. Switches & Fragment
	for sw in switches:
		var sd: Dictionary = sw["def"]
		if sd.has("patrolAxis") and sd.has("patrolRange") and sd.has("patrolSpeed"):
			var soff: float = sin(elapsed_time * float(sd["patrolSpeed"])) * float(sd["patrolRange"])
			sw["x"] = float(sd.get("x", 0)) + (soff if str(sd["patrolAxis"]) == "x" else 0.0)
			sw["y"] = float(sd.get("y", 0)) + (soff if str(sd["patrolAxis"]) == "y" else 0.0)
		if _aabb(px, py, pw, ph, sw["x"], sw["y"], sw["w"], sw["h"]):
			if not bool(sw["activated"]):
				sw["activated"] = true
				AudioManager.play_sfx("switch")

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

		if ht == "SAW_GEAR":
			hz["spin"] = float(hz["spin"]) + 9.0 * dt
			if hd.has("patrolAxis") and hd.has("patrolRange") and hd.has("patrolSpeed"):
				var po: float = sin(elapsed_time * float(hd["patrolSpeed"])) * float(hd["patrolRange"])
				hz["x"] = float(hd.get("x", 0)) + (po if str(hd["patrolAxis"]) == "x" else 0.0)
				hz["y"] = float(hd.get("y", 0)) + (po if str(hd["patrolAxis"]) == "y" else 0.0)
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
					AudioManager.play_sfx("trap_activate")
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
			if not bool(hz["dash_triggered"]):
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
					hz["timer"] = float(hd.get("telegraphDuration", 0.16))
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
					var dir_x: float = 0.0 if absf(pcx - hcx) <= 2.0 else (1.0 if pcx > hcx else -1.0)
					hz["vx"] = move_toward(float(hz["vx"]), dir_x * max_spd, b_accel * dt)
					hz["x"] = clampf(float(hz["x"]) + float(hz["vx"]) * dt, float(hd.get("chaseMinX", 18.0)), float(hd.get("chaseMaxX", 600.0)))
				hz["spin"] = float(hz["spin"]) + (10.0 + Vector2(float(hz["vx"]), float(hz["vy"])).length() * 0.08) * dt
		elif hd.has("dashTargetX") and bool(hd.get("triggerOnDoorOpen", false)) and bool(door["open"]):
			hz["x"] = move_toward(float(hz["x"]), float(hd["dashTargetX"]), float(hd.get("dashSpeed", 240.0)) * dt)

		# Collision test (circular hitbox for SAW_GEAR / CHASING_SAW_BLADE, forgiving AABB for spikes)
		if bool(hz["lethal"]) and spawn_grace <= 0.0:
			if ht == "SAW_GEAR" or ht == "CHASING_SAW_BLADE":
				var r: float = minf(float(hz["w"]), float(hz["h"])) * 0.5 - 2.0
				var cx_b: float = float(hz["x"]) + float(hz["w"]) * 0.5
				var cy_b: float = float(hz["y"]) + float(hz["h"]) * 0.5
				var near_x: float = clampf(cx_b, px + 3.0, px + pw - 3.0)
				var near_y: float = clampf(cy_b, py + 3.0, py + ph - 3.0)
				if Vector2(cx_b - near_x, cy_b - near_y).length_squared() < r * r:
					_kill_player("SHREDDED BY CUTTING BLADE!")
					return
			else:
				if _aabb(px + 3.0, py + 3.0, pw - 6.0, ph - 5.0, hz["x"], hz["y"], hz["w"], hz["h"]):
					_kill_player("HIT BY TRAP SPIKES!")
					return

	# 8. Decoy Doors & Real Exit Door
	for fd in fake_doors:
		if _aabb(px, py, pw, ph, fd["x"], fd["y"], fd["w"], fd["h"]) and spawn_grace <= 0.0:
			_kill_player("DECOY DOOR TRAP!")
			return

	var ddef: Dictionary = door["def"]
	if not bool(door["dodged"]) and ddef.has("dodgesOnceTo"):
		var dist_d: float = Vector2(pcx - (float(door["x"]) + float(door["w"]) * 0.5), pcy - (float(door["y"]) + float(door["h"]) * 0.5)).length()
		if dist_d <= float(ddef.get("dodgeTriggerDistance", 48.0)):
			door["dodged"] = true
			AudioManager.play_sfx("trap_activate")
	if bool(door["dodged"]) and ddef.has("dodgesOnceTo"):
		var dest: Dictionary = ddef["dodgesOnceTo"]
		var dspd: float = float(ddef.get("dodgeSpeed", 340.0))
		door["x"] = move_toward(float(door["x"]), float(dest.get("x", door["x"])), dspd * dt)
		door["y"] = move_toward(float(door["y"]), float(dest.get("y", door["y"])), dspd * dt)

	if bool(door["open"]) and _aabb(px, py, pw, ph, door["x"], door["y"], door["w"], door["h"]):
		_complete_level()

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
	ProgressManager._commit_to_save()
	get_tree().change_scene_to_file("res://scenes/ui/MainMenu.tscn")

func _on_resume_pressed() -> void:
	_set_paused(false)

func _on_restart_pressed() -> void:
	_load_room(ProgressManager.current_level_id)

func _on_menu_pressed() -> void:
	_go_main_menu()

func _on_next_level_pressed() -> void:
	var nxt: String = LevelDatabase.get_next_level_id(ProgressManager.current_level_id)
	if nxt != "":
		_load_room(nxt)
	else:
		_go_main_menu()

func _draw() -> void:
	var bg_col: Color = Color(str(world_palette.get("bgBottom", "#3D2266")))
	var tile_fill: Color = Color(str(world_palette.get("tilePrimary", "#0B0813")))
	var tile_border: Color = Color(str(world_palette.get("tileBorder", "#9359E8")))

	# Background
	draw_rect(Rect2(0, 0, ROOM_W, ROOM_H), bg_col)

	# Platforms
	for plat in platforms:
		if not bool(plat["solid"]):
			continue
		var r := Rect2(float(plat["x"]), float(plat["y"]), float(plat["w"]), float(plat["h"]))
		var surf: String = str(plat["def"].get("surfaceType", "NORMAL"))
		if surf == "BOUNCE_PAD":
			draw_rect(r, Color("#FACC15"))
			draw_rect(r, Color("#180C06"), false, 2.0)
		else:
			draw_rect(r, tile_fill)
			draw_rect(r, Color("#DC2626") if bool(plat["is_dangerous"]) else tile_border, false, 1.5)

	# Switches
	for sw in switches:
		var sr := Rect2(float(sw["x"]), float(sw["y"]), float(sw["w"]), float(sw["h"]))
		draw_rect(sr, Color("#22C55E") if bool(sw["activated"]) else Color("#FACC15"))

	# Fragment
	if not fragment_collected and fragment_pos.x > 0.0:
		draw_rect(Rect2(fragment_pos.x - 6, fragment_pos.y - 6, 12, 12), Color("#FACC15"), false, 2.0)

	# Fake Doors & Real Exit Door
	for fd in fake_doors:
		var fr := Rect2(float(fd["x"]), float(fd["y"]), float(fd["w"]), float(fd["h"]))
		draw_rect(fr, Color("#FACC15"))
		draw_rect(fr.grow(-3), Color("#24140B"))

	var dr := Rect2(float(door["x"]), float(door["y"]), float(door["w"]), float(door["h"]))
	draw_rect(dr, Color("#4ADE80") if bool(door["open"]) else Color("#FACC15"))
	draw_rect(dr.grow(-3), Color("#140A05"))

	# Hazards (Spikes & Level Devil Spinning Cutting Blades)
	for hz in hazards:
		var ht: String = str(hz["type"])
		if ht == "POPUP_SPIKES" and str(hz["state"]) == "DORMANT":
			continue
		if ht == "CHASING_SAW_BLADE" and str(hz["state"]) == "DORMANT" and bool(hz["def"].get("hiddenUntilTrigger", false)):
			continue
		if ht == "SAW_GEAR" or ht == "CHASING_SAW_BLADE":
			var cx: float = float(hz["x"]) + float(hz["w"]) * 0.5
			var cy: float = float(hz["y"]) + float(hz["h"]) * 0.5
			var rad: float = minf(float(hz["w"]), float(hz["h"])) * 0.5
			var spin: float = float(hz["spin"])
			# 10 crimson-tipped razor teeth
			for t in range(10):
				var a: float = spin + (TAU / 10.0) * float(t)
				var p1 := Vector2(cx + cos(a - 0.22) * (rad * 0.72), cy + sin(a - 0.22) * (rad * 0.72))
				var p2 := Vector2(cx + cos(a) * (rad * 1.12), cy + sin(a) * (rad * 1.12))
				var p3 := Vector2(cx + cos(a + 0.22) * (rad * 0.72), cy + sin(a + 0.22) * (rad * 0.72))
				draw_colored_polygon(PackedVector2Array([p1, p2, p3]), Color("#DC2626"))
			draw_circle(Vector2(cx, cy), rad * 0.76, Color("#E2E8F0"))
			draw_circle(Vector2(cx, cy), rad * 0.30, Color("#DC2626"))
		else:
			var hr := Rect2(float(hz["x"]), float(hz["y"]), float(hz["w"]), float(hz["h"]))
			draw_rect(hr, Color("#DC2626"))

	# Player Silhouette
	if not is_dead:
		draw_rect(Rect2(px, py, pw, ph), Color("#140A05"))
		var ex: float = px + (10.0 if facing > 0 else 4.0)
		draw_rect(Rect2(ex, py + 6.0, 2.0, 4.0), Color("#FFF7E6"))
		draw_rect(Rect2(ex + 4.0, py + 6.0, 2.0, 4.0), Color("#FFF7E6"))

	# Particles
	for pt in particles:
		draw_rect(Rect2(float(pt["x"]) - 2, float(pt["y"]) - 2, 4, 4), pt["color"])

	# Minimal Level Devil HUD & Multi-Touch Android Pads
	_draw_touch_pad(rect_left, "<", touch_left)
	_draw_touch_pad(rect_right, ">", touch_right)
	_draw_touch_pad(rect_jump, "^", touch_jump)
	_draw_touch_pad(rect_restart, "R", false)
	_draw_touch_pad(rect_pause, "||", false)
	_draw_touch_pad(rect_exit, "X", false, Color("#7F1D1D"))

	# Top-left stage stamp
	var stage_txt: String = "%s  %d/%d" % [str(level_def.get("ruleCardText", "1-1")), _count_activated_switches(), int(door["required"])]
	draw_rect(Rect2(14, 8, 92, 24), Color("#24140B"))
	draw_rect(Rect2(14, 8, 92, 24), Color("#180C06"), false, 2.0)
	draw_string(ThemeDB.fallback_font, Vector2(22, 24), stage_txt, HORIZONTAL_ALIGNMENT_LEFT, -1, 12, Color("#FACC15"))

	# Shutter fade-in transition
	if transition_alpha > 0.0:
		draw_rect(Rect2(0, 0, ROOM_W, ROOM_H), Color(0.14, 0.08, 0.04, transition_alpha))

func _draw_touch_pad(r: Rect2, label: String, active: bool, base_col: Color = Color(0.141, 0.078, 0.043, 0.82)) -> void:
	draw_rect(r, Color("#FACC15") if active else base_col)
	draw_rect(r, Color("#180C06"), false, 2.0)
	draw_string(ThemeDB.fallback_font, r.position + Vector2(r.size.x * 0.5 - 6.0, r.size.y * 0.5 + 5.0), label, HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Color("#180C06") if active else Color("#FFF7E6"))
