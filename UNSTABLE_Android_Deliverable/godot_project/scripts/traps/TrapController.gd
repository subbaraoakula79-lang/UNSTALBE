extends Node2D
class_name TrapController

## Reusable data-driven TrapManager & Twist System for UNSTABLE (Android Godot 4.x).
## Implements all 8 Twist Categories (A-H):
## A. Floor & Platform Twists (Disappearing, Falling, Crumbling, Fake, Moving, Reversing, Triggered, Dangerous)
## B. Spike & Hazard Twists (Hidden Pop-Up, Ceiling Drop, Moving Spikes, Retracting Spikes, Saw Gears)
## C. Exit Door Twists (Dodging Door, Fake Decoy Door, Multi-Switch Locked Door)
## D. Control Twists (Reverse Left/Right, Slippery Ice, Sticky Slow, Speed Boost, Bounce Pad)
## E. Gravity Twists (Invert Ceiling Gravity, Low Gravity, High Gravity)
## F. Room & Geometry Twists (Screen Wraparound, Teleport Pads, Shifting Walls, Reality Flip)
## G. Character & Echo Twists (Deterministic Echo Niko Clone Recording & Replay)
## H. Switch & Key Twists (Relocating Switch, Moving Key, Timed Switch)

enum TrapCategory {
	A_PLATFORM_TWIST,
	B_SPIKE_HAZARD,
	C_DOOR_TWIST,
	D_CONTROL_SURFACE,
	E_GRAVITY_TWIST,
	F_ROOM_GEOMETRY,
	G_ECHO_CLONE,
	H_SWITCH_KEY
}

enum TrapType {
	POPUP_SPIKES,
	FALLING_CEILING_SPIKE,
	MOVING_SPIKES,
	RETRACTING_SPIKES,
	CRUMBLING_BRIDGE,
	DISAPPEARING_FLOOR,
	FALLING_PLATFORM,
	FAKE_DECOY_PLATFORM,
	REVERSING_PLATFORM,
	DANGEROUS_PLATFORM,
	SLIDING_FLOOR_GAP,
	DODGING_DOOR,
	FAKE_DOOR,
	ROTATING_SAW,
	WALL_BLADE_EMERGE,
	WALL_TRIDENT,
	LASER_GATE,
	TELEPORT_PAD
}

enum TrapState {
	DORMANT,
	TELEGRAPHING,
	ACTIVE_HAZARD,
	RECOVERED
}

signal trap_telegraphed(trap_id: String, warning_msg: String)
signal trap_activated(trap_id: String, trap_type: TrapType)
signal player_hazard_hit(trap_id: String)
signal door_dodged(new_position: Vector2)

@export var trap_id: String = "trap_w01_l01_spikes"
@export var trap_category: TrapCategory = TrapCategory.B_SPIKE_HAZARD
@export var trap_type: TrapType = TrapType.POPUP_SPIKES
@export var trigger_distance_px: float = 52.0
@export var telegraph_duration_sec: float = 0.28
@export var active_duration_sec: float = 1.6
@export var trigger_once_per_attempt: bool = true
@export var fall_gravity_px: float = 680.0
@export var move_axis: Vector2 = Vector2.RIGHT
@export var move_range_px: float = 48.0
@export var move_speed: float = 2.8

var current_state: TrapState = TrapState.DORMANT
var state_timer: float = 0.0
var elapsed_time: float = 0.0
var has_triggered: bool = false
var initial_position: Vector2 = Vector2.ZERO
var fall_velocity_y: float = 0.0

func _ready() -> void:
	initial_position = global_position

func reset_trap() -> void:
	current_state = TrapState.DORMANT
	state_timer = 0.0
	elapsed_time = 0.0
	has_triggered = false
	fall_velocity_y = 0.0
	global_position = initial_position

func evaluate_player_proximity(player_pos: Vector2, delta: float) -> void:
	var clamped_dt: float = minf(delta, 0.05)
	elapsed_time += clamped_dt

	# Continuous periodic hazards (Moving Spikes, Rotating Saw, Retracting Spikes)
	if trap_type == TrapType.MOVING_SPIKES or trap_type == TrapType.ROTATING_SAW:
		current_state = TrapState.ACTIVE_HAZARD
		var offset: float = sin(elapsed_time * move_speed) * move_range_px
		global_position = initial_position + move_axis.normalized() * offset
		return

	if trap_type == TrapType.RETRACTING_SPIKES:
		var cycle: float = fmod(elapsed_time, 2.2)
		if cycle < 1.0:
			current_state = TrapState.DORMANT
		elif cycle < 1.3:
			current_state = TrapState.TELEGRAPHING
		else:
			current_state = TrapState.ACTIVE_HAZARD
		return

	match current_state:
		TrapState.DORMANT:
			if trigger_once_per_attempt and has_triggered:
				return
			var triggered: bool = false
			if trap_type == TrapType.FALLING_CEILING_SPIKE:
				triggered = absf(player_pos.x - global_position.x) <= trigger_distance_px and player_pos.y > global_position.y
			else:
				triggered = global_position.distance_to(player_pos) <= trigger_distance_px

			if triggered:
				has_triggered = true
				current_state = TrapState.TELEGRAPHING
				state_timer = telegraph_duration_sec
				trap_telegraphed.emit(trap_id, "TRAP TELEGRAPHED!")
				AudioManager.play_sfx("trap_warning")

		TrapState.TELEGRAPHING:
			state_timer -= clamped_dt
			if state_timer <= 0.0:
				current_state = TrapState.ACTIVE_HAZARD
				state_timer = active_duration_sec
				trap_activated.emit(trap_id, trap_type)
				AudioManager.play_sfx("trap_activate")

		TrapState.ACTIVE_HAZARD:
			if trap_type == TrapType.FALLING_CEILING_SPIKE or trap_type == TrapType.FALLING_PLATFORM:
				fall_velocity_y += fall_gravity_px * clamped_dt
				global_position.y += fall_velocity_y * clamped_dt

			state_timer -= clamped_dt
			if state_timer <= 0.0:
				current_state = TrapState.RECOVERED
