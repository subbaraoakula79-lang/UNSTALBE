extends SceneTree

## Comprehensive Godot 4.3 Headless Runtime Verification Suite for UNSTABLE.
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

	# === A. STATIC SCRIPT, SCENE, AUTOLOAD & AUDIO VALIDATION ===
	var script_paths: Array[String] = [
		"res://scripts/core/AudioManager.gd",
		"res://scripts/core/CharacterManager.gd",
		"res://scripts/core/ProgressManager.gd",
		"res://scripts/core/SaveManager.gd",
		"res://scripts/core/SettingsManager.gd",
		"res://scripts/gameplay/CharacterSpriteDrawer.gd",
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
		"res://scripts/ui/MainMenu.gd",
	]
	for sp in script_paths:
		var res := ResourceLoader.load(sp)
		if res == null or not (res is GDScript) or not (res as GDScript).can_instantiate():
			errors.append("SCRIPT_LOAD_FAIL: " + sp)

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
			"jump", "switch", "key_collect", "door_unlock", "level_complete",
			"respawn", "trap_warning", "trap_activate", "spike_emerge",
			"trident_thrust", "blade_chase", "player_death"
		]
		for sfx_name in required_sfx:
			if not am._streams.has(sfx_name):
				errors.append("MISSING_SFX: " + sfx_name)

	if ldb == null or pm == null or sm == null:
		_finish(errors, passed_groups)
		return

	if int(ldb.call("get_level_count")) != 100 or ldb.worlds.size() != 10 or ldb.characters.size() != 5:
		errors.append("DATABASE_COUNT_MISMATCH")
	else:
		passed_groups.append("A. Static Scripts (19/19), Autoloads (6/6), Audio SFX (12/12) & DB (100 levels, 10 worlds, 5 chars)")

	# Scene instantiation: Player, MainMenu + all modals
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

	# === B. AUTOMATED GAMEPLAY, KEY PERSISTENCE, DOORS & CHARACTER PERSISTENCE ===
	# Reset save to clean state for deterministic test
	pm.call("reset_all_progress")

	# 1. Enter real door with 0/2 keys -> must kill player, never complete
	gr.call("_load_room", "level_001", false)
	gr.px = float(gr.door["x"]) + 4.0
	gr.py = float(gr.door["y"]) + 4.0
	gr.pvy = 0.0
	gr.call("_step_simulation", 1.0 / 60.0)
	if not gr.is_dead or gr.is_level_cleared:
		errors.append("DOOR_0_KEYS: entering locked door with 0/2 keys did not kill player")

	# 2. Collect key 1 -> die -> respawn -> verify current level preserved & key 1 persists (1/2)
	gr.call("_load_room", "level_015", false)
	var sw0: Dictionary = gr.switches[0]
	gr.px = float(sw0["x"])
	gr.py = float(sw0["y"]) - 4.0
	gr.call("_step_simulation", 1.0 / 60.0)
	if int(gr.call("_count_activated_switches")) != 1:
		errors.append("KEY_1_COLLECT_FAIL")

	# Enter locked door with 1/2 keys -> must die, respawn at level_015 with 1/2 still collected
	gr.px = float(gr.door["x"]) + 4.0
	gr.py = float(gr.door["y"]) + 4.0
	gr.pvy = 0.0
	gr.call("_step_simulation", 1.0 / 60.0)
	if not gr.is_dead or gr.is_level_cleared:
		errors.append("DOOR_1_KEY: entering locked door with 1/2 keys did not kill player")
	for _r1 in range(30):
		gr.call("_step_simulation", 1.0 / 60.0)
	if gr.is_dead or pm.current_level_id != "level_015" or int(gr.call("_count_activated_switches")) != 1 or bool(gr.door["open"]):
		errors.append("RESPAWN_1_KEY_FAIL: level=%s keys=%d open=%s" % [pm.current_level_id, int(gr.call("_count_activated_switches")), bool(gr.door["open"])])

	# 3. Collect key 2 (RELOCATING in level_015) -> same-frame door unlock -> die by pit fall -> respawn with 2/2 & door open
	var sw1: Dictionary = gr.switches[1]
	gr.px = float(sw1["x"])
	gr.py = float(sw1["y"]) - 12.0
	gr.pvy = 0.0
	gr.call("_step_simulation", 1.0 / 60.0) # relocates
	gr.px = float(sw1["x"])
	gr.py = float(sw1["y"]) - 12.0
	gr.pvy = 0.0
	gr.call("_step_simulation", 1.0 / 60.0) # collects & unlocks door on same frame
	if int(gr.call("_count_activated_switches")) != 2 or not bool(gr.door["open"]):
		errors.append("KEY_2_SAME_FRAME_UNLOCK_FAIL")

	# Die by falling into pit (below bottom floor boundary y > 356)
	gr.py = 380.0
	gr.pvy = 120.0
	gr.call("_step_simulation", 1.0 / 60.0)
	if not gr.is_dead:
		errors.append("PIT_DEATH_FAIL")
	for _r2 in range(30):
		gr.call("_step_simulation", 1.0 / 60.0)
	if gr.is_dead or pm.current_level_id != "level_015" or int(gr.call("_count_activated_switches")) != 2 or not bool(gr.door["open"]):
		errors.append("RESPAWN_2_KEYS_PIT_FAIL")

	# 4. Manual restart clears keys to 0/2
	gr.call("_trigger_manual_reset")
	if int(gr.call("_count_activated_switches")) != 0 or bool(gr.door["open"]):
		errors.append("MANUAL_RESET_CLEAR_KEYS_FAIL")

	# 5. Fake decoy door WITH 2/2 keys must kill player, never complete, and preserve 2/2 keys!
	var fake_level_id: String = ""
	for lv_raw in ldb.levels:
		var lv: Dictionary = lv_raw
		if lv.get("fakeDoors", []).size() > 0:
			fake_level_id = str(lv["id"])
			break
	if fake_level_id == "":
		errors.append("NO_FAKE_DOOR_LEVEL_FOUND")
	else:
		gr.call("_load_room", fake_level_id, false)
		for sw in gr.switches:
			sw["activated"] = true
			var sid: String = str(sw["def"].get("id", ""))
			if sid != "" and not (sid in gr.persisted_key_ids):
				gr.persisted_key_ids.append(sid)
		gr.door["open"] = true
		var fd: Dictionary = gr.fake_doors[0]
		gr.px = float(fd["x"]) + 4.0
		gr.py = float(fd["y"]) + 4.0
		gr.pvy = 0.0
		gr.call("_step_simulation", 1.0 / 60.0)
		if not gr.is_dead or gr.is_level_cleared:
			errors.append("FAKE_DOOR_2_KEYS_MUST_KILL")
		for _r3 in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		if gr.is_dead or pm.current_level_id != fake_level_id or int(gr.call("_count_activated_switches")) != 2 or not bool(gr.door["open"]):
			errors.append("FAKE_DOOR_RESPAWN_KEY_PRESERVE_FAIL")

	# 6. Enter REAL exit door with 2/2 keys -> completes level & unlocks level_002
	gr.call("_load_room", "level_001", false)
	for sw in gr.switches:
		sw["activated"] = true
	gr.door["open"] = true
	gr.px = float(gr.door["x"]) + 4.0
	gr.py = float(gr.door["y"]) + 4.0
	gr.pvy = 0.0
	gr.call("_step_simulation", 1.0 / 60.0)
	if not gr.is_level_cleared or not bool(pm.call("is_level_completed", "level_001")) or not bool(pm.call("is_level_unlocked", "level_002")):
		errors.append("REAL_DOOR_COMPLETION_FAIL")

	# 7. Character selection persists across death & level switch
	pm.unlocked_character_ids.append("char_pip")
	pm.call("select_character", "char_pip")
	gr.call("_load_room", "level_002", false)
	gr.call("_kill_player", "CHAR_PERSIST_TEST")
	for _r4 in range(30):
		gr.call("_step_simulation", 1.0 / 60.0)
	if pm.selected_character_id != "char_pip":
		errors.append("CHARACTER_SELECTION_LOST_ON_DEATH")

	# Restore clean default save
	pm.call("reset_all_progress")

	if errors.is_empty():
		passed_groups.append("B. Gameplay, Key Persistence (0/2, 1/2, 2/2), Real/Fake Doors, Respawn & Character Persistence")

	# === C. TRAP LIFECYCLE & RESET TESTS ===
	var helper_script: GDScript = load("res://scripts/gameplay/SurpriseTrapHelper.gd")

	# WALL_BLADE_EMERGE lifecycle
	var tb_def: Dictionary = {"x": 628.0, "y": 240.0, "w": 24.0, "h": 24.0, "triggerX": 300.0, "dashTargetX": 120.0, "dashSpeed": 200.0}
	var tb: Dictionary = {"def": tb_def, "type": "WALL_BLADE_EMERGE", "x": 628.0, "y": 240.0, "w": 24.0, "h": 24.0, "spin": 0.0, "state": "DORMANT", "timer": 0.0, "lethal": false, "dash_triggered": false}
	var b_act := false
	var b_cool := false
	var b_re := false
	var b_cue := ""
	for _i in range(400):
		var c: String = str(helper_script.call("step_wall_blade_emerge", tb, tb_def, 350.0, 235.0, 16.0, 22.0, 0.0, 1.0 / 60.0))
		if c != "":
			b_cue = c
		var st: String = str(tb["state"])
		if st == "ACTIVE": b_act = true
		elif st == "COOLDOWN": b_cool = true
		elif b_cool and st == "DORMANT":
			b_re = true
			break
	if not (b_act and b_cool and b_re and b_cue == "blade_chase"):
		errors.append("TRAP_WALL_BLADE_LIFECYCLE_FAIL")

	# WALL_TRIDENT lifecycle
	var tt_def: Dictionary = {"x": 626.0, "y": 240.0, "w": 56.0, "h": 16.0, "triggerX": 300.0, "dashTargetX": 560.0, "dashSpeed": 290.0}
	var tt: Dictionary = {"def": tt_def, "type": "WALL_TRIDENT", "x": 626.0, "y": 240.0, "w": 56.0, "h": 16.0, "spin": 0.0, "state": "DORMANT", "timer": 0.0, "lethal": false, "dash_triggered": false}
	var t_act := false
	var t_cool := false
	var t_re := false
	var t_cue := ""
	for _i2 in range(400):
		var c2: String = str(helper_script.call("step_wall_trident", tt, tt_def, 350.0, 235.0, 16.0, 22.0, 0.0, 1.0 / 60.0))
		if c2 != "":
			t_cue = c2
		var st2: String = str(tt["state"])
		if st2 == "ACTIVE": t_act = true
		elif st2 == "COOLDOWN": t_cool = true
		elif t_cool and st2 == "DORMANT":
			t_re = true
			break
	if not (t_act and t_cool and t_re and t_cue == "trident_thrust"):
		errors.append("TRAP_WALL_TRIDENT_LIFECYCLE_FAIL")

	# POPUP_SPIKES lifecycle & reset on death (tested in level_002)
	gr.call("_load_room", "level_002", false)
	var popup_hz: Dictionary = {}
	for hz in gr.hazards:
		if str(hz["type"]) == "POPUP_SPIKES":
			popup_hz = hz
			break
	if popup_hz.is_empty():
		errors.append("NO_POPUP_SPIKES_IN_L002")
	else:
		if str(popup_hz["state"]) != "DORMANT" or bool(popup_hz["lethal"]):
			errors.append("POPUP_SPIKES_NOT_DORMANT")
		gr.px = float(popup_hz["x"])
		gr.py = float(popup_hz["y"]) - 20.0
		for _p in range(20):
			gr.call("_step_simulation", 1.0 / 60.0)
			if str(popup_hz["state"]) == "ACTIVE":
				break
		if str(popup_hz["state"]) != "ACTIVE" or not bool(popup_hz["lethal"]):
			errors.append("POPUP_SPIKES_DID_NOT_ACTIVATE")
		# Kill & respawn -> popup spike must reset back to DORMANT
		gr.call("_kill_player", "SPIKE_RESET_TEST")
		for _r5 in range(30):
			gr.call("_step_simulation", 1.0 / 60.0)
		for hz2 in gr.hazards:
			if str(hz2["type"]) == "POPUP_SPIKES" and (str(hz2["state"]) != "DORMANT" or bool(hz2["lethal"])):
				errors.append("POPUP_SPIKES_DID_NOT_RESET_ON_RESPAWN")

	if errors.is_empty():
		passed_groups.append("C. Trap Lifecycles & Respawn Resets (WALL_BLADE_EMERGE, WALL_TRIDENT, POPUP_SPIKES)")

	# === D. ALL 100 LEVELS VALIDATION IN GODOT 4.3 RUNTIME ===
	var seen_keys: Dictionary = {}
	var safe_count: int = 0
	var wall_blades_total: int = 0
	var wall_tridents_total: int = 0
	for i in range(1, 101):
		var lid: String = "level_%03d" % i
		gr.call("_load_room", lid, false)
		if gr.switches.size() != 2:
			errors.append("%s: switch count=%d" % [lid, gr.switches.size()])
		for sw in gr.switches:
			var kid: String = str(sw["def"].get("id", ""))
			if kid == "" or seen_keys.has(kid):
				errors.append("%s: duplicate/empty key id '%s'" % [lid, kid])
			seen_keys[kid] = true
		if int(gr.door["required"]) != 2:
			errors.append("%s: door.required != 2" % lid)

		for hz in gr.hazards:
			var ht: String = str(hz["type"])
			if ht == "WALL_BLADE_EMERGE":
				wall_blades_total += 1
				var ox: float = float(hz["x"])
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					errors.append("%s: WALL_BLADE_EMERGE active at start" % lid)
				if ox > 16.0 and ox < 624.0:
					errors.append("%s: WALL_BLADE_EMERGE starts inside room (x=%s)" % [lid, ox])
			elif ht == "WALL_TRIDENT":
				wall_tridents_total += 1
				var tx: float = float(hz["x"])
				if str(hz["state"]) != "DORMANT" or bool(hz["lethal"]):
					errors.append("%s: WALL_TRIDENT active at start" % lid)
				if tx > 16.0 and tx < 624.0:
					errors.append("%s: WALL_TRIDENT starts inside room (x=%s)" % [lid, tx])

		# 2.0s idle spawn safety check in Godot 4.3 physics
		var died_idle: bool = false
		for _f in range(120):
			gr.call("_step_simulation", 1.0 / 60.0)
			if gr.is_dead:
				died_idle = true
				break
		if died_idle:
			errors.append("%s: died while standing idle (%s)" % [lid, gr.death_reason])
		else:
			safe_count += 1

	if safe_count == 100 and seen_keys.size() == 200:
		passed_groups.append("D. All 100 Levels Validated in Godot 4.3 (200 unique keys, 100/100 2s spawn-safe, %d wall blades, %d wall tridents hidden in walls)" % [wall_blades_total, wall_tridents_total])

	gr.queue_free()
	_finish(errors, passed_groups)

func _finish(errors: Array[String], passed_groups: Array[String]) -> void:
	print("=== UNSTABLE GODOT 4.3 AUTOMATED SUITE RESULTS ===")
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
