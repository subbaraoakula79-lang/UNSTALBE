extends RefCounted
class_name UITheme

## Shared Modern Colorful Pixel-Art UI/UX Theme & Typography System for UNSTABLE.
## Matches the official Gameplay 2.0 visual palette:
## Deep navy (#06152B / #092441 / #103454), Cyan (#20DDF5 / #00BFEA),
## Primary yellow (#FFD21C), Lime green (#78E83E), Coral/orange (#FF633F),
## Soft white (#F4F8FF), Locked slate (#4E6882) — ZERO purple/violet anywhere.

const BG_PRIMARY := Color("#06152B")
const BG_SECONDARY := Color("#092441")
const SURFACE := Color("#103454")
const SURFACE_HOVER := Color("#17466E")
const SURFACE_PRESSED := Color("#0A2540")
const HAIRLINE := Color("#1D4E76")
const HAIRLINE_LIGHT := Color("#2D6EA0")

const ACCENT_CYAN := Color("#20DDF5")
const ACCENT_CYAN_BRIGHT := Color("#00BFEA")
const ACCENT_CYAN_HOVER := Color("#5CEBFF")
const ACCENT_CYAN_DIM := Color(0.125, 0.867, 0.961, 0.18)

const ACCENT_YELLOW := Color("#FFD21C")
const ACCENT_YELLOW_HOVER := Color("#FFE259")
const ACCENT_YELLOW_PRESSED := Color("#E0B208")
const ACCENT_YELLOW_DIM := Color(1.0, 0.824, 0.110, 0.18)

const ACCENT_LIME := Color("#78E83E")
const ACCENT_LIME_DIM := Color(0.471, 0.910, 0.243, 0.16)
const ACCENT_CORAL := Color("#FF633F")

const TEXT_MAIN := Color("#F4F8FF")
const TEXT_SECONDARY := Color("#9AB6CC")
const LOCKED := Color("#4E6882")
const LOCKED_BG := Color("#0B1E35")
const DANGER := Color("#FF5A4E")
const DANGER_DIM := Color(1.0, 0.353, 0.306, 0.16)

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
	return get_font(700, 3)

static func font_nav() -> Font:
	return get_font(700, 1)

static func apply_label(lbl: Label, size: int, color: Color = TEXT_MAIN, weight: int = 500, spacing: int = 0) -> void:
	lbl.add_theme_font_override("font", get_font(weight, spacing))
	lbl.add_theme_font_size_override("font_size", size)
	lbl.add_theme_color_override("font_color", color)

static func make_stylebox(
	bg: Color,
	border: Color = Color(0, 0, 0, 0),
	border_w: int = 0,
	pad_x: int = 20,
	pad_y: int = 12,
	radius: int = 10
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
	sb.anti_aliasing = true
	return sb

static func style_panel(
	panel: PanelContainer,
	bg: Color = BG_SECONDARY,
	border: Color = HAIRLINE,
	border_w: int = 1,
	pad_x: int = 28,
	pad_y: int = 24,
	radius: int = 14
) -> void:
	panel.add_theme_stylebox_override("panel", make_stylebox(bg, border, border_w, pad_x, pad_y, radius))

static func style_primary_button(btn: Button, font_size: int = 28) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(ACCENT_YELLOW, Color("#FFF0A0"), 1, 26, 14, 10))
	btn.add_theme_stylebox_override("hover", make_stylebox(ACCENT_YELLOW_HOVER, TEXT_MAIN, 2, 26, 14, 10))
	btn.add_theme_stylebox_override("pressed", make_stylebox(ACCENT_YELLOW_PRESSED, ACCENT_YELLOW, 1, 26, 14, 10))
	btn.add_theme_stylebox_override("focus", make_stylebox(ACCENT_YELLOW, TEXT_MAIN, 2, 26, 14, 10))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, HAIRLINE, 1, 26, 14, 10))
	btn.add_theme_color_override("font_color", BG_PRIMARY)
	btn.add_theme_color_override("font_hover_color", BG_PRIMARY)
	btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
	btn.add_theme_color_override("font_focus_color", BG_PRIMARY)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_secondary_button(btn: Button, font_size: int = 24, border_col: Color = HAIRLINE_LIGHT) -> void:
	btn.add_theme_font_override("font", get_font(600, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(SURFACE, border_col, 1, 22, 12, 10))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_CYAN, 2, 22, 12, 10))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_CYAN, 2, 22, 12, 10))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_CYAN, 2, 22, 12, 10))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, Color(0.30, 0.40, 0.50, 0.35), 1, 22, 12, 10))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
	btn.add_theme_color_override("font_pressed_color", ACCENT_CYAN)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_ghost_button(btn: Button, font_size: int = 21) -> void:
	btn.add_theme_font_override("font", get_font(600, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(Color(0.035, 0.141, 0.255, 0.82), HAIRLINE_LIGHT, 1, 20, 10, 9))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE, ACCENT_CYAN, 1, 20, 10, 9))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_CYAN, 2, 20, 10, 9))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE, ACCENT_CYAN, 2, 20, 10, 9))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, HAIRLINE, 1, 20, 10, 9))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_CYAN)
	btn.add_theme_color_override("font_pressed_color", ACCENT_CYAN)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_toggle_button(btn: Button, active: bool, font_size: int = 20, use_lime: bool = false) -> void:
	btn.add_theme_font_override("font", get_font(700, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	var accent: Color = ACCENT_LIME if use_lime else ACCENT_CYAN
	if active:
		btn.add_theme_stylebox_override("normal", make_stylebox(accent, accent.lightened(0.18), 1, 18, 10, 18))
		btn.add_theme_stylebox_override("hover", make_stylebox(accent.lightened(0.10), TEXT_MAIN, 1, 18, 10, 18))
		btn.add_theme_stylebox_override("pressed", make_stylebox(accent.darkened(0.12), accent, 2, 18, 10, 18))
		btn.add_theme_stylebox_override("focus", make_stylebox(accent, TEXT_MAIN, 2, 18, 10, 18))
		btn.add_theme_color_override("font_color", BG_PRIMARY)
		btn.add_theme_color_override("font_hover_color", BG_PRIMARY)
		btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
		btn.add_theme_color_override("font_focus_color", BG_PRIMARY)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(BG_PRIMARY, HAIRLINE_LIGHT, 1, 18, 10, 18))
		btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE, ACCENT_CYAN, 1, 18, 10, 18))
		btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_CYAN, 1, 18, 10, 18))
		btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE, ACCENT_CYAN, 1, 18, 10, 18))
		btn.add_theme_color_override("font_color", TEXT_SECONDARY)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_danger_button(btn: Button, confirming: bool, font_size: int = 21) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	if confirming:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER, DANGER, 1, 22, 12, 10))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER.lightened(0.08), DANGER, 1, 22, 12, 10))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER.darkened(0.12), DANGER, 1, 22, 12, 10))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 2, 22, 12, 10))
		btn.add_theme_color_override("font_color", BG_PRIMARY)
		btn.add_theme_color_override("font_hover_color", BG_PRIMARY)
		btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
		btn.add_theme_color_override("font_focus_color", BG_PRIMARY)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER_DIM.blend(BG_SECONDARY), Color(DANGER.r, DANGER.g, DANGER.b, 0.65), 1, 22, 12, 10))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER_DIM.blend(SURFACE), DANGER, 2, 22, 12, 10))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER, DANGER, 1, 22, 12, 10))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER_DIM.blend(SURFACE), DANGER, 2, 22, 12, 10))
		btn.add_theme_color_override("font_color", DANGER)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
		btn.add_theme_color_override("font_focus_color", DANGER)

static func style_state_button(btn: Button, bg: Color, hover_bg: Color, fg: Color, border: Color, border_w: int = 1, font_size: int = 23, weight: int = 600) -> void:
	btn.add_theme_font_override("font", get_font(weight, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(bg, border, border_w, 16, 12, 10))
	btn.add_theme_stylebox_override("hover", make_stylebox(hover_bg, ACCENT_CYAN, maxi(1, border_w), 16, 12, 10))
	btn.add_theme_stylebox_override("pressed", make_stylebox(hover_bg.darkened(0.1), ACCENT_CYAN, maxi(1, border_w), 16, 12, 10))
	btn.add_theme_stylebox_override("focus", make_stylebox(hover_bg, ACCENT_CYAN, 2, 16, 12, 10))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, Color(0.30, 0.40, 0.50, 0.30), 1, 16, 12, 10))
	btn.add_theme_color_override("font_color", fg)
	btn.add_theme_color_override("font_hover_color", fg)
	btn.add_theme_color_override("font_pressed_color", fg)
	btn.add_theme_color_override("font_focus_color", fg)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_slider(slider: HSlider) -> void:
	var track := make_stylebox(BG_PRIMARY, HAIRLINE_LIGHT, 1, 0, 5, 5)
	var fill := make_stylebox(ACCENT_CYAN, Color(0, 0, 0, 0), 0, 0, 5, 5)
	var fill_hl := make_stylebox(ACCENT_CYAN_HOVER, Color(0, 0, 0, 0), 0, 0, 5, 5)
	slider.add_theme_stylebox_override("slider", track)
	slider.add_theme_stylebox_override("grabber_area", fill)
	slider.add_theme_stylebox_override("grabber_area_highlight", fill_hl)

## Draws crisp glowing cyan corner bracket accents around dark-navy modal cards
## (matches the reference Pause Panel & Settings preview frame).
static func draw_cyan_corner_accents(ctrl: CanvasItem, rect: Rect2, accent: Color = ACCENT_CYAN, arm: float = 24.0, width: float = 3.0) -> void:
	var x0: float = rect.position.x
	var y0: float = rect.position.y
	var x1: float = rect.end.x
	var y1: float = rect.end.y
	var glow := Color(accent.r, accent.g, accent.b, 0.28)
	for pass_i in range(2):
		var col: Color = glow if pass_i == 0 else accent
		var w: float = width + 4.0 if pass_i == 0 else width
		# Top-left
		ctrl.draw_polyline(PackedVector2Array([Vector2(x0, y0 + arm), Vector2(x0, y0), Vector2(x0 + arm, y0)]), col, w, true)
		# Top-right
		ctrl.draw_polyline(PackedVector2Array([Vector2(x1 - arm, y0), Vector2(x1, y0), Vector2(x1, y0 + arm)]), col, w, true)
		# Bottom-left
		ctrl.draw_polyline(PackedVector2Array([Vector2(x0, y1 - arm), Vector2(x0, y1), Vector2(x0 + arm, y1)]), col, w, true)
		# Bottom-right
		ctrl.draw_polyline(PackedVector2Array([Vector2(x1 - arm, y1), Vector2(x1, y1), Vector2(x1, y1 - arm)]), col, w, true)
