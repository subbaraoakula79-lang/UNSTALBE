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
			"ui_click", "ui_back", "jump", "switch",
			"door_appear", "door_vanish", "door_open", "door_close",
			"level_complete", "respawn", "trap_warning", "trap_activate",
			"spike_emerge", "trident_thrust", "blade_chase", "player_death"
		]
		for sfx_name in required_sfx:
			if not am._streams.has(sfx_name):
				errors.append("MISSING_SFX: " + sfx_name)
		if am._streams.has("key_collect"):
			errors.append("LEGACY_KEY_COLLECT_SFX_STILL_PRESENT")
		if am._music_stream == null or am._music_stream.loop_mode != AudioStreamWAV.LOOP_FORWARD:
			errors.append("MISSING_OR_NONLOOPING_MUSIC_STREAM")

	if ldb == null or pm == null or sm == null or stm == null:
		_finish(errors, passed_groups)
		return

	if int(ldb.call("get_level_count")) != 100 or ldb.worlds.size() != 10 or ldb.characters.size() != 5:
		errors.append("DATABASE_COUNT_MISMATCH")
	else:
		# Verify zero purple/magenta hue in all 10 world palettes
		for w_raw in ldb.worlds:
			var wd: Dictionary = w_raw
			var pal: Dictionary = wd.get("palette", {})
			for pk in pal.keys():
				var c := Color(str(pal[pk]))
				if c.r > 0.25 and c.b > 0.25 and c.g < minf(c.r, c.b) * 0.72:
					errors.append("PURPLE_PALETTE_DETECTED: %s %s=%s" % [str(wd.get("id", "")), str(pk), str(pal[pk])])
		if errors.is_empty():
			passed_groups.append("A. Static Scripts (24/24), Inter Font, Zero-Purple Palettes (10/10 Worlds), Zero Key SFX, Door SFX (appear/vanish/open/close), Autoloads (6/6) & DB (100 levels, 10 worlds, 5 chars)")

	# === B. UI SCENES, PAUSE MENU, SETTINGS, CUSTOMIZABLE CONTROL EDITOR & MULTITOUCH ===
	var p_inst: Node = (load("res://scenes/characters/Player.tscn") as PackedScene).instantiate()
	root.add_child(p_inst)
	p_inst.queue_free()

	var mm: Control = (load("res://scenes/ui/MainMenu.tscn") as PackedScene).instantiate()
	root.add_child(mm)
	mm.call("_on_roadmap_pressed")
	mm.call("_on_characters_pressed")
	mm.call("_on_settings_pressed")
	mm.call("_on_close_modal_pressed")
	mm.queue_free()

	var gr: Node2D = (load("res://scenes/levels/GameRoom.tscn") as PackedScene).instantiate()
	root.add_child(gr)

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
		gr._control_editor.call("set_button_size_preset", "large")
		gr._control_editor.call("set_button_opacity", 0.65)
		gr._control_editor.call("set_button_normalized_pos", "left", Vector2(0.01, 0.01)) # extreme corner -> must clamp safely!
		gr._control_editor.call("set_button_normalized_pos", "jump", Vector2(0.84, 0.72))
		gr._control_editor.call("save_and_close")
		var saved_after_ed: Dictionary = sm.call("load_save").get("settings", {})
		if str(saved_after_ed.get("control_layout", "")) != "custom" or str(saved_after_ed.get("button_size", "")) != "large" or absf(float(saved_after_ed.get("button_opacity", 0.0)) - 0.65) > 0.01:
			errors.append("CONTROL_EDITOR_SAVE_PERSIST_FAIL: " + JSON.stringify(saved_after_ed))
		var left_saved: Array = saved_after_ed.get("custom_left_pos", [0.0, 0.0])
		if float(left_saved[0]) < 0.04 or float(left_saved[1]) < 0.14:
			errors.append("CONTROL_EDITOR_SAFE_CLAMP_FAIL: " + JSON.stringify(left_saved))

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
		if stm.control_layout != "standard" or stm.button_size != "medium" or absf(stm.button_opacity - 0.80) > 0.01:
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

	# Restore defaults & verify simultaneous multitouch RIGHT + JUMP + clean release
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
	t_right.pressed = false
	gr.call("_input", t_right)
	t_jump.pressed = false
	gr.call("_input", t_jump)
	if gr.touch_right or gr.touch_jump or not gr.touch_fingers.is_empty():
		errors.append("MULTITOUCH_RELEASE_STUCK_INPUT_FAIL")

	# Multi-aspect-ratio Android landscape UI bounds & zero-overlap check across all 3 presets
	var test_resolutions: Array[Vector2i] = [
		Vector2i(1920, 1080), Vector2i(2340, 1080), Vector2i(2400, 1080),
		Vector2i(1920, 1200), Vector2i(1280, 720)
	]
	for lay_name in ["standard", "left_handed", "right_handed"]:
		var s_lay: Dictionary = stm.call("to_dictionary")
		s_lay["control_layout"] = lay_name
		stm.call("apply_settings", s_lay, false)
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
			for ri in range(rects.size()):
				var rn: String = rects[ri][0]
				var rr: Rect2 = rects[ri][1]
				if not vp_r.encloses(rr):
					errors.append("UI_OUT_OF_BOUNDS %s layout=%s %s" % [sz, lay_name, rn])
				for rj in range(ri + 1, rects.size()):
					if rr.intersects(rects[rj][1]):
						errors.append("UI_OVERLAP %s layout=%s %s vs %s" % [sz, lay_name, rn, rects[rj][0]])
	root.size = Vector2i(1920, 1080)
	stm.call("reset_all_settings", true)
	gr.call("_apply_safe_area_controls")

	if errors.is_empty():
		passed_groups.append("B. UI Scenes, Pause Menu, Settings, Interactive ControlEditor (Drag/Clamp/Presets/Size/Opacity/Save/Reset), Multitouch & 5 Android Aspect Ratios")

	# === C. SEQUENTIAL DOOR SYSTEM (MAX 1 VISIBLE), FAKE DOORS, 4-PHASE DOOR-ENTRY ANIMATION & 5 CHARACTERS ===
	pm.call("reset_all_progress")

	# Test a 3-door sequential level (e.g. Level 15)
	var seq3_id: String = ""
	for lv_raw in ldb.levels:
		var lv: Dictionary = lv_raw
		var dseq: Array = lv.get("doorSequence", [])
		if dseq.size() == 3:
			seq3_id = str(lv["id"])
			break
	if seq3_id == "":
		errors.append("NO_3_DOOR_SEQUENTIAL_LEVEL_FOUND")
	else:
		gr.call("_load_room", seq3_id)
		if int(gr.door_seq.get_visible_door_count()) > 1:
			errors.append("MORE_THAN_ONE_DOOR_VISIBLE_AT_START")
		# Trigger Door 0 (fake) -> must advance to Door 1 and NEVER complete level
		var d0_entry: Dictionary = gr.door_seq.get_active_entry()
		if bool(d0_entry.get("isGenuine", false)):
			errors.append("SEQ3_FIRST_DOOR_SHOULD_BE_FAKE")
		gr.px = float(d0_entry["x"]) + 6.0
		gr.py = float(d0_entry["y"]) + 10.0
		gr.pvy = 0.0
		for _f0 in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
			if int(gr.door_seq.get_visible_door_count()) > 1:
				errors.append("SEQ3_MORE_THAN_ONE_DOOR_VISIBLE_MID")
				break
		if gr.is_level_cleared or gr.is_entering_door or gr.door_seq.current_index < 1:
			errors.append("SEQ3_FAKE_DOOR_0_ADVANCE_FAIL: idx=%d" % gr.door_seq.current_index)

		# Die mid-sequence -> respawn in SAME level and reset door_seq to index 0!
		gr.call("_kill_player", "SEQ_RESET_CHECK")
		for _rs in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		if gr.is_dead or pm.current_level_id != seq3_id or gr.door_seq.current_index != 0:
			errors.append("SEQ3_DEATH_RESET_DOOR_SEQ_FAIL")

	# Test full 4-phase Character Entering Final Door Animation on Level 1 (including Level 1's iconic dodge-once surprise!)
	gr.call("_load_room", "level_001")
	var g_entry: Dictionary = gr.door_seq.get_active_entry()
	gr.px = float(g_entry["x"]) + 6.0
	gr.py = float(g_entry["y"]) + 10.0
	gr.pvy = 0.0
	gr.call("_step_simulation", 1.0 / 60.0) # Triggers Level 1's dodge-once surprise
	for _dg in range(15):
		gr.call("_step_simulation", 1.0 / 60.0)
	# Follow dodged door to its final resting position & touch it -> begins 4-phase entry!
	var g_after: Dictionary = gr.door_seq.get_active_entry()
	gr.px = float(g_after["x"]) + 6.0
	gr.py = float(g_after["y"]) + 10.0
	gr.pvy = 0.0
	gr.call("_step_simulation", 1.0 / 60.0)
	if not gr.is_entering_door or gr.door_entry_phase != "OPENING" or gr.is_level_cleared:
		errors.append("DOOR_ENTRY_START_PHASE_FAIL")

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
	for _ae in range(90):
		gr.call("_step_simulation", 1.0 / 60.0)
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

	# All 5 characters persistence & identical physics hitbox
	var all_chars: Array[String] = ["char_niko", "char_pip", "char_mira", "char_bolt", "char_echo"]
	for cid in all_chars:
		if not (cid in pm.unlocked_character_ids):
			pm.unlocked_character_ids.append(cid)
		if not bool(pm.call("select_character", cid)):
			errors.append("CHAR_SELECT_FAIL: " + cid)
		var sv_c: Dictionary = sm.call("load_save")
		if str(sv_c.get("selected_character_id", "")) != cid:
			errors.append("CHAR_PERSIST_FAIL: " + cid)
		gr.call("_load_room", "level_002")
		if gr.pw != 16.0 or gr.ph != 22.0:
			errors.append("CHAR_HITBOX_DRIFT: " + cid)
	pm.call("reset_all_progress")

	if errors.is_empty():
		passed_groups.append("C. Sequential Door Appearance (Max 1 Visible, Fake Advance & Reset), 4-Phase Door-Entry Animation (Input Lock/Open/Walk/Close/Unlock) & All 5 Characters")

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

	# Seamless platform neighbor joining check (Level 1)
	gr.call("_load_room", "level_001")
	var joined_faces: int = 0
	for plat_j in gr.platforms:
		if bool(plat_j["solid"]):
			if bool(gr.call("_has_normal_neighbor", plat_j, "left")) or bool(gr.call("_has_normal_neighbor", plat_j, "right")) or bool(gr.call("_has_normal_neighbor", plat_j, "top")) or bool(gr.call("_has_normal_neighbor", plat_j, "bottom")):
				joined_faces += 1
	if joined_faces == 0:
		errors.append("SEAMLESS_PLATFORM_JOINING_ZERO_FACES")

	# APPEAR_ON_TRIGGER runtime check in level_011
	gr.call("_load_room", "level_011")
	var hidden_before: int = 0
	for plat in gr.platforms:
		if str(plat["def"].get("visibility", "ALWAYS")) == "APPEAR_ON_TRIGGER" and not bool(plat["solid"]):
			hidden_before += 1
	gr.px = 525.0
	gr.py = 268.0
	gr.call("_step_simulation", 1.0 / 60.0)
	var solid_after: int = 0
	for plat in gr.platforms:
		if str(plat["def"].get("visibility", "ALWAYS")) == "APPEAR_ON_TRIGGER" and bool(plat["solid"]):
			solid_after += 1
	if hidden_before != 3 or solid_after != 3:
		errors.append("APPEAR_ON_TRIGGER_L011_FAIL: before=%d after=%d" % [hidden_before, solid_after])

	# POPUP_SPIKES activation & respawn reset in level_002
	gr.call("_load_room", "level_002")
	var popup_hz: Dictionary = {}
	for hz in gr.hazards:
		if str(hz["type"]) == "POPUP_SPIKES":
			popup_hz = hz
			break
	if popup_hz.is_empty():
		errors.append("NO_POPUP_SPIKES_IN_L002")
	else:
		gr.spawn_grace = 0.0
		gr.px = float(popup_hz["x"])
		gr.py = float(popup_hz["y"]) - 20.0
		for _p in range(25):
			gr.call("_step_simulation", 1.0 / 60.0)
			if str(popup_hz["state"]) == "ACTIVE":
				break
		if str(popup_hz["state"]) != "ACTIVE" or not bool(popup_hz["lethal"]):
			errors.append("POPUP_SPIKES_DID_NOT_ACTIVATE")
		gr.call("_kill_player", "SPIKE_RESET_TEST")
		for _r5 in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		for hz2 in gr.hazards:
			if str(hz2["type"]) == "POPUP_SPIKES" and (str(hz2["state"]) != "DORMANT" or bool(hz2["lethal"])):
				errors.append("POPUP_SPIKES_DID_NOT_RESET_ON_RESPAWN")

	if errors.is_empty():
		passed_groups.append("D. BladeBehaviorSystem (All 7 Modes incl. Fast Horizontal/Vertical Wall Emerge & Safe Clearance), Fast Tridents, Chained Triggers, Seamless Platforms & Respawn Resets")

	# === E. ALL 100 LEVELS RUNTIME VALIDATION (ZERO KEYS, SEQUENTIAL DOORS, DOOR-ENTRY ANIM, TRAPS) ===
	var safe_count: int = 0
	var respawn_same_count: int = 0
	var complete_pass_count: int = 0
	var wall_blades_total: int = 0
	var wall_tridents_total: int = 0
	var multi_door_levels: int = 0
	var level_rows: Array[Dictionary] = []

	pm.call("reset_all_progress")
	for i in range(1, 101):
		var lid: String = "level_%03d" % i
		gr.call("_load_room", lid)
		var l_err: Array[String] = []

		# Zero keys & zero simultaneous fakeDoors arrays
		if (gr.level_def.get("switches", []) as Array).size() != 0:
			l_err.append("keys_still_present")
		if (gr.level_def.get("fakeDoors", []) as Array).size() != 0:
			l_err.append("simultaneous_fakeDoors_present")
		var dseq_len: int = gr.door_seq.sequence.size()
		if dseq_len < 1 or dseq_len > 3:
			l_err.append("bad_doorSequence_len=%d" % dseq_len)
		if dseq_len > 1:
			multi_door_levels += 1
		if int(gr.door_seq.get_visible_door_count()) > 1:
			l_err.append("multiple_doors_visible_start")

		var l_blades: int = 0
		var l_tridents: int = 0
		var l_popups: int = 0
		var l_appear: int = 0
		for plat in gr.platforms:
			if str(plat["def"].get("visibility", "ALWAYS")) == "APPEAR_ON_TRIGGER":
				l_appear += 1
				if bool(plat["solid"]):
					l_err.append("appear_on_trigger_solid_at_start")

		for hz in gr.hazards:
			var ht: String = str(hz["type"])
			if ht == "WALL_BLADE_EMERGE":
				wall_blades_total += 1
				l_blades += 1
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					l_err.append("blade_active_at_start")
				if bool(blade_script.call("is_visible_in_room", hz)):
					l_err.append("wall_blade_visible_at_start")
			elif ht == "WALL_TRIDENT":
				wall_tridents_total += 1
				l_tridents += 1
				var tx: float = float(hz["x"])
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					l_err.append("trident_active_at_start")
				if tx > 16.0 and tx < 624.0:
					l_err.append("trident_inside_room")
			elif ht == "POPUP_SPIKES":
				l_popups += 1
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					l_err.append("popup_active_at_start")

		# 1. 2.0s idle spawn safety check in Godot 4.3 physics
		var died_idle: bool = false
		for _f in range(120):
			gr.call("_step_simulation", 1.0 / 60.0)
			if int(gr.door_seq.get_visible_door_count()) > 1:
				l_err.append("multiple_doors_visible_idle")
				break
			if gr.is_dead:
				died_idle = true
				break
		if died_idle:
			l_err.append("spawn_death:%s" % gr.death_reason)
		else:
			safe_count += 1

		# 2. Death respawns strictly in SAME level & resets door sequence to step 0
		gr.call("_kill_player", "SUITE_RESPAWN_CHECK")
		for _rf in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		if gr.is_dead or pm.current_level_id != lid or gr.door_seq.current_index != 0:
			l_err.append("respawn_same_level_fail")
		else:
			respawn_same_count += 1

		# 3. Walk through sequential doors -> fake doors advance cleanly, final genuine door plays entry animation & unlocks next level
		var guard_steps: int = 0
		while not gr.is_entering_door and not gr.is_level_cleared and guard_steps < 10:
			guard_steps += 1
			var cur_e: Dictionary = gr.door_seq.get_active_entry()
			if cur_e.is_empty():
				break
			var start_idx: int = gr.door_seq.current_index
			# Trigger appearance if HIDDEN (X_THRESHOLD / AFTER_PREVIOUS)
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
			# Approach/touch active visible door (following dodge-once if applicable)
			for _df in range(42):
				cur_e = gr.door_seq.get_active_entry()
				if cur_e.is_empty() or gr.is_entering_door or gr.is_level_cleared:
					break
				if gr.door_seq.current_index != start_idx:
					break
				if gr.door_seq.state == "VISIBLE":
					gr.px = float(cur_e["x"]) + 6.0
					gr.py = float(cur_e["y"]) + 10.0
					gr.pvy = 0.0
				else:
					gr.pvy = 0.0
				gr.spawn_grace = 0.5
				gr.call("_step_simulation", 1.0 / 60.0)
				if int(gr.door_seq.get_visible_door_count()) > 1:
					l_err.append("multiple_doors_visible_transition")
					break
		# Step through the 4-phase door-entry animation to completion
		for _ef in range(95):
			if gr.is_level_cleared:
				break
			gr.call("_step_simulation", 1.0 / 60.0)

		var next_expected: String = "level_%03d" % (i + 1) if i < 100 else ""
		var unlocked_ok: bool = (next_expected == "") or bool(pm.call("is_level_unlocked", next_expected))
		if not gr.is_level_cleared or not bool(pm.call("is_level_completed", lid)) or not unlocked_ok:
			l_err.append("door_entry_completion_or_unlock_fail")
		else:
			complete_pass_count += 1

		if not l_err.is_empty():
			errors.append("%s: %s" % [lid, ", ".join(l_err)])

		level_rows.append({
			"num": i,
			"id": lid,
			"code": str(gr.level_def.get("ruleCardText", "")),
			"title": str(gr.level_def.get("title", "")),
			"doors": dseq_len,
			"blades": l_blades,
			"tridents": l_tridents,
			"popups": l_popups,
			"appear": l_appear,
			"status": "PASS" if l_err.is_empty() else "FAIL"
		})

	# Clean up save back to fresh default after suite
	pm.call("reset_all_progress")

	if safe_count == 100 and respawn_same_count == 100 and complete_pass_count == 100:
		passed_groups.append("E. All 100 Levels Runtime Validated in Godot 4.3 (0 keys, 100/100 max-1-door sequential, %d multi-door levels, 100/100 2s spawn-safe, 100/100 same-level respawn, 100/100 door-entry animation & sequential unlock, %d wall blades, %d wall tridents)" % [multi_door_levels, wall_blades_total, wall_tridents_total])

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
