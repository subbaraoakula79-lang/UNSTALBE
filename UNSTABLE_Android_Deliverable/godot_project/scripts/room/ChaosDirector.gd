extends Node
class_name ChaosDirector

## Authored surprise event orchestrator (PRD Section 3.5).
## Never uses unbounded random traps. Every event has a trigger condition,
## a telegraphed warning window (0.35s-0.6s), deterministic transformation,
## and guaranteed recovery route.

signal chaos_warning_started(event_id: String, description: String)
signal chaos_event_executed(event_id: String, description: String)
signal chaos_events_reset()

var registered_events: Array[Dictionary] = []
var triggered_event_ids: Array[String] = []
var deterministic_seed: int = 1337

func configure_room_events(events: Array[Dictionary], seed_value: int = 1337) -> void:
	registered_events = events.duplicate(true)
	triggered_event_ids.clear()
	deterministic_seed = seed_value

func evaluate_triggers(player_pos: Vector2, room_time: float, idle_time: float, jump_count: int) -> void:
	for ev in registered_events:
		var ev_id: String = str(ev.get("id", ""))
		var once_only: bool = bool(ev.get("once_only", true))
		if once_only and (ev_id in triggered_event_ids):
			continue

		if _check_condition(ev, player_pos, room_time, idle_time, jump_count):
			triggered_event_ids.append(ev_id)
			chaos_warning_started.emit(ev_id, str(ev.get("warning_text", "REALITY SHIFTING...")))
			chaos_event_executed.emit(ev_id, str(ev.get("action_type", "shift_platform")))

func _check_condition(ev: Dictionary, player_pos: Vector2, room_time: float, idle_time: float, jump_count: int) -> bool:
	var trigger_type: String = str(ev.get("trigger_type", "x_threshold"))
	match trigger_type:
		"x_threshold":
			return player_pos.x >= float(ev.get("threshold", 240.0))
		"idle_wait":
			return idle_time >= float(ev.get("threshold", 1.5))
		"jump_count":
			return jump_count >= int(ev.get("threshold", 2))
		"time_elapsed":
			return room_time >= float(ev.get("threshold", 3.0))
		_:
			return false

func reset_director() -> void:
	triggered_event_ids.clear()
	chaos_events_reset.emit()
