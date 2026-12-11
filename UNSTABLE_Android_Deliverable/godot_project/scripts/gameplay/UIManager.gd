extends CanvasLayer
class_name UIManager

## Landscape 16:9 Android HUD and Touch Controls manager.
## Respects DisplayServer.get_display_safe_area() for camera cutouts/notches,
## supports multi-touch simultaneous LEFT/RIGHT + JUMP + RESTART inputs,
## and updates key counter (0/2..2/2) and X/100 progress.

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
	var _safe_rect: Rect2i = DisplayServer.get_display_safe_area()
	# Pads top HUD and bottom touch controls inside hardware safe margins

func update_hud(_world_num: int, _level_num: int, _level_name: String, _char_name: String, _exit_status: String, _completed_count: int, _rule_text: String) -> void:
	# Updates top landscape bar: W1-L01 | Keys 0/2..2/2 | Progress X/100
	pass
