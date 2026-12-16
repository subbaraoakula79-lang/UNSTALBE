extends Node
class_name AudioManagerSingleton

## Dry, punchy mechanical foley SFX synthesizer, single-player Lobby-only BGM
## controller, and Android haptic vibration manager for UNSTABLE.
##
## Music Rules (Strict):
## - NEVER generates or plays procedural/fake replacement music.
## - Loads ONLY a real supplied Lobby music asset when present at:
##     res://assets/audio/lobby_music.ogg | .mp3 | .wav
## - Plays & loops ONLY in screen context "lobby" (Main Lobby / Main Menu).
## - Fades out and stops on every other screen (loading, gameplay, level_select,
##   character_select, settings, touch_studio, progress, pause, game_over, level_complete).
## - Prevents duplicate music players and handles Android pause/resume/focus cleanly.
## - Music Volume controls Lobby BGM only; SFX Volume independently controls all SFX.

const SAMPLE_RATE: int = 22050
const LOBBY_CONTEXT: String = "lobby"
const BGM_FADE_IN_SEC: float = 0.35
const BGM_FADE_OUT_SEC: float = 0.25
const SILENT_DB: float = -48.0

const LOBBY_MUSIC_CANDIDATE_PATHS: Array[String] = [
	"res://assets/audio/lobby_music.ogg",
	"res://assets/audio/lobby_music.mp3",
	"res://assets/audio/lobby_music.wav"
]

const JUMP_SFX_CANDIDATE_PATHS: Array[String] = [
	"res://assets/audio/jump_sfx.ogg",
	"res://assets/audio/jump_sfx.mp3",
	"res://assets/audio/jump_sfx.wav"
]

const DEATH_SFX_CANDIDATE_PATHS: Array[String] = [
	"res://assets/audio/death_sfx.ogg",
	"res://assets/audio/death_sfx.mp3",
	"res://assets/audio/death_sfx.wav"
]

const BUTTON_TAP_SFX_CANDIDATE_PATHS: Array[String] = [
	"res://assets/audio/button_tap.ogg",
	"res://assets/audio/button_tap.mp3",
	"res://assets/audio/button_tap.wav"
]

var _players: Array[AudioStreamPlayer] = []
var _music_player: AudioStreamPlayer = null
var _streams: Dictionary = {}
var _music_stream: AudioStream = null
var _cursor: int = 0

var current_screen_context: String = "loading"
var lobby_music_asset_ready: bool = false
var lobby_music_asset_path: String = ""
var custom_jump_sfx_ready: bool = false
var custom_jump_sfx_path: String = ""
var custom_death_sfx_ready: bool = false
var custom_death_sfx_path: String = ""
var custom_button_tap_sfx_ready: bool = false
var custom_button_tap_sfx_path: String = ""
var _app_audio_paused: bool = false
var _music_fade_tween: Tween = null

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.bus = "Master"
		p.process_mode = Node.PROCESS_MODE_ALWAYS
		add_child(p)
		_players.append(p)

	# Single managed Lobby BGM player (never spawns duplicates)
	_music_player = AudioStreamPlayer.new()
	_music_player.name = "LobbyMusicPlayer"
	_music_player.bus = "Master"
	_music_player.process_mode = Node.PROCESS_MODE_ALWAYS
	add_child(_music_player)

	_build_procedural_sfx()
	load_custom_jump_sfx()
	load_custom_death_sfx()
	load_custom_button_tap_sfx()
	reload_supplied_lobby_music()

	if SettingsManager.has_signal("settings_changed"):
		SettingsManager.settings_changed.connect(_on_settings_changed)
	_sync_music_state(true)

func _disable_stream_loop(stream: AudioStream) -> void:
	if stream is AudioStreamWAV:
		(stream as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_DISABLED
	elif stream is AudioStreamOggVorbis:
		(stream as AudioStreamOggVorbis).loop = false
	elif stream is AudioStreamMP3:
		(stream as AudioStreamMP3).loop = false

func load_custom_jump_sfx() -> bool:
	custom_jump_sfx_ready = false
	custom_jump_sfx_path = ""
	for path in JUMP_SFX_CANDIDATE_PATHS:
		if ResourceLoader.exists(path):
			var loaded: Resource = load(path)
			if loaded is AudioStream:
				var stream: AudioStream = loaded as AudioStream
				_disable_stream_loop(stream)
				_streams["jump"] = stream
				custom_jump_sfx_ready = true
				custom_jump_sfx_path = path
				return true
		if FileAccess.file_exists(path) and path.ends_with(".mp3"):
			var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(path)
			if not raw_bytes.is_empty():
				var mp3_stream := AudioStreamMP3.new()
				mp3_stream.data = raw_bytes
				mp3_stream.loop = false
				_streams["jump"] = mp3_stream
				custom_jump_sfx_ready = true
				custom_jump_sfx_path = path
				return true
	return false

func load_custom_death_sfx() -> bool:
	custom_death_sfx_ready = false
	custom_death_sfx_path = ""
	for path in DEATH_SFX_CANDIDATE_PATHS:
		if ResourceLoader.exists(path):
			var loaded: Resource = load(path)
			if loaded is AudioStream:
				var stream: AudioStream = loaded as AudioStream
				_disable_stream_loop(stream)
				_streams["player_death"] = stream
				custom_death_sfx_ready = true
				custom_death_sfx_path = path
				return true
		if FileAccess.file_exists(path) and path.ends_with(".mp3"):
			var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(path)
			if not raw_bytes.is_empty():
				var mp3_stream := AudioStreamMP3.new()
				mp3_stream.data = raw_bytes
				mp3_stream.loop = false
				_streams["player_death"] = mp3_stream
				custom_death_sfx_ready = true
				custom_death_sfx_path = path
				return true
	return false

func load_custom_button_tap_sfx() -> bool:
	custom_button_tap_sfx_ready = false
	custom_button_tap_sfx_path = ""
	for path in BUTTON_TAP_SFX_CANDIDATE_PATHS:
		if ResourceLoader.exists(path):
			var loaded: Resource = load(path)
			if loaded is AudioStream:
				var stream: AudioStream = loaded as AudioStream
				_disable_stream_loop(stream)
				_streams["ui_click"] = stream
				_streams["ui_back"] = stream
				custom_button_tap_sfx_ready = true
				custom_button_tap_sfx_path = path
				return true
		if FileAccess.file_exists(path) and path.ends_with(".mp3"):
			var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(path)
			if not raw_bytes.is_empty():
				var mp3_stream := AudioStreamMP3.new()
				mp3_stream.data = raw_bytes
				mp3_stream.loop = false
				_streams["ui_click"] = mp3_stream
				_streams["ui_back"] = mp3_stream
				custom_button_tap_sfx_ready = true
				custom_button_tap_sfx_path = path
				return true
	return false

func reload_supplied_lobby_music() -> bool:
	_music_stream = null
	lobby_music_asset_ready = false
	lobby_music_asset_path = ""
	if _music_player != null:
		_music_player.stop()
		_music_player.stream = null

	for path in LOBBY_MUSIC_CANDIDATE_PATHS:
		if ResourceLoader.exists(path):
			var loaded: Resource = load(path)
			if loaded is AudioStream:
				register_lobby_music_stream(loaded as AudioStream, path)
				return true
		if FileAccess.file_exists(path) and path.ends_with(".mp3"):
			var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(path)
			if not raw_bytes.is_empty():
				var mp3_stream := AudioStreamMP3.new()
				mp3_stream.data = raw_bytes
				mp3_stream.loop = true
				register_lobby_music_stream(mp3_stream, path)
				return true
	return false

func register_lobby_music_stream(stream: AudioStream, source_path: String = "supplied") -> void:
	if stream == null:
		_music_stream = null
		lobby_music_asset_ready = false
		lobby_music_asset_path = ""
		if _music_player != null:
			_music_player.stop()
			_music_player.stream = null
		return

	_configure_stream_loop(stream)
	_music_stream = stream
	lobby_music_asset_ready = true
	lobby_music_asset_path = source_path
	if _music_player != null:
		_music_player.stream = _music_stream
	_sync_music_state(false)

func _configure_stream_loop(stream: AudioStream) -> void:
	if stream is AudioStreamWAV:
		(stream as AudioStreamWAV).loop_mode = AudioStreamWAV.LOOP_FORWARD
	elif stream is AudioStreamOggVorbis:
		(stream as AudioStreamOggVorbis).loop = true
	elif stream is AudioStreamMP3:
		(stream as AudioStreamMP3).loop = true

func _notification(what: int) -> void:
	match what:
		NOTIFICATION_APPLICATION_PAUSED, NOTIFICATION_APPLICATION_FOCUS_OUT, NOTIFICATION_WM_WINDOW_FOCUS_OUT:
			_app_audio_paused = true
			_kill_fade_tween()
			if _music_player != null and _music_player.playing:
				_music_player.stream_paused = true
		NOTIFICATION_APPLICATION_RESUMED, NOTIFICATION_APPLICATION_FOCUS_IN, NOTIFICATION_WM_WINDOW_FOCUS_IN:
			_app_audio_paused = false
			if _music_player != null and _music_player.stream_paused:
				_music_player.stream_paused = false
			_sync_music_state(false)

func _on_settings_changed(_settings: Dictionary) -> void:
	_sync_music_state(false)

func is_lobby_context(context_name: String = current_screen_context) -> bool:
	return context_name == LOBBY_CONTEXT

func should_lobby_music_play() -> bool:
	if _app_audio_paused:
		return false
	if not is_lobby_context(current_screen_context):
		return false
	if not lobby_music_asset_ready or _music_stream == null:
		return false
	return SettingsManager.get_effective_music_volume() > 0.01

func set_screen_context(context_name: String, immediate: bool = false) -> void:
	var normalized: String = context_name.strip_edges().to_lower()
	if normalized.is_empty():
		normalized = "gameplay"
	current_screen_context = normalized
	_sync_music_state(immediate)

func _get_target_bgm_db() -> float:
	var eff_vol: float = SettingsManager.get_effective_music_volume()
	return linear_to_db(clampf(eff_vol, 0.001, 1.0))

func _kill_fade_tween() -> void:
	if _music_fade_tween != null and is_instance_valid(_music_fade_tween):
		_music_fade_tween.kill()
	_music_fade_tween = null

func _sync_music_state(immediate: bool = false) -> void:
	if _music_player == null:
		return
	var is_headless: bool = DisplayServer.get_name() == "headless"
	var use_instant: bool = immediate or is_headless or SettingsManager.reduced_motion

	if not should_lobby_music_play():
		_kill_fade_tween()
		if not _music_player.playing and not _music_player.stream_paused:
			return
		if use_instant:
			_music_player.stream_paused = false
			_music_player.stop()
			_music_player.volume_db = SILENT_DB
		else:
			_music_fade_tween = create_tween()
			_music_fade_tween.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
			_music_fade_tween.tween_property(_music_player, "volume_db", SILENT_DB, BGM_FADE_OUT_SEC)
			_music_fade_tween.tween_callback(func():
				if _music_player != null and not should_lobby_music_play():
					_music_player.stream_paused = false
					_music_player.stop()
			)
		return

	# Lobby music is allowed and a real supplied asset is loaded
	var target_db: float = _get_target_bgm_db()
	if is_headless:
		_music_player.volume_db = target_db
		return

	_kill_fade_tween()
	if _music_player.stream != _music_stream:
		_music_player.stream = _music_stream
	_music_player.stream_paused = false

	if not _music_player.playing:
		if use_instant:
			_music_player.volume_db = target_db
			_music_player.play()
		else:
			_music_player.volume_db = SILENT_DB
			_music_player.play()
			_music_fade_tween = create_tween()
			_music_fade_tween.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
			_music_fade_tween.tween_property(_music_player, "volume_db", target_db, BGM_FADE_IN_SEC)
	else:
		# Already playing seamlessly: adjust volume without restarting or duplicating
		if use_instant:
			_music_player.volume_db = target_db
		else:
			_music_fade_tween = create_tween()
			_music_fade_tween.set_pause_mode(Tween.TWEEN_PAUSE_PROCESS)
			_music_fade_tween.tween_property(_music_player, "volume_db", target_db, 0.14)

func _build_procedural_sfx() -> void:
	_streams["ui_click"] = _make_mechanical_click(920.0, 480.0, 0.032, 0.20, 0.10)
	_streams["ui_back"] = _make_mechanical_click(620.0, 310.0, 0.042, 0.20, 0.08)
	_streams["jump"] = _make_sweep(220.0, 860.0, 0.22, 0.28, 0.08, 4.5)
	_streams["land"] = _make_sub_thud(155.0, 62.0, 0.038, 0.16, 0.12)
	_streams["switch"] = _make_mechanical_clack(540.0, 860.0, 0.085, 0.22)
	_streams["checkpoint"] = _make_vault_chime(523.25, 783.99, 0.16, 0.24)
	_streams["room_rotate"] = _make_sweep(210.0, 440.0, 0.18, 0.22, 0.12, 5.5)
	_streams["door_appear"] = _make_vault_chime(440.0, 659.25, 0.14, 0.22)
	_streams["door_vanish"] = _make_sweep(460.0, 175.0, 0.11, 0.22, 0.20, 7.5)
	_streams["door_open"] = _make_vault_latch(240.0, 490.0, 0.16, 0.26)
	_streams["door_close"] = _make_vault_latch(360.0, 150.0, 0.14, 0.26)
	_streams["level_complete"] = _make_vault_chime(523.25, 1046.5, 0.26, 0.28)
	_streams["respawn"] = _make_sweep(260.0, 540.0, 0.095, 0.20, 0.10, 8.0)
	_streams["trap_warning"] = _make_mechanical_click(360.0, 220.0, 0.045, 0.12, 0.06)
	_streams["trap_activate"] = _make_mechanical_clack(310.0, 130.0, 0.095, 0.26)
	_streams["spike_emerge"] = _make_metallic_snick(940.0, 1420.0, 0.055, 0.26)
	_streams["trident_thrust"] = _make_pneumatic_punch(380.0, 115.0, 0.110, 0.28)
	_streams["blade_chase"] = _make_gear_whir(210.0, 620.0, 0.140, 0.25)
	_streams["player_death"] = _make_death_impact(210.0, 58.0, 0.135, 0.30)

func _make_pcm_wav(samples: int, pcm: PackedByteArray) -> AudioStreamWAV:
	var wav := AudioStreamWAV.new()
	wav.format = AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate = SAMPLE_RATE
	wav.stereo = false
	wav.data = pcm
	return wav

func _hash_noise(idx: int) -> float:
	var x: int = (idx * 1103515245 + 12345) & 0x7FFFFFFF
	return (float(x % 2000) / 1000.0) - 1.0

func _make_mechanical_click(f0: float, f1: float, dur: float, amp: float, grit: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, minf(1.0, t * 2.5))
		phase += TAU * freq / float(SAMPLE_RATE)
		var tone: float = sin(phase) * 0.75 + sin(phase * 2.4) * 0.25
		var click_transient: float = _hash_noise(i) * grit * exp(-t * 18.0)
		var env: float = exp(-t * 10.5) * amp
		var s: int = clampi(int((tone * env + click_transient * amp) * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_sweep(f0: float, f1: float, dur: float, amp: float, grit: float, decay: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, 1.0 - pow(1.0 - t, 2.0))
		phase += TAU * freq / float(SAMPLE_RATE)
		var tri: float = 2.0 * absf(2.0 * fmod(phase / TAU, 1.0) - 1.0) - 1.0
		var tone: float = sin(phase) * 0.65 + tri * 0.35 + _hash_noise(i) * grit * exp(-t * 14.0)
		var env: float = minf(1.0, t * 32.0) * exp(-t * decay) * amp
		var s: int = clampi(int(tone * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_sub_thud(f0: float, f1: float, dur: float, amp: float, grit: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, minf(1.0, t * 2.2))
		phase += TAU * freq / float(SAMPLE_RATE)
		var body: float = sin(phase) + _hash_noise(i) * grit * exp(-t * 16.0)
		var env: float = exp(-t * 11.0) * amp
		var s: int = clampi(int(body * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_mechanical_clack(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = f0 if t < 0.38 else f1
		phase += TAU * freq / float(SAMPLE_RATE)
		var wave: float = sin(phase) * 0.60 + sin(phase * 2.15) * 0.25 + _hash_noise(i) * 0.22 * exp(-t * 20.0)
		var env: float = exp(-t * 9.5) * amp
		var s: int = clampi(int(wave * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_metallic_snick(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, t)
		phase += TAU * freq / float(SAMPLE_RATE)
		var metallic: float = sin(phase) * 0.55 + sin(phase * 2.75) * 0.25 + _hash_noise(i) * 0.45 * exp(-t * 14.0)
		var env: float = exp(-t * 12.0) * amp
		var s: int = clampi(int(metallic * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_pneumatic_punch(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, minf(1.0, t * 1.8))
		phase += TAU * freq / float(SAMPLE_RATE)
		var wave: float = sin(phase) * 0.68 + sin(phase * 3.1) * 0.14 + _hash_noise(i) * 0.30 * exp(-t * 9.0)
		var env: float = exp(-t * 8.0) * amp
		var s: int = clampi(int(wave * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_gear_whir(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	var mod_phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, t)
		phase += TAU * freq / float(SAMPLE_RATE)
		mod_phase += TAU * 58.0 / float(SAMPLE_RATE)
		var tooth: float = 0.72 + 0.28 * sin(mod_phase)
		var wave: float = (sin(phase) * 0.65 + sin(phase * 2.0) * 0.25) * tooth
		var env: float = minf(1.0, t * 24.0) * exp(-t * 5.2) * amp
		var s: int = clampi(int(wave * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_death_impact(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, minf(1.0, t * 2.1))
		phase += TAU * freq / float(SAMPLE_RATE)
		var sub: float = sin(phase) * 0.78 + sin(phase * 1.5) * 0.22
		var crunch: float = _hash_noise(i) * 0.38 * exp(-t * 15.0)
		var env: float = exp(-t * 7.2) * amp
		var s: int = clampi(int((sub + crunch) * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_vault_latch(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = f0 if t < 0.42 else f1
		phase += TAU * freq / float(SAMPLE_RATE)
		var latch: float = sin(phase) * 0.70 + sin(phase * 2.0) * 0.22 + _hash_noise(i) * 0.16 * exp(-t * 16.0)
		var env: float = exp(-t * 7.0) * amp
		var s: int = clampi(int(latch * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func _make_vault_chime(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = f0 if t < 0.42 else f1
		phase += TAU * freq / float(SAMPLE_RATE)
		var bell: float = sin(phase) * 0.75 + sin(phase * 2.0) * 0.20
		var env: float = minf(1.0, t * 40.0) * exp(-t * 4.8) * amp
		var s: int = clampi(int(bell * env * 32767.0), -32767, 32767)
		pcm[i * 2] = s & 0xFF
		pcm[i * 2 + 1] = (s >> 8) & 0xFF
	return _make_pcm_wav(samples, pcm)

func play_sfx(event_name: String) -> void:
	var eff_sfx: float = SettingsManager.get_effective_sfx_volume()
	if eff_sfx <= 0.01:
		return
	if not _streams.has(event_name):
		return
	if DisplayServer.get_name() != "headless":
		var p: AudioStreamPlayer = _players[_cursor]
		_cursor = (_cursor + 1) % _players.size()
		p.stream = _streams[event_name]
		p.pitch_scale = 0.94 if event_name == "ui_back" else 1.0
		p.volume_db = linear_to_db(clampf(eff_sfx, 0.05, 1.0))
		p.play()

	if SettingsManager.vibration_enabled and OS.has_feature("mobile"):
		if event_name == "player_death":
			Input.vibrate_handheld(55)
		elif event_name == "blade_chase" or event_name == "trident_thrust" or event_name == "trap_activate" or event_name == "spike_emerge":
			Input.vibrate_handheld(26)
		elif event_name == "door_vanish" or event_name == "door_open":
			Input.vibrate_handheld(18)
		elif event_name == "level_complete":
			Input.vibrate_handheld(40)
