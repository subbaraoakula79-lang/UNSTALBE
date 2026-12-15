extends RefCounted
class_name DoorSequenceSystem

## Deterministic Door Deception & Sequential Exit System for UNSTABLE.
## Supports:
## - Identical lethal fake doors (touching any fake door eliminates the player; never completes a level)
## - Timed exit movement sequences (including ~10s authored deception in Level 20)
## - Approach-triggered exit movement & dodging
## - Door swapping between real exit and fake doors
## - Strict committed-entry lock: once the player commits to entering the real door,
##   it can NEVER move or turn fake.
## - Zero key dependencies.

var steps: Array[Dictionary] = []
var fake_doors: Array[Dictionary] = []
var current_index: int = 0
var state: String = "HIDDEN" # HIDDEN | APPEARING | VISIBLE | VANISHING | ENTERING | DONE
var anim_alpha: float = 0.0
var open_amount: float = 0.0
var state_timer: float = 0.0
var door_pop_timer: float = 0.0
var deception_timer: float = 0.0
var deception_started: bool = false
var deception_zone: Dictionary = {}
var timed_moves: Array[Dictionary] = []
var approach_moves: Array[Dictionary] = []
var last_event: String = "" # "", "APPEARED", "FAKE_VANISH", "FAKE_TRAP", "FAKE_KILL", "DOOR_DODGED", "DOOR_MOVED", "GENUINE_TOUCH"
var last_linked_trap_id: String = ""

var sequence: Array[Dictionary]:
	get:
		return steps


func setup(level_def: Dictionary) -> void:
	setup_from_level(level_def)


func setup_from_level(level_def: Dictionary) -> void:
	steps.clear()
	fake_doors.clear()
	timed_moves.clear()
	approach_moves.clear()
	current_index = 0
	state = "HIDDEN"
	anim_alpha = 0.0
	open_amount = 0.0
	state_timer = 0.0
	door_pop_timer = 0.0
	deception_timer = 0.0
	deception_started = false
	deception_zone = {}
	last_event = ""
	last_linked_trap_id = ""

	# Load identical lethal fake doors
	var raw_fakes: Variant = level_def.get("fakeDoors", [])
	if typeof(raw_fakes) == TYPE_ARRAY:
		for f_raw in raw_fakes:
			if typeof(f_raw) == TYPE_DICTIONARY:
				var fd: Dictionary = f_raw
				var fx: float = float(fd.get("x", 0.0))
				var fy: float = float(fd.get("y", 0.0))
				fake_doors.append({
					"id": str(fd.get("id", "fake_%d" % fake_doors.size())),
					"x": fx,
					"y": fy,
					"base_x": fx,
					"base_y": fy,
					"target_x": fx,
					"target_y": fy,
					"w": float(fd.get("w", 28.0)),
					"h": float(fd.get("h", 38.0)),
					"lethal": bool(fd.get("lethalOnTouch", true)),
					"visible": bool(fd.get("startsVisible", true)),
					"appearX": float(fd.get("appearX", -99999.0)),
					"appearAtDeceptionTime": float(fd.get("appearAtDeceptionTime", -1.0)),
					"moveSpeed": float(fd.get("moveSpeed", 340.0)),
					"triggered": false
				})

	# Load authored door deception schedule (timed + approach-triggered moves)
	var raw_dec: Variant = level_def.get("doorDeception", null)
	if typeof(raw_dec) == TYPE_DICTIONARY:
		var dec: Dictionary = raw_dec
		if typeof(dec.get("zoneRect", null)) == TYPE_DICTIONARY:
			deception_zone = (dec["zoneRect"] as Dictionary).duplicate(true)
		var raw_tm: Variant = dec.get("timedMoves", [])
		if typeof(raw_tm) == TYPE_ARRAY:
			for tm_raw in raw_tm:
				if typeof(tm_raw) == TYPE_DICTIONARY:
					var tm: Dictionary = (tm_raw as Dictionary).duplicate(true)
					tm["done"] = false
					timed_moves.append(tm)
		var raw_am: Variant = dec.get("approachMoves", [])
		if typeof(raw_am) == TYPE_ARRAY:
			for am_raw in raw_am:
				if typeof(am_raw) == TYPE_DICTIONARY:
					var am: Dictionary = (am_raw as Dictionary).duplicate(true)
					am["done"] = false
					approach_moves.append(am)

	var seq_raw: Variant = level_def.get("doorSequence", null)
	if typeof(seq_raw) == TYPE_ARRAY and not (seq_raw as Array).is_empty():
		for item in seq_raw:
			if typeof(item) == TYPE_DICTIONARY:
				var d: Dictionary = item
				var sx: float = float(d.get("x", 540.0))
				var sy: float = float(d.get("y", 260.0))
				steps.append({
					"id": str(d.get("id", "door_%d" % steps.size())),
					"x": sx,
					"y": sy,
					"target_x": sx,
					"target_y": sy,
					"move_speed": float(d.get("dodgeSpeed", 320.0)),
					"w": float(d.get("w", 28.0)),
					"h": float(d.get("h", 38.0)),
					"isGenuine": bool(d.get("isGenuine", false)),
					"appearTrigger": str(d.get("appearTrigger", "IMMEDIATE")),
					"appearX": float(d.get("appearX", 0.0)),
					"appearRect": d.get("appearRect", null),
					"appearOnLandPlatformId": str(d.get("appearOnLandPlatformId", "")),
					"appearAfterTrapId": str(d.get("appearAfterTrapId", "")),
					"appearAtTime": float(d.get("appearAtTime", 0.0)),
					"fakeBehavior": str(d.get("fakeBehavior", "LETHAL")),
					"triggerRadius": float(d.get("triggerRadius", 26.0)),
					"linkedTrapId": str(d.get("linkedTrapId", "")),
					"dodgesOnceTo": d.get("dodgesOnceTo", null),
					"dodgeTriggerDistance": float(d.get("dodgeTriggerDistance", 48.0)),
					"dodgeSpeed": float(d.get("dodgeSpeed", 320.0)),
					"dodged": false
				})
	else:
		var dd: Dictionary = level_def.get("door", {})
		var dx0: float = float(dd.get("x", 560.0))
		var dy0: float = float(dd.get("y", 260.0))
		steps.append({
			"id": "genuine_exit",
			"x": dx0,
			"y": dy0,
			"target_x": dx0,
			"target_y": dy0,
			"move_speed": float(dd.get("dodgeSpeed", 320.0)),
			"w": float(dd.get("w", 28.0)),
			"h": float(dd.get("h", 38.0)),
			"isGenuine": true,
			"appearTrigger": "IMMEDIATE",
			"appearX": 0.0,
			"appearRect": null,
			"appearOnLandPlatformId": "",
			"appearAfterTrapId": "",
			"appearAtTime": 0.0,
			"fakeBehavior": "",
			"triggerRadius": 26.0,
			"linkedTrapId": "",
			"dodgesOnceTo": dd.get("dodgesOnceTo", null),
			"dodgeTriggerDistance": float(dd.get("dodgeTriggerDistance", 48.0)),
			"dodgeSpeed": float(dd.get("dodgeSpeed", 320.0)),
			"dodged": false
		})

	if not steps.is_empty():
		for idx in range(steps.size()):
			steps[idx]["isGenuine"] = (idx == steps.size() - 1)
		var first_trig: String = str(steps[0].get("appearTrigger", "IMMEDIATE"))
		if first_trig == "IMMEDIATE":
			state = "VISIBLE"
			anim_alpha = 1.0
		else:
			state = "HIDDEN"
			anim_alpha = 0.0


func get_visible_door_count() -> int:
	if current_index < 0 or current_index >= steps.size():
		return 0
	if state == "APPEARING" or state == "VISIBLE" or state == "VANISHING" or state == "ENTERING":
		return 1
	return 0


func get_visible_fake_door_count() -> int:
	var c: int = 0
	for fd in fake_doors:
		if bool(fd.get("visible", true)):
			c += 1
	return c


func get_active_door() -> Dictionary:
	if current_index < 0 or current_index >= steps.size():
		return {}
	return steps[current_index]


func get_active_entry() -> Dictionary:
	return get_active_door()


func get_active_door_rect() -> Rect2:
	var cur: Dictionary = get_active_door()
	if cur.is_empty():
		return Rect2()
	return Rect2(float(cur["x"]), float(cur["y"]), float(cur["w"]), float(cur["h"]))


func begin_entry_animation() -> void:
	# Committed entry lock: real door identity & position freeze permanently until level completes
	state = "ENTERING"
	anim_alpha = 1.0
	open_amount = 0.0


func get_genuine_door() -> Dictionary:
	for s in steps:
		if bool(s.get("isGenuine", false)):
			return s
	return steps[steps.size() - 1] if not steps.is_empty() else {}


func is_active_door_visible() -> bool:
	return get_visible_door_count() == 1


func step(
	px: float,
	py: float,
	pw: float,
	ph: float,
	dt: float,
	elapsed_time: float = 0.0,
	completed_trap_ids: Dictionary = {},
	landed_platform_ids: Dictionary = {}
) -> Dictionary:
	var ev: String = step_sequence(px, py, pw, ph, dt, elapsed_time, completed_trap_ids, landed_platform_ids)
	var mapped: String = "DOOR_APPEARED" if ev == "APPEARED" else ev
	return {
		"event": mapped,
		"linkedTrapId": last_linked_trap_id
	}


func step_sequence(
	px: float,
	py: float,
	pw: float,
	ph: float,
	dt: float,
	elapsed_time: float = 0.0,
	completed_trap_ids: Dictionary = {},
	landed_platform_ids: Dictionary = {}
) -> String:
	last_event = ""
	last_linked_trap_id = ""
	door_pop_timer = maxf(0.0, door_pop_timer - dt)
	# Committed entry lock: NEVER modify real door identity or move it once player commits!
	if current_index < 0 or current_index >= steps.size() or state == "ENTERING" or state == "DONE":
		return ""

	var cur: Dictionary = steps[current_index]
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5

	# 1. Start deception timer when player enters authored deception zone (or immediately if no zone)
	if not deception_started:
		if deception_zone.is_empty():
			if not timed_moves.is_empty():
				deception_started = true
		else:
			var zx: float = float(deception_zone.get("x", 0.0))
			var zy: float = float(deception_zone.get("y", 0.0))
			var zw: float = float(deception_zone.get("w", 0.0))
			var zh: float = float(deception_zone.get("h", 0.0))
			if px < zx + zw and px + pw > zx and py < zy + zh and py + ph > zy:
				deception_started = true
	if deception_started:
		deception_timer += dt

	# 2. Update identical lethal fake doors (visibility, smooth swap movement, and lethal touch test)
	for fd in fake_doors:
		if not bool(fd["visible"]):
			var ax: float = float(fd.get("appearX", -99999.0))
			var adt: float = float(fd.get("appearAtDeceptionTime", -1.0))
			if (ax > -90000.0 and px >= ax) or (adt >= 0.0 and deception_started and deception_timer >= adt):
				fd["visible"] = true
		if not bool(fd["visible"]):
			continue
		var fspd: float = float(fd.get("moveSpeed", 340.0))
		fd["x"] = move_toward(float(fd["x"]), float(fd["target_x"]), fspd * dt)
		fd["y"] = move_toward(float(fd["y"]), float(fd["target_y"]), fspd * dt)
		var fx: float = float(fd["x"])
		var fy: float = float(fd["y"])
		var fw: float = float(fd["w"])
		var fh: float = float(fd["h"])
		if px < fx + fw - 3.0 and px + pw > fx + 3.0 and py < fy + fh - 2.0 and py + ph > fy + 3.0:
			fd["triggered"] = true
			if bool(fd.get("lethal", true)):
				last_event = "FAKE_KILL"
				return last_event

	# 3. Process timed exit movement & door swapping (only while genuine exit is active & not committed)
	if bool(cur["isGenuine"]) and state == "VISIBLE":
		if deception_started:
			for tm in timed_moves:
				if bool(tm.get("done", false)):
					continue
				var at_t: float = float(tm.get("atTime", 0.0))
				if deception_timer >= at_t:
					tm["done"] = true
					var swap_id: String = str(tm.get("swapWithFakeId", ""))
					var move_spd: float = float(tm.get("speed", 360.0))
					cur["move_speed"] = move_spd
					if swap_id != "":
						for fd_s in fake_doors:
							if str(fd_s["id"]) == swap_id:
								var old_rx: float = float(cur["x"])
								var old_ry: float = float(cur["y"])
								cur["target_x"] = float(fd_s["x"])
								cur["target_y"] = float(fd_s["y"])
								fd_s["target_x"] = old_rx
								fd_s["target_y"] = old_ry
								fd_s["moveSpeed"] = move_spd
								fd_s["visible"] = true
								break
					else:
						if bool(tm.get("leaveFakeAtOldPos", false)):
							fake_doors.append({
								"id": "spawned_fake_%d" % fake_doors.size(),
								"x": float(cur["x"]),
								"y": float(cur["y"]),
								"base_x": float(cur["x"]),
								"base_y": float(cur["y"]),
								"target_x": float(cur["x"]),
								"target_y": float(cur["y"]),
								"w": float(cur["w"]),
								"h": float(cur["h"]),
								"lethal": true,
								"visible": true,
								"appearX": -99999.0,
								"appearAtDeceptionTime": -1.0,
								"moveSpeed": move_spd,
								"triggered": false
							})
						cur["target_x"] = float(tm.get("targetX", cur["x"]))
						cur["target_y"] = float(tm.get("targetY", cur["y"]))
					door_pop_timer = 0.08
					last_event = "DOOR_MOVED"

		# 4. Process approach-triggered exit movements
		for am in approach_moves:
			if bool(am.get("done", false)):
				continue
			var hit_am: bool = false
			if typeof(am.get("triggerRect", null)) == TYPE_DICTIONARY:
				var tr: Dictionary = am["triggerRect"]
				hit_am = px < float(tr.get("x", 0.0)) + float(tr.get("w", 0.0)) and px + pw > float(tr.get("x", 0.0)) and py < float(tr.get("y", 0.0)) + float(tr.get("h", 0.0)) and py + ph > float(tr.get("y", 0.0))
			elif am.has("triggerDistance"):
				var dcx_a: float = float(cur["x"]) + float(cur["w"]) * 0.5
				var dcy_a: float = float(cur["y"]) + float(cur["h"]) * 0.5
				hit_am = Vector2(pcx - dcx_a, pcy - dcy_a).length() <= float(am["triggerDistance"])
			elif am.has("triggerX"):
				hit_am = px >= float(am["triggerX"])
			if hit_am:
				am["done"] = true
				var am_spd: float = float(am.get("speed", 340.0))
				cur["move_speed"] = am_spd
				if bool(am.get("leaveFakeAtOldPos", false)):
					fake_doors.append({
						"id": "approach_fake_%d" % fake_doors.size(),
						"x": float(cur["x"]),
						"y": float(cur["y"]),
						"base_x": float(cur["x"]),
						"base_y": float(cur["y"]),
						"target_x": float(cur["x"]),
						"target_y": float(cur["y"]),
						"w": float(cur["w"]),
						"h": float(cur["h"]),
						"lethal": true,
						"visible": true,
						"appearX": -99999.0,
						"appearAtDeceptionTime": -1.0,
						"moveSpeed": am_spd,
						"triggered": false
					})
				cur["target_x"] = float(am.get("targetX", cur["x"]))
				cur["target_y"] = float(am.get("targetY", cur["y"]))
				door_pop_timer = 0.08
				last_event = "DOOR_DODGED"

	var dx: float = float(cur["x"])
	var dy: float = float(cur["y"])
	var dw: float = float(cur["w"])
	var dh: float = float(cur["h"])
	var dcx: float = dx + dw * 0.5
	var dcy: float = dy + dh * 0.5

	if state == "HIDDEN":
		var trig: String = str(cur.get("appearTrigger", "IMMEDIATE"))
		var should_appear: bool = false
		if trig == "IMMEDIATE" or trig == "AFTER_PREVIOUS":
			should_appear = true
		elif trig == "X_THRESHOLD":
			if px >= float(cur.get("appearX", 140.0)):
				should_appear = true
		elif (trig == "REGION" or trig == "ENTER_REGION") and typeof(cur.get("appearRect", null)) == TYPE_DICTIONARY:
			var ar: Dictionary = cur["appearRect"]
			if px < float(ar.get("x", 0)) + float(ar.get("w", 0)) and px + pw > float(ar.get("x", 0)) and py < float(ar.get("y", 0)) + float(ar.get("h", 0)) and py + ph > float(ar.get("y", 0)):
				should_appear = true
		elif trig == "PLATFORM_LAND" or trig == "LAND_PLATFORM":
			var pid: String = str(cur.get("appearOnLandPlatformId", ""))
			if pid != "" and bool(landed_platform_ids.get(pid, false)):
				should_appear = true
		elif trig == "AFTER_TRAP":
			var tid: String = str(cur.get("appearAfterTrapId", ""))
			if tid != "" and bool(completed_trap_ids.get(tid, false)):
				should_appear = true
		elif trig == "TIME" or trig == "TIME_ELAPSED":
			if elapsed_time >= float(cur.get("appearAtTime", 1.5)):
				should_appear = true

		if should_appear:
			state = "APPEARING"
			anim_alpha = 0.0
			open_amount = 0.0
			door_pop_timer = 0.08
			last_event = "APPEARED"
			return last_event

	elif state == "APPEARING":
		anim_alpha = minf(1.0, anim_alpha + dt * 4.5)
		if anim_alpha >= 1.0:
			state = "VISIBLE"

	elif state == "VISIBLE":
		anim_alpha = 1.0
		# Legacy single-dodge support
		if bool(cur["isGenuine"]) and not bool(cur["dodged"]) and typeof(cur.get("dodgesOnceTo", null)) == TYPE_DICTIONARY:
			var dist_d: float = Vector2(pcx - dcx, pcy - dcy).length()
			if dist_d <= float(cur.get("dodgeTriggerDistance", 48.0)):
				cur["dodged"] = true
				var dest0: Dictionary = cur["dodgesOnceTo"]
				cur["target_x"] = float(dest0.get("x", cur["x"]))
				cur["target_y"] = float(dest0.get("y", cur["y"]))
				cur["move_speed"] = float(cur.get("dodgeSpeed", 320.0))
				door_pop_timer = 0.08
				last_event = "DOOR_DODGED"
				return last_event

		var is_moving_now: bool = false
		var mspd: float = float(cur.get("move_speed", 320.0))
		var dest_x: float = float(cur.get("target_x", cur["x"]))
		var dest_y: float = float(cur.get("target_y", cur["y"]))
		if absf(float(cur["x"]) - dest_x) > 1.0 or absf(float(cur["y"]) - dest_y) > 1.0:
			cur["x"] = move_toward(float(cur["x"]), dest_x, mspd * dt)
			cur["y"] = move_toward(float(cur["y"]), dest_y, mspd * dt)
			dx = float(cur["x"])
			dy = float(cur["y"])
			dcx = dx + dw * 0.5
			dcy = dy + dh * 0.5
			is_moving_now = absf(dx - dest_x) > 1.0 or absf(dy - dest_y) > 1.0

		var overlaps_door: bool = px < dx + dw - 2.0 and px + pw > dx + 2.0 and py < dy + dh and py + ph > dy + 2.0
		if bool(cur["isGenuine"]):
			if overlaps_door and not is_moving_now:
				state = "ENTERING"
				last_event = "GENUINE_TOUCH"
				return last_event
		else:
			var f_beh: String = str(cur.get("fakeBehavior", "LETHAL"))
			if f_beh == "LETHAL":
				if overlaps_door:
					last_event = "FAKE_KILL"
					return last_event
				# Allow progression past a bypassed fake step in sequential layouts
				if current_index + 1 < steps.size():
					var nxt_l: Dictionary = steps[current_index + 1]
					if str(nxt_l.get("appearTrigger", "IMMEDIATE")) == "X_THRESHOLD" and px >= maxf(dx + dw + 48.0, float(nxt_l.get("appearX", 999999.0))):
						state = "VANISHING"
						state_timer = 0.14
						last_event = "FAKE_VANISH"
						return last_event
			else:
				var near_fake: bool = overlaps_door or Vector2(pcx - dcx, pcy - dcy).length() <= float(cur.get("triggerRadius", 26.0))
				var bypassed_fake: bool = false
				if not near_fake and current_index + 1 < steps.size():
					var nxt: Dictionary = steps[current_index + 1]
					if str(nxt.get("appearTrigger", "IMMEDIATE")) == "X_THRESHOLD":
						bypassed_fake = px >= maxf(dx + dw + 48.0, float(nxt.get("appearX", 999999.0)))
				if near_fake or bypassed_fake:
					state = "VANISHING"
					state_timer = 0.14 if bypassed_fake else 0.24
					last_linked_trap_id = "" if bypassed_fake else str(cur.get("linkedTrapId", ""))
					if f_beh == "TRAP_ADVANCE" and not bypassed_fake:
						last_event = "FAKE_TRAP"
					else:
						last_event = "FAKE_VANISH"
					return last_event

	elif state == "VANISHING":
		state_timer -= dt
		anim_alpha = clampf(state_timer / 0.24, 0.0, 1.0)
		if state_timer <= 0.0:
			anim_alpha = 0.0
			current_index += 1
			if current_index < steps.size():
				state = "HIDDEN"
			else:
				state = "DONE"

	return last_event


func draw_active_door(canvas: CanvasItem, elapsed_time: float) -> void:
	# Draw identical lethal fake doors first (indistinguishable from real exit!)
	for fd in fake_doors:
		if not bool(fd.get("visible", true)):
			continue
		DoorVisual.draw_identical_door(
			canvas,
			float(fd["x"]),
			float(fd["y"]),
			float(fd["w"]),
			float(fd["h"]),
			elapsed_time,
			0.0,
			1.0
		)
	if not is_active_door_visible():
		return
	var cur: Dictionary = steps[current_index]
	var cx_d: float = float(cur["x"])
	var cy_d: float = float(cur["y"])
	var cw_d: float = float(cur["w"])
	var ch_d: float = float(cur["h"])
	if door_pop_timer > 0.001:
		var p_t: float = clampf(door_pop_timer / 0.08, 0.0, 1.0)
		var bump: float = sin(p_t * PI) * 0.10
		var nw: float = cw_d * (1.0 + bump)
		var nh: float = ch_d * (1.0 - bump * 0.5)
		cx_d -= (nw - cw_d) * 0.5
		cy_d += (ch_d - nh)
		cw_d = nw
		ch_d = nh
	DoorVisual.draw_identical_door(
		canvas,
		cx_d,
		cy_d,
		cw_d,
		ch_d,
		elapsed_time,
		open_amount,
		anim_alpha
	)


func draw_active_door_overlay(canvas: CanvasItem) -> void:
	if not is_active_door_visible():
		return
	var cur: Dictionary = steps[current_index]
	DoorVisual.draw_door_frame_overlay(
		canvas,
		float(cur["x"]),
		float(cur["y"]),
		float(cur["w"]),
		float(cur["h"]),
		open_amount,
		anim_alpha
	)
