// Auto-synced from godot_project/data/levels_20.json
export const RAW_LEVELS_DATA = {
  "worlds": [
    {
      "id": "world_01",
      "number": 1,
      "title": "The Forgotten Vault",
      "subtitle": "WORLD 1",
      "themeDesc": "Levels 1–5: Sun-baked stone chambers concealing pop-up floor spikes, false walls, and shifting doors.",
      "coreMechanicFocus": "Hidden floor spikes, crumbling spans, fake walls, decoy exits",
      "levelIds": [
        "level_001",
        "level_002",
        "level_003",
        "level_004",
        "level_005"
      ],
      "palette": {
        "bgTop": "#D99F4A",
        "bgBottom": "#C98B36",
        "tilePrimary": "#18120C",
        "tileBorder": "#0E0A06",
        "accent": "#F5C724",
        "capTop": "#2B1F15"
      }
    },
    {
      "id": "world_02",
      "number": 2,
      "title": "The Moving Machine",
      "subtitle": "WORLD 2",
      "themeDesc": "Levels 6–10: Mechanical shafts with sliding pistons, wall tridents, following spikes, and rotating rooms.",
      "coreMechanicFocus": "Moving floors, wall tridents, following spikes, 180° room rotation",
      "levelIds": [
        "level_006",
        "level_007",
        "level_008",
        "level_009",
        "level_010"
      ],
      "palette": {
        "bgTop": "#CC8E42",
        "bgBottom": "#B87A30",
        "tilePrimary": "#1A130D",
        "tileBorder": "#0F0A06",
        "accent": "#F5C724",
        "capTop": "#302116"
      }
    },
    {
      "id": "world_03",
      "number": 3,
      "title": "The False Depths",
      "subtitle": "WORLD 3",
      "themeDesc": "Levels 11–15: Abyssal shafts with disappearing ceilings, echo illusions, vertical descents, and collapsing retreats.",
      "coreMechanicFocus": "Disappearing ceilings, falling spikes, vertical shaft scrolling, chasing walls",
      "levelIds": [
        "level_011",
        "level_012",
        "level_013",
        "level_014",
        "level_015"
      ],
      "palette": {
        "bgTop": "#B87E45",
        "bgBottom": "#9E6733",
        "tilePrimary": "#17110C",
        "tileBorder": "#0D0906",
        "accent": "#E63946",
        "capTop": "#2A1E15"
      }
    },
    {
      "id": "world_04",
      "number": 4,
      "title": "The Unstable Core",
      "subtitle": "WORLD 4",
      "themeDesc": "Levels 16–20: Obsidian reactor chambers guarded by fake decoys, trap symphonies, and The Core Warden.",
      "coreMechanicFocus": "Fake decoys, multi-trap cascades, closing vaults, 5-phase boss encounter",
      "levelIds": [
        "level_016",
        "level_017",
        "level_018",
        "level_019",
        "level_020"
      ],
      "palette": {
        "bgTop": "#A86E42",
        "bgBottom": "#8C5630",
        "tilePrimary": "#18120C",
        "tileBorder": "#0B0805",
        "accent": "#E63946",
        "capTop": "#2D1C14"
      }
    }
  ],
  "levels": [
    {
      "id": "level_001",
      "number": 1,
      "worldId": "world_01",
      "title": "FALSE GROUND",
      "mainMechanic": "Hidden Pop-Up Spikes, Sudden Collapsing Floor & Door Dodge",
      "twistDescription": "The first chamber looks tranquil until the floor vanishes and silent spikes snap upward.",
      "purpose": "Introduce clean zero-hint traps and instant respawn rhythm.",
      "ruleCardText": "FALSE GROUND",
      "roomWidth": 1600,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 1528,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true,
        "dodgesOnceTo": {
          "x": 1320,
          "y": 258
        },
        "dodgeTriggerDistance": 52,
        "dodgeSpeed": 340
      },
      "doorSequence": [
        {
          "id": "l1_door",
          "x": 1528,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE",
          "dodgesOnceTo": {
            "x": 1320,
            "y": 258
          },
          "dodgeTriggerDistance": 52,
          "dodgeSpeed": 340
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 1600,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 1584,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "f1_start",
          "x": 16,
          "y": 296,
          "w": 290,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "f1_drop",
          "x": 306,
          "y": 296,
          "w": 74,
          "h": 64,
          "visibility": "ALWAYS",
          "fallOnTouch": true,
          "crumbleDelay": 0.14
        },
        {
          "id": "f1_mid",
          "x": 380,
          "y": 296,
          "w": 180,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "f2_a",
          "x": 636,
          "y": 296,
          "w": 110,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "f2_b",
          "x": 820,
          "y": 296,
          "w": 240,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "f3_main",
          "x": 1136,
          "y": 296,
          "w": 448,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l1_pop1",
          "x": 212,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 140,
          "aheadMaxX": 266
        },
        {
          "id": "l1_rear",
          "x": 844,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 960
        },
        {
          "id": "l1_slide_rl",
          "x": 1420,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "dashTargetX": 1220,
          "triggerX": 1190,
          "dashSpeed": 240,
          "retractAfterSweep": true
        },
        {
          "id": "l1_ceil",
          "x": 1480,
          "y": 24,
          "w": 48,
          "h": 14,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerX": 1460
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 790,
        "y": 212
      }
    },
    {
      "id": "level_002",
      "number": 2,
      "worldId": "world_01",
      "title": "THE WRONG PATH",
      "mainMechanic": "Illusion Corridors, Hidden Wall Blades & Chained Spikes",
      "twistDescription": "Upper and lower corridors look identical—one hides a sneaky decoy exit and chute.",
      "purpose": "Teach route reading and surprise wall blades without visual warnings.",
      "ruleCardText": "THE WRONG PATH",
      "roomWidth": 2160,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2096,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "l2_fake_upper",
          "x": 1396,
          "y": 144,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "IMMEDIATE",
          "fakeBehavior": "TRAP_ADVANCE",
          "linkedTrapId": "l2_up_pop",
          "triggerRadius": 30
        },
        {
          "id": "l2_real",
          "x": 2088,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 1520
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2160,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2144,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch1_floor",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "step_split",
          "x": 448,
          "y": 240,
          "w": 64,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "upper_deck",
          "x": 520,
          "y": 182,
          "w": 920,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "lower_deck",
          "x": 520,
          "y": 296,
          "w": 1080,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch4_a",
          "x": 1600,
          "y": 296,
          "w": 190,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.25
        },
        {
          "id": "ch4_end",
          "x": 1864,
          "y": 296,
          "w": 280,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l2_c1_pop",
          "x": 260,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 180,
          "aheadMaxX": 440
        },
        {
          "id": "l2_up_blade",
          "x": 500,
          "y": 146,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 270,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1180,
          "triggerX": 640
        },
        {
          "id": "l2_up_pop",
          "x": 1040,
          "y": 170,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 44
        },
        {
          "id": "l2_lo_pop1",
          "x": 760,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l2_lo_pop2",
          "x": 900,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "chainAfterTrapId": "l2_lo_pop1",
          "activationDelay": 0.14
        },
        {
          "id": "l2_lo_blade",
          "x": 1590,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 280,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1140,
          "triggerX": 1220
        },
        {
          "id": "l2_ch4_tri",
          "x": 2144,
          "y": 268,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 360,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1900,
          "triggerX": 1960
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 1240,
        "y": 138
      }
    },
    {
      "id": "level_003",
      "number": 3,
      "worldId": "world_01",
      "title": "SILENT WALL",
      "mainMechanic": "Fake Masonry Walls, Vertical Wall Tridents & Rear Attacks",
      "twistDescription": "Solid dungeon walls silently evaporate when triggered while tridents strike from above and below.",
      "purpose": "Introduce FAKE_WALL deception alongside vertical ceiling/floor tridents.",
      "ruleCardText": "SILENT WALL",
      "roomWidth": 2160,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2096,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "l3_fake_door",
          "x": 1518,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "IMMEDIATE",
          "fakeBehavior": "VANISH_ADVANCE",
          "triggerRadius": 30
        },
        {
          "id": "l3_real_door",
          "x": 2088,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 1540
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2160,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2144,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "f1",
          "x": 16,
          "y": 296,
          "w": 510,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "f2",
          "x": 596,
          "y": 296,
          "w": 460,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "f3",
          "x": 1126,
          "y": 296,
          "w": 470,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l3_fake_wall",
          "x": 1560,
          "y": 24,
          "w": 32,
          "h": 272,
          "visibility": "FAKE_WALL",
          "triggerX": 1460
        },
        {
          "id": "f4",
          "x": 1596,
          "y": 296,
          "w": 548,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l3_pop1",
          "x": 280,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l3_ceil_tri1",
          "x": 720,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 230,
          "triggerX": 720
        },
        {
          "id": "l3_floor_tri2",
          "x": 940,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 360,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 120,
          "triggerX": 940
        },
        {
          "id": "l3_rear_blade",
          "x": 1110,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 310,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1590,
          "triggerX": 1470
        },
        {
          "id": "l3_ch4_pop",
          "x": 1740,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 44
        },
        {
          "id": "l3_ch4_side",
          "x": 2144,
          "y": 268,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 370,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1850,
          "triggerX": 1920
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 1350,
        "y": 220
      }
    },
    {
      "id": "level_004",
      "number": 4,
      "worldId": "world_01",
      "title": "EXIT ILLUSION",
      "mainMechanic": "Sequential Door Traps, Following Floor Spikes & Disappearing Ceiling",
      "twistDescription": "Three doors in three chambers—and the first ground spike stalks every step you take.",
      "purpose": "Introduce FOLLOWING_SPIKES and multi-step door betrayal.",
      "ruleCardText": "EXIT ILLUSION",
      "roomWidth": 1640,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 1576,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "l4_d1",
          "x": 448,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "IMMEDIATE",
          "fakeBehavior": "TRAP_ADVANCE",
          "linkedTrapId": "l4_b1",
          "triggerRadius": 30
        },
        {
          "id": "l4_d2",
          "x": 968,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 540,
          "fakeBehavior": "VANISH_ADVANCE",
          "triggerRadius": 30
        },
        {
          "id": "l4_d3",
          "x": 1564,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 1060,
          "dodgesOnceTo": {
            "x": 1410,
            "y": 258
          },
          "dodgeTriggerDistance": 50,
          "dodgeSpeed": 340
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 1640,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 1624,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ceil_trap_slab",
          "x": 520,
          "y": 24,
          "w": 96,
          "h": 64,
          "visibility": "DISAPPEARING_CEILING",
          "triggerX": 480
        },
        {
          "id": "f2",
          "x": 568,
          "y": 296,
          "w": 460,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "f3",
          "x": 1100,
          "y": 296,
          "w": 524,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l4_b1",
          "x": 500,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 290,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 120,
          "triggerX": 380
        },
        {
          "id": "l4_follow",
          "x": 680,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 580,
          "followMaxX": 980,
          "triggerX": 640,
          "followSpeed": 148,
          "followPattern": "BEHIND_PLAYER"
        },
        {
          "id": "l4_pop3",
          "x": 1240,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l4_tri3",
          "x": 1624,
          "y": 266,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 360,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1340,
          "triggerX": 1390
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 820,
        "y": 210
      }
    },
    {
      "id": "level_005",
      "number": 5,
      "worldId": "world_01",
      "title": "VAULT TEST",
      "mainMechanic": "World 1 Finale — Chained Spikes, Fake Walls, Blades & Checkpoint",
      "twistDescription": "Every forgotten vault deception collides across six relentless chambers.",
      "purpose": "World 1 milestone finale unlocking Pip.",
      "ruleCardText": "VAULT TEST",
      "roomWidth": 3200,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 3136,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "l5_d1",
          "x": 1512,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "IMMEDIATE",
          "fakeBehavior": "VANISH_ADVANCE",
          "triggerRadius": 30
        },
        {
          "id": "l5_d_real",
          "x": 3132,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 2660,
          "dodgesOnceTo": {
            "x": 2980,
            "y": 258
          },
          "dodgeTriggerDistance": 52,
          "dodgeSpeed": 350
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 3200,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 3184,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch2_a",
          "x": 566,
          "y": 296,
          "w": 120,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch2_c1",
          "x": 726,
          "y": 296,
          "w": 96,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.3
        },
        {
          "id": "ch2_b",
          "x": 862,
          "y": 296,
          "w": 96,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch2_c2",
          "x": 990,
          "y": 296,
          "w": 72,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.28
        },
        {
          "id": "ch3",
          "x": 1116,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch3_fw",
          "x": 1560,
          "y": 24,
          "w": 28,
          "h": 272,
          "visibility": "FAKE_WALL",
          "triggerX": 1480
        },
        {
          "id": "ch4",
          "x": 1620,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch5_a",
          "x": 2170,
          "y": 296,
          "w": 150,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch5_b",
          "x": 2394,
          "y": 296,
          "w": 220,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "ch6",
          "x": 2684,
          "y": 296,
          "w": 500,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l5_p1",
          "x": 230,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 44,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 160,
          "aheadMaxX": 295
        },
        {
          "id": "l5_p2",
          "x": 340,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "chainAfterTrapId": "l5_p1",
          "activationDelay": 0.14
        },
        {
          "id": "l5_t1",
          "x": 790,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 790
        },
        {
          "id": "l5_b1",
          "x": 1096,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 300,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1560,
          "triggerX": 1240
        },
        {
          "id": "l5_fol",
          "x": 1800,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1690,
          "followMaxX": 2060,
          "triggerX": 1762,
          "followSpeed": 152,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 11,
          "sweepSpeed": 225,
          "retractAfterSweep": true
        },
        {
          "id": "l5_mov",
          "x": 2540,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "dashTargetX": 2398,
          "triggerX": 2400,
          "dashSpeed": 260,
          "retractAfterSweep": true
        },
        {
          "id": "l5_t2",
          "x": 2900,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 120,
          "triggerX": 2900
        },
        {
          "id": "l5_b2",
          "x": 3180,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 320,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2720,
          "triggerX": 2960
        }
      ],
      "chaosEvents": [],
      "checkpoints": [
        {
          "id": "l5_cp",
          "x": 1660,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 1656,
          "spawnY": 274,
          "label": "VAULT CHECKPOINT"
        }
      ],
      "fragment": {
        "x": 2245,
        "y": 220
      }
    },
    {
      "id": "level_006",
      "number": 6,
      "worldId": "world_02",
      "title": "MOVING FLOOR",
      "mainMechanic": "Shuttle Platforms, Shifting Track Spikes & Wall Sweeps",
      "twistDescription": "Machined platforms carry you over crimson pits directly into hidden floor dashes.",
      "purpose": "Combine moving floor momentum with hidden track hazards.",
      "ruleCardText": "MOVING FLOOR",
      "roomWidth": 2200,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2136,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 2136,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2200,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2184,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l6_f1",
          "x": 16,
          "y": 296,
          "w": 260,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l6_shuttle1",
          "x": 340,
          "y": 280,
          "w": 96,
          "h": 16,
          "visibility": "ALWAYS",
          "moveAxis": "x",
          "moveRange": 46,
          "moveSpeed": 2
        },
        {
          "id": "l6_f2",
          "x": 520,
          "y": 296,
          "w": 360,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l6_elev",
          "x": 940,
          "y": 240,
          "w": 84,
          "h": 16,
          "visibility": "ALWAYS",
          "moveAxis": "y",
          "moveRange": 36,
          "moveSpeed": 2.1
        },
        {
          "id": "l6_f3",
          "x": 1090,
          "y": 296,
          "w": 460,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l6_shuttle2",
          "x": 1620,
          "y": 264,
          "w": 96,
          "h": 16,
          "visibility": "ALWAYS",
          "moveAxis": "x",
          "moveRange": 52,
          "moveSpeed": 2.3,
          "reverseOnChaos": true
        },
        {
          "id": "l6_f4",
          "x": 1800,
          "y": 296,
          "w": 384,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l6_pop1",
          "x": 190,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 40
        },
        {
          "id": "l6_m_lr",
          "x": 540,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "dashTargetX": 780,
          "triggerX": 630,
          "dashSpeed": 250,
          "retractAfterSweep": true
        },
        {
          "id": "l6_wb1",
          "x": 1070,
          "y": 200,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 290,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1520,
          "triggerX": 1180
        },
        {
          "id": "l6_pop2",
          "x": 1360,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 1440
        },
        {
          "id": "l6_t1",
          "x": 2180,
          "y": 266,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 370,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1850,
          "triggerX": 1960
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 982,
        "y": 176
      }
    },
    {
      "id": "level_007",
      "number": 7,
      "worldId": "world_02",
      "title": "HIDDEN SPEAR",
      "mainMechanic": "Alternating Horizontal & Vertical Wall Tridents",
      "twistDescription": "No wall is safe—tridents fire upward, downward, and from behind at full velocity.",
      "purpose": "Showcase alternating directional and rear wall tridents.",
      "ruleCardText": "HIDDEN SPEAR",
      "roomWidth": 1680,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 1616,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 1616,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 1680,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 1664,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l7_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l7_f2",
          "x": 566,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l7_f3",
          "x": 1116,
          "y": 296,
          "w": 548,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l7_t1_down",
          "x": 240,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 240
        },
        {
          "id": "l7_t2_up",
          "x": 380,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 120,
          "triggerX": 380
        },
        {
          "id": "l7_t3_lr",
          "x": 550,
          "y": 268,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 390,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1010,
          "triggerX": 720
        },
        {
          "id": "l7_t4_rl",
          "x": 1046,
          "y": 232,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 390,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 620,
          "triggerX": 860,
          "activationDelay": 0.18
        },
        {
          "id": "l7_t5_rear",
          "x": 1100,
          "y": 268,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 400,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1560,
          "triggerX": 1360,
          "triggerBehind": true
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 800,
        "y": 216
      }
    },
    {
      "id": "level_008",
      "number": 8,
      "worldId": "world_02",
      "title": "BROKEN BRIDGE",
      "mainMechanic": "Collapsing Aqueduct Spans, Following Spikes & Checkpoint",
      "twistDescription": "Keep moving as stone bridges crumble beneath you and ground spikes race behind.",
      "purpose": "Reward forward sprint rhythm with a mid-bridge checkpoint.",
      "ruleCardText": "BROKEN BRIDGE",
      "roomWidth": 3240,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 3176,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 3176,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 3240,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 3224,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l8_f1",
          "x": 16,
          "y": 296,
          "w": 260,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l8_br1",
          "x": 340,
          "y": 296,
          "w": 92,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "l8_br2",
          "x": 500,
          "y": 296,
          "w": 92,
          "h": 64,
          "visibility": "ALWAYS",
          "fallOnTouch": true,
          "crumbleDelay": 0.14
        },
        {
          "id": "l8_f2",
          "x": 660,
          "y": 296,
          "w": 420,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l8_br3",
          "x": 1150,
          "y": 296,
          "w": 110,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "l8_f3",
          "x": 1330,
          "y": 296,
          "w": 310,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l8_f4",
          "x": 1640,
          "y": 296,
          "w": 420,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l8_bnc",
          "x": 2000,
          "y": 282,
          "w": 54,
          "h": 14,
          "visibility": "ALWAYS",
          "surfaceType": "BOUNCE_PAD",
          "bounceMultiplier": 1.48
        },
        {
          "id": "l8_high",
          "x": 2140,
          "y": 210,
          "w": 220,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l8_br4",
          "x": 2430,
          "y": 296,
          "w": 120,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.24
        },
        {
          "id": "l8_f6",
          "x": 2620,
          "y": 296,
          "w": 604,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l8_p1",
          "x": 180,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l8_fol",
          "x": 720,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 668,
          "followMaxX": 1040,
          "triggerX": 710,
          "followSpeed": 150,
          "followPattern": "BEHIND_PLAYER"
        },
        {
          "id": "l8_c1",
          "x": 2200,
          "y": 24,
          "w": 48,
          "h": 14,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerX": 2150
        },
        {
          "id": "l8_wb",
          "x": 3220,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 310,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2650,
          "triggerX": 2880
        },
        {
          "id": "l8_p2",
          "x": 2960,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 3060
        }
      ],
      "chaosEvents": [],
      "checkpoints": [
        {
          "id": "l8_cp",
          "x": 1680,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 1676,
          "spawnY": 274,
          "label": "BRIDGE CHECKPOINT"
        }
      ],
      "fragment": {
        "x": 2240,
        "y": 158
      }
    },
    {
      "id": "level_009",
      "number": 9,
      "worldId": "world_02",
      "title": "REVERSE ROOM",
      "mainMechanic": "Smooth 180° Chamber Rotation, Inverted Ceiling Sprint & Gravity Shift",
      "twistDescription": "Mid-way through the vault, the entire room flips 180° upside down—hold right to run the ceiling.",
      "purpose": "Introduce clean, deterministic rotating room navigation.",
      "ruleCardText": "REVERSE ROOM",
      "roomWidth": 2240,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2176,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 2176,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2240,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2224,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l9_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l9_f2",
          "x": 566,
          "y": 296,
          "w": 460,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l9_f3_low",
          "x": 1080,
          "y": 296,
          "w": 540,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l9_mid_bridge",
          "x": 1080,
          "y": 184,
          "w": 420,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l9_rot_stop",
          "x": 1620,
          "y": 24,
          "w": 24,
          "h": 176,
          "visibility": "ALWAYS"
        },
        {
          "id": "l9_f4",
          "x": 1660,
          "y": 296,
          "w": 564,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l9_p1",
          "x": 260,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 180,
          "aheadMaxX": 430
        },
        {
          "id": "l9_t1",
          "x": 820,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 360,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 200,
          "triggerX": 820
        },
        {
          "id": "l9_inv_c1",
          "x": 1320,
          "y": 24,
          "w": 36,
          "h": 12,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 54
        },
        {
          "id": "l9_ch4_b",
          "x": 2210,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 300,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1720,
          "triggerX": 1860
        }
      ],
      "chaosEvents": [],
      "rotationEvents": [
        {
          "id": "l9_rot_180",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 1525,
            "y": 190,
            "w": 85,
            "h": 110
          },
          "targetDeg": 180,
          "bannerText": "ROOM ROTATED 180°"
        },
        {
          "id": "l9_rot_0",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 1060,
            "y": 24,
            "w": 85,
            "h": 120
          },
          "targetDeg": 0,
          "bannerText": "GRAVITY RESTORED"
        }
      ],
      "fragment": {
        "x": 1340,
        "y": 144
      }
    },
    {
      "id": "level_010",
      "number": 10,
      "worldId": "world_02",
      "title": "MACHINE HEART",
      "mainMechanic": "World 2 Finale — Piston Crushers, Rotating Core & Predictive Blades",
      "twistDescription": "Enter the beating heart of the clockwork vault—pistons slam and the core turns upside down.",
      "purpose": "World 2 milestone finale unlocking Mira.",
      "ruleCardText": "MACHINE HEART",
      "roomWidth": 3760,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 3696,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 3696,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 3760,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 3744,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_crush1",
          "x": 320,
          "y": 48,
          "w": 56,
          "h": 36,
          "visibility": "ALWAYS",
          "crushProximityX": 300,
          "crushTargetY": 258,
          "crushSpeed": 360
        },
        {
          "id": "l10_f2",
          "x": 566,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_shuttle",
          "x": 1110,
          "y": 268,
          "w": 92,
          "h": 16,
          "visibility": "ALWAYS",
          "moveAxis": "x",
          "moveRange": 44,
          "moveSpeed": 2.2
        },
        {
          "id": "l10_f3",
          "x": 1270,
          "y": 296,
          "w": 380,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_f4",
          "x": 1690,
          "y": 296,
          "w": 460,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_f5_low",
          "x": 2210,
          "y": 296,
          "w": 560,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_bridge",
          "x": 2210,
          "y": 184,
          "w": 440,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_rot_stop",
          "x": 2770,
          "y": 24,
          "w": 24,
          "h": 176,
          "visibility": "ALWAYS"
        },
        {
          "id": "l10_f7",
          "x": 2840,
          "y": 296,
          "w": 904,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l10_p1",
          "x": 720,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l10_t1",
          "x": 920,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 920
        },
        {
          "id": "l10_fol",
          "x": 1840,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1750,
          "followMaxX": 2110,
          "triggerX": 1822,
          "followSpeed": 156,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 17,
          "sweepSpeed": 230,
          "retractAfterSweep": true
        },
        {
          "id": "l10_inv_s",
          "x": 2440,
          "y": 24,
          "w": 36,
          "h": 12,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 54
        },
        {
          "id": "l10_pred_b",
          "x": 3740,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 320,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2960,
          "triggerX": 3120,
          "predictiveFollow": true,
          "predictiveLead": 0.22
        },
        {
          "id": "l10_t_end1",
          "x": 3360,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 390,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 120,
          "triggerX": 3360
        },
        {
          "id": "l10_t_end2",
          "x": 3500,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 390,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 3500
        }
      ],
      "chaosEvents": [],
      "checkpoints": [
        {
          "id": "l10_cp",
          "x": 1730,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 1726,
          "spawnY": 274,
          "label": "HEART CHECKPOINT"
        }
      ],
      "rotationEvents": [
        {
          "id": "l10_r180",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2665,
            "y": 190,
            "w": 95,
            "h": 110
          },
          "targetDeg": 180,
          "bannerText": "MACHINE ROTATED 180°"
        },
        {
          "id": "l10_r0",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2190,
            "y": 24,
            "w": 90,
            "h": 120
          },
          "targetDeg": 0,
          "bannerText": "CHAMBER ALIGNED"
        }
      ],
      "fragment": {
        "x": 2440,
        "y": 144
      }
    },
    {
      "id": "level_011",
      "number": 11,
      "worldId": "world_03",
      "title": "FALLING SILENCE",
      "mainMechanic": "Disappearing Ceilings, Invisible Falling Spikes & Ice Ledges",
      "twistDescription": "Smooth ceilings dissolve into spike rain while frozen ledges slip beneath your feet.",
      "purpose": "Introduce DISAPPEARING_CEILING and zero-hint FALLING_CEILING_SPIKE ambushes.",
      "ruleCardText": "FALLING SILENCE",
      "roomWidth": 2240,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2176,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 2176,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2240,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2224,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l11_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l11_dc1",
          "x": 280,
          "y": 24,
          "w": 96,
          "h": 68,
          "visibility": "DISAPPEARING_CEILING",
          "triggerX": 240
        },
        {
          "id": "l11_ice",
          "x": 566,
          "y": 296,
          "w": 380,
          "h": 64,
          "visibility": "ALWAYS",
          "surfaceType": "ICE_SLIPPERY"
        },
        {
          "id": "l11_f3",
          "x": 1016,
          "y": 296,
          "w": 520,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l11_dc2",
          "x": 1240,
          "y": 24,
          "w": 120,
          "h": 72,
          "visibility": "DISAPPEARING_CEILING",
          "triggerX": 1180
        },
        {
          "id": "l11_f4",
          "x": 1606,
          "y": 296,
          "w": 618,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l11_fs1",
          "x": 310,
          "y": 24,
          "w": 36,
          "h": 14,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerDistance": 48,
          "fallSpeed": 360
        },
        {
          "id": "l11_p_ice",
          "x": 760,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 860
        },
        {
          "id": "l11_fs2",
          "x": 1280,
          "y": 24,
          "w": 36,
          "h": 14,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerDistance": 50,
          "fallSpeed": 370
        },
        {
          "id": "l11_wb",
          "x": 1590,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 300,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1100,
          "triggerX": 1360
        },
        {
          "id": "l11_ms",
          "x": 2060,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "dashTargetX": 1760,
          "triggerX": 1780,
          "dashSpeed": 260,
          "retractAfterSweep": true
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 1500,
        "y": 212
      }
    },
    {
      "id": "level_012",
      "number": 12,
      "worldId": "world_03",
      "title": "VANISHING ROUTE",
      "mainMechanic": "Phantom Trigger Bridges, Crumbling Spans & Following Spikes",
      "twistDescription": "Jump into empty pits—the real stone path only materializes mid-leap.",
      "purpose": "Combine APPEAR_ON_TRIGGER bridges with stalking FOLLOWING_SPIKES.",
      "ruleCardText": "VANISHING ROUTE",
      "roomWidth": 1720,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 1656,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 1656,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 1720,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 1704,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l12_f1",
          "x": 16,
          "y": 296,
          "w": 260,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l12_c1",
          "x": 346,
          "y": 296,
          "w": 92,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "l12_phantom1",
          "x": 508,
          "y": 296,
          "w": 120,
          "h": 64,
          "visibility": "APPEAR_ON_TRIGGER",
          "triggerX": 410
        },
        {
          "id": "l12_f2",
          "x": 698,
          "y": 296,
          "w": 420,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l12_phantom2",
          "x": 1188,
          "y": 296,
          "w": 110,
          "h": 64,
          "visibility": "APPEAR_ON_TRIGGER",
          "triggerX": 1080
        },
        {
          "id": "l12_f3",
          "x": 1368,
          "y": 296,
          "w": 336,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l12_fol",
          "x": 740,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 706,
          "followMaxX": 1070,
          "triggerX": 774,
          "followSpeed": 158,
          "followPattern": "SWEEP_LTR",
          "sweepSpeed": 220,
          "retractAfterSweep": true
        },
        {
          "id": "l12_t1",
          "x": 1704,
          "y": 266,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1400,
          "triggerX": 1480
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 1242,
        "y": 220
      }
    },
    {
      "id": "level_013",
      "number": 13,
      "worldId": "world_03",
      "title": "ECHO CHAMBER",
      "mainMechanic": "Dual Illusion Corridors, Fake Walls & Twin Tridents",
      "twistDescription": "Two identical stacked halls mirror every doorway—neither is safe for long.",
      "purpose": "Deepen illusion corridor deception in World 3.",
      "ruleCardText": "ECHO CHAMBER",
      "roomWidth": 2720,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2656,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "l13_fake_up",
          "x": 1410,
          "y": 144,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "IMMEDIATE",
          "fakeBehavior": "VANISH_ADVANCE",
          "triggerRadius": 30
        },
        {
          "id": "l13_fake_lo",
          "x": 2030,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 1520,
          "fakeBehavior": "TRAP_ADVANCE",
          "linkedTrapId": "l13_ch4_t",
          "triggerRadius": 30
        },
        {
          "id": "l13_real",
          "x": 2648,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 2060
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2720,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2704,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l13_f1",
          "x": 16,
          "y": 296,
          "w": 460,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l13_step",
          "x": 428,
          "y": 240,
          "w": 64,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l13_upper",
          "x": 500,
          "y": 182,
          "w": 980,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l13_up_fw",
          "x": 1040,
          "y": 24,
          "w": 28,
          "h": 158,
          "visibility": "FAKE_WALL",
          "triggerX": 960
        },
        {
          "id": "l13_lower",
          "x": 500,
          "y": 296,
          "w": 1120,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l13_f4",
          "x": 1690,
          "y": 296,
          "w": 400,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l13_f5",
          "x": 2160,
          "y": 296,
          "w": 544,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l13_p1",
          "x": 250,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l13_up_b",
          "x": 480,
          "y": 148,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 300,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1360,
          "triggerX": 760
        },
        {
          "id": "l13_lo_fol",
          "x": 640,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 520,
          "followMaxX": 960,
          "triggerX": 600,
          "followSpeed": 155,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 5,
          "sweepSpeed": 225,
          "retractAfterSweep": true
        },
        {
          "id": "l13_ch4_t",
          "x": 1880,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 120,
          "triggerX": 1880
        },
        {
          "id": "l13_ch5_b",
          "x": 2700,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 320,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2200,
          "triggerX": 2360,
          "predictiveFollow": true
        },
        {
          "id": "l13_lo_fol2",
          "x": 1180,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1020,
          "followMaxX": 1460,
          "triggerX": 1120,
          "followSpeed": 162,
          "sweepSpeed": 230,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 2,
          "retractAfterSweep": true
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 1340,
        "y": 138
      }
    },
    {
      "id": "level_014",
      "number": 14,
      "worldId": "world_03",
      "title": "DEEP DESCENT",
      "mainMechanic": "Multi-Deck Vertical Shaft Scrolling & Hidden Descent Traps",
      "twistDescription": "Plunge six stories down through dissolving ceilings, shaft tridents, and subterranean ambush shelves.",
      "purpose": "True vertical-scrolling descent level with mid-shaft checkpoint.",
      "ruleCardText": "DEEP DESCENT",
      "roomWidth": 960,
      "roomHeight": 1620,
      "spawn": {
        "x": 54,
        "y": 178
      },
      "door": {
        "x": 868,
        "y": 1518,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 868,
          "y": 1518,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 960,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 1620,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 944,
          "y": 0,
          "w": 16,
          "h": 1620,
          "visibility": "ALWAYS"
        },
        {
          "id": "bottom_floor",
          "x": 16,
          "y": 1556,
          "w": 928,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "s1_main",
          "x": 16,
          "y": 200,
          "w": 744,
          "h": 20,
          "visibility": "ALWAYS"
        },
        {
          "id": "s1_dc",
          "x": 760,
          "y": 200,
          "w": 184,
          "h": 20,
          "visibility": "DISAPPEARING_CEILING",
          "triggerX": 660
        },
        {
          "id": "s2_main",
          "x": 200,
          "y": 440,
          "w": 744,
          "h": 20,
          "visibility": "ALWAYS"
        },
        {
          "id": "s3_main",
          "x": 16,
          "y": 680,
          "w": 744,
          "h": 20,
          "visibility": "ALWAYS"
        },
        {
          "id": "s4_main",
          "x": 200,
          "y": 920,
          "w": 744,
          "h": 20,
          "visibility": "ALWAYS"
        },
        {
          "id": "s5_main",
          "x": 16,
          "y": 1180,
          "w": 744,
          "h": 20,
          "visibility": "ALWAYS"
        },
        {
          "id": "s5_dc",
          "x": 760,
          "y": 1180,
          "w": 184,
          "h": 20,
          "visibility": "DISAPPEARING_CEILING",
          "triggerX": 660
        },
        {
          "id": "drop_step_1",
          "x": 800,
          "y": 320,
          "w": 100,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "drop_step_2",
          "x": 64,
          "y": 560,
          "w": 100,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "drop_step_3",
          "x": 800,
          "y": 800,
          "w": 100,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "drop_step_4",
          "x": 64,
          "y": 1050,
          "w": 100,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "drop_step_5",
          "x": 800,
          "y": 1340,
          "w": 100,
          "h": 16,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l14_s1_pop",
          "x": 360,
          "y": 188,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l14_s2_blade",
          "x": 16,
          "y": 404,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 290,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 880,
          "triggerX": 740
        },
        {
          "id": "l14_s3_pop",
          "x": 420,
          "y": 668,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 44
        },
        {
          "id": "l14_s4_fol",
          "x": 480,
          "y": 908,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 260,
          "followMaxX": 760,
          "triggerX": 340,
          "followSpeed": 150,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 23,
          "sweepSpeed": 220,
          "retractAfterSweep": true
        },
        {
          "id": "l14_s5_tri",
          "x": 944,
          "y": 1152,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 360,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 160,
          "triggerX": 380
        },
        {
          "id": "l14_s6_mov",
          "x": 520,
          "y": 1544,
          "w": 36,
          "h": 12,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "dashTargetX": 260,
          "triggerX": 620,
          "dashSpeed": 250,
          "retractAfterSweep": true
        },
        {
          "id": "l14_s6_rear",
          "x": 760,
          "y": 1544,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 820
        }
      ],
      "chaosEvents": [],
      "checkpoints": [
        {
          "id": "l14_cp",
          "x": 240,
          "y": 890,
          "w": 20,
          "h": 30,
          "spawnX": 236,
          "spawnY": 898,
          "label": "SHAFT CHECKPOINT"
        }
      ],
      "fragment": {
        "x": 114,
        "y": 532
      }
    },
    {
      "id": "level_015",
      "number": 15,
      "worldId": "world_03",
      "title": "NO WAY BACK",
      "mainMechanic": "World 3 Finale — Advancing Spike Wall, Crumbling Road & Predictive Blades",
      "twistDescription": "A towering spike wall grinds forward behind you—every hesitation means impalement.",
      "purpose": "World 3 milestone finale unlocking Bolt.",
      "ruleCardText": "NO WAY BACK",
      "roomWidth": 3320,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 3252,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true,
        "dodgesOnceTo": {
          "x": 3080,
          "y": 258
        },
        "dodgeTriggerDistance": 50,
        "dodgeSpeed": 360
      },
      "doorSequence": [
        {
          "id": "l15_d",
          "x": 3252,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE",
          "dodgesOnceTo": {
            "x": 3080,
            "y": 258
          },
          "dodgeTriggerDistance": 50,
          "dodgeSpeed": 360
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 3320,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 3304,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l15_f1",
          "x": 16,
          "y": 296,
          "w": 520,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l15_c1",
          "x": 604,
          "y": 296,
          "w": 120,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.18
        },
        {
          "id": "l15_f2",
          "x": 792,
          "y": 296,
          "w": 460,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l15_c2",
          "x": 1320,
          "y": 296,
          "w": 120,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.18
        },
        {
          "id": "l15_f3",
          "x": 1508,
          "y": 296,
          "w": 520,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l15_f4",
          "x": 2096,
          "y": 296,
          "w": 520,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l15_f5",
          "x": 2684,
          "y": 296,
          "w": 620,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l15_wall",
          "x": 16,
          "y": 24,
          "w": 24,
          "h": 272,
          "type": "CHASING_SPIKE_WALL",
          "triggerX": 140,
          "dashTargetX": 2580,
          "dashSpeed": 122
        },
        {
          "id": "l15_p1",
          "x": 340,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l15_fol",
          "x": 880,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 800,
          "followMaxX": 1220,
          "triggerX": 840,
          "followSpeed": 162,
          "followPattern": "BEHIND_PLAYER"
        },
        {
          "id": "l15_t1",
          "x": 1740,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 390,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 1740
        },
        {
          "id": "l15_pb",
          "x": 2600,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 320,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2140,
          "triggerX": 2320,
          "predictiveFollow": true
        },
        {
          "id": "l15_p2",
          "x": 2940,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l15_t2",
          "x": 3304,
          "y": 266,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 400,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2760,
          "triggerX": 3060
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 2360,
        "y": 220
      }
    },
    {
      "id": "level_016",
      "number": 16,
      "worldId": "world_04",
      "title": "DOUBLE DECEPTION",
      "mainMechanic": "Fake Trap Decoys, Bait Jumps & Twin Illusion Corridors",
      "twistDescription": "A decoy blade lures you straight into real hidden floor spikes—think twice before panic-jumping.",
      "purpose": "Introduce isFakeDecoy psychological traps paired with illusion corridors.",
      "ruleCardText": "DOUBLE DECEPTION",
      "roomWidth": 2760,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2696,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 2696,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2760,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2744,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l16_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l16_f2",
          "x": 566,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l16_step",
          "x": 998,
          "y": 240,
          "w": 64,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l16_upper",
          "x": 1080,
          "y": 182,
          "w": 960,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l16_fw",
          "x": 1840,
          "y": 24,
          "w": 28,
          "h": 158,
          "visibility": "FAKE_WALL",
          "triggerX": 1760
        },
        {
          "id": "l16_lower",
          "x": 1080,
          "y": 296,
          "w": 1100,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l16_f5",
          "x": 2248,
          "y": 296,
          "w": 496,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l16_decoy_b",
          "x": 480,
          "y": 258,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 330,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 100,
          "triggerX": 220,
          "isFakeDecoy": true
        },
        {
          "id": "l16_bait_pop",
          "x": 310,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 220,
          "aheadMaxX": 380
        },
        {
          "id": "l16_decoy_t",
          "x": 1020,
          "y": 266,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 380,
          "holdDuration": 0.34,
          "hiddenUntilTrigger": true,
          "dashTargetX": 600,
          "triggerX": 700,
          "isFakeDecoy": true
        },
        {
          "id": "l16_real_t",
          "x": 840,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 440,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 840
        },
        {
          "id": "l16_lo_fol",
          "x": 1240,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1100,
          "followMaxX": 1540,
          "triggerX": 1180,
          "followSpeed": 184,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 31,
          "sweepSpeed": 268,
          "retractAfterSweep": true
        },
        {
          "id": "l16_up_b",
          "x": 1060,
          "y": 148,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 360,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1820,
          "triggerX": 1360
        },
        {
          "id": "l16_end_b",
          "x": 2740,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 385,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2280,
          "triggerX": 2440,
          "predictiveFollow": true
        },
        {
          "id": "l16_lo_fol2",
          "x": 1760,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1600,
          "followMaxX": 2060,
          "triggerX": 1700,
          "followSpeed": 188,
          "sweepSpeed": 272,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 9,
          "retractAfterSweep": true
        },
        {
          "id": "l16_f5_pop",
          "x": 2370,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 2450
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 1960,
        "y": 140
      }
    },
    {
      "id": "level_017",
      "number": 17,
      "worldId": "world_04",
      "title": "SHIFTING VAULT",
      "mainMechanic": "Closing Slam Chambers, 180° Rotation & Vanishing Ceilings",
      "twistDescription": "Crushing slabs seal chambers behind you before the vault flips completely upside down.",
      "purpose": "Combine closing crushers and rotating rooms with mid-level checkpoint.",
      "ruleCardText": "SHIFTING VAULT",
      "roomWidth": 3280,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 3216,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 3216,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 3280,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 3264,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_crush1",
          "x": 300,
          "y": 48,
          "w": 60,
          "h": 36,
          "visibility": "ALWAYS",
          "crushProximityX": 280,
          "crushTargetY": 258,
          "crushSpeed": 430
        },
        {
          "id": "l17_f2",
          "x": 566,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_dc",
          "x": 780,
          "y": 24,
          "w": 96,
          "h": 68,
          "visibility": "DISAPPEARING_CEILING",
          "triggerX": 720
        },
        {
          "id": "l17_f3",
          "x": 1116,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_f4",
          "x": 1666,
          "y": 296,
          "w": 420,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_f5_low",
          "x": 2150,
          "y": 296,
          "w": 560,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_bridge",
          "x": 2150,
          "y": 184,
          "w": 440,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_rot_stop",
          "x": 2710,
          "y": 24,
          "w": 24,
          "h": 176,
          "visibility": "ALWAYS"
        },
        {
          "id": "l17_f6",
          "x": 2770,
          "y": 296,
          "w": 494,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l17_fs",
          "x": 810,
          "y": 24,
          "w": 36,
          "h": 14,
          "type": "FALLING_CEILING_SPIKE",
          "hiddenUntilTrigger": true,
          "triggerDistance": 48,
          "fallSpeed": 430
        },
        {
          "id": "l17_ms",
          "x": 1480,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "dashTargetX": 1180,
          "triggerX": 1220,
          "dashSpeed": 315,
          "retractAfterSweep": true
        },
        {
          "id": "l17_p_cp",
          "x": 1900,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 1760,
          "aheadMaxX": 1990
        },
        {
          "id": "l17_inv_c",
          "x": 2380,
          "y": 24,
          "w": 40,
          "h": 12,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 54
        },
        {
          "id": "l17_end_t",
          "x": 3264,
          "y": 266,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 460,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2820,
          "triggerX": 2980,
          "predictiveFollow": true
        },
        {
          "id": "l17_f1_rear",
          "x": 190,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 265
        },
        {
          "id": "l17_f6_fol",
          "x": 2900,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 2800,
          "followMaxX": 3120,
          "triggerX": 2860,
          "followSpeed": 184,
          "sweepSpeed": 268,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 29,
          "retractAfterSweep": true
        }
      ],
      "chaosEvents": [],
      "checkpoints": [
        {
          "id": "l17_cp",
          "x": 1700,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 1696,
          "spawnY": 274,
          "label": "SHIFT CHECKPOINT"
        }
      ],
      "rotationEvents": [
        {
          "id": "l17_r180",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2605,
            "y": 190,
            "w": 95,
            "h": 110
          },
          "targetDeg": 180,
          "bannerText": "VAULT INVERTED 180°"
        },
        {
          "id": "l17_r0",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2130,
            "y": 24,
            "w": 90,
            "h": 120
          },
          "targetDeg": 0,
          "bannerText": "VAULT NORMALIZED"
        }
      ],
      "fragment": {
        "x": 1960,
        "y": 218
      }
    },
    {
      "id": "level_018",
      "number": 18,
      "worldId": "world_04",
      "title": "TRAP SYMPHONY",
      "mainMechanic": "Multi-Trap Domino Chains, Rotating Chamber & Stalker Grid",
      "twistDescription": "One stepped tile sets off an entire orchestra of floor spikes, tridents, and wall blades.",
      "purpose": "Showcase choreographed chainAfterTrapId trap cascades across 7 chambers.",
      "ruleCardText": "TRAP SYMPHONY",
      "roomWidth": 3820,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 3756,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "door_main",
          "x": 3756,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "IMMEDIATE"
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 3820,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 3804,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_f2",
          "x": 566,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_f3",
          "x": 1116,
          "y": 296,
          "w": 510,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_f4",
          "x": 1696,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_f5_low",
          "x": 2240,
          "y": 296,
          "w": 560,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_bridge",
          "x": 2240,
          "y": 184,
          "w": 440,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_rot_stop",
          "x": 2800,
          "y": 24,
          "w": 24,
          "h": 176,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_f6_a",
          "x": 2860,
          "y": 296,
          "w": 120,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l18_f6_b",
          "x": 3020,
          "y": 296,
          "w": 100,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.24
        },
        {
          "id": "l18_f6_c",
          "x": 3160,
          "y": 296,
          "w": 100,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "l18_f7",
          "x": 3330,
          "y": 296,
          "w": 474,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l18_s1",
          "x": 230,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 160,
          "aheadMaxX": 295
        },
        {
          "id": "l18_s2",
          "x": 340,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "chainAfterTrapId": "l18_s1",
          "activationDelay": 0.11
        },
        {
          "id": "l18_b1",
          "x": 480,
          "y": 258,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 360,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 60,
          "chainAfterTrapId": "l18_s2"
        },
        {
          "id": "l18_t1",
          "x": 780,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 445,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 780
        },
        {
          "id": "l18_t2",
          "x": 900,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 445,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 120,
          "chainAfterTrapId": "l18_t1"
        },
        {
          "id": "l18_fol",
          "x": 1220,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1124,
          "followMaxX": 1560,
          "triggerX": 1200,
          "followSpeed": 184,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 41,
          "sweepSpeed": 270,
          "retractAfterSweep": true
        },
        {
          "id": "l18_s3",
          "x": 1940,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 2040
        },
        {
          "id": "l18_inv_s",
          "x": 2480,
          "y": 24,
          "w": 40,
          "h": 12,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 54
        },
        {
          "id": "l18_end_b",
          "x": 3800,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 390,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 3350,
          "triggerX": 3520,
          "predictiveFollow": true
        },
        {
          "id": "l18_f4_t",
          "x": 1860,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 440,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 1860
        }
      ],
      "chaosEvents": [],
      "checkpoints": [
        {
          "id": "l18_cp",
          "x": 1730,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 1726,
          "spawnY": 274,
          "label": "SYMPHONY CHECKPOINT"
        }
      ],
      "rotationEvents": [
        {
          "id": "l18_r180",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2695,
            "y": 190,
            "w": 95,
            "h": 110
          },
          "targetDeg": 180,
          "bannerText": "SCORE INVERTED 180°"
        },
        {
          "id": "l18_r0",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2220,
            "y": 24,
            "w": 90,
            "h": 120
          },
          "targetDeg": 0,
          "bannerText": "SCORE RESTORED"
        }
      ],
      "fragment": {
        "x": 2480,
        "y": 144
      }
    },
    {
      "id": "level_019",
      "number": 19,
      "worldId": "world_04",
      "title": "THE LAST DOOR",
      "mainMechanic": "Four Decoy Doors, Illusion Halls & Stalking Pursuit",
      "twistDescription": "Every exit betrays you until the true doorway slides backward out of reach.",
      "purpose": "Ultimate penultimate psychological trap gauntlet before Level 20 Boss.",
      "ruleCardText": "THE LAST DOOR",
      "roomWidth": 2800,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 2736,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "l19_d1",
          "x": 450,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "IMMEDIATE",
          "fakeBehavior": "TRAP_ADVANCE",
          "linkedTrapId": "l19_t_d1",
          "triggerRadius": 30
        },
        {
          "id": "l19_d2",
          "x": 1440,
          "y": 144,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 540,
          "fakeBehavior": "TRAP_ADVANCE",
          "linkedTrapId": "l19_t_d2",
          "triggerRadius": 30
        },
        {
          "id": "l19_d3",
          "x": 2090,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 1520,
          "fakeBehavior": "TRAP_ADVANCE",
          "linkedTrapId": "l19_t_d3",
          "triggerRadius": 30
        },
        {
          "id": "l19_real",
          "x": 2732,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 2180,
          "dodgesOnceTo": {
            "x": 2540,
            "y": 258
          },
          "dodgeTriggerDistance": 52,
          "dodgeSpeed": 370
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 2800,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 2784,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l19_f1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l19_step",
          "x": 448,
          "y": 240,
          "w": 64,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l19_upper",
          "x": 520,
          "y": 182,
          "w": 980,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l19_lower",
          "x": 520,
          "y": 296,
          "w": 1120,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l19_f4",
          "x": 1710,
          "y": 296,
          "w": 440,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l19_f5",
          "x": 2220,
          "y": 296,
          "w": 564,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l19_t_d1",
          "x": 490,
          "y": 258,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 370,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 80,
          "triggerX": 410
        },
        {
          "id": "l19_t_d2",
          "x": 1320,
          "y": 170,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 44,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 1180,
          "aheadMaxX": 1410
        },
        {
          "id": "l19_fol",
          "x": 680,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 540,
          "followMaxX": 1000,
          "triggerX": 640,
          "followSpeed": 186,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 53,
          "sweepSpeed": 270,
          "retractAfterSweep": true
        },
        {
          "id": "l19_t_d3",
          "x": 2140,
          "y": 266,
          "w": 20,
          "h": 18,
          "type": "WALL_TRIDENT",
          "tridentAxis": "HORIZONTAL",
          "dashSpeed": 455,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1740,
          "triggerX": 1960
        },
        {
          "id": "l19_t_end",
          "x": 2784,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 395,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2260,
          "triggerX": 2500,
          "predictiveFollow": true
        },
        {
          "id": "l19_fol2",
          "x": 1220,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1060,
          "followMaxX": 1560,
          "triggerX": 1160,
          "followSpeed": 190,
          "sweepSpeed": 275,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 14,
          "retractAfterSweep": true
        },
        {
          "id": "l19_f4_pop",
          "x": 1850,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 44,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 1770,
          "aheadMaxX": 2020
        }
      ],
      "chaosEvents": [],
      "fragment": {
        "x": 1340,
        "y": 138
      }
    },
    {
      "id": "level_020",
      "number": 20,
      "worldId": "world_04",
      "title": "THE UNSTABLE CORE",
      "mainMechanic": "Final Boss — THE CORE WARDEN (5 Phases + Phase Checkpoints)",
      "twistDescription": "Breach the obsidian reactor and survive five escalating phases of The Core Warden to escape the vault.",
      "purpose": "Unique climax boss encounter unlocking Phantom & Victory Screen.",
      "ruleCardText": "THE UNSTABLE CORE",
      "roomWidth": 4480,
      "roomHeight": 360,
      "spawn": {
        "x": 44,
        "y": 274
      },
      "door": {
        "x": 4416,
        "y": 258,
        "w": 28,
        "h": 38,
        "requiredSymbols": 0,
        "startsOpen": true
      },
      "doorSequence": [
        {
          "id": "l20_fake_exit",
          "x": 3800,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": false,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 3360,
          "fakeBehavior": "VANISH_ADVANCE",
          "triggerRadius": 30
        },
        {
          "id": "l20_final_door",
          "x": 4408,
          "y": 258,
          "w": 28,
          "h": 38,
          "isGenuine": true,
          "appearTrigger": "X_THRESHOLD",
          "appearX": 3920,
          "dodgesOnceTo": {
            "x": 4260,
            "y": 258
          },
          "dodgeTriggerDistance": 48,
          "dodgeSpeed": 350
        }
      ],
      "realityFlipEnabled": false,
      "echoEnabled": false,
      "platforms": [
        {
          "id": "top_wall",
          "x": 0,
          "y": 0,
          "w": 4480,
          "h": 24,
          "visibility": "ALWAYS"
        },
        {
          "id": "left_wall",
          "x": 0,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "right_wall",
          "x": 4464,
          "y": 0,
          "w": 16,
          "h": 360,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_c1",
          "x": 16,
          "y": 296,
          "w": 480,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_c1_fw",
          "x": 460,
          "y": 24,
          "w": 28,
          "h": 272,
          "visibility": "FAKE_WALL",
          "triggerX": 390
        },
        {
          "id": "l20_c2",
          "x": 564,
          "y": 296,
          "w": 486,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p1",
          "x": 1120,
          "y": 296,
          "w": 490,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p2",
          "x": 1680,
          "y": 296,
          "w": 490,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p3_low",
          "x": 2240,
          "y": 296,
          "w": 550,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p3_bridge",
          "x": 2240,
          "y": 184,
          "w": 430,
          "h": 16,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p3_stop",
          "x": 2790,
          "y": 24,
          "w": 24,
          "h": 176,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p4_a",
          "x": 2850,
          "y": 296,
          "w": 120,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.25
        },
        {
          "id": "l20_p4_b",
          "x": 3004,
          "y": 296,
          "w": 140,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p4_c",
          "x": 3180,
          "y": 296,
          "w": 110,
          "h": 64,
          "visibility": "ALWAYS",
          "crumbleAfterTouch": true,
          "crumbleDelay": 0.22
        },
        {
          "id": "l20_p5",
          "x": 3360,
          "y": 296,
          "w": 490,
          "h": 64,
          "visibility": "ALWAYS"
        },
        {
          "id": "l20_p5_bnc",
          "x": 3770,
          "y": 282,
          "w": 54,
          "h": 14,
          "visibility": "ALWAYS",
          "surfaceType": "BOUNCE_PAD",
          "bounceMultiplier": 1.45
        },
        {
          "id": "l20_c8",
          "x": 3920,
          "y": 296,
          "w": 544,
          "h": 64,
          "visibility": "ALWAYS"
        }
      ],
      "switches": [],
      "gravityZones": [],
      "hazards": [
        {
          "id": "l20_h1",
          "x": 230,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 160,
          "aheadMaxX": 360
        },
        {
          "id": "l20_h2",
          "x": 820,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 445,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 820
        },
        {
          "id": "l20_p1_s1",
          "x": 1320,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42,
          "spawnAheadOfPlayer": true,
          "aheadGapPx": 2,
          "aheadMinX": 1200,
          "aheadMaxX": 1480
        },
        {
          "id": "l20_p1_b1",
          "x": 1600,
          "y": 260,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 365,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 1180,
          "triggerX": 1400
        },
        {
          "id": "l20_p2_fol",
          "x": 1820,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "FOLLOWING_SPIKES",
          "hiddenUntilTrigger": true,
          "followMinX": 1720,
          "followMaxX": 2140,
          "triggerX": 1796,
          "followSpeed": 186,
          "followPattern": "SEEDED_MIX",
          "patternSeed": 67,
          "sweepSpeed": 272,
          "retractAfterSweep": true
        },
        {
          "id": "l20_p2_t1",
          "x": 1980,
          "y": 344,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 455,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 120,
          "triggerX": 1980
        },
        {
          "id": "l20_p3_inv_s",
          "x": 2460,
          "y": 24,
          "w": 38,
          "h": 12,
          "type": "CEILING_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 54
        },
        {
          "id": "l20_p3_decoy",
          "x": 2240,
          "y": 148,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 320,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 2680,
          "triggerX": 2420,
          "isFakeDecoy": true
        },
        {
          "id": "l20_p4_s1",
          "x": 3020,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerDistance": 42
        },
        {
          "id": "l20_p4_t1",
          "x": 3160,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 465,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "chainAfterTrapId": "l20_p4_s1"
        },
        {
          "id": "l20_p5_wall",
          "x": 3360,
          "y": 24,
          "w": 24,
          "h": 272,
          "type": "CHASING_SPIKE_WALL",
          "hiddenUntilTrigger": true,
          "triggerX": 3460,
          "dashTargetX": 3820,
          "dashSpeed": 132
        },
        {
          "id": "l20_p5_pb",
          "x": 3840,
          "y": 250,
          "w": 24,
          "h": 24,
          "type": "WALL_BLADE_EMERGE",
          "bladeMode": "WALL_EMERGE",
          "dashSpeed": 395,
          "holdDuration": 0.24,
          "retractMultiplier": 0.85,
          "hiddenUntilTrigger": true,
          "dashTargetX": 3440,
          "triggerX": 3620,
          "predictiveFollow": true
        },
        {
          "id": "l20_c8_rear",
          "x": 4180,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "POPUP_SPIKES",
          "hiddenUntilTrigger": true,
          "triggerBehind": true,
          "triggerX": 4270
        },
        {
          "id": "l20_c2_ms",
          "x": 980,
          "y": 284,
          "w": 36,
          "h": 12,
          "type": "MOVING_SPIKES",
          "hiddenUntilTrigger": true,
          "dashTargetX": 620,
          "triggerX": 700,
          "dashSpeed": 300,
          "retractAfterSweep": true
        },
        {
          "id": "l20_c8_t",
          "x": 4100,
          "y": 0,
          "w": 20,
          "h": 22,
          "type": "WALL_TRIDENT",
          "tridentAxis": "VERTICAL",
          "dashSpeed": 455,
          "holdDuration": 0.28,
          "hiddenUntilTrigger": true,
          "dashTargetY": 245,
          "triggerX": 4095
        }
      ],
      "chaosEvents": [],
      "bossConfig": {
        "name": "THE CORE WARDEN",
        "startX": 1120,
        "endX": 3920,
        "phases": [
          {
            "phase": 1,
            "minX": 1120,
            "maxX": 1680,
            "label": "PHASE I — AWAKENED CORE",
            "coreColor": "#E63946"
          },
          {
            "phase": 2,
            "minX": 1680,
            "maxX": 2240,
            "label": "PHASE II — STALKER GRID",
            "coreColor": "#F97316"
          },
          {
            "phase": 3,
            "minX": 2240,
            "maxX": 2800,
            "label": "PHASE III — INVERTED CORE",
            "coreColor": "#F5C724"
          },
          {
            "phase": 4,
            "minX": 2800,
            "maxX": 3360,
            "label": "PHASE IV — OVERLOAD CASCADE",
            "coreColor": "#EC4899"
          },
          {
            "phase": 5,
            "minX": 3360,
            "maxX": 3920,
            "label": "PHASE V — CORE MELTDOWN",
            "coreColor": "#EF4444"
          }
        ]
      },
      "checkpoints": [
        {
          "id": "l20_cp1",
          "x": 1150,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 1146,
          "spawnY": 274,
          "bossPhase": 1,
          "label": "PHASE I CHECKPOINT"
        },
        {
          "id": "l20_cp2",
          "x": 1710,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 1706,
          "spawnY": 274,
          "bossPhase": 2,
          "label": "PHASE II CHECKPOINT"
        },
        {
          "id": "l20_cp3",
          "x": 2270,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 2266,
          "spawnY": 274,
          "bossPhase": 3,
          "label": "PHASE III CHECKPOINT"
        },
        {
          "id": "l20_cp4",
          "x": 2876,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 2872,
          "spawnY": 274,
          "bossPhase": 4,
          "label": "PHASE IV CHECKPOINT"
        },
        {
          "id": "l20_cp5",
          "x": 3390,
          "y": 266,
          "w": 20,
          "h": 30,
          "spawnX": 3386,
          "spawnY": 274,
          "bossPhase": 5,
          "label": "PHASE V CHECKPOINT"
        }
      ],
      "rotationEvents": [
        {
          "id": "l20_r180",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2685,
            "y": 190,
            "w": 95,
            "h": 110
          },
          "targetDeg": 180,
          "bannerText": "CORE POLARITY INVERTED"
        },
        {
          "id": "l20_r0",
          "triggerType": "ENTER_REGION",
          "triggerRect": {
            "x": 2220,
            "y": 24,
            "w": 90,
            "h": 120
          },
          "targetDeg": 0,
          "bannerText": "POLARITY RESTORED"
        }
      ],
      "fragment": {
        "x": 4050,
        "y": 218
      }
    }
  ]
} as const;
