// Auto-synced from godot_project/data/levels_20.json (PDF Specification Single Source of Truth)
export const RAW_LEVELS_DATA = {
  "worlds": [
    {
      "id": "world_01",
      "number": 1,
      "title": "Sun-Baked Vault I",
      "subtitle": "VAULT I",
      "themeDesc": "Levels 01–05: Learning to distrust the room.",
      "coreMechanicFocus": "Sudden spikes, opposite-wall blades, hidden walls, door traps, following spikes",
      "levelIds": [
        "level_001",
        "level_002",
        "level_003",
        "level_004",
        "level_005"
      ],
      "palette": {
        "bgTop": "#D9A04C",
        "bgBottom": "#C48430",
        "tilePrimary": "#1A130D",
        "tileBorder": "#0F0A06",
        "accent": "#F5C724",
        "capTop": "#2D2016"
      }
    },
    {
      "id": "world_02",
      "number": 2,
      "title": "Sun-Baked Vault II",
      "subtitle": "VAULT II",
      "themeDesc": "Levels 06–10: Unpredictable chambers.",
      "coreMechanicFocus": "Moving floors, rear-following spikes, collapsing bridges, rotating rooms",
      "levelIds": [
        "level_006",
        "level_007",
        "level_008",
        "level_009",
        "level_010"
      ],
      "palette": {
        "bgTop": "#CE9142",
        "bgBottom": "#B5762C",
        "tilePrimary": "#19120C",
        "tileBorder": "#0E0906",
        "accent": "#F5C724",
        "capTop": "#302116"
      }
    },
    {
      "id": "world_03",
      "number": 3,
      "title": "Sun-Baked Vault III",
      "subtitle": "VAULT III",
      "themeDesc": "Levels 11–15: Advanced deception.",
      "coreMechanicFocus": "Ceiling traps, disappearing routes, echo shadows, vertical descent, one-way vaults",
      "levelIds": [
        "level_011",
        "level_012",
        "level_013",
        "level_014",
        "level_015"
      ],
      "palette": {
        "bgTop": "#BE8242",
        "bgBottom": "#9E652E",
        "tilePrimary": "#17110C",
        "tileBorder": "#0D0906",
        "accent": "#E53935",
        "capTop": "#2B1D14"
      }
    },
    {
      "id": "world_04",
      "number": 4,
      "title": "Sun-Baked Vault IV",
      "subtitle": "VAULT IV",
      "themeDesc": "Levels 16–20: Extreme vault challenge.",
      "coreMechanicFocus": "Double deceptions, shifting vaults, trap symphonies, 8-chamber Final Lie",
      "levelIds": [
        "level_016",
        "level_017",
        "level_018",
        "level_019",
        "level_020"
      ],
      "palette": {
        "bgTop": "#B2763A",
        "bgBottom": "#8C5624",
        "tilePrimary": "#150F0B",
        "tileBorder": "#0A0705",
        "accent": "#F5C724",
        "capTop": "#281B12"
      }
    }
  ],
  "levels": [
    {
      "id": "level_001",
      "number": 1,
      "worldId": "world_01",
      "title": "FIRST MISTAKE",
      "chamberCount": 3,
      "chamberNames": [
        "Entrance",
        "Deceptive Span",
        "Shifting Exit"
      ],
      "mainMechanic": "Sudden ahead spikes, opposite-wall blades, moving exit door",
      "twistDescription": "Three chambers introduce sudden 2px-ahead spikes, opposite-wall blades, a dropping stone tile, and an exit that dodges on approach.",
      "purpose": "01 — FIRST MISTAKE",
      "ruleCardText": "FIRST MISTAKE",
      "roomWidth": 1120,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1036,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l01_real",
          "x": 1036,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "doorDeception": {
        "approachMoves": [
          {
            "triggerDistance": 64,
            "targetX": 894,
            "targetY": 198,
            "speed": 340
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1120,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1104,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 368,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 376,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor_a",
          "x": 384,
          "y": 300,
          "w": 120,
          "h": 60
        },
        {
          "id": "c2_drop_tile",
          "x": 504,
          "y": 300,
          "w": 68,
          "h": 60,
          "triggerX": 492,
          "chaosTargetY": 396
        },
        {
          "id": "c2_floor_b",
          "x": 572,
          "y": 300,
          "w": 180,
          "h": 60
        },
        {
          "id": "c2_step",
          "x": 468,
          "y": 244,
          "w": 64,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 744,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_floor",
          "x": 752,
          "y": 300,
          "w": 352,
          "h": 60
        },
        {
          "id": "c3_ledge",
          "x": 860,
          "y": 236,
          "w": 96,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l01_ahead_1",
          "x": 196,
          "y": 286,
          "w": 32,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 140,
          "aheadMaxX": 310,
          "triggerRect": {
            "x": 158,
            "y": 240,
            "w": 72,
            "h": 64
          }
        },
        {
          "id": "l01_pop_2",
          "x": 634,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 598,
            "y": 240,
            "w": 70,
            "h": 64
          }
        },
        {
          "id": "l01_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 280,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 758,
          "y": 266,
          "dashTargetX": 575.36,
          "triggerRect": {
            "x": 543.36,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l01_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 280,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 722,
          "y": 240,
          "dashTargetX": 920.96,
          "triggerRect": {
            "x": 804,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l01_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 280,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 216,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 170,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l01_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 298,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 509,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 463,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l01_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 280,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 583,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 537,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l01_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 345,
          "retractSpeed": 269,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 384,
          "x": 284,
          "y": 246,
          "dashTargetX": 370,
          "triggerRect": {
            "x": 426,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l01_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 345,
          "retractSpeed": 269,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 939,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 895,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_002",
      "number": 2,
      "worldId": "world_01",
      "title": "WRONG DIRECTION",
      "chamberCount": 4,
      "chamberNames": [
        "Sweep Entry",
        "Counter Sweep",
        "Hidden Wall Passage",
        "Reverse Exit"
      ],
      "mainMechanic": "Opposite-direction floor spike sweeps and hidden wall passage",
      "twistDescription": "Four chambers pair opposing RTL and LTR ground sweeps with a seemingly solid wall that opens into a hidden passage.",
      "purpose": "02 — WRONG DIRECTION",
      "ruleCardText": "WRONG DIRECTION",
      "roomWidth": 1400,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1318,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l02_real",
          "x": 1318,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1400,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1384,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 340,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 348,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor",
          "x": 356,
          "y": 300,
          "w": 348,
          "h": 60
        },
        {
          "id": "c2_perch",
          "x": 500,
          "y": 238,
          "w": 68,
          "h": 14
        },
        {
          "id": "c3_arch_top",
          "x": 696,
          "y": 24,
          "w": 20,
          "h": 196
        },
        {
          "id": "c3_hidden_wall",
          "x": 696,
          "y": 220,
          "w": 20,
          "h": 80,
          "visibility": "FAKE_WALL",
          "triggerX": 656
        },
        {
          "id": "c3_floor",
          "x": 704,
          "y": 300,
          "w": 344,
          "h": 60
        },
        {
          "id": "c3_step",
          "x": 840,
          "y": 242,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_3",
          "x": 1040,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_floor",
          "x": 1048,
          "y": 300,
          "w": 336,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l02_sweep_rtl",
          "x": 312,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerX": 150,
          "dashTargetX": 96,
          "dashSpeed": 225,
          "retractAfterSweep": true
        },
        {
          "id": "l02_sweep_ltr",
          "x": 382,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerX": 430,
          "dashTargetX": 636,
          "dashSpeed": 235,
          "retractAfterSweep": true
        },
        {
          "id": "l02_pop_hidden",
          "x": 924,
          "y": 286,
          "w": 32,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 860,
          "aheadMaxX": 990,
          "triggerRect": {
            "x": 880,
            "y": 240,
            "w": 70,
            "h": 64
          }
        },
        {
          "id": "l02_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 283.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1054,
          "y": 266,
          "dashTargetX": 882.88,
          "triggerRect": {
            "x": 850.88,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l02_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 301.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.68,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1390,
          "y": 240,
          "dashTargetX": 1189.12,
          "triggerRect": {
            "x": 1141.12,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l02_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 283.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.34,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1018,
          "y": 240,
          "dashTargetX": 1209.28,
          "triggerRect": {
            "x": 1100,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l02_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 283.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 215,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 169,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l02_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 283.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.34,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 475,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 429,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l02_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 301.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 872,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 826,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l02_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 348.5,
          "retractSpeed": 272,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1384,
          "x": 1388,
          "y": 246,
          "dashTargetX": 1302,
          "triggerRect": {
            "x": 1248,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l02_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 348.5,
          "retractSpeed": 272,
          "holdDuration": 0.34,
          "activationDelay": 0.82,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1191,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1147,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l02_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 370.5,
          "retractSpeed": 289,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 126,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 82,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_003",
      "number": 3,
      "worldId": "world_01",
      "title": "CROSS ATTACK",
      "chamberCount": 4,
      "chamberNames": [
        "Cross Corridor",
        "Vanishing Ceiling",
        "Vertical Shaft",
        "Cross Finale"
      ],
      "mainMechanic": "Left/right cross blades, vertical directional attacks, disappearing ceiling",
      "twistDescription": "Staggered horizontal and vertical blade/trident phases combine with a false ceiling slab that vanishes mid-jump.",
      "purpose": "03 — CROSS ATTACK",
      "ruleCardText": "CROSS ATTACK",
      "roomWidth": 1480,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1396,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l03_real",
          "x": 1396,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1480,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1464,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 364,
          "h": 60
        },
        {
          "id": "c1_ledge",
          "x": 184,
          "y": 240,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_1",
          "x": 372,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor",
          "x": 380,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "c2_disappear_ceil",
          "x": 428,
          "y": 126,
          "w": 248,
          "h": 20,
          "visibility": "DISAPPEARING_CEILING",
          "triggerX": 472
        },
        {
          "id": "c2_mid_step",
          "x": 526,
          "y": 238,
          "w": 68,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 748,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_floor_a",
          "x": 756,
          "y": 300,
          "w": 132,
          "h": 60
        },
        {
          "id": "c3_bridge",
          "x": 888,
          "y": 266,
          "w": 96,
          "h": 14
        },
        {
          "id": "c3_floor_b",
          "x": 984,
          "y": 300,
          "w": 144,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1120,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_floor",
          "x": 1128,
          "y": 300,
          "w": 336,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l03_ceil_drop_1",
          "x": 484,
          "y": 146,
          "w": 40,
          "h": 14,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 462,
            "y": 146,
            "w": 72,
            "h": 156
          },
          "fallSpeed": 320
        },
        {
          "id": "l03_ceil_drop_2",
          "x": 598,
          "y": 146,
          "w": 40,
          "h": 14,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 576,
            "y": 146,
            "w": 72,
            "h": 156
          },
          "fallSpeed": 335
        },
        {
          "id": "l03_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 287,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1470,
          "y": 266,
          "dashTargetX": 1302.72,
          "triggerRect": {
            "x": 1270.72,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l03_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 287,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 240,
          "dashTargetX": 190.72,
          "triggerRect": {
            "x": 68,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l03_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 305,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 350,
          "y": 214,
          "dashTargetX": 580,
          "triggerRect": {
            "x": 456,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l03_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 287,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 726,
          "y": 266,
          "dashTargetX": 934.56,
          "triggerRect": {
            "x": 856,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l03_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 287,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 489,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 443,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l03_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 305,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 920,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 874,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l03_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 287,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 994,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 948,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l03_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 352,
          "retractSpeed": 275,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 380,
          "x": 384,
          "y": 246,
          "dashTargetX": 298,
          "triggerRect": {
            "x": 244,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l03_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 374,
          "retractSpeed": 292,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 756,
          "x": 760,
          "y": 274,
          "dashTargetX": 660,
          "triggerRect": {
            "x": 592,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l03_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 352,
          "retractSpeed": 275,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 756,
          "x": 656,
          "y": 246,
          "dashTargetX": 742,
          "triggerRect": {
            "x": 798,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l03_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 352,
          "retractSpeed": 275,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 190,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 146,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l03_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 352,
          "retractSpeed": 275,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 854,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 810,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l03_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 374,
          "retractSpeed": 292,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 1305,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1261,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_004",
      "number": 4,
      "worldId": "world_01",
      "title": "DOOR TRAP",
      "chamberCount": 3,
      "chamberNames": [
        "False Welcome",
        "Twin Door Trap",
        "The Real Exit"
      ],
      "mainMechanic": "Identical lethal fake doors and scripted real-exit movement",
      "twistDescription": "Three chambers filled with identical lethal fake exits; the real door relocates along a scripted deception path.",
      "purpose": "04 — DOOR TRAP",
      "ruleCardText": "DOOR TRAP",
      "roomWidth": 1220,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1082,
        "y": 186,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l04_real",
          "x": 1082,
          "y": 186,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [
        {
          "id": "l04_fake_1",
          "x": 586,
          "y": 192,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        },
        {
          "id": "l04_fake_2",
          "x": 1138,
          "y": 262,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        }
      ],
      "doorDeception": {
        "zoneRect": {
          "x": 830,
          "y": 24,
          "w": 368,
          "h": 276
        },
        "timedMoves": [
          {
            "atTime": 1.6,
            "targetX": 910,
            "targetY": 186,
            "speed": 340,
            "leaveFakeAtOldPos": false
          },
          {
            "atTime": 3.4,
            "swapWithFakeId": "l04_fake_2",
            "speed": 350
          }
        ],
        "approachMoves": [
          {
            "triggerDistance": 58,
            "targetX": 910,
            "targetY": 186,
            "speed": 360
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1220,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1204,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 400,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 408,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c2_floor",
          "x": 416,
          "y": 300,
          "w": 408,
          "h": 60
        },
        {
          "id": "c2_upper",
          "x": 540,
          "y": 230,
          "w": 120,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 816,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c3_floor",
          "x": 824,
          "y": 300,
          "w": 380,
          "h": 60
        },
        {
          "id": "c3_upper_l",
          "x": 880,
          "y": 224,
          "w": 88,
          "h": 14
        },
        {
          "id": "c3_upper_r",
          "x": 1052,
          "y": 224,
          "w": 88,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l04_pop_1",
          "x": 264,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 230,
            "y": 240,
            "w": 68,
            "h": 64
          }
        },
        {
          "id": "l04_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 290.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 830,
          "y": 266,
          "dashTargetX": 628.16,
          "triggerRect": {
            "x": 596.16,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l04_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 308.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1210,
          "y": 240,
          "dashTargetX": 1004,
          "triggerRect": {
            "x": 956,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l04_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 290.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 422,
          "y": 214,
          "dashTargetX": 224,
          "triggerRect": {
            "x": 160,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l04_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 290.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 794,
          "y": 240,
          "dashTargetX": 1006.4,
          "triggerRect": {
            "x": 876,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l04_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 290.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 151,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 105,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l04_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 290.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 597,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 551,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l04_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 308.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1051,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 1005,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l04_blade_T_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 290.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 218,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 172,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l04_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 355.5,
          "retractSpeed": 277,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1204,
          "x": 1208,
          "y": 246,
          "dashTargetX": 1122,
          "triggerRect": {
            "x": 1068,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l04_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 355.5,
          "retractSpeed": 277,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 416,
          "x": 316,
          "y": 246,
          "dashTargetX": 402,
          "triggerRect": {
            "x": 458,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l04_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 377.5,
          "retractSpeed": 294,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 824,
          "x": 724,
          "y": 274,
          "dashTargetX": 824,
          "triggerRect": {
            "x": 888,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l04_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 355.5,
          "retractSpeed": 277,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 944,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 900,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_005",
      "number": 5,
      "worldId": "world_01",
      "title": "FORGOTTEN ROUTE",
      "chamberCount": 6,
      "chamberNames": [
        "Old Entry",
        "Stalking Floor",
        "Sunken Step",
        "Broken Arch",
        "Vault Checkpoint",
        "Forgotten Exit"
      ],
      "mainMechanic": "Six-chamber navigation, ground-following spikes, late checkpoint",
      "twistDescription": "Six long chambers introduce ground-following spikes and an authored checkpoint right before the final two chambers.",
      "purpose": "05 — FORGOTTEN ROUTE",
      "ruleCardText": "FORGOTTEN ROUTE",
      "roomWidth": 2160,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2076,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l05_real",
          "x": 2076,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2160,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2144,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 352,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 360,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor",
          "x": 368,
          "y": 300,
          "w": 356,
          "h": 60
        },
        {
          "id": "c2_step",
          "x": 520,
          "y": 240,
          "w": 68,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 716,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_floor_a",
          "x": 724,
          "y": 300,
          "w": 120,
          "h": 60
        },
        {
          "id": "c3_mid",
          "x": 896,
          "y": 272,
          "w": 72,
          "h": 16
        },
        {
          "id": "c3_floor_b",
          "x": 1004,
          "y": 300,
          "w": 80,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1076,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_floor",
          "x": 1084,
          "y": 300,
          "w": 356,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1432,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c5_floor",
          "x": 1440,
          "y": 300,
          "w": 356,
          "h": 60
        },
        {
          "id": "c5_step",
          "x": 1612,
          "y": 238,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_5",
          "x": 1788,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c6_floor",
          "x": 1796,
          "y": 300,
          "w": 348,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l05",
          "x": 1474,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1476,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l05_follow_1",
          "x": 400,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 384,
          "followMaxX": 676,
          "followSpeed": 158,
          "triggerRect": {
            "x": 432,
            "y": 240,
            "w": 220,
            "h": 64
          }
        },
        {
          "id": "l05_follow_2",
          "x": 1500,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "SWEEP_RTL",
          "followMinX": 1510,
          "followMaxX": 1756,
          "sweepSpeed": 220,
          "triggerRect": {
            "x": 1528,
            "y": 240,
            "w": 180,
            "h": 64
          }
        },
        {
          "id": "l05_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 294,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2150,
          "y": 266,
          "dashTargetX": 1976.96,
          "triggerRect": {
            "x": 1944.96,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l05_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 312,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 374,
          "y": 240,
          "dashTargetX": 168,
          "triggerRect": {
            "x": 120,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l05_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 294,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 240,
          "dashTargetX": 184.95999999999998,
          "triggerRect": {
            "x": 68,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l05_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 312,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 338,
          "y": 214,
          "dashTargetX": 568,
          "triggerRect": {
            "x": 444,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l05_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 294,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 508,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 462,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l05_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 312,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 919,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 873,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l05_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 294,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1206,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1160,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l05_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 294,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 993,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 947,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l05_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 359,
          "retractSpeed": 280,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 368,
          "x": 372,
          "y": 246,
          "dashTargetX": 286,
          "triggerRect": {
            "x": 232,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l05_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 381,
          "retractSpeed": 297,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 724,
          "x": 728,
          "y": 274,
          "dashTargetX": 628,
          "triggerRect": {
            "x": 560,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l05_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 359,
          "retractSpeed": 280,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 724,
          "x": 624,
          "y": 246,
          "dashTargetX": 710,
          "triggerRect": {
            "x": 766,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l05_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 359,
          "retractSpeed": 280,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1648,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1604,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l05_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 381,
          "retractSpeed": 297,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 1962,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 1918,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l05_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 359,
          "retractSpeed": 280,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 147,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 103,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_006",
      "number": 6,
      "worldId": "world_02",
      "title": "MOVING FLOOR",
      "chamberCount": 5,
      "chamberNames": [
        "Slider Bay",
        "Horizontal Lift",
        "Vertical Lift",
        "Following Track",
        "Shifting Exit"
      ],
      "mainMechanic": "Moving platforms, ground-following spikes, four-direction attacks",
      "twistDescription": "Moving horizontal and vertical floor slabs intersect ground-following spikes and four-direction blade/trident sweeps.",
      "purpose": "06 — MOVING FLOOR",
      "ruleCardText": "MOVING FLOOR",
      "roomWidth": 1880,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1802,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l06_real",
          "x": 1802,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1880,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1864,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 372,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 380,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c2_entry",
          "x": 388,
          "y": 300,
          "w": 68,
          "h": 60
        },
        {
          "id": "c2_mov_x",
          "x": 540,
          "y": 286,
          "w": 84,
          "h": 16,
          "moveAxis": "x",
          "moveRange": 56,
          "moveSpeed": 1.85
        },
        {
          "id": "c2_exit",
          "x": 696,
          "y": 300,
          "w": 64,
          "h": 60
        },
        {
          "id": "arch_2",
          "x": 752,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c3_entry",
          "x": 760,
          "y": 300,
          "w": 84,
          "h": 60
        },
        {
          "id": "c3_mov_y",
          "x": 896,
          "y": 256,
          "w": 82,
          "h": 16,
          "moveAxis": "y",
          "moveRange": 38,
          "moveSpeed": 2
        },
        {
          "id": "c3_exit",
          "x": 1026,
          "y": 300,
          "w": 110,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1128,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c4_floor",
          "x": 1136,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "c4_step",
          "x": 1292,
          "y": 236,
          "w": 68,
          "h": 14
        },
        {
          "id": "arch_4",
          "x": 1504,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c5_entry",
          "x": 1512,
          "y": 300,
          "w": 92,
          "h": 60
        },
        {
          "id": "c5_mov_x2",
          "x": 1666,
          "y": 274,
          "w": 72,
          "h": 16,
          "moveAxis": "x",
          "moveRange": 40,
          "moveSpeed": 2.1
        },
        {
          "id": "c5_exit",
          "x": 1766,
          "y": 300,
          "w": 98,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l06_follow_1",
          "x": 1168,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 1152,
          "followMaxX": 1468,
          "followSpeed": 165,
          "triggerRect": {
            "x": 1200,
            "y": 240,
            "w": 240,
            "h": 64
          }
        },
        {
          "id": "l06_ahead_1",
          "x": 244,
          "y": 286,
          "w": 32,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 180,
          "aheadMaxX": 330,
          "triggerRect": {
            "x": 204,
            "y": 240,
            "w": 68,
            "h": 64
          }
        },
        {
          "id": "l06_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 297.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 766,
          "y": 266,
          "dashTargetX": 581.44,
          "triggerRect": {
            "x": 549.44,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l06_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1142,
          "y": 240,
          "dashTargetX": 936,
          "triggerRect": {
            "x": 888,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l06_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 297.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 730,
          "y": 240,
          "dashTargetX": 940.48,
          "triggerRect": {
            "x": 812,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l06_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 297.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1302,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1256,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l06_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1719,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 1673,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l06_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 297.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1570,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 1530,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l06_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 143,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 97,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l06_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 362.5,
          "retractSpeed": 283,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1136,
          "x": 1140,
          "y": 246,
          "dashTargetX": 1054,
          "triggerRect": {
            "x": 1000,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l06_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 362.5,
          "retractSpeed": 283,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1512,
          "x": 1412,
          "y": 246,
          "dashTargetX": 1498,
          "triggerRect": {
            "x": 1554,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l06_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 384.5,
          "retractSpeed": 300,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 274,
          "dashTargetX": 16,
          "triggerRect": {
            "x": 80,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l06_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 362.5,
          "retractSpeed": 283,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 486,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 442,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_007",
      "number": 7,
      "worldId": "world_02",
      "title": "BACK STALKER",
      "chamberCount": 5,
      "chamberNames": [
        "First Stalker",
        "Direction Pivot",
        "Twin Pursuer",
        "Wave Corridor",
        "Final Dash"
      ],
      "mainMechanic": "Rear-spawning adaptive following spikes and opposite-direction waves",
      "twistDescription": "Spikes emerge behind the player, track direction reversals along the floor, and combine with opposite-direction blade/trident waves.",
      "purpose": "07 — BACK STALKER",
      "ruleCardText": "BACK STALKER",
      "roomWidth": 1920,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1836,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l07_real",
          "x": 1836,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1920,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1904,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 380,
          "h": 60
        },
        {
          "id": "c1_refuge",
          "x": 210,
          "y": 236,
          "w": 64,
          "h": 14
        },
        {
          "id": "arch_1",
          "x": 388,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor",
          "x": 396,
          "y": 300,
          "w": 380,
          "h": 60
        },
        {
          "id": "c2_refuge",
          "x": 560,
          "y": 236,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 768,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_floor",
          "x": 776,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "c3_refuge",
          "x": 938,
          "y": 232,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_3",
          "x": 1152,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_floor",
          "x": 1160,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1536,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c5_floor",
          "x": 1544,
          "y": 300,
          "w": 360,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l07_stalk_1",
          "x": 120,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 60,
          "followMaxX": 344,
          "followSpeed": 168,
          "triggerRect": {
            "x": 150,
            "y": 240,
            "w": 180,
            "h": 64
          }
        },
        {
          "id": "l07_stalk_2",
          "x": 430,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 412,
          "followMaxX": 730,
          "followSpeed": 174,
          "triggerRect": {
            "x": 468,
            "y": 240,
            "w": 220,
            "h": 64
          }
        },
        {
          "id": "l07_sweep_3",
          "x": 1100,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "SWEEP_RTL",
          "followMinX": 792,
          "followMaxX": 1116,
          "sweepSpeed": 235,
          "triggerRect": {
            "x": 840,
            "y": 240,
            "w": 180,
            "h": 64
          }
        },
        {
          "id": "l07_stalk_4",
          "x": 1200,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 1176,
          "followMaxX": 1500,
          "followSpeed": 178,
          "triggerRect": {
            "x": 1230,
            "y": 240,
            "w": 220,
            "h": 64
          }
        },
        {
          "id": "l07_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 301,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1166,
          "y": 266,
          "dashTargetX": 975.6800000000001,
          "triggerRect": {
            "x": 943.6800000000001,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l07_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 301,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1130,
          "y": 240,
          "dashTargetX": 1344.32,
          "triggerRect": {
            "x": 1212,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l07_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 319,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1514,
          "y": 214,
          "dashTargetX": 1744,
          "triggerRect": {
            "x": 1620,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l07_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 301,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1721,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1675,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l07_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 301,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 243,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 197,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l07_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 319,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 545,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 499,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l07_blade_T_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 301,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 986,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 940,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l07_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 366,
          "retractSpeed": 285,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1544,
          "x": 1548,
          "y": 246,
          "dashTargetX": 1462,
          "triggerRect": {
            "x": 1408,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l07_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 388,
          "retractSpeed": 303,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1904,
          "x": 1908,
          "y": 274,
          "dashTargetX": 1808,
          "triggerRect": {
            "x": 1740,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l07_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 366,
          "retractSpeed": 285,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 246,
          "dashTargetX": 2,
          "triggerRect": {
            "x": 58,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l07_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 388,
          "retractSpeed": 303,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 396,
          "x": 296,
          "y": 274,
          "dashTargetX": 396,
          "triggerRect": {
            "x": 460,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l07_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 366,
          "retractSpeed": 285,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 897,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 853,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l07_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 366,
          "retractSpeed": 285,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1808,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1764,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_008",
      "number": 8,
      "worldId": "world_02",
      "title": "BROKEN BRIDGE",
      "chamberCount": 6,
      "chamberNames": [
        "Bridgehead",
        "First Span",
        "Shatter Arch",
        "Midpoint Pier",
        "Crumble Crossing",
        "Far Bank"
      ],
      "mainMechanic": "Collapsing bridge spans, mixed blade/trident waves, mid-level checkpoint",
      "twistDescription": "Six chambers stretch over abyssal chasms via timed collapsing bridge tiles, anchored by a mid-level checkpoint.",
      "purpose": "08 — BROKEN BRIDGE",
      "ruleCardText": "BROKEN BRIDGE",
      "roomWidth": 2240,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2156,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l08_real",
          "x": 2156,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2240,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2224,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 368,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 376,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_a",
          "x": 384,
          "y": 300,
          "w": 72,
          "h": 60
        },
        {
          "id": "c2_br1",
          "x": 456,
          "y": 300,
          "w": 68,
          "h": 16,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.34
        },
        {
          "id": "c2_br2",
          "x": 524,
          "y": 300,
          "w": 68,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.24
        },
        {
          "id": "c2_br3",
          "x": 592,
          "y": 300,
          "w": 68,
          "h": 16,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.32
        },
        {
          "id": "c2_b",
          "x": 660,
          "y": 300,
          "w": 92,
          "h": 60
        },
        {
          "id": "arch_2",
          "x": 744,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_a",
          "x": 752,
          "y": 300,
          "w": 80,
          "h": 60
        },
        {
          "id": "c3_br1",
          "x": 858,
          "y": 280,
          "w": 64,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.26
        },
        {
          "id": "c3_br2",
          "x": 956,
          "y": 266,
          "w": 64,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.26
        },
        {
          "id": "c3_b",
          "x": 1048,
          "y": 300,
          "w": 72,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1112,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_floor",
          "x": 1120,
          "y": 300,
          "w": 372,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1484,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c5_a",
          "x": 1492,
          "y": 300,
          "w": 64,
          "h": 60
        },
        {
          "id": "c5_br1",
          "x": 1556,
          "y": 300,
          "w": 64,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "c5_br2",
          "x": 1620,
          "y": 300,
          "w": 64,
          "h": 16,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.28
        },
        {
          "id": "c5_br3",
          "x": 1684,
          "y": 300,
          "w": 64,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "c5_br4",
          "x": 1748,
          "y": 300,
          "w": 56,
          "h": 16,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.28
        },
        {
          "id": "c5_b",
          "x": 1804,
          "y": 300,
          "w": 60,
          "h": 60
        },
        {
          "id": "arch_5",
          "x": 1856,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c6_floor",
          "x": 1864,
          "y": 300,
          "w": 360,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l08",
          "x": 1152,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1154,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l08_pop_1",
          "x": 1320,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 1282,
            "y": 240,
            "w": 72,
            "h": 64
          }
        },
        {
          "id": "l08_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 304.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1126,
          "y": 266,
          "dashTargetX": 943.36,
          "triggerRect": {
            "x": 911.36,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l08_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1498,
          "y": 240,
          "dashTargetX": 1292,
          "triggerRect": {
            "x": 1244,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l08_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 304.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1870,
          "y": 214,
          "dashTargetX": 1685.44,
          "triggerRect": {
            "x": 1621.44,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l08_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 304.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1090,
          "y": 240,
          "dashTargetX": 1298.56,
          "triggerRect": {
            "x": 1172,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l08_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1462,
          "y": 214,
          "dashTargetX": 1692,
          "triggerRect": {
            "x": 1568,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l08_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 304.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1694,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1648,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l08_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1987,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 1941,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l08_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 304.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2061,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 2015,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l08_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 369.5,
          "retractSpeed": 288,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1492,
          "x": 1496,
          "y": 246,
          "dashTargetX": 1410,
          "triggerRect": {
            "x": 1356,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l08_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 369.5,
          "retractSpeed": 288,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1864,
          "x": 1764,
          "y": 246,
          "dashTargetX": 1850,
          "triggerRect": {
            "x": 1906,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l08_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 369.5,
          "retractSpeed": 288,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 521,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 477,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l08_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 391.5,
          "retractSpeed": 305,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 849,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 805,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l08_trident_B_3",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 369.5,
          "retractSpeed": 288,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1319,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1275,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l08_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 369.5,
          "retractSpeed": 288,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1365,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1321,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l08_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 391.5,
          "retractSpeed": 305,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 1650,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1606,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_009",
      "number": 9,
      "worldId": "world_02",
      "title": "REVERSE CHAMBER",
      "chamberCount": 5,
      "chamberNames": [
        "Orientation Hall",
        "Tilt Threshold",
        "Inverted Corridor",
        "Upright Return",
        "Deceptive Exit"
      ],
      "mainMechanic": "Rotating 180° chamber orientation and deceptive movement paths",
      "twistDescription": "The vault rotates 180° mid-run, turning ceiling slabs into walkable corridors before snapping upright again.",
      "purpose": "09 — REVERSE CHAMBER",
      "ruleCardText": "REVERSE CHAMBER",
      "roomWidth": 1920,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1836,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l09_real",
          "x": 1836,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1920,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1904,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 380,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 388,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor",
          "x": 396,
          "y": 300,
          "w": 380,
          "h": 60
        },
        {
          "id": "c2_ceil_walk",
          "x": 396,
          "y": 24,
          "w": 380,
          "h": 24
        },
        {
          "id": "c3_floor",
          "x": 776,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "c3_ceil_runway",
          "x": 776,
          "y": 24,
          "w": 384,
          "h": 36
        },
        {
          "id": "c3_step_inv",
          "x": 936,
          "y": 110,
          "w": 72,
          "h": 14
        },
        {
          "id": "c4_floor",
          "x": 1160,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "c4_step",
          "x": 1320,
          "y": 238,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_4",
          "x": 1536,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c5_floor",
          "x": 1544,
          "y": 300,
          "w": 360,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [
        {
          "id": "rot_l09_invert",
          "triggerType": "X_THRESHOLD",
          "threshold": 796,
          "targetDeg": 180,
          "bannerText": "ROOM INVERTED"
        },
        {
          "id": "rot_l09_restore",
          "triggerType": "X_THRESHOLD",
          "threshold": 1188,
          "targetDeg": 0,
          "bannerText": "GRAVITY RESTORED"
        }
      ],
      "hazards": [
        {
          "id": "l09_pop_1",
          "x": 584,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 544,
            "y": 240,
            "w": 72,
            "h": 64
          }
        },
        {
          "id": "l09_ceil_inv",
          "x": 954,
          "y": 60,
          "w": 36,
          "h": 14,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 912,
            "y": 60,
            "w": 72,
            "h": 120
          }
        },
        {
          "id": "l09_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 308,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1910,
          "y": 266,
          "dashTargetX": 1731.2,
          "triggerRect": {
            "x": 1699.2,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 326,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 402,
          "y": 240,
          "dashTargetX": 196,
          "triggerRect": {
            "x": 148,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 308,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 240,
          "dashTargetX": 198.4,
          "triggerRect": {
            "x": 68,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 326,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 366,
          "y": 214,
          "dashTargetX": 596,
          "triggerRect": {
            "x": 472,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 308,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 746,
          "y": 266,
          "dashTargetX": 960.3199999999999,
          "triggerRect": {
            "x": 876,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 308,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 623,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 577,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l09_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 308,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 906,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 860,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l09_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 326,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1350,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 1304,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l09_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 373,
          "retractSpeed": 291,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 396,
          "x": 400,
          "y": 246,
          "dashTargetX": 314,
          "triggerRect": {
            "x": 260,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 395,
          "retractSpeed": 308,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 776,
          "x": 780,
          "y": 274,
          "dashTargetX": 680,
          "triggerRect": {
            "x": 612,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 373,
          "retractSpeed": 291,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 776,
          "x": 676,
          "y": 246,
          "dashTargetX": 762,
          "triggerRect": {
            "x": 818,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l09_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 373,
          "retractSpeed": 291,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1697,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1653,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l09_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 395,
          "retractSpeed": 308,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 136,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 92,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l09_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 373,
          "retractSpeed": 291,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 460,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 416,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l09_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 395,
          "retractSpeed": 308,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 961,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 917,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_010",
      "number": 10,
      "worldId": "world_02",
      "title": "MACHINE MAZE",
      "chamberCount": 7,
      "chamberNames": [
        "Intake Gear",
        "Piston Bridge",
        "Following Track",
        "Mid Checkpoint",
        "Inverted Gear",
        "Decoy Vault",
        "True Exit"
      ],
      "mainMechanic": "Seven-chamber machine maze with moving floors, rotating section, following spikes, and fake exit",
      "twistDescription": "Seven interconnected chambers combine moving platforms, following spikes, a 180° inverted section, a checkpoint, and an identical lethal fake exit.",
      "purpose": "10 — MACHINE MAZE",
      "ruleCardText": "MACHINE MAZE",
      "roomWidth": 2560,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2472,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l10_real",
          "x": 2472,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [
        {
          "id": "l10_fake_exit",
          "x": 1996,
          "y": 188,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        }
      ],
      "doorDeception": {
        "approachMoves": [
          {
            "triggerDistance": 60,
            "targetX": 2324,
            "targetY": 262,
            "speed": 350,
            "leaveFakeAtOldPos": true
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2560,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2544,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 364,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 372,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c2_a",
          "x": 380,
          "y": 300,
          "w": 76,
          "h": 60
        },
        {
          "id": "c2_mov",
          "x": 520,
          "y": 284,
          "w": 80,
          "h": 16,
          "moveAxis": "x",
          "moveRange": 52,
          "moveSpeed": 1.9
        },
        {
          "id": "c2_b",
          "x": 668,
          "y": 300,
          "w": 76,
          "h": 60
        },
        {
          "id": "arch_2",
          "x": 736,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c3_floor",
          "x": 744,
          "y": 300,
          "w": 364,
          "h": 60
        },
        {
          "id": "c3_step",
          "x": 896,
          "y": 238,
          "w": 68,
          "h": 14
        },
        {
          "id": "arch_3",
          "x": 1100,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c4_floor",
          "x": 1108,
          "y": 300,
          "w": 364,
          "h": 60
        },
        {
          "id": "c5_floor",
          "x": 1472,
          "y": 300,
          "w": 364,
          "h": 60
        },
        {
          "id": "c5_ceil",
          "x": 1472,
          "y": 24,
          "w": 364,
          "h": 36
        },
        {
          "id": "c6_floor",
          "x": 1836,
          "y": 300,
          "w": 364,
          "h": 60
        },
        {
          "id": "c6_upper",
          "x": 1960,
          "y": 226,
          "w": 100,
          "h": 14
        },
        {
          "id": "arch_6",
          "x": 2192,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c7_floor",
          "x": 2200,
          "y": 300,
          "w": 344,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l10",
          "x": 1142,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1144,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [
        {
          "id": "rot_l10_inv",
          "triggerType": "X_THRESHOLD",
          "threshold": 1492,
          "targetDeg": 180,
          "bannerText": "SECTION ROTATED"
        },
        {
          "id": "rot_l10_rest",
          "triggerType": "X_THRESHOLD",
          "threshold": 1852,
          "targetDeg": 0,
          "bannerText": "CHAMBER ALIGNED"
        }
      ],
      "hazards": [
        {
          "id": "l10_follow_1",
          "x": 776,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 760,
          "followMaxX": 1066,
          "followSpeed": 170,
          "triggerRect": {
            "x": 804,
            "y": 240,
            "w": 220,
            "h": 64
          }
        },
        {
          "id": "l10_sweep_2",
          "x": 2150,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "SWEEP_RTL",
          "followMinX": 1860,
          "followMaxX": 2160,
          "sweepSpeed": 230,
          "triggerRect": {
            "x": 1890,
            "y": 240,
            "w": 180,
            "h": 64
          }
        },
        {
          "id": "l10_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 311.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1478,
          "y": 266,
          "dashTargetX": 1297.28,
          "triggerRect": {
            "x": 1265.28,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1842,
          "y": 240,
          "dashTargetX": 1636,
          "triggerRect": {
            "x": 1588,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 311.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2206,
          "y": 214,
          "dashTargetX": 2025.28,
          "triggerRect": {
            "x": 1961.28,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 311.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1442,
          "y": 240,
          "dashTargetX": 1646.72,
          "triggerRect": {
            "x": 1524,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1806,
          "y": 214,
          "dashTargetX": 2036,
          "triggerRect": {
            "x": 1912,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 311.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1942,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1896,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l10_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2352,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 2306,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l10_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 311.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 232,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 186,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l10_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 311.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2427,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 2381,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l10_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 305,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 259,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l10_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 376.5,
          "retractSpeed": 294,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1836,
          "x": 1840,
          "y": 246,
          "dashTargetX": 1754,
          "triggerRect": {
            "x": 1700,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 398.5,
          "retractSpeed": 311,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2200,
          "x": 2204,
          "y": 274,
          "dashTargetX": 2104,
          "triggerRect": {
            "x": 2036,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 376.5,
          "retractSpeed": 294,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2200,
          "x": 2100,
          "y": 246,
          "dashTargetX": 2186,
          "triggerRect": {
            "x": 2242,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 398.5,
          "retractSpeed": 311,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 274,
          "dashTargetX": 16,
          "triggerRect": {
            "x": 80,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_trident_L_3",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 376.5,
          "retractSpeed": 294,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 380,
          "x": 280,
          "y": 218,
          "dashTargetX": 366,
          "triggerRect": {
            "x": 466,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l10_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 376.5,
          "retractSpeed": 294,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 554,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 510,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l10_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 398.5,
          "retractSpeed": 311,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 879,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 835,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l10_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 376.5,
          "retractSpeed": 294,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1204,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1160,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_011",
      "number": 11,
      "worldId": "world_03",
      "title": "FALLING SILENCE",
      "chamberCount": 5,
      "chamberNames": [
        "Quiet Roof",
        "Drop Slab",
        "Falling Spikes",
        "Floor Shift",
        "Shifting Exit"
      ],
      "mainMechanic": "Falling ceiling spikes, sudden floor changes, and changing exit position",
      "twistDescription": "Silent overhead spikes drop without warning while floor sections sink and the exit door relocates.",
      "purpose": "11 — FALLING SILENCE",
      "ruleCardText": "FALLING SILENCE",
      "roomWidth": 1920,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1836,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l11_real",
          "x": 1836,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "doorDeception": {
        "zoneRect": {
          "x": 1550,
          "y": 24,
          "w": 348,
          "h": 276
        },
        "timedMoves": [
          {
            "atTime": 2,
            "targetX": 1676,
            "targetY": 192,
            "speed": 350
          }
        ],
        "approachMoves": [
          {
            "triggerDistance": 56,
            "targetX": 1836,
            "targetY": 262,
            "speed": 350
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1920,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1904,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 380,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 388,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_a",
          "x": 396,
          "y": 300,
          "w": 120,
          "h": 60
        },
        {
          "id": "c2_drop",
          "x": 516,
          "y": 300,
          "w": 72,
          "h": 60,
          "triggerX": 506,
          "chaosTargetY": 400
        },
        {
          "id": "c2_b",
          "x": 588,
          "y": 300,
          "w": 188,
          "h": 60
        },
        {
          "id": "arch_2",
          "x": 768,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_floor",
          "x": 776,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1152,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_a",
          "x": 1160,
          "y": 300,
          "w": 110,
          "h": 60
        },
        {
          "id": "c4_shift",
          "x": 1270,
          "y": 300,
          "w": 80,
          "h": 20,
          "triggerX": 1244,
          "chaosTargetY": 244
        },
        {
          "id": "c4_b",
          "x": 1350,
          "y": 300,
          "w": 194,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1536,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c5_floor",
          "x": 1544,
          "y": 300,
          "w": 360,
          "h": 60
        },
        {
          "id": "c5_high",
          "x": 1640,
          "y": 230,
          "w": 100,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l11_fceil_1",
          "x": 224,
          "y": 24,
          "w": 36,
          "h": 16,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 204,
            "y": 24,
            "w": 70,
            "h": 276
          },
          "fallSpeed": 345
        },
        {
          "id": "l11_fceil_2",
          "x": 876,
          "y": 24,
          "w": 40,
          "h": 16,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 856,
            "y": 24,
            "w": 72,
            "h": 276
          },
          "fallSpeed": 360
        },
        {
          "id": "l11_fceil_3",
          "x": 1016,
          "y": 24,
          "w": 40,
          "h": 16,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 996,
            "y": 24,
            "w": 72,
            "h": 276
          },
          "fallSpeed": 370
        },
        {
          "id": "l11_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 782,
          "y": 266,
          "dashTargetX": 593.6,
          "triggerRect": {
            "x": 561.6,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l11_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 333,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1166,
          "y": 240,
          "dashTargetX": 960,
          "triggerRect": {
            "x": 912,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l11_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 746,
          "y": 240,
          "dashTargetX": 960.3199999999999,
          "triggerRect": {
            "x": 828,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l11_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1290,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1244,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l11_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 333,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1721,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 1675,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l11_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 125,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 79,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l11_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 315,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1795,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 1749,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l11_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 333,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 243,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 197,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l11_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 380,
          "retractSpeed": 296,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1160,
          "x": 1164,
          "y": 246,
          "dashTargetX": 1078,
          "triggerRect": {
            "x": 1024,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l11_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 402,
          "retractSpeed": 314,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1544,
          "x": 1548,
          "y": 274,
          "dashTargetX": 1448,
          "triggerRect": {
            "x": 1380,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l11_trident_R_3",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 380,
          "retractSpeed": 296,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1904,
          "x": 1908,
          "y": 218,
          "dashTargetX": 1822,
          "triggerRect": {
            "x": 1740,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l11_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 380,
          "retractSpeed": 296,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1544,
          "x": 1444,
          "y": 246,
          "dashTargetX": 1530,
          "triggerRect": {
            "x": 1586,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l11_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 380,
          "retractSpeed": 296,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 599,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 555,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l11_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 380,
          "retractSpeed": 296,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1373,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1329,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l11_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 402,
          "retractSpeed": 314,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 1615,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1571,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_012",
      "number": 12,
      "worldId": "world_03",
      "title": "VANISHING ROUTE",
      "chamberCount": 5,
      "chamberNames": [
        "Fading Steps",
        "Ghost Deck",
        "Fake Passage",
        "Vanishing Leap",
        "Shifting Exit"
      ],
      "mainMechanic": "Disappearing platforms, fake passage, and moving exit",
      "twistDescription": "Stepped platforms crumble on contact, a decoy high corridor leads nowhere, and a hidden floor wall reveals the true route.",
      "purpose": "12 — VANISHING ROUTE",
      "ruleCardText": "VANISHING ROUTE",
      "roomWidth": 1960,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 1876,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l12_real",
          "x": 1876,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "doorDeception": {
        "approachMoves": [
          {
            "triggerDistance": 62,
            "targetX": 1708,
            "targetY": 194,
            "speed": 360
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 1960,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 1944,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 210,
          "h": 60
        },
        {
          "id": "c1_van1",
          "x": 256,
          "y": 282,
          "w": 60,
          "h": 14,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.28
        },
        {
          "id": "c1_end",
          "x": 340,
          "y": 300,
          "w": 64,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 396,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c2_a",
          "x": 404,
          "y": 300,
          "w": 64,
          "h": 60
        },
        {
          "id": "c2_van1",
          "x": 492,
          "y": 268,
          "w": 62,
          "h": 14,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.25
        },
        {
          "id": "c2_van2",
          "x": 586,
          "y": 244,
          "w": 62,
          "h": 14,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.25
        },
        {
          "id": "c2_van3",
          "x": 678,
          "y": 272,
          "w": 58,
          "h": 14,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.25
        },
        {
          "id": "c2_b",
          "x": 744,
          "y": 300,
          "w": 48,
          "h": 60
        },
        {
          "id": "arch_2",
          "x": 784,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c3_floor",
          "x": 792,
          "y": 300,
          "w": 388,
          "h": 60
        },
        {
          "id": "c3_fake_deck",
          "x": 870,
          "y": 212,
          "w": 210,
          "h": 14
        },
        {
          "id": "c3_fake_stop",
          "x": 1080,
          "y": 120,
          "w": 20,
          "h": 106
        },
        {
          "id": "c3_true_wall",
          "x": 1168,
          "y": 216,
          "w": 20,
          "h": 84,
          "visibility": "FAKE_WALL",
          "triggerX": 1120
        },
        {
          "id": "c3_arch_top",
          "x": 1168,
          "y": 24,
          "w": 20,
          "h": 192
        },
        {
          "id": "c4_a",
          "x": 1180,
          "y": 300,
          "w": 84,
          "h": 60
        },
        {
          "id": "c4_van1",
          "x": 1294,
          "y": 274,
          "w": 64,
          "h": 14,
          "fallOnTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "c4_van2",
          "x": 1396,
          "y": 256,
          "w": 64,
          "h": 14,
          "fallOnTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "c4_b",
          "x": 1492,
          "y": 300,
          "w": 76,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1560,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c5_floor",
          "x": 1568,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "c5_ledge",
          "x": 1680,
          "y": 232,
          "w": 84,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l12_pop_fake",
          "x": 980,
          "y": 198,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 940,
            "y": 160,
            "w": 72,
            "h": 56
          }
        },
        {
          "id": "l12_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 318.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1186,
          "y": 266,
          "dashTargetX": 993.76,
          "triggerRect": {
            "x": 961.76,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 318.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1150,
          "y": 240,
          "dashTargetX": 1366.24,
          "triggerRect": {
            "x": 1232,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1538,
          "y": 214,
          "dashTargetX": 1768,
          "triggerRect": {
            "x": 1644,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 318.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 266,
          "dashTargetX": 202.23999999999998,
          "triggerRect": {
            "x": 116,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 318.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1715,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1669,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l12_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 228,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 182,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l12_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 318.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 300,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 254,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l12_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 515,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 469,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l12_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 383.5,
          "retractSpeed": 299,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1568,
          "x": 1572,
          "y": 246,
          "dashTargetX": 1486,
          "triggerRect": {
            "x": 1432,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 405.5,
          "retractSpeed": 316,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1944,
          "x": 1948,
          "y": 274,
          "dashTargetX": 1848,
          "triggerRect": {
            "x": 1780,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 383.5,
          "retractSpeed": 299,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 246,
          "dashTargetX": 2,
          "triggerRect": {
            "x": 58,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 405.5,
          "retractSpeed": 316,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 404,
          "x": 304,
          "y": 274,
          "dashTargetX": 404,
          "triggerRect": {
            "x": 468,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l12_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 383.5,
          "retractSpeed": 299,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1022,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 978,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l12_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 405.5,
          "retractSpeed": 316,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 1367,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 1323,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l12_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 383.5,
          "retractSpeed": 299,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1800,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1756,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_013",
      "number": 13,
      "worldId": "world_03",
      "title": "ECHO CHAMBER",
      "chamberCount": 6,
      "chamberNames": [
        "Echo I",
        "Echo II (Reversed)",
        "Trap Shadow Hall",
        "Echo III",
        "Fake Passage",
        "Silent Exit"
      ],
      "mainMechanic": "Visually identical twin corridors with reversed trap directions and Trap Shadow",
      "twistDescription": "Twin chambers share the exact same silhouette while reversing attack directions; Trap Shadow repeats hazards behind your step.",
      "purpose": "13 — ECHO CHAMBER",
      "ruleCardText": "ECHO CHAMBER",
      "roomWidth": 2280,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2196,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l13_real",
          "x": 2196,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2280,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2264,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "c1_twin_step",
          "x": 172,
          "y": 242,
          "w": 76,
          "h": 14
        },
        {
          "id": "arch_1",
          "x": 384,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor",
          "x": 392,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "c2_twin_step",
          "x": 548,
          "y": 242,
          "w": 76,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 760,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_floor",
          "x": 768,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1136,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_floor",
          "x": 1144,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "c4_twin_step",
          "x": 1300,
          "y": 242,
          "w": 76,
          "h": 14
        },
        {
          "id": "c4_arch_top",
          "x": 1512,
          "y": 24,
          "w": 20,
          "h": 194
        },
        {
          "id": "c4_fake_wall",
          "x": 1512,
          "y": 218,
          "w": 20,
          "h": 82,
          "visibility": "FAKE_WALL",
          "triggerX": 1468
        },
        {
          "id": "c5_floor",
          "x": 1520,
          "y": 300,
          "w": 376,
          "h": 60
        },
        {
          "id": "c5_decoy_upper",
          "x": 1630,
          "y": 218,
          "w": 150,
          "h": 14
        },
        {
          "id": "arch_5",
          "x": 1888,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c6_floor",
          "x": 1896,
          "y": 300,
          "w": 368,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l13",
          "x": 1172,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1174,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l13_shadow_1",
          "x": 860,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "activationDelay": 0.34,
          "triggerRect": {
            "x": 850,
            "y": 240,
            "w": 56,
            "h": 64
          }
        },
        {
          "id": "l13_shadow_2",
          "x": 968,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "activationDelay": 0.34,
          "triggerRect": {
            "x": 958,
            "y": 240,
            "w": 56,
            "h": 64
          }
        },
        {
          "id": "l13_shadow_follow",
          "x": 820,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 786,
          "followMaxX": 1104,
          "followSpeed": 175,
          "triggerRect": {
            "x": 840,
            "y": 240,
            "w": 220,
            "h": 64
          }
        },
        {
          "id": "l13_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 774,
          "y": 266,
          "dashTargetX": 587.52,
          "triggerRect": {
            "x": 555.52,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 340,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.52,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "WALL_EMERGE",
          "x": 1150,
          "y": 240,
          "dashTargetX": 944,
          "triggerRect": {
            "x": 896,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.26,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1526,
          "y": 214,
          "dashTargetX": 1339.52,
          "triggerRect": {
            "x": 1275.52,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.26,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 738,
          "y": 240,
          "dashTargetX": 948.48,
          "triggerRect": {
            "x": 820,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 340,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "WALL_EMERGE",
          "x": 1114,
          "y": 214,
          "dashTargetX": 1344,
          "triggerRect": {
            "x": 1220,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1310,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1264,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l13_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 340,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.52,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1744,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 1698,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l13_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.26,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1817,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 1771,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l13_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 340,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2021,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 1975,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l13_blade_T_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 322,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.52,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 201,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 155,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l13_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 387,
          "retractSpeed": 302,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1144,
          "x": 1148,
          "y": 246,
          "dashTargetX": 1062,
          "triggerRect": {
            "x": 1008,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 387,
          "retractSpeed": 302,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1520,
          "x": 1420,
          "y": 246,
          "dashTargetX": 1506,
          "triggerRect": {
            "x": 1562,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 409,
          "retractSpeed": 319,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1896,
          "x": 1796,
          "y": 274,
          "dashTargetX": 1896,
          "triggerRect": {
            "x": 1960,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_trident_L_3",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 387,
          "retractSpeed": 302,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 218,
          "dashTargetX": 2,
          "triggerRect": {
            "x": 102,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l13_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 387,
          "retractSpeed": 302,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 115,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 71,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l13_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 409,
          "retractSpeed": 319,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 593,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 549,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l13_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 387,
          "retractSpeed": 302,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 928,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 884,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l13_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 409,
          "retractSpeed": 319,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 1263,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1219,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_014",
      "number": 14,
      "worldId": "world_03",
      "title": "DEEP DESCENT",
      "chamberCount": 5,
      "chamberNames": [
        "Surface Shaft",
        "Upper Descent",
        "Mid Checkpoint Deck",
        "Lower Drop",
        "Abyss Exit"
      ],
      "mainMechanic": "Vertical scrolling descent with vertical attacks and alternating wall waves",
      "twistDescription": "A 960px-tall vertical shaft descends through five switchback tiers with alternating left/right wall attacks and vertical thrusts.",
      "purpose": "14 — DEEP DESCENT",
      "ruleCardText": "DEEP DESCENT",
      "roomWidth": 960,
      "roomHeight": 960,
      "spawn": {
        "x": 48,
        "y": 122
      },
      "door": {
        "x": 876,
        "y": 862,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l14_real",
          "x": 876,
          "y": 862,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 960,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 960
        },
        {
          "id": "wall_right",
          "x": 944,
          "y": 0,
          "w": 16,
          "h": 960
        },
        {
          "id": "t1_floor",
          "x": 16,
          "y": 144,
          "w": 796,
          "h": 20
        },
        {
          "id": "t2_floor",
          "x": 148,
          "y": 336,
          "w": 796,
          "h": 20
        },
        {
          "id": "t2_catch",
          "x": 780,
          "y": 240,
          "w": 92,
          "h": 14
        },
        {
          "id": "t3_floor",
          "x": 16,
          "y": 528,
          "w": 796,
          "h": 20
        },
        {
          "id": "t3_catch",
          "x": 84,
          "y": 432,
          "w": 92,
          "h": 14
        },
        {
          "id": "t4_floor",
          "x": 148,
          "y": 720,
          "w": 796,
          "h": 20
        },
        {
          "id": "t4_catch",
          "x": 780,
          "y": 624,
          "w": 92,
          "h": 14
        },
        {
          "id": "t5_floor",
          "x": 16,
          "y": 900,
          "w": 928,
          "h": 60
        },
        {
          "id": "t5_catch",
          "x": 84,
          "y": 810,
          "w": 92,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l14",
          "x": 108,
          "y": 498,
          "w": 20,
          "h": 30,
          "spawnX": 110,
          "spawnY": 506,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l14_pop_1",
          "x": 420,
          "y": 130,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 382,
            "y": 70,
            "w": 72,
            "h": 76
          }
        },
        {
          "id": "l14_pop_2",
          "x": 480,
          "y": 514,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 442,
            "y": 450,
            "w": 72,
            "h": 76
          }
        },
        {
          "id": "l14_fceil_1",
          "x": 520,
          "y": 740,
          "w": 40,
          "h": 16,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 496,
            "y": 740,
            "w": 72,
            "h": 160
          },
          "fallSpeed": 360
        },
        {
          "id": "l14_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 325.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 950,
          "y": 866,
          "dashTargetX": 744,
          "triggerRect": {
            "x": 712,
            "y": 740,
            "w": 66,
            "h": 160
          }
        },
        {
          "id": "l14_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 950,
          "y": 84,
          "dashTargetX": 744,
          "triggerRect": {
            "x": 696,
            "y": 24,
            "w": 66,
            "h": 120
          }
        },
        {
          "id": "l14_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 325.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 84,
          "dashTargetX": 216,
          "triggerRect": {
            "x": 68,
            "y": 24,
            "w": 66,
            "h": 120
          }
        },
        {
          "id": "l14_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 250,
          "dashTargetX": 216,
          "triggerRect": {
            "x": 92,
            "y": 164,
            "w": 66,
            "h": 172
          }
        },
        {
          "id": "l14_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 325.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 494,
          "dashTargetX": 216,
          "triggerRect": {
            "x": 116,
            "y": 356,
            "w": 66,
            "h": 172
          }
        },
        {
          "id": "l14_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 325.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 494,
          "y": 346,
          "dashTargetY": 252,
          "triggerRect": {
            "x": 448,
            "y": 164,
            "w": 64,
            "h": 172
          }
        },
        {
          "id": "l14_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 246,
          "y": 538,
          "dashTargetY": 424,
          "triggerRect": {
            "x": 200,
            "y": 356,
            "w": 64,
            "h": 172
          }
        },
        {
          "id": "l14_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 325.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 432,
          "y": 730,
          "dashTargetY": 636,
          "triggerRect": {
            "x": 386,
            "y": 548,
            "w": 64,
            "h": 172
          }
        },
        {
          "id": "l14_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 325.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 618,
          "y": 326,
          "dashTargetY": 482,
          "triggerRect": {
            "x": 572,
            "y": 356,
            "w": 64,
            "h": 172
          }
        },
        {
          "id": "l14_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 390.5,
          "retractSpeed": 305,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 944,
          "x": 948,
          "y": 90,
          "dashTargetX": 862,
          "triggerRect": {
            "x": 808,
            "y": 24,
            "w": 66,
            "h": 120
          }
        },
        {
          "id": "l14_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 412.5,
          "retractSpeed": 322,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 944,
          "x": 948,
          "y": 310,
          "dashTargetX": 848,
          "triggerRect": {
            "x": 780,
            "y": 164,
            "w": 66,
            "h": 172
          }
        },
        {
          "id": "l14_trident_R_3",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 390.5,
          "retractSpeed": 305,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 944,
          "x": 948,
          "y": 446,
          "dashTargetX": 862,
          "triggerRect": {
            "x": 780,
            "y": 356,
            "w": 66,
            "h": 172
          }
        },
        {
          "id": "l14_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 390.5,
          "retractSpeed": 305,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 474,
          "dashTargetX": 2,
          "triggerRect": {
            "x": 58,
            "y": 356,
            "w": 66,
            "h": 172
          }
        },
        {
          "id": "l14_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 412.5,
          "retractSpeed": 322,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 694,
          "dashTargetX": 16,
          "triggerRect": {
            "x": 80,
            "y": 548,
            "w": 66,
            "h": 172
          }
        },
        {
          "id": "l14_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 390.5,
          "retractSpeed": 305,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 900,
          "x": 280,
          "y": 904,
          "dashTargetY": 826,
          "triggerRect": {
            "x": 236,
            "y": 740,
            "w": 62,
            "h": 160
          }
        },
        {
          "id": "l14_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 412.5,
          "retractSpeed": 322,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 144,
          "x": 610,
          "y": 148,
          "dashTargetY": 56,
          "triggerRect": {
            "x": 566,
            "y": 24,
            "w": 62,
            "h": 120
          }
        },
        {
          "id": "l14_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 390.5,
          "retractSpeed": 305,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 164,
          "x": 570,
          "y": 56,
          "dashTargetY": 152,
          "triggerRect": {
            "x": 526,
            "y": 164,
            "w": 62,
            "h": 172
          }
        },
        {
          "id": "l14_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 412.5,
          "retractSpeed": 322,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 356,
          "x": 346,
          "y": 230,
          "dashTargetY": 344,
          "triggerRect": {
            "x": 302,
            "y": 356,
            "w": 62,
            "h": 172
          }
        },
        {
          "id": "l14_trident_T_3",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 390.5,
          "retractSpeed": 305,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 548,
          "x": 214,
          "y": 440,
          "dashTargetY": 536,
          "triggerRect": {
            "x": 170,
            "y": 548,
            "w": 62,
            "h": 172
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_015",
      "number": 15,
      "worldId": "world_03",
      "title": "NO WAY BACK",
      "chamberCount": 6,
      "chamberNames": [
        "Drop Entry",
        "Chasing Wall",
        "Collapsed Return",
        "Midpoint Vault",
        "Rear Stalker",
        "Escape Door"
      ],
      "mainMechanic": "One-way chambers, rear-following spikes, and high-pressure escape routes",
      "twistDescription": "Collapsing return decks and an advancing rear spike wall lock the way back while rear-following spikes pursue forward.",
      "purpose": "15 — NO WAY BACK",
      "ruleCardText": "NO WAY BACK",
      "roomWidth": 2320,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2236,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l15_real",
          "x": 2236,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2320,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2304,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 380,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 388,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c2_floor",
          "x": 396,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "c2_escape",
          "x": 560,
          "y": 234,
          "w": 68,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 772,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c3_a",
          "x": 780,
          "y": 300,
          "w": 84,
          "h": 60
        },
        {
          "id": "c3_oneway1",
          "x": 864,
          "y": 300,
          "w": 72,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "c3_oneway2",
          "x": 936,
          "y": 300,
          "w": 72,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "c3_oneway3",
          "x": 1008,
          "y": 300,
          "w": 72,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "c3_b",
          "x": 1080,
          "y": 300,
          "w": 84,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1156,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c4_floor",
          "x": 1164,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1540,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c5_floor",
          "x": 1548,
          "y": 300,
          "w": 384,
          "h": 60
        },
        {
          "id": "c5_escape",
          "x": 1716,
          "y": 232,
          "w": 68,
          "h": 14
        },
        {
          "id": "arch_5",
          "x": 1924,
          "y": 24,
          "w": 16,
          "h": 184
        },
        {
          "id": "c6_floor",
          "x": 1932,
          "y": 300,
          "w": 372,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l15",
          "x": 1196,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1198,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l15_chaser_wall",
          "x": 396,
          "y": 196,
          "w": 24,
          "h": 104,
          "type": "CHASING_SPIKE_WALL",
          "hiddenUntilTrigger": true,
          "triggerX": 468,
          "dashTargetX": 744,
          "dashSpeed": 104
        },
        {
          "id": "l15_follow_1",
          "x": 1580,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 1564,
          "followMaxX": 1892,
          "followSpeed": 180,
          "triggerRect": {
            "x": 1612,
            "y": 240,
            "w": 240,
            "h": 64
          }
        },
        {
          "id": "l15_sweep_ltr",
          "x": 1960,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "SWEEP_LTR",
          "followMinX": 1956,
          "followMaxX": 2224,
          "sweepSpeed": 235,
          "triggerRect": {
            "x": 2012,
            "y": 240,
            "w": 180,
            "h": 64
          }
        },
        {
          "id": "l15_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1554,
          "y": 266,
          "dashTargetX": 1363.68,
          "triggerRect": {
            "x": 1331.68,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 347,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1938,
          "y": 240,
          "dashTargetX": 1732,
          "triggerRect": {
            "x": 1684,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2310,
          "y": 214,
          "dashTargetX": 2125.44,
          "triggerRect": {
            "x": 2061.44,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1518,
          "y": 240,
          "dashTargetX": 1732.32,
          "triggerRect": {
            "x": 1600,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 347,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1902,
          "y": 214,
          "dashTargetX": 2132,
          "triggerRect": {
            "x": 2008,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 266,
          "dashTargetX": 198.4,
          "triggerRect": {
            "x": 116,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2134,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 2088,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l15_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 347,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 145,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 99,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l15_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 329,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 217,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 171,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l15_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 347,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 566,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 520,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l15_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 394,
          "retractSpeed": 307,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1932,
          "x": 1936,
          "y": 246,
          "dashTargetX": 1850,
          "triggerRect": {
            "x": 1796,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 416,
          "retractSpeed": 324,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2304,
          "x": 2308,
          "y": 274,
          "dashTargetX": 2208,
          "triggerRect": {
            "x": 2140,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 394,
          "retractSpeed": 307,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 246,
          "dashTargetX": 2,
          "triggerRect": {
            "x": 58,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 416,
          "retractSpeed": 324,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 396,
          "x": 296,
          "y": 274,
          "dashTargetX": 396,
          "triggerRect": {
            "x": 460,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_trident_L_3",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 394,
          "retractSpeed": 307,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 780,
          "x": 680,
          "y": 218,
          "dashTargetX": 766,
          "triggerRect": {
            "x": 866,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l15_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 394,
          "retractSpeed": 307,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 922,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 878,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l15_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 416,
          "retractSpeed": 324,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 1264,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 1220,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l15_trident_B_3",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 394,
          "retractSpeed": 307,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1754,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1710,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l15_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 394,
          "retractSpeed": 307,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1800,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1756,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l15_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 416,
          "retractSpeed": 324,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 2090,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 2046,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_016",
      "number": 16,
      "worldId": "world_04",
      "title": "DOUBLE DECEPTION",
      "chamberCount": 6,
      "chamberNames": [
        "Decoy Bait",
        "Counter Blade",
        "Trident Formation",
        "Mid Checkpoint",
        "Double Bluff",
        "False Finish"
      ],
      "mainMechanic": "Fake trap animations, opposite-direction real attacks, separate trident formation, fake exit",
      "twistDescription": "Harmless decoy spike pops bait premature jumps right into real opposite-direction blade and separate trident formations.",
      "purpose": "16 — DOUBLE DECEPTION",
      "ruleCardText": "DOUBLE DECEPTION",
      "roomWidth": 2360,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2102,
        "y": 186,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l16_real",
          "x": 2102,
          "y": 186,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [
        {
          "id": "l16_fake_1",
          "x": 1734,
          "y": 186,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        },
        {
          "id": "l16_fake_2",
          "x": 2276,
          "y": 262,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        }
      ],
      "doorDeception": {
        "zoneRect": {
          "x": 1960,
          "y": 24,
          "w": 380,
          "h": 276
        },
        "timedMoves": [
          {
            "atTime": 2.2,
            "swapWithFakeId": "l16_fake_2",
            "speed": 360
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2360,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2344,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 388,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 396,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c2_floor",
          "x": 404,
          "y": 300,
          "w": 388,
          "h": 60
        },
        {
          "id": "c2_step",
          "x": 564,
          "y": 236,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 784,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c3_floor",
          "x": 792,
          "y": 300,
          "w": 388,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1172,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c4_floor",
          "x": 1180,
          "y": 300,
          "w": 388,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1560,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c5_floor",
          "x": 1568,
          "y": 300,
          "w": 388,
          "h": 60
        },
        {
          "id": "c5_high",
          "x": 1700,
          "y": 224,
          "w": 96,
          "h": 14
        },
        {
          "id": "arch_5",
          "x": 1948,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c6_floor",
          "x": 1956,
          "y": 300,
          "w": 388,
          "h": 60
        },
        {
          "id": "c6_high",
          "x": 2070,
          "y": 224,
          "w": 92,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l16",
          "x": 1212,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1214,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l16_decoy_spike_1",
          "x": 220,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "isFakeDecoy": true,
          "triggerRect": {
            "x": 168,
            "y": 240,
            "w": 72,
            "h": 64
          }
        },
        {
          "id": "l16_decoy_spike_2",
          "x": 1680,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "isFakeDecoy": true,
          "triggerRect": {
            "x": 1628,
            "y": 240,
            "w": 72,
            "h": 64
          }
        },
        {
          "id": "l16_real_pop",
          "x": 1780,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerRect": {
            "x": 1744,
            "y": 240,
            "w": 70,
            "h": 64
          }
        },
        {
          "id": "l16_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 332.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 798,
          "y": 266,
          "dashTargetX": 605.76,
          "triggerRect": {
            "x": 573.76,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 350.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1574,
          "y": 240,
          "dashTargetX": 1368,
          "triggerRect": {
            "x": 1320,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 332.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1962,
          "y": 214,
          "dashTargetX": 1769.76,
          "triggerRect": {
            "x": 1705.76,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 332.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1150,
          "y": 240,
          "dashTargetX": 1366.24,
          "triggerRect": {
            "x": 1232,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 350.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1538,
          "y": 214,
          "dashTargetX": 1768,
          "triggerRect": {
            "x": 1644,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 332.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1800,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1754,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l16_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 350.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2108,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 2062,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l16_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 332.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 228,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 182,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l16_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 332.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2179,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 2133,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l16_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 350.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 300,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 254,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l16_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 397.5,
          "retractSpeed": 310,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1568,
          "x": 1572,
          "y": 246,
          "dashTargetX": 1486,
          "triggerRect": {
            "x": 1432,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 419.5,
          "retractSpeed": 327,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1956,
          "x": 1960,
          "y": 274,
          "dashTargetX": 1860,
          "triggerRect": {
            "x": 1792,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_trident_R_3",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 397.5,
          "retractSpeed": 310,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2344,
          "x": 2348,
          "y": 218,
          "dashTargetX": 2262,
          "triggerRect": {
            "x": 2180,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 397.5,
          "retractSpeed": 310,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1956,
          "x": 1856,
          "y": 246,
          "dashTargetX": 1942,
          "triggerRect": {
            "x": 1998,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 419.5,
          "retractSpeed": 327,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 792,
          "x": 692,
          "y": 274,
          "dashTargetX": 792,
          "triggerRect": {
            "x": 856,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l16_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 397.5,
          "retractSpeed": 310,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1345,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1301,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l16_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 419.5,
          "retractSpeed": 327,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 1690,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 1646,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l16_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 397.5,
          "retractSpeed": 310,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 2232,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 2188,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l16_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 419.5,
          "retractSpeed": 327,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 979,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 935,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l16_trident_T_3",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 397.5,
          "retractSpeed": 310,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1416,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1372,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_017",
      "number": 17,
      "worldId": "world_04",
      "title": "SHIFTING VAULT",
      "chamberCount": 6,
      "chamberNames": [
        "Closing Gate",
        "Rotating Vault",
        "Route Shift",
        "Midpoint Checkpoint",
        "Crusher Press",
        "Vault Core Exit"
      ],
      "mainMechanic": "Rotating rooms, closing crusher chambers, changing routes, midpoint checkpoint",
      "twistDescription": "Slamming vault ceilings close corridors while 180° room flips and trigger-built bridges alter the route.",
      "purpose": "17 — SHIFTING VAULT",
      "ruleCardText": "SHIFTING VAULT",
      "roomWidth": 2440,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2356,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l17_real",
          "x": 2356,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2440,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2424,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 404,
          "h": 60
        },
        {
          "id": "c1_crusher",
          "x": 224,
          "y": 24,
          "w": 68,
          "h": 48,
          "crushProximityX": 206,
          "crushTargetY": 212,
          "crushSpeed": 310
        },
        {
          "id": "c2_floor",
          "x": 420,
          "y": 300,
          "w": 404,
          "h": 60
        },
        {
          "id": "c2_ceil",
          "x": 420,
          "y": 24,
          "w": 404,
          "h": 36
        },
        {
          "id": "c3_a",
          "x": 824,
          "y": 300,
          "w": 120,
          "h": 60
        },
        {
          "id": "c3_bridge_appear",
          "x": 944,
          "y": 274,
          "w": 132,
          "h": 16,
          "visibility": "APPEAR_ON_TRIGGER",
          "triggerX": 904
        },
        {
          "id": "c3_b",
          "x": 1076,
          "y": 300,
          "w": 152,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1220,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c4_floor",
          "x": 1228,
          "y": 300,
          "w": 404,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1624,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c5_floor",
          "x": 1632,
          "y": 300,
          "w": 404,
          "h": 60
        },
        {
          "id": "c5_crusher1",
          "x": 1736,
          "y": 24,
          "w": 64,
          "h": 48,
          "crushProximityX": 1718,
          "crushTargetY": 216,
          "crushSpeed": 325
        },
        {
          "id": "c5_crusher2",
          "x": 1876,
          "y": 24,
          "w": 64,
          "h": 48,
          "crushProximityX": 1858,
          "crushTargetY": 216,
          "crushSpeed": 335
        },
        {
          "id": "arch_5",
          "x": 2028,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c6_floor",
          "x": 2036,
          "y": 300,
          "w": 388,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l17",
          "x": 1260,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1262,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [
        {
          "id": "rot_l17_inv",
          "triggerType": "X_THRESHOLD",
          "threshold": 444,
          "targetDeg": 180,
          "bannerText": "VAULT INVERTED"
        },
        {
          "id": "rot_l17_rest",
          "triggerType": "X_THRESHOLD",
          "threshold": 840,
          "targetDeg": 0,
          "bannerText": "ROUTE RESTORED"
        }
      ],
      "hazards": [
        {
          "id": "l17_follow_1",
          "x": 1320,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 1296,
          "followMaxX": 1590,
          "followSpeed": 180,
          "triggerRect": {
            "x": 1344,
            "y": 240,
            "w": 220,
            "h": 64
          }
        },
        {
          "id": "l17_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2430,
          "y": 266,
          "dashTargetX": 2237.76,
          "triggerRect": {
            "x": 2205.76,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 354,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 426,
          "y": 240,
          "dashTargetX": 220,
          "triggerRect": {
            "x": 172,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 240,
          "dashTargetX": 209.92,
          "triggerRect": {
            "x": 68,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 354,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 390,
          "y": 214,
          "dashTargetX": 620,
          "triggerRect": {
            "x": 496,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 794,
          "y": 266,
          "dashTargetX": 1017.92,
          "triggerRect": {
            "x": 924,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 535,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 489,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l17_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 354,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1003,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 957,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l17_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1471,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1425,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l17_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1074,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 1028,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l17_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 354,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1542,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 1496,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l17_blade_T_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 336,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1768,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 1722,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l17_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 401,
          "retractSpeed": 313,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 420,
          "x": 424,
          "y": 246,
          "dashTargetX": 338,
          "triggerRect": {
            "x": 284,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 423,
          "retractSpeed": 330,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 824,
          "x": 828,
          "y": 274,
          "dashTargetX": 728,
          "triggerRect": {
            "x": 660,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_trident_R_3",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 401,
          "retractSpeed": 313,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1228,
          "x": 1232,
          "y": 218,
          "dashTargetX": 1146,
          "triggerRect": {
            "x": 1064,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 401,
          "retractSpeed": 313,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 824,
          "x": 724,
          "y": 246,
          "dashTargetX": 810,
          "triggerRect": {
            "x": 866,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 423,
          "retractSpeed": 330,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1228,
          "x": 1128,
          "y": 274,
          "dashTargetX": 1228,
          "triggerRect": {
            "x": 1292,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_trident_L_3",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 401,
          "retractSpeed": 313,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1632,
          "x": 1532,
          "y": 218,
          "dashTargetX": 1618,
          "triggerRect": {
            "x": 1718,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l17_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 401,
          "retractSpeed": 313,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1827,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1783,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l17_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 423,
          "retractSpeed": 330,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 2180,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 2136,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l17_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 401,
          "retractSpeed": 313,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 120,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 76,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l17_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 423,
          "retractSpeed": 330,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 638,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 594,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_018",
      "number": 18,
      "worldId": "world_04",
      "title": "TRAP SYMPHONY",
      "chamberCount": 7,
      "chamberNames": [
        "Prelude",
        "Cross Tempo",
        "Crescendo",
        "Intermission Checkpoint",
        "Trident Cadence",
        "Blade Fugue",
        "Finale"
      ],
      "mainMechanic": "Seven-chamber trap gauntlet with rhythmic blade and trident waves",
      "twistDescription": "Twenty-four separate directional blades and tridents fire in multi-wave formations across seven precision chambers.",
      "purpose": "18 — TRAP SYMPHONY",
      "ruleCardText": "TRAP SYMPHONY",
      "roomWidth": 2800,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2716,
        "y": 262,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l18_real",
          "x": 2716,
          "y": 262,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2800,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2784,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 396,
          "h": 60
        },
        {
          "id": "arch_1",
          "x": 404,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c2_floor",
          "x": 412,
          "y": 300,
          "w": 396,
          "h": 60
        },
        {
          "id": "c2_step",
          "x": 580,
          "y": 236,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 800,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c3_a",
          "x": 808,
          "y": 300,
          "w": 124,
          "h": 60
        },
        {
          "id": "c3_mov",
          "x": 968,
          "y": 280,
          "w": 76,
          "h": 16,
          "moveAxis": "x",
          "moveRange": 36,
          "moveSpeed": 2.1
        },
        {
          "id": "c3_b",
          "x": 1084,
          "y": 300,
          "w": 120,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1196,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c4_floor",
          "x": 1204,
          "y": 300,
          "w": 396,
          "h": 60
        },
        {
          "id": "arch_4",
          "x": 1592,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c5_floor",
          "x": 1600,
          "y": 300,
          "w": 396,
          "h": 60
        },
        {
          "id": "c5_step",
          "x": 1764,
          "y": 232,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_5",
          "x": 1988,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c6_floor",
          "x": 1996,
          "y": 300,
          "w": 396,
          "h": 60
        },
        {
          "id": "c6_step",
          "x": 2158,
          "y": 232,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_6",
          "x": 2384,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c7_floor",
          "x": 2392,
          "y": 300,
          "w": 392,
          "h": 60
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l18",
          "x": 1238,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1240,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l18_sweep_1",
          "x": 750,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "SWEEP_RTL",
          "followMinX": 432,
          "followMaxX": 764,
          "sweepSpeed": 240,
          "triggerRect": {
            "x": 472,
            "y": 240,
            "w": 180,
            "h": 64
          }
        },
        {
          "id": "l18_follow_2",
          "x": 2020,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 2012,
          "followMaxX": 2350,
          "followSpeed": 184,
          "triggerRect": {
            "x": 2060,
            "y": 240,
            "w": 220,
            "h": 64
          }
        },
        {
          "id": "l18_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 339.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2002,
          "y": 266,
          "dashTargetX": 1805.92,
          "triggerRect": {
            "x": 1773.92,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 357.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.5,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2398,
          "y": 240,
          "dashTargetX": 2192,
          "triggerRect": {
            "x": 2144,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 339.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.25,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2790,
          "y": 214,
          "dashTargetX": 2595.84,
          "triggerRect": {
            "x": 2531.84,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_blade_R_4",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 357.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 418,
          "y": 266,
          "dashTargetX": 212,
          "triggerRect": {
            "x": 132,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 339.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.25,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1966,
          "y": 240,
          "dashTargetX": 2186.08,
          "triggerRect": {
            "x": 2048,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 357.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2362,
          "y": 214,
          "dashTargetX": 2592,
          "triggerRect": {
            "x": 2468,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 339.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.5,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": -14,
          "y": 266,
          "dashTargetX": 206.07999999999998,
          "triggerRect": {
            "x": 116,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 339.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2525,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 2479,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l18_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 357.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.5,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 212,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 166,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l18_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 339.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.25,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 525,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 479,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l18_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 339.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.25,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 283,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 237,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l18_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 357.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 650,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 604,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l18_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 404.5,
          "retractSpeed": 316,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2392,
          "x": 2396,
          "y": 246,
          "dashTargetX": 2310,
          "triggerRect": {
            "x": 2256,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 426.5,
          "retractSpeed": 333,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.39,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2784,
          "x": 2788,
          "y": 274,
          "dashTargetX": 2688,
          "triggerRect": {
            "x": 2620,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_trident_R_3",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 404.5,
          "retractSpeed": 316,
          "holdDuration": 0.34,
          "activationDelay": 0.64,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 412,
          "x": 416,
          "y": 218,
          "dashTargetX": 330,
          "triggerRect": {
            "x": 248,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 404.5,
          "retractSpeed": 316,
          "holdDuration": 0.34,
          "activationDelay": 0.39,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 246,
          "dashTargetX": 2,
          "triggerRect": {
            "x": 58,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 426.5,
          "retractSpeed": 333,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.64,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 412,
          "x": 312,
          "y": 274,
          "dashTargetX": 412,
          "triggerRect": {
            "x": 476,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l18_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 404.5,
          "retractSpeed": 316,
          "holdDuration": 0.34,
          "activationDelay": 0.64,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1021,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 977,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l18_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 426.5,
          "retractSpeed": 333,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 1373,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 1329,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l18_trident_B_3",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 404.5,
          "retractSpeed": 316,
          "holdDuration": 0.34,
          "activationDelay": 0.39,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 1724,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 1680,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l18_trident_B_4",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 426.5,
          "retractSpeed": 333,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.64,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 2231,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 2187,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l18_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 404.5,
          "retractSpeed": 316,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1770,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1726,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l18_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 426.5,
          "retractSpeed": 333,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.39,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 2277,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 2233,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l18_trident_T_3",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 404.5,
          "retractSpeed": 316,
          "holdDuration": 0.34,
          "activationDelay": 0.64,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 2581,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 2537,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_019",
      "number": 19,
      "worldId": "world_04",
      "title": "LAST DOOR",
      "chamberCount": 6,
      "chamberNames": [
        "Hidden Entry",
        "Rear Ambush",
        "Predictive Hall",
        "Checkpoint Vault",
        "Hall of Doors",
        "The Last Door"
      ],
      "mainMechanic": "Multiple fake doors, hidden walls, rear blades, predictive patterns, and complex exit deception",
      "twistDescription": "Hidden stone passages, predictive wall hazards, rear blade strikes, and swapping identical doors guard the penultimate exit.",
      "purpose": "19 — LAST DOOR",
      "ruleCardText": "LAST DOOR",
      "roomWidth": 2520,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 2386,
        "y": 184,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l19_real",
          "x": 2386,
          "y": 184,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [
        {
          "id": "l19_fake_c5",
          "x": 1878,
          "y": 186,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        },
        {
          "id": "l19_fake_c6a",
          "x": 2182,
          "y": 184,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        },
        {
          "id": "l19_fake_c6b",
          "x": 2436,
          "y": 262,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        }
      ],
      "doorDeception": {
        "zoneRect": {
          "x": 2104,
          "y": 24,
          "w": 396,
          "h": 276
        },
        "timedMoves": [
          {
            "atTime": 1.5,
            "swapWithFakeId": "l19_fake_c6a",
            "speed": 360
          },
          {
            "atTime": 3.4,
            "swapWithFakeId": "l19_fake_c6b",
            "speed": 370
          },
          {
            "atTime": 5.2,
            "targetX": 2386,
            "targetY": 184,
            "speed": 370
          }
        ],
        "approachMoves": [
          {
            "triggerDistance": 52,
            "targetX": 2290,
            "targetY": 262,
            "speed": 370
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 2520,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 2504,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "c1_floor",
          "x": 16,
          "y": 300,
          "w": 416,
          "h": 60
        },
        {
          "id": "c1_arch_top",
          "x": 424,
          "y": 24,
          "w": 20,
          "h": 194
        },
        {
          "id": "c1_hidden_wall",
          "x": 424,
          "y": 218,
          "w": 20,
          "h": 82,
          "visibility": "FAKE_WALL",
          "triggerX": 380
        },
        {
          "id": "c2_floor",
          "x": 432,
          "y": 300,
          "w": 416,
          "h": 60
        },
        {
          "id": "c2_step",
          "x": 616,
          "y": 236,
          "w": 72,
          "h": 14
        },
        {
          "id": "arch_2",
          "x": 840,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c3_floor",
          "x": 848,
          "y": 300,
          "w": 416,
          "h": 60
        },
        {
          "id": "arch_3",
          "x": 1256,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c4_floor",
          "x": 1264,
          "y": 300,
          "w": 416,
          "h": 60
        },
        {
          "id": "c4_arch_top",
          "x": 1672,
          "y": 24,
          "w": 20,
          "h": 194
        },
        {
          "id": "c4_hidden_wall",
          "x": 1672,
          "y": 218,
          "w": 20,
          "h": 82,
          "visibility": "FAKE_WALL",
          "triggerX": 1628
        },
        {
          "id": "c5_floor",
          "x": 1680,
          "y": 300,
          "w": 416,
          "h": 60
        },
        {
          "id": "c5_ledge",
          "x": 1844,
          "y": 224,
          "w": 96,
          "h": 14
        },
        {
          "id": "arch_5",
          "x": 2088,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "c6_floor",
          "x": 2096,
          "y": 300,
          "w": 408,
          "h": 60
        },
        {
          "id": "c6_ledge_l",
          "x": 2152,
          "y": 222,
          "w": 88,
          "h": 14
        },
        {
          "id": "c6_ledge_r",
          "x": 2356,
          "y": 222,
          "w": 88,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l19",
          "x": 1298,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1300,
          "spawnY": 278,
          "label": "CHECKPOINT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l19_ahead_1",
          "x": 640,
          "y": 286,
          "w": 32,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 520,
          "aheadMaxX": 780,
          "triggerRect": {
            "x": 580,
            "y": 240,
            "w": 72,
            "h": 64
          }
        },
        {
          "id": "l19_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 854,
          "y": 266,
          "dashTargetX": 648.3199999999999,
          "triggerRect": {
            "x": 616.3199999999999,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 361,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "WALL_EMERGE",
          "x": 1270,
          "y": 240,
          "dashTargetX": 1064,
          "triggerRect": {
            "x": 1016,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 1686,
          "y": 214,
          "dashTargetX": 1480.32,
          "triggerRect": {
            "x": 1416.32,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "triggerBehind": true,
          "bladeMode": "WALL_EMERGE",
          "x": 818,
          "y": 240,
          "dashTargetX": 1047.68,
          "triggerRect": {
            "x": 900,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 361,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "triggerBehind": true,
          "bladeMode": "WALL_EMERGE",
          "x": 1234,
          "y": 214,
          "dashTargetX": 1464,
          "triggerRect": {
            "x": 1340,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "triggerBehind": true,
          "bladeMode": "WALL_EMERGE",
          "x": 1650,
          "y": 266,
          "dashTargetX": 1879.68,
          "triggerRect": {
            "x": 1780,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_blade_L_4",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 361,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "triggerBehind": true,
          "bladeMode": "WALL_EMERGE",
          "x": 2066,
          "y": 240,
          "dashTargetX": 2296,
          "triggerRect": {
            "x": 2220,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1426,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1380,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l19_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 361,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1909,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 1863,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l19_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2233,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 2187,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l19_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1979,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 1933,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l19_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 361,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2304,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 2258,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l19_blade_T_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 343,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 200,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 154,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l19_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 408,
          "retractSpeed": 318,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1264,
          "x": 1268,
          "y": 246,
          "dashTargetX": 1182,
          "triggerRect": {
            "x": 1128,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 430,
          "retractSpeed": 335,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1680,
          "x": 1684,
          "y": 274,
          "dashTargetX": 1584,
          "triggerRect": {
            "x": 1516,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_trident_R_3",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 408,
          "retractSpeed": 318,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2096,
          "x": 2100,
          "y": 218,
          "dashTargetX": 2014,
          "triggerRect": {
            "x": 1932,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_trident_R_4",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 430,
          "retractSpeed": 335,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2504,
          "x": 2508,
          "y": 246,
          "dashTargetX": 2408,
          "triggerRect": {
            "x": 2312,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 408,
          "retractSpeed": 318,
          "holdDuration": 0.34,
          "activationDelay": 0.4,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1680,
          "x": 1580,
          "y": 246,
          "dashTargetX": 1666,
          "triggerRect": {
            "x": 1722,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 430,
          "retractSpeed": 335,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.66,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2096,
          "x": 1996,
          "y": 274,
          "dashTargetX": 2096,
          "triggerRect": {
            "x": 2160,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_trident_L_3",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 408,
          "retractSpeed": 318,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 16,
          "x": -84,
          "y": 218,
          "dashTargetX": 2,
          "triggerRect": {
            "x": 102,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l19_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 408,
          "retractSpeed": 318,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 264,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 220,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l19_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 430,
          "retractSpeed": 335,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 633,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 589,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l19_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 408,
          "retractSpeed": 318,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1001,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 957,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l19_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 430,
          "retractSpeed": 335,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.4,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 1370,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1326,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l19_trident_T_3",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 408,
          "retractSpeed": 318,
          "holdDuration": 0.34,
          "activationDelay": 0.66,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1755,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1711,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    },
    {
      "id": "level_020",
      "number": 20,
      "worldId": "world_04",
      "title": "FINAL LIE",
      "chamberCount": 8,
      "chamberNames": [
        "Entrance",
        "False Floor",
        "Blade Hall",
        "Trident Hall",
        "Mirror Passage",
        "Following-Spike Chamber",
        "Door-Deception Chamber",
        "Final Fake-Door and Real-Exit Chamber"
      ],
      "mainMechanic": "Eight-chamber vault finale with ~10-second door deception (no boss)",
      "twistDescription": "Eight authored chambers test every vault lie in sequence, climaxing in a 10-second multi-door deception where only the real exit completes UNSTABLE.",
      "purpose": "20 — FINAL LIE",
      "ruleCardText": "FINAL LIE",
      "roomWidth": 3520,
      "roomHeight": 360,
      "spawn": {
        "x": 42,
        "y": 278
      },
      "door": {
        "x": 3414,
        "y": 186,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_l20_real",
          "x": 3414,
          "y": 186,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "fakeDoors": [
        {
          "id": "l20_fake_c7",
          "x": 2844,
          "y": 186,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true
        },
        {
          "id": "l20_fake_c8_a",
          "x": 3166,
          "y": 186,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true,
          "moveSpeed": 360
        },
        {
          "id": "l20_fake_c8_b",
          "x": 3440,
          "y": 262,
          "w": 28,
          "h": 38,
          "lethalOnTouch": true,
          "startsVisible": true,
          "moveSpeed": 360
        }
      ],
      "doorDeception": {
        "zoneRect": {
          "x": 3088,
          "y": 24,
          "w": 410,
          "h": 276
        },
        "durationSec": 10,
        "timedMoves": [
          {
            "atTime": 1.4,
            "swapWithFakeId": "l20_fake_c8_a",
            "speed": 360
          },
          {
            "atTime": 3.1,
            "targetX": 3290,
            "targetY": 186,
            "speed": 370
          },
          {
            "atTime": 4.9,
            "swapWithFakeId": "l20_fake_c8_b",
            "speed": 380
          },
          {
            "atTime": 6.7,
            "swapWithFakeId": "l20_fake_c8_a",
            "speed": 380
          },
          {
            "atTime": 8.3,
            "targetX": 3290,
            "targetY": 186,
            "speed": 370
          },
          {
            "atTime": 9.8,
            "targetX": 3414,
            "targetY": 186,
            "speed": 360
          }
        ],
        "approachMoves": [
          {
            "triggerDistance": 46,
            "targetX": 3290,
            "targetY": 186,
            "speed": 370
          }
        ]
      },
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "wall_top",
          "x": 0,
          "y": 0,
          "w": 3520,
          "h": 24
        },
        {
          "id": "wall_left",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "wall_right",
          "x": 3504,
          "y": 0,
          "w": 16,
          "h": 360
        },
        {
          "id": "l20_c1_floor",
          "x": 16,
          "y": 300,
          "w": 424,
          "h": 60
        },
        {
          "id": "l20_arch_1",
          "x": 432,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "l20_c2_a",
          "x": 440,
          "y": 300,
          "w": 72,
          "h": 60
        },
        {
          "id": "l20_c2_drop1",
          "x": 512,
          "y": 300,
          "w": 68,
          "h": 16,
          "fallOnTouch": true,
          "crumbleDelay": 0.2
        },
        {
          "id": "l20_c2_mid",
          "x": 580,
          "y": 300,
          "w": 72,
          "h": 60
        },
        {
          "id": "l20_c2_drop2",
          "x": 652,
          "y": 300,
          "w": 68,
          "h": 16,
          "triggerX": 632,
          "chaosTargetY": 396
        },
        {
          "id": "l20_c2_drop3",
          "x": 720,
          "y": 300,
          "w": 68,
          "h": 16,
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.24
        },
        {
          "id": "l20_c2_b",
          "x": 788,
          "y": 300,
          "w": 92,
          "h": 60
        },
        {
          "id": "l20_c2_high",
          "x": 644,
          "y": 234,
          "w": 76,
          "h": 14
        },
        {
          "id": "l20_arch_2",
          "x": 872,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "l20_c3_floor",
          "x": 880,
          "y": 300,
          "w": 440,
          "h": 60
        },
        {
          "id": "l20_c3_step",
          "x": 1068,
          "y": 234,
          "w": 72,
          "h": 14
        },
        {
          "id": "l20_arch_3",
          "x": 1312,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "l20_c4_floor",
          "x": 1320,
          "y": 300,
          "w": 440,
          "h": 60
        },
        {
          "id": "l20_c4_step",
          "x": 1504,
          "y": 232,
          "w": 76,
          "h": 14
        },
        {
          "id": "l20_arch_4",
          "x": 1752,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "l20_c5_floor",
          "x": 1760,
          "y": 300,
          "w": 440,
          "h": 60
        },
        {
          "id": "l20_c5_mirror_a",
          "x": 1860,
          "y": 236,
          "w": 72,
          "h": 14
        },
        {
          "id": "l20_c5_mirror_b",
          "x": 2020,
          "y": 236,
          "w": 72,
          "h": 14
        },
        {
          "id": "l20_c5_arch_top",
          "x": 2192,
          "y": 24,
          "w": 20,
          "h": 192
        },
        {
          "id": "l20_c5_hidden_wall",
          "x": 2192,
          "y": 216,
          "w": 20,
          "h": 84,
          "visibility": "FAKE_WALL",
          "triggerX": 2148
        },
        {
          "id": "l20_c6_floor",
          "x": 2200,
          "y": 300,
          "w": 440,
          "h": 60
        },
        {
          "id": "l20_c6_perch",
          "x": 2380,
          "y": 234,
          "w": 76,
          "h": 14
        },
        {
          "id": "l20_arch_6",
          "x": 2632,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "l20_c7_floor",
          "x": 2640,
          "y": 300,
          "w": 440,
          "h": 60
        },
        {
          "id": "l20_c7_ledge",
          "x": 2808,
          "y": 224,
          "w": 100,
          "h": 14
        },
        {
          "id": "l20_arch_7",
          "x": 3072,
          "y": 24,
          "w": 16,
          "h": 180
        },
        {
          "id": "l20_c8_floor",
          "x": 3080,
          "y": 300,
          "w": 424,
          "h": 60
        },
        {
          "id": "l20_c8_ledge_l",
          "x": 3136,
          "y": 224,
          "w": 88,
          "h": 14
        },
        {
          "id": "l20_c8_ledge_c",
          "x": 3260,
          "y": 224,
          "w": 88,
          "h": 14
        },
        {
          "id": "l20_c8_ledge_r",
          "x": 3384,
          "y": 224,
          "w": 88,
          "h": 14
        }
      ],
      "switches": [],
      "gravityZones": [],
      "checkpoints": [
        {
          "id": "cp_l20_c5",
          "x": 1790,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 1792,
          "spawnY": 278,
          "label": "CHECKPOINT — MIRROR PASSAGE"
        },
        {
          "id": "cp_l20_c7",
          "x": 2670,
          "y": 270,
          "w": 20,
          "h": 30,
          "spawnX": 2672,
          "spawnY": 278,
          "label": "CHECKPOINT — FINAL VAULT"
        }
      ],
      "rotationEvents": [],
      "hazards": [
        {
          "id": "l20_c1_ahead",
          "x": 220,
          "y": 286,
          "w": 32,
          "h": 14,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 150,
          "aheadMaxX": 360,
          "triggerRect": {
            "x": 176,
            "y": 240,
            "w": 72,
            "h": 64
          }
        },
        {
          "id": "l20_c6_follow",
          "x": 2236,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "BEHIND_PLAYER",
          "followMinX": 2216,
          "followMaxX": 2596,
          "followSpeed": 182,
          "triggerRect": {
            "x": 2260,
            "y": 240,
            "w": 280,
            "h": 64
          }
        },
        {
          "id": "l20_c6_sweep",
          "x": 2584,
          "y": 286,
          "w": 36,
          "h": 14,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followPattern": "SWEEP_RTL",
          "followMinX": 2240,
          "followMaxX": 2596,
          "sweepSpeed": 245,
          "triggerRect": {
            "x": 2360,
            "y": 240,
            "w": 180,
            "h": 64
          }
        },
        {
          "id": "l20_blade_R_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2206,
          "y": 266,
          "dashTargetX": 2000,
          "triggerRect": {
            "x": 1968,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_R_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "WALL_EMERGE",
          "x": 2646,
          "y": 240,
          "dashTargetX": 2440,
          "triggerRect": {
            "x": 2392,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_R_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 3086,
          "y": 214,
          "dashTargetX": 2880,
          "triggerRect": {
            "x": 2816,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_R_4",
          "type": "WALL_BLADE_EMERGE",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "WALL_EMERGE",
          "x": 3510,
          "y": 266,
          "dashTargetX": 3304,
          "triggerRect": {
            "x": 3224,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_L_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 2170,
          "y": 240,
          "dashTargetX": 2400,
          "triggerRect": {
            "x": 2252,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_L_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "WALL_EMERGE",
          "x": 2610,
          "y": 214,
          "dashTargetX": 2840,
          "triggerRect": {
            "x": 2716,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_L_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "WALL_EMERGE",
          "x": 3050,
          "y": 266,
          "dashTargetX": 3280,
          "triggerRect": {
            "x": 3180,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_L_4",
          "type": "WALL_BLADE_EMERGE",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "WALL_EMERGE",
          "x": 850,
          "y": 240,
          "dashTargetX": 1080,
          "triggerRect": {
            "x": 1004,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_blade_B_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 2835,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 2789,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_blade_B_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 3337,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 3291,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_blade_B_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": 1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1051,
          "y": 310,
          "dashTargetY": 216,
          "triggerRect": {
            "x": 1005,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_blade_B_4",
          "type": "WALL_BLADE_EMERGE",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": 1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1124,
          "y": 310,
          "dashTargetY": 196,
          "triggerRect": {
            "x": 1078,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_blade_T_1",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 3406,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 3360,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_blade_T_2",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 1211,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 1165,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_blade_T_3",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 346.5,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "activationDelay": 0.48,
          "spinDir": -1,
          "spinSpeed": 16,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 971,
          "y": -6,
          "dashTargetY": 150,
          "triggerRect": {
            "x": 925,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_blade_T_4",
          "type": "WALL_BLADE_EMERGE",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "w": 24,
          "h": 24,
          "dashSpeed": 364.5,
          "holdDuration": 0.32,
          "retractMultiplier": 0.85,
          "activationDelay": 0.24,
          "spinDir": -1,
          "spinSpeed": 16,
          "predictiveFollow": true,
          "predictiveLead": 0.24,
          "bladeMode": "VERTICAL_WALL_EMERGE",
          "x": 135,
          "y": -6,
          "dashTargetY": 174,
          "triggerRect": {
            "x": 89,
            "y": 24,
            "w": 64,
            "h": 276
          }
        },
        {
          "id": "l20_trident_R_1",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1760,
          "x": 1764,
          "y": 246,
          "dashTargetX": 1678,
          "triggerRect": {
            "x": 1624,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_R_2",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.38,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1760,
          "x": 1764,
          "y": 274,
          "dashTargetX": 1664,
          "triggerRect": {
            "x": 1596,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_R_3",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.62,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 880,
          "x": 884,
          "y": 218,
          "dashTargetX": 798,
          "triggerRect": {
            "x": 716,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_R_4",
          "type": "WALL_TRIDENT",
          "direction": "R",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2200,
          "x": 2204,
          "y": 246,
          "dashTargetX": 2104,
          "triggerRect": {
            "x": 2008,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_L_1",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.38,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 440,
          "x": 340,
          "y": 246,
          "dashTargetX": 426,
          "triggerRect": {
            "x": 482,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_L_2",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.62,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 1760,
          "x": 1660,
          "y": 274,
          "dashTargetX": 1760,
          "triggerRect": {
            "x": 1824,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_L_3",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2200,
          "x": 2100,
          "y": 218,
          "dashTargetX": 2186,
          "triggerRect": {
            "x": 2286,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_L_4",
          "type": "WALL_TRIDENT",
          "direction": "L",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.38,
          "tridentAxis": "HORIZONTAL",
          "w": 96,
          "h": 20,
          "slotCoord": 2640,
          "x": 2540,
          "y": 246,
          "dashTargetX": 2640,
          "triggerRect": {
            "x": 2748,
            "y": 24,
            "w": 66,
            "h": 276
          }
        },
        {
          "id": "l20_trident_B_1",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.62,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 2310,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 2266,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l20_trident_B_2",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 2879,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 2835,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l20_trident_B_3",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.38,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 86,
          "slotCoord": 300,
          "x": 3261,
          "y": 304,
          "dashTargetY": 226,
          "triggerRect": {
            "x": 3217,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l20_trident_B_4",
          "type": "WALL_TRIDENT",
          "direction": "B",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.62,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 100,
          "slotCoord": 300,
          "x": 1456,
          "y": 304,
          "dashTargetY": 212,
          "triggerRect": {
            "x": 1412,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l20_trident_T_1",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 3149,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 3105,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l20_trident_T_2",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.38,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 1502,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1458,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l20_trident_T_3",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 411.5,
          "retractSpeed": 321,
          "holdDuration": 0.34,
          "activationDelay": 0.62,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 104,
          "slotCoord": 24,
          "x": 1585,
          "y": -84,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 1541,
            "y": 24,
            "w": 62,
            "h": 276
          }
        },
        {
          "id": "l20_trident_T_4",
          "type": "WALL_TRIDENT",
          "direction": "T",
          "hiddenUntilTrigger": true,
          "dashSpeed": 433.5,
          "retractSpeed": 338,
          "holdDuration": 0.42000000000000004,
          "activationDelay": 0.14,
          "tridentAxis": "VERTICAL",
          "w": 20,
          "h": 122,
          "slotCoord": 24,
          "x": 653,
          "y": -102,
          "dashTargetY": 12,
          "triggerRect": {
            "x": 609,
            "y": 24,
            "w": 62,
            "h": 276
          }
        }
      ],
      "chaosEvents": []
    }
  ]
} as const;
