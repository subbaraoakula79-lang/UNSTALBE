UNSTABLE — LOBBY MUSIC ASSET (WEB)
==================================

Installed Lobby track ("The Geometry of Stone" — user-supplied):
  /assets/aistudio/the_geometry_of_stone_20261214123254_72c98d2b.mp3
  /assets/audio/lobby_music.mp3 (synchronized canonical copy)

Behavior (managed automatically by src/game/soundEngine.ts):
- Plays and loops ONLY on the Main Lobby screen.
- Fades out and stops on every other screen (Loading, Gameplay, Level Select,
  Character Select, Settings, Touch Control Studio, Pause, Game Over, Level Complete).
- Pauses cleanly on tab hide / window blur and never duplicates.
- Controlled independently by Settings -> Music Volume (SFX Volume stays separate).
