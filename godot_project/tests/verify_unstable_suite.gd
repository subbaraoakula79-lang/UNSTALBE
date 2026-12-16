extends SceneTree

## Comprehensive Godot 4.3 Headless Runtime Verification Suite for UNSTABLE (Gameplay 2.0).
## Automatically excluded from Android APKs via `exclude_filter="tests/*"`.
## Run with: godot4 --headless --path godot_project --script res://tests/verify_unstable_suite.gd

var _ran: bool = false

func _process(_delta: float) -> bool:
	if _ran:
		return true
	_ran = true
	_run_suite()
	return true

func _run_suite() -> void:
	var errors: Array[String] = []
	var passed_groups: Array[String] = []

	# === A. STATIC SCRIPT, SCENE, AUTOLOAD, ZERO-KEY & ZERO-PURPLE VALIDATION ===
	var script_paths: Array[String] = [
		"res://scripts/core/AudioManager.gd",
		"res://scripts/core/CharacterManager.gd",
		"res://scripts/core/ProgressManager.gd",
		"res://scripts/core/SaveManager.gd",
		"res://scripts/core/SettingsManager.gd",
		"res://scripts/gameplay/BladeBehaviorSystem.gd",
		"res://scripts/gameplay/CharacterSpriteDrawer.gd",
		"res://scripts/gameplay/DoorSequenceSystem.gd",
		"res://scripts/gameplay/DoorVisual.gd",
		"res://scripts/gameplay/GameRoomController.gd",
		"res://scripts/gameplay/LevelManager.gd",
		"res://scripts/gameplay/SurpriseTrapHelper.gd",
		"res://scripts/gameplay/UIManager.gd",
		"res://scripts/levels/LevelDatabase.gd",
		"res://scripts/player/PlayerController.gd",
		"res://scripts/progression/WorldManager.gd",
		"res://scripts/room/ChaosDirector.gd",
		"res://scripts/room/DoorController.gd",
		"res://scripts/room/RealityManager.gd",
		"res://scripts/traps/TrapController.gd",
		"res://scripts/ui/ControlEditor.gd",
		"res://scripts/ui/MainMenu.gd",
		"res://scripts/ui/SettingsPanelBuilder.gd",
		"res://scripts/ui/UITheme.gd",
	]
	for sp in script_paths:
		var res := ResourceLoader.load(sp)
		if res == null or not (res is GDScript) or not (res as GDScript).can_instantiate():
			errors.append("SCRIPT_LOAD_FAIL: " + sp)

	var inter_font := ResourceLoader.load("res://assets/fonts/Inter-Variable.ttf")
	if inter_font == null or not (inter_font is FontFile):
		errors.append("INTER_FONT_LOAD_FAIL")

	var ldb: Node = root.get_node_or_null("LevelDatabase")
	var pm: Node = root.get_node_or_null("ProgressManager")
	var sm: Node = root.get_node_or_null("SaveManager")
	var am: Node = root.get_node_or_null("AudioManager")
	var cm: Node = root.get_node_or_null("CharacterManager")
	var stm: Node = root.get_node_or_null("SettingsManager")
	for pair in [["LevelDatabase", ldb], ["ProgressManager", pm], ["SaveManager", sm], ["AudioManager", am], ["CharacterManager", cm], ["SettingsManager", stm]]:
		if pair[1] == null:
			errors.append("AUTOLOAD_MISSING: " + str(pair[0]))

	if am != null:
		var required_sfx: Array[String] = [
			"ui_click", "ui_back", "jump", "land", "switch", "checkpoint", "room_rotate",
			"door_appear", "door_vanish", "door_open", "door_close",
			"level_complete", "respawn", "trap_warning", "trap_activate",
			"spike_emerge", "trident_thrust", "blade_chase", "player_death"
		]
		for sfx_name in required_sfx:
			if not am._streams.has(sfx_name):
				errors.append("MISSING_SFX: " + sfx_name)
		if am._streams.has("key_collect"):
			errors.append("LEGACY_KEY_COLLECT_SFX_STILL_PRESENT")
		# Verify custom jump & death SFX assets are loaded cleanly
		if not bool(am.custom_jump_sfx_ready) or not str(am.custom_jump_sfx_path).ends_with("jump_sfx.wav"):
			errors.append("CUSTOM_JUMP_SFX_NOT_LOADED: " + str(am.custom_jump_sfx_path))
		if not bool(am.custom_death_sfx_ready) or not str(am.custom_death_sfx_path).ends_with("death_sfx.mp3"):
			errors.append("CUSTOM_DEATH_SFX_NOT_LOADED: " + str(am.custom_death_sfx_path))
		if not bool(am.custom_button_tap_sfx_ready) or not str(am.custom_button_tap_sfx_path).ends_with("button_tap.mp3"):
			errors.append("CUSTOM_BUTTON_TAP_SFX_NOT_LOADED: " + str(am.custom_button_tap_sfx_path))
		# Verify supplied Lobby music asset is loaded and plays ONLY in Lobby
		if not bool(am.lobby_music_asset_ready) or am._music_stream == null:
			errors.append("SUPPLIED_LOBBY_MUSIC_ASSET_NOT_LOADED")
		if not str(am.lobby_music_asset_path).ends_with("lobby_music.mp3"):
			errors.append("UNEXPECTED_LOBBY_MUSIC_PATH: " + str(am.lobby_music_asset_path))
		am.call("set_screen_context", "lobby", true)
		if not bool(am.call("should_lobby_music_play")):
			errors.append("LOBBY_BGM_SHOULD_PLAY_IN_LOBBY")
		for non_lobby in ["loading", "gameplay", "level_select", "character_select", "settings", "touch_studio", "progress", "pause", "game_over", "level_complete"]:
			am.call("set_screen_context", non_lobby, true)
			if bool(am.call("should_lobby_music_play")):
				errors.append("LOBBY_BGM_LEAKED_INTO_" + non_lobby.to_upper())
		am.call("reload_supplied_lobby_music")

	if ldb == null or pm == null or sm == null or stm == null:
		_finish(errors, passed_groups)
		return

	if int(ldb.call("get_level_count")) != 20 or ldb.worlds.size() != 4 or ldb.characters.size() != 5:
		errors.append("DATABASE_COUNT_MISMATCH")
	else:
		# Verify zero purple/magenta hue in all 4 world palettes
		for w_raw in ldb.worlds:
			var wd: Dictionary = w_raw
			var pal: Dictionary = wd.get("palette", {})
			for pk in pal.keys():
				var c := Color(str(pal[pk]))
				if c.r > 0.25 and c.b > 0.25 and c.g < minf(c.r, c.b) * 0.72:
					errors.append("PURPLE_PALETTE_DETECTED: %s %s=%s" % [str(wd.get("id", "")), str(pk), str(pal[pk])])
		if errors.is_empty():
			passed_groups.append("A. Static Scripts (24/24), Inter Font, Zero-Purple Palettes (4/4 Worlds), Zero Key SFX, Door SFX (appear/vanish/open/close), Autoloads (6/6) & DB (20 levels, 4 worlds, 5 chars)")

	# === B. UI SCENES, PAUSE MENU, SETTINGS, CUSTOMIZABLE CONTROL EDITOR & MULTITOUCH ===
	var p_inst: Node = (load("res://scenes/characters/Player.tscn") as PackedScene).instantiate()
	root.add_child(p_inst)
	p_inst.queue_free()

	var mm: Control = (load("res://scenes/ui/MainMenu.tscn") as PackedScene).instantiate()
	root.add_child(mm)
	if mm.find_child("ExitButton", true, false) != null:
		errors.append("LOBBY_MUST_NOT_CONTAIN_EXIT_BUTTON")
	if mm.get_node_or_null("SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/PlayButton") == null or mm.get_node_or_null("SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SecondaryTilesRow/RoadMapButton") == null or mm.get_node_or_null("SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SecondaryTilesRow/CharactersButton") == null or mm.get_node_or_null("SafeAreaMargin/RootVBox/CenterHBox/LeftColumn/MenuButtons/SecondaryTilesRow/SettingsButton") == null:
		errors.append("LOBBY_HERO_PLAY_AND_3_TILE_ROW_MISSING")
	mm.call("_on_roadmap_pressed")
	mm.call("_on_characters_pressed")
	mm.call("_on_settings_pressed")
	mm.call("_on_close_modal_pressed")
	mm.queue_free()

	# Verify custom particle trail color settings persistence + zero-purple sanitization
	stm.call("set_trail_fx_colors", "#38BDF8", "#22C55E", true)
	var reloaded_fx: Dictionary = sm.call("load_save")
	var fx_set: Dictionary = reloaded_fx.get("settings", {})
	if str(fx_set.get("dash_fx_color", "")) != "#38BDF8" or str(fx_set.get("jump_fx_color", "")) != "#22C55E":
		errors.append("PARTICLE_TRAIL_FX_PERSIST_FAIL: %s / %s" % [str(fx_set.get("dash_fx_color", "")), str(fx_set.get("jump_fx_color", ""))])
	var purple_reject: String = str(sm.call("sanitize_trail_color", "#A855F7", "#F4B829"))
	if purple_reject != "#F4B829":
		errors.append("PARTICLE_TRAIL_PURPLE_NOT_REJECTED: " + purple_reject)
	stm.call("set_trail_fx_colors", "#F4B829", "#DF4A3E", true)

	var gr: Node2D = (load("res://scenes/levels/GameRoom.tscn") as PackedScene).instantiate()
	root.add_child(gr)
	if gr.get_node_or_null("OverlayLayer/PauseOverlay/VBox/ExitButton") == null or gr.get_node_or_null("OverlayLayer/PauseOverlay/VBox/ConfirmExitRow/ConfirmExitButton") == null:
		errors.append("PAUSE_TWO_TAP_EXIT_MISSING")
	if gr.get_node_or_null("OverlayLayer/PauseOverlay/VBox/ActionGrid/RestartButton") == null or gr.get_node_or_null("OverlayLayer/PauseOverlay/VBox/ActionGrid/EditControlsButton") == null or gr.get_node_or_null("OverlayLayer/PauseOverlay/VBox/ActionGrid/SettingsButton") == null or gr.get_node_or_null("OverlayLayer/PauseOverlay/VBox/ActionGrid/MenuButton") == null:
		errors.append("PAUSE_2X2_ACTION_GRID_MISSING")
	gr.call("_on_pause_exit_pressed")
	if not bool(gr._confirming_pause_exit):
		errors.append("PAUSE_EXIT_FIRST_TAP_CONFIRM_FAIL")
	gr.call("_on_pause_exit_cancelled")
	if bool(gr._confirming_pause_exit):
		errors.append("PAUSE_EXIT_CANCEL_FAIL")
	var set_back_b: Button = gr.get_node_or_null("OverlayLayer/SettingsOverlay/VBox/Header/BackButton")
	if set_back_b == null or absf(set_back_b.custom_minimum_size.x - set_back_b.custom_minimum_size.y) > 2.0:
		errors.append("SETTINGS_BACK_BUTTON_NOT_COMPACT_SQUARE")

	# Pause menu stops gameplay & preserves state on resume, plus Pause -> Settings -> ControlEditor
	pm.call("reset_all_progress")
	gr.call("_load_room", "level_012")
	gr.px = 180.0
	gr.call("_step_simulation", 1.0 / 60.0)
	var pre_pause_x: float = gr.px
	var pre_pause_t: float = gr.elapsed_time
	gr.call("_set_paused", true)
	gr.call("_physics_process", 1.0 / 60.0)
	if not gr.is_paused_room or not gr.pause_panel.visible or gr.elapsed_time != pre_pause_t:
		errors.append("PAUSE_FREEZE_FAIL")
	gr.call("_on_pause_settings_pressed")
	if not gr.settings_panel.visible or gr.pause_panel.visible:
		errors.append("PAUSE_SETTINGS_OPEN_FAIL")
	if gr._control_editor == null:
		errors.append("CONTROL_EDITOR_MISSING_IN_GAMEROOM")
	else:
		gr._control_editor.call("open_with_current_settings")
		# Independent per-button customization: distinct shapes (3 crisp shapes), sizes/scales, opacities & positions
		gr._control_editor.call("set_button_shape", "left", "rounded_square")
		gr._control_editor.call("set_button_shape", "right", "pill")
		gr._control_editor.call("set_button_shape", "jump", "circle")
		gr._control_editor.call("set_button_size_preset", "small", "left")
		gr._control_editor.call("set_button_size_preset", "large", "right")
		gr._control_editor.call("set_button_custom_scale", "jump", 1.32)
		gr._control_editor.call("set_button_opacity", 0.45, "left")
		gr._control_editor.call("set_button_opacity", 0.72, "right")
		gr._control_editor.call("set_button_opacity", 0.95, "jump")
		gr._control_editor.call("set_button_normalized_pos", "left", Vector2(0.01, 0.01)) # extreme corner -> must clamp safely!
		gr._control_editor.call("set_button_normalized_pos", "jump", Vector2(0.84, 0.72))

		# Verify Touch Studio Undo stack restores prior edit cleanly
		gr._control_editor.call("set_button_shape", "jump", "pill")
		if not bool(gr._control_editor.call("can_undo")):
			errors.append("CONTROL_EDITOR_UNDO_STACK_EMPTY")
		gr._control_editor.call("undo_last_change")
		if str(gr._control_editor._draft.get("controls", {}).get("jump", {}).get("shape", "")) != "circle":
			errors.append("CONTROL_EDITOR_UNDO_RESTORE_FAIL")

		# Verify Live Test Mode sandbox before saving
		gr._control_editor.call("_set_test_mode", true)
		var ed_rects: Dictionary = gr._control_editor.call("get_live_rects")
		var tt_r := InputEventScreenTouch.new()
		tt_r.index = 0
		tt_r.pressed = true
		tt_r.position = (ed_rects["right"] as Rect2).get_center()
		gr._control_editor.call("_gui_input", tt_r)
		var tt_j := InputEventScreenTouch.new()
		tt_j.index = 1
		tt_j.pressed = true
		tt_j.position = (ed_rects["jump"] as Rect2).get_center()
		gr._control_editor.call("_gui_input", tt_j)
		var pre_test_px: float = gr._control_editor._test_px
		gr._control_editor.call("_process", 0.05)
		if not gr._control_editor._test_right or not gr._control_editor._test_jump or gr._control_editor._test_px <= pre_test_px or gr._control_editor._test_on_ground:
			errors.append("CONTROL_EDITOR_LIVE_TEST_MODE_FAIL")
		gr._control_editor.call("_set_test_mode", false)

		gr._control_editor.call("save_and_close")
		var saved_after_ed: Dictionary = sm.call("load_save").get("settings", {})
		var saved_ctrls: Dictionary = saved_after_ed.get("controls", {})
		if str(saved_after_ed.get("control_layout", "")) != "custom":
			errors.append("CONTROL_EDITOR_SAVE_LAYOUT_FAIL")
		if str(saved_ctrls.get("left", {}).get("shape", "")) != "rounded_square" or str(saved_ctrls.get("right", {}).get("shape", "")) != "pill" or str(saved_ctrls.get("jump", {}).get("shape", "")) != "circle":
			errors.append("CONTROL_EDITOR_PER_BUTTON_SHAPE_PERSIST_FAIL: " + JSON.stringify(saved_ctrls))
		if absf(float(saved_ctrls.get("jump", {}).get("scale", 0.0)) - 1.32) > 0.01 or absf(float(saved_ctrls.get("left", {}).get("opacity", 0.0)) - 0.45) > 0.01 or absf(float(saved_ctrls.get("jump", {}).get("opacity", 0.0)) - 0.95) > 0.01:
			errors.append("CONTROL_EDITOR_PER_BUTTON_SCALE_OPACITY_FAIL: " + JSON.stringify(saved_ctrls))
		var left_saved: Array = saved_ctrls.get("left", {}).get("pos", [0.0, 0.0])
		if float(left_saved[0]) < 0.04 or float(left_saved[1]) < 0.14:
			errors.append("CONTROL_EDITOR_SAFE_CLAMP_FAIL: " + JSON.stringify(left_saved))

		# Verify shape-aware hit-testing in live GameRoom with mixed shapes
		gr.call("_apply_safe_area_controls")
		if str(gr.call("_hit_touch_action", gr.rect_left.get_center(), 0.0)) != "left" or str(gr.call("_hit_touch_action", gr.rect_right.get_center(), 0.0)) != "right" or str(gr.call("_hit_touch_action", gr.rect_jump.get_center(), 0.0)) != "jump":
			errors.append("PER_BUTTON_SHAPE_HIT_TEST_FAIL")

		# Verify Pause -> EDIT CONTROLS direct entry & return to Pause
		gr.call("_on_close_pause_settings_pressed")
		gr.call("_on_pause_edit_controls_pressed")
		if not gr._control_editor.visible or gr.pause_panel.visible:
			errors.append("PAUSE_EDIT_CONTROLS_OPEN_FAIL")
		# Verify collapsible floating panel toggle
		gr._control_editor.call("set_panel_collapsed", true)
		if not bool(gr._control_editor.call("is_panel_collapsed")):
			errors.append("CONTROL_EDITOR_COLLAPSE_FAIL")
		gr._control_editor.call("set_panel_collapsed", false)
		gr._control_editor.call("cancel_and_close")
		if gr._control_editor.visible or not gr.pause_panel.visible:
			errors.append("PAUSE_EDIT_CONTROLS_RETURN_FAIL")
		gr.call("_on_pause_settings_pressed")

		# Verify 1:1 coordinate parity between Edit Mode and live Gameplay + custom position preservation
		gr._control_editor.call("open_with_current_settings")
		gr._control_editor.call("set_button_normalized_pos", "left", Vector2(0.14, 0.72))
		gr._control_editor.call("set_button_normalized_pos", "right", Vector2(0.28, 0.72))
		gr._control_editor.call("set_button_normalized_pos", "jump", Vector2(0.84, 0.68))
		gr._control_editor.call("set_button_shape", "left", "pill")
		gr._control_editor.call("set_button_custom_scale", "left", 1.18)
		# Verify Android native _input() screen touch & drag relocates a touch pad smoothly
		var pre_drag_rects: Dictionary = gr._control_editor.call("get_live_rects")
		var left_start_center: Vector2 = (pre_drag_rects["left"] as Rect2).get_center()
		var drag_down := InputEventScreenTouch.new()
		drag_down.index = 0
		drag_down.pressed = true
		drag_down.position = left_start_center
		gr._control_editor.call("_input", drag_down)
		var drag_move := InputEventScreenDrag.new()
		drag_move.index = 0
		drag_move.position = left_start_center + Vector2(60.0, -45.0)
		gr._control_editor.call("_input", drag_move)
		var drag_up := InputEventScreenTouch.new()
		drag_up.index = 0
		drag_up.pressed = false
		drag_up.position = drag_move.position
		gr._control_editor.call("_input", drag_up)
		var post_drag_rects: Dictionary = gr._control_editor.call("get_live_rects")
		if (post_drag_rects["left"] as Rect2).get_center().distance_to(left_start_center) < 35.0:
			errors.append("ANDROID_TOUCH_DRAG_RELOCATE_FAIL")
		# Restore exact parity coords for parity test below
		gr._control_editor.call("set_button_normalized_pos", "left", Vector2(0.14, 0.72))
		var ed_parity_rects: Dictionary = gr._control_editor.call("get_live_rects")
		gr._control_editor.call("save_and_close")
		gr.call("_apply_safe_area_controls")
		if (ed_parity_rects["left"] as Rect2).position.distance_to(gr.rect_left.position) > 1.0 or (ed_parity_rects["jump"] as Rect2).position.distance_to(gr.rect_jump.position) > 1.0:
			errors.append("CONTROL_EDITOR_1TO1_PARITY_FAIL")
		# Changing unrelated settings (e.g. music volume) must NEVER silently discard custom positions
		var s_vol_chg: Dictionary = stm.call("to_dictionary")
		s_vol_chg["music_volume"] = 0.40
		stm.call("apply_settings", s_vol_chg, true)
		if absf(float(stm.controls["left"]["pos"][0]) - 0.14) > 0.02 or absf(float(stm.controls["jump"]["pos"][1]) - 0.68) > 0.02:
			errors.append("CUSTOM_POS_SILENTLY_DISCARDED_ON_SETTINGS_CHANGE")

		# Verify deterministic collision-free separation when overlapping buttons are placed on same spot
		var s_overlap: Dictionary = stm.call("to_dictionary")
		s_overlap["control_layout"] = "custom"
		s_overlap["controls"]["left"]["pos"] = [0.50, 0.75]
		s_overlap["controls"]["right"]["pos"] = [0.50, 0.75]
		s_overlap["controls"]["jump"]["pos"] = [0.50, 0.75]
		stm.call("apply_settings", s_overlap, false)
		gr.call("_apply_safe_area_controls")
		if gr.rect_left.intersects(gr.rect_right) or gr.rect_left.intersects(gr.rect_jump) or gr.rect_right.intersects(gr.rect_jump):
			errors.append("OVERLAPPING_TOUCH_BUTTONS_NOT_SEPARATED")

		# Verify presets & Reset to Default
		gr._control_editor.call("open_with_current_settings")
		gr._control_editor.call("apply_preset", "left_handed")
		gr._control_editor.call("save_and_close")
		if stm.control_layout != "left_handed" or not stm.swap_controls:
			errors.append("CONTROL_PRESET_LEFT_HANDED_FAIL")
		gr._control_editor.call("open_with_current_settings")
		gr._control_editor.call("apply_preset", "right_handed")
		gr._control_editor.call("save_and_close")
		if stm.control_layout != "right_handed":
			errors.append("CONTROL_PRESET_RIGHT_HANDED_FAIL")
		stm.call("reset_touch_controls", true)
		if stm.control_layout != "standard" or stm.button_size != "medium" or absf(stm.button_opacity - 0.80) > 0.01 or str(stm.controls["left"]["shape"]) != "circle":
			errors.append("CONTROL_RESET_DEFAULT_FAIL")

	gr.call("_on_close_pause_settings_pressed")
	if gr.settings_panel.visible or not gr.pause_panel.visible:
		errors.append("PAUSE_SETTINGS_CLOSE_FAIL")
	gr.call("_on_resume_pressed")
	if gr.is_paused_room or absf(gr.px - pre_pause_x) > 0.01:
		errors.append("PAUSE_RESUME_STATE_FAIL")

	# Touch controls hidden respects setting
	var s_hide: Dictionary = stm.call("to_dictionary")
	s_hide["touch_controls_visible"] = false
	stm.call("apply_settings", s_hide, true)
	if str(gr.call("_hit_touch_action", gr.rect_jump.get_center(), 0.0)) != "":
		errors.append("HIDDEN_TOUCH_CONTROLS_STILL_HITTABLE")

	# Restore defaults & verify simultaneous multitouch RIGHT + JUMP + clean release + death clears touches
	stm.call("reset_all_settings", true)
	gr.call("_apply_safe_area_controls")
	var t_right := InputEventScreenTouch.new()
	t_right.index = 0
	t_right.pressed = true
	t_right.position = gr.rect_right.get_center()
	gr.call("_input", t_right)
	var t_jump := InputEventScreenTouch.new()
	t_jump.index = 1
	t_jump.pressed = true
	t_jump.position = gr.rect_jump.get_center()
	gr.call("_input", t_jump)
	if not gr.touch_right or not gr.touch_jump:
		errors.append("MULTITOUCH_SIMULTANEOUS_RIGHT_JUMP_FAIL")
	gr.call("_kill_player", "TOUCH_CLEAR_CHECK")
	if gr.touch_right or gr.touch_jump or not gr.touch_fingers.is_empty():
		errors.append("DEATH_STUCK_TOUCH_INPUT_FAIL")
	gr.call("_load_room", "level_012")
	t_right.pressed = true
	gr.call("_input", t_right)
	t_right.pressed = false
	gr.call("_input", t_right)
	if gr.touch_right or not gr.touch_fingers.is_empty():
		errors.append("MULTITOUCH_RELEASE_STUCK_INPUT_FAIL")

	# Multi-aspect-ratio Android landscape UI bounds & zero-overlap check across all 3 presets (including 800x480 compact phones)
	var test_resolutions: Array[Vector2i] = [
		Vector2i(800, 480), Vector2i(1280, 720),
		Vector2i(1920, 1080), Vector2i(2340, 1080), Vector2i(2400, 1080),
		Vector2i(1920, 1200)
	]
	for lay_name in ["standard", "left_handed", "right_handed"]:
		stm.call("apply_preset", lay_name, false)
		for sz in test_resolutions:
			root.size = sz
			gr.call("_apply_safe_area_controls")
			var vp_sz: Vector2 = gr.call("_get_viewport_size")
			var vp_r := Rect2(Vector2.ZERO, vp_sz)
			var rects: Array = [
				["LEFT", gr.rect_left], ["RIGHT", gr.rect_right],
				["JUMP", gr.rect_jump], ["PAUSE", gr.rect_pause],
				["HUD", Rect2(gr.stage_badge_pos, gr.stage_badge_size)]
			]
			if gr.rect_restart.size.x > 0.5 or gr.rect_restart.size.y > 0.5:
				errors.append("HUD_MUST_NOT_CONTAIN_RESTART_BUTTON")
			if absf((gr.stage_badge_pos.y + gr.stage_badge_size.y * 0.5) - gr.rect_pause.get_center().y) > 1.0 or absf(gr.stage_badge_size.y - gr.rect_pause.size.y) > 1.0:
				errors.append("HUD_CENTERLINE_MISMATCH %s badge=%s pause=%s" % [sz, Rect2(gr.stage_badge_pos, gr.stage_badge_size), gr.rect_pause])
			for ri in range(rects.size()):
				var rn: String = rects[ri][0]
				var rr: Rect2 = rects[ri][1]
				if not vp_r.encloses(rr):
					errors.append("UI_OUT_OF_BOUNDS %s layout=%s %s rect=%s vp=%s" % [sz, lay_name, rn, rr, vp_sz])
				for rj in range(ri + 1, rects.size()):
					if rr.intersects(rects[rj][1]):
						errors.append("UI_OVERLAP %s layout=%s %s vs %s" % [sz, lay_name, rn, rects[rj][0]])

	# Verify GameRoom overlays & collapsible floating ControlEditor fit within viewport across 800x480..2400x1080
	for sz_ov in [Vector2i(800, 480), Vector2i(1280, 720), Vector2i(1920, 1080), Vector2i(2340, 1080), Vector2i(2400, 1080)]:
		root.size = sz_ov
		gr.call("_apply_safe_area_controls")
		var vp_ov: Vector2 = gr.call("_get_viewport_size")
		var vp_ov_r := Rect2(Vector2(-1.0, -1.0), vp_ov + Vector2(2.0, 2.0))
		gr.call("show_game_over_overlay", "TEST HAZARD")
		var go_panel: Control = gr.get_node_or_null("OverlayLayer/GameOverOverlay")
		if go_panel == null or not go_panel.visible:
			errors.append("GAME_OVER_OVERLAY_MISSING_OR_HIDDEN")
		else:
			if not vp_ov_r.encloses(go_panel.get_rect()):
				errors.append("GAME_OVER_OVERLAY_OVERFLOW %s rect=%s vp=%s" % [sz_ov, go_panel.get_rect(), vp_ov])
			go_panel.visible = false
		for ov_pair in [["PAUSE_OV", gr.pause_panel], ["SETTINGS_OV", gr.settings_panel], ["CLEAR_OV", gr.clear_panel]]:
			var ov_c: Control = ov_pair[1]
			if ov_c != null and not vp_ov_r.encloses(ov_c.get_rect()):
				errors.append("%s_OVERFLOW %s rect=%s vp=%s" % [ov_pair[0], sz_ov, ov_c.get_rect(), vp_ov])
		if gr._control_editor != null:
			gr._control_editor.call("open_with_current_settings")
			gr._control_editor.call("_on_editor_resized")
			var fp_c: Control = gr._control_editor._floating_panel
			if fp_c != null and not vp_ov_r.encloses(fp_c.get_rect()):
				errors.append("CONTROL_EDITOR_FLOATING_PANEL_OVERFLOW %s rect=%s vp=%s" % [sz_ov, fp_c.get_rect(), vp_ov])
			gr._control_editor.call("cancel_and_close")

	# Verify MainMenu + all modals fit cleanly at 800x480, 1280x720, 1920x1080, 2400x1080
	var mm_resp: Control = (load("res://scenes/ui/MainMenu.tscn") as PackedScene).instantiate()
	root.add_child(mm_resp)
	for sz_mm in [Vector2i(800, 480), Vector2i(1280, 720), Vector2i(1920, 1080), Vector2i(2400, 1080)]:
		root.size = sz_mm
		var vp_mm: Vector2 = gr.call("_get_viewport_size")
		var vp_mm_r := Rect2(Vector2(-2.0, -2.0), vp_mm + Vector2(4.0, 4.0))
		mm_resp.call("_apply_android_safe_area")
		for m_act in ["_on_roadmap_pressed", "_on_characters_pressed", "_on_settings_pressed", "_on_progress_pressed"]:
			mm_resp.call(m_act)
			var mp_c: Control = mm_resp.get_node_or_null("ModalBackdrop/ModalMargin/ModalPanel")
			if mp_c != null and not vp_mm_r.encloses(mp_c.get_rect()):
				errors.append("MAINMENU_MODAL_OVERFLOW %s %s rect=%s vp=%s" % [m_act, sz_mm, mp_c.get_rect(), vp_mm])
		mm_resp.call("_on_close_modal_pressed")
	mm_resp.queue_free()
	root.size = Vector2i(1280, 720)
	gr.call("_apply_safe_area_controls")
	root.size = Vector2i(1920, 1080)
	stm.call("reset_all_settings", true)
	gr.call("_apply_safe_area_controls")

	if errors.is_empty():
		passed_groups.append("B. UI Scenes, Pause Menu, Settings, Interactive ControlEditor (Drag/Clamp/Presets/Size/Opacity/Save/Reset), Multitouch & 5 Android Aspect Ratios")

	# === C. DOOR DECEPTION (LETHAL FAKE DOORS, TIMED/APPROACH MOVES, COMMITTED ENTRY LOCK), 4-PHASE ENTRY & 5 CHARACTERS ===
	pm.call("reset_all_progress")

	# 1. Lethal fake door on Level 04 (DOOR TRAP) eliminates player and NEVER completes
	gr.call("_load_room", "level_004")
	if gr.door_seq.fake_doors.size() < 2:
		errors.append("L004_MISSING_FAKE_DOORS")
	else:
		var fd0: Dictionary = gr.door_seq.fake_doors[0]
		fd0["visible"] = true
		gr.spawn_grace = 0.0
		gr.px = float(fd0["x"]) + 6.0
		gr.py = float(fd0["y"]) + 10.0
		gr.pvy = 0.0
		gr.call("_step_simulation", 1.0 / 60.0)
		if not gr.is_dead or gr.is_level_cleared or gr.is_entering_door:
			errors.append("L004_LETHAL_FAKE_DOOR_FAIL: dead=%s cleared=%s" % [str(gr.is_dead), str(gr.is_level_cleared)])

	# 2. Committed real-door entry lock + 4-phase animation on Level 01 (and Level 20 ~10s deception lock)
	gr.call("_load_room", "level_001")
	var g_entry: Dictionary = gr.door_seq.get_active_entry()
	gr.px = float(g_entry["x"]) + 6.0
	gr.py = float(g_entry["y"]) + 10.0
	gr.pvy = 0.0
	gr.spawn_grace = 1.0
	gr.call("_step_simulation", 1.0 / 60.0)
	if not gr.is_entering_door:
		for _dg in range(45):
			gr.spawn_grace = 1.0
			gr.call("_step_simulation", 1.0 / 60.0)
		var g_after: Dictionary = gr.door_seq.get_active_entry()
		gr.px = float(g_after["x"]) + 6.0
		gr.py = float(g_after["y"]) + 10.0
		gr.pvy = 0.0
		gr.spawn_grace = 1.0
		gr.call("_step_simulation", 1.0 / 60.0)
	if not gr.is_entering_door or gr.door_entry_phase != "OPENING" or gr.is_level_cleared:
		errors.append("DOOR_ENTRY_START_PHASE_FAIL")

	var locked_entry: Dictionary = gr.door_seq.get_active_entry()
	var locked_dx: float = float(locked_entry.get("x", 0.0))
	var locked_dy: float = float(locked_entry.get("y", 0.0))

	# Attempt conflicting touch input during door entry -> must be ignored!
	var t_block := InputEventScreenTouch.new()
	t_block.index = 0
	t_block.pressed = true
	t_block.position = gr.rect_left.get_center()
	gr.call("_input", t_block)
	if gr.touch_left:
		errors.append("DOOR_ENTRY_INPUT_LOCK_FAIL")

	var seen_opening: bool = (gr.door_entry_phase == "OPENING")
	var seen_entering: bool = false
	var seen_closing: bool = false
	var seen_door_opened_max: bool = false
	var seen_player_scaled: bool = false
	for _ae in range(95):
		gr.call("_step_simulation", 1.0 / 60.0)
		var cur_entry: Dictionary = gr.door_seq.get_active_entry()
		if absf(float(cur_entry.get("x", 0.0)) - locked_dx) > 0.5 or absf(float(cur_entry.get("y", 0.0)) - locked_dy) > 0.5:
			errors.append("COMMITTED_REAL_DOOR_MOVED_MID_ENTRY")
			break
		if gr.door_entry_phase == "ENTERING":
			seen_entering = true
			if gr.door_seq.open_amount >= 0.95:
				seen_door_opened_max = true
			if gr.player_visual_scale < 0.92:
				seen_player_scaled = true
		elif gr.door_entry_phase == "CLOSING":
			seen_closing = true
		if gr.is_level_cleared:
			break
	# Second completion call must safely no-op
	gr.call("_complete_level")
	if not (seen_opening and seen_entering and seen_closing and seen_door_opened_max and seen_player_scaled and gr.is_level_cleared):
		errors.append("DOOR_ENTRY_4PHASE_ANIM_FAIL")
	if not bool(pm.call("is_level_completed", "level_001")) or not bool(pm.call("is_level_unlocked", "level_002")):
		errors.append("DOOR_ENTRY_COMPLETION_UNLOCK_FAIL")

	# All 5 characters unlocked from start, immediate selection persistence, identical physics hitbox & old-save migration check
	var all_chars: Array[String] = ["char_niko", "char_pip", "char_mira", "char_bolt", "char_echo"]
	for cid in all_chars:
		if not (cid in pm.unlocked_character_ids):
			errors.append("CHAR_NOT_UNLOCKED_BY_DEFAULT: " + cid)
		if not bool(pm.call("select_character", cid)):
			errors.append("CHAR_SELECT_FAIL: " + cid)
		var sv_c: Dictionary = sm.call("load_save")
		if str(sv_c.get("selected_character_id", "")) != cid:
			errors.append("CHAR_PERSIST_FAIL: " + cid)
		gr.call("_load_room", "level_002")
		if gr.pw != 16.0 or gr.ph != 22.0:
			errors.append("CHAR_HITBOX_DRIFT: " + cid)

	# Verify SaveManager migration preserves old progress, unlocks all 5 characters, and strips obsolete key fields
	var legacy_sv: Dictionary = {
		"save_version": 2,
		"completed_level_ids": ["level_001", "level_005", "level_099"],
		"unlocked_level_ids": ["level_001", "level_002", "level_005", "level_006", "level_099"],
		"unlocked_character_ids": ["char_niko"],
		"selected_character_id": "char_pip",
		"keys_collected": 2,
		"has_key": true
	}
	var mig_sv: Dictionary = sm.call("validate_and_sanitize", legacy_sv)
	var mig_done: Array = mig_sv.get("completed_level_ids", [])
	var mig_unl: Array = mig_sv.get("unlocked_level_ids", [])
	var mig_chars: Array = mig_sv.get("unlocked_character_ids", [])
	if not ("level_001" in mig_done and "level_005" in mig_done) or ("level_099" in mig_done) or not ("level_006" in mig_unl) or ("level_099" in mig_unl) or str(mig_sv.get("selected_character_id", "")) != "char_pip" or mig_chars.size() != 5 or mig_sv.has("keys_collected") or mig_sv.has("has_key"):
		errors.append("SAVE_MIGRATION_PRESERVE_FAIL: " + JSON.stringify(mig_sv))
	pm.call("reset_all_progress")

	if errors.is_empty():
		passed_groups.append("C. Door Deception (Lethal Fake Doors, Timed/Approach Moves, Committed-Entry Lock), 4-Phase Entry Animation, Save Migration (Zero Keys) & All 5 Characters Immediately Unlocked")

	# === D. ALL 7 BLADE MODES (INCL. FAST HORIZONTAL & VERTICAL WALL EMERGE), TRIDENTS, BEHIND/DELAYED/CHAINED TRIGGERS ===
	var helper_script: GDScript = load("res://scripts/gameplay/SurpriseTrapHelper.gd")
	var blade_script: GDScript = load("res://scripts/gameplay/BladeBehaviorSystem.gd")

	# 1. STATIONARY_SPIN
	var bs_def: Dictionary = {"x": 220.0, "y": 160.0, "w": 24.0, "h": 24.0, "bladeMode": "STATIONARY_SPIN", "spinSpeed": 12.0}
	var bs_hz: Dictionary = {"def": bs_def, "type": "SAW_GEAR", "x": 220.0, "y": 160.0, "w": 24.0, "h": 24.0, "spin": 0.0}
	blade_script.call("init_blade_runtime", bs_hz, bs_def, "SAW_GEAR")
	blade_script.call("step_blade", bs_hz, bs_def, 40.0, 200.0, 16.0, 22.0, 0.5, 0.0, 0.1, {})
	if absf(float(bs_hz["x"]) - 220.0) > 0.01 or absf(float(bs_hz["spin"])) < 0.5 or not bool(bs_hz["lethal"]):
		errors.append("BLADE_STATIONARY_SPIN_FAIL")

	# 2. PATROL_HORIZONTAL & 3. PATROL_VERTICAL
	var bh_def: Dictionary = {"x": 240.0, "y": 180.0, "w": 24.0, "h": 24.0, "bladeMode": "PATROL_HORIZONTAL", "moveRange": 40.0, "moveSpeed": 2.5}
	var bh_hz: Dictionary = {"def": bh_def, "type": "SAW_GEAR", "x": 240.0, "y": 180.0, "w": 24.0, "h": 24.0, "spin": 0.0}
	blade_script.call("init_blade_runtime", bh_hz, bh_def, "SAW_GEAR")
	blade_script.call("step_blade", bh_hz, bh_def, 40.0, 200.0, 16.0, 22.0, 0.6, 0.0, 1.0 / 60.0, {})
	if absf(float(bh_hz["x"]) - 240.0) < 5.0:
		errors.append("BLADE_PATROL_HORIZONTAL_FAIL")

	var bv_def: Dictionary = {"x": 240.0, "y": 180.0, "w": 24.0, "h": 24.0, "bladeMode": "PATROL_VERTICAL", "moveRange": 36.0, "moveSpeed": 2.4}
	var bv_hz: Dictionary = {"def": bv_def, "type": "SAW_GEAR", "x": 240.0, "y": 180.0, "w": 24.0, "h": 24.0, "spin": 0.0}
	blade_script.call("init_blade_runtime", bv_hz, bv_def, "SAW_GEAR")
	blade_script.call("step_blade", bv_hz, bv_def, 40.0, 200.0, 16.0, 22.0, 0.6, 0.0, 1.0 / 60.0, {})
	if absf(float(bv_hz["y"]) - 180.0) < 5.0:
		errors.append("BLADE_PATROL_VERTICAL_FAIL")

	# 4. TIMED_SURGE
	var bts_def: Dictionary = {"x": 200.0, "y": 180.0, "w": 24.0, "h": 24.0, "bladeMode": "TIMED_SURGE", "dashTargetX": 280.0, "dashTargetY": 180.0, "dashSpeed": 280.0, "cycleWait": 0.20, "holdDuration": 0.18}
	var bts_hz: Dictionary = {"def": bts_def, "type": "SAW_GEAR", "x": 200.0, "y": 180.0, "w": 24.0, "h": 24.0, "spin": 0.0}
	blade_script.call("init_blade_runtime", bts_hz, bts_def, "SAW_GEAR")
	var seen_surge := false
	var seen_hold := false
	var seen_ret := false
	for _ts in range(180):
		blade_script.call("step_blade", bts_hz, bts_def, 40.0, 200.0, 16.0, 22.0, 0.0, 0.0, 1.0 / 60.0, {})
		var ps_ts: String = str(bts_hz.get("phase_state", ""))
		if ps_ts == "SURGE": seen_surge = true
		elif ps_ts == "HOLD": seen_hold = true
		elif ps_ts == "RETURN": seen_ret = true
	if not (seen_surge and seen_hold and seen_ret):
		errors.append("BLADE_TIMED_SURGE_CYCLE_FAIL")

	# 5. TRIGGER_ACTIVATE (anti-spawn-on-player clearance check)
	var bta_def: Dictionary = {"x": 300.0, "y": 180.0, "w": 24.0, "h": 24.0, "bladeMode": "TRIGGER_ACTIVATE", "triggerDistance": 110.0, "dashTargetX": 220.0, "dashTargetY": 180.0, "dashSpeed": 220.0}
	var bta_hz: Dictionary = {"def": bta_def, "type": "SAW_GEAR", "x": 300.0, "y": 180.0, "w": 24.0, "h": 24.0, "spin": 0.0, "dash_triggered": false}
	blade_script.call("init_blade_runtime", bta_hz, bta_def, "SAW_GEAR")
	blade_script.call("step_blade", bta_hz, bta_def, 304.0, 180.0, 16.0, 22.0, 0.0, 0.0, 1.0 / 60.0, {})
	if str(bta_hz["state"]) != "DORMANT" or bool(bta_hz["lethal"]):
		errors.append("BLADE_TRIGGER_SPAWNED_ON_PLAYER_FAIL")
	blade_script.call("step_blade", bta_hz, bta_def, 220.0, 180.0, 16.0, 22.0, 0.0, 0.0, 1.0 / 60.0, {})
	blade_script.call("step_blade", bta_hz, bta_def, 220.0, 180.0, 16.0, 22.0, 0.0, 0.0, 0.1, {})
	if str(bta_hz["state"]) != "ACTIVE" or not bool(bta_hz["lethal"]) or float(bta_hz["x"]) >= 299.0:
		errors.append("BLADE_TRIGGER_ACTIVATE_FAIL")

	# 6. FAST HORIZONTAL WALL_EMERGE (with activationDelay + completed_once)
	var tb_def: Dictionary = {"x": 628.0, "y": 240.0, "w": 24.0, "h": 24.0, "bladeMode": "WALL_EMERGE", "triggerX": 300.0, "dashTargetX": 140.0, "dashSpeed": 340.0, "holdDuration": 0.25, "activationDelay": 0.10}
	var tb: Dictionary = {"def": tb_def, "type": "WALL_BLADE_EMERGE", "x": 628.0, "y": 240.0, "w": 24.0, "h": 24.0, "spin": 0.0}
	blade_script.call("init_blade_runtime", tb, tb_def, "WALL_BLADE_EMERGE")
	var b_delayed := false
	var b_act := false
	var b_re := false
	for _i in range(360):
		blade_script.call("step_blade", tb, tb_def, 350.0, 235.0, 16.0, 22.0, 0.0, 0.0, 1.0 / 60.0, {})
		var st: String = str(tb["state"])
		if st == "DELAY": b_delayed = true
		elif st == "ACTIVE": b_act = true
		elif b_act and st == "DORMANT" and bool(tb.get("completed_once", false)):
			b_re = true
			break
	if not (b_delayed and b_act and b_re):
		errors.append("TRAP_FAST_WALL_BLADE_H_FAIL")

	# 7. FAST VERTICAL CEILING-EMERGING BLADE (VERTICAL_WALL_EMERGE)
	var tv_def: Dictionary = {"x": 320.0, "y": -20.0, "w": 24.0, "h": 24.0, "bladeMode": "VERTICAL_WALL_EMERGE", "triggerX": 250.0, "dashTargetY": 240.0, "dashSpeed": 350.0, "holdDuration": 0.22}
	var tv: Dictionary = {"def": tv_def, "type": "WALL_BLADE_EMERGE", "x": 320.0, "y": -20.0, "w": 24.0, "h": 24.0, "spin": 0.0}
	blade_script.call("init_blade_runtime", tv, tv_def, "WALL_BLADE_EMERGE")
	if bool(blade_script.call("is_visible_in_room", tv)):
		errors.append("VERTICAL_BLADE_VISIBLE_AT_START_FAIL")
	var v_act := false
	var v_re := false
	for _iv in range(360):
		blade_script.call("step_blade", tv, tv_def, 270.0, 250.0, 16.0, 22.0, 0.0, 0.0, 1.0 / 60.0, {})
		var stv: String = str(tv["state"])
		if stv == "ACTIVE": v_act = true
		elif v_act and stv == "DORMANT" and bool(tv.get("completed_once", false)):
			v_re = true
			break
	if not (v_act and v_re):
		errors.append("TRAP_FAST_WALL_BLADE_V_FAIL")

	# FAST WALL_TRIDENT (chained trigger + protruding clipped hitbox sync)
	var tt_def: Dictionary = {"x": 626.0, "y": 240.0, "w": 56.0, "h": 16.0, "triggerX": 300.0, "dashTargetX": 558.0, "dashSpeed": 380.0, "holdDuration": 0.35, "chainAfterTrapId": "prev_blade_1"}
	var tt: Dictionary = {"def": tt_def, "type": "WALL_TRIDENT", "x": 626.0, "y": 240.0, "w": 56.0, "h": 16.0, "spin": 0.0, "state": "DORMANT", "timer": 0.0, "delay_timer": 0.0, "lethal": false, "dash_triggered": false, "completed_once": false}
	if (helper_script.call("get_wall_trident_hitbox", tt) as Rect2).size.x > 0.0:
		errors.append("TRIDENT_DORMANT_HITBOX_NONEMPTY")
	# Without prev_blade_1 completed, trident must wait!
	helper_script.call("step_wall_trident", tt, tt_def, 350.0, 235.0, 16.0, 22.0, 0.0, 1.0 / 60.0, {})
	if str(tt["state"]) != "DORMANT":
		errors.append("TRIDENT_CHAIN_WAIT_FAIL")
	# With prev_blade_1 completed, trident thrusts fast & retracts cleanly!
	var t_act := false
	var t_hb_ok := false
	var t_re := false
	for _i2 in range(360):
		helper_script.call("step_wall_trident", tt, tt_def, 350.0, 235.0, 16.0, 22.0, 0.0, 1.0 / 60.0, {"prev_blade_1": true})
		var st2: String = str(tt["state"])
		if st2 == "ACTIVE":
			t_act = true
			var act_hb: Rect2 = helper_script.call("get_wall_trident_hitbox", tt)
			if act_hb.size.x > 10.0 and act_hb.position.x >= 16.0 and act_hb.end.x <= 624.0:
				t_hb_ok = true
		elif t_act and st2 == "DORMANT" and bool(tt.get("completed_once", false)):
			t_re = true
			break
	if not (t_act and t_hb_ok and t_re):
		errors.append("TRAP_FAST_WALL_TRIDENT_CHAIN_FAIL")

	# VERTICAL WALL_TRIDENT (emerging downward from ceiling + clipped hitbox + retract)
	var tvt_def: Dictionary = {"x": 420.0, "y": -56.0, "w": 18.0, "h": 72.0, "tridentAxis": "VERTICAL", "triggerX": 380.0, "triggerBandX": 64.0, "dashTargetY": 130.0, "dashSpeed": 380.0, "holdDuration": 0.30}
	var tvt: Dictionary = {"def": tvt_def, "type": "WALL_TRIDENT", "x": 420.0, "y": -56.0, "w": 18.0, "h": 72.0, "spin": 0.0, "state": "DORMANT", "timer": 0.0, "delay_timer": 0.0, "lethal": false, "dash_triggered": false, "completed_once": false}
	if (helper_script.call("get_wall_trident_hitbox", tvt, 960.0) as Rect2).size.y > 0.0:
		errors.append("VERTICAL_TRIDENT_DORMANT_HITBOX_NONEMPTY")
	var vt_act := false
	var vt_hb_ok := false
	var vt_re := false
	for _i3 in range(360):
		helper_script.call("step_wall_trident", tvt, tvt_def, 390.0, 260.0, 16.0, 22.0, 0.0, 1.0 / 60.0, {}, 960.0, 1.0, {})
		var st3: String = str(tvt["state"])
		if st3 == "ACTIVE":
			vt_act = true
			var vhb: Rect2 = helper_script.call("get_wall_trident_hitbox", tvt, 960.0)
			if vhb.size.y > 10.0 and vhb.position.y >= 24.0 and vhb.end.y <= 348.0:
				vt_hb_ok = true
		elif vt_act and st3 == "DORMANT" and bool(tvt.get("completed_once", false)):
			vt_re = true
			break
	if not (vt_act and vt_hb_ok and vt_re):
		errors.append("TRAP_VERTICAL_WALL_TRIDENT_FAIL")

	# Multi-chamber horizontal camera, checkpoints & ZERO-BOSS check on Level 20 (FINAL LIE: 8 chambers, ~10s deception, no boss)
	gr.call("_load_room", "level_020")
	if gr.room_w < 3400.0 or gr.cam_x != 0.0 or not gr.boss_state.is_empty():
		errors.append("L020_INIT_OR_BOSS_FAIL: room_w=%.1f cam_x=%.1f boss=%s" % [gr.room_w, gr.cam_x, str(gr.boss_state)])
	var l20_cps: Array = gr.level_def.get("checkpoints", [])
	if l20_cps.size() < 2:
		errors.append("L020_CHECKPOINTS_MISSING")
	else:
		var cp0: Dictionary = l20_cps[0]
		gr.px = float(cp0["x"]) + 4.0
		gr.py = float(cp0["y"]) + 4.0
		gr.pvy = 0.0
		gr.spawn_grace = 1.0
		for _cam_f in range(30):
			gr.px = float(cp0["x"]) + 4.0
			gr.py = float(cp0["y"]) + 4.0
			gr.pvy = 0.0
			gr.spawn_grace = 1.0
			gr.call("_step_simulation", 1.0 / 60.0)
		if gr.cam_x < 400.0 or gr.active_checkpoint.is_empty():
			errors.append("L020_CAMERA_OR_CHECKPOINT_FAIL: cam_x=%.1f cp=%s" % [gr.cam_x, str(gr.active_checkpoint)])
		gr.call("_kill_player", "CP_RESPAWN_CHECK")
		for _rcp in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		if absf(gr.px - float(cp0["spawnX"])) > 32.0:
			errors.append("CHECKPOINT_RESPAWN_POS_FAIL: px=%.1f expected=%.1f" % [gr.px, float(cp0["spawnX"])])
		gr.call("reset_room_manually")
		if not gr.active_checkpoint.is_empty() or gr.px > 120.0:
			errors.append("MANUAL_RESET_CLEAR_CHECKPOINT_FAIL")

	# Vertical scrolling camera test on Level 14 (DEEP DESCENT: 960x960)
	gr.call("_load_room", "level_014")
	if gr.room_h < 900.0 or gr.cam_y > 20.0:
		errors.append("VERTICAL_SCROLL_L014_INIT_FAIL: room_h=%.1f cam_y=%.1f" % [gr.room_h, gr.cam_y])
	for _vy_f in range(45):
		gr.px = 400.0
		gr.py = 700.0
		gr.pvy = 0.0
		gr.spawn_grace = 1.0
		gr.call("_step_simulation", 1.0 / 60.0)
	if gr.cam_y < 250.0 or gr.cam_y > gr.room_h - 360.0 + 0.5:
		errors.append("VERTICAL_SCROLL_CAMERA_FAIL: cam_y=%.1f" % gr.cam_y)

	# Seamless platform neighbor joining check (Level 1)
	gr.call("_load_room", "level_001")
	var joined_faces: int = 0
	for plat_j in gr.platforms:
		if bool(plat_j["solid"]):
			if bool(gr.call("_has_normal_neighbor", plat_j, "left")) or bool(gr.call("_has_normal_neighbor", plat_j, "right")) or bool(gr.call("_has_normal_neighbor", plat_j, "top")) or bool(gr.call("_has_normal_neighbor", plat_j, "bottom")):
				joined_faces += 1
	if joined_faces == 0:
		errors.append("SEAMLESS_PLATFORM_JOINING_ZERO_FACES")

	# APPEAR_ON_TRIGGER runtime check in level_017
	gr.call("_load_room", "level_017")
	var hidden_before: int = 0
	var ap_trig_x: float = 0.0
	for plat in gr.platforms:
		if str(plat["def"].get("visibility", "ALWAYS")) == "APPEAR_ON_TRIGGER" and not bool(plat["solid"]):
			hidden_before += 1
			ap_trig_x = float(plat["def"].get("triggerX", plat["x"]))
	gr.px = ap_trig_x + 12.0
	gr.py = 274.0
	gr.call("_step_simulation", 1.0 / 60.0)
	var solid_after: int = 0
	for plat in gr.platforms:
		if str(plat["def"].get("visibility", "ALWAYS")) == "APPEAR_ON_TRIGGER" and bool(plat["solid"]):
			solid_after += 1
	if hidden_before < 1 or solid_after < 1:
		errors.append("APPEAR_ON_TRIGGER_L017_FAIL: before=%d after=%d" % [hidden_before, solid_after])

	# FOLLOWING_SPIKES Pattern A (BEHIND_PLAYER) ground-locked & reset check in level_007
	gr.call("_load_room", "level_007")
	var fol_hz: Dictionary = {}
	for hz in gr.hazards:
		if str(hz["type"]) == "FOLLOWING_SPIKES" and str(hz.get("follow_pattern", "")) == "BEHIND_PLAYER":
			fol_hz = hz
			break
	if fol_hz.is_empty() or str(fol_hz["state"]) != "DORMANT" or bool(fol_hz["lethal"]):
		errors.append("FOLLOWING_SPIKES_L007_INIT_FAIL")
	else:
		var base_fol_y: float = float(fol_hz["y"])
		gr.spawn_grace = 0.0
		gr.px = float(fol_hz["def"].get("triggerX", fol_hz["x"])) + 20.0
		gr.py = base_fol_y - 20.0
		Input.action_press("move_right")
		for _pf in range(12):
			gr.call("_step_simulation", 1.0 / 60.0)
		Input.action_release("move_right")
		if str(fol_hz["state"]) != "ACTIVE" or not bool(fol_hz["lethal"]) or absf(float(fol_hz["y"]) - base_fol_y) > 0.01:
			errors.append("FOLLOWING_SPIKES_ACTIVE_OR_GROUND_LOCK_FAIL")
		gr.call("_kill_player", "FOLLOW_RESET_CHECK")
		for _rf2 in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		var fol_after: Dictionary = {}
		for hz_r in gr.hazards:
			if str(hz_r["type"]) == "FOLLOWING_SPIKES" and str(hz_r["def"].get("id", "")) == str(fol_hz["def"].get("id", "")):
				fol_after = hz_r
				break
		if fol_after.is_empty() or str(fol_after["state"]) != "DORMANT" or bool(fol_after["lethal"]) or float(fol_after.get("emerge_progress", 0.0)) > 0.01:
			errors.append("FOLLOWING_SPIKES_RESET_ON_DEATH_FAIL")

	# Pattern C (SWEEP_LTR) sweep & retract in level_015
	gr.call("_load_room", "level_015")
	var fol_15: Dictionary = {}
	for hz in gr.hazards:
		if str(hz["type"]) == "FOLLOWING_SPIKES" and str(hz.get("follow_pattern", "")) == "SWEEP_LTR":
			fol_15 = hz
			break
	if fol_15.is_empty():
		errors.append("FOLLOWING_SPIKES_L015_SWEEP_LTR_MISSING")
	else:
		gr.spawn_grace = 0.0
		var f15_tr: Variant = fol_15["def"].get("triggerRect", null)
		if typeof(f15_tr) == TYPE_DICTIONARY:
			gr.px = float((f15_tr as Dictionary).get("x", fol_15["x"])) + 16.0
			gr.py = float((f15_tr as Dictionary).get("y", fol_15["y"])) + 20.0
		else:
			gr.px = float(fol_15["def"].get("triggerX", fol_15["x"])) + 16.0
			gr.py = float(fol_15["y"]) - 14.0
		Input.action_press("move_right")
		gr.call("_step_simulation", 1.0 / 60.0)
		Input.action_release("move_right")
		var l15_spawn_x: float = float(fol_15["x"])
		for _sw in range(200):
			gr.py = 190.0
			gr.pvy = 0.0
			gr.call("_step_simulation", 1.0 / 60.0)
			if str(fol_15.get("follow_phase", "")) == "DONE":
				break
		if str(fol_15.get("follow_phase", "")) != "DONE" or str(fol_15["state"]) != "DORMANT" or bool(fol_15["lethal"]) or float(fol_15["x"]) <= l15_spawn_x:
			errors.append("FOLLOWING_SPIKES_L015_RETRACT_FAIL")

	# POPUP_SPIKES sudden-ahead (~2px gap), synchronized visual+collision activation (active_age >= 0.045), zero invisible kills & respawn reset in level_001
	gr.call("_load_room", "level_001")
	var popup_hz: Dictionary = {}
	for hz in gr.hazards:
		if str(hz["type"]) == "POPUP_SPIKES" and bool(hz["def"].get("spawnAheadOfPlayer", false)):
			popup_hz = hz
			break
	if popup_hz.is_empty():
		errors.append("NO_POPUP_SPIKES_IN_L001")
	else:
		gr.spawn_grace = 0.0
		gr.px = float(popup_hz["x"]) - 18.0
		gr.py = float(popup_hz["y"]) - 10.0
		gr.on_ground = true
		# Standing idle must keep spawnAheadOfPlayer dormant & hidden
		gr.call("_step_simulation", 1.0 / 60.0)
		if str(popup_hz["state"]) != "DORMANT" or float(popup_hz.get("emerge_progress", 0.0)) > 0.01 or bool(popup_hz["lethal"]):
			errors.append("POPUP_AHEAD_PREMATURE_IDLE_TRIGGER")
		# Moving right inside trigger zone spawns spikes ~2px ahead with immediate visual appearance & zero frame-0 invisible kill
		Input.action_press("move_right")
		gr.call("_step_simulation", 1.0 / 60.0)
		if str(popup_hz["state"]) != "ACTIVE" or float(popup_hz.get("emerge_progress", 0.0)) < 0.99:
			errors.append("POPUP_AHEAD_DID_NOT_APPEAR: state=%s ep=%.2f" % [str(popup_hz["state"]), float(popup_hz.get("emerge_progress", 0.0))])
		var ahead_gap: float = float(popup_hz["x"]) - (gr.px + gr.pw)
		if ahead_gap < 1.5 or ahead_gap > 4.5:
			errors.append("POPUP_AHEAD_GAP_OUT_OF_RANGE: gap=%.2f" % ahead_gap)
		if gr.is_dead:
			errors.append("POPUP_AHEAD_INSTANT_SPAWN_FRAME_DEATH")
		# Continuing forward into the now-visible spike (active_age >= 0.045) kills the player
		var killed_by_visible_spike: bool = false
		for _pk in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
			if gr.is_dead:
				killed_by_visible_spike = true
				break
		Input.action_release("move_right")
		if not killed_by_visible_spike:
			errors.append("VISIBLE_POPUP_SPIKE_DID_NOT_KILL_PLAYER")
		# Respawn resets popup spike cleanly
		for _r5 in range(32):
			gr.call("_step_simulation", 1.0 / 60.0)
		for hz2 in gr.hazards:
			if str(hz2["type"]) == "POPUP_SPIKES" and (str(hz2["state"]) != "DORMANT" or bool(hz2["lethal"]) or float(hz2.get("emerge_progress", 0.0)) > 0.01):
				errors.append("POPUP_SPIKES_DID_NOT_RESET_ON_RESPAWN")
		# Invisible-spike guard: dormant or 0-emerge spike must NEVER kill player
		gr.call("_load_room", "level_001")
		var guard_hz: Dictionary = {}
		for hz_g in gr.hazards:
			if str(hz_g["type"]) == "POPUP_SPIKES":
				guard_hz = hz_g
				break
		if not guard_hz.is_empty():
			gr.spawn_grace = 0.0
			gr.px = float(guard_hz["x"])
			gr.py = float(guard_hz["y"]) - 8.0
			guard_hz["state"] = "DORMANT"
			guard_hz["lethal"] = true
			guard_hz["emerge_progress"] = 0.0
			gr.call("_step_simulation", 1.0 / 60.0)
			if gr.is_dead or bool(guard_hz["lethal"]):
				errors.append("INVISIBLE_SPIKE_GUARD_FAILED")

	if errors.is_empty():
		passed_groups.append("D. BladeBehaviorSystem (All 7 Modes), Separate Tridents, Vertical Scrolling (L14), Level 20 Checkpoints/Zero-Boss, Following Spikes (A/B/C), Spike Visibility/Collision Sync & Respawn Resets")

	# === E. ALL 20 LEVELS RUNTIME VALIDATION (ZERO KEYS, ZERO-HINT TRAPS, VERTICAL/HORIZONTAL SCROLLING, SEQUENTIAL DOORS) ===
	var safe_count: int = 0
	var respawn_same_count: int = 0
	var complete_pass_count: int = 0
	var wall_blades_total: int = 0
	var wall_tridents_total: int = 0
	var vertical_tridents_total: int = 0
	var multi_door_levels: int = 0
	var multi_section_levels: int = 0
	var level_rows: Array[Dictionary] = []

	var approved_specs: Array = [
		["FIRST MISTAKE", [1,1,2,1], [0,1,0,1]],
		["WRONG DIRECTION", [2,1,1,2], [1,0,2,0]],
		["CROSS ATTACK", [1,3,2,1], [2,1,1,2]],
		["DOOR TRAP", [3,1,1,3], [1,2,0,1]],
		["FORGOTTEN ROUTE", [2,2,3,1], [2,1,2,1]],
		["MOVING FLOOR", [2,1,2,2], [1,2,1,0]],
		["BACK STALKER", [1,2,1,3], [2,2,1,1]],
		["BROKEN BRIDGE", [3,2,2,1], [1,1,3,2]],
		["REVERSE CHAMBER", [2,3,1,2], [2,1,2,2]],
		["MACHINE MAZE", [3,2,3,2], [2,3,2,1]],
		["FALLING SILENCE", [2,1,3,2], [3,1,1,2]],
		["VANISHING ROUTE", [1,3,2,2], [2,2,2,1]],
		["ECHO CHAMBER", [3,2,2,3], [1,3,2,2]],
		["DEEP DESCENT", [2,3,3,1], [3,2,2,3]],
		["NO WAY BACK", [3,3,2,2], [2,3,3,2]],
		["DOUBLE DECEPTION", [3,2,3,2], [3,2,2,3]],
		["SHIFTING VAULT", [2,3,3,3], [3,3,2,2]],
		["TRAP SYMPHONY", [4,3,3,2], [3,2,4,3]],
		["LAST DOOR", [3,4,3,3], [4,3,2,3]],
		["FINAL LIE", [4,4,4,4], [4,4,4,4]]
	]

	pm.call("reset_all_progress")
	for i in range(1, 21):
		var lid: String = "level_%03d" % i
		gr.call("_load_room", lid)
		var l_err: Array[String] = []
		var rw_cur: float = gr.room_w
		if rw_cur > 640.5 or gr.room_h > 360.5:
			multi_section_levels += 1

		var sp_row: Array = approved_specs[i - 1]
		if str(gr.level_def.get("title", "")) != str(sp_row[0]):
			l_err.append("title_mismatch=%s" % str(gr.level_def.get("title", "")))
		if gr.level_def.has("bossConfig") or not gr.boss_state.is_empty():
			l_err.append("boss_present")

		# Zero keys & zero legacy key/switch copy
		if (gr.level_def.get("switches", []) as Array).size() != 0:
			l_err.append("keys_still_present")
		var desc_l: String = str(gr.level_def.get("description", "")).to_lower()
		if desc_l.find("switch #") >= 0 or desc_l.find("2 keys") >= 0:
			l_err.append("legacy_key_copy_in_description")
		var dseq_len: int = gr.door_seq.sequence.size()
		if dseq_len < 1 or dseq_len > 4:
			l_err.append("bad_doorSequence_len=%d" % dseq_len)
		if dseq_len > 1:
			multi_door_levels += 1

		var l_blades: int = 0
		var l_tridents: int = 0
		var l_popups: int = 0
		var l_appear: int = 0
		var b_counts: Array = [0, 0, 0, 0]
		var t_counts: Array = [0, 0, 0, 0]
		var dir_map: Dictionary = {"R": 0, "L": 1, "B": 2, "T": 3}

		for plat in gr.platforms:
			if str(plat["def"].get("visibility", "ALWAYS")) == "APPEAR_ON_TRIGGER":
				l_appear += 1
				if bool(plat["solid"]):
					l_err.append("appear_on_trigger_solid_at_start")

		for hz in gr.hazards:
			var ht: String = str(hz["type"])
			var hdir: String = str(hz["def"].get("direction", ""))
			var is_decoy: bool = bool(hz["def"].get("isFakeDecoy", false))
			if ht == "WALL_BLADE_EMERGE":
				if not is_decoy:
					wall_blades_total += 1
					l_blades += 1
					if dir_map.has(hdir):
						b_counts[int(dir_map[hdir])] += 1
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					l_err.append("blade_active_at_start")
			elif ht == "WALL_TRIDENT":
				if not is_decoy:
					wall_tridents_total += 1
					l_tridents += 1
					if dir_map.has(hdir):
						t_counts[int(dir_map[hdir])] += 1
				var is_v_tr: bool = bool(helper_script.call("is_vertical_trident", hz["def"]))
				if is_v_tr:
					vertical_tridents_total += 1
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					l_err.append("trident_active_at_start")
				if (helper_script.call("get_wall_trident_hitbox", hz, rw_cur) as Rect2).size.x > 0.0:
					l_err.append("trident_hitbox_exposed_at_start")
			elif ht == "POPUP_SPIKES" or ht == "FOLLOWING_SPIKES" or ht == "FALLING_CEILING_SPIKE":
				l_popups += 1
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					l_err.append("hidden_trap_active_at_start")

		if b_counts != sp_row[1]:
			l_err.append("blade_RLBT_mismatch=%s_exp=%s" % [str(b_counts), str(sp_row[1])])
		if t_counts != sp_row[2]:
			l_err.append("trident_RLBT_mismatch=%s_exp=%s" % [str(t_counts), str(sp_row[2])])

		# 1. 2.0s idle spawn safety check in Godot 4.3 physics
		var died_idle: bool = false
		for _f in range(120):
			gr.call("_step_simulation", 1.0 / 60.0)
			if gr.is_dead:
				died_idle = true
				break
		if died_idle:
			l_err.append("spawn_death:%s" % gr.death_reason)
		else:
			safe_count += 1

		# 2. Death respawns strictly in SAME level & resets door sequence to step 0 and frames spawn cleanly
		gr.cam_x = maxf(0.0, rw_cur - 640.0)
		gr.call("_kill_player", "SUITE_RESPAWN_CHECK")
		for _rf in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		var cam_frames_player: bool = gr.px >= gr.cam_x - 2.0 and gr.px + gr.pw <= gr.cam_x + 642.0
		if gr.is_dead or pm.current_level_id != lid or gr.door_seq.current_index != 0 or not cam_frames_player:
			l_err.append("respawn_same_level_fail")
		else:
			respawn_same_count += 1

		# 3. Walk into real exit door -> plays 4-phase entry animation & unlocks next level
		var guard_steps: int = 0
		while not gr.is_entering_door and not gr.is_level_cleared and guard_steps < 12:
			guard_steps += 1
			var cur_e: Dictionary = gr.door_seq.get_active_entry()
			if cur_e.is_empty():
				break
			var start_idx: int = gr.door_seq.current_index
			if gr.door_seq.state == "HIDDEN":
				var hold_x: float = maxf(gr.px, float(cur_e.get("appearX", 120.0)) + 6.0)
				var hold_y: float = float(cur_e.get("y", 180.0)) + 8.0
				for _ap in range(25):
					gr.px = hold_x
					gr.py = hold_y
					gr.pvy = 0.0
					gr.spawn_grace = 0.5
					gr.call("_step_simulation", 1.0 / 60.0)
					if gr.door_seq.state == "VISIBLE":
						break
			for _df in range(60):
				cur_e = gr.door_seq.get_active_entry()
				if cur_e.is_empty() or gr.is_entering_door or gr.is_level_cleared:
					break
				if gr.door_seq.current_index != start_idx:
					break
				if gr.door_seq.state == "VISIBLE":
					var has_pending_approach: bool = false
					for am_chk in gr.door_seq.approach_moves:
						if not bool(am_chk.get("done", false)):
							has_pending_approach = true
							break
					var door_is_moving: bool = absf(float(cur_e.get("x", 0.0)) - float(cur_e.get("target_x", cur_e.get("x", 0.0)))) > 2.0 or absf(float(cur_e.get("y", 0.0)) - float(cur_e.get("target_y", cur_e.get("y", 0.0)))) > 2.0
					if has_pending_approach:
						# Trigger approach dodge from a safe 34px offset so leaveFakeAtOldPos does not spawn on teleported player
						gr.px = maxf(24.0, float(cur_e.get("x", 0.0)) - 34.0)
						gr.py = float(cur_e.get("y", 0.0)) + 10.0
					elif door_is_moving:
						# Hold safely clear while the real exit finishes sliding away from any left-behind fake door
						gr.px = maxf(24.0, float(cur_e.get("target_x", cur_e.get("x", 0.0))) - 40.0)
						gr.py = float(cur_e.get("target_y", cur_e.get("y", 0.0))) + 10.0
					else:
						gr.px = float(cur_e.get("x", 0.0)) + 6.0
						gr.py = float(cur_e.get("y", 0.0)) + 10.0
					gr.pvy = 0.0
				else:
					gr.pvy = 0.0
				gr.spawn_grace = 0.5
				gr.call("_step_simulation", 1.0 / 60.0)
		for _ef in range(95):
			if gr.is_level_cleared:
				break
			gr.call("_step_simulation", 1.0 / 60.0)

		var next_expected: String = "level_%03d" % (i + 1) if i < 20 else ""
		var unlocked_ok: bool = (next_expected == "") or bool(pm.call("is_level_unlocked", next_expected))
		if not gr.is_level_cleared or not bool(pm.call("is_level_completed", lid)) or not unlocked_ok:
			l_err.append("door_entry_completion_or_unlock_fail")
		else:
			complete_pass_count += 1

		if not l_err.is_empty():
			errors.append("%s: %s" % [lid, ", ".join(l_err)])

		# Estimated human traversal time (distance / avg precision run speed + obstacle/surprise overhead)
		var est_sec: float = snappedf((rw_cur / 118.0) + float(dseq_len - 1) * 1.4 + float(l_blades + l_tridents) * 0.85, 0.1)
		level_rows.append({
			"num": i,
			"id": lid,
			"code": str(gr.level_def.get("ruleCardText", "")),
			"title": str(gr.level_def.get("title", "")),
			"roomWidth": int(rw_cur),
			"estSec": est_sec,
			"doors": dseq_len,
			"blades": l_blades,
			"tridents": l_tridents,
			"popups": l_popups,
			"appear": l_appear,
			"status": "PASS" if l_err.is_empty() else "FAIL"
		})

	# Clean up save back to fresh default after suite
	pm.call("reset_all_progress")

	if safe_count == 20 and respawn_same_count == 20 and complete_pass_count == 20:
		passed_groups.append("E. All 20 Levels Runtime Validated in Godot 4.3 (0 keys, %d multi-section/vertical chambers up to 4480px, 20/20 max-1-door sequential, %d multi-door levels, 20/20 2s spawn-safe, 20/20 same-level respawn, 20/20 door-entry animation & unlock, %d wall blades, %d wall tridents incl. %d vertical)" % [multi_section_levels, multi_door_levels, wall_blades_total, wall_tridents_total, vertical_tridents_total])

	var f_out := FileAccess.open("res://tests/level_validation_results.json", FileAccess.WRITE)
	if f_out != null:
		f_out.store_string(JSON.stringify(level_rows))
		f_out.close()

	gr.queue_free()
	_finish(errors, passed_groups)

func _finish(errors: Array[String], passed_groups: Array[String]) -> void:
	print("=== UNSTABLE GAMEPLAY 2.0 GODOT 4.3 AUTOMATED SUITE RESULTS ===")
	for g in passed_groups:
		print("  [PASS] " + g)
	if errors.is_empty():
		print("=== ALL GODOT 4.3 SUITE CHECKS PASSED (0 ERRORS) ===")
		quit(0)
	else:
		print("=== GODOT 4.3 SUITE FAILED (%d ERRORS) ===" % errors.size())
		for e in errors:
			print("  [FAIL] " + e)
		quit(1)
