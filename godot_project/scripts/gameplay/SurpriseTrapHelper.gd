extends RefCounted
class_name SurpriseTrapHelper

## Modular helper for UNSTABLE surprise wall traps:
## - WALL_BLADE_EMERGE: Spinning cutting blade that bursts unexpectedly out of a hidden wall opening.
## - WALL_TRIDENT: Three-pronged crimson-and-steel trident that lunges smoothly from a hidden wall slot.
## Both start completely invisible inside/behind walls so players see zero hints prior to activation.

static func step_wall_blade_emerge(
	hz: Dictionary,
	hd: Dictionary,
	px: float,
	py: float,
	_pw: float,
	ph: float,
	spawn_grace: float,
	dt: float
) -> String:
	var pcy: float = py + ph * 0.5
	var ox: float = float(hd.get("x", 0.0))
	var oy: float = float(hd.get("y", 0.0))
	var hw: float = float(hz.get("w", 24.0))
	var hh: float = float(hz.get("h", 24.0))
	var target_x: float = float(hd.get("dashTargetX", 320.0))
	var trig_x: float = float(hd.get("triggerX", 320.0))
	var spd: float = float(hd.get("dashSpeed", 185.0))
	var chases_left: bool = target_x < ox
	var hcy: float = oy + hh * 0.5
	var state: String = str(hz.get("state", "DORMANT"))
	var sound_cue: String = ""

	if state == "DORMANT":
		hz["lethal"] = false
		hz["x"] = ox
		hz["y"] = oy
		if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)) and absf(pcy - hcy) <= 84.0:
			var hit_trig: bool = (px >= trig_x) if chases_left else (px <= trig_x)
			if hit_trig:
				hz["dash_triggered"] = true
				hz["state"] = "ACTIVE"
				hz["timer"] = 0.0
				hz["lethal"] = true
				sound_cue = "blade_chase"
	elif state == "ACTIVE":
		hz["lethal"] = true
		hz["spin"] = float(hz.get("spin", 0.0)) + 18.0 * dt
		if float(hz.get("timer", 0.0)) <= 0.0:
			hz["x"] = move_toward(float(hz["x"]), target_x, spd * dt)
			if absf(float(hz["x"]) - target_x) <= 1.0:
				hz["x"] = target_x
				hz["timer"] = 0.25
		else:
			hz["timer"] = float(hz["timer"]) - dt
			if float(hz["timer"]) <= 0.0:
				hz["state"] = "COOLDOWN"
				hz["lethal"] = false
	elif state == "COOLDOWN":
		hz["lethal"] = false
		hz["spin"] = float(hz.get("spin", 0.0)) + 10.0 * dt
		hz["x"] = move_toward(float(hz["x"]), ox, spd * 0.85 * dt)
		if absf(float(hz["x"]) - ox) <= 1.0:
			hz["x"] = ox
			hz["state"] = "DORMANT"
	return sound_cue


static func step_wall_trident(
	hz: Dictionary,
	hd: Dictionary,
	px: float,
	py: float,
	_pw: float,
	ph: float,
	spawn_grace: float,
	dt: float
) -> String:
	var pcy: float = py + ph * 0.5
	var ox: float = float(hd.get("x", 0.0))
	var oy: float = float(hd.get("y", 0.0))
	var hh: float = float(hz.get("h", 16.0))
	var target_x: float = float(hd.get("dashTargetX", ox))
	var trig_x: float = float(hd.get("triggerX", ox))
	var spd: float = float(hd.get("dashSpeed", 290.0))
	var emerges_leftward: bool = target_x < ox
	var hcy: float = oy + hh * 0.5
	var state: String = str(hz.get("state", "DORMANT"))
	var sound_cue: String = ""

	if state == "DORMANT":
		hz["lethal"] = false
		hz["x"] = ox
		hz["y"] = oy
		if spawn_grace <= 0.0 and not bool(hz.get("dash_triggered", false)) and absf(pcy - hcy) <= 68.0:
			var hit_trig: bool = (px >= trig_x) if emerges_leftward else (px <= trig_x)
			if hit_trig:
				hz["dash_triggered"] = true
				hz["state"] = "ACTIVE"
				hz["timer"] = 0.0
				hz["lethal"] = true
				sound_cue = "trident_thrust"
	elif state == "ACTIVE":
		hz["lethal"] = true
		if float(hz.get("timer", 0.0)) <= 0.0:
			hz["x"] = move_toward(float(hz["x"]), target_x, spd * dt)
			if absf(float(hz["x"]) - target_x) <= 0.5:
				hz["x"] = target_x
				hz["timer"] = 0.65
		else:
			hz["timer"] = float(hz["timer"]) - dt
			if float(hz["timer"]) <= 0.0:
				hz["state"] = "COOLDOWN"
				hz["lethal"] = false
	elif state == "COOLDOWN":
		hz["lethal"] = false
		hz["x"] = move_toward(float(hz["x"]), ox, spd * 0.68 * dt)
		if absf(float(hz["x"]) - ox) <= 0.5:
			hz["x"] = ox
			hz["state"] = "DORMANT"
	return sound_cue


static func draw_wall_trident(canvas: CanvasItem, hz: Dictionary) -> void:
	if str(hz.get("state", "DORMANT")) == "DORMANT":
		return
	var hx: float = roundf(float(hz["x"]))
	var hy: float = roundf(float(hz["y"]))
	var hw: float = float(hz["w"])
	var hh: float = float(hz["h"])
	var hd: Dictionary = hz["def"]
	var target_x: float = float(hd.get("dashTargetX", hx))
	var ox: float = float(hd.get("x", hx))
	var pointing_left: bool = target_x < ox

	# Clamp draw within visible inner cavern walls [16..624]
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
			canvas.draw_rect(Rect2(shaft_start, shaft_y, vis_right - shaft_start, shaft_h), Color("#94A3B8"))
			canvas.draw_rect(Rect2(shaft_start, shaft_y + 1.0, vis_right - shaft_start, 2.0), Color("#E2E8F0"))
		# Crown bar & 3 razor prongs pointing left
		var crown_x: float = maxf(vis_left, hx + head_len - 4.0)
		canvas.draw_rect(Rect2(crown_x, hy + 1.0, 4.0, hh - 2.0), Color("#DC2626"))
		canvas.draw_rect(Rect2(maxf(vis_left, hx + 2.0), hy, minf(12.0, maxf(0.0, crown_x - vis_left)), 4.0), Color("#EF4444"))
		canvas.draw_rect(Rect2(maxf(vis_left, hx), shaft_y, minf(15.0, maxf(0.0, crown_x - vis_left)), shaft_h), Color("#FCA5A5"))
		canvas.draw_rect(Rect2(maxf(vis_left, hx + 2.0), hy + hh - 4.0, minf(12.0, maxf(0.0, crown_x - vis_left)), 4.0), Color("#EF4444"))
	else:
		var head_len_r: float = 16.0
		var shaft_end: float = minf(vis_right, hx + hw - head_len_r)
		if shaft_end > vis_left:
			canvas.draw_rect(Rect2(vis_left, shaft_y, shaft_end - vis_left, shaft_h), Color("#94A3B8"))
			canvas.draw_rect(Rect2(vis_left, shaft_y + 1.0, shaft_end - vis_left, 2.0), Color("#E2E8F0"))
		var crown_xr: float = minf(vis_right - 4.0, hx + hw - head_len_r)
		canvas.draw_rect(Rect2(crown_xr, hy + 1.0, 4.0, hh - 2.0), Color("#DC2626"))
		var prong_start: float = crown_xr + 4.0
		var prong_w: float = maxf(0.0, minf(12.0, vis_right - prong_start))
		if prong_w > 0.0:
			canvas.draw_rect(Rect2(prong_start, hy, prong_w, 4.0), Color("#EF4444"))
			canvas.draw_rect(Rect2(prong_start, shaft_y, minf(15.0, maxf(0.0, vis_right - prong_start)), shaft_h), Color("#FCA5A5"))
			canvas.draw_rect(Rect2(prong_start, hy + hh - 4.0, prong_w, 4.0), Color("#EF4444"))


static func draw_wall_blade(canvas: CanvasItem, hz: Dictionary) -> void:
	if str(hz.get("state", "DORMANT")) == "DORMANT":
		return
	var hx: float = roundf(float(hz["x"]))
	var hy: float = roundf(float(hz["y"]))
	var hw: float = float(hz["w"])
	var hh: float = float(hz["h"])
	var cx: float = hx + hw * 0.5
	var cy: float = hy + hh * 0.5
	if cx + hw * 0.5 <= 16.0 or cx - hw * 0.5 >= 624.0:
		return
	var rad: float = minf(hw, hh) * 0.5
	var spin: float = float(hz.get("spin", 0.0))
	for t in range(10):
		var a: float = spin + (TAU / 10.0) * float(t)
		var p1 := Vector2(cx + cos(a - 0.22) * (rad * 0.72), cy + sin(a - 0.22) * (rad * 0.72))
		var p2 := Vector2(cx + cos(a) * (rad * 1.12), cy + sin(a) * (rad * 1.12))
		var p3 := Vector2(cx + cos(a + 0.22) * (rad * 0.72), cy + sin(a + 0.22) * (rad * 0.72))
		canvas.draw_colored_polygon(PackedVector2Array([p1, p2, p3]), Color("#DC2626"))
	canvas.draw_circle(Vector2(cx, cy), rad * 0.76, Color("#E2E8F0"))
	canvas.draw_circle(Vector2(cx, cy), rad * 0.30, Color("#DC2626"))
