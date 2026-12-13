extends RefCounted
class_name DoorSequenceSystem

## Deterministic Sequential Door Appearance System for UNSTABLE.
## Guarantees that AT MOST ONE door is visible and interactive at any instant.
## Supports authored multi-door sequences with calm triggers (IMMEDIATE, X_THRESHOLD,
## REGION, PLATFORM_LAND, AFTER_TRAP, TIME, AFTER_PREVIOUS).
## All decoy and genuine doors render 100% identically via DoorVisual.
## Zero key collection dependencies and zero simultaneous decoy doors.

var steps: Array[Dictionary] = []
var current_index: int = 0
var state: String = "HIDDEN" # HIDDEN | APPEARING | VISIBLE | VANISHING | ENTERING | DONE
var anim_alpha: float = 0.0
var open_amount: float = 0.0
var state_timer: float = 0.0
var last_event: String = "" # "", "APPEARED", "FAKE_VANISH", "FAKE_TRAP", "DOOR_DODGED", "GENUINE_TOUCH"
var last_linked_trap_id: String = ""

var sequence: Array[Dictionary]:
	get:
		return steps


func setup(level_def: Dictionary) -> void:
	setup_from_level(level_def)


func setup_from_level(level_def: Dictionary) -> void:
	steps.clear()
	current_index = 0
	state = "HIDDEN"
	anim_alpha = 0.0
	open_amount = 0.0
	state_timer = 0.0
	last_event = ""
	last_linked_trap_id = ""

	var seq_raw: Variant = level_def.get("doorSequence", null)
	if typeof(seq_raw) == TYPE_ARRAY and not (seq_raw as Array).is_empty():
		for item in seq_raw:
			if typeof(item) == TYPE_DICTIONARY:
				var d: Dictionary = item
				steps.append({
					"id": str(d.get("id", "door_%d" % steps.size())),
					"x": float(d.get("x", 540.0)),
					"y": float(d.get("y", 260.0)),
					"w": float(d.get("w", 28.0)),
					"h": float(d.get("h", 38.0)),
					"isGenuine": bool(d.get("isGenuine", false)),
					"appearTrigger": str(d.get("appearTrigger", "IMMEDIATE")),
					"appearX": float(d.get("appearX", 0.0)),
					"appearRect": d.get("appearRect", null),
					"appearOnLandPlatformId": str(d.get("appearOnLandPlatformId", "")),
					"appearAfterTrapId": str(d.get("appearAfterTrapId", "")),
					"appearAtTime": float(d.get("appearAtTime", 0.0)),
					"fakeBehavior": str(d.get("fakeBehavior", "VANISH_ADVANCE")),
					"triggerRadius": float(d.get("triggerRadius", 26.0)),
					"linkedTrapId": str(d.get("linkedTrapId", "")),
					"dodgesOnceTo": d.get("dodgesOnceTo", null),
					"dodgeTriggerDistance": float(d.get("dodgeTriggerDistance", 48.0)),
					"dodgeSpeed": float(d.get("dodgeSpeed", 320.0)),
					"dodged": false
				})
	else:
		var dd: Dictionary = level_def.get("door", {})
		steps.append({
			"id": "genuine_exit",
			"x": float(dd.get("x", 560.0)),
			"y": float(dd.get("y", 260.0)),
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
		# Enforce strictly: only the final door in the sequence is genuine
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
	if current_index < 0 or current_index >= steps.size() or state == "ENTERING" or state == "DONE":
		return ""

	var cur: Dictionary = steps[current_index]
	var dx: float = float(cur["x"])
	var dy: float = float(cur["y"])
	var dw: float = float(cur["w"])
	var dh: float = float(cur["h"])
	var pcx: float = px + pw * 0.5
	var pcy: float = py + ph * 0.5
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
		elif trig == "REGION" and typeof(cur.get("appearRect", null)) == TYPE_DICTIONARY:
			var ar: Dictionary = cur["appearRect"]
			if px < float(ar.get("x", 0)) + float(ar.get("w", 0)) and px + pw > float(ar.get("x", 0)) and py < float(ar.get("y", 0)) + float(ar.get("h", 0)) and py + ph > float(ar.get("y", 0)):
				should_appear = true
		elif trig == "PLATFORM_LAND":
			var pid: String = str(cur.get("appearOnLandPlatformId", ""))
			if pid != "" and bool(landed_platform_ids.get(pid, false)):
				should_appear = true
		elif trig == "AFTER_TRAP":
			var tid: String = str(cur.get("appearAfterTrapId", ""))
			if tid != "" and bool(completed_trap_ids.get(tid, false)):
				should_appear = true
		elif trig == "TIME":
			if elapsed_time >= float(cur.get("appearAtTime", 1.5)):
				should_appear = true

		if should_appear:
			state = "APPEARING"
			anim_alpha = 0.0
			open_amount = 0.0
			last_event = "APPEARED"
			return last_event

	elif state == "APPEARING":
		anim_alpha = minf(1.0, anim_alpha + dt * 4.5)
		if anim_alpha >= 1.0:
			state = "VISIBLE"

	elif state == "VISIBLE":
		anim_alpha = 1.0
		# Optional genuine door dodge-once surprise before opening
		if bool(cur["isGenuine"]) and not bool(cur["dodged"]) and typeof(cur.get("dodgesOnceTo", null)) == TYPE_DICTIONARY:
			var dist_d: float = Vector2(pcx - dcx, pcy - dcy).length()
			if dist_d <= float(cur.get("dodgeTriggerDistance", 48.0)):
				cur["dodged"] = true
				last_event = "DOOR_DODGED"
				return last_event
		var is_dodging_now: bool = false
		if bool(cur["dodged"]) and typeof(cur.get("dodgesOnceTo", null)) == TYPE_DICTIONARY:
			var dest: Dictionary = cur["dodgesOnceTo"]
			var dspd: float = float(cur.get("dodgeSpeed", 320.0))
			var dest_x: float = float(dest.get("x", cur["x"]))
			var dest_y: float = float(dest.get("y", cur["y"]))
			cur["x"] = move_toward(float(cur["x"]), dest_x, dspd * dt)
			cur["y"] = move_toward(float(cur["y"]), dest_y, dspd * dt)
			dx = float(cur["x"])
			dy = float(cur["y"])
			dcx = dx + dw * 0.5
			dcy = dy + dh * 0.5
			if absf(dx - dest_x) > 1.0 or absf(dy - dest_y) > 1.0:
				is_dodging_now = true

		# Check player interaction with the single currently visible door
		var overlaps_door: bool = px < dx + dw - 2.0 and px + pw > dx + 2.0 and py < dy + dh and py + ph > dy + 2.0
		if bool(cur["isGenuine"]):
			if overlaps_door and not is_dodging_now:
				state = "ENTERING"
				last_event = "GENUINE_TOUCH"
				return last_event
		else:
			var f_beh: String = str(cur.get("fakeBehavior", "VANISH_ADVANCE"))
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

	return ""


func draw_active_door(canvas: CanvasItem, elapsed_time: float) -> void:
	if not is_active_door_visible():
		return
	var cur: Dictionary = steps[current_index]
	DoorVisual.draw_identical_door(
		canvas,
		float(cur["x"]),
		float(cur["y"]),
		float(cur["w"]),
		float(cur["h"]),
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
