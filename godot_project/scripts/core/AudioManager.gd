extends Node
class_name AudioManagerSingleton

## Procedural offline retro SFX synthesizer + Android haptic vibration manager.
## Uses Master bus directly so no external audio files or custom bus configs are required.

const SAMPLE_RATE: int = 22050
var _players: Array[AudioStreamPlayer] = []
var _streams: Dictionary = {}
var _cursor: int = 0

func _ready() -> void:
	for i in range(6):
		var p := AudioStreamPlayer.new()
		p.bus = "Master"
		add_child(p)
		_players.append(p)
	_build_procedural_sfx()

func _build_procedural_sfx() -> void:
	_streams["jump"] = _make_tone(320.0, 620.0, 0.09, 0.26, false)
	_streams["switch"] = _make_tone(520.0, 880.0, 0.11, 0.28, false)
	_streams["key_collect"] = _make_dual_chime(660.0, 990.0, 0.16, 0.30)
	_streams["door_unlock"] = _make_dual_chime(440.0, 1046.0, 0.24, 0.30)
	_streams["level_complete"] = _make_dual_chime(523.0, 1174.0, 0.32, 0.32)
	_streams["respawn"] = _make_tone(290.0, 580.0, 0.12, 0.22, false)
	_streams["trap_warning"] = _make_tone(360.0, 220.0, 0.08, 0.22, true)
	_streams["trap_activate"] = _make_tone(240.0, 130.0, 0.14, 0.28, true)
	_streams["spike_emerge"] = _make_tone(480.0, 920.0, 0.09, 0.27, true)
	_streams["trident_thrust"] = _make_tone(310.0, 115.0, 0.16, 0.30, true)
	_streams["blade_chase"] = _make_tone(180.0, 520.0, 0.24, 0.30, true)
	_streams["player_death"] = _make_tone(280.0, 75.0, 0.24, 0.32, true)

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
	if SettingsManager.sfx_volume <= 0.01:
		return
	if not _streams.has(event_name):
		return
	var p: AudioStreamPlayer = _players[_cursor]
	_cursor = (_cursor + 1) % _players.size()
	p.stream = _streams[event_name]
	p.volume_db = linear_to_db(clampf(SettingsManager.sfx_volume, 0.05, 1.0))
	p.play()

	if SettingsManager.vibration_enabled and OS.has_feature("mobile"):
		if event_name == "player_death":
			Input.vibrate_handheld(55)
		elif event_name == "blade_chase" or event_name == "trident_thrust" or event_name == "trap_activate" or event_name == "spike_emerge":
			Input.vibrate_handheld(26)
		elif event_name == "key_collect":
			Input.vibrate_handheld(18)
		elif event_name == "level_complete":
			Input.vibrate_handheld(40)
