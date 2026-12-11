extends Area2D
class_name DoorController

## Mandatory Exit Door controller present in all 20 levels.
## States: LOCKED -> UNLOCKING -> OPEN -> COMPLETED (PRD Section 3 & Section 4.3).

enum DoorState { LOCKED, UNLOCKING, OPEN, COMPLETED }

signal door_unlocked(level_id: String)
signal level_completed(level_id: String)

@export var level_id: String = "level_001"
@export var required_symbols: int = 1
@export var starts_open: bool = false

var current_state: DoorState = DoorState.LOCKED
var activated_symbols: int = 0

func _ready() -> void:
	body_entered.connect(_on_body_entered)
	reset_door()

func reset_door() -> void:
	activated_symbols = 0
	if starts_open or required_symbols <= 0:
		current_state = DoorState.OPEN
	else:
		current_state = DoorState.LOCKED
	_update_visual_state()

func register_symbol_progress(active_count: int) -> void:
	if current_state == DoorState.COMPLETED:
		return
	activated_symbols = clampi(active_count, 0, required_symbols)
	if activated_symbols >= required_symbols and current_state == DoorState.LOCKED:
		unlock_door()
	elif activated_symbols < required_symbols and current_state == DoorState.OPEN and not starts_open:
		current_state = DoorState.LOCKED
		_update_visual_state()

func unlock_door() -> void:
	if current_state == DoorState.OPEN or current_state == DoorState.COMPLETED:
		return
	current_state = DoorState.UNLOCKING
	_update_visual_state()
	current_state = DoorState.OPEN
	door_unlocked.emit(level_id)
	_update_visual_state()

func _on_body_entered(body: Node2D) -> void:
	if current_state != DoorState.OPEN:
		return
	if body is PlayerController:
		current_state = DoorState.COMPLETED
		(body as PlayerController).is_frozen = true
		_update_visual_state()
		ProgressManager.record_level_completed(level_id)
		level_completed.emit(level_id)

func _update_visual_state() -> void:
	# Updates AnimatedSprite2D and symbol counter label (e.g., "0/1", "1/1", "OPEN")
	pass
