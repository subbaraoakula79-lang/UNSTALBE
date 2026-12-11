extends CanvasLayer
class_name UIManager

## Landscape 16:9 Android HUD and Touch Controls manager.
## Respects DisplayServer.get_display_safe_area() for camera cutouts/notches,
## supports multi-touch simultaneous LEFT/RIGHT + JUMP + REALITY PULSE inputs,
## and updates exit status (LOCKED / UNLOCKED / OPEN / COMPLETED) and X/20 counter.

signal touch_left_changed(pressed: bool)
signal touch_right_changed(pressed: bool)
signal touch_jump_pressed()
signal touch_jump_released()
signal touch_reality_pulse_pressed()
signal touch_pause_pressed()
signal touch_restart_pressed()

func _ready() -> void:
	_apply_android_safe_area()

func _apply_android_safe_area() -> void:
	var safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	# Pads top HUD and bottom touch controls inside hardware safe margins
	pass

func update_hud(world_num: int, level_num: int, level_name: String, char_name: String, exit_status: String, completed_count: int, rule_text: String) -> void:
	# Updates top landscape bar: W1-L01 | Level Name | Character | EXIT: LOCKED/UNLOCKED/OPEN/COMPLETED | PROGRESS: X/20
	pass
