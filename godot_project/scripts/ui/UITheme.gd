extends RefCounted
class_name UITheme

## Option C — Neo-Retro Arcade Console Design System & Drawing Helpers for UNSTABLE.
## Palette (1:1 Parity with Web src/game/theme.ts):
## Deep Matte Obsidian-Slate Menus (#0B0D11 / #11141B / #1A1F29 / #252C3A),
## Crisp Console Hairlines (#2D3546 / #465168), Molten Arcade Gold (#F5C724 / #FDE047),
## Ivory (#F7F5EE), Slate-Sand Secondary (#A8B3C5), Crimson (#E63946 / #9B1C26), Emerald (#22C55E).
## Warm Sunlit Sandstone Gameplay Chambers (#E4B356 -> #D69C3E) with Obsidian Masonry Blocks.
## ZERO purple anywhere.

const BG_PRIMARY := Color("#141821")
const BG_DARKEST := Color("#0B0D11")
const BG_SECONDARY := Color("#1C222E")
const BG_SANDSTONE := Color("#DEA848")
const BG_SANDSTONE_TOP := Color("#E5B558")
const BG_SANDSTONE_BOT := Color("#D4993B")
const BG_BLUEPRINT_TOP := Color("#131720")
const BG_BLUEPRINT_BOT := Color("#0D1017")
const BLUEPRINT_GRID := Color(0.961, 0.780, 0.141, 0.055)
const BLUEPRINT_AXIS := Color(0.961, 0.780, 0.141, 0.14)
const ESPRESSO_FRAME := Color("#0E1118")
const ESPRESSO_BTN := Color("#1D2330")
const SURFACE := Color("#1D2330")
const SURFACE_HOVER := Color("#283042")
const SURFACE_PRESSED := Color("#10141C")
const HAIRLINE := Color("#2D3546")
const HAIRLINE_LIGHT := Color("#465168")

# Warm golden/amber highlight accents (aliases kept for cross-script compatibility)
const ACCENT_CYAN := Color("#F5C724")
const ACCENT_CYAN_BRIGHT := Color("#FDE047")
const ACCENT_CYAN_HOVER := Color("#FDE047")
const ACCENT_CYAN_DIM := Color(0.961, 0.780, 0.141, 0.22)

const ACCENT_YELLOW := Color("#F5C724")
const ACCENT_YELLOW_HOVER := Color("#FDE047")
const ACCENT_YELLOW_PRESSED := Color("#D9A708")
const ACCENT_YELLOW_DIM := Color(0.961, 0.780, 0.141, 0.18)

const ACCENT_LIME := Color("#22C55E")
const ACCENT_LIME_DIM := Color(0.133, 0.773, 0.369, 0.20)
const ACCENT_CORAL := Color("#E63946")

const TEXT_MAIN := Color("#F7F5EE")
const TEXT_SECONDARY := Color("#A8B3C5")
const TEXT_INK := Color("#F7F5EE")
const TEXT_ON_GOLD := Color("#0B0D11")
const LOCKED := Color("#6E7A91")
const LOCKED_BG := Color("#10131A")
const LOCKED_BORDER := Color("#242A38")
const DANGER := Color("#E63946")
const DANGER_DARK := Color("#881B24")
const DANGER_DIM := Color(0.902, 0.224, 0.275, 0.22)

const FONT_PATH := "res://assets/fonts/Inter-Variable.ttf"
const OPENTYPE_TAG_WGHT: int = 2003265652 # 'wght' FourCC integer tag for Godot 4.3 FontVariation

static var _base_font: FontFile = null
static var _font_cache: Dictionary = {}
static var _icon_cache: Dictionary = {}

static func _get_base_font() -> Font:
	if _base_font == null:
		var loaded: Resource = ResourceLoader.load(FONT_PATH)
		if loaded is FontFile:
			_base_font = loaded
	if _base_font != null:
		return _base_font
	return ThemeDB.fallback_font

static func get_font(weight: int = 600, letter_spacing: int = 0) -> Font:
	var w_clamped: int = clampi(weight, 400, 900)
	var key: String = "%d_%d" % [w_clamped, letter_spacing]
	if _font_cache.has(key):
		return _font_cache[key]
	var base: Font = _get_base_font()
	var fv := FontVariation.new()
	fv.base_font = base
	# Godot 4.3 requires integer OpenType tag (2003265652 = 'wght') AND embolden fallback for crisp arcade weight
	fv.variation_opentype = { OPENTYPE_TAG_WGHT: w_clamped }
	if w_clamped >= 700:
		fv.variation_embolden = clampf(float(w_clamped - 550) / 1450.0, 0.08, 0.26)
	elif w_clamped >= 600:
		fv.variation_embolden = 0.05
	if letter_spacing != 0:
		fv.spacing_glyph = letter_spacing
	_font_cache[key] = fv
	return fv

static func font_regular() -> Font:
	return get_font(500, 0)

static func font_medium() -> Font:
	return get_font(600, 0)

static func font_semibold() -> Font:
	return get_font(700, 0)

static func font_bold() -> Font:
	return get_font(800, 0)

static func font_display() -> Font:
	return get_font(900, 2)

static func font_nav() -> Font:
	return get_font(900, 2)

static func apply_label(lbl: Label, size: int, color: Color = TEXT_MAIN, weight: int = 700, spacing: int = 0) -> void:
	lbl.add_theme_font_override("font", get_font(weight, spacing))
	lbl.add_theme_font_size_override("font_size", size)
	lbl.add_theme_color_override("font_color", color)

## Chunky beveled arcade stylebox with optional tactile bottom bezel lip.
static func make_stylebox(
	bg: Color,
	border: Color = HAIRLINE,
	border_w: int = 2,
	pad_x: int = 18,
	pad_y: int = 10,
	radius: int = 10,
	shadow_px: int = 4
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.border_width_left = border_w
	sb.border_width_top = border_w
	sb.border_width_right = border_w
	sb.border_width_bottom = border_w + (2 if shadow_px >= 3 else 0)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_x
	sb.content_margin_right = pad_x
	sb.content_margin_top = pad_y
	sb.content_margin_bottom = pad_y
	if shadow_px > 0:
		sb.shadow_color = Color(0.02, 0.03, 0.05, 0.65)
		sb.shadow_size = shadow_px
		sb.shadow_offset = Vector2(0.0, float(shadow_px) * 0.75)
	sb.anti_aliasing = true
	return sb

static func style_panel(
	panel: PanelContainer,
	bg: Color = BG_PRIMARY,
	border: Color = HAIRLINE_LIGHT,
	border_w: int = 2,
	pad_x: int = 24,
	pad_y: int = 20,
	radius: int = 12
) -> void:
	var sb := make_stylebox(bg, border, border_w, pad_x, pad_y, radius, 8)
	sb.border_width_bottom = border_w + 2
	panel.add_theme_stylebox_override("panel", sb)

static func style_primary_button(btn: Button, font_size: int = 22) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	var sb_n := make_stylebox(ACCENT_YELLOW, Color("#A17A06"), 2, 20, 10, 10, 4)
	sb_n.border_width_bottom = 5
	var sb_h := make_stylebox(ACCENT_YELLOW_HOVER, Color("#B98E0A"), 2, 20, 10, 10, 5)
	sb_h.border_width_bottom = 5
	var sb_p := make_stylebox(ACCENT_YELLOW_PRESSED, Color("#8A6704"), 2, 20, 11, 10, 1)
	sb_p.border_width_bottom = 2
	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", make_stylebox(ACCENT_YELLOW_HOVER, TEXT_MAIN, 2, 20, 10, 10, 4))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, LOCKED_BORDER, 2, 20, 10, 10, 0))
	btn.add_theme_color_override("font_color", TEXT_ON_GOLD)
	btn.add_theme_color_override("font_hover_color", TEXT_ON_GOLD)
	btn.add_theme_color_override("font_pressed_color", TEXT_ON_GOLD)
	btn.add_theme_color_override("font_focus_color", TEXT_ON_GOLD)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 10)

static func style_secondary_button(btn: Button, font_size: int = 18, border_col: Color = HAIRLINE_LIGHT) -> void:
	btn.add_theme_font_override("font", get_font(800, 2))
	btn.add_theme_font_size_override("font_size", font_size)
	var bc: Color = HAIRLINE_LIGHT if border_col == BG_DARKEST else border_col
	var sb_n := make_stylebox(ESPRESSO_BTN, bc, 2, 18, 10, 10, 4)
	sb_n.border_width_bottom = 4
	var sb_h := make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 18, 10, 10, 5)
	sb_h.border_width_bottom = 4
	var sb_p := make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 18, 11, 10, 1)
	sb_p.border_width_bottom = 2
	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", sb_h)
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, LOCKED_BORDER, 2, 18, 10, 10, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_pressed_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 10)

static func style_square_back_button(btn: Button, sz: float = 44.0) -> void:
	var dim: float = maxf(40.0, roundf(sz))
	btn.text = ""
	btn.icon = get_button_icon("back", maxi(18, int(roundf(dim * 0.48))), TEXT_MAIN)
	btn.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	btn.expand_icon = false
	btn.custom_minimum_size = Vector2(dim, dim)
	btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	btn.tooltip_text = "Back"
	btn.add_theme_stylebox_override("normal", make_stylebox(ESPRESSO_BTN, HAIRLINE_LIGHT, 2, 4, 4, 10, 3))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 4, 4, 10, 4))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 4, 4, 10, 1))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 4, 4, 10, 3))
	btn.add_theme_color_override("icon_normal_color", TEXT_MAIN)
	btn.add_theme_color_override("icon_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("icon_pressed_color", ACCENT_YELLOW)

static func style_ghost_button(btn: Button, font_size: int = 16) -> void:
	btn.add_theme_font_override("font", get_font(800, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(BG_SECONDARY, HAIRLINE_LIGHT, 2, 14, 8, 8, 2))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 14, 8, 8, 3))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 14, 8, 8, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 14, 8, 8, 3))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, LOCKED_BORDER, 1, 14, 8, 8, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_pressed_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 8)

static func style_toggle_button(btn: Button, active: bool, font_size: int = 14, use_lime: bool = true) -> void:
	btn.add_theme_font_override("font", get_font(900, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	var accent: Color = ACCENT_LIME if use_lime else ACCENT_YELLOW
	if active:
		btn.add_theme_stylebox_override("normal", make_stylebox(accent, accent.darkened(0.28), 2, 12, 5, 8, 2))
		btn.add_theme_stylebox_override("hover", make_stylebox(accent.lightened(0.08), accent.darkened(0.18), 2, 12, 5, 8, 2))
		btn.add_theme_stylebox_override("pressed", make_stylebox(accent.darkened(0.10), BG_DARKEST, 2, 12, 5, 8, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(accent, TEXT_MAIN, 2, 12, 5, 8, 2))
		btn.add_theme_color_override("font_color", TEXT_ON_GOLD)
		btn.add_theme_color_override("font_hover_color", TEXT_ON_GOLD)
		btn.add_theme_color_override("font_pressed_color", TEXT_ON_GOLD)
		btn.add_theme_color_override("font_focus_color", TEXT_ON_GOLD)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(BG_DARKEST, HAIRLINE_LIGHT, 2, 12, 5, 8, 0))
		btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 12, 5, 8, 0))
		btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 12, 5, 8, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 12, 5, 8, 0))
		btn.add_theme_color_override("font_color", TEXT_SECONDARY)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_danger_button(btn: Button, confirming: bool, font_size: int = 16) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	if confirming:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER, DANGER_DARK, 2, 18, 10, 10, 4))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER.lightened(0.08), TEXT_MAIN, 2, 18, 10, 10, 4))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER_DARK, BG_DARKEST, 2, 18, 10, 10, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 2, 18, 10, 10, 4))
		btn.add_theme_color_override("font_color", TEXT_MAIN)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(Color("#2D1418"), Color(0.902, 0.224, 0.275, 0.65), 2, 18, 10, 10, 3))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER, DANGER.lightened(0.18), 2, 18, 10, 10, 4))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER_DARK, BG_DARKEST, 2, 18, 10, 10, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 2, 18, 10, 10, 4))
		btn.add_theme_color_override("font_color", Color("#FCA5A5"))
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_state_button(btn: Button, bg: Color, hover_bg: Color, fg: Color, border: Color, border_w: int = 2, font_size: int = 16, weight: int = 800, radius: int = 10, shadow_px: int = 3) -> void:
	btn.add_theme_font_override("font", get_font(weight, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(bg, border, border_w, 14, 8, radius, shadow_px))
	btn.add_theme_stylebox_override("hover", make_stylebox(hover_bg, ACCENT_YELLOW, maxi(2, border_w), 14, 8, radius, shadow_px))
	btn.add_theme_stylebox_override("pressed", make_stylebox(hover_bg.darkened(0.08), ACCENT_YELLOW, maxi(2, border_w), 14, 8, radius, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(hover_bg, ACCENT_YELLOW, 2, 14, 8, radius, shadow_px))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, LOCKED_BORDER, 1, 14, 8, radius, 0))
	btn.add_theme_color_override("font_color", fg)
	btn.add_theme_color_override("font_hover_color", fg)
	btn.add_theme_color_override("font_pressed_color", fg)
	btn.add_theme_color_override("font_focus_color", fg)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_slider(slider: HSlider) -> void:
	var track := make_stylebox(BG_DARKEST, HAIRLINE_LIGHT, 1, 0, 5, 5, 0)
	var fill := make_stylebox(ACCENT_YELLOW, Color(0, 0, 0, 0), 0, 0, 5, 5, 0)
	var fill_hl := make_stylebox(ACCENT_YELLOW_HOVER, Color(0, 0, 0, 0), 0, 0, 5, 5, 0)
	slider.add_theme_stylebox_override("slider", track)
	slider.add_theme_stylebox_override("grabber_area", fill)
	slider.add_theme_stylebox_override("grabber_area_highlight", fill_hl)

## Draws crisp geometric arcade console corner brackets.
static func draw_cyan_corner_accents(ctrl: CanvasItem, rect: Rect2, accent: Color = ACCENT_YELLOW, arm: float = 22.0, width: float = 2.5) -> void:
	var x0: float = rect.position.x
	var y0: float = rect.position.y
	var x1: float = rect.end.x
	var y1: float = rect.end.y
	ctrl.draw_polyline(PackedVector2Array([Vector2(x0, y0 + arm), Vector2(x0, y0), Vector2(x0 + arm, y0)]), accent, width, false)
	ctrl.draw_polyline(PackedVector2Array([Vector2(x1 - arm, y0), Vector2(x1, y0), Vector2(x1, y0 + arm)]), accent, width, false)
	ctrl.draw_polyline(PackedVector2Array([Vector2(x0, y1 - arm), Vector2(x0, y1), Vector2(x0 + arm, y1)]), accent, width, false)
	ctrl.draw_polyline(PackedVector2Array([Vector2(x1 - arm, y1), Vector2(x1, y1), Vector2(x1, y1 - arm)]), accent, width, false)

static func get_world_blueprint_bg(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#D9A144")
		3:
			return Color("#D69E45")
		4:
			return Color("#E0AB4B")
		_:
			return BG_SANDSTONE

static func get_world_sandstone_top(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#E2B054")
		3:
			return Color("#DFAB54")
		4:
			return Color("#E8B95E")
		_:
			return BG_SANDSTONE_TOP

static func get_world_sandstone_bot(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#CE9338")
		3:
			return Color("#CA8F38")
		4:
			return Color("#D69C3A")
		_:
			return BG_SANDSTONE_BOT

## Option C — Neo-Retro Arcade Console Backdrop:
## Deep matte obsidian-slate canvas with subtle golden blueprint grid, warm studio radial lift,
## and crisp top/bottom console chrome bars with diagonal gold hazard corner hatches.
static func draw_golden_blueprint_backdrop(
	ctrl: CanvasItem,
	rect: Rect2,
	top_bar_h: float = 22.0,
	bot_bar_h: float = 44.0
) -> void:
	var vp: Vector2 = rect.size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var x0: float = rect.position.x
	var y0: float = rect.position.y
	var x1: float = rect.end.x
	var y1: float = rect.end.y

	# 1. Deep Matte Obsidian-Slate Console Canvas
	var pts := PackedVector2Array([
		Vector2(x0, y0), Vector2(x1, y0), Vector2(x1, y1), Vector2(x0, y1)
	])
	ctrl.draw_polygon(pts, PackedColorArray([BG_BLUEPRINT_TOP, BG_BLUEPRINT_TOP, BG_BLUEPRINT_BOT, BG_BLUEPRINT_BOT]))

	# Soft warm gold ambient console studio lift behind the center-right stage showcase
	var glow_c := Vector2(x0 + vp.x * 0.68, y0 + vp.y * 0.46)
	var glow_r: float = maxf(vp.x, vp.y) * 0.44
	for gi in range(3):
		var gf: float = 1.0 - float(gi) * 0.28
		ctrl.draw_circle(glow_c, glow_r * gf, Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, 0.024 + float(gi) * 0.014))

	# 2. Crisp Subtle Technical Console Grid
	var cell: float = clampf(minf(vp.x, vp.y) * 0.044, 24.0, 38.0)
	var gx: float = x0 + fposmod(vp.x * 0.5, cell)
	while gx < x1:
		ctrl.draw_line(Vector2(gx, y0 + top_bar_h), Vector2(gx, y1 - bot_bar_h), BLUEPRINT_GRID, 1.0)
		gx += cell
	var gy: float = y0 + top_bar_h + fposmod((vp.y - top_bar_h - bot_bar_h) * 0.5, cell)
	while gy < y1 - bot_bar_h:
		ctrl.draw_line(Vector2(x0, gy), Vector2(x1, gy), BLUEPRINT_GRID, 1.0)
		gy += cell

	# 3. Subtle Center Architectural Crosshair Axes
	var cx: float = x0 + vp.x * 0.5
	var cy: float = y0 + top_bar_h + (vp.y - top_bar_h - bot_bar_h) * 0.5
	ctrl.draw_line(Vector2(cx, y0 + top_bar_h), Vector2(cx, y1 - bot_bar_h), BLUEPRINT_AXIS, 1.0)
	ctrl.draw_line(Vector2(x0, cy), Vector2(x1, cy), BLUEPRINT_AXIS, 1.0)

	# 4. Top Console Frame Rail + Gold Trim + Corner Hatches
	if top_bar_h > 4.0:
		ctrl.draw_rect(Rect2(x0, y0, vp.x, top_bar_h), ESPRESSO_FRAME)
		ctrl.draw_line(Vector2(x0, y0 + top_bar_h), Vector2(x1, y0 + top_bar_h), Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, 0.55), 2.0)
		var hatch_w: float = clampf(vp.x * 0.064, 48.0, 92.0)
		var hatch_h: float = maxf(9.0, top_bar_h * 0.48)
		_draw_corner_hatch_tab(ctrl, Rect2(x0 + 10.0, y0 + top_bar_h + 3.0, hatch_w, hatch_h), true)
		_draw_corner_hatch_tab(ctrl, Rect2(x1 - 10.0 - hatch_w, y0 + top_bar_h + 3.0, hatch_w, hatch_h), false)

	# 5. Bottom Console Status Deck + Gold Trim
	if bot_bar_h > 4.0:
		var by: float = y1 - bot_bar_h
		ctrl.draw_rect(Rect2(x0, by, vp.x, bot_bar_h), ESPRESSO_FRAME)
		ctrl.draw_line(Vector2(x0, by), Vector2(x1, by), Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, 0.70), 2.0)

static func _draw_corner_hatch_tab(ctrl: CanvasItem, r: Rect2, is_left: bool) -> void:
	var step: float = maxf(7.5, r.size.y * 0.85)
	var x: float = r.position.x + 4.0
	var slant: float = r.size.y * 0.55 if is_left else -r.size.y * 0.55
	var col := Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, 0.42)
	while x < r.end.x - 6.0:
		ctrl.draw_line(Vector2(x, r.end.y - 1.5), Vector2(x + slant, r.position.y + 1.5), col, 2.0)
		x += step

## Draws the 20-segment discrete Golden Vault progress bar inside an outlined console trough.
static func draw_segmented_progress_bar(ctrl: CanvasItem, rect: Rect2, filled: int, total: int = 20) -> void:
	var n: int = maxi(1, total)
	var done: int = clampi(filled, 0, n)
	var sb := _get_cached_sb("seg_bar_trough")
	sb.bg_color = BG_DARKEST
	sb.border_color = Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, 0.72)
	sb.set_border_width_all(1)
	sb.set_corner_radius_all(4)
	sb.shadow_size = 0
	ctrl.draw_style_box(sb, rect)

	var pad: float = 3.0
	var inner_w: float = maxf(10.0, rect.size.x - pad * 2.0)
	var inner_h: float = maxf(4.0, rect.size.y - pad * 2.0)
	var gap: float = 2.0 if inner_w >= 140.0 else 1.5
	var seg_w: float = maxf(2.0, (inner_w - gap * float(n - 1)) / float(n))
	for i in range(n):
		var sx: float = rect.position.x + pad + float(i) * (seg_w + gap)
		var col: Color = ACCENT_YELLOW if i < done else Color("#242B3A")
		ctrl.draw_rect(Rect2(sx, rect.position.y + pad, seg_w, inner_h), col)

## Draws a rich, clean obsidian-slate atmospheric backdrop (retained for compatibility).
static func draw_modern_backdrop(ctrl: CanvasItem, rect: Rect2, accent_center: Vector2 = Vector2(0.65, 0.45), glow_alpha: float = 0.08) -> void:
	var top_c := BG_BLUEPRINT_TOP
	var bot_c := BG_BLUEPRINT_BOT
	var pts := PackedVector2Array([
		rect.position,
		Vector2(rect.end.x, rect.position.y),
		rect.end,
		Vector2(rect.position.x, rect.end.y)
	])
	var cols := PackedColorArray([top_c, top_c, bot_c, bot_c])
	ctrl.draw_polygon(pts, cols)

	var center := Vector2(rect.position.x + rect.size.x * accent_center.x, rect.position.y + rect.size.y * accent_center.y)
	var base_r: float = maxf(rect.size.x, rect.size.y) * 0.42
	for i in range(4):
		var frac: float = 1.0 - float(i) * 0.22
		var a: float = glow_alpha * (0.28 + float(i) * 0.22)
		ctrl.draw_circle(center, base_r * frac, Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, a))

## Draws refined matte sunlit sandstone chamber sky with subtle architectural vault grid.
static func draw_chamber_amber_backdrop(ctrl: CanvasItem, rect: Rect2, world_num: int = 1) -> void:
	var top_c: Color = get_world_sandstone_top(world_num)
	var bot_c: Color = get_world_sandstone_bot(world_num)
	var pts := PackedVector2Array([
		rect.position,
		Vector2(rect.end.x, rect.position.y),
		rect.end,
		Vector2(rect.position.x, rect.end.y)
	])
	ctrl.draw_polygon(pts, PackedColorArray([top_c, top_c, bot_c, bot_c]))
	# Ultra-subtle warm blueprint grid so chambers have crisp architectural depth without glare
	var cell: float = clampf(minf(rect.size.x, rect.size.y) * 0.065, 24.0, 44.0)
	var grid_col := Color(0.14, 0.10, 0.05, 0.065)
	var gx: float = rect.position.x + cell
	while gx < rect.end.x:
		ctrl.draw_line(Vector2(gx, rect.position.y), Vector2(gx, rect.end.y), grid_col, 1.0)
		gx += cell
	var gy: float = rect.position.y + cell
	while gy < rect.end.y:
		ctrl.draw_line(Vector2(rect.position.x, gy), Vector2(rect.end.x, gy), grid_col, 1.0)
		gy += cell

## Draws sunlit chamber framed by solid console architecture.
static func draw_level_devil_menu_backdrop(ctrl: CanvasItem, rect: Rect2, floor_h: float = 72.0, world_num: int = 1) -> void:
	draw_chamber_amber_backdrop(ctrl, rect, world_num)
	var wall_col := BG_PRIMARY
	var lip_col := HAIRLINE_LIGHT
	var ink_col := BG_DARKEST
	var vp: Vector2 = rect.size
	var ceil_h: float = clampf(vp.y * 0.042, 18.0, 34.0)
	var side_w: float = clampf(vp.x * 0.024, 14.0, 34.0)
	var fl_h: float = maxf(48.0, floor_h)

	ctrl.draw_rect(Rect2(rect.position.x, rect.position.y, vp.x, ceil_h), wall_col)
	ctrl.draw_rect(Rect2(rect.position.x, rect.position.y + ceil_h - 2.0, vp.x, 2.0), ink_col)

	ctrl.draw_rect(Rect2(rect.position.x, rect.position.y, side_w, vp.y), wall_col)
	ctrl.draw_rect(Rect2(rect.end.x - side_w, rect.position.y, side_w, vp.y), wall_col)

	var fl_y: float = rect.end.y - fl_h
	ctrl.draw_rect(Rect2(rect.position.x, fl_y, vp.x, fl_h), wall_col)
	ctrl.draw_rect(Rect2(rect.position.x + side_w, fl_y, vp.x - side_w * 2.0, 3.0), lip_col)
	ctrl.draw_rect(Rect2(rect.position.x + side_w, fl_y - 1.5, vp.x - side_w * 2.0, 1.5), ink_col)

static func draw_blueprint_grid(ctrl: CanvasItem, rect: Rect2, is_dark: bool = false, world_num: int = 1, _cell_px: float = 32.0) -> void:
	if is_dark:
		draw_modern_backdrop(ctrl, rect, Vector2(0.50, 0.44), 0.06)
	else:
		draw_chamber_amber_backdrop(ctrl, rect, world_num)

## Draws crisp diagonal -45deg yellow/black hazard stripes.
static func draw_hazard_stripes(ctrl: CanvasItem, rect: Rect2, stripe_w: float = 9.0) -> void:
	if rect.size.x <= 1.0 or rect.size.y <= 1.0:
		return
	ctrl.draw_rect(rect, BG_DARKEST)
	var sw: float = maxf(4.0, stripe_w)
	var period: float = sw * 2.0
	var h: float = rect.size.y
	var x_start: float = -h - period
	var x_end: float = rect.size.x + h + period
	var x: float = x_start
	while x < x_end:
		var poly := PackedVector2Array([
			Vector2(x, 0.0),
			Vector2(x + sw, 0.0),
			Vector2(x + sw - h, h),
			Vector2(x - h, h)
		])
		var clip := PackedVector2Array([
			Vector2(0.0, 0.0),
			Vector2(rect.size.x, 0.0),
			Vector2(rect.size.x, h),
			Vector2(0.0, h)
		])
		var clipped_polys: Array[PackedVector2Array] = Geometry2D.intersect_polygons(poly, clip)
		for cp in clipped_polys:
			var shifted := PackedVector2Array()
			shifted.resize(cp.size())
			for idx in range(cp.size()):
				shifted[idx] = cp[idx] + rect.position
			ctrl.draw_colored_polygon(shifted, ACCENT_YELLOW)
		x += period

static var _draw_sb_cache: Dictionary = {}

static func _get_cached_sb(key: String) -> StyleBoxFlat:
	if not _draw_sb_cache.has(key):
		_draw_sb_cache[key] = StyleBoxFlat.new()
	return _draw_sb_cache[key] as StyleBoxFlat

## Draws a crisp architectural padlock icon.
static func draw_padlock_icon(ctrl: CanvasItem, center: Vector2, sz: float, col: Color = ACCENT_YELLOW) -> void:
	var s: float = maxf(10.0, sz)
	var bw: float = s * 0.78
	var bh: float = s * 0.52
	var body_r := Rect2(center.x - bw * 0.5, center.y - bh * 0.15, bw, bh)
	var sh_r: float = bw * 0.30
	var sh_c := Vector2(center.x, body_r.position.y)
	ctrl.draw_arc(sh_c, sh_r, PI, TAU, 16, col, maxf(2.0, s * 0.10), true)
	ctrl.draw_line(Vector2(sh_c.x - sh_r, sh_c.y), Vector2(sh_c.x - sh_r, body_r.position.y + 2.0), col, maxf(2.0, s * 0.10))
	ctrl.draw_line(Vector2(sh_c.x + sh_r, sh_c.y), Vector2(sh_c.x + sh_r, body_r.position.y + 2.0), col, maxf(2.0, s * 0.10))
	var sb := _get_cached_sb("padlock")
	sb.bg_color = BG_DARKEST
	sb.border_color = col
	sb.set_border_width_all(maxi(2, int(roundf(s * 0.08))))
	sb.set_corner_radius_all(maxi(2, int(roundf(s * 0.10))))
	ctrl.draw_style_box(sb, body_r)
	var kh_c := Vector2(center.x, body_r.position.y + bh * 0.44)
	ctrl.draw_circle(kh_c, maxf(1.8, s * 0.085), col)
	ctrl.draw_rect(Rect2(kh_c.x - maxf(1.0, s * 0.04), kh_c.y, maxf(2.0, s * 0.08), bh * 0.32), col)

## Draws a crisp miniature Vault Door emblem inside 5x4 Level Select cards.
static func draw_vault_door_emblem(ctrl: CanvasItem, center: Vector2, sz: float, frame_col: Color, leaf_col: Color, knob_col: Color) -> void:
	var w: float = sz * 0.76
	var h: float = sz
	var x: float = center.x - w * 0.5
	var y: float = center.y - h * 0.5
	var lw: float = maxf(2.0, sz * 0.14)
	ctrl.draw_rect(Rect2(x, y, w, h), BG_DARKEST)
	ctrl.draw_rect(Rect2(x, y, lw, h), frame_col)
	ctrl.draw_rect(Rect2(x + w - lw, y, lw, h), frame_col)
	ctrl.draw_rect(Rect2(x, y, w, lw), frame_col)
	ctrl.draw_rect(Rect2(x + lw, y + lw, w - lw * 2.0, h - lw), leaf_col)
	ctrl.draw_rect(Rect2(x + w - lw * 2.2, y + h * 0.52, maxf(2.5, sz * 0.12), maxf(2.5, sz * 0.12)), knob_col)

## Draws the original UNSTABLE broken-corner portal symbol.
static func draw_broken_corner_portal(ctrl: CanvasItem, rect: Rect2, anim_time: float = 0.0, accent: Color = ACCENT_YELLOW) -> void:
	var x: float = rect.position.x
	var y: float = rect.position.y
	var w: float = rect.size.x
	var h: float = rect.size.y
	var t: float = maxf(3.0, minf(w, h) * 0.12)
	var gap: float = minf(w, h) * 0.24
	var pulse: float = 0.5 + 0.5 * sin(anim_time * 3.0)

	ctrl.draw_rect(Rect2(x + t, y + t, w - t * 2.0, h - t * 2.0), BG_DARKEST)
	ctrl.draw_rect(Rect2(x + t + 3.0, y + t + 3.0, w - t * 2.0 - 6.0, h - t * 2.0 - 6.0), Color(accent.r, accent.g, accent.b, 0.12 + 0.10 * pulse))

	ctrl.draw_rect(Rect2(x, y, t, h), accent)
	ctrl.draw_rect(Rect2(x, y + h - t, w, t), accent)
	ctrl.draw_rect(Rect2(x, y, w - gap - t * 0.6, t), accent)
	ctrl.draw_rect(Rect2(x + w - t, y + gap + t * 0.6, t, h - gap - t * 0.6), accent)

	var drift: float = sin(anim_time * 3.4) * (t * 0.32)
	var sx: float = x + w - gap * 0.65 + drift
	var sy: float = y - t * 0.25 - drift
	ctrl.draw_rect(Rect2(sx, sy, gap * 0.72, t * 0.88), accent)
	ctrl.draw_rect(Rect2(sx + gap * 0.72 - t * 0.88, sy, t * 0.88, gap * 0.72), accent)
	ctrl.draw_rect(Rect2(sx + gap * 0.72 - t * 0.88, sy, t * 0.45, t * 0.45), TEXT_MAIN)

## Draws the bold fractured UNSTABLE wordmark on the dark Neo-Retro Arcade Console canvas:
## Crisp Ivory UNST + Molten Gold cracked A + Crisp Ivory BLE, leaping pixel runner over hazard bar,
## and bold gold tagline A ROOM THAT LIES.
static func draw_architectural_logo(ctrl: CanvasItem, rect: Rect2, anim_time: float = 0.0) -> void:
	var w: float = rect.size.x
	var h: float = rect.size.y
	if w <= 20.0 or h <= 20.0:
		return
	var s: float = minf(w / 390.0, h / 140.0)
	var ox: float = rect.position.x + (w - 390.0 * s) * 0.5
	var oy: float = rect.position.y + (h - 140.0 * s) * 0.5

	# Tiny pixel hazard ledge + leaping ivory/crimson-scarf runner above the cracked golden 'A'
	var hop: float = absf(sin(anim_time * 3.4)) * 4.5 * s
	var haz_r := Rect2(ox + 230.0 * s, oy + 26.0 * s, 56.0 * s, 9.0 * s)
	draw_hazard_stripes(ctrl, haz_r, maxf(4.0, 5.5 * s))
	ctrl.draw_rect(haz_r, ACCENT_YELLOW, false, maxf(1.2, 1.6 * s))

	var rx: float = ox + 246.0 * s
	var ry: float = oy + 5.0 * s - hop
	var p: float = maxf(2.0, 3.2 * s)
	# Jumping pixel silhouette in crisp ivory + signature crimson scarf
	ctrl.draw_rect(Rect2(rx + p * 1.4, ry, p * 2.2, p * 2.2), TEXT_MAIN)
	ctrl.draw_rect(Rect2(rx + p * 0.8, ry + p * 2.2, p * 2.4, p * 2.6), TEXT_MAIN)
	ctrl.draw_rect(Rect2(rx - p * 0.8, ry + p * 2.2, p * 2.0, p * 1.1), DANGER)
	ctrl.draw_rect(Rect2(rx + p * 3.1, ry + p * 2.0, p * 1.6, p * 1.1), TEXT_MAIN)
	ctrl.draw_rect(Rect2(rx - p * 0.2, ry + p * 4.7, p * 1.4, p * 1.8), TEXT_MAIN)
	ctrl.draw_rect(Rect2(rx + p * 2.8, ry + p * 4.5, p * 1.7, p * 1.5), TEXT_MAIN)

	# Bold Fractured UNSTABLE Typography
	var fnt: Font = font_display()
	var fs: int = maxi(30, int(roundf(60.0 * s)))
	var w_unst: float = fnt.get_string_size("UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w_a: float = fnt.get_string_size("A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w_ble: float = fnt.get_string_size("BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var total_w: float = w_unst + w_a + w_ble
	var tx: float = ox + (390.0 * s - total_w) * 0.5
	var base_y: float = oy + 93.0 * s

	# Deep ink drop-shadow + Crisp Ivory UNST / BLE + Molten Gold outlined A
	var sh_off := Vector2(0.0, maxf(2.5, 4.0 * s))
	ctrl.draw_string(fnt, Vector2(tx, base_y) + sh_off, "UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, BG_DARKEST)
	ctrl.draw_string(fnt, Vector2(tx + w_unst, base_y) + sh_off, "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, BG_DARKEST)
	ctrl.draw_string(fnt, Vector2(tx + w_unst + w_a, base_y) + sh_off, "BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, BG_DARKEST)

	ctrl.draw_string(fnt, Vector2(tx, base_y), "UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, TEXT_MAIN)
	ctrl.draw_string_outline(fnt, Vector2(tx + w_unst, base_y), "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, maxi(3, int(roundf(5.0 * s))), BG_DARKEST)
	ctrl.draw_string(fnt, Vector2(tx + w_unst, base_y), "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, ACCENT_YELLOW)
	ctrl.draw_string(fnt, Vector2(tx + w_unst + w_a, base_y), "BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, TEXT_MAIN)

	# Fracture crack slicing across the golden A
	var crack_x: float = tx + w_unst + w_a * 0.44
	ctrl.draw_polyline(PackedVector2Array([
		Vector2(crack_x - 4.0 * s, base_y - 36.0 * s),
		Vector2(crack_x + 3.0 * s, base_y - 19.0 * s),
		Vector2(crack_x - 2.0 * s, base_y - 6.0 * s),
		Vector2(crack_x + 5.0 * s, base_y + 2.0 * s)
	]), BG_DARKEST, maxf(1.8, 2.5 * s))

	# Heavy architectural underline bar under UNST leading cleanly into the golden A
	var bar_y: float = base_y + 7.0 * s
	ctrl.draw_rect(Rect2(tx, bar_y, w_unst + w_a * 0.25, maxf(4.0, 6.0 * s)), HAIRLINE_LIGHT)
	ctrl.draw_rect(Rect2(tx + w_unst + w_a * 0.34, bar_y, w_a * 0.62, maxf(4.0, 6.0 * s)), ACCENT_YELLOW)
	ctrl.draw_rect(Rect2(tx + w_unst + w_a + 4.0 * s, bar_y + 1.0 * s, w_ble - 4.0 * s, maxf(3.0, 4.0 * s)), HAIRLINE)

	# Original UNSTABLE Tagline in crisp Arcade Gold
	var tag_fs: int = maxi(12, int(roundf(15.0 * s)))
	ctrl.draw_string(get_font(900, 4), Vector2(ox, oy + 128.0 * s), "A ROOM THAT LIES", HORIZONTAL_ALIGNMENT_CENTER, 390.0 * s, tag_fs, ACCENT_YELLOW)

## Draws clean geometric vertical dark shutter wipe with molten gold accent edge.
static func draw_shutter_wipe(ctrl: CanvasItem, vp: Vector2, progress: float, closing: bool, stage_label: String = "") -> void:
	var p: float = clampf(progress, 0.0, 1.0)
	var cols: int = 6
	var col_w: float = vp.x / float(cols)
	var edge_h: float = maxf(4.0, vp.y * 0.006)
	for i in range(cols):
		var stagger: float = float(i) * 0.045
		var local_p: float = clampf((p - stagger) / maxf(0.1, 1.0 - stagger * 0.65), 0.0, 1.0)
		var coverage: float = local_p if closing else (1.0 - local_p)
		if coverage <= 0.005:
			continue
		var h_bar: float = vp.y * coverage
		var x0: float = float(i) * col_w
		var from_top: bool = (i % 2 == 0)
		var r := Rect2(x0, 0.0, col_w + 1.0, h_bar) if from_top else Rect2(x0, vp.y - h_bar, col_w + 1.0, h_bar)
		ctrl.draw_rect(r, BG_DARKEST)
		var edge_r := Rect2(r.position.x, r.end.y - edge_h, r.size.x, edge_h) if from_top else Rect2(r.position.x, r.position.y, r.size.x, edge_h)
		ctrl.draw_rect(edge_r, ACCENT_YELLOW)

	if stage_label != "":
		var badge_alpha: float = smoothstep(0.15, 0.55, p) if closing else (1.0 - smoothstep(0.2, 0.75, p))
		if badge_alpha > 0.04:
			var s: float = clampf(vp.y / 720.0, 0.65, 1.35)
			var bw: float = clampf(float(stage_label.length()) * 20.0 * s + 76.0 * s, 156.0 * s, 300.0 * s)
			var bh: float = 52.0 * s
			var br := Rect2((vp.x - bw) * 0.5, (vp.y - bh) * 0.5, bw, bh)
			var sb := _get_cached_sb("shutter_badge")
			sb.bg_color = Color(BG_SECONDARY.r, BG_SECONDARY.g, BG_SECONDARY.b, badge_alpha)
			sb.border_color = Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, badge_alpha)
			sb.set_border_width_all(2)
			sb.set_corner_radius_all(12)
			sb.shadow_color = Color(0, 0, 0, 0.40 * badge_alpha)
			sb.shadow_size = 6
			ctrl.draw_style_box(sb, br)
			ctrl.draw_string(font_display(), Vector2(br.position.x, br.position.y + bh * 0.66), stage_label, HORIZONTAL_ALIGNMENT_CENTER, bw, maxi(18, int(roundf(25.0 * s))), Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, badge_alpha))

## Generates & caches crisp pixel/vector ImageTextures for button icons.
static func get_button_icon(kind: String, sz: int = 24, col: Color = TEXT_MAIN) -> ImageTexture:
	var key: String = "%s_%d_%s" % [kind, sz, col.to_html()]
	if _icon_cache.has(key):
		return _icon_cache[key]
	var img := Image.create(sz, sz, false, Image.FORMAT_RGBA8)
	img.fill(Color(0, 0, 0, 0))
	var fsz: float = float(sz)
	if kind == "play":
		for y in range(sz):
			var ny: float = (float(y) + 0.5) / fsz
			if ny < 0.12 or ny > 0.88:
				continue
			var frac: float = 1.0 - absf(ny - 0.5) / 0.38
			var x_start: int = int(roundf(fsz * 0.22))
			var x_end: int = int(roundf(fsz * (0.22 + 0.64 * frac)))
			for x in range(x_start, mini(sz, x_end + 1)):
				img.set_pixel(x, y, col)
	elif kind == "map":
		var m: int = maxi(2, int(roundf(fsz * 0.12)))
		var t: int = maxi(2, int(roundf(fsz * 0.10)))
		var x0: int = m
		var x1: int = sz - m - 1
		var y0: int = m + 1
		var y1: int = sz - m - 2
		var xm1: int = int(roundf(lerpf(float(x0), float(x1), 0.34)))
		var xm2: int = int(roundf(lerpf(float(x0), float(x1), 0.66)))
		var ym: int = int(roundf(lerpf(float(y0), float(y1), 0.44)))
		for y in range(y0, y1 + 1):
			for x in range(x0, x1 + 1):
				var on_border: bool = (x - x0 < t) or (x1 - x < t) or (y - y0 < t) or (y1 - y < t)
				var on_grid: bool = (absi(x - xm1) < maxi(1, t / 2)) or (absi(x - xm2) < maxi(1, t / 2)) or (absi(y - ym) < maxi(1, t / 2))
				if on_border or on_grid:
					img.set_pixel(x, y, col)
	elif kind == "runner":
		_fill_img_rect(img, fsz * 0.32, fsz * 0.10, fsz * 0.36, fsz * 0.30, col)
		_fill_img_rect(img, fsz * 0.24, fsz * 0.44, fsz * 0.52, fsz * 0.30, col)
		_fill_img_rect(img, fsz * 0.28, fsz * 0.74, fsz * 0.16, fsz * 0.18, col)
		_fill_img_rect(img, fsz * 0.56, fsz * 0.74, fsz * 0.16, fsz * 0.18, col)
	elif kind == "gear":
		var cx: float = fsz * 0.5
		var cy: float = fsz * 0.5
		var r_out: float = fsz * 0.36
		var r_in: float = fsz * 0.15
		var r_tooth: float = fsz * 0.45
		for y in range(sz):
			for x in range(sz):
				var dx: float = float(x) + 0.5 - cx
				var dy: float = float(y) + 0.5 - cy
				var d: float = sqrt(dx * dx + dy * dy)
				var ang: float = atan2(dy, dx)
				var tooth: float = 1.0 if cos(ang * 8.0) > 0.35 else 0.0
				var max_r: float = r_tooth if tooth > 0.5 else r_out
				if d >= r_in and d <= max_r:
					img.set_pixel(x, y, col)
	elif kind == "back":
		var cy: float = fsz * 0.5
		var t: float = maxf(2.2, fsz * 0.13)
		_fill_img_rect(img, fsz * 0.24, cy - t * 0.5, fsz * 0.58, t, col)
		for y in range(sz):
			var dy: float = absf(float(y) + 0.5 - cy)
			if dy <= fsz * 0.34:
				var x_tip: float = fsz * 0.20 + dy * 0.85
				_fill_img_rect(img, x_tip, float(y), t * 1.15, 1.0, col)
	elif kind == "star":
		var cx: float = fsz * 0.5
		var cy: float = fsz * 0.52
		var r_outer: float = fsz * 0.44
		var r_inner: float = fsz * 0.19
		var poly := PackedVector2Array()
		for i in range(10):
			var a: float = -PI * 0.5 + float(i) * PI / 5.0
			var rr: float = r_outer if (i % 2 == 0) else r_inner
			poly.append(Vector2(cx + cos(a) * rr, cy + sin(a) * rr))
		for y in range(sz):
			for x in range(sz):
				if Geometry2D.is_point_in_polygon(Vector2(float(x) + 0.5, float(y) + 0.5), poly):
					img.set_pixel(x, y, col)
	var tex := ImageTexture.create_from_image(img)
	_icon_cache[key] = tex
	return tex

static func _fill_img_rect(img: Image, x0: float, y0: float, rw: float, rh: float, col: Color) -> void:
	var ix0: int = maxi(0, int(roundf(x0)))
	var iy0: int = maxi(0, int(roundf(y0)))
	var ix1: int = mini(img.get_width(), int(roundf(x0 + rw)))
	var iy1: int = mini(img.get_height(), int(roundf(y0 + rh)))
	for y in range(iy0, iy1):
		for x in range(ix0, ix1):
			img.set_pixel(x, y, col)
