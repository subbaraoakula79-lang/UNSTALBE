extends RefCounted
class_name CharacterSpriteDrawer

## Shared Modern Colorful Pixel Art renderer for all 5 playable UNSTABLE characters.
## Crisp silhouettes, zero excessive borders, zero purple, identical 16x22 collision bounds:
##   - char_niko : Dark navy runner with glowing cyan eyes & flowing coral-orange scarf
##   - char_pip  : White & steel scout bot with dark visor & twin cyan pixel eyes
##   - char_mira : Vibrant coral-red hooded rogue with cyan eyes & flowing cape
##   - char_bolt : Deep navy & lime sprinter with bright lime visor & boots
##   - char_echo : Icy pale-cyan spectral Phantom with animated wispy tail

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
	var bob: float = roundf(sin(anim_time * 16.0) * 1.1) if (is_moving and on_ground) else roundf(sin(anim_time * 3.2) * 0.5)
	var step_l: float = roundf(sin(anim_time * 18.0) * 2.0) if (is_moving and on_ground) else 0.0
	var step_r: float = -step_l
	var wave: float = roundf(sin(anim_time * 10.0) * 1.2)
	var y0: float = by + bob

	var cx: float = bx + w * 0.5
	var eye_x: float = (cx + 0.5) if dir > 0.0 else (cx - 6.5)

	if char_id == "char_pip":
		# PIP — Crisp white-and-steel pixel bot with glowing cyan visor
		var ant_x: float = bx + floorf(w * 0.5) - 1.0
		canvas.draw_rect(Rect2(ant_x - 1.0, y0 - 4.0, 4.0, 2.0), Color("#35D6E8"))
		canvas.draw_rect(Rect2(ant_x, y0 - 2.0, 2.0, 2.0), Color("#8FA3B0"))
		# Head & body
		canvas.draw_rect(Rect2(bx + 1.0, y0, w - 2.0, 10.0), Color("#F4F7F8"))
		canvas.draw_rect(Rect2(bx + 1.0, y0 + 8.0, w - 2.0, 2.0), Color("#C6D5DF"))
		# Dark visor screen with twin cyan pixel eyes
		var vx: float = bx + (3.0 if dir > 0.0 else 2.0)
		canvas.draw_rect(Rect2(vx, y0 + 2.0, w - 5.0, 6.0), Color("#0F1722"))
		canvas.draw_rect(Rect2(vx + 2.0, y0 + 4.0, 2.0, 2.0), Color("#35D6E8"))
		canvas.draw_rect(Rect2(vx + w - 9.0, y0 + 4.0, 2.0, 2.0), Color("#35D6E8"))
		# Torso & steel belt
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 10.0, w - 4.0, 7.0), Color("#DCE6EC"))
		canvas.draw_rect(Rect2(bx + 3.0, y0 + 12.0, w - 6.0, 2.0), Color("#35D6E8"))
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 15.0, w - 4.0, 2.0), Color("#8FA3B0"))
		# Boots
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 5.0, 4.0, 5.0), Color("#9BAAB3"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 5.0, 4.0, 5.0), Color("#9BAAB3"))

	elif char_id == "char_mira":
		# MIRA — Vibrant coral-red hooded rogue with cyan eyes & flowing cape
		var cape_x: float = (bx - 3.0) if dir > 0.0 else (bx + w - 1.0)
		canvas.draw_rect(Rect2(cape_x, y0 + 9.0 + wave * 0.4, 4.0, 8.0), Color("#C93B2B"))
		# Coral hood
		canvas.draw_rect(Rect2(bx + 1.0, y0 - 1.0, w - 2.0, 11.0), Color("#F0543E"))
		canvas.draw_rect(Rect2(bx + 2.0, y0 - 1.0, w - 4.0, 2.0), Color("#FF8466"))
		# Shadowed inner hood face + bright cyan pixel eyes
		var fx: float = bx + (4.0 if dir > 0.0 else 2.0)
		canvas.draw_rect(Rect2(fx, y0 + 3.0, w - 6.0, 6.0), Color("#0F1722"))
		canvas.draw_rect(Rect2(eye_x, y0 + 5.0, 2.0, 2.5), Color("#35D6E8"))
		canvas.draw_rect(Rect2(eye_x + 3.5, y0 + 5.0, 2.0, 2.5), Color("#35D6E8"))
		# Tunic + bright yellow belt clasp
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 10.0, w - 4.0, 7.0), Color("#D94230"))
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 14.0, w - 4.0, 2.0), Color("#FFD447"))
		# Dark boots
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 5.0, 4.0, 5.0), Color("#1E2D3B"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 5.0, 4.0, 5.0), Color("#1E2D3B"))

	elif char_id == "char_bolt":
		# BOLT — Deep navy & vibrant lime sprinter with bright lime visor & trim
		# Spiky lime crest / helmet trim
		canvas.draw_rect(Rect2(bx + 1.0, y0 - 1.0, w - 2.0, 11.0), Color("#1B2B38"))
		canvas.draw_rect(Rect2(bx + 2.0, y0 - 2.0, w - 4.0, 3.0), Color("#8CE95A"))
		canvas.draw_rect(Rect2(bx + 1.0, y0 + 1.0, 2.0, 4.0), Color("#8CE95A"))
		canvas.draw_rect(Rect2(bx + w - 3.0, y0 + 1.0, 2.0, 4.0), Color("#8CE95A"))
		# Glowing lime visor eyes
		var bvx: float = bx + (3.0 if dir > 0.0 else 2.0)
		canvas.draw_rect(Rect2(bvx, y0 + 3.0, w - 5.0, 5.0), Color("#0C141C"))
		canvas.draw_rect(Rect2(eye_x, y0 + 4.5, 2.5, 2.5), Color("#8CE95A"))
		canvas.draw_rect(Rect2(eye_x + 3.5, y0 + 4.5, 2.5, 2.5), Color("#8CE95A"))
		# Kinetic navy armor + bright yellow chest spark
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 10.0, w - 4.0, 7.0), Color("#243949"))
		canvas.draw_rect(Rect2(cx - 2.0, y0 + 12.0, 4.0, 3.0), Color("#FFD447"))
		# Lime sprint boots
		canvas.draw_rect(Rect2(bx + 2.0 + step_l, by + h - 5.0, 4.0, 5.0), Color("#8CE95A"))
		canvas.draw_rect(Rect2(bx + w - 6.0 + step_r, by + h - 5.0, 4.0, 5.0), Color("#8CE95A"))

	elif char_id == "char_echo":
		# PHANTOM (char_echo) — Translucent icy pale-cyan spectral ghost spirit
		var float_y: float = y0 + roundf(sin(anim_time * 4.5) * 1.4)
		# Soft icy aura + main ghostly dome
		canvas.draw_rect(Rect2(bx + 2.0, float_y - 1.0, w - 4.0, 3.0), Color("#E6FBFF"))
		canvas.draw_rect(Rect2(bx + 1.0, float_y + 1.0, w - 2.0, 14.0), Color("#C6F4FF"))
		canvas.draw_rect(Rect2(bx + 2.0, float_y + 1.0, w - 4.0, 6.0), Color("#ECFCFF"))
		# Expressive dark navy spectral eyes
		canvas.draw_rect(Rect2(eye_x, float_y + 5.0, 2.5, 3.5), Color("#0F1722"))
		canvas.draw_rect(Rect2(eye_x + 4.0, float_y + 5.0, 2.5, 3.5), Color("#0F1722"))
		# Animated wispy ghost tails at bottom
		var w1: float = 1.0 if sin(anim_time * 8.0) > 0.0 else 0.0
		var w2: float = 1.0 - w1
		canvas.draw_rect(Rect2(bx + 1.0, float_y + 15.0, 4.0, 4.0 + w1), Color("#9CE8FC"))
		canvas.draw_rect(Rect2(bx + 6.0, float_y + 15.0, 4.0, 5.0 + w2), Color("#B8F1FF"))
		canvas.draw_rect(Rect2(bx + 11.0, float_y + 15.0, 4.0, 4.0 + w1), Color("#9CE8FC"))

	else:
		# NIKO (Default Runner) — Iconic dark navy silhouette, glowing cyan eyes & flowing coral-orange scarf!
		# Flowing trailing scarf tail behind Niko
		var scarf_x1: float = (bx - 4.0) if dir > 0.0 else (bx + w)
		var scarf_x2: float = (bx - 7.0) if dir > 0.0 else (bx + w + 3.0)
		var trail_lift: float = (-1.5 if not on_ground else 0.0) + wave * 0.6
		canvas.draw_rect(Rect2(scarf_x1, y0 + 9.0 + trail_lift * 0.4, 5.0, 3.0), Color("#FF5A36"))
		canvas.draw_rect(Rect2(scarf_x2, y0 + 10.5 + trail_lift, 4.0, 2.5), Color("#FF834A"))

		# Crisp dark-navy pixel head with subtle top slate highlight
		canvas.draw_rect(Rect2(bx + 1.0, y0, w - 2.0, 10.0), Color("#111B26"))
		canvas.draw_rect(Rect2(bx + 2.0, y0, w - 4.0, 2.0), Color("#25394D"))
		# Glowing cyan pixel eyes
		canvas.draw_rect(Rect2(eye_x, y0 + 4.0, 2.5, 3.0), Color("#35D6E8"))
		canvas.draw_rect(Rect2(eye_x + 4.0, y0 + 4.0, 2.5, 3.0), Color("#35D6E8"))

		# Coral-orange scarf collar
		canvas.draw_rect(Rect2(bx + 1.0, y0 + 9.0, w - 2.0, 3.0), Color("#FF5A36"))

		# Dark-navy torso + bright yellow core emblem
		canvas.draw_rect(Rect2(bx + 2.0, y0 + 12.0, w - 4.0, 5.0), Color("#152230"))
		canvas.draw_rect(Rect2(cx - 1.5, y0 + 13.0, 3.0, 2.5), Color("#FFD447"))

		# Legs & crisp boots
		canvas.draw_rect(Rect2(bx + 2.5 + step_l, by + h - 5.0, 4.0, 5.0), Color("#1C2E3F"))
		canvas.draw_rect(Rect2(bx + w - 6.5 + step_r, by + h - 5.0, 4.0, 5.0), Color("#1C2E3F"))
		canvas.draw_rect(Rect2(bx + 2.5 + step_l, by + h - 2.0, 4.0, 2.0), Color("#35D6E8"))
		canvas.draw_rect(Rect2(bx + w - 6.5 + step_r, by + h - 2.0, 4.0, 2.0), Color("#35D6E8"))
