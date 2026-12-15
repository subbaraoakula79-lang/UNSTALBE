UNSTABLE — LOBBY MUSIC ASSET (GODOT / ANDROID)
==============================================

Installed Lobby track:
  res://assets/audio/lobby_music.mp3  ("The Geometry of Stone" — user-supplied)

Behavior (managed automatically by AudioManager.gd):
- Loops smoothly ONLY on the Main Lobby screen.
- Fades out and stops on every other screen (Loading, Gameplay, Level Select,
  Character Select, Settings, Touch Control Studio, Progress, Pause, Game Over,
  Level Complete).
- Pauses cleanly on Android app backgrounding / focus loss and never duplicates.
- Controlled independently by Settings -> Music Volume (SFX Volume stays separate).
- Automatically included in Android APK exports via export_presets.cfg include_filter.
