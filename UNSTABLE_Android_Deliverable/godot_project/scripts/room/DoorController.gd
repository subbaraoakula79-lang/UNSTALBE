extends Area2D
class_name DoorController

## Exit Door controller aligned with Gameplay 2.0 (zero key requirement).
## States: READY -> OPENING -> ENTERING -> CLOSING -> COMPLETED.

enum DoorState { READY, OPENING, ENTERING, CLOSING, COMPLETED }

signal door_opened(level_id: String)
signal level_completed(level_id: String)

@export var level_id: String = "level_001"

var current_state: DoorState = DoorState.READY

func _ready() -> void:
	body_entered.connect(_on_body_entered)
	reset_door()

func reset_door() -> void:
	current_state = DoorState.READY

func _on_body_entered(body: Node2D) -> void:
	if current_state != DoorState.READY:
		return
	if body is PlayerController:
		current_state = DoorState.OPENING
		(body as PlayerController).is_frozen = true
		door_opened.emit(level_id)
		current_state = DoorState.COMPLETED
		ProgressManager.record_level_completed(level_id)
		level_completed.emit(level_id)
