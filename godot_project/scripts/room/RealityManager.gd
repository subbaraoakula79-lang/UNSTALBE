extends Node
class_name RealityManager

## Controls Reality Flip state (NORMAL vs DISTORTED), Rule Cards, and Echo Niko recording/playback.
## Implements PRD Section 3.4 Signature Mechanics.

enum RealityState { NORMAL, DISTORTED }

signal reality_flipped(new_state: RealityState)
signal rule_card_changed(rule_id: String, rule_title: String, rule_desc: String)
signal echo_state_changed(mode: String)

var current_reality: RealityState = RealityState.NORMAL
var flip_enabled: bool = false
var flip_cooldown: float = 0.25
var _cooldown_timer: float = 0.0

# Echo Niko buffer (stores position + facing frames at 60Hz)
var echo_enabled: bool = false
var is_recording_echo: bool = false
var is_replaying_echo: bool = false
var recorded_frames: Array[Vector2] = []
var echo_playback_index: int = 0
var echo_ghost_position: Vector2 = Vector2.ZERO

func _process(delta: float) -> void:
	if _cooldown_timer > 0.0:
		_cooldown_timer = maxf(0.0, _cooldown_timer - delta)

func toggle_reality() -> bool:
	if not flip_enabled or _cooldown_timer > 0.0:
		return false
	_cooldown_timer = flip_cooldown
	if current_reality == RealityState.NORMAL:
		current_reality = RealityState.DISTORTED
	else:
		current_reality = RealityState.NORMAL
	reality_flipped.emit(current_reality)
	return true

func toggle_echo_phase(player_pos: Vector2) -> void:
	if not echo_enabled:
		return
	if not is_recording_echo and not is_replaying_echo:
		recorded_frames.clear()
		recorded_frames.append(player_pos)
		is_recording_echo = true
		echo_state_changed.emit("RECORDING")
	elif is_recording_echo:
		is_recording_echo = false
		is_replaying_echo = true
		echo_playback_index = 0
		echo_state_changed.emit("REPLAYING")
	else:
		is_replaying_echo = false
		is_recording_echo = false
		echo_state_changed.emit("IDLE")

func step_echo(player_pos: Vector2) -> Vector2:
	if is_recording_echo:
		if recorded_frames.size() < 240: # Max 4 seconds at 60Hz
			recorded_frames.append(player_pos)
		else:
			is_recording_echo = false
			is_replaying_echo = true
			echo_playback_index = 0
			echo_state_changed.emit("REPLAYING")
		return player_pos
	elif is_replaying_echo and recorded_frames.size() > 0:
		echo_ghost_position = recorded_frames[echo_playback_index]
		echo_playback_index = (echo_playback_index + 1) % recorded_frames.size()
		return echo_ghost_position
	return echo_ghost_position

func reset_mechanics() -> void:
	current_reality = RealityState.NORMAL
	is_recording_echo = false
	is_replaying_echo = false
	recorded_frames.clear()
	echo_playback_index = 0
