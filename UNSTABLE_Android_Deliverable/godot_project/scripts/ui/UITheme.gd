extends RefCounted
class_name UITheme

## Official Sun-Baked Vault Visual Theme & Typography System for UNSTABLE.
## Inspired by clean, deceptive precision platformers (warm ochre & espresso):
## Warm Sandstone (#D99B4E / #DFAA5E / #CF8D40), Deep Espresso (#23150C / #180D07),
## Elevated Espresso (#332014 / #452B1B), Crisp Cream (#FFF4D9),
## Golden Accent (#FACC15), Hazard Crimson (#E53935), Warm Olive (#65C466) — ZERO purple.

const BG_PRIMARY := Color("#180D07")
const BG_SECONDARY := Color("#23150C")
const BG_SANDSTONE := Color("#D99B4E")
const BG_SANDSTONE_TOP := Color("#DFAA5E")
const BG_SANDSTONE_BOT := Color("#CF8D40")
const SURFACE := Color("#332014")
const SURFACE_HOVER := Color("#452B1B")
const SURFACE_PRESSED := Color("#1F120A")
const HAIRLINE := Color("#5E3C26")
const HAIRLINE_LIGHT := Color("#7A5135")

# Warm golden/amber highlight accents (aliases kept for cross-script compatibility)
const ACCENT_CYAN := Color("#FACC15")
const ACCENT_CYAN_BRIGHT := Color("#FFE052")
const ACCENT_CYAN_HOVER := Color("#FFE570")
const ACCENT_CYAN_DIM := Color(0.980, 0.800, 0.082, 0.20)

const ACCENT_YELLOW := Color("#FACC15")
const ACCENT_YELLOW_HOVER := Color("#FFE052")
const ACCENT_YELLOW_PRESSED := Color("#D9AA07")
const ACCENT_YELLOW_DIM := Color(0.980, 0.800, 0.082, 0.22)

const ACCENT_LIME := Color("#65C466")
const ACCENT_LIME_DIM := Color(0.396, 0.769, 0.400, 0.18)
const ACCENT_CORAL := Color("#E53935")

const TEXT_MAIN := Color("#FFF4D9")
const TEXT_SECONDARY := Color("#D4B48C")
const LOCKED := Color("#8B6D52")
const LOCKED_BG := Color("#1E120B")
const DANGER := Color("#E53935")
const DANGER_DIM := Color(0.898, 0.224, 0.208, 0.20)

const FONT_PATH := "res://assets/fonts/Inter-Variable.ttf"

static var _base_font: FontFile = null
static var _font_cache: Dictionary = {}

static func _get_base_font() -> Font:
	if _base_font == null:
		var loaded: Resource = ResourceLoader.load(FONT_PATH)
		if loaded is FontFile:
			_base_font = loaded
	if _base_font != null:
		return _base_font
	return ThemeDB.fallback_font

static func get_font(weight: int = 500, letter_spacing: int = 0) -> Font:
	var key: String = "%d_%d" % [weight, letter_spacing]
	if _font_cache.has(key):
		return _font_cache[key]
	var base: Font = _get_base_font()
	var fv := FontVariation.new()
	fv.base_font = base
	fv.variation_opentype = { "wght": weight }
	if letter_spacing != 0:
		fv.spacing_glyph = letter_spacing
	_font_cache[key] = fv
	return fv

static func font_regular() -> Font:
	return get_font(400, 0)

static func font_medium() -> Font:
	return get_font(500, 0)

static func font_semibold() -> Font:
	return get_font(600, 0)

static func font_bold() -> Font:
	return get_font(700, 0)

static func font_display() -> Font:
	return get_font(800, 4)

static func font_nav() -> Font:
	return get_font(700, 2)

static func apply_label(lbl: Label, size: int, color: Color = TEXT_MAIN, weight: int = 500, spacing: int = 0) -> void:
	lbl.add_theme_font_override("font", get_font(weight, spacing))
	lbl.add_theme_font_size_override("font_size", size)
	lbl.add_theme_color_override("font_color", color)

static func make_stylebox(
	bg: Color,
	border: Color = BG_PRIMARY,
	border_w: int = 2,
	pad_x: int = 20,
	pad_y: int = 12,
	radius: int = 3,
	shadow_px: int = 3
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(border_w)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_x
	sb.content_margin_right = pad_x
	sb.content_margin_top = pad_y
	sb.content_margin_bottom = pad_y
	if shadow_px > 0:
		sb.shadow_color = Color(0.094, 0.051, 0.027, 0.92)
		sb.shadow_size = 1
		sb.shadow_offset = Vector2(shadow_px, shadow_px)
	sb.anti_aliasing = true
	return sb

static func style_panel(
	panel: PanelContainer,
	bg: Color = BG_SECONDARY,
	border: Color = BG_PRIMARY,
	border_w: int = 3,
	pad_x: int = 28,
	pad_y: int = 24,
	radius: int = 4
) -> void:
	panel.add_theme_stylebox_override("panel", make_stylebox(bg, border, border_w, pad_x, pad_y, radius, 6))

static func style_primary_button(btn: Button, font_size: int = 28) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(ACCENT_YELLOW, BG_PRIMARY, 3, 26, 14, 3, 4))
	btn.add_theme_stylebox_override("hover", make_stylebox(ACCENT_YELLOW_HOVER, BG_PRIMARY, 3, 26, 14, 3, 4))
	btn.add_theme_stylebox_override("pressed", make_stylebox(ACCENT_YELLOW_PRESSED, BG_PRIMARY, 3, 26, 14, 3, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(ACCENT_YELLOW_HOVER, TEXT_MAIN, 3, 26, 14, 3, 4))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, HAIRLINE, 2, 26, 14, 3, 0))
	btn.add_theme_color_override("font_color", BG_PRIMARY)
	btn.add_theme_color_override("font_hover_color", BG_PRIMARY)
	btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
	btn.add_theme_color_override("font_focus_color", BG_PRIMARY)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_secondary_button(btn: Button, font_size: int = 24, border_col: Color = BG_PRIMARY) -> void:
	btn.add_theme_font_override("font", get_font(700, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(BG_SECONDARY, border_col, 2, 22, 12, 3, 3))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 22, 12, 3, 3))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 22, 12, 3, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 22, 12, 3, 3))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, Color(0.36, 0.24, 0.16, 0.45), 2, 22, 12, 3, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_pressed_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_ghost_button(btn: Button, font_size: int = 21) -> void:
	btn.add_theme_font_override("font", get_font(700, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(BG_SECONDARY, BG_PRIMARY, 2, 20, 10, 3, 3))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 20, 10, 3, 3))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 20, 10, 3, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 20, 10, 3, 3))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, HAIRLINE, 2, 20, 10, 3, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_pressed_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_toggle_button(btn: Button, active: bool, font_size: int = 20, use_lime: bool = false) -> void:
	btn.add_theme_font_override("font", get_font(700, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	var accent: Color = ACCENT_LIME if use_lime else ACCENT_YELLOW
	if active:
		btn.add_theme_stylebox_override("normal", make_stylebox(accent, BG_PRIMARY, 2, 18, 10, 3, 2))
		btn.add_theme_stylebox_override("hover", make_stylebox(accent.lightened(0.10), BG_PRIMARY, 2, 18, 10, 3, 2))
		btn.add_theme_stylebox_override("pressed", make_stylebox(accent.darkened(0.12), BG_PRIMARY, 2, 18, 10, 3, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(accent, TEXT_MAIN, 2, 18, 10, 3, 2))
		btn.add_theme_color_override("font_color", BG_PRIMARY)
		btn.add_theme_color_override("font_hover_color", BG_PRIMARY)
		btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
		btn.add_theme_color_override("font_focus_color", BG_PRIMARY)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(BG_PRIMARY, HAIRLINE, 2, 18, 10, 3, 2))
		btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE, ACCENT_YELLOW, 2, 18, 10, 3, 2))
		btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 18, 10, 3, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE, ACCENT_YELLOW, 2, 18, 10, 3, 2))
		btn.add_theme_color_override("font_color", TEXT_SECONDARY)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_danger_button(btn: Button, confirming: bool, font_size: int = 21) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	if confirming:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER, BG_PRIMARY, 2, 22, 12, 3, 3))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER.lightened(0.08), BG_PRIMARY, 2, 22, 12, 3, 3))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER.darkened(0.12), BG_PRIMARY, 2, 22, 12, 3, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 2, 22, 12, 3, 3))
		btn.add_theme_color_override("font_color", TEXT_MAIN)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER_DIM.blend(BG_SECONDARY), DANGER, 2, 22, 12, 3, 3))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER, BG_PRIMARY, 2, 22, 12, 3, 3))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER.darkened(0.12), BG_PRIMARY, 2, 22, 12, 3, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER_DIM.blend(SURFACE), DANGER, 2, 22, 12, 3, 3))
		btn.add_theme_color_override("font_color", Color("#FF8A80"))
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_state_button(btn: Button, bg: Color, hover_bg: Color, fg: Color, border: Color, border_w: int = 2, font_size: int = 23, weight: int = 700) -> void:
	btn.add_theme_font_override("font", get_font(weight, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(bg, border, border_w, 16, 12, 3, 3))
	btn.add_theme_stylebox_override("hover", make_stylebox(hover_bg, ACCENT_YELLOW, maxi(2, border_w), 16, 12, 3, 3))
	btn.add_theme_stylebox_override("pressed", make_stylebox(hover_bg.darkened(0.1), ACCENT_YELLOW, maxi(2, border_w), 16, 12, 3, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(hover_bg, ACCENT_YELLOW, 2, 16, 12, 3, 3))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, Color(0.36, 0.24, 0.16, 0.35), 2, 16, 12, 3, 0))
	btn.add_theme_color_override("font_color", fg)
	btn.add_theme_color_override("font_hover_color", fg)
	btn.add_theme_color_override("font_pressed_color", fg)
	btn.add_theme_color_override("font_focus_color", fg)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_slider(slider: HSlider) -> void:
	var track := make_stylebox(BG_PRIMARY, HAIRLINE, 2, 0, 5, 2, 0)
	var fill := make_stylebox(ACCENT_YELLOW, Color(0, 0, 0, 0), 0, 0, 5, 2, 0)
	var fill_hl := make_stylebox(ACCENT_YELLOW_HOVER, Color(0, 0, 0, 0), 0, 0, 5, 2, 0)
	slider.add_theme_stylebox_override("slider", track)
	slider.add_theme_stylebox_override("grabber_area", fill)
	slider.add_theme_stylebox_override("grabber_area_highlight", fill_hl)

## Draws crisp geometric vault corner brackets (golden-amber on espresso).
static func draw_cyan_corner_accents(ctrl: CanvasItem, rect: Rect2, accent: Color = ACCENT_YELLOW, arm: float = 22.0, width: float = 3.0) -> void:
	var x0: float = rect.position.x
	var y0: float = rect.position.y
	var x1: float = rect.end.x
	var y1: float = rect.end.y
	# Top-left
	ctrl.draw_polyline(PackedVector2Array([Vector2(x0, y0 + arm), Vector2(x0, y0), Vector2(x0 + arm, y0)]), accent, width, false)
	# Top-right
	ctrl.draw_polyline(PackedVector2Array([Vector2(x1 - arm, y0), Vector2(x1, y0), Vector2(x1, y0 + arm)]), accent, width, false)
	# Bottom-left
	ctrl.draw_polyline(PackedVector2Array([Vector2(x0, y1 - arm), Vector2(x0, y1), Vector2(x0 + arm, y1)]), accent, width, false)
	# Bottom-right
	ctrl.draw_polyline(PackedVector2Array([Vector2(x1 - arm, y1), Vector2(x1, y1), Vector2(x1, y1 - arm)]), accent, width, false)

static func get_world_sandstone_top(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#D69E4E")
		3:
			return Color("#CA8E44")
		4:
			return Color("#C67E3B")
		_:
			return BG_SANDSTONE_TOP

static func get_world_sandstone_bot(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#C6893B")
		3:
			return Color("#BA7D36")
		4:
			return Color("#B26B2E")
		_:
			return BG_SANDSTONE_BOT
