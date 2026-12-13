extends RefCounted
class_name SurpriseTrapHelper

## Modular helper for UNSTABLE fast wall-emerging traps across multi-section scrolling rooms:
## - WALL_BLADE_EMERGE: Delegates to BladeBehaviorSystem (horizontal & vertical wall thrusts).
## - WALL_TRIDENT: High-speed three-pronged Sun-Baked Vault crimson/gold trident that stays hidden
##                 inside walls, ceilings, or floors while dormant, thrusts out rapidly when triggered,
##                 holds briefly, and retracts smoothly. Supports BOTH HORIZONTAL and VERTICAL axes,
##                 multi-section dynamic roomWidth, activationDelay, triggerRect, triggerOnLandPlatformId,
##                 triggerAtTime, triggerBehind, chainAfterTrapId, and strict protruding hitbox sync.

const COL_DANGER := Color("#E53935")
const COL_DANGER_DARK := Color("#A31F1D")
const COL_DANGER_TIP := Color("#FACC15")
const COL_STEEL := Color("#C9B491")
const COL_STEEL_BRIGHT := Color("#FFF4D9")
const COL_HUB_TRIM := Color("#23150C")


static func step_wall_blade_emerge(
	hz: Dictionary,
	hd: Dictionary,
	px: float,
	py: float,
	pw: float,
	ph: float,
	spawn_grace: float,
	dt: float,
	completed_trap_ids: Dictionary = {},
	landed_platform_ids: Dictionary = {}
) -> String:
	if str(hz.get("blade_mode", "")) == "":
		hz["blade_mode"] = BladeBehaviorSystem.resolve_blade_mode(hd, "WALL_BLADE_EMERGE")
	return BladeBehaviorSystem.step_blade(hz, hd, px, py, pw, ph, 0.0, spawn_grace, dt, completed_trap_ids, landed_platform_ids)


static func is_vertical_trident(hd: Dictionary) -> bool:
	var ax: String = str(hd.get("tridentAxis", "")).to_upper()
	if ax == "VERTICAL":
		return true
	if ax == "HORIZONTAL":
		return false
	return hd.has("dashTargetY") and not hd.has("dashTargetX")


static func step_wall_trident(
	hz: Dictionary,
	hd: Dictionary,
	px: float,
	py: float,
	pw: float,
	ph: float,
	spawn_grace: float,
	dt: float,
	completed_trap_ids: Dictionary = {},
	room_w: float = 640.0,
	elapsed_time: float = 0.0,
	landed_platform_ids: Dictionary = {},
	pvx: float = 0.0,
	pvy: float = 0.0,
	room_h: float = 360.0
) -> String:
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5
	var ox: float = float(hd.get("x", 0.0))
	var oy: float = float(hd.get("y", 0.0))
	var hw: float = float(hz.get("w", 56.0))
	var hh: float = float(hz.get("h", 16.0))
	var vertical: bool = is_vertical_trident(hd)
	var spd: float = float(hd.get("dashSpeed", 370.0))
	var ret_spd: float = float(hd.get("retractSpeed", spd * 0.74))
	var hold_dur: float = clampf(float(hd.get("holdDuration", 0.42)), 0.20, 1.4)
	var delay_s: float = float(hd.get("activationDelay", 0.0))
	var chain_id: String = str(hd.get("chainAfterTrapId", ""))
	var land_pid: String = str(hd.get("triggerOnLandPlatformId", ""))
	var behind_mode: bool = bool(hd.get("triggerBehind", false))
	var state: String = str(hz.get("state", "DORMANT"))
	var sound_cue: String = ""

	if vertical:
		var target_y: float = float(hd.get("dashTargetY", oy + 140.0))
		var trig_x_v: float = float(hd.get("triggerX", ox))
		var band_x: float = float(hd.get("triggerBandX", 58.0))
		var emerges_down: bool = target_y > oy
		var hcx: float = ox + hw * 0.5
		var slot_y: float = float(hd.get("slotCoord", 24.0 if emerges_down else 348.0))

		if state == "DORMANT":
			hz["lethal"] = false
			hz["x"] = ox
			hz["y"] = oy
			if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)):
				var dist_mouth: float = Vector2(pcx - hcx, pcy - slot_y).length()
				var safe_from_slot: bool = dist_mouth >= 28.0
				var hit_v: bool = false
				if safe_from_slot:
					if chain_id != "":
						hit_v = bool(completed_trap_ids.get(chain_id, false))
					elif land_pid != "":
						hit_v = bool(landed_platform_ids.get(land_pid, false))
					elif hd.has("triggerAtTime"):
						hit_v = elapsed_time >= float(hd["triggerAtTime"])
					elif typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
						var tr_v: Dictionary = hd["triggerRect"]
						hit_v = px < float(tr_v.get("x", 0)) + float(tr_v.get("w", 0)) and px + pw > float(tr_v.get("x", 0)) and py < float(tr_v.get("y", 0)) + float(tr_v.get("h", 0)) and py + ph > float(tr_v.get("y", 0))
					elif hd.has("triggerX"):
						hit_v = absf(pcx - trig_x_v) <= band_x
					else:
						hit_v = absf(pcx - hcx) <= band_x
				if hit_v:
					hz["dash_triggered"] = true
					if bool(hd.get("predictiveFollow", false)):
						var lead_v: float = float(hd.get("predictiveLead", 0.28))
						var pred_x: float = pcx + pvx * lead_v - hw * 0.5
						hz["x"] = clampf(pred_x, maxf(20.0, ox - 56.0), minf(room_w - 44.0, ox + 56.0))
					if delay_s > 0.01:
						hz["state"] = "DELAY"
						hz["delay_timer"] = delay_s
					else:
						hz["state"] = "ACTIVE"
						hz["timer"] = 0.0
						hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
						sound_cue = "trident_thrust"
		elif state == "DELAY":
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
				sound_cue = "trident_thrust"
		elif state == "ACTIVE":
			hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
			if float(hz.get("timer", 0.0)) <= 0.0:
				var dist_rem_v: float = absf(float(hz["y"]) - target_y)
				var total_span_v: float = maxf(1.0, absf(oy - target_y))
				var ease_kv: float = clampf(0.55 + 0.70 * (dist_rem_v / total_span_v), 0.55, 1.20)
				hz["y"] = move_toward(float(hz["y"]), target_y, spd * ease_kv * dt)
				if absf(float(hz["y"]) - target_y) <= 0.8:
					hz["y"] = target_y
					hz["timer"] = hold_dur
			else:
				hz["timer"] = float(hz["timer"]) - dt
				if float(hz["timer"]) <= 0.0:
					hz["state"] = "COOLDOWN"
					hz["lethal"] = false
		elif state == "COOLDOWN":
			hz["lethal"] = false
			hz["y"] = move_toward(float(hz["y"]), oy, ret_spd * dt)
			if absf(float(hz["y"]) - oy) <= 0.8:
				hz["y"] = oy
				hz["state"] = "DORMANT"
				hz["completed_once"] = true
		return sound_cue

	# Horizontal wall-emerging trident (left or right wall, dynamic room_w)
	var target_x: float = float(hd.get("dashTargetX", ox))
	var trig_x: float = float(hd.get("triggerX", ox))
	var band_y: float = float(hd.get("triggerBandY", 78.0))
	var emerges_leftward: bool = target_x < ox
	var hcy: float = oy + hh * 0.5
	var wall_slot_x: float = float(hd.get("slotCoord", (room_w - 16.0) if emerges_leftward else 16.0))

	if state == "DORMANT":
		hz["lethal"] = false
		hz["x"] = ox
		hz["y"] = oy
		if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)):
			var dist_slot: float = Vector2(pcx - wall_slot_x, pcy - hcy).length()
			var safe_from_slot: bool = dist_slot >= 24.0
			var hit_trig: bool = false
			if safe_from_slot:
				if chain_id != "":
					hit_trig = bool(completed_trap_ids.get(chain_id, false))
				elif land_pid != "":
					hit_trig = bool(landed_platform_ids.get(land_pid, false))
				elif hd.has("triggerAtTime"):
					hit_trig = elapsed_time >= float(hd["triggerAtTime"])
				elif typeof(hd.get("triggerRect", null)) == TYPE_DICTIONARY:
					var tr_h: Dictionary = hd["triggerRect"]
					hit_trig = px < float(tr_h.get("x", 0)) + float(tr_h.get("w", 0)) and px + pw > float(tr_h.get("x", 0)) and py < float(tr_h.get("y", 0)) + float(tr_h.get("h", 0)) and py + ph > float(tr_h.get("y", 0))
				elif absf(pcy - hcy) <= band_y:
					if hd.has("triggerDistance"):
						hit_trig = dist_slot <= float(hd["triggerDistance"])
					elif behind_mode:
						hit_trig = (px <= trig_x) if emerges_leftward else (px >= trig_x)
					else:
						hit_trig = (px >= trig_x) if emerges_leftward else (px <= trig_x)
			if hit_trig:
				hz["dash_triggered"] = true
				if bool(hd.get("predictiveFollow", false)):
					var lead_h: float = float(hd.get("predictiveLead", 0.24))
					var pred_y: float = pcy + pvy * lead_h - hh * 0.5
					hz["y"] = clampf(pred_y, maxf(24.0, oy - 48.0), minf(room_h - 36.0, oy + 48.0))
				if delay_s > 0.01:
					hz["state"] = "DELAY"
					hz["delay_timer"] = delay_s
				else:
					hz["state"] = "ACTIVE"
					hz["timer"] = 0.0
					hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
					sound_cue = "trident_thrust"
	elif state == "DELAY":
		hz["lethal"] = false
		hz["delay_timer"] = float(hz.get("delay_timer", 0.0)) - dt
		if float(hz["delay_timer"]) <= 0.0:
			if bool(hd.get("predictiveFollow", false)):
				var lead_hd: float = float(hd.get("predictiveLead", 0.24))
				var pred_yd: float = pcy + pvy * lead_hd - hh * 0.5
				hz["y"] = clampf(pred_yd, maxf(24.0, oy - 48.0), minf(room_h - 36.0, oy + 48.0))
			hz["state"] = "ACTIVE"
			hz["timer"] = 0.0
			hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
			sound_cue = "trident_thrust"
	elif state == "ACTIVE":
		hz["lethal"] = not bool(hd.get("isFakeDecoy", false))
		if float(hz.get("timer", 0.0)) <= 0.0:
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


static func get_wall_trident_hitbox(hz: Dictionary, room_w: float = 640.0, room_h: float = 360.0) -> Rect2:
	var hd: Dictionary = hz.get("def", {})
	if str(hz.get("state", "DORMANT")) != "ACTIVE" or not bool(hz.get("lethal", false)) or bool(hd.get("isFakeDecoy", false)):
		return Rect2()
	var hx: float = float(hz["x"])
	var hy: float = float(hz["y"])
	var hw: float = float(hz["w"])
	var hh: float = float(hz["h"])
	if is_vertical_trident(hd):
		var vis_top: float = maxf(24.0, hy + 2.0)
		var vis_bot: float = minf(room_h - 12.0, hy + hh - 2.0)
		if vis_bot <= vis_top + 3.0:
			return Rect2()
		return Rect2(hx + 2.0, vis_top, maxf(4.0, hw - 4.0), vis_bot - vis_top)
	var vis_left: float = maxf(16.0, hx + 2.0)
	var vis_right: float = minf(room_w - 16.0, hx + hw - 2.0)
	if vis_right <= vis_left + 3.0:
		return Rect2()
	return Rect2(vis_left, hy + 2.0, vis_right - vis_left, maxf(4.0, hh - 4.0))


static func draw_wall_trident(canvas: CanvasItem, hz: Dictionary, room_w: float = 640.0, room_h: float = 360.0) -> void:
	var st: String = str(hz.get("state", "DORMANT"))
	if st == "DORMANT" or st == "DELAY":
		return
	var hx: float = roundf(float(hz["x"]))
	var hy: float = roundf(float(hz["y"]))
	var hw: float = float(hz["w"])
	var hh: float = float(hz["h"])
	var hd: Dictionary = hz["def"]

	if is_vertical_trident(hd):
		var target_y: float = float(hd.get("dashTargetY", hy + 100.0))
		var oy: float = float(hd.get("y", hy))
		var pointing_down: bool = target_y > oy
		var vis_top: float = maxf(24.0, hy)
		var vis_bot: float = minf(room_h - 12.0, hy + hh)
		if vis_bot <= vis_top + 2.0:
			return
		var shaft_w: float = 4.0
		var shaft_x: float = hx + (hw - shaft_w) * 0.5
		if pointing_down:
			var head_len: float = 16.0
			var shaft_end: float = minf(vis_bot, hy + hh - head_len)
			if shaft_end > vis_top:
				canvas.draw_rect(Rect2(shaft_x, vis_top, shaft_w, shaft_end - vis_top), COL_STEEL)
				canvas.draw_rect(Rect2(shaft_x + 1.0, vis_top, 2.0, shaft_end - vis_top), COL_STEEL_BRIGHT)
			var crown_y: float = minf(vis_bot - 4.0, hy + hh - head_len)
			canvas.draw_rect(Rect2(hx + 1.0, crown_y, hw - 2.0, 4.0), COL_HUB_TRIM)
			canvas.draw_rect(Rect2(hx + 2.0, crown_y + 1.0, hw - 4.0, 2.0), COL_DANGER_DARK)
			var prong_y: float = crown_y + 4.0
			var prong_h: float = maxf(0.0, minf(12.0, vis_bot - prong_y))
			if prong_h > 0.0:
				canvas.draw_rect(Rect2(hx, prong_y, 4.0, prong_h), COL_DANGER)
				canvas.draw_rect(Rect2(shaft_x, prong_y, shaft_w, minf(15.0, maxf(0.0, vis_bot - prong_y))), COL_DANGER_TIP)
				canvas.draw_rect(Rect2(hx + hw - 4.0, prong_y, 4.0, prong_h), COL_DANGER)
		else:
			var head_len_u: float = 16.0
			var shaft_start: float = maxf(vis_top, hy + head_len_u)
			if vis_bot > shaft_start:
				canvas.draw_rect(Rect2(shaft_x, shaft_start, shaft_w, vis_bot - shaft_start), COL_STEEL)
				canvas.draw_rect(Rect2(shaft_x + 1.0, shaft_start, 2.0, vis_bot - shaft_start), COL_STEEL_BRIGHT)
			var crown_yu: float = maxf(vis_top, hy + head_len_u - 4.0)
			canvas.draw_rect(Rect2(hx + 1.0, crown_yu, hw - 2.0, 4.0), COL_HUB_TRIM)
			canvas.draw_rect(Rect2(hx + 2.0, crown_yu + 1.0, hw - 4.0, 2.0), COL_DANGER_DARK)
			var prong_hu: float = maxf(0.0, minf(12.0, crown_yu - vis_top))
			if prong_hu > 0.0:
				canvas.draw_rect(Rect2(hx, maxf(vis_top, hy + 2.0), 4.0, prong_hu), COL_DANGER)
				canvas.draw_rect(Rect2(shaft_x, maxf(vis_top, hy), shaft_w, minf(15.0, crown_yu - vis_top)), COL_DANGER_TIP)
				canvas.draw_rect(Rect2(hx + hw - 4.0, maxf(vis_top, hy + 2.0), 4.0, prong_hu), COL_DANGER)
		return

	var target_x: float = float(hd.get("dashTargetX", hx))
	var ox: float = float(hd.get("x", hx))
	var pointing_left: bool = target_x < ox

	# Clamp draw strictly within visible inner walls [16 .. room_w - 16]
	var vis_left: float = maxf(16.0, hx)
	var vis_right: float = minf(room_w - 16.0, hx + hw)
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
		canvas.draw_rect(Rect2(crown_x, hy + 1.0, 4.0, hh - 2.0), COL_HUB_TRIM)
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
		canvas.draw_rect(Rect2(crown_xr, hy + 1.0, 4.0, hh - 2.0), COL_HUB_TRIM)
		canvas.draw_rect(Rect2(crown_xr + 1.0, hy + 2.0, 2.0, hh - 4.0), COL_DANGER_DARK)
		var prong_start: float = crown_xr + 4.0
		var prong_w: float = maxf(0.0, minf(12.0, vis_right - prong_start))
		if prong_w > 0.0:
			canvas.draw_rect(Rect2(prong_start, hy, prong_w, 4.0), COL_DANGER)
			canvas.draw_rect(Rect2(prong_start, shaft_y, minf(15.0, maxf(0.0, vis_right - prong_start)), shaft_h), COL_DANGER_TIP)
			canvas.draw_rect(Rect2(prong_start, hy + hh - 4.0, prong_w, 4.0), COL_DANGER)


static func draw_wall_blade(canvas: CanvasItem, hz: Dictionary, room_w: float = 640.0, room_h: float = 360.0) -> void:
	BladeBehaviorSystem.draw_blade(canvas, hz, room_w, room_h)
