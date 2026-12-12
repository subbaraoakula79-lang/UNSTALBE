extends RefCounted
class_name DoorVisual

## Shared reusable Modern Colorful Pixel Art doorway renderer for UNSTABLE.
## Used 100% identically by BOTH genuine exit doors and every sequential decoy door.
## Supports smooth door opening/closing animation (open_amount 0.0 -> 1.0),
## appear/vanish opacity transitions (alpha 0.0 -> 1.0), and a foreground frame overlay
## so the player character is naturally obscured as they step inside the doorway.

const COL_FRAME_GOLD := Color("#FFD21C")
const COL_FRAME_LIGHT := Color("#FFF0A6")
const COL_FRAME_DARK := Color("#B88B14")
const COL_WOOD_OUTER := Color("#4A3426")
const COL_WOOD_INNER := Color("#231712")
const COL_WOOD_SEAM := Color("#35241B")
const COL_INTERIOR_DARK := Color("#050D1A")
const COL_INTERIOR_GLOW := Color("#16395C")


static func draw_identical_door(
	canvas: CanvasItem,
	dx: float,
	dy: float,
	dw: float,
	dh: float,
	elapsed_time: float,
	open_amount: float = 0.0,
	alpha: float = 1.0
) -> void:
	if alpha <= 0.01:
		return
	var a: float = clampf(alpha, 0.0, 1.0)
	var op: float = clampf(open_amount, 0.0, 1.0)
	var breath: float = 0.5 + 0.5 * sin(elapsed_time * 3.0)

	# Subtle warm doorway aura (identical on genuine and decoy doors — zero giveaway difference)
	canvas.draw_rect(
		Rect2(dx - 3.0, dy - 3.0, dw + 6.0, dh + 3.0),
		Color(1.0, 0.824, 0.110, (0.08 + 0.04 * breath) * a)
	)

	# Outer golden pixel frame
	canvas.draw_rect(Rect2(dx, dy, dw, dh), Color(COL_FRAME_GOLD.r, COL_FRAME_GOLD.g, COL_FRAME_GOLD.b, a))
	canvas.draw_rect(Rect2(dx + 1.0, dy + 1.0, dw - 2.0, 2.0), Color(COL_FRAME_LIGHT.r, COL_FRAME_LIGHT.g, COL_FRAME_LIGHT.b, a))

	# Recessed doorway interior (dark portal chamber visible as the door opens)
	var inner_x: float = dx + 4.0
	var inner_y: float = dy + 4.0
	var inner_w: float = dw - 8.0
	var inner_h: float = dh - 4.0
	canvas.draw_rect(Rect2(inner_x, inner_y, inner_w, inner_h), Color(COL_INTERIOR_DARK.r, COL_INTERIOR_DARK.g, COL_INTERIOR_DARK.b, a))

	if op > 0.02:
		# Soft inviting cyan-navy room depth glow inside open doorway
		canvas.draw_rect(
			Rect2(inner_x + 2.0, inner_y + 2.0, inner_w - 4.0, inner_h - 3.0),
			Color(COL_INTERIOR_GLOW.r, COL_INTERIOR_GLOW.g, COL_INTERIOR_GLOW.b, 0.55 * op * a)
		)

	# Door leaf slides smoothly to the left side as open_amount increases (0.0 = closed, 1.0 = fully open)
	var leaf_w: float = roundf(inner_w * (1.0 - op))
	if leaf_w >= 1.5:
		canvas.draw_rect(Rect2(inner_x, inner_y, leaf_w, inner_h), Color(COL_WOOD_OUTER.r, COL_WOOD_OUTER.g, COL_WOOD_OUTER.b, a))
		if leaf_w > 4.0:
			canvas.draw_rect(Rect2(inner_x + 1.5, inner_y + 1.5, leaf_w - 3.0, inner_h - 2.0), Color(COL_WOOD_INNER.r, COL_WOOD_INNER.g, COL_WOOD_INNER.b, a))
		if leaf_w > 8.0:
			canvas.draw_rect(Rect2(inner_x + floorf(leaf_w * 0.5), inner_y + 2.0, 1.0, inner_h - 3.0), Color(COL_WOOD_SEAM.r, COL_WOOD_SEAM.g, COL_WOOD_SEAM.b, a))
		# Identical brass knob on the door leaf
		if leaf_w > 5.0:
			var knob_x: float = inner_x + maxf(2.0, leaf_w - 5.0)
			canvas.draw_rect(
				Rect2(knob_x, dy + floorf(dh * 0.52), 2.5, 3.5),
				Color(COL_FRAME_GOLD.r, COL_FRAME_GOLD.g, COL_FRAME_GOLD.b, a)
			)


static func draw_door_frame_overlay(
	canvas: CanvasItem,
	dx: float,
	dy: float,
	dw: float,
	dh: float,
	open_amount: float = 1.0,
	alpha: float = 1.0
) -> void:
	## Drawn OVER the entering player character during the door-entry animation so the
	## character passes behind the doorway frame & closing leaf naturally.
	if alpha <= 0.01:
		return
	var a: float = clampf(alpha, 0.0, 1.0)
	var gold := Color(COL_FRAME_GOLD.r, COL_FRAME_GOLD.g, COL_FRAME_GOLD.b, a)
	var light := Color(COL_FRAME_LIGHT.r, COL_FRAME_LIGHT.g, COL_FRAME_LIGHT.b, a)
	var dark := Color(COL_FRAME_DARK.r, COL_FRAME_DARK.g, COL_FRAME_DARK.b, a)

	# Top lintel & left/right jamb pillars
	canvas.draw_rect(Rect2(dx, dy, dw, 4.0), gold)
	canvas.draw_rect(Rect2(dx + 1.0, dy + 1.0, dw - 2.0, 2.0), light)
	canvas.draw_rect(Rect2(dx, dy, 4.0, dh), gold)
	canvas.draw_rect(Rect2(dx + dw - 4.0, dy, 4.0, dh), gold)
	canvas.draw_rect(Rect2(dx + 3.0, dy + 4.0, 1.0, dh - 4.0), dark)
	canvas.draw_rect(Rect2(dx + dw - 4.0, dy + 4.0, 1.0, dh - 4.0), dark)

	# When door is closing back over the entered interior, draw closing leaf in front
	var op: float = clampf(open_amount, 0.0, 1.0)
	if op < 0.96:
		var inner_x: float = dx + 4.0
		var inner_y: float = dy + 4.0
		var inner_w: float = dw - 8.0
		var inner_h: float = dh - 4.0
		var leaf_w: float = roundf(inner_w * (1.0 - op))
		if leaf_w >= 1.5:
			canvas.draw_rect(Rect2(inner_x, inner_y, leaf_w, inner_h), Color(COL_WOOD_OUTER.r, COL_WOOD_OUTER.g, COL_WOOD_OUTER.b, a))
			if leaf_w > 4.0:
				canvas.draw_rect(Rect2(inner_x + 1.5, inner_y + 1.5, leaf_w - 3.0, inner_h - 2.0), Color(COL_WOOD_INNER.r, COL_WOOD_INNER.g, COL_WOOD_INNER.b, a))
