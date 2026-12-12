extends Node
class_name AudioManagerSingleton

## Procedural offline retro SFX synthesizer, seamless dark-synth background music loop,
## and Android haptic vibration manager for UNSTABLE.
## Responds in real time to SettingsManager music/SFX volume and mute toggles.

const SAMPLE_RATE: int = 22050
var _players: Array[AudioStreamPlayer] = []
var _music_player: AudioStreamPlayer = null
var _streams: Dictionary = {}
var _music_stream: AudioStreamWAV = null
var _cursor: int = 0

func _ready() -> void:
	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.bus = "Master"
		add_child(p)
		_players.append(p)

	_music_player = AudioStreamPlayer.new()
	_music_player.bus = "Master"
	add_child(_music_player)

	_build_procedural_sfx()
	_music_stream = _build_ambient_music_loop()
	_music_player.stream = _music_stream

	if SettingsManager.has_signal("settings_changed"):
		SettingsManager.settings_changed.connect(_on_settings_changed)
	_sync_music_state()

func _on_settings_changed(_settings: Dictionary) -> void:
	_sync_music_state()

func _sync_music_state() -> void:
	if _music_player == null or _music_stream == null:
		return
	var eff_vol: float = SettingsManager.get_effective_music_volume()
	if eff_vol <= 0.01:
		if _music_player.playing:
			_music_player.stop()
	else:
		# Subtle atmospheric music bed (-10 dB ceiling so SFX always cuts cleanly through)
		_music_player.volume_db = linear_to_db(clampf(eff_vol * 0.34, 0.01, 0.45))
		if not _music_player.playing and DisplayServer.get_name() != "headless":
			_music_player.play()

func _build_procedural_sfx() -> void:
	_streams["ui_click"] = _make_tone(560.0, 740.0, 0.055, 0.22, false)
	_streams["ui_back"] = _make_tone(420.0, 280.0, 0.065, 0.22, false)
	_streams["jump"] = _make_tone(320.0, 620.0, 0.09, 0.26, false)
	_streams["switch"] = _make_tone(520.0, 880.0, 0.11, 0.24, false)
	_streams["door_appear"] = _make_dual_chime(420.0, 660.0, 0.16, 0.26)
	_streams["door_vanish"] = _make_tone(520.0, 190.0, 0.14, 0.26, true)
	_streams["door_open"] = _make_dual_chime(440.0, 880.0, 0.20, 0.28)
	_streams["door_close"] = _make_tone(340.0, 180.0, 0.14, 0.25, false)
	_streams["level_complete"] = _make_dual_chime(523.0, 1174.0, 0.30, 0.32)
	_streams["respawn"] = _make_tone(290.0, 580.0, 0.11, 0.22, false)
	_streams["trap_warning"] = _make_tone(360.0, 220.0, 0.08, 0.20, true)
	_streams["trap_activate"] = _make_tone(240.0, 130.0, 0.14, 0.28, true)
	_streams["spike_emerge"] = _make_tone(480.0, 920.0, 0.09, 0.27, true)
	_streams["trident_thrust"] = _make_tone(330.0, 110.0, 0.16, 0.30, true)
	_streams["blade_chase"] = _make_tone(180.0, 560.0, 0.22, 0.30, true)
	_streams["player_death"] = _make_tone(280.0, 75.0, 0.22, 0.32, true)

func _build_ambient_music_loop() -> AudioStreamWAV:
	# 6.4-second seamless dark minimal synth arpeggio + deep sub-bass pulse (D minor)
	var step_sec: float = 0.20
	var arp_notes: Array[float] = [
		293.66, 349.23, 440.00, 523.25, 440.00, 349.23, 293.66, 261.63,
		220.00, 293.66, 349.23, 440.00, 349.23, 293.66, 261.63, 220.00,
		233.08, 293.66, 349.23, 466.16, 349.23, 293.66, 233.08, 220.00,
		261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 261.63
	]
	var bass_notes: Array[float] = [
		73.42, 73.42, 73.42, 73.42, 73.42, 73.42, 73.42, 73.42,
		55.00, 55.00, 55.00, 55.00, 55.00, 55.00, 55.00, 55.00,
		58.27, 58.27, 58.27, 58.27, 58.27, 58.27, 58.27, 58.27,
		65.41, 65.41, 65.41, 65.41, 65.41, 65.41, 65.41, 65.41
	]
	var samples_per_step: int = int(SAMPLE_RATE * step_sec)
	var total_samples: int = samples_per_step * arp_notes.size()
	var pcm := PackedByteArray()
	pcm.resize(total_samples * 2)

	var arp_phase: float = 0.0
	var bass_phase: float = 0.0
	for s_idx in range(arp_notes.size()):
		var f_arp: float = arp_notes[s_idx]
		var f_bass: float = bass_notes[s_idx]
		for i in range(samples_per_step):
			var sample_pos: int = s_idx * samples_per_step + i
			var t_step: float = float(i) / float(samples_per_step)
			arp_phase += TAU * f_arp / float(SAMPLE_RATE)
			bass_phase += TAU * f_bass / float(SAMPLE_RATE)
			# Soft triangle-like arp + warm sine sub-bass
			var arp_wave: float = sin(arp_phase) * 0.7 + sin(arp_phase * 2.0) * 0.2
			var arp_env: float = minf(1.0, t_step * 14.0) * (1.0 - t_step * 0.72)
			var bass_wave: float = sin(bass_phase) * 0.75 + sin(bass_phase * 2.0) * 0.15
			var bass_env: float = 0.65 + 0.35 * (1.0 - t_step)
			var mix: float = (arp_wave * arp_env * 0.20 + bass_wave * bass_env * 0.24)
			var sample_i16: int = clampi(int(mix * 32767.0), -32767, 32767)
			pcm[sample_pos * 2] = sample_i16 & 0xFF
			pcm[sample_pos * 2 + 1] = (sample_i16 >> 8) & 0xFF

	var wav := AudioStreamWAV.new()
	wav.format = AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate = SAMPLE_RATE
	wav.stereo = false
	wav.loop_mode = AudioStreamWAV.LOOP_FORWARD
	wav.loop_begin = 0
	wav.loop_end = total_samples
	wav.data = pcm
	return wav

func _make_dual_chime(f0: float, f1: float, dur: float, amp: float) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = f0 if t < 0.45 else f1
		phase += TAU * freq / float(SAMPLE_RATE)
		var wave: float = 1.0 if sin(phase) >= 0.0 else -1.0
		var env: float = (1.0 - t * 0.85) * amp
		var sample_i16: int = clampi(int(wave * env * 32767.0), -32767, 32767)
		pcm[i * 2] = sample_i16 & 0xFF
		pcm[i * 2 + 1] = (sample_i16 >> 8) & 0xFF
	var wav := AudioStreamWAV.new()
	wav.format = AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate = SAMPLE_RATE
	wav.stereo = false
	wav.data = pcm
	return wav

func _make_tone(f0: float, f1: float, dur: float, amp: float, harsh: bool) -> AudioStreamWAV:
	var samples: int = max(1, int(SAMPLE_RATE * dur))
	var pcm := PackedByteArray()
	pcm.resize(samples * 2)
	var phase: float = 0.0
	for i in range(samples):
		var t: float = float(i) / float(samples)
		var freq: float = lerpf(f0, f1, t)
		phase += TAU * freq / float(SAMPLE_RATE)
		var wave: float = (1.0 if sin(phase) >= 0.0 else -1.0) if not harsh else (2.0 * fmod(phase / TAU, 1.0) - 1.0)
		var env: float = (1.0 - t) * amp
		var sample_i16: int = clampi(int(wave * env * 32767.0), -32767, 32767)
		pcm[i * 2] = sample_i16 & 0xFF
		pcm[i * 2 + 1] = (sample_i16 >> 8) & 0xFF
	var wav := AudioStreamWAV.new()
	wav.format = AudioStreamWAV.FORMAT_16_BITS
	wav.mix_rate = SAMPLE_RATE
	wav.stereo = false
	wav.data = pcm
	return wav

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
