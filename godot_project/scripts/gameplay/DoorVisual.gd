extends RefCounted
class_name DoorVisual

## Shared reusable door visual component for UNSTABLE.
## Used identically by BOTH the real exit door and every fake/decoy door so
## frame, size, colour, neon glow intensity, and animation match 100%.
## Never draws status dots, key pips, or trap hints above any door.

static func draw_identical_door(
	canvas: CanvasItem,
	dx: float,
	dy: float,
	dw: float,
	dh: float,
	elapsed_time: float
) -> void:
	var pulse: float = 0.5 + 0.5 * sin(elapsed_time * 4.2)

	# Identical multi-layer dark-purple + neon gold glow aura on every door
	canvas.draw_rect(
		Rect2(dx - 14.0, dy - 14.0, dw + 28.0, dh + 14.0),
		Color(0.576, 0.200, 0.918, 0.10 + 0.04 * pulse)
	)
	canvas.draw_rect(
		Rect2(dx - 8.0, dy - 8.0, dw + 16.0, dh + 8.0),
		Color(0.980, 0.800, 0.082, 0.18 + 0.05 * pulse)
	)

	# Crisp outer doorway frame
	canvas.draw_rect(Rect2(dx, dy, dw, dh), Color("#FACC15"))
	canvas.draw_rect(Rect2(dx + 1.0, dy + 1.0, dw - 2.0, 2.0), Color("#FEF08A"))

	# Deep dark interior & subtle pixel doorway handle
	canvas.draw_rect(Rect2(dx + 4.0, dy + 4.0, dw - 8.0, dh - 4.0), Color("#140A05"))
	canvas.draw_rect(
		Rect2(dx + dw - 9.0, dy + floorf(dh * 0.5), 3.0, 3.0),
		Color("#FACC15")
	)
