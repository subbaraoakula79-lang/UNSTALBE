extends RefCounted
class_name UITheme

## Level Devil Flat-Tactile Pixel-Art Design System & Drawing Helpers for UNSTABLE.
## Palette (1:1 Parity with Web src/game/theme.ts & Stitch Level Devil specs):
## Warm Parchment Stage (#E6DEC8), Deep Ink Charcoal (#16141A), Dark Charcoal Panels (#232029),
## Signal Crimson (#DF4A3E), Signal Amber (#F4B829), Warm Cream (#FBF8F0),
## Warm Muted Stone (#B4AC96), Vault Emerald (#22C55E).
## ZERO purple anywhere.

const BG_PARCHMENT := Color("#E6DEC8")
const BG_PARCHMENT_DEEP := Color("#DDD4BC")
const BG_PRIMARY := Color("#232029")
const BG_DARKEST := Color("#16141A")
const BG_SECONDARY := Color("#2E2A36")
const BG_SANDSTONE := Color("#E6DEC8")
const BG_SANDSTONE_TOP := Color("#E9E1CC")
const BG_SANDSTONE_BOT := Color("#E2D9C2")
const BG_BLUEPRINT_TOP := Color("#E8E0CB")
const BG_BLUEPRINT_BOT := Color("#E2D9C2")
const BLUEPRINT_GRID := Color(0.086, 0.078, 0.102, 0.055)
const BLUEPRINT_AXIS := Color(0.086, 0.078, 0.102, 0.13)
const ESPRESSO_FRAME := Color("#16141A")
const ESPRESSO_BTN := Color("#FBF8F0")
const SURFACE := Color("#2E2A36")
const SURFACE_HOVER := Color("#393442")
const SURFACE_PRESSED := Color("#1D1A22")
const HAIRLINE := Color("#16141A")
const HAIRLINE_LIGHT := Color("#3E3947")

# Signal Crimson Primary Action + Signal Amber Highlights (aliases kept for cross-script compatibility)
const ACCENT_CRIMSON := Color("#DF4A3E")
const ACCENT_CRIMSON_HOVER := Color("#EB5B50")
const ACCENT_CRIMSON_PRESSED := Color("#BE392E")

const ACCENT_CYAN := Color("#F4B829")
const ACCENT_CYAN_BRIGHT := Color("#F9CA52")
const ACCENT_CYAN_HOVER := Color("#F9CA52")
const ACCENT_CYAN_DIM := Color(0.957, 0.722, 0.161, 0.22)

const ACCENT_YELLOW := Color("#F4B829")
const ACCENT_YELLOW_HOVER := Color("#F9CA52")
const ACCENT_YELLOW_PRESSED := Color("#D89D16")
const ACCENT_YELLOW_DIM := Color(0.957, 0.722, 0.161, 0.20)

const ACCENT_LIME := Color("#22C55E")
const ACCENT_LIME_DIM := Color(0.133, 0.773, 0.369, 0.20)
const ACCENT_CORAL := Color("#DF4A3E")

const TEXT_MAIN := Color("#FBF8F0")
const TEXT_SECONDARY := Color("#B4AC96")
const TEXT_INK := Color("#16141A")
const TEXT_ON_GOLD := Color("#16141A")
const LOCKED := Color("#6E6758")
const LOCKED_BG := Color("#B4AC96")
const LOCKED_BORDER := Color("#16141A")
const DANGER := Color("#DF4A3E")
const DANGER_DARK := Color("#A32C22")
const DANGER_DIM := Color(0.875, 0.290, 0.243, 0.22)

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
	fv.variation_opentype = { OPENTYPE_TAG_WGHT: w_clamped }
	if w_clamped >= 700:
		fv.variation_embolden = clampf(float(w_clamped - 550) / 1450.0, 0.10, 0.28)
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

## Level Devil flat-tactile stylebox: crisp 3px Deep Ink border + hard bottom drop shadow.
static func make_stylebox(
	bg: Color,
	border: Color = BG_DARKEST,
	border_w: int = 3,
	pad_x: int = 18,
	pad_y: int = 10,
	radius: int = 4,
	shadow_px: int = 4
) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.border_width_left = border_w
	sb.border_width_top = border_w
	sb.border_width_right = border_w
	sb.border_width_bottom = border_w + (maxi(2, shadow_px) if shadow_px > 0 else 0)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_x
	sb.content_margin_right = pad_x
	sb.content_margin_top = pad_y
	sb.content_margin_bottom = pad_y
	if shadow_px > 0:
		sb.shadow_color = Color(0.086, 0.078, 0.102, 0.92)
		sb.shadow_size = 1
		sb.shadow_offset = Vector2(0.0, float(shadow_px))
	sb.anti_aliasing = true
	return sb

static func style_panel(
	panel: PanelContainer,
	bg: Color = BG_PRIMARY,
	border: Color = BG_DARKEST,
	border_w: int = 3,
	pad_x: int = 22,
	pad_y: int = 18,
	radius: int = 4
) -> void:
	var sb := make_stylebox(bg, border, border_w, pad_x, pad_y, radius, 6)
	sb.border_width_bottom = border_w + 3
	panel.add_theme_stylebox_override("panel", sb)

## Primary CTA in Level Devil Signal Crimson (#DF4A3E) with Warm Cream text & Deep Ink 3px frame.
static func style_primary_button(btn: Button, font_size: int = 21) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	var sb_n := make_stylebox(ACCENT_CRIMSON, BG_DARKEST, 3, 20, 10, 4, 4)
	sb_n.border_width_bottom = 6
	var sb_h := make_stylebox(ACCENT_CRIMSON_HOVER, BG_DARKEST, 3, 20, 10, 4, 4)
	sb_h.border_width_bottom = 6
	var sb_p := make_stylebox(ACCENT_CRIMSON_PRESSED, BG_DARKEST, 3, 20, 11, 4, 1)
	sb_p.border_width_bottom = 3
	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", make_stylebox(ACCENT_CRIMSON_HOVER, ACCENT_YELLOW, 3, 20, 10, 4, 4))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, BG_DARKEST, 2, 20, 10, 4, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
	btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 10)

## Tactile Secondary Button: Warm Cream (#FBF8F0) with Deep Ink (#16141A) text & 3px ink border.
static func style_secondary_button(btn: Button, font_size: int = 18, border_col: Color = BG_DARKEST) -> void:
	btn.add_theme_font_override("font", get_font(900, 2))
	btn.add_theme_font_size_override("font_size", font_size)
	var is_dark_card_mode: bool = (border_col == HAIRLINE_LIGHT or border_col == ACCENT_YELLOW)
	var bg_n: Color = BG_SECONDARY if is_dark_card_mode else ESPRESSO_BTN
	var bg_h: Color = SURFACE_HOVER if is_dark_card_mode else ACCENT_YELLOW
	var bg_p: Color = SURFACE_PRESSED if is_dark_card_mode else ACCENT_YELLOW_PRESSED
	var fg_n: Color = TEXT_MAIN if is_dark_card_mode else TEXT_INK
	var fg_h: Color = ACCENT_YELLOW if is_dark_card_mode else TEXT_INK
	var bc: Color = border_col if is_dark_card_mode else BG_DARKEST
	var sb_n := make_stylebox(bg_n, bc, 3, 18, 9, 4, 4)
	sb_n.border_width_bottom = 6
	var sb_h := make_stylebox(bg_h, BG_DARKEST if not is_dark_card_mode else ACCENT_YELLOW, 3, 18, 9, 4, 4)
	sb_h.border_width_bottom = 6
	var sb_p := make_stylebox(bg_p, BG_DARKEST, 3, 18, 10, 4, 1)
	sb_p.border_width_bottom = 3
	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", sb_h)
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, BG_DARKEST, 2, 18, 9, 4, 0))
	btn.add_theme_color_override("font_color", fg_n)
	btn.add_theme_color_override("font_hover_color", fg_h)
	btn.add_theme_color_override("font_pressed_color", fg_h)
	btn.add_theme_color_override("font_focus_color", fg_h)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 10)

## Chunky Tactile Icon-Above-Label Tile Button (Lobby 3-tile row & Pause 2x2 action grid).
static func style_tile_button(
	btn: Button,
	font_size: int = 15,
	dark_surface: bool = false,
	accent_border: Color = Color(0, 0, 0, 0)
) -> void:
	btn.add_theme_font_override("font", get_font(900, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	btn.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
	btn.alignment = HORIZONTAL_ALIGNMENT_CENTER
	btn.expand_icon = false
	var has_accent: bool = accent_border.a > 0.01
	var bg_n: Color = BG_SECONDARY if dark_surface else ESPRESSO_BTN
	var bg_h: Color = SURFACE_HOVER if dark_surface else ACCENT_YELLOW
	var bg_p: Color = SURFACE_PRESSED if dark_surface else ACCENT_YELLOW_PRESSED
	var fg_n: Color = (accent_border if has_accent else TEXT_MAIN) if dark_surface else TEXT_INK
	var fg_h: Color = ACCENT_YELLOW if dark_surface else TEXT_INK
	var bc_n: Color = (accent_border if has_accent else HAIRLINE_LIGHT) if dark_surface else BG_DARKEST
	var sb_n := make_stylebox(bg_n, bc_n, 3, 12, 10, 5, 4)
	sb_n.border_width_bottom = 6
	var sb_h := make_stylebox(bg_h, ACCENT_YELLOW if dark_surface else BG_DARKEST, 3, 12, 10, 5, 4)
	sb_h.border_width_bottom = 6
	var sb_p := make_stylebox(bg_p, BG_DARKEST, 3, 12, 11, 5, 1)
	sb_p.border_width_bottom = 3
	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", sb_h)
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, BG_DARKEST, 2, 12, 10, 5, 0))
	btn.add_theme_color_override("font_color", fg_n)
	btn.add_theme_color_override("font_hover_color", fg_h)
	btn.add_theme_color_override("font_pressed_color", fg_h)
	btn.add_theme_color_override("font_focus_color", fg_h)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_color_override("icon_normal_color", fg_n)
	btn.add_theme_color_override("icon_hover_color", fg_h)
	btn.add_theme_color_override("icon_pressed_color", fg_h)
	btn.add_theme_constant_override("h_separation", 6)

## Chunky Signal Crimson Action Tile (icon centered above label, e.g. Edit Controls).
static func style_primary_tile_button(btn: Button, font_size: int = 15) -> void:
	btn.add_theme_font_override("font", get_font(900, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	btn.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
	btn.alignment = HORIZONTAL_ALIGNMENT_CENTER
	btn.expand_icon = false
	var sb_n := make_stylebox(ACCENT_CRIMSON, BG_DARKEST, 3, 12, 10, 5, 4)
	sb_n.border_width_bottom = 6
	var sb_h := make_stylebox(ACCENT_CRIMSON_HOVER, BG_DARKEST, 3, 12, 10, 5, 4)
	sb_h.border_width_bottom = 6
	var sb_p := make_stylebox(ACCENT_CRIMSON_PRESSED, BG_DARKEST, 3, 12, 11, 5, 1)
	sb_p.border_width_bottom = 3
	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", make_stylebox(ACCENT_CRIMSON_HOVER, ACCENT_YELLOW, 3, 12, 10, 5, 4))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, BG_DARKEST, 2, 12, 10, 5, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
	btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_color_override("icon_normal_color", TEXT_MAIN)
	btn.add_theme_color_override("icon_hover_color", TEXT_MAIN)
	btn.add_theme_color_override("icon_pressed_color", TEXT_MAIN)
	btn.add_theme_constant_override("h_separation", 6)

## Compact Square Tactile Cream Back Button (matching Stitch Level Devil top-left Back button).
static func style_square_back_button(btn: Button, sz: float = 52.0) -> void:
	var dim: float = maxf(44.0, roundf(sz))
	btn.text = ""
	btn.icon = get_button_icon("back", maxi(20, int(roundf(dim * 0.48))), TEXT_INK)
	btn.icon_alignment = HORIZONTAL_ALIGNMENT_CENTER
	btn.expand_icon = false
	btn.custom_minimum_size = Vector2(dim, dim)
	btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	btn.tooltip_text = "Back"
	var sb_n := make_stylebox(ESPRESSO_BTN, BG_DARKEST, 3, 4, 4, 4, 4)
	sb_n.border_width_bottom = 6
	var sb_h := make_stylebox(ACCENT_YELLOW, BG_DARKEST, 3, 4, 4, 4, 4)
	sb_h.border_width_bottom = 6
	var sb_p := make_stylebox(ACCENT_YELLOW_PRESSED, BG_DARKEST, 3, 4, 4, 4, 1)
	sb_p.border_width_bottom = 3
	btn.add_theme_stylebox_override("normal", sb_n)
	btn.add_theme_stylebox_override("hover", sb_h)
	btn.add_theme_stylebox_override("pressed", sb_p)
	btn.add_theme_stylebox_override("focus", sb_h)
	btn.add_theme_color_override("icon_normal_color", TEXT_INK)
	btn.add_theme_color_override("icon_hover_color", TEXT_INK)
	btn.add_theme_color_override("icon_pressed_color", TEXT_INK)

static func style_ghost_button(btn: Button, font_size: int = 15) -> void:
	btn.add_theme_font_override("font", get_font(800, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(BG_SECONDARY, BG_DARKEST, 2, 14, 7, 4, 2))
	btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 14, 7, 4, 2))
	btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 14, 7, 4, 0))
	btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 14, 7, 4, 2))
	btn.add_theme_stylebox_override("disabled", make_stylebox(Color("#1A1720"), Color("#302C38"), 2, 14, 7, 4, 0))
	btn.add_theme_color_override("font_color", TEXT_MAIN)
	btn.add_theme_color_override("font_hover_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_pressed_color", ACCENT_YELLOW)
	btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	btn.add_theme_color_override("font_disabled_color", LOCKED)
	btn.add_theme_constant_override("h_separation", 8)

static func style_toggle_button(btn: Button, active: bool, font_size: int = 13, use_lime: bool = true) -> void:
	btn.add_theme_font_override("font", get_font(900, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	var accent: Color = ACCENT_YELLOW if not use_lime else ACCENT_YELLOW
	if active:
		btn.add_theme_stylebox_override("normal", make_stylebox(accent, BG_DARKEST, 3, 12, 4, 4, 3))
		btn.add_theme_stylebox_override("hover", make_stylebox(ACCENT_YELLOW_HOVER, BG_DARKEST, 3, 12, 4, 4, 3))
		btn.add_theme_stylebox_override("pressed", make_stylebox(ACCENT_YELLOW_PRESSED, BG_DARKEST, 3, 12, 4, 4, 1))
		btn.add_theme_stylebox_override("focus", make_stylebox(accent, TEXT_MAIN, 3, 12, 4, 4, 3))
		btn.add_theme_color_override("font_color", TEXT_INK)
		btn.add_theme_color_override("font_hover_color", TEXT_INK)
		btn.add_theme_color_override("font_pressed_color", TEXT_INK)
		btn.add_theme_color_override("font_focus_color", TEXT_INK)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(BG_DARKEST, HAIRLINE_LIGHT, 2, 12, 4, 4, 1))
		btn.add_theme_stylebox_override("hover", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 12, 4, 4, 1))
		btn.add_theme_stylebox_override("pressed", make_stylebox(SURFACE_PRESSED, ACCENT_YELLOW, 2, 12, 4, 4, 0))
		btn.add_theme_stylebox_override("focus", make_stylebox(SURFACE_HOVER, ACCENT_YELLOW, 2, 12, 4, 4, 1))
		btn.add_theme_color_override("font_color", TEXT_SECONDARY)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_danger_button(btn: Button, confirming: bool, font_size: int = 15) -> void:
	btn.add_theme_font_override("font", font_nav())
	btn.add_theme_font_size_override("font_size", font_size)
	if confirming:
		btn.add_theme_stylebox_override("normal", make_stylebox(DANGER, BG_DARKEST, 3, 18, 9, 4, 4))
		btn.add_theme_stylebox_override("hover", make_stylebox(ACCENT_CRIMSON_HOVER, BG_DARKEST, 3, 18, 9, 4, 4))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER_DARK, BG_DARKEST, 3, 18, 9, 4, 1))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 3, 18, 9, 4, 4))
		btn.add_theme_color_override("font_color", TEXT_MAIN)
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)
	else:
		btn.add_theme_stylebox_override("normal", make_stylebox(Color("#361C1E"), DANGER, 3, 18, 9, 4, 3))
		btn.add_theme_stylebox_override("hover", make_stylebox(DANGER, BG_DARKEST, 3, 18, 9, 4, 4))
		btn.add_theme_stylebox_override("pressed", make_stylebox(DANGER_DARK, BG_DARKEST, 3, 18, 9, 4, 1))
		btn.add_theme_stylebox_override("focus", make_stylebox(DANGER, TEXT_MAIN, 3, 18, 9, 4, 4))
		btn.add_theme_color_override("font_color", Color("#FCA5A5"))
		btn.add_theme_color_override("font_hover_color", TEXT_MAIN)
		btn.add_theme_color_override("font_pressed_color", TEXT_MAIN)
		btn.add_theme_color_override("font_focus_color", TEXT_MAIN)

static func style_state_button(btn: Button, bg: Color, hover_bg: Color, fg: Color, border: Color, border_w: int = 3, font_size: int = 15, weight: int = 800, radius: int = 4, shadow_px: int = 3) -> void:
	btn.add_theme_font_override("font", get_font(weight, 1))
	btn.add_theme_font_size_override("font_size", font_size)
	btn.add_theme_stylebox_override("normal", make_stylebox(bg, border, border_w, 12, 7, radius, shadow_px))
	btn.add_theme_stylebox_override("hover", make_stylebox(hover_bg, BG_DARKEST, maxi(2, border_w), 12, 7, radius, shadow_px))
	btn.add_theme_stylebox_override("pressed", make_stylebox(hover_bg.darkened(0.08), BG_DARKEST, maxi(2, border_w), 12, 7, radius, 1))
	btn.add_theme_stylebox_override("focus", make_stylebox(hover_bg, ACCENT_YELLOW, 2, 12, 7, radius, shadow_px))
	btn.add_theme_stylebox_override("disabled", make_stylebox(LOCKED_BG, BG_DARKEST, 2, 12, 7, radius, 0))
	btn.add_theme_color_override("font_color", fg)
	btn.add_theme_color_override("font_hover_color", fg)
	btn.add_theme_color_override("font_pressed_color", fg)
	btn.add_theme_color_override("font_focus_color", fg)
	btn.add_theme_color_override("font_disabled_color", LOCKED)

static func _get_slider_grabber_icon(fill_col: Color, sz: int = 26) -> ImageTexture:
	var key: String = "grabber_%d_%s" % [sz, fill_col.to_html()]
	if _icon_cache.has(key):
		return _icon_cache[key]
	var img := Image.create(sz, sz, false, Image.FORMAT_RGBA8)
	img.fill(Color(0, 0, 0, 0))
	for y in range(sz):
		for x in range(sz):
			var corner_cut: bool = (x < 2 or x >= sz - 2) and (y < 2 or y >= sz - 2)
			if corner_cut:
				continue
			var on_border: bool = (x < 3 or x >= sz - 3 or y < 3 or y >= sz - 3)
			img.set_pixel(x, y, BG_DARKEST if on_border else fill_col)
	var tex := ImageTexture.create_from_image(img)
	_icon_cache[key] = tex
	return tex

static func style_slider(slider: HSlider) -> void:
	var track := make_stylebox(BG_DARKEST, HAIRLINE_LIGHT, 2, 0, 9, 5, 0)
	var fill := make_stylebox(ACCENT_YELLOW, Color(0, 0, 0, 0), 0, 0, 9, 5, 0)
	var fill_hl := make_stylebox(ACCENT_YELLOW_HOVER, Color(0, 0, 0, 0), 0, 0, 9, 5, 0)
	slider.add_theme_stylebox_override("slider", track)
	slider.add_theme_stylebox_override("grabber_area", fill)
	slider.add_theme_stylebox_override("grabber_area_highlight", fill_hl)
	slider.add_theme_icon_override("grabber", _get_slider_grabber_icon(ESPRESSO_BTN, 32))
	slider.add_theme_icon_override("grabber_highlight", _get_slider_grabber_icon(ACCENT_YELLOW, 32))

## Draws crisp geometric corner brackets.
static func draw_cyan_corner_accents(ctrl: CanvasItem, rect: Rect2, accent: Color = ACCENT_YELLOW, arm: float = 20.0, width: float = 2.5) -> void:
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
			return Color("#E2D9C2")
		3:
			return Color("#DFD6BF")
		4:
			return Color("#E5DDC6")
		_:
			return BG_PARCHMENT

static func get_world_sandstone_top(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#E5DCC6")
		3:
			return Color("#E2D9C2")
		4:
			return Color("#E8E0CB")
		_:
			return BG_SANDSTONE_TOP

static func get_world_sandstone_bot(world_num: int) -> Color:
	match world_num:
		2:
			return Color("#DED5BE")
		3:
			return Color("#DBD2BA")
		4:
			return Color("#E0D7C0")
		_:
			return BG_SANDSTONE_BOT

## Level Devil Warm Parchment Stage Backdrop:
## Crisp Warm Parchment (#E6DEC8) canvas with subtle ink blueprint grid
## and solid Deep Ink (#16141A) top & bottom cinema chrome rails.
static func draw_golden_blueprint_backdrop(
	ctrl: CanvasItem,
	rect: Rect2,
	top_bar_h: float = 20.0,
	bot_bar_h: float = 40.0
) -> void:
	var vp: Vector2 = rect.size
	if vp.x <= 1.0 or vp.y <= 1.0:
		return
	var x0: float = rect.position.x
	var y0: float = rect.position.y
	var x1: float = rect.end.x
	var y1: float = rect.end.y

	# 1. Warm Parchment Canvas
	var pts := PackedVector2Array([
		Vector2(x0, y0), Vector2(x1, y0), Vector2(x1, y1), Vector2(x0, y1)
	])
	ctrl.draw_polygon(pts, PackedColorArray([BG_BLUEPRINT_TOP, BG_BLUEPRINT_TOP, BG_BLUEPRINT_BOT, BG_BLUEPRINT_BOT]))

	# 2. Ultra-subtle Level Devil architectural parchment grid
	var cell: float = clampf(minf(vp.x, vp.y) * 0.045, 24.0, 38.0)
	var gx: float = x0 + fposmod(vp.x * 0.5, cell)
	while gx < x1:
		ctrl.draw_line(Vector2(gx, y0 + top_bar_h), Vector2(gx, y1 - bot_bar_h), BLUEPRINT_GRID, 1.0)
		gx += cell
	var gy: float = y0 + top_bar_h + fposmod((vp.y - top_bar_h - bot_bar_h) * 0.5, cell)
	while gy < y1 - bot_bar_h:
		ctrl.draw_line(Vector2(x0, gy), Vector2(x1, gy), BLUEPRINT_GRID, 1.0)
		gy += cell

	# 3. Top Deep Ink Frame Strip
	if top_bar_h > 4.0:
		ctrl.draw_rect(Rect2(x0, y0, vp.x, top_bar_h), BG_DARKEST)
		ctrl.draw_line(Vector2(x0, y0 + top_bar_h), Vector2(x1, y0 + top_bar_h), BG_DARKEST, 2.0)

	# 4. Bottom Deep Ink Status Strip
	if bot_bar_h > 4.0:
		var by: float = y1 - bot_bar_h
		ctrl.draw_rect(Rect2(x0, by, vp.x, bot_bar_h), BG_DARKEST)
		ctrl.draw_line(Vector2(x0, by), Vector2(x1, by), BG_DARKEST, 2.0)

## Draws the 20-segment discrete Level Devil Amber progress bar inside a Deep Ink trough.
static func draw_segmented_progress_bar(ctrl: CanvasItem, rect: Rect2, filled: int, total: int = 20) -> void:
	var n: int = maxi(1, total)
	var done: int = clampi(filled, 0, n)
	var sb := _get_cached_sb("seg_bar_trough")
	sb.bg_color = BG_PRIMARY
	sb.border_color = Color(0.957, 0.722, 0.161, 0.78)
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(3)
	sb.shadow_size = 0
	ctrl.draw_style_box(sb, rect)

	var pad: float = 3.0
	var inner_w: float = maxf(10.0, rect.size.x - pad * 2.0)
	var inner_h: float = maxf(4.0, rect.size.y - pad * 2.0)
	var gap: float = 2.0 if inner_w >= 140.0 else 1.5
	var seg_w: float = maxf(2.0, (inner_w - gap * float(n - 1)) / float(n))
	for i in range(n):
		var sx: float = rect.position.x + pad + float(i) * (seg_w + gap)
		var col: Color = ACCENT_YELLOW if i < done else Color("#363140")
		ctrl.draw_rect(Rect2(sx, rect.position.y + pad, seg_w, inner_h), col)

## Draws a dark charcoal backdrop when needed.
static func draw_modern_backdrop(ctrl: CanvasItem, rect: Rect2, _accent_center: Vector2 = Vector2(0.65, 0.45), _glow_alpha: float = 0.08) -> void:
	ctrl.draw_rect(rect, BG_PRIMARY)

## Draws flat Level Devil Warm Parchment gameplay chamber sky with subtle drafting grid.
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
	var cell: float = clampf(minf(rect.size.x, rect.size.y) * 0.068, 24.0, 44.0)
	var grid_col := Color(0.086, 0.078, 0.102, 0.045)
	var gx: float = rect.position.x + cell
	while gx < rect.end.x:
		ctrl.draw_line(Vector2(gx, rect.position.y), Vector2(gx, rect.end.y), grid_col, 1.0)
		gx += cell
	var gy: float = rect.position.y + cell
	while gy < rect.end.y:
		ctrl.draw_line(Vector2(rect.position.x, gy), Vector2(rect.end.x, gy), grid_col, 1.0)
		gy += cell

static func draw_level_devil_menu_backdrop(ctrl: CanvasItem, rect: Rect2, floor_h: float = 72.0, world_num: int = 1) -> void:
	draw_chamber_amber_backdrop(ctrl, rect, world_num)
	var wall_col := BG_DARKEST
	var vp: Vector2 = rect.size
	var ceil_h: float = clampf(vp.y * 0.042, 18.0, 34.0)
	var side_w: float = clampf(vp.x * 0.024, 14.0, 34.0)
	var fl_h: float = maxf(48.0, floor_h)

	ctrl.draw_rect(Rect2(rect.position.x, rect.position.y, vp.x, ceil_h), wall_col)
	ctrl.draw_rect(Rect2(rect.position.x, rect.position.y, side_w, vp.y), wall_col)
	ctrl.draw_rect(Rect2(rect.end.x - side_w, rect.position.y, side_w, vp.y), wall_col)
	var fl_y: float = rect.end.y - fl_h
	ctrl.draw_rect(Rect2(rect.position.x, fl_y, vp.x, fl_h), wall_col)

static func draw_blueprint_grid(ctrl: CanvasItem, rect: Rect2, is_dark: bool = false, world_num: int = 1, _cell_px: float = 32.0) -> void:
	if is_dark:
		draw_modern_backdrop(ctrl, rect)
	else:
		draw_chamber_amber_backdrop(ctrl, rect, world_num)

## Draws crisp diagonal -45deg amber/ink hazard stripes.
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

## Draws a crisp Level Devil padlock icon.
static func draw_padlock_icon(ctrl: CanvasItem, center: Vector2, sz: float, col: Color = TEXT_INK) -> void:
	var s: float = maxf(10.0, sz)
	var bw: float = s * 0.78
	var bh: float = s * 0.52
	var body_r := Rect2(center.x - bw * 0.5, center.y - bh * 0.15, bw, bh)
	var sh_r: float = bw * 0.30
	var sh_c := Vector2(center.x, body_r.position.y)
	ctrl.draw_arc(sh_c, sh_r, PI, TAU, 16, col, maxf(2.0, s * 0.12), true)
	ctrl.draw_line(Vector2(sh_c.x - sh_r, sh_c.y), Vector2(sh_c.x - sh_r, body_r.position.y + 2.0), col, maxf(2.0, s * 0.12))
	ctrl.draw_line(Vector2(sh_c.x + sh_r, sh_c.y), Vector2(sh_c.x + sh_r, body_r.position.y + 2.0), col, maxf(2.0, s * 0.12))
	var sb := _get_cached_sb("padlock")
	sb.bg_color = col
	sb.border_color = col
	sb.set_border_width_all(1)
	sb.set_corner_radius_all(maxi(2, int(roundf(s * 0.08))))
	ctrl.draw_style_box(sb, body_r)
	var kh_c := Vector2(center.x, body_r.position.y + bh * 0.44)
	ctrl.draw_circle(kh_c, maxf(1.8, s * 0.085), BG_PARCHMENT)
	ctrl.draw_rect(Rect2(kh_c.x - maxf(1.0, s * 0.04), kh_c.y, maxf(2.0, s * 0.08), bh * 0.32), BG_PARCHMENT)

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

## Draws the Level Devil fractured portal emblem (used on Loading Screen).
static func draw_broken_corner_portal(ctrl: CanvasItem, rect: Rect2, anim_time: float = 0.0, accent: Color = ACCENT_CRIMSON) -> void:
	var x: float = rect.position.x
	var y: float = rect.position.y
	var w: float = rect.size.x
	var h: float = rect.size.y
	var t: float = maxf(4.0, minf(w, h) * 0.14)
	var gap: float = minf(w, h) * 0.24

	ctrl.draw_rect(Rect2(x + t, y + t, w - t * 2.0, h - t * 2.0), BG_PARCHMENT)
	ctrl.draw_rect(Rect2(x, y, t, h), BG_DARKEST)
	ctrl.draw_rect(Rect2(x, y + h - t, w, t), BG_DARKEST)
	ctrl.draw_rect(Rect2(x, y, w - gap - t * 0.6, t), BG_DARKEST)
	ctrl.draw_rect(Rect2(x + w - t, y + gap + t * 0.6, t, h - gap - t * 0.6), BG_DARKEST)

	var drift: float = sin(anim_time * 3.4) * (t * 0.28)
	var sx: float = x + w - gap * 0.72 + drift
	var sy: float = y - t * 0.30 - drift
	ctrl.draw_rect(Rect2(sx, sy, gap * 0.78, t * 0.92), accent)
	ctrl.draw_rect(Rect2(sx + gap * 0.78 - t * 0.92, sy, t * 0.92, gap * 0.78), accent)
	# Inner Amber portal core
	ctrl.draw_rect(Rect2(x + w * 0.34, y + h * 0.30, w * 0.32, h * 0.48), ACCENT_YELLOW)
	ctrl.draw_rect(Rect2(x + w * 0.34, y + h * 0.30, w * 0.32, h * 0.48), BG_DARKEST, false, 2.0)

## Draws the bold Level Devil fractured UNSTABLE wordmark on Warm Parchment (#E6DEC8):
## Deep Ink UNST + Crimson/Amber fractured A + Deep Ink BLE, leaping runner, and crisp tagline.
static func draw_architectural_logo(ctrl: CanvasItem, rect: Rect2, anim_time: float = 0.0) -> void:
	var w: float = rect.size.x
	var h: float = rect.size.y
	if w <= 20.0 or h <= 20.0:
		return
	var s: float = minf(w / 390.0, h / 140.0)
	var ox: float = rect.position.x + (w - 390.0 * s) * 0.5
	var oy: float = rect.position.y + (h - 140.0 * s) * 0.5

	# Pixel hazard bar + leaping Deep Ink runner with Crimson scarf above the fractured 'A'
	var hop: float = absf(sin(anim_time * 3.4)) * 4.5 * s
	var haz_r := Rect2(ox + 230.0 * s, oy + 26.0 * s, 56.0 * s, 9.0 * s)
	draw_hazard_stripes(ctrl, haz_r, maxf(4.0, 5.5 * s))
	ctrl.draw_rect(haz_r, BG_DARKEST, false, maxf(1.5, 2.0 * s))

	var rx: float = ox + 246.0 * s
	var ry: float = oy + 5.0 * s - hop
	var p: float = maxf(2.0, 3.2 * s)
	ctrl.draw_rect(Rect2(rx + p * 1.4, ry, p * 2.2, p * 2.2), BG_DARKEST)
	ctrl.draw_rect(Rect2(rx + p * 0.8, ry + p * 2.2, p * 2.4, p * 2.6), BG_DARKEST)
	ctrl.draw_rect(Rect2(rx - p * 0.8, ry + p * 2.2, p * 2.0, p * 1.1), ACCENT_CRIMSON)
	ctrl.draw_rect(Rect2(rx + p * 3.1, ry + p * 2.0, p * 1.6, p * 1.1), BG_DARKEST)
	ctrl.draw_rect(Rect2(rx - p * 0.2, ry + p * 4.7, p * 1.4, p * 1.8), BG_DARKEST)
	ctrl.draw_rect(Rect2(rx + p * 2.8, ry + p * 4.5, p * 1.7, p * 1.5), BG_DARKEST)

	var fnt: Font = font_display()
	var fs: int = maxi(30, int(roundf(60.0 * s)))
	var w_unst: float = fnt.get_string_size("UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w_a: float = fnt.get_string_size("A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var w_ble: float = fnt.get_string_size("BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs).x
	var total_w: float = w_unst + w_a + w_ble
	var tx: float = ox + (390.0 * s - total_w) * 0.5
	var base_y: float = oy + 93.0 * s

	# Hard offset warm amber/stone shadow + Deep Ink UNST / BLE + Signal Crimson fractured A
	var sh_off := Vector2(maxf(2.0, 3.0 * s), maxf(2.5, 4.0 * s))
	ctrl.draw_string(fnt, Vector2(tx, base_y) + sh_off, "UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color("#B4AC96"))
	ctrl.draw_string(fnt, Vector2(tx + w_unst, base_y) + sh_off, "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, BG_DARKEST)
	ctrl.draw_string(fnt, Vector2(tx + w_unst + w_a, base_y) + sh_off, "BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, Color("#B4AC96"))

	ctrl.draw_string(fnt, Vector2(tx, base_y), "UNST", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, TEXT_INK)
	ctrl.draw_string_outline(fnt, Vector2(tx + w_unst, base_y), "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, maxi(3, int(roundf(5.0 * s))), BG_DARKEST)
	ctrl.draw_string(fnt, Vector2(tx + w_unst, base_y), "A", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, ACCENT_CRIMSON)
	ctrl.draw_string(fnt, Vector2(tx + w_unst + w_a, base_y), "BLE", HORIZONTAL_ALIGNMENT_LEFT, -1, fs, TEXT_INK)

	# Fracture crack slicing across the Crimson A
	var crack_x: float = tx + w_unst + w_a * 0.44
	ctrl.draw_polyline(PackedVector2Array([
		Vector2(crack_x - 4.0 * s, base_y - 36.0 * s),
		Vector2(crack_x + 3.0 * s, base_y - 19.0 * s),
		Vector2(crack_x - 2.0 * s, base_y - 6.0 * s),
		Vector2(crack_x + 5.0 * s, base_y + 2.0 * s)
	]), BG_PARCHMENT, maxf(1.8, 2.5 * s))

	# Heavy underline bar: Deep Ink + Signal Amber accent + Signal Crimson tail
	var bar_y: float = base_y + 7.0 * s
	ctrl.draw_rect(Rect2(tx, bar_y, w_unst + w_a * 0.25, maxf(4.0, 6.0 * s)), BG_DARKEST)
	ctrl.draw_rect(Rect2(tx + w_unst + w_a * 0.34, bar_y, w_a * 0.62, maxf(4.0, 6.0 * s)), ACCENT_YELLOW)
	ctrl.draw_rect(Rect2(tx + w_unst + w_a + 4.0 * s, bar_y + 1.0 * s, w_ble - 4.0 * s, maxf(3.0, 4.0 * s)), ACCENT_CRIMSON)

	# Tagline in crisp Deep Ink
	var tag_fs: int = maxi(12, int(roundf(15.0 * s)))
	ctrl.draw_string(get_font(900, 4), Vector2(ox, oy + 128.0 * s), "A ROOM THAT LIES", HORIZONTAL_ALIGNMENT_CENTER, 390.0 * s, tag_fs, TEXT_INK)

## Draws clean geometric vertical Deep Ink shutter wipe with Signal Amber edge.
static func draw_shutter_wipe(ctrl: CanvasItem, vp: Vector2, progress: float, closing: bool, stage_label: String = "") -> void:
	var p: float = clampf(progress, 0.0, 1.0)
	var cols: int = 6
	var col_w: float = vp.x / float(cols)
	var edge_h: float = maxf(4.0, vp.y * 0.007)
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
			sb.bg_color = Color(BG_PRIMARY.r, BG_PRIMARY.g, BG_PRIMARY.b, badge_alpha)
			sb.border_color = Color(ACCENT_YELLOW.r, ACCENT_YELLOW.g, ACCENT_YELLOW.b, badge_alpha)
			sb.set_border_width_all(3)
			sb.set_corner_radius_all(4)
			sb.shadow_color = Color(0.086, 0.078, 0.102, 0.65 * badge_alpha)
			sb.shadow_size = 2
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
	elif kind == "restart":
		var cx: float = fsz * 0.5
		var cy: float = fsz * 0.52
		var r_out: float = fsz * 0.39
		var r_in: float = fsz * 0.24
		for y in range(sz):
			for x in range(sz):
				var dx: float = float(x) + 0.5 - cx
				var dy: float = float(y) + 0.5 - cy
				var d: float = sqrt(dx * dx + dy * dy)
				var ang: float = atan2(dy, dx)
				if d >= r_in and d <= r_out and not (ang > -1.35 and ang < -0.25):
					img.set_pixel(x, y, col)
		# Crisp top-right arrowhead
		_fill_img_rect(img, fsz * 0.56, fsz * 0.12, fsz * 0.24, fsz * 0.12, col)
		_fill_img_rect(img, fsz * 0.68, fsz * 0.12, fsz * 0.12, fsz * 0.24, col)
	elif kind == "controls":
		# Crisp arcade gamepad silhouette (outer body + D-pad + action dots)
		_fill_img_rect(img, fsz * 0.10, fsz * 0.28, fsz * 0.80, fsz * 0.44, col)
		var hole := Color(0, 0, 0, 0)
		_fill_img_rect(img, fsz * 0.24, fsz * 0.38, fsz * 0.08, fsz * 0.24, hole)
		_fill_img_rect(img, fsz * 0.16, fsz * 0.46, fsz * 0.24, fsz * 0.08, hole)
		_fill_img_rect(img, fsz * 0.62, fsz * 0.40, fsz * 0.10, fsz * 0.10, hole)
		_fill_img_rect(img, fsz * 0.72, fsz * 0.50, fsz * 0.10, fsz * 0.10, hole)
	elif kind == "menu":
		# Crisp 3-bar home/lobby house silhouette
		var cx: float = fsz * 0.5
		for y in range(int(roundf(fsz * 0.14)), int(roundf(fsz * 0.50))):
			var frac: float = (float(y) - fsz * 0.14) / maxf(1.0, fsz * 0.36)
			var half_w: float = fsz * (0.06 + 0.38 * frac)
			_fill_img_rect(img, cx - half_w, float(y), half_w * 2.0, 1.0, col)
		_fill_img_rect(img, fsz * 0.22, fsz * 0.48, fsz * 0.56, fsz * 0.38, col)
		_fill_img_rect(img, fsz * 0.42, fsz * 0.60, fsz * 0.16, fsz * 0.26, Color(0, 0, 0, 0))
	elif kind == "exit":
		# Crisp doorway frame + outward arrow
		var t: float = maxf(2.0, fsz * 0.11)
		_fill_img_rect(img, fsz * 0.14, fsz * 0.16, t, fsz * 0.68, col)
		_fill_img_rect(img, fsz * 0.14, fsz * 0.16, fsz * 0.38, t, col)
		_fill_img_rect(img, fsz * 0.14, fsz * 0.84 - t, fsz * 0.38, t, col)
		_fill_img_rect(img, fsz * 0.38, fsz * 0.50 - t * 0.5, fsz * 0.44, t, col)
		for y in range(sz):
			var dy: float = absf(float(y) + 0.5 - fsz * 0.5)
			if dy <= fsz * 0.24:
				var x_tip: float = fsz * 0.84 - dy * 0.9
				_fill_img_rect(img, x_tip - t * 0.9, float(y), t, 1.0, col)
	elif kind == "sound_on" or kind == "sound_off":
		# Crisp speaker cone + sound waves (or X slash when muted)
		_fill_img_rect(img, fsz * 0.12, fsz * 0.36, fsz * 0.18, fsz * 0.28, col)
		for y in range(int(roundf(fsz * 0.20)), int(roundf(fsz * 0.80))):
			var ny: float = absf((float(y) + 0.5) / fsz - 0.5)
			var w_cone: float = maxf(0.0, (0.30 - ny) / 0.30) * fsz * 0.22
			_fill_img_rect(img, fsz * 0.48 - w_cone, float(y), w_cone + fsz * 0.04, 1.0, col)
		if kind == "sound_on":
			var cx_w: float = fsz * 0.54
			var cy_w: float = fsz * 0.50
			for y in range(sz):
				for x in range(int(roundf(fsz * 0.58)), sz):
					var dx: float = float(x) + 0.5 - cx_w
					var dy: float = float(y) + 0.5 - cy_w
					var d: float = sqrt(dx * dx + dy * dy)
					if absf(dy) <= dx * 1.15:
						if absf(d - fsz * 0.18) <= maxf(1.2, fsz * 0.055) or absf(d - fsz * 0.32) <= maxf(1.2, fsz * 0.055):
							img.set_pixel(x, y, col)
		else:
			var t_x: float = maxf(2.0, fsz * 0.10)
			for i in range(int(roundf(fsz * 0.26))):
				var fx: float = fsz * 0.62 + float(i)
				var fy1: float = fsz * 0.37 + float(i)
				var fy2: float = fsz * 0.63 - float(i)
				_fill_img_rect(img, fx, fy1, t_x * 0.85, t_x * 0.85, col)
				_fill_img_rect(img, fx, fy2, t_x * 0.85, t_x * 0.85, col)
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
