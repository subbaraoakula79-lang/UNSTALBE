extends CharacterBody2D
class_name PlayerController

## Responsive 2D pixel-platformer controller aligned with UNSTABLE's calibrated physics.
## Features coyote time (0.12s), jump input buffer (0.14s), variable jump height with
## a guaranteed minimum jump thrust window (0.115s) for crisp Android touch taps.

signal player_jumped(position: Vector2)
signal player_landed(position: Vector2, impact_speed: float)
signal player_died(reason: String)

@export_group("Movement Tuning (Calibrated Android Touch Feel)")
@export var move_speed: float = 215.0
@export var ground_acceleration: float = 2050.0
@export var ground_deceleration: float = 2400.0
@export var air_acceleration: float = 1600.0
@export var jump_velocity: float = -376.0
@export var jump_hold_boost: float = 230.0
@export var min_jump_thrust_time: float = 0.115
@export var variable_jump_cut: float = 0.68
@export var base_gravity: float = 910.0
@export var max_fall_speed: float = 520.0
@export var coyote_time_max: float = 0.12
@export var jump_buffer_max: float = 0.14

@onready var animated_sprite: AnimatedSprite2D = get_node_or_null("AnimatedSprite2D")
@onready var collision_shape: CollisionShape2D = get_node_or_null("CollisionShape2D")

var coyote_timer: float = 0.0
var jump_buffer_timer: float = 0.0
var jump_air_timer: float = 0.0
var was_on_floor: bool = false
var is_frozen: bool = false
var character_id: String = "char_niko"

func _ready() -> void:
	up_direction = Vector2.UP

func _physics_process(delta: float) -> void:
	if is_frozen:
		return

	var clamped_dt: float = minf(delta, 0.05)
	var on_ground: bool = is_on_floor()

	if on_ground:
		coyote_timer = coyote_time_max
		jump_air_timer = 0.0
		if not was_on_floor:
			player_landed.emit(global_position, absf(velocity.y))
	else:
		coyote_timer = maxf(0.0, coyote_timer - clamped_dt)
		jump_air_timer += clamped_dt

	if Input.is_action_just_pressed("jump"):
		jump_buffer_timer = jump_buffer_max
	else:
		jump_buffer_timer = maxf(0.0, jump_buffer_timer - clamped_dt)

	var jumped_this_frame: bool = false
	if jump_buffer_timer > 0.0 and coyote_timer > 0.0:
		velocity.y = jump_velocity
		jump_buffer_timer = 0.0
		coyote_timer = 0.0
		jump_air_timer = 0.0
		jumped_this_frame = true
		player_jumped.emit(global_position)

	if not on_ground and Input.is_action_pressed("jump") and jump_air_timer < 0.16:
		velocity.y -= jump_hold_boost * clamped_dt

	if Input.is_action_just_released("jump") and not jumped_this_frame and jump_air_timer >= min_jump_thrust_time:
		if velocity.y < 0.0:
			velocity.y *= variable_jump_cut

	if not on_ground:
		velocity.y = minf(velocity.y + base_gravity * clamped_dt, max_fall_speed)

	var input_axis: float = Input.get_axis("move_left", "move_right")
	var target_vx: float = input_axis * move_speed
	var accel: float = ground_acceleration if on_ground else air_acceleration
	if is_zero_approx(input_axis) and on_ground:
		accel = ground_deceleration
	velocity.x = move_toward(velocity.x, target_vx, accel * clamped_dt)

	was_on_floor = on_ground
	move_and_slide()
	_update_animations(input_axis, on_ground)

func _update_animations(input_axis: float, on_ground: bool) -> void:
	if not animated_sprite:
		return
	if not is_zero_approx(input_axis):
		animated_sprite.flip_h = input_axis < 0.0
	if not on_ground:
		animated_sprite.play("jump" if velocity.y < 0.0 else "fall")
	elif absf(velocity.x) > 12.0:
		animated_sprite.play("run")
	else:
		animated_sprite.play("idle")
