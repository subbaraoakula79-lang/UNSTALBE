# UNSTABLE — Gameplay 2.0 Level Validation Report (All 100 Levels)

- **Engine**: Godot 4.3.stable (`--headless` automated runtime physics & state validation)
- **Key System**: 0 keys across all 100 levels (100% removed)
- **Sequential Doors**: 100/100 valid `doorSequence` (max 1 visible door at any moment; 61 multi-door levels, 39 single-door levels)
- **2.0s Idle Spawn Safety**: 100/100 PASS
- **Same-Level Death Respawn & Door/Trap Reset**: 100/100 PASS
- **4-Phase Door-Entry Animation & Sequential Unlock**: 100/100 PASS

| # | Level ID | Code | Title | Doors | Wall Blades | Wall Tridents | Popup Spikes | Appear Blocks | Status |
|---:|---|---|---|---:|---:|---:|---:|---:|---|
| 1 | `level_001` | 1-1 | The Room That Lies | 1 | 0 | 0 | 4 | 0 | **PASS** |
| 2 | `level_002` | 1-2 | The Patient Door | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 3 | `level_003` | 1-3 | Borrowed Ground | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 4 | `level_004` | 1-4 | Two-Sided Room | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 5 | `level_005` | 1-5 | The Room Remembers | 1 | 0 | 0 | 0 | 0 | **PASS** |
| 6 | `level_006` | 1-6 | Split Second | 2 | 1 | 0 | 2 | 0 | **PASS** |
| 7 | `level_007` | 1-7 | Shy Pedestal | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 8 | `level_008` | 1-8 | Ceiling Knock | 2 | 0 | 0 | 0 | 0 | **PASS** |
| 9 | `level_009` | 1-9 | Runaway Exit | 1 | 0 | 0 | 0 | 0 | **PASS** |
| 10 | `level_010` | 1-10 | Green Glitch Finale | 2 | 0 | 0 | 0 | 0 | **PASS** |
| 11 | `level_011` | 2-1 | Mind The Crack | 1 | 1 | 0 | 1 | 3 | **PASS** |
| 12 | `level_012` | 2-2 | Twin Sinkholes | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 13 | `level_013` | 2-3 | The Shy Lever | 1 | 0 | 1 | 1 | 0 | **PASS** |
| 14 | `level_014` | 2-4 | Vanishing Step | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 15 | `level_015` | 2-5 | Trapdoor Alley | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 16 | `level_016` | 2-6 | Slippery Seam | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 17 | `level_017` | 2-7 | The Moving Threshold | 1 | 0 | 0 | 2 | 0 | **PASS** |
| 18 | `level_018` | 2-8 | False Foundation | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 19 | `level_019` | 2-9 | Split Decision | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 20 | `level_020` | 2-10 | Cavern King | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 21 | `level_021` | 3-1 | Red Carpet | 2 | 0 | 1 | 1 | 0 | **PASS** |
| 22 | `level_022` | 3-2 | Needle Floor | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 23 | `level_023` | 3-3 | Sudden Lunge | 1 | 1 | 0 | 1 | 0 | **PASS** |
| 24 | `level_024` | 3-4 | Thorny Path | 2 | 0 | 0 | 2 | 0 | **PASS** |
| 25 | `level_025` | 3-5 | Bait And Jump | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 26 | `level_026` | 3-6 | Crimson Ambush | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 27 | `level_027` | 3-7 | Double Dart | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 28 | `level_028` | 3-8 | Spiked Landing | 2 | 0 | 0 | 1 | 3 | **PASS** |
| 29 | `level_029` | 3-9 | Razor Corridor | 1 | 0 | 1 | 1 | 0 | **PASS** |
| 30 | `level_030` | 3-10 | Crown Of Thorns | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 31 | `level_031` | 4-1 | Look Up | 1 | 1 | 0 | 2 | 0 | **PASS** |
| 32 | `level_032` | 4-2 | Heavy Stone | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 33 | `level_033` | 4-3 | Crushing Weight | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 34 | `level_034` | 4-4 | Falling Teeth | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 35 | `level_035` | 4-5 | Low Clearance | 2 | 1 | 0 | 1 | 3 | **PASS** |
| 36 | `level_036` | 4-6 | Slam Corridor | 2 | 0 | 1 | 1 | 0 | **PASS** |
| 37 | `level_037` | 4-7 | Trembling Roof | 1 | 0 | 1 | 1 | 0 | **PASS** |
| 38 | `level_038` | 4-8 | Double Press | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 39 | `level_039` | 4-9 | Stone Guillotine | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 40 | `level_040` | 4-10 | Skyfall Finale | 3 | 0 | 0 | 1 | 0 | **PASS** |
| 41 | `level_041` | 5-1 | Which Door? | 1 | 1 | 0 | 0 | 0 | **PASS** |
| 42 | `level_042` | 5-2 | Knock Knock | 2 | 0 | 1 | 1 | 3 | **PASS** |
| 43 | `level_043` | 5-3 | Runaway Key | 1 | 0 | 0 | 0 | 0 | **PASS** |
| 44 | `level_044` | 5-4 | The Liar’s Arch | 2 | 0 | 1 | 1 | 0 | **PASS** |
| 45 | `level_045` | 5-5 | Mirage Exit | 3 | 0 | 0 | 1 | 0 | **PASS** |
| 46 | `level_046` | 5-6 | Two Golden Doors | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 47 | `level_047` | 5-7 | Patrolling Lock | 1 | 1 | 0 | 0 | 0 | **PASS** |
| 48 | `level_048` | 5-8 | Decoy Ledge | 2 | 0 | 0 | 2 | 0 | **PASS** |
| 49 | `level_049` | 5-9 | Door On Wheels | 1 | 1 | 0 | 1 | 0 | **PASS** |
| 50 | `level_050` | 5-10 | Master Of Doors | 3 | 1 | 0 | 1 | 0 | **PASS** |
| 51 | `level_051` | 6-1 | Spinning Teeth | 1 | 0 | 1 | 1 | 0 | **PASS** |
| 52 | `level_052` | 6-2 | Gear Shift | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 53 | `level_053` | 6-3 | Bridge Over Saws | 1 | 1 | 0 | 1 | 0 | **PASS** |
| 54 | `level_054` | 6-4 | Pendulum Grind | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 55 | `level_055` | 6-5 | Iron Mill | 3 | 0 | 0 | 1 | 0 | **PASS** |
| 56 | `level_056` | 6-6 | Twin Rotors | 2 | 0 | 1 | 1 | 0 | **PASS** |
| 57 | `level_057` | 6-7 | Collapsing Catwalk | 2 | 0 | 1 | 1 | 0 | **PASS** |
| 58 | `level_058` | 6-8 | Clockwork Trap | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 59 | `level_059` | 6-9 | Sawtooth Sprint | 1 | 1 | 0 | 1 | 3 | **PASS** |
| 60 | `level_060` | 6-10 | Foundry Core | 3 | 0 | 0 | 1 | 0 | **PASS** |
| 61 | `level_061` | 7-1 | Spring Loaded | 1 | 1 | 0 | 0 | 0 | **PASS** |
| 62 | `level_062` | 7-2 | Black Ice | 2 | 0 | 0 | 2 | 0 | **PASS** |
| 63 | `level_063` | 7-3 | Trampoline Trap | 1 | 0 | 1 | 1 | 0 | **PASS** |
| 64 | `level_064` | 7-4 | Frostbite Ledge | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 65 | `level_065` | 7-5 | Ricochet Room | 3 | 1 | 0 | 0 | 0 | **PASS** |
| 66 | `level_066` | 7-6 | Glacier Gap | 2 | 0 | 1 | 1 | 3 | **PASS** |
| 67 | `level_067` | 7-7 | High Bounce Spike | 1 | 0 | 0 | 0 | 0 | **PASS** |
| 68 | `level_068` | 7-8 | Skating Over Pits | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 69 | `level_069` | 7-9 | Frozen Spring | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 70 | `level_070` | 7-10 | Vault Breaker | 3 | 0 | 0 | 1 | 0 | **PASS** |
| 71 | `level_071` | 8-1 | Don’t Look Back | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 72 | `level_072` | 8-2 | Marching Spikes | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 73 | `level_073` | 8-3 | Ticking Clock | 1 | 1 | 0 | 1 | 3 | **PASS** |
| 74 | `level_074` | 8-4 | Outrun The Wall | 2 | 0 | 1 | 1 | 0 | **PASS** |
| 75 | `level_075` | 8-5 | Panic Bridge | 3 | 0 | 1 | 1 | 0 | **PASS** |
| 76 | `level_076` | 8-6 | Relentless Iron | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 77 | `level_077` | 8-7 | Sprint Or Perish | 1 | 1 | 0 | 1 | 0 | **PASS** |
| 78 | `level_078` | 8-8 | Closing In | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 79 | `level_079` | 8-9 | No Time To Stop | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 80 | `level_080` | 8-10 | Wall Crusher | 3 | 0 | 1 | 1 | 0 | **PASS** |
| 81 | `level_081` | 9-1 | Triple Threat | 1 | 0 | 0 | 0 | 0 | **PASS** |
| 82 | `level_082` | 9-2 | Nothing Is Safe | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 83 | `level_083` | 9-3 | Sinkhole & Saw | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 84 | `level_084` | 9-4 | Slam & Lunge | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 85 | `level_085` | 9-5 | Gauntlet Of Lies | 3 | 1 | 0 | 0 | 0 | **PASS** |
| 86 | `level_086` | 9-6 | Betrayal Bridge | 2 | 0 | 1 | 2 | 0 | **PASS** |
| 87 | `level_087` | 9-7 | The Troll’s Hall | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 88 | `level_088` | 9-8 | Chain Reaction | 2 | 2 | 0 | 1 | 0 | **PASS** |
| 89 | `level_089` | 9-9 | Zero Trust | 1 | 1 | 0 | 0 | 0 | **PASS** |
| 90 | `level_090` | 9-10 | Gauntlet Finale | 2 | 0 | 1 | 1 | 3 | **PASS** |
| 91 | `level_091` | 10-1 | The Last Mile | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 92 | `level_092` | 10-2 | Hundredth Trick | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 93 | `level_093` | 10-3 | Shattered Floor | 1 | 0 | 0 | 1 | 0 | **PASS** |
| 94 | `level_094` | 10-4 | Phantom’s Trial | 2 | 0 | 1 | 1 | 0 | **PASS** |
| 95 | `level_095` | 10-5 | Cruel Geometry | 3 | 0 | 0 | 1 | 0 | **PASS** |
| 96 | `level_096` | 10-6 | Every Trap Awake | 2 | 1 | 0 | 1 | 0 | **PASS** |
| 97 | `level_097` | 10-7 | No Safe Ground | 1 | 1 | 0 | 1 | 3 | **PASS** |
| 98 | `level_098` | 10-8 | Architect’s Revenge | 2 | 0 | 0 | 1 | 0 | **PASS** |
| 99 | `level_099` | 10-9 | Edge Of Sanity | 1 | 0 | 1 | 1 | 0 | **PASS** |
| 100 | `level_100` | 10-10 | The Final Lie | 3 | 0 | 0 | 1 | 0 | **PASS** |
