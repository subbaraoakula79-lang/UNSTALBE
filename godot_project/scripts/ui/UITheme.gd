extends RefCounted
class_name UITheme

## Official Architectural Blueprint Visual Theme & Drawing Helpers for UNSTABLE.
## 1:1 Parity with Web palette (src/game/theme.ts):
## Warm Amber Blueprint (#D49A42), Solid Espresso (#18120C), Elevated Card (#241A11),
## Hairline (#352619 / #4D3B29), Hazard Yellow (#F5C724 / #FDE047),
## Cream (#F7F3E8), Muted Sand (#D6C8B0), Crimson (#E63946 / #9B1C26), Emerald (#22C55E).

const BG_PRIMARY := Color("#18120C")
const BG_DARKEST := Color("#0D0906")
const BG_SECONDARY := Color("#241A11")
const BG_SANDSTONE := Color("#D49A42")
const BG_SANDSTONE_TOP := Color("#D9A14A")
const BG_SANDSTONE_BOT := Color("#C78B35")
const SURFACE := Color("#241A11")
const SURFACE_HOVER := Color("#352619")
const SURFACE_PRESSED := Color("#18120C")
const HAIRLINE := Color("#352619")
const HAIRLINE_LIGHT := Color("#4D3B29")

# Warm golden/amber highlight accents (aliases kept for cross-script compatibility)
const ACCENT_CYAN := Color("#F5C724")
const ACCENT_CYAN_BRIGHT := Color("#FDE047")
const ACCENT_CYAN_HOVER := Color("#FDE047")
const ACCENT_CYAN_DIM := Color(0.961, 0.780, 0.141, 0.22)

const ACCENT_YELLOW := Color("#F5C724")
const ACCENT_YELLOW_HOVER := Color("#FDE047")
const ACCENT_YELLOW_PRESSED := Color("#D9AA07")
const ACCENT_YELLOW_DIM := Color(0.961, 0.780, 0.141, 0.22)

const ACCENT_LIME := Color("#22C55E")
const ACCENT_LIME_DIM := Color(0.133, 0.773, 0.369, 0.20)
const ACCENT_CORAL := Color("#E63946")

const TEXT_MAIN := Color("#F7F3E8")
const TEXT_SECONDARY := Color("#D6C8B0")
const LOCKED := Color("#A89882")
const LOCKED_BG := Color("#1F1710")
const LOCKED_BORDER := Color("#52402E")
const DANGER := Color("#E63946")
const DANGER_DARK := Color("#9B1C26")
const DANGER_DIM := Color(0.902, 0.224, 0.275, 0.22)

const FONT_PATH := "res://assets/fonts/Inter-Variable.ttf"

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
	return get_font(900, 3)

static func font_nav() -> Font:
	return get_font(800, 2)

static func apply_label(lbl: Label, size: int, color: Color = TEXT_MAIN, weight: int = 600, spacing: int = 0) -> void:
	lbl.add_theme_font_override("font", get_font(weight, spacing))
	lbl.add_theme_font_size_override("font_size", size)
	lbl.add_theme_color_override("font_color", color)

static func make_stylebox(
	bg: Color,
	border: Color = BG_PRIMARY,
	border_w: int = 2,
	pad_x: int = 18,
	pad_y: int = 10,
	radius: int = 10,
	shadow_px: int = 4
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
		sb.shadow_color = Color(0.051, 0.035, 0.024, 0.90)
		sb.shadow_size = 0
		sb.shadow_offset = Vector2(0, shadow_px)
	sb.anti_aliasing = true
	return sb

static func style_panel(
	panel: PanelContainer,
	bg: Color = BG_PRIMARY,
	border: Color = HAIRLINE_LIGHT,
	border_w: int = 3,
	pad_x: int = 24,
	pad_y: int = 20,
	radius: int = 12
) -> void:
	panel.add_theme_stylebox_override("panel", make_stylebox(bg, border, border_w, pad_x, pad_y, radius, 6))

static func style_primary_button(btn: Button, font_size: int = 24) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(ACCENT_YELLOW, BG_PRIMARY, 3, 22, 12, 12, 5))
	btn.add_theme_stylebox_override("hover", make_stylebox(ACCENT_YELLOW_HOVER, BG_PRIMARY, 3, 22, 12, 12, 5))
	btn.add_theme_stylebox_override("pressed", make_stylebox(ACCENT_YELLOW_PRESSED, BG_PRIMARY, 3, 22, 12, 12, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(ACCENT_YELLOW_HOVER, TEXT_MAIN, 3, 22, 12, 12, 5))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, HAIRLINE, 2, 22, 12, 12, 0))
	btn.add_theme_color_override("font_color", BG_PRIMARY)
	btn.add_theme_color_override("font_hover_color", BG_PRIMARY)
	btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
	btn.add_theme_color_override("font_focus_color", BG_PRIMARY)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 10)

static func style_secondary_button(btn: Button, font_size: int = 20, border_col: Color = BG_PRIMARY) -> void:
	btn.add_theme_font_override("font", get_font(800, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(BG_PRIMARY, border_col, 3, 20, 10, 12, 5))
	btn.add_theme_stylebox_override("hover", make_stylebox(BG_SECONDARY, ACCENT_YELLOW, 3, 20, 10, 12, 5))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 3, 20, 10, 12, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(BG_SECONDARY, ACCENT_YELLOW, 3, 20, 10, 12, 5))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, Color(0.32, 0.25, 0.18, 0.65), 2, 20, 10, 12, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_pressed_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 10)

static func style_ghost_button(btn: Button, font_size: int = 18) -> void:
	btn.add_theme_font_override("font", get_font(800, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(BG_SECONDARY, HAIRLINE_LIGHT, 2, 16, 8, 10, 3))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 16, 8, 10, 3))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 16, 8, 10, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 16, 8, 10, 3))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, HAIRLINE, 2, 16, 8, 10, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_pressed_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 8)

static func style_toggle_button(btn: Button, active: bool, font_size: int = 16, use_lime: bool = true) -> void:
	btn.add_theme_font_override("font", get_font(800, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	var accent: Color = ACCENT_LIME if use_lime else ACCENT_YELLOW
	if active:
		btn.add_theme_stylebox_override("normal", make_stylebox(accent, BG_PRIMARY, 2, 14, 6, 8, 0))
		btn.add_theme_stylebox_override("hover", make_stylebox(accent.lightened(0.08), BG_PRIMARY, 2, 14, 6, 8, 0))
		btn.add_theme_stylebox_override("pressed", make_stylebox(accent.darkened(0.10), BG_PRIMARY, 2, 14, 6, 8, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(accent, TEXT_MAIN, 2, 14, 6, 8, 0))
		btn.add_theme_color_override("font_color", BG_PRIMARY)
		btn.add_theme_color_override("font_hover_color", BG_PRIMARY)
		btn.add_theme_color_override("font_pressed_color", BG_PRIMARY)
		btn.add_theme_color_override("font_focus_color", BG_PRIMARY)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(BG_PRIMARY, HAIRLINE_LIGHT, 2, 14, 6, 8, 0))
		btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 14, 6, 8, 0))
		btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 14, 6, 8, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 14, 6, 8, 0))
		btn.add_theme_color_override("font_color", TEXT_SECONDARY)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_danger_button(btn: Button, confirming: bool, font_size: int = 18) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	if confirming:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER, BG_PRIMARY, 2, 18, 10, 10, 3))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER.lightened(0.08), BG_PRIMARY, 2, 18, 10, 10, 3))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER_DARK, BG_PRIMARY, 2, 18, 10, 10, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 2, 18, 10, 10, 3))
		btn.add_theme_color_override("font_color", TEXT_MAIN)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER_DARK, DANGER, 2, 18, 10, 10, 3))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER, BG_PRIMARY, 2, 18, 10, 10, 3))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER_DARK, BG_PRIMARY, 2, 18, 10, 10, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 2, 18, 10, 10, 3))
		btn.add_theme_color_override("font_color", TEXT_MAIN)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_state_button(btn: Button, bg: Color, hover_bg: Color, fg: Color, border: Color, border_w: int = 2, font_size: int = 18, weight: int = 800, radius: int = 10, shadow_px: int = 3) -> void:
	btn.add_theme_font_override("font", get_font(weight, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(bg, border, border_w, 14, 8, radius, shadow_px))
	btn.add_theme_stylebox_override("hover", make_stylebox(hover_bg, ACCENT_YELLOW, maxi(2, border_w), 14, 8, radius, shadow_px))
	btn.add_theme_stylebox_override("pressed", make_stylebox(hover_bg.darkened(0.08), ACCENT_YELLOW, maxi(2, border_w), 14, 8, radius, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(hover_bg, ACCENT_YELLOW, 2, 14, 8, radius, shadow_px))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, LOCKED_BORDER, 2, 14, 8, radius, 0))
	btn.add_theme_color_override("font_color", fg)
	btn.add_theme_color_override("font_hover_color", fg)
	btn.add_theme_color_override("font_pressed_color", fg)
	btn.add_theme_color_override("font_focus_color", fg)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func style_slider(slider: HSlider) -> void:
	var track := make_stylebox(BG_PRIMARY, HAIRLINE_LIGHT, 2, 0, 5, 4, 0)
	var fill := make_stylebox(ACCENT_YELLOW, Color(0, 0, 0, 0), 0, 0, 5, 4, 0)
	var fill_hl := make_stylebox(ACCENT_YELLOW_HOVER, Color(0, 0, 0, 0), 0, 0, 5, 4, 0)
	slider.add_theme_stylebox_override("slider", track)
	slider.add_theme_stylebox_override("grabber_area", fill)
	slider.add_theme_stylebox_override("grabber_area_highlight", fill_hl)

## Draws crisp geometric vault corner brackets (golden-amber on espresso).
static func draw_cyan_corner_accents(ctrl: CanvasItem, rect: Rect2, accent: Color = ACCENT_YELLOW, arm: float = 22.0, width: float = 3.0) -> void:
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
			return Color("#CC8A47")
		3:
			return Color("#C59A5B")
		4:
			return Color("#DAA542")
		_:
			return BG_SANDSTONE

static func get_world_sandstone_top(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#D3924F")
		3:
			return Color("#CCA162")
		4:
			return Color("#E0AC4B")
		_:
			return BG_SANDSTONE_TOP

static func get_world_sandstone_bot(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#B87433")
		3:
			return Color("#AF8345")
		4:
			return Color("#BF872C")
		_:
			return BG_SANDSTONE_BOT

## Draws the signature Web blueprint grid (Amber or Dark Espresso) with 32px grid lines and 128px crosshair dots.
static func draw_blueprint_grid(ctrl: CanvasItem, rect: Rect2, is_dark: bool = false, world_num: int = 1, cell_px: float = 32.0) -> void:
	var bg_col: Color = BG_PRIMARY if is_dark else get_world_blueprint_bg(world_num)
	var line_col: Color = Color(0.969, 0.953, 0.910, 0.05) if is_dark else Color(0.094, 0.071, 0.047, 0.09)
	var dot_col: Color = Color(0.961, 0.780, 0.141, 0.16) if is_dark else Color(0.094, 0.071, 0.047, 0.24)
	ctrl.draw_rect(rect, bg_col)

	var step: float = maxf(18.0, cell_px)
	var x: float = rect.position.x + step
	while x < rect.end.x:
		ctrl.draw_line(Vector2(x, rect.position.y), Vector2(x, rect.end.y), line_col, 1.0)
		x += step
	var y: float = rect.position.y + step
	while y < rect.end.y:
		ctrl.draw_line(Vector2(rect.position.x, y), Vector2(rect.end.x, y), line_col, 1.0)
		y += step

	var major: float = step * 4.0
	var mx: float = rect.position.x + major
	while mx < rect.end.x:
		var my: float = rect.position.y + major
		while my < rect.end.y:
			ctrl.draw_line(Vector2(mx - 4.0, my), Vector2(mx + 4.0, my), dot_col, 1.2)
			ctrl.draw_line(Vector2(mx, my - 4.0), Vector2(mx, my + 4.0), dot_col, 1.2)
			my += major
		mx += major

## Draws clipped diagonal -45deg yellow/black hazard stripes matching Web HAZARD_STRIPE_STYLE.
static func draw_hazard_stripes(ctrl: CanvasItem, rect: Rect2, stripe_w: float = 9.0) -> void:
	if rect.size.x <= 1.0 or rect.size.y <= 1.0:
		return
	ctrl.draw_rect(rect, BG_PRIMARY)
	var sw: float = maxf(4.0, stripe_w)
	var period: float = sw * 2.0
	var h: float = rect.size.y
	var x_start: float = -h - period
	var x_end: float = rect.size.x + h + period
	var x: float = x_start
	while x < x_end:
		# Clipped quad along y in [0, h]: top=(x, 0)..(x+sw, 0), bot=(x-h, h)..(x+sw-h, h)
		var pts := PackedVector2Array([
			Vector2(clampf(x, 0.0, rect.size.x), 0.0),
			Vector2(clampf(x + sw, 0.0, rect.size.x), 0.0),
			Vector2(clampf(x + sw - h, 0.0, rect.size.x), h),
			Vector2(clampf(x - h, 0.0, rect.size.x), h)
		])
		# Better exact polygon clipping against [0..rect.size.x] x [0..h]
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

## Draws a crisp architectural padlock icon (avoids broken/inconsistent system emoji on Android).
static func draw_padlock_icon(ctrl: CanvasItem, center: Vector2, sz: float, col: Color = ACCENT_YELLOW) -> void:
	var s: float = maxf(10.0, sz)
	var bw: float = s * 0.78
	var bh: float = s * 0.52
	var body_r := Rect2(center.x - bw * 0.5, center.y - bh * 0.15, bw, bh)
	# Shackle arch
	var sh_r: float = bw * 0.30
	var sh_c := Vector2(center.x, body_r.position.y)
	ctrl.draw_arc(sh_c, sh_r, PI, TAU, 16, col, maxf(2.0, s * 0.10), true)
	ctrl.draw_line(Vector2(sh_c.x - sh_r, sh_c.y), Vector2(sh_c.x - sh_r, body_r.position.y + 2.0), col, maxf(2.0, s * 0.10))
	ctrl.draw_line(Vector2(sh_c.x + sh_r, sh_c.y), Vector2(sh_c.x + sh_r, body_r.position.y + 2.0), col, maxf(2.0, s * 0.10))
	# Body
	var sb := StyleBoxFlat.new()
	sb.bg_color = BG_PRIMARY
	sb.border_color = col
	sb.set_border_width_all(maxi(2, int(roundf(s * 0.08))))
	sb.set_corner_radius_all(maxi(2, int(roundf(s * 0.10))))
	ctrl.draw_style_box(sb, body_r)
	# Keyhole
	var kh_c := Vector2(center.x, body_r.position.y + bh * 0.44)
	ctrl.draw_circle(kh_c, maxf(1.8, s * 0.085), col)
	ctrl.draw_rect(Rect2(kh_c.x - maxf(1.0, s * 0.04), kh_c.y, maxf(2.0, s * 0.08), bh * 0.32), col)

## Draws the exact Web UNSTABLE Logo (cracked yellow A, leaping pixel Niko, hazard ledge, double underline, tagline).
static func draw_architectural_logo(ctrl: CanvasItem, rect: Rect2, anim_time: float = 0.0) -> void:
	var w: float = rect.size.x
	var h: float = rect.size.y
	if w <= 20.0 or h <= 20.0:
		return
	var s: float = minf(w / 380.0, h / 128.0)
	var ox: float = rect.position.x + (w - 380.0 * s) * 0.5
	var oy: float = rect.position.y + (h - 128.0 * s) * 0.5

	# Motion trail dots arcing over the floating hazard ledge
	var hop: float = sin(anim_time * 4.5) * 2.5
	ctrl.draw_arc(Vector2(ox + 218.0 * s, oy + 46.0 * s), 34.0 * s, deg_to_rad(200.0), deg_to_rad(268.0), 10, BG_PRIMARY, maxf(1.5, 2.2 * s))

	# Leaping Pixel Silhouette Runner (Niko) with Crimson Scarf above the A/B
	var rx: float = ox + 216.0 * s
	var ry: float = oy + (2.0 + hop) * s
	var p: float = 2.6 * s
	# Head + Cyan Eyes
	ctrl.draw_rect(Rect2(rx + 6.0 * p, ry + 0.0 * p, 4.0 * p, 4.0 * p), BG_PRIMARY)
	ctrl.draw_rect(Rect2(rx + 8.5 * p, ry + 1.2 * p, 1.0 * p, 1.0 * p), Color("#38BDF8"))
	# Crimson flowing scarf
	ctrl.draw_rect(Rect2(rx + 1.5 * p, ry + 3.2 * p, 5.5 * p, 1.6 * p), DANGER)
	ctrl.draw_rect(Rect2(rx + 0.0 * p, ry + 4.4 * p, 3.0 * p, 1.4 * p), DANGER)
	# Torso & mid-leap limbs
	ctrl.draw_rect(Rect2(rx + 4.5 * p, ry + 4.2 * p, 5.0 * p, 4.2 * p), BG_PRIMARY)
	ctrl.draw_rect(Rect2(rx + 9.5 * p, ry + 5.0 * p, 3.0 * p, 1.8 * p), BG_PRIMARY)
	ctrl.draw_rect(Rect2(rx + 2.5 * p, ry + 8.0 * p, 3.0 * p, 2.6 * p), BG_PRIMARY)
	ctrl.draw_rect(Rect2(rx + 8.5 * p, ry + 8.0 * p, 3.2 * p, 2.4 * p), BG_PRIMARY)

	# Floating hazard-striped ledge under runner
	var ledge := Rect2(ox + 214.0 * s, oy + 32.0 * s, 54.0 * s, 8.0 * s)
	draw_hazard_stripes(ctrl, ledge, maxf(3.0, 5.0 * s))
	ctrl.draw_rect(ledge, BG_PRIMARY, false, maxf(1.5, 2.2 * s))

	# Main UNSTABLE Typography: "UNST" (espresso) + cracked hazard-yellow "A" + "BLE" (espresso)
	var fnt: Font = font_display()
	var fs: int = maxi(26, int(roundf(60.0 * s)))
	var base_y: float = oy + 88.0 * s

	var w_unst: float = fnt.get_string_size("UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w_a: float = fnt.get_string_size("A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w_ble: float = fnt.get_string_size("BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var total_w: float = w_unst + w_a + w_ble + 6.0 * s
	var tx: float = ox + (380.0 * s - total_w) * 0.5

	# Subtle cream drop highlight behind espresso text for architectural sharpness
	ctrl.draw_string(fnt, Vector2(tx, base_y), "UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, BG_PRIMARY)

	# Cracked Hazard-Yellow "A" with thick espresso outline
	var ax: float = tx + w_unst + 2.0 * s
	for d_off in [Vector2(-2.2, 0), Vector2(2.2, 0), Vector2(0, -2.2), Vector2(0, 2.2), Vector2(-1.8, -1.8), Vector2(1.8, 1.8), Vector2(-1.8, 1.8), Vector2(1.8, -1.8)]:
		ctrl.draw_string(fnt, Vector2(ax, base_y) + d_off * s, "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, BG_PRIMARY)
	ctrl.draw_string(fnt, Vector2(ax, base_y), "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, ACCENT_YELLOW)
	# Crack fracture line slicing across the yellow A
	ctrl.draw_polyline(PackedVector2Array([
		Vector2(ax + w_a * 0.56, base_y - 38.0 * s),
		Vector2(ax + w_a * 0.34, base_y - 22.0 * s),
		Vector2(ax + w_a * 0.54, base_y - 10.0 * s),
		Vector2(ax + w_a * 0.24, base_y + 2.0 * s)
	]), BG_PRIMARY, maxf(1.5, 2.4 * s))

	var bx: float = ax + w_a + 3.0 * s
	ctrl.draw_string(fnt, Vector2(bx, base_y), "BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, BG_PRIMARY)

	# Bold cracked architectural underline bar below UNSTABLE
	var bar_y: float = oy + 96.0 * s
	ctrl.draw_rect(Rect2(tx, bar_y, w_unst + w_a * 0.35, 6.0 * s), BG_PRIMARY)
	ctrl.draw_rect(Rect2(ax + w_a * 0.55, bar_y, w_a * 0.45 + w_ble + 4.0 * s, 6.0 * s), BG_PRIMARY)
	ctrl.draw_rect(Rect2(ax + w_a * 0.38, bar_y, w_a * 0.14, 6.0 * s), ACCENT_YELLOW)

	# Tagline centered underneath
	var tag_fs: int = maxi(11, int(roundf(15.0 * s)))
	ctrl.draw_string(get_font(800, 3), Vector2(ox, oy + 121.0 * s), "THINK  ·  JUMP  ·  SURVIVE", HORIZONTAL_ALIGNMENT_CENTER, 380.0 * s, tag_fs, BG_PRIMARY)

## Draws Web's signature 6-column alternating shutter wipe transition with hazard-stripe edges and stage badge.
static func draw_shutter_wipe(ctrl: CanvasItem, vp: Vector2, progress: float, closing: bool, stage_label: String = "") -> void:
	var p: float = clampf(progress, 0.0, 1.0)
	var cols: int = 6
	var col_w: float = vp.x / float(cols)
	var stripe_h: float = maxf(10.0, vp.y * 0.016)
	for i in range(cols):
		var stagger: float = float(i) * 0.055
		var local_p: float = clampf((p - stagger) / maxf(0.1, 1.0 - stagger * 0.7), 0.0, 1.0)
		var coverage: float = local_p if closing else (1.0 - local_p)
		if coverage <= 0.005:
			continue
		var h_bar: float = vp.y * coverage
		var x0: float = float(i) * col_w
		var from_top: bool = (i % 2 == 0)
		var r := Rect2(x0, 0.0, col_w + 1.0, h_bar) if from_top else Rect2(x0, vp.y - h_bar, col_w + 1.0, h_bar)
		ctrl.draw_rect(r, BG_PRIMARY)
		ctrl.draw_line(Vector2(r.end.x, r.position.y), Vector2(r.end.x, r.end.y), BG_DARKEST, 2.0)
		var sr := Rect2(r.position.x, r.end.y - stripe_h, r.size.x, stripe_h) if from_top else Rect2(r.position.x, r.position.y, r.size.x, stripe_h)
		draw_hazard_stripes(ctrl, sr, 7.0)

	if stage_label != "":
		var badge_alpha: float = smoothstep(0.15, 0.55, p) if closing else (1.0 - smoothstep(0.2, 0.75, p))
		if badge_alpha > 0.04:
			var s: float = clampf(vp.y / 720.0, 0.65, 1.35)
			var bw: float = clampf(float(stage_label.length()) * 22.0 * s + 86.0 * s, 160.0 * s, 320.0 * s)
			var bh: float = 56.0 * s
			var br := Rect2((vp.x - bw) * 0.5, (vp.y - bh) * 0.5, bw, bh)
			var sb := make_stylebox(Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, badge_alpha), Color(BG_PRIMARY.r, BG_PRIMARY.g, BG_PRIMARY.b, badge_alpha), 3, 12, 8, 12, 6)
			ctrl.draw_style_box(sb, br)
			# Mini door icon inside badge
			var dx: float = br.position.x + 22.0 * s
			var dy: float = br.position.y + (bh - 28.0 * s) * 0.5
			ctrl.draw_rect(Rect2(dx, dy, 22.0 * s, 28.0 * s), Color(BG_PRIMARY.r, BG_PRIMARY.g, BG_PRIMARY.b, badge_alpha))
			ctrl.draw_rect(Rect2(dx + 4.0 * s, dy + 4.0 * s, 14.0 * s, 24.0 * s), Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, badge_alpha))
			ctrl.draw_rect(Rect2(dx + 6.0 * s, dy + 6.0 * s, 10.0 * s, 22.0 * s), Color(BG_PRIMARY.r, BG_PRIMARY.g, BG_PRIMARY.b, badge_alpha))
			ctrl.draw_string(font_display(), Vector2(br.position.x + 48.0 * s, br.position.y + bh * 0.69), stage_label, HORIZONTAL_ALIGNMENT_CENTER, bw - 60.0 * s, maxi(18, int(roundf(28.0 * s))), Color(BG_PRIMARY.r, BG_PRIMARY.g, BG_PRIMARY.b, badge_alpha))

## Generates & caches crisp pixel/vector ImageTextures for button icons (play, map, runner, gear, back, star).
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
		# Pixel runner silhouette matching Web button SVG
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
		var t: float = maxf(2.0, fsz * 0.12)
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
