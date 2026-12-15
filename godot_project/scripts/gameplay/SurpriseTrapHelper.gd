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
		var target_yv: float = float(hd.get("dashTargetY", hy + 100.0))
		var oyv: float = float(hd.get("y", hy))
		var down_v: bool = target_yv > oyv
		var min_y: float = float(hd.get("slotCoord", 24.0)) if down_v else 24.0
		var max_y: float = (room_h - 12.0) if down_v else float(hd.get("slotCoord", room_h - 12.0))
		var vis_top: float = maxf(min_y, hy + 2.0)
		var vis_bot: float = minf(max_y, hy + hh - 2.0)
		if vis_bot <= vis_top + 3.0:
			return Rect2()
		return Rect2(hx + 2.0, vis_top, maxf(4.0, hw - 4.0), vis_bot - vis_top)
	var target_xh: float = float(hd.get("dashTargetX", hx))
	var oxh: float = float(hd.get("x", hx))
	var left_h: bool = target_xh < oxh
	var min_x: float = 16.0 if left_h else float(hd.get("slotCoord", 16.0))
	var max_x: float = float(hd.get("slotCoord", room_w - 16.0)) if left_h else (room_w - 16.0)
	var vis_left: float = maxf(min_x, hx + 2.0)
	var vis_right: float = minf(max_x, hx + hw - 2.0)
	if vis_right <= vis_left + 3.0:
		return Rect2()
	return Rect2(vis_left, hy + 2.0, vis_right - vis_left, maxf(4.0, hh - 4.0))


static func _draw_tapered_prong(
	canvas: CanvasItem,
	base_a: Vector2,
	base_b: Vector2,
	tip: Vector2,
	col_outer: Color,
	col_inner: Color,
	clip_poly: PackedVector2Array
) -> void:
	var outer := PackedVector2Array([base_a, tip, base_b])
	for cp in Geometry2D.intersect_polygons(outer, clip_poly):
		if cp.size() >= 3:
			canvas.draw_colored_polygon(cp, col_outer)
	var mid_a: Vector2 = base_a.lerp(base_b, 0.28).lerp(tip, 0.30)
	var mid_b: Vector2 = base_a.lerp(base_b, 0.72).lerp(tip, 0.30)
	var tip_in: Vector2 = tip.lerp((base_a + base_b) * 0.5, 0.12)
	var inner := PackedVector2Array([mid_a, tip_in, mid_b])
	for cp2 in Geometry2D.intersect_polygons(inner, clip_poly):
		if cp2.size() >= 3:
			canvas.draw_colored_polygon(cp2, col_inner)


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
		var min_yv: float = float(hd.get("slotCoord", 24.0)) if pointing_down else 24.0
		var max_yv: float = (room_h - 12.0) if pointing_down else float(hd.get("slotCoord", room_h - 12.0))
		var vis_top: float = maxf(min_yv, hy)
		var vis_bot: float = minf(max_yv, hy + hh)
		if vis_bot <= vis_top + 2.0:
			return
		var clip_v := PackedVector2Array([
			Vector2(hx - 2.0, vis_top),
			Vector2(hx + hw + 2.0, vis_top),
			Vector2(hx + hw + 2.0, vis_bot),
			Vector2(hx - 2.0, vis_bot)
		])
		var shaft_w: float = 4.0
		var shaft_x: float = hx + (hw - shaft_w) * 0.5
		if pointing_down:
			var head_len: float = 16.0
			var shaft_end: float = minf(vis_bot, hy + hh - head_len)
			if shaft_end > vis_top:
				canvas.draw_rect(Rect2(shaft_x, vis_top, shaft_w, shaft_end - vis_top), COL_STEEL)
				canvas.draw_rect(Rect2(shaft_x + 1.0, vis_top, 2.0, shaft_end - vis_top), COL_STEEL_BRIGHT)
			var crown_y: float = hy + hh - head_len
			if crown_y + 4.0 > vis_top and crown_y < vis_bot:
				var c_top: float = maxf(vis_top, crown_y)
				var c_bot: float = minf(vis_bot, crown_y + 4.0)
				canvas.draw_rect(Rect2(hx + 1.0, c_top, hw - 2.0, c_bot - c_top), COL_HUB_TRIM)
				if c_bot - c_top >= 3.0:
					canvas.draw_rect(Rect2(hx + 2.0, c_top + 1.0, hw - 4.0, c_bot - c_top - 2.0), COL_DANGER_DARK)
			var prong_y: float = crown_y + 4.0
			if vis_bot > prong_y:
				_draw_tapered_prong(canvas, Vector2(hx, prong_y), Vector2(hx + 4.5, prong_y), Vector2(hx + 1.5, prong_y + 11.5), COL_DANGER, COL_DANGER_TIP, clip_v)
				_draw_tapered_prong(canvas, Vector2(hx + hw - 4.5, prong_y), Vector2(hx + hw, prong_y), Vector2(hx + hw - 1.5, prong_y + 11.5), COL_DANGER, COL_DANGER_TIP, clip_v)
				_draw_tapered_prong(canvas, Vector2(shaft_x - 1.0, prong_y), Vector2(shaft_x + shaft_w + 1.0, prong_y), Vector2(hx + hw * 0.5, hy + hh), COL_DANGER_DARK, COL_DANGER_TIP, clip_v)
		else:
			var head_len_u: float = 16.0
			var shaft_start: float = maxf(vis_top, hy + head_len_u)
			if vis_bot > shaft_start:
				canvas.draw_rect(Rect2(shaft_x, shaft_start, shaft_w, vis_bot - shaft_start), COL_STEEL)
				canvas.draw_rect(Rect2(shaft_x + 1.0, shaft_start, 2.0, vis_bot - shaft_start), COL_STEEL_BRIGHT)
			var crown_yu: float = hy + head_len_u - 4.0
			if crown_yu + 4.0 > vis_top and crown_yu < vis_bot:
				var cu_top: float = maxf(vis_top, crown_yu)
				var cu_bot: float = minf(vis_bot, crown_yu + 4.0)
				canvas.draw_rect(Rect2(hx + 1.0, cu_top, hw - 2.0, cu_bot - cu_top), COL_HUB_TRIM)
				if cu_bot - cu_top >= 3.0:
					canvas.draw_rect(Rect2(hx + 2.0, cu_top + 1.0, hw - 4.0, cu_bot - cu_top - 2.0), COL_DANGER_DARK)
			if vis_top < crown_yu:
				_draw_tapered_prong(canvas, Vector2(hx, crown_yu), Vector2(hx + 4.5, crown_yu), Vector2(hx + 1.5, crown_yu - 11.5), COL_DANGER, COL_DANGER_TIP, clip_v)
				_draw_tapered_prong(canvas, Vector2(hx + hw - 4.5, crown_yu), Vector2(hx + hw, crown_yu), Vector2(hx + hw - 1.5, crown_yu - 11.5), COL_DANGER, COL_DANGER_TIP, clip_v)
				_draw_tapered_prong(canvas, Vector2(shaft_x - 1.0, crown_yu), Vector2(shaft_x + shaft_w + 1.0, crown_yu), Vector2(hx + hw * 0.5, hy), COL_DANGER_DARK, COL_DANGER_TIP, clip_v)
		return

	var target_x: float = float(hd.get("dashTargetX", hx))
	var ox: float = float(hd.get("x", hx))
	var pointing_left: bool = target_x < ox

	# Clamp draw strictly within visible inner boundary [min_xh .. max_xh]
	var min_xh: float = 16.0 if pointing_left else float(hd.get("slotCoord", 16.0))
	var max_xh: float = float(hd.get("slotCoord", room_w - 16.0)) if pointing_left else (room_w - 16.0)
	var vis_left: float = maxf(min_xh, hx)
	var vis_right: float = minf(max_xh, hx + hw)
	if vis_right <= vis_left + 2.0:
		return
	var clip_h := PackedVector2Array([
		Vector2(vis_left, hy - 2.0),
		Vector2(vis_right, hy - 2.0),
		Vector2(vis_right, hy + hh + 2.0),
		Vector2(vis_left, hy + hh + 2.0)
	])

	var shaft_h: float = 4.0
	var shaft_y: float = hy + (hh - shaft_h) * 0.5
	if pointing_left:
		var head_len: float = 16.0
		var shaft_start: float = maxf(vis_left, hx + head_len)
		if vis_right > shaft_start:
			canvas.draw_rect(Rect2(shaft_start, shaft_y, vis_right - shaft_start, shaft_h), COL_STEEL)
			canvas.draw_rect(Rect2(shaft_start, shaft_y + 1.0, vis_right - shaft_start, 2.0), COL_STEEL_BRIGHT)
		var crown_x: float = hx + head_len - 4.0
		if crown_x + 4.0 > vis_left and crown_x < vis_right:
			var cl_l: float = maxf(vis_left, crown_x)
			var cl_r: float = minf(vis_right, crown_x + 4.0)
			canvas.draw_rect(Rect2(cl_l, hy + 1.0, cl_r - cl_l, hh - 2.0), COL_HUB_TRIM)
			if cl_r - cl_l >= 3.0:
				canvas.draw_rect(Rect2(cl_l + 1.0, hy + 2.0, cl_r - cl_l - 2.0, hh - 4.0), COL_DANGER_DARK)
		if vis_left < crown_x:
			_draw_tapered_prong(canvas, Vector2(crown_x, hy), Vector2(crown_x, hy + 4.5), Vector2(crown_x - 11.5, hy + 1.5), COL_DANGER, COL_DANGER_TIP, clip_h)
			_draw_tapered_prong(canvas, Vector2(crown_x, hy + hh - 4.5), Vector2(crown_x, hy + hh), Vector2(crown_x - 11.5, hy + hh - 1.5), COL_DANGER, COL_DANGER_TIP, clip_h)
			_draw_tapered_prong(canvas, Vector2(crown_x, shaft_y - 1.0), Vector2(crown_x, shaft_y + shaft_h + 1.0), Vector2(hx, hy + hh * 0.5), COL_DANGER_DARK, COL_DANGER_TIP, clip_h)
	else:
		var head_len_r: float = 16.0
		var shaft_end: float = minf(vis_right, hx + hw - head_len_r)
		if shaft_end > vis_left:
			canvas.draw_rect(Rect2(vis_left, shaft_y, shaft_end - vis_left, shaft_h), COL_STEEL)
			canvas.draw_rect(Rect2(vis_left, shaft_y + 1.0, shaft_end - vis_left, 2.0), COL_STEEL_BRIGHT)
		var crown_xr: float = hx + hw - head_len_r
		if crown_xr + 4.0 > vis_left and crown_xr < vis_right:
			var cr_l: float = maxf(vis_left, crown_xr)
			var cr_r: float = minf(vis_right, crown_xr + 4.0)
			canvas.draw_rect(Rect2(cr_l, hy + 1.0, cr_r - cr_l, hh - 2.0), COL_HUB_TRIM)
			if cr_r - cr_l >= 3.0:
				canvas.draw_rect(Rect2(cr_l + 1.0, hy + 2.0, cr_r - cr_l - 2.0, hh - 4.0), COL_DANGER_DARK)
		var prong_start: float = crown_xr + 4.0
		if vis_right > prong_start:
			_draw_tapered_prong(canvas, Vector2(prong_start, hy), Vector2(prong_start, hy + 4.5), Vector2(prong_start + 11.5, hy + 1.5), COL_DANGER, COL_DANGER_TIP, clip_h)
			_draw_tapered_prong(canvas, Vector2(prong_start, hy + hh - 4.5), Vector2(prong_start, hy + hh), Vector2(prong_start + 11.5, hy + hh - 1.5), COL_DANGER, COL_DANGER_TIP, clip_h)
			_draw_tapered_prong(canvas, Vector2(prong_start, shaft_y - 1.0), Vector2(prong_start, shaft_y + shaft_h + 1.0), Vector2(hx + hw, hy + hh * 0.5), COL_DANGER_DARK, COL_DANGER_TIP, clip_h)


static func draw_wall_blade(canvas: CanvasItem, hz: Dictionary, room_w: float = 640.0, room_h: float = 360.0) -> void:
	BladeBehaviorSystem.draw_blade(canvas, hz, room_w, room_h)
