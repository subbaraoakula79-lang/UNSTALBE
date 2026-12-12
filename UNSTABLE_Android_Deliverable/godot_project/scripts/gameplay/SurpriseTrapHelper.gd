extends RefCounted
class_name SurpriseTrapHelper

## Modular helper for UNSTABLE 2.0 fast wall-emerging traps:
## - WALL_BLADE_EMERGE: Delegates to BladeBehaviorSystem for fast horizontal/vertical wall-emerging blades.
## - WALL_TRIDENT: High-speed three-pronged coral-orange & steel trident that thrusts cleanly from a hidden
##                 wall slot, pauses briefly for holdDuration, and retracts smoothly. Supports activationDelay,
##                 triggerBehind, triggerDistance/triggerX, chainAfterTrapId, and strict protruding hitbox sync.

const COL_DANGER := Color("#FF633F")
const COL_DANGER_DARK := Color("#C93A2B")
const COL_DANGER_TIP := Color("#FFD21C")
const COL_STEEL := Color("#8BA5B8")
const COL_STEEL_BRIGHT := Color("#E4F1FA")
const COL_NAVY_TRIM := Color("#092441")


static func step_wall_blade_emerge(
	hz: Dictionary,
	hd: Dictionary,
	px: float,
	py: float,
	pw: float,
	ph: float,
	spawn_grace: float,
	dt: float,
	completed_trap_ids: Dictionary = {}
) -> String:
	if str(hz.get("blade_mode", "")) == "":
		hz["blade_mode"] = BladeBehaviorSystem.resolve_blade_mode(hd, "WALL_BLADE_EMERGE")
	return BladeBehaviorSystem.step_blade(hz, hd, px, py, pw, ph, 0.0, spawn_grace, dt, completed_trap_ids)


static func step_wall_trident(
	hz: Dictionary,
	hd: Dictionary,
	px: float,
	py: float,
	pw: float,
	ph: float,
	spawn_grace: float,
	dt: float,
	completed_trap_ids: Dictionary = {}
) -> String:
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5
	var ox: float = float(hd.get("x", 0.0))
	var oy: float = float(hd.get("y", 0.0))
	var hw: float = float(hz.get("w", 56.0))
	var hh: float = float(hz.get("h", 16.0))
	var target_x: float = float(hd.get("dashTargetX", ox))
	var trig_x: float = float(hd.get("triggerX", ox))
	var spd: float = float(hd.get("dashSpeed", 355.0))
	var ret_spd: float = float(hd.get("retractSpeed", spd * 0.72))
	var hold_dur: float = clampf(float(hd.get("holdDuration", 0.52)), 0.22, 1.4)
	var band_y: float = float(hd.get("triggerBandY", 74.0))
	var delay_s: float = float(hd.get("activationDelay", 0.0))
	var chain_id: String = str(hd.get("chainAfterTrapId", ""))
	var behind_mode: bool = bool(hd.get("triggerBehind", false))
	var emerges_leftward: bool = target_x < ox
	var hcy: float = oy + hh * 0.5
	var state: String = str(hz.get("state", "DORMANT"))
	var sound_cue: String = ""

	if state == "DORMANT":
		hz["lethal"] = false
		hz["x"] = ox
		hz["y"] = oy
		if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)):
			var wall_slot_x: float = 624.0 if emerges_leftward else 16.0
			var dist_slot: float = Vector2(pcx - wall_slot_x, pcy - hcy).length()
			var safe_from_slot: bool = dist_slot >= 22.0
			var hit_trig: bool = false
			if chain_id != "":
				hit_trig = bool(completed_trap_ids.get(chain_id, false)) and safe_from_slot
			elif absf(pcy - hcy) <= band_y and safe_from_slot:
				if hd.has("triggerDistance"):
					hit_trig = dist_slot <= float(hd["triggerDistance"])
				elif behind_mode:
					hit_trig = (px <= trig_x) if emerges_leftward else (px >= trig_x)
				else:
					hit_trig = (px >= trig_x) if emerges_leftward else (px <= trig_x)
			if hit_trig:
				hz["dash_triggered"] = true
				if delay_s > 0.01:
					hz["state"] = "DELAY"
					hz["delay_timer"] = delay_s
				else:
					hz["state"] = "ACTIVE"
					hz["timer"] = 0.0
					hz["lethal"] = true
					sound_cue = "trident_thrust"
	elif state == "DELAY":
		hz["lethal"] = false
		hz["delay_timer"] = float(hz.get("delay_timer", 0.0)) - dt
		if float(hz["delay_timer"]) <= 0.0:
			hz["state"] = "ACTIVE"
			hz["timer"] = 0.0
			hz["lethal"] = true
			sound_cue = "trident_thrust"
	elif state == "ACTIVE":
		hz["lethal"] = true
		if float(hz.get("timer", 0.0)) <= 0.0:
			# Crisp high-speed lunge with subtle ease-out lock at peak extension
			var dist_rem: float = absf(float(hz["x"]) - target_x)
			var total_span: float = maxf(1.0, absf(ox - target_x))
			var ease_k: float = clampf(0.55 + 0.70 * (dist_rem / total_span), 0.55, 1.20)
			hz["x"] = move_toward(float(hz["x"]), target_x, spd * ease_k * dt)
			if absf(float(hz["x"]) - target_x) <= 0.8:
				hz["x"] = target_x
				hz["timer"] = hold_dur
		else:
			hz["timer"] = float(hz["timer"]) - dt
			if float(hz["timer"]) <= 0.0:
				hz["state"] = "COOLDOWN"
				hz["lethal"] = false
	elif state == "COOLDOWN":
		hz["lethal"] = false
		hz["x"] = move_toward(float(hz["x"]), ox, ret_spd * dt)
		if absf(float(hz["x"]) - ox) <= 0.8:
			hz["x"] = ox
			hz["state"] = "DORMANT"
			hz["completed_once"] = true
			hz["w"] = hw
	return sound_cue


static func get_wall_trident_hitbox(hz: Dictionary) -> Rect2:
	if str(hz.get("state", "DORMANT")) != "ACTIVE" or not bool(hz.get("lethal", false)):
		return Rect2()
	var hx: float = float(hz["x"])
	var hy: float = float(hz["y"])
	var hw: float = float(hz["w"])
	var hh: float = float(hz["h"])
	var vis_left: float = maxf(16.0, hx + 2.0)
	var vis_right: float = minf(624.0, hx + hw - 2.0)
	if vis_right <= vis_left + 3.0:
		return Rect2()
	return Rect2(vis_left, hy + 2.0, vis_right - vis_left, maxf(4.0, hh - 4.0))


static func draw_wall_trident(canvas: CanvasItem, hz: Dictionary) -> void:
	var st: String = str(hz.get("state", "DORMANT"))
	if st == "DORMANT" or st == "DELAY":
		return
	var hx: float = roundf(float(hz["x"]))
	var hy: float = roundf(float(hz["y"]))
	var hw: float = float(hz["w"])
	var hh: float = float(hz["h"])
	var hd: Dictionary = hz["def"]
	var target_x: float = float(hd.get("dashTargetX", hx))
	var ox: float = float(hd.get("x", hx))
	var pointing_left: bool = target_x < ox

	# Clamp draw strictly within visible inner walls [16..624]
	var vis_left: float = maxf(16.0, hx)
	var vis_right: float = minf(624.0, hx + hw)
	if vis_right <= vis_left + 2.0:
		return

	var shaft_h: float = 4.0
	var shaft_y: float = hy + (hh - shaft_h) * 0.5
	if pointing_left:
		var head_len: float = 16.0
		var shaft_start: float = maxf(vis_left, hx + head_len)
		if vis_right > shaft_start:
			canvas.draw_rect(Rect2(shaft_start, shaft_y, vis_right - shaft_start, shaft_h), COL_STEEL)
			canvas.draw_rect(Rect2(shaft_start, shaft_y + 1.0, vis_right - shaft_start, 2.0), COL_STEEL_BRIGHT)
		var crown_x: float = maxf(vis_left, hx + head_len - 4.0)
		canvas.draw_rect(Rect2(crown_x, hy + 1.0, 4.0, hh - 2.0), COL_NAVY_TRIM)
		canvas.draw_rect(Rect2(crown_x + 1.0, hy + 2.0, 2.0, hh - 4.0), COL_DANGER_DARK)
		canvas.draw_rect(Rect2(maxf(vis_left, hx + 2.0), hy, minf(12.0, maxf(0.0, crown_x - vis_left)), 4.0), COL_DANGER)
		canvas.draw_rect(Rect2(maxf(vis_left, hx), shaft_y, minf(15.0, maxf(0.0, crown_x - vis_left)), shaft_h), COL_DANGER_TIP)
		canvas.draw_rect(Rect2(maxf(vis_left, hx + 2.0), hy + hh - 4.0, minf(12.0, maxf(0.0, crown_x - vis_left)), 4.0), COL_DANGER)
	else:
		var head_len_r: float = 16.0
		var shaft_end: float = minf(vis_right, hx + hw - head_len_r)
		if shaft_end > vis_left:
			canvas.draw_rect(Rect2(vis_left, shaft_y, shaft_end - vis_left, shaft_h), COL_STEEL)
			canvas.draw_rect(Rect2(vis_left, shaft_y + 1.0, shaft_end - vis_left, 2.0), COL_STEEL_BRIGHT)
		var crown_xr: float = minf(vis_right - 4.0, hx + hw - head_len_r)
		canvas.draw_rect(Rect2(crown_xr, hy + 1.0, 4.0, hh - 2.0), COL_NAVY_TRIM)
		canvas.draw_rect(Rect2(crown_xr + 1.0, hy + 2.0, 2.0, hh - 4.0), COL_DANGER_DARK)
		var prong_start: float = crown_xr + 4.0
		var prong_w: float = maxf(0.0, minf(12.0, vis_right - prong_start))
		if prong_w > 0.0:
			canvas.draw_rect(Rect2(prong_start, hy, prong_w, 4.0), COL_DANGER)
			canvas.draw_rect(Rect2(prong_start, shaft_y, minf(15.0, maxf(0.0, vis_right - prong_start)), shaft_h), COL_DANGER_TIP)
			canvas.draw_rect(Rect2(prong_start, hy + hh - 4.0, prong_w, 4.0), COL_DANGER)


static func draw_wall_blade(canvas: CanvasItem, hz: Dictionary) -> void:
	BladeBehaviorSystem.draw_blade(canvas, hz)
