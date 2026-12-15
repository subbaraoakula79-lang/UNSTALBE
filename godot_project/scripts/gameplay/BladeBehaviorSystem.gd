extends RefCounted
class_name BladeBehaviorSystem

## Reusable deterministic multi-mode blade & fast wall-emerging blade system for UNSTABLE.
## Supports 7 authored, non-random blade behaviors across multi-section scrolling rooms:
##   1. WALL_EMERGE          - Hidden inside left/right wall; fast horizontal thrust, brief hold, smooth retract.
##   2. VERTICAL_WALL_EMERGE - Hidden inside ceiling/floor; fast vertical thrust, brief hold, smooth retract.
##   3. TRIGGER_ACTIVATE     - Hidden/dormant until invisible trigger fires (with >=42px safe clearance),
##                             supporting triggerRect, triggerOnLandPlatformId, triggerX, triggerDistance,
##                             triggerAtTime, activationDelay, triggerBehind, or chainAfterTrapId.
##   4. TIMED_SURGE          - Deterministic wait -> rapid surge -> hold -> smooth return.
##   5. PATROL_HORIZONTAL    - Deterministic horizontal patrol with varied speed, range, phase & endpoint pause.
##   6. PATROL_VERTICAL      - Deterministic vertical patrol with varied speed, range, phase & endpoint pause.
##   7. STATIONARY_SPIN      - Fixed spinning anchor saw.

# Sun-Baked Vault hazard palette (zero purple/cyan)
const COL_TOOTH := Color("#E53935")
const COL_TOOTH_HIGHLIGHT := Color("#FF6B5A")
const COL_DISC := Color("#FFF4D9")
const COL_DISC_SHADE := Color("#C9B491")
const COL_HUB := Color("#23150C")
const COL_HUB_CORE := Color("#FACC15")
const MIN_SAFE_SPAWN_CLEARANCE: float = 42.0


static func resolve_blade_mode(hd: Dictionary, htype: String) -> String:
	var explicit_mode: String = str(hd.get("bladeMode", "")).to_upper()
	if explicit_mode != "":
		return explicit_mode
	if htype == "WALL_BLADE_EMERGE":
		return "WALL_EMERGE"
	if hd.has("patrolAxis") and hd.has("patrolRange") and hd.has("patrolSpeed"):
		return "PATROL_VERTICAL" if str(hd.get("patrolAxis", "x")) == "y" else "PATROL_HORIZONTAL"
	if hd.has("moveAxis") and hd.has("moveRange") and hd.has("moveSpeed"):
		return "PATROL_VERTICAL" if str(hd.get("moveAxis", "x")) == "y" else "PATROL_HORIZONTAL"
	return "STATIONARY_SPIN"


static func is_initially_dormant(hd: Dictionary, htype: String) -> bool:
	var mode: String = resolve_blade_mode(hd, htype)
	return mode == "WALL_EMERGE" or mode == "VERTICAL_WALL_EMERGE" or mode == "TRIGGER_ACTIVATE"


static func init_blade_runtime(hz: Dictionary, hd: Dictionary, htype: String) -> void:
	var mode: String = resolve_blade_mode(hd, htype)
	hz["blade_mode"] = mode
	hz["phase_state"] = "WAIT"
	hz["phase_timer"] = float(hd.get("initialDelay", hd.get("cyclePhase", 0.0)))
	hz["delay_timer"] = 0.0
	hz["active_elapsed"] = 0.0
	hz["completed_once"] = false
	hz["dash_triggered"] = false
	if is_initially_dormant(hd, htype):
		hz["state"] = "DORMANT"
		hz["lethal"] = false
	else:
		hz["state"] = "ACTIVE"
		hz["lethal"] = true


static func _check_extra_triggers(
	hd: Dictionary,
	px: float,
	py: float,
	pw: float,
	ph: float,
	elapsed_time: float,
	completed_trap_ids: Dictionary,
	landed_platform_ids: Dictionary
) -> bool:
	var chain_id: String = str(hd.get("chainAfterTrapId", ""))
	if chain_id != "":
		return bool(completed_trap_ids.get(chain_id, false))
	var land_pid: String = str(hd.get("triggerOnLandPlatformId", ""))
	if land_pid != "" and bool(landed_platform_ids.get(land_pid, false)):
		return true
	if hd.has("triggerAtTime") and elapsed_time >= float(hd["triggerAtTime"]):
		return true
	if typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
		var tr: Dictionary = hd["triggerRect"]
		var rx: float = float(tr.get("x", 0.0))
		var ry: float = float(tr.get("y", 0.0))
		var rw: float = float(tr.get("w", 0.0))
		var rh: float = float(tr.get("h", 0.0))
		if px < rx + rw and px + pw > rx and py < ry + rh and py + ph > ry:
			return true
	return false


static func step_blade(
	hz: Dictionary,
	hd: Dictionary,
	px: float,
	py: float,
	pw: float,
	ph: float,
	elapsed_time: float,
	spawn_grace: float,
	dt: float,
	completed_trap_ids: Dictionary = {},
	landed_platform_ids: Dictionary = {},
	pvx: float = 0.0,
	pvy: float = 0.0,
	room_w: float = 640.0,
	room_h: float = 360.0
) -> String:
	var mode: String = str(hz.get("blade_mode", resolve_blade_mode(hd, str(hz.get("type", "SAW_GEAR")))))
	var ox: float = float(hd.get("x", 0.0))
	var oy: float = float(hd.get("y", 0.0))
	var hw: float = float(hz.get("w", 24.0))
	var hh: float = float(hz.get("h", 24.0))
	var spin_dir: float = float(hd.get("spinDir", 1.0))
	var base_spin: float = float(hd.get("spinSpeed", 11.0))
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5
	var sound_cue: String = ""

	match mode:
		"STATIONARY_SPIN":
			hz["state"] = "ACTIVE"
			hz["lethal"] = true
			hz["x"] = ox
			hz["y"] = oy
			hz["spin"] = float(hz.get("spin", 0.0)) + base_spin * spin_dir * dt

		"PATROL_HORIZONTAL":
			hz["state"] = "ACTIVE"
			hz["lethal"] = true
			var rng_x: float = float(hd.get("patrolRange", hd.get("moveRange", 42.0)))
			var spd_x: float = float(hd.get("patrolSpeed", hd.get("moveSpeed", 2.4)))
			var phs_x: float = float(hd.get("movePhase", 0.0))
			var wave_x: float = _shaped_patrol_wave(elapsed_time * spd_x + phs_x, float(hd.get("endpointPause", 0.0)))
			hz["x"] = ox + wave_x * rng_x
			hz["y"] = oy
			hz["spin"] = float(hz.get("spin", 0.0)) + (base_spin + absf(spd_x) * 1.5) * spin_dir * dt

		"PATROL_VERTICAL":
			hz["state"] = "ACTIVE"
			hz["lethal"] = true
			var rng_y: float = float(hd.get("patrolRange", hd.get("moveRange", 38.0)))
			var spd_y: float = float(hd.get("patrolSpeed", hd.get("moveSpeed", 2.4)))
			var phs_y: float = float(hd.get("movePhase", 0.0))
			var wave_y: float = _shaped_patrol_wave(elapsed_time * spd_y + phs_y, float(hd.get("endpointPause", 0.0)))
			hz["x"] = ox
			hz["y"] = oy + wave_y * rng_y
			hz["spin"] = float(hz.get("spin", 0.0)) + (base_spin + absf(spd_y) * 1.5) * spin_dir * dt

		"TIMED_SURGE":
			hz["state"] = "ACTIVE"
			hz["lethal"] = true
			var tx: float = float(hd.get("dashTargetX", ox))
			var ty: float = float(hd.get("dashTargetY", oy))
			var dash_spd: float = float(hd.get("dashSpeed", 255.0))
			var ret_spd: float = float(hd.get("returnSpeed", dash_spd * 0.65))
			var wait_dur: float = float(hd.get("cycleWait", 1.05))
			var hold_dur: float = float(hd.get("holdDuration", 0.28))
			var pstate: String = str(hz.get("phase_state", "WAIT"))

			if pstate == "WAIT":
				hz["x"] = ox
				hz["y"] = oy
				hz["spin"] = float(hz.get("spin", 0.0)) + (base_spin * 0.7) * spin_dir * dt
				hz["phase_timer"] = float(hz.get("phase_timer", 0.0)) + dt
				if float(hz["phase_timer"]) >= wait_dur:
					hz["phase_state"] = "SURGE"
					hz["phase_timer"] = 0.0
			elif pstate == "SURGE":
				hz["spin"] = float(hz.get("spin", 0.0)) + (base_spin * 2.2) * spin_dir * dt
				var cur_p := Vector2(float(hz["x"]), float(hz["y"]))
				var dst_p := Vector2(tx, ty)
				var nxt_p: Vector2 = cur_p.move_toward(dst_p, dash_spd * dt)
				hz["x"] = nxt_p.x
				hz["y"] = nxt_p.y
				if nxt_p.distance_to(dst_p) <= 0.8:
					hz["x"] = tx
					hz["y"] = ty
					hz["phase_state"] = "HOLD"
					hz["phase_timer"] = hold_dur
			elif pstate == "HOLD":
				hz["spin"] = float(hz.get("spin", 0.0)) + (base_spin * 1.4) * spin_dir * dt
				hz["phase_timer"] = float(hz.get("phase_timer", 0.0)) - dt
				if float(hz["phase_timer"]) <= 0.0:
					hz["phase_state"] = "RETURN"
			elif pstate == "RETURN":
				hz["spin"] = float(hz.get("spin", 0.0)) + base_spin * spin_dir * dt
				var cur_r := Vector2(float(hz["x"]), float(hz["y"]))
				var org_r := Vector2(ox, oy)
				var nxt_r: Vector2 = cur_r.move_toward(org_r, ret_spd * dt)
				hz["x"] = nxt_r.x
				hz["y"] = nxt_r.y
				if nxt_r.distance_to(org_r) <= 0.8:
					hz["x"] = ox
					hz["y"] = oy
					hz["phase_state"] = "WAIT"
					hz["phase_timer"] = 0.0
					hz["completed_once"] = true

		"WALL_EMERGE":
			var target_x: float = float(hd.get("dashTargetX", 320.0))
			var trig_x: float = float(hd.get("triggerX", 320.0))
			var spd: float = float(hd.get("dashSpeed", 300.0))
			var hold_d: float = float(hd.get("holdDuration", 0.24))
			var ret_mult: float = float(hd.get("retractMultiplier", 0.80))
			var band_y: float = float(hd.get("triggerBandY", 92.0))
			var delay_s: float = float(hd.get("activationDelay", 0.0))
			var behind_mode: bool = bool(hd.get("triggerBehind", false))
			var chases_left: bool = target_x < ox
			var hcy: float = oy + hh * 0.5
			var state_w: String = str(hz.get("state", "DORMANT"))

			if state_w == "DORMANT":
				hz["lethal"] = false
				hz["x"] = ox
				hz["y"] = oy
				if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)):
					var dist_mouth: float = Vector2(pcx - (ox + hw * 0.5), pcy - hcy).length()
					var hit_trig: bool = false
					if dist_mouth >= 26.0:
						if str(hd.get("chainAfterTrapId", "")) != "" or str(hd.get("triggerOnLandPlatformId", "")) != "" or hd.has("triggerAtTime") or typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
							hit_trig = _check_extra_triggers(hd, px, py, pw, ph, elapsed_time, completed_trap_ids, landed_platform_ids)
						elif absf(pcy - hcy) <= band_y:
							if behind_mode:
								hit_trig = (px >= trig_x) if not chases_left else (px <= trig_x)
							else:
								hit_trig = (px >= trig_x) if chases_left else (px <= trig_x)
					if hit_trig:
						hz["dash_triggered"] = true
						if bool(hd.get("predictiveFollow", false)):
							var lead: float = float(hd.get("predictiveLead", 0.24))
							var pred_y: float = pcy + pvy * lead - hh * 0.5
							hz["y"] = clampf(pred_y, maxf(24.0, oy - 48.0), minf(room_h - 40.0, oy + 48.0))
						if delay_s > 0.01:
							hz["state"] = "DELAY"
							hz["delay_timer"] = delay_s
						else:
							hz["state"] = "ACTIVE"
							hz["timer"] = 0.0
							hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
							sound_cue = "blade_chase"
			elif state_w == "DELAY":
				hz["lethal"] = false
				hz["delay_timer"] = float(hz.get("delay_timer", 0.0)) - dt
				if float(hz["delay_timer"]) <= 0.0:
					if bool(hd.get("predictiveFollow", false)):
						var lead_d: float = float(hd.get("predictiveLead", 0.24))
						var pred_yd: float = pcy + pvy * lead_d - hh * 0.5
						hz["y"] = clampf(pred_yd, maxf(24.0, oy - 48.0), minf(room_h - 40.0, oy + 48.0))
					hz["state"] = "ACTIVE"
					hz["timer"] = 0.0
					hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
					sound_cue = "blade_chase"
			elif state_w == "ACTIVE":
				hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
				hz["spin"] = float(hz.get("spin", 0.0)) + 26.0 * spin_dir * dt
				if float(hz.get("timer", 0.0)) <= 0.0:
					hz["x"] = move_toward(float(hz["x"]), target_x, spd * dt)
					if absf(float(hz["x"]) - target_x) <= 1.2:
						hz["x"] = target_x
						hz["timer"] = hold_d
				else:
					hz["timer"] = float(hz["timer"]) - dt
					if float(hz["timer"]) <= 0.0:
						hz["state"] = "COOLDOWN"
						hz["lethal"] = false
			elif state_w == "COOLDOWN":
				hz["lethal"] = false
				hz["spin"] = float(hz.get("spin", 0.0)) + 15.0 * spin_dir * dt
				hz["x"] = move_toward(float(hz["x"]), ox, spd * ret_mult * dt)
				if absf(float(hz["x"]) - ox) <= 1.2:
					hz["x"] = ox
					hz["state"] = "DORMANT"
					hz["completed_once"] = true

		"VERTICAL_WALL_EMERGE":
			var target_y: float = float(hd.get("dashTargetY", 180.0))
			var trig_x_v: float = float(hd.get("triggerX", ox))
			var spd_v: float = float(hd.get("dashSpeed", 300.0))
			var hold_v: float = float(hd.get("holdDuration", 0.24))
			var ret_mult_v: float = float(hd.get("retractMultiplier", 0.80))
			var band_x: float = float(hd.get("triggerBandX", 60.0))
			var delay_v: float = float(hd.get("activationDelay", 0.0))
			var state_v: String = str(hz.get("state", "DORMANT"))
			var hcx_v: float = ox + hw * 0.5

			if state_v == "DORMANT":
				hz["lethal"] = false
				hz["x"] = ox
				hz["y"] = oy
				if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)):
					var dist_origin: float = Vector2(pcx - hcx_v, pcy - (oy + hh * 0.5)).length()
					var hit_v: bool = false
					if dist_origin >= MIN_SAFE_SPAWN_CLEARANCE:
						if str(hd.get("chainAfterTrapId", "")) != "" or str(hd.get("triggerOnLandPlatformId", "")) != "" or hd.has("triggerAtTime") or typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
							hit_v = _check_extra_triggers(hd, px, py, pw, ph, elapsed_time, completed_trap_ids, landed_platform_ids)
						elif hd.has("triggerX"):
							hit_v = absf(pcx - trig_x_v) <= band_x
						else:
							hit_v = absf(pcx - hcx_v) <= band_x
					if hit_v:
						hz["dash_triggered"] = true
						if bool(hd.get("predictiveFollow", false)):
							var lead_v: float = float(hd.get("predictiveLead", 0.28))
							var pred_x: float = pcx + pvx * lead_v - hw * 0.5
							hz["x"] = clampf(pred_x, maxf(20.0, ox - 56.0), minf(room_w - 44.0, ox + 56.0))
						if delay_v > 0.01:
							hz["state"] = "DELAY"
							hz["delay_timer"] = delay_v
						else:
							hz["state"] = "ACTIVE"
							hz["timer"] = 0.0
							hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
							sound_cue = "blade_chase"
			elif state_v == "DELAY":
				hz["lethal"] = false
				hz["delay_timer"] = float(hz.get("delay_timer", 0.0)) - dt
				if float(hz["delay_timer"]) <= 0.0:
					if bool(hd.get("predictiveFollow", false)):
						var lead_vd: float = float(hd.get("predictiveLead", 0.28))
						var pred_xd: float = pcx + pvx * lead_vd - hw * 0.5
						hz["x"] = clampf(pred_xd, maxf(20.0, ox - 56.0), minf(room_w - 44.0, ox + 56.0))
					hz["state"] = "ACTIVE"
					hz["timer"] = 0.0
					hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
					sound_cue = "blade_chase"
			elif state_v == "ACTIVE":
				hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
				hz["spin"] = float(hz.get("spin", 0.0)) + 26.0 * spin_dir * dt
				if float(hz.get("timer", 0.0)) <= 0.0:
					hz["y"] = move_toward(float(hz["y"]), target_y, spd_v * dt)
					if absf(float(hz["y"]) - target_y) <= 1.2:
						hz["y"] = target_y
						hz["timer"] = hold_v
				else:
					hz["timer"] = float(hz["timer"]) - dt
					if float(hz["timer"]) <= 0.0:
						hz["state"] = "COOLDOWN"
						hz["lethal"] = false
			elif state_v == "COOLDOWN":
				hz["lethal"] = false
				hz["spin"] = float(hz.get("spin", 0.0)) + 15.0 * spin_dir * dt
				hz["y"] = move_toward(float(hz["y"]), oy, spd_v * ret_mult_v * dt)
				if absf(float(hz["y"]) - oy) <= 1.2:
					hz["y"] = oy
					hz["state"] = "DORMANT"
					hz["completed_once"] = true

		"TRIGGER_ACTIVATE":
			var state_t: String = str(hz.get("state", "DORMANT"))
			var origin_c := Vector2(ox + hw * 0.5, oy + hh * 0.5)
			var delay_t: float = float(hd.get("activationDelay", 0.0))
			if state_t == "DORMANT":
				hz["lethal"] = false
				hz["x"] = ox
				hz["y"] = oy
				if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)):
					var dist_p: float = Vector2(pcx - origin_c.x, pcy - origin_c.y).length()
					var safe_clearance: bool = dist_p >= MIN_SAFE_SPAWN_CLEARANCE
					var trig_hit: bool = false
					if safe_clearance:
						if str(hd.get("chainAfterTrapId", "")) != "" or str(hd.get("triggerOnLandPlatformId", "")) != "" or hd.has("triggerAtTime") or typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
							trig_hit = _check_extra_triggers(hd, px, py, pw, ph, elapsed_time, completed_trap_ids, landed_platform_ids)
						elif hd.has("triggerX"):
							var tx_t: float = float(hd["triggerX"])
							var band_t: float = float(hd.get("triggerBandY", 92.0))
							if absf(pcy - origin_c.y) <= band_t:
								trig_hit = (px >= tx_t) if (tx_t <= origin_c.x) else (px <= tx_t)
						elif hd.has("triggerDistance"):
							trig_hit = dist_p <= float(hd["triggerDistance"])
					if trig_hit:
						hz["dash_triggered"] = true
						if delay_t > 0.01:
							hz["state"] = "DELAY"
							hz["delay_timer"] = delay_t
						else:
							hz["state"] = "ACTIVE"
							hz["lethal"] = true
							hz["active_elapsed"] = 0.0
							hz["timer"] = 0.0
							sound_cue = "blade_chase"
			elif state_t == "DELAY":
				hz["lethal"] = false
				hz["delay_timer"] = float(hz.get("delay_timer", 0.0)) - dt
				if float(hz["delay_timer"]) <= 0.0:
					var dist_now: float = Vector2(pcx - origin_c.x, pcy - origin_c.y).length()
					if dist_now >= MIN_SAFE_SPAWN_CLEARANCE * 0.75:
						hz["state"] = "ACTIVE"
						hz["lethal"] = true
						hz["active_elapsed"] = 0.0
						hz["timer"] = 0.0
						sound_cue = "blade_chase"
			elif state_t == "ACTIVE":
				hz["lethal"] = true
				hz["active_elapsed"] = float(hz.get("active_elapsed", 0.0)) + dt
				hz["spin"] = float(hz.get("spin", 0.0)) + (base_spin * 1.9) * spin_dir * dt
				if hd.has("dashTargetX") or hd.has("dashTargetY"):
					var t_dst := Vector2(float(hd.get("dashTargetX", ox)), float(hd.get("dashTargetY", oy)))
					var t_spd: float = float(hd.get("dashSpeed", 220.0))
					var cur_t := Vector2(float(hz["x"]), float(hz["y"]))
					var nxt_t: Vector2 = cur_t.move_toward(t_dst, t_spd * dt)
					hz["x"] = nxt_t.x
					hz["y"] = nxt_t.y
					if bool(hd.get("retractAfterHold", false)) and nxt_t.distance_to(t_dst) <= 1.2:
						if float(hz.get("timer", 0.0)) <= 0.0:
							hz["timer"] = float(hd.get("holdDuration", 0.28))
						else:
							hz["timer"] = float(hz["timer"]) - dt
							if float(hz["timer"]) <= 0.0:
								hz["state"] = "COOLDOWN"
								hz["lethal"] = false
				elif hd.has("moveAxis") or hd.has("patrolAxis"):
					var ax: String = str(hd.get("patrolAxis", hd.get("moveAxis", "x")))
					var r_t: float = float(hd.get("patrolRange", hd.get("moveRange", 38.0)))
					var s_t: float = float(hd.get("patrolSpeed", hd.get("moveSpeed", 2.5)))
					var off_t: float = sin(float(hz["active_elapsed"]) * s_t) * r_t
					hz["x"] = ox + (off_t if ax == "x" else 0.0)
					hz["y"] = oy + (off_t if ax == "y" else 0.0)
			elif state_t == "COOLDOWN":
				hz["lethal"] = false
				hz["spin"] = float(hz.get("spin", 0.0)) + base_spin * spin_dir * dt
				var cur_c := Vector2(float(hz["x"]), float(hz["y"]))
				var org_c := Vector2(ox, oy)
				var nxt_c: Vector2 = cur_c.move_toward(org_c, float(hd.get("dashSpeed", 220.0)) * 0.78 * dt)
				hz["x"] = nxt_c.x
				hz["y"] = nxt_c.y
				if nxt_c.distance_to(org_c) <= 1.2:
					hz["x"] = ox
					hz["y"] = oy
					hz["state"] = "DORMANT"
					hz["completed_once"] = true

	return sound_cue


static func _shaped_patrol_wave(angle: float, endpoint_pause: float) -> float:
	var s: float = sin(angle)
	if endpoint_pause <= 0.01:
		return s
	var k: float = clampf(1.0 + endpoint_pause * 1.4, 1.0, 2.2)
	return clampf(s * k, -1.0, 1.0)


static func is_visible_in_room(hz: Dictionary, room_w: float = 640.0, room_h: float = 360.0) -> bool:
	var state: String = str(hz.get("state", "ACTIVE"))
	if state == "DORMANT" or state == "DELAY":
		return false
	var hx: float = float(hz.get("x", 0.0))
	var hy: float = float(hz.get("y", 0.0))
	var hw: float = float(hz.get("w", 24.0))
	var hh: float = float(hz.get("h", 24.0))
	if hx + hw <= 16.0 or hx >= room_w - 16.0 or hy + hh <= 20.0 or hy >= room_h - 8.0:
		return false
	return true


static func _draw_poly_clipped(canvas: CanvasItem, poly: PackedVector2Array, clip_poly: PackedVector2Array, col: Color) -> void:
	var clipped: Array[PackedVector2Array] = Geometry2D.intersect_polygons(poly, clip_poly)
	for cp in clipped:
		if cp.size() >= 3:
			canvas.draw_colored_polygon(cp, col)


static func _make_circle_poly(center: Vector2, rad: float, segs: int = 16) -> PackedVector2Array:
	var pts := PackedVector2Array()
	pts.resize(segs)
	for i in range(segs):
		var a: float = (TAU / float(segs)) * float(i)
		pts[i] = Vector2(center.x + cos(a) * rad, center.y + sin(a) * rad)
	return pts


static func draw_blade(canvas: CanvasItem, hz: Dictionary, room_w: float = 640.0, room_h: float = 360.0) -> void:
	if not is_visible_in_room(hz, room_w, room_h):
		return
	var hx: float = roundf(float(hz["x"]))
	var hy: float = roundf(float(hz["y"]))
	var hw: float = float(hz["w"])
	var hh: float = float(hz["h"])
	var cx: float = hx + hw * 0.5
	var cy: float = hy + hh * 0.5
	var rad: float = minf(hw, hh) * 0.5
	var spin: float = float(hz.get("spin", 0.0))

	var min_x: float = 16.0
	var max_x: float = maxf(17.0, room_w - 16.0)
	var min_y: float = 20.0
	var max_y: float = maxf(21.0, room_h - 8.0)
	var outer_r: float = rad * 1.15
	var fully_inside: bool = (cx - outer_r >= min_x and cx + outer_r <= max_x and cy - outer_r >= min_y and cy + outer_r <= max_y)

	if fully_inside:
		# Fast unclipped path when blade is completely inside room boundaries
		for t in range(10):
			var a: float = spin + (TAU / 10.0) * float(t)
			var p1 := Vector2(cx + cos(a - 0.22) * (rad * 0.70), cy + sin(a - 0.22) * (rad * 0.70))
			var p2 := Vector2(cx + cos(a) * (rad * 1.14), cy + sin(a) * (rad * 1.14))
			var p3 := Vector2(cx + cos(a + 0.22) * (rad * 0.70), cy + sin(a + 0.22) * (rad * 0.70))
			canvas.draw_colored_polygon(PackedVector2Array([p1, p2, p3]), COL_TOOTH if (t % 2 == 0) else COL_TOOTH_HIGHLIGHT)

		canvas.draw_circle(Vector2(cx, cy), rad * 0.76, COL_DISC)
		canvas.draw_circle(Vector2(cx, cy), rad * 0.52, COL_DISC_SHADE)
		canvas.draw_circle(Vector2(cx, cy), rad * 0.32, COL_HUB)
		canvas.draw_circle(Vector2(cx, cy), rad * 0.14, COL_HUB_CORE)
		return

	var clip_poly := PackedVector2Array([
		Vector2(min_x, min_y),
		Vector2(max_x, min_y),
		Vector2(max_x, max_y),
		Vector2(min_x, max_y)
	])
	for t in range(10):
		var a: float = spin + (TAU / 10.0) * float(t)
		var p1 := Vector2(cx + cos(a - 0.22) * (rad * 0.70), cy + sin(a - 0.22) * (rad * 0.70))
		var p2 := Vector2(cx + cos(a) * (rad * 1.14), cy + sin(a) * (rad * 1.14))
		var p3 := Vector2(cx + cos(a + 0.22) * (rad * 0.70), cy + sin(a + 0.22) * (rad * 0.70))
		_draw_poly_clipped(canvas, PackedVector2Array([p1, p2, p3]), clip_poly, COL_TOOTH if (t % 2 == 0) else COL_TOOTH_HIGHLIGHT)

	var c := Vector2(cx, cy)
	_draw_poly_clipped(canvas, _make_circle_poly(c, rad * 0.76, 16), clip_poly, COL_DISC)
	_draw_poly_clipped(canvas, _make_circle_poly(c, rad * 0.52, 14), clip_poly, COL_DISC_SHADE)
	_draw_poly_clipped(canvas, _make_circle_poly(c, rad * 0.32, 12), clip_poly, COL_HUB)
	_draw_poly_clipped(canvas, _make_circle_poly(c, rad * 0.14, 8), clip_poly, COL_HUB_CORE)

