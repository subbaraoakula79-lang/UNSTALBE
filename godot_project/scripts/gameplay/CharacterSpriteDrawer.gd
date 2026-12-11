extends RefCounted
class_name CharacterSpriteDrawer

## Shared pixel-art renderer for all 5 playable UNSTABLE characters.
## Ensures crisp silhouette visibility against dark-purple tilesets (never plain black boxes)
## and matches in-game runners 1:1 with the Main Menu character selector portraits.

static func draw_character(
	canvas: CanvasItem,
	char_id: String,
	bx: float,
	by: float,
	w: float,
	h: float,
	facing: int,
	anim_time: float,
	is_moving: bool,
	on_ground: bool
) -> void:
	var dir: float = 1.0 if facing >= 0 else -1.0
	var bob: float = roundf(sin(anim_time * 16.0) * 1.2) if (is_moving and on_ground) else 0.0
	var step_l: float = roundf(sin(anim_time * 18.0) * 2.0) if (is_moving and on_ground) else 0.0
	var step_r: float = -step_l
	var y0: float = by + bob

	# Helper to flip x offset horizontally around character center
	var cx: float = bx + w * 0.5
	var eye_base_x: float = (cx + 1.0) if dir > 0.0 else (cx - 7.0)

	if char_id == "char_pip":
		# PIP — White/slate Scout Bot with glowing cyan antenna & visor
		var sx_ant: float = bx + floorf(w * 0.5) - 2.0
		canvas.draw_rect(Rect2(sx_ant, y0 - 4.0, 4.0, 2.0), Color("#38BDF8"))
		canvas.draw_rect(Rect2(sx_ant + 1.0, y0 - 2.0, 2.0, 2.0), Color("#94A3B8"))
		# Head & torso casing
		canvas.draw_rect(Rect2(bx, y0, w, h - 4.0), Color("#F8FAFC"))
		canvas.draw_rect(Rect2(bx, y0, w, h - 4.0), Color("#0F172A"), false, 1.0)
		# Dark visor with cyan scanner eyes
		var vx: float = bx + (3.0 if dir > 0.0 else 1.0)
		canvas.draw_rect(Rect2(vx, y0 + 3.0, w - 4.0, 6.0), Color("#0F172A"))
		canvas.draw_rect(Rect2(vx + 2.0, y0 + 5.0, 2.0, 2.0), Color("#38BDF8"))
		canvas.draw_rect(Rect2(vx + w - 8.0, y0 + 5.0, 2.0, 2.0), Color("#38BDF8"))
		# Chest trim & articulated legs
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 11.0, w - 4.0, 3.0), Color("#94A3B8"))
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 4.0, 4.0, 4.0), Color("#CBD5E1"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 4.0, 4.0, 4.0), Color("#CBD5E1"))
	elif char_id == "char_mira":
		# MIRA — Magenta hooded Pathfinder with star-map gold scarf & violet cloak
		canvas.draw_rect(Rect2(bx + 1.0, y0, w - 2.0, 10.0), Color("#DB2777"))
		canvas.draw_rect(Rect2(bx + 1.0, y0, w - 2.0, 10.0), Color("#FBCFE8"), false, 1.0)
		# Face & bright eyes
		var fx: float = bx + (4.0 if dir > 0.0 else 1.0)
		canvas.draw_rect(Rect2(fx, y0 + 3.0, w - 5.0, 6.0), Color("#FDE68A"))
		canvas.draw_rect(Rect2(eye_base_x, y0 + 4.0, 2.0, 3.0), Color("#09090B"))
		canvas.draw_rect(Rect2(eye_base_x + 4.0, y0 + 4.0, 2.0, 3.0), Color("#09090B"))
		# Golden star-map scarf & deep violet cloak
		canvas.draw_rect(Rect2(bx - 1.0, y0 + 9.0, w + 2.0, 3.0), Color("#FACC15"))
		canvas.draw_rect(Rect2(bx + 1.0, y0 + 12.0, w - 2.0, h - 16.0), Color("#4C1D95"))
		# Boots
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 4.0, 4.0, 4.0), Color("#FBCFE8"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 4.0, 4.0, 4.0), Color("#FBCFE8"))
	elif char_id == "char_bolt":
		# BOLT — Neon green cap, amber goggles, orange kinetic mechanic suit
		canvas.draw_rect(Rect2(bx, y0, w, 5.0), Color("#22C55E"))
		canvas.draw_rect(Rect2(bx, y0, w, 5.0), Color("#FEF08A"), false, 1.0)
		# Goggles band
		canvas.draw_rect(Rect2(bx + 1.0, y0 + 4.0, w - 2.0, 3.0), Color("#F59E0B"))
		# Face & eyes
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 7.0, w - 4.0, 4.0), Color("#FDE68A"))
		canvas.draw_rect(Rect2(eye_base_x, y0 + 7.0, 2.0, 3.0), Color("#09090B"))
		canvas.draw_rect(Rect2(eye_base_x + 4.0, y0 + 7.0, 2.0, 3.0), Color("#09090B"))
		# Orange jumpsuit & kinetic gloves
		canvas.draw_rect(Rect2(bx + 1.0, y0 + 11.0, w - 2.0, h - 15.0), Color("#EA580C"))
		canvas.draw_rect(Rect2(bx - 2.0, y0 + 11.0, 3.0, 4.0), Color("#FACC15"))
		canvas.draw_rect(Rect2(bx + w - 1.0, y0 + 11.0, 3.0, 4.0), Color("#FACC15"))
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 4.0, 4.0, 4.0), Color("#22C55E"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 4.0, 4.0, 4.0), Color("#22C55E"))
	elif char_id == "char_echo":
		# PHANTOM (char_echo) — Radiant spectral cyan/white runner with golden Crown of 100
		# Floating 3-point Crown of 100
		canvas.draw_rect(Rect2(bx + 2.0, y0 - 4.0, w - 4.0, 3.0), Color("#FACC15"))
		canvas.draw_rect(Rect2(bx + 2.0, y0 - 6.0, 2.0, 2.0), Color("#FEF08A"))
		canvas.draw_rect(Rect2(bx + floorf(w * 0.5) - 1.0, y0 - 7.0, 2.0, 3.0), Color("#FEF08A"))
		canvas.draw_rect(Rect2(bx + w - 4.0, y0 - 6.0, 2.0, 2.0), Color("#FEF08A"))
		# Luminous spectral silhouette + cyan rim
		canvas.draw_rect(Rect2(bx, y0, w, h - 4.0), Color("#E0F2FE"))
		canvas.draw_rect(Rect2(bx, y0, w, h - 4.0), Color("#38BDF8"), false, 1.0)
		canvas.draw_rect(Rect2(eye_base_x, y0 + 5.0, 2.0, 4.0), Color("#0369A1"))
		canvas.draw_rect(Rect2(eye_base_x + 4.0, y0 + 5.0, 2.0, 4.0), Color("#0369A1"))
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 4.0, 4.0, 4.0), Color("#7DD3FC"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 4.0, 4.0, 4.0), Color("#7DD3FC"))
	else:
		# NIKO (Default Runner) — Sleek obsidian hood + bright cyan Reality Core & rim so NEVER invisible black!
		canvas.draw_rect(Rect2(bx + 1.0, y0, w - 2.0, 2.0), Color("#38BDF8"))
		canvas.draw_rect(Rect2(bx, y0 + 1.0, w, h - 5.0), Color("#1E1B2E"))
		canvas.draw_rect(Rect2(bx, y0 + 1.0, w, h - 5.0), Color("#38BDF8"), false, 1.0)
		# Crisp side arms
		canvas.draw_rect(Rect2(bx - 2.0, y0 + 10.0, 2.0, 4.0), Color("#38BDF8"))
		canvas.draw_rect(Rect2(bx + w, y0 + 10.0, 2.0, 4.0), Color("#38BDF8"))
		# Bright white pixel eyes
		canvas.draw_rect(Rect2(eye_base_x, y0 + 5.0, 2.0, 4.0), Color("#FFFFFF"))
		canvas.draw_rect(Rect2(eye_base_x + 4.0, y0 + 5.0, 2.0, 4.0), Color("#FFFFFF"))
		# Glowing cyan Reality Core on chest
		canvas.draw_rect(Rect2(cx - 2.0, y0 + 12.0, 4.0, 3.0), Color("#38BDF8"))
		# Distinct cyan-trimmed pixel boots
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 4.0, 4.0, 4.0), Color("#E2E8F0"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 4.0, 4.0, 4.0), Color("#E2E8F0"))
