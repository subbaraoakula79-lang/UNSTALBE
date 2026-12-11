import {
  CharacterDefinition,
  HazardDef,
  LevelDefinition,
  PlatformDef,
  SwitchDef,
  WorldDefinition,
  WorldId,
} from './types';

export const LOGICAL_WIDTH = 640;
export const LOGICAL_HEIGHT = 360;

export const CHARACTERS: readonly CharacterDefinition[] = [
  {
    id: 'char_niko',
    name: 'Niko',
    role: 'The Runner',
    personality: 'Quick, fearless, and always ready for a sudden floor trap',
    abilityName: 'Trap Sense',
    abilityDesc: 'Standard balanced Level Devil runner with crisp jump response.',
    unlockRequirementText: 'Default Character (Unlocked)',
    primaryColor: '#181826',
    secondaryColor: '#38BDF8',
    accentColor: '#FFFFFF',
    outlineColor: '#38BDF8',
  },
  {
    id: 'char_pip',
    name: 'Pip',
    role: 'The Scout Bot',
    personality: 'Compact, analytical, and built to survive falling ceilings',
    abilityName: 'Hazard Scanner',
    abilityDesc: 'Robotic frame with high-contrast visor for spotting hidden traps.',
    unlockRequirementText: 'Complete World 1 (Level 10)',
    primaryColor: '#F8FAFC',
    secondaryColor: '#94A3B8',
    accentColor: '#38BDF8',
    outlineColor: '#0F172A',
  },
  {
    id: 'char_mira',
    name: 'Mira',
    role: 'The Pathfinder',
    personality: 'Calm and observant along the winding road of 100 rooms',
    abilityName: 'Road Mapper',
    abilityDesc: 'Cloaked explorer who reads moving platforms and sudden pits.',
    unlockRequirementText: 'Complete World 3 (Level 30)',
    primaryColor: '#DB2777',
    secondaryColor: '#4C1D95',
    accentColor: '#FDE68A',
    outlineColor: '#FBCFE8',
  },
  {
    id: 'char_bolt',
    name: 'Bolt',
    role: 'The Daredevil',
    personality: 'Energetic mechanic who sprints past saw gears and spike walls',
    abilityName: 'Gear Runner',
    abilityDesc: 'Built for high-speed escapes from advancing spike walls.',
    unlockRequirementText: 'Complete 50 Levels or Collect 20 Fragments',
    primaryColor: '#22C55E',
    secondaryColor: '#EA580C',
    accentColor: '#F59E0B',
    outlineColor: '#FEF08A',
  },
  {
    id: 'char_echo',
    name: 'Phantom',
    role: 'Grandmaster of Lies',
    personality: 'Legend who conquered every trap along the 100-level road',
    abilityName: 'Crown of 100',
    abilityDesc: 'Radiant spectral runner unlocked after conquering Level 100.',
    unlockRequirementText: 'Complete Level 100 (All 10 Worlds)',
    primaryColor: '#E0F2FE',
    secondaryColor: '#38BDF8',
    accentColor: '#FACC15',
    outlineColor: '#7DD3FC',
  },
];

function makeWorldLevelIds(worldNum: number): string[] {
  const start = (worldNum - 1) * 10 + 1;
  const ids: string[] = [];
  for (let i = 0; i < 10; i++) {
    ids.push(`level_${String(start + i).padStart(3, '0')}`);
  }
  return ids;
}

export const WORLDS: readonly WorldDefinition[] = [
  {
    id: 'world_01',
    number: 1,
    title: 'Violet Cavern',
    subtitle: 'WORLD 1',
    themeDesc: 'Rooms 1–10: Multi-deck caverns with shifting ledges, floor splits, and surprise upper catwalks.',
    coreMechanicFocus: 'Shifting platforms, crumbling blocks, ceiling spikes, 2-deck rooms',
    levelIds: makeWorldLevelIds(1),
    palette: {
      bgTop: '#2E1A4D',
      bgBottom: '#3D2266',
      gridLine: 'rgba(180, 130, 255, 0.08)',
      tilePrimary: '#0B0813',
      tileHighlight: '#9359E8',
      tileBorder: '#9359E8',
      accent: '#FACC15',
      distortedBgTop: '#24143D',
      distortedBgBottom: '#321B54',
      distortedAccent: '#A855F7',
    },
  },
  {
    id: 'world_02',
    number: 2,
    title: 'Ochre Sinkholes',
    subtitle: 'WORLD 2',
    themeDesc: 'Rooms 11–20: Golden-ochre dungeons with domino sinkholes, bounce vaults, and runaway doors.',
    coreMechanicFocus: 'Sudden floor splits, double sinkholes, relocating switches, 2-deck snake rooms',
    levelIds: makeWorldLevelIds(2),
    palette: {
      bgTop: '#3B260A',
      bgBottom: '#57380F',
      gridLine: 'rgba(250, 204, 21, 0.09)',
      tilePrimary: '#120C04',
      tileHighlight: '#F59E0B',
      tileBorder: '#F59E0B',
      accent: '#38BDF8',
      distortedBgTop: '#2E1D07',
      distortedBgBottom: '#422A0B',
      distortedAccent: '#F43F5E',
    },
  },
  {
    id: 'world_03',
    number: 3,
    title: 'Crimson Forge',
    subtitle: 'WORLD 3',
    themeDesc: 'Rooms 21–30: Blood-crimson chambers with lunging spike rows, teleport loops, and saw gears.',
    coreMechanicFocus: 'Pop-up floor spikes, lunging spike rows, spike-sprouting ledges, teleport pads',
    levelIds: makeWorldLevelIds(3),
    palette: {
      bgTop: '#3D0C17',
      bgBottom: '#5C1223',
      gridLine: 'rgba(251, 113, 133, 0.09)',
      tilePrimary: '#140508',
      tileHighlight: '#FB7185',
      tileBorder: '#FB7185',
      accent: '#FACC15',
      distortedBgTop: '#2B0810',
      distortedBgBottom: '#420C18',
      distortedAccent: '#FACC15',
    },
  },
  {
    id: 'world_04',
    number: 4,
    title: 'Abyssal Teal Vault',
    subtitle: 'WORLD 4',
    themeDesc: 'Rooms 31–40: Deep teal subterranean vaults with slamming ceiling slabs and rising floor pillars.',
    coreMechanicFocus: 'Heavy ceiling crush slabs, rising floor pillars, 3-tier zig-zag towers',
    levelIds: makeWorldLevelIds(4),
    palette: {
      bgTop: '#092B30',
      bgBottom: '#11454D',
      gridLine: 'rgba(45, 212, 191, 0.09)',
      tilePrimary: '#041214',
      tileHighlight: '#2DD4BF',
      tileBorder: '#2DD4BF',
      accent: '#FACC15',
      distortedBgTop: '#061F24',
      distortedBgBottom: '#0C3238',
      distortedAccent: '#38BDF8',
    },
  },
  {
    id: 'world_05',
    number: 5,
    title: 'Copper Liar’s Hall',
    subtitle: 'WORLD 5',
    themeDesc: 'Rooms 41–50: Burnt-copper halls filled with lethal troll decoy doors, patrolling keys, and catwalks.',
    coreMechanicFocus: 'Lethal troll decoy doors, sliding exit doors, patrolling keys, center-hub rooms',
    levelIds: makeWorldLevelIds(5),
    palette: {
      bgTop: '#3B170B',
      bgBottom: '#592311',
      gridLine: 'rgba(251, 146, 60, 0.09)',
      tilePrimary: '#140804',
      tileHighlight: '#FB923C',
      tileBorder: '#FB923C',
      accent: '#22D3EE',
      distortedBgTop: '#2B1007',
      distortedBgBottom: '#42190C',
      distortedAccent: '#F43F5E',
    },
  },
  {
    id: 'world_06',
    number: 6,
    title: 'Emerald Sawworks',
    subtitle: 'WORLD 6',
    themeDesc: 'Rooms 51–60: Toxic-emerald catacombs with pendulum saws, reverse chases, and collapsing bridges.',
    coreMechanicFocus: 'Moving saw gears, proximity-dropping bridges, reverse R->L chases',
    levelIds: makeWorldLevelIds(6),
    palette: {
      bgTop: '#0B2E1A',
      bgBottom: '#134A2A',
      gridLine: 'rgba(74, 222, 128, 0.09)',
      tilePrimary: '#04120A',
      tileHighlight: '#4ADE80',
      tileBorder: '#4ADE80',
      accent: '#FACC15',
      distortedBgTop: '#072112',
      distortedBgBottom: '#0D361E',
      distortedAccent: '#38BDF8',
    },
  },
  {
    id: 'world_07',
    number: 7,
    title: 'Glacial Cobalt',
    subtitle: 'WORLD 7',
    themeDesc: 'Rooms 61–70: Freezing cobalt sanctuaries with double-deck ice slides and high bounce vaults.',
    coreMechanicFocus: 'Bounce pads, slippery ice ledges, spike-sprouting islands, sky hoppers',
    levelIds: makeWorldLevelIds(7),
    palette: {
      bgTop: '#0D1E40',
      bgBottom: '#163166',
      gridLine: 'rgba(56, 189, 248, 0.10)',
      tilePrimary: '#050B17',
      tileHighlight: '#38BDF8',
      tileBorder: '#38BDF8',
      accent: '#FACC15',
      distortedBgTop: '#09152E',
      distortedBgBottom: '#10244D',
      distortedAccent: '#FACC15',
    },
  },
  {
    id: 'world_08',
    number: 8,
    title: 'Neon Magenta Wall',
    subtitle: 'WORLD 8',
    themeDesc: 'Rooms 71–80: Electric magenta labyrinths where spike walls charge from both left and right.',
    coreMechanicFocus: 'Leftward and rightward advancing spike walls, teleport escapes, timed switches',
    levelIds: makeWorldLevelIds(8),
    palette: {
      bgTop: '#360B2C',
      bgBottom: '#541244',
      gridLine: 'rgba(244, 114, 182, 0.10)',
      tilePrimary: '#140410',
      tileHighlight: '#F472B6',
      tileBorder: '#F472B6',
      accent: '#22D3EE',
      distortedBgTop: '#26071F',
      distortedBgBottom: '#3D0C31',
      distortedAccent: '#FACC15',
    },
  },
  {
    id: 'world_09',
    number: 9,
    title: 'Steel Monolith',
    subtitle: 'WORLD 9',
    themeDesc: 'Rooms 81–90: Industrial slate monoliths with materializing sky staircases and pinch corridors.',
    coreMechanicFocus: 'Combined floor splits, rising floor pillars, materializing bridges, troll doors',
    levelIds: makeWorldLevelIds(9),
    palette: {
      bgTop: '#1A2230',
      bgBottom: '#2B374B',
      gridLine: 'rgba(226, 232, 240, 0.09)',
      tilePrimary: '#090C12',
      tileHighlight: '#CBD5E1',
      tileBorder: '#94A3B8',
      accent: '#FACC15',
      distortedBgTop: '#121821',
      distortedBgBottom: '#1F2838',
      distortedAccent: '#F43F5E',
    },
  },
  {
    id: 'world_10',
    number: 10,
    title: 'The Royal Finale',
    subtitle: 'WORLD 10',
    themeDesc: 'Rooms 91–100: Obsidian-and-gold grandmaster chambers where every deck, key, and door has a twist.',
    coreMechanicFocus: '3-switch grandmaster rooms, multi-deck surprises, Level 100 finale',
    levelIds: makeWorldLevelIds(10),
    palette: {
      bgTop: '#260829',
      bgBottom: '#450E3B',
      gridLine: 'rgba(250, 204, 21, 0.11)',
      tilePrimary: '#0D030F',
      tileHighlight: '#FACC15',
      tileBorder: '#FACC15',
      accent: '#F43F5E',
      distortedBgTop: '#1A051C',
      distortedBgBottom: '#300929',
      distortedAccent: '#F43F5E',
    },
  },
];

function standardSideWallsAndCeiling(): PlatformDef[] {
  return [
    { id: 'wall_top', x: 0, y: 0, w: 640, h: 24 },
    { id: 'wall_left', x: 0, y: 0, w: 16, h: 360 },
    { id: 'wall_right', x: 624, y: 0, w: 16, h: 360 },
  ];
}

// ============================================================================
// HANDCRAFTED SEED LEVELS 1–10 (WORLD 1) — EXTENDED MULTI-STAGE GAMEPLAY
// ============================================================================

const WORLD_1_HANDCRAFTED_LEVELS: LevelDefinition[] = [
  {
    id: 'level_001',
    number: 1,
    worldId: 'world_01',
    title: 'The Room That Lies',
    mainMechanic: 'Shifting Platform + Upper Key Shelf + Crumbling Ledge + Ceiling & Door Spikes',
    twistDescription: 'Jump the shifting spiked platform, hop to the upper-center shelf to tap the key switch, cross the crumbling notched ledge, and dodge the ceiling & door spikes!',
    purpose: 'Level 1: Extended multi-step introduction to Level Devil twists.',
    ruleCardText: '1-1',
    spawn: { x: 68, y: 184 },
    door: {
      x: 548,
      y: 152,
      w: 28,
      h: 38,
      requiredSymbols: 2,
      startsOpen: false,
      dodgesOnceTo: { x: 576, y: 152 },
      dodgeTriggerDistance: 46,
      dodgeSpeed: 340,
    },
    fragment: { x: 318, y: 110 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      { id: 'ceil_left_drop', x: 0, y: 0, w: 60, h: 108 },
      { id: 'ceil_main', x: 60, y: 0, w: 240, h: 24 },
      { id: 'ceil_mid_step', x: 300, y: 0, w: 72, h: 36 },
      { id: 'ceil_spike_block', x: 406, y: 0, w: 112, h: 66 },
      { id: 'ceil_right_step', x: 518, y: 0, w: 122, h: 36 },
      { id: 'wall_right_upper', x: 608, y: 36, w: 32, h: 154 },
      { id: 'floor_left_start', x: 0, y: 206, w: 116, h: 154 },
      { id: 'floor_lower_left', x: 116, y: 248, w: 148, h: 112 },
      { id: 'floor_pit_bottom', x: 264, y: 268, w: 204, h: 92 },
      { id: 'floor_right_step', x: 468, y: 220, w: 28, h: 140 },
      { id: 'floor_right_exit', x: 496, y: 190, w: 144, h: 170 },
      {
        id: 'plat_left_spiked',
        x: 158,
        y: 196,
        w: 94,
        h: 16,
        triggerX: 136,
        chaosTargetX: 182,
        chaosTargetY: 196,
      },
      {
        id: 'plat_upper_key_shelf',
        x: 282,
        y: 150,
        w: 72,
        h: 14,
      },
      {
        id: 'plat_right_notched',
        x: 400,
        y: 186,
        w: 56,
        h: 16,
        crumbleAfterTouch: true,
        crumbleDelay: 0.34,
      },
      {
        id: 'bounce_l01_pit',
        x: 360,
        y: 256,
        w: 34,
        h: 12,
        surfaceType: 'BOUNCE_PAD',
        bounceMultiplier: 1.38,
      },
      {
        id: 'crush_l01_surprise',
        x: 124,
        y: 24,
        w: 54,
        h: 30,
        triggerOnSwitchCount: 1,
        crushTargetY: 168,
        crushSpeed: 310,
      },
    ],
    switches: [
      { id: 'sw_01_top', x: 305, y: 140, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_01_pit_right', x: 422, y: 258, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      { id: 'haz_l01_plat_spikes', x: 206, y: 184, w: 22, h: 12, type: 'STATIC_SPIKES' },
      { id: 'haz_l01_pit_spikes', x: 274, y: 254, w: 48, h: 14, type: 'STATIC_SPIKES' },
      {
        id: 'haz_l01_ceil_spikes',
        x: 416,
        y: 66,
        w: 56,
        h: 14,
        type: 'FALLING_CEILING_SPIKE',
        triggerDistance: 42,
        telegraphDuration: 0.14,
        fallSpeed: 360,
      },
      {
        id: 'haz_l01_door_popup',
        x: 506,
        y: 178,
        w: 30,
        h: 12,
        type: 'POPUP_SPIKES',
        triggerDistance: 46,
        telegraphDuration: 0.14,
      },
      {
        id: 'haz_l01_ambush_lunge',
        x: 582,
        y: 178,
        w: 22,
        h: 12,
        type: 'STATIC_SPIKES',
        triggerOnDoorOpen: true,
        dashTargetX: 536,
        dashSpeed: 240,
      },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_002',
    number: 2,
    worldId: 'world_01',
    title: 'The Patient Door',
    mainMechanic: 'Two-Deck Switch Hunt + Double Floor Split + Runaway Exit Door',
    twistDescription: 'Cross the opening floor split, chase the relocating switch, bounce up to the high balcony for the second switch, then return to catch the runaway Exit Door!',
    purpose: 'Level 2: Extended 2-deck switch hunt + runaway door threshold split.',
    ruleCardText: '1-2',
    spawn: { x: 48, y: 248 },
    door: {
      x: 486,
      y: 192,
      w: 28,
      h: 38,
      requiredSymbols: 2,
      dodgesOnceTo: { x: 566, y: 192 },
      dodgeTriggerDistance: 56,
      dodgeSpeed: 350,
    },
    fragment: { x: 120, y: 92 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      { id: 'floor_left', x: 16, y: 270, w: 148, h: 90 },
      { id: 'floor_split_1', x: 164, y: 270, w: 62, h: 90, triggerX: 136, chaosTargetX: 164, chaosTargetY: 380 },
      { id: 'floor_mid', x: 226, y: 250, w: 178, h: 110 },
      { id: 'floor_right_a', x: 404, y: 230, w: 68, h: 130 },
      { id: 'floor_split_door', x: 472, y: 230, w: 56, h: 130, triggerX: 446, chaosTargetX: 472, chaosTargetY: 380 },
      { id: 'floor_right_b', x: 528, y: 230, w: 96, h: 130 },
      // Upper balcony reachable via unobstructed bounce pad shaft on the right of the balcony
      { id: 'bounce_l02_up', x: 254, y: 238, w: 46, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.44 },
      { id: 'upper_balcony_l02', x: 96, y: 128, w: 146, h: 15 },
    ],
    switches: [
      {
        id: 'sw_02_shy',
        x: 310,
        y: 240,
        w: 28,
        h: 10,
        type: 'RELOCATING',
        relocateToX: 422,
        relocateToY: 220,
        countsForDoor: true,
      },
      {
        id: 'sw_02_upper',
        x: 132,
        y: 118,
        w: 26,
        h: 10,
        type: 'LATCH',
        countsForDoor: true,
      },
    ],
    gravityZones: [],
    hazards: [
      { id: 'haz_l02_popup', x: 356, y: 238, w: 32, h: 12, type: 'POPUP_SPIKES', triggerDistance: 48, telegraphDuration: 0.14 },
      { id: 'haz_l02_upper_ceil', x: 184, y: 24, w: 44, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 40, telegraphDuration: 0.14, fallSpeed: 355 },
      { id: 'haz_l02_saw_ambush', x: 344, y: 202, w: 26, h: 26, type: 'SAW_GEAR', moveAxis: 'x', moveRange: 34, moveSpeed: 2.3 },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_003',
    number: 3,
    worldId: 'world_01',
    title: 'Borrowed Ground',
    mainMechanic: 'Dropping Bridges + Teleport Skywalk Loop + Lunging Floor Spikes',
    twistDescription: 'Sprint across the dropping bridges, warp through the left teleport pad to the high skywalk to unlock Switch #2, then drop down and clear the lunging floor spikes!',
    purpose: 'Level 3: Extended 2-deck teleport loop + dropping bridges + lunging spikes.',
    ruleCardText: '1-3',
    spawn: { x: 44, y: 238 },
    door: { x: 566, y: 182, w: 28, h: 38, requiredSymbols: 2 },
    teleportPads: [
      { id: 'tp_l03_up', x: 308, y: 216, w: 24, h: 14, targetX: 74, targetY: 88 },
    ],
    fragment: { x: 250, y: 78 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      { id: 'floor_left', x: 16, y: 260, w: 118, h: 100 },
      { id: 'bridge_drop_1', x: 156, y: 245, w: 74, h: 14, fallOnTouch: true, crumbleDelay: 0.20 },
      { id: 'island_mid', x: 254, y: 230, w: 96, h: 16, becomesDangerousOnTouch: true },
      { id: 'bridge_drop_2', x: 374, y: 222, w: 74, h: 14, fallOnTouch: true, crumbleDelay: 0.20 },
      { id: 'floor_right', x: 470, y: 220, w: 154, h: 140 },
      // Upper skywalk deck
      { id: 'sky_left_l03', x: 48, y: 118, w: 140, h: 14 },
      { id: 'sky_bridge_l03', x: 212, y: 118, w: 76, h: 14, crumbleAfterTouch: true, crumbleDelay: 0.22 },
      { id: 'sky_right_l03', x: 312, y: 118, w: 124, h: 14 },
    ],
    switches: [
      { id: 'sw_03_bridge', x: 266, y: 220, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_03_sky', x: 368, y: 108, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      {
        id: 'haz_l03_lunge',
        x: 528,
        y: 208,
        w: 28,
        h: 12,
        type: 'STATIC_SPIKES',
        triggerX: 455,
        dashTargetX: 480,
        dashSpeed: 285,
      },
      {
        id: 'haz_l03_sky_ceil',
        x: 130,
        y: 24,
        w: 44,
        h: 14,
        type: 'FALLING_CEILING_SPIKE',
        triggerDistance: 42,
        telegraphDuration: 0.11,
        fallSpeed: 370,
      },
      {
        id: 'haz_l03_chasing_blade',
        x: 24,
        y: 90,
        w: 28,
        h: 28,
        type: 'CHASING_SAW_BLADE',
        chaseMode: 'RAIL_X',
        triggerX: 112,
        chaseMinX: 24,
        chaseMaxX: 396,
        chaseSpeed: 118,
        chaseAccel: 380,
      },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_004',
    number: 4,
    worldId: 'world_01',
    title: 'Two-Sided Room',
    mainMechanic: 'Lethal Troll Decoy Door + Dual-Switch Ascent + Fast Ceiling Crush Slab',
    twistDescription: 'Grab the lower key switch without touching the lethal troll decoy door, then climb the upper staircase past the slamming ceiling slab to unlock the true exit!',
    purpose: 'Level 4: Two-stage room with lower key + troll decoy door + upper ceiling slam.',
    ruleCardText: '1-4',
    spawn: { x: 44, y: 258 },
    door: { x: 568, y: 122, w: 28, h: 38, requiredSymbols: 2 },
    fakeDoors: [
      { id: 'fake_door_l04', x: 548, y: 232, w: 28, h: 38, vanishMessage: 'TROLL DOOR!', lethalOnTouch: true },
    ],
    fragment: { x: 320, y: 118 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      { id: 'floor_left', x: 16, y: 280, w: 150, h: 80 },
      { id: 'lower_bridge_l04', x: 196, y: 274, w: 244, h: 14, fallOnTouch: true, crumbleDelay: 0.68 },
      { id: 'step_1', x: 184, y: 222, w: 76, h: 14 },
      { id: 'step_2', x: 278, y: 194, w: 88, h: 14 },
      { id: 'crush_slab_l04', x: 286, y: 24, w: 64, h: 34, crushProximityX: 254, crushTargetY: 160, crushSpeed: 330 },
      { id: 'step_3', x: 388, y: 176, w: 78, h: 14, crumbleAfterTouch: true, crumbleDelay: 0.22 },
      { id: 'floor_lower_decoy', x: 470, y: 270, w: 154, h: 90 },
      { id: 'bounce_l04_return', x: 470, y: 258, w: 34, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.38 },
      { id: 'ledge_true_exit', x: 506, y: 160, w: 118, h: 18 },
    ],
    switches: [
      { id: 'sw_04_lower', x: 514, y: 260, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_04_key', x: 310, y: 184, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      { id: 'haz_l04_pit', x: 196, y: 348, w: 240, h: 12, type: 'STATIC_SPIKES' },
      { id: 'haz_l04_door_pop', x: 518, y: 148, w: 28, h: 12, type: 'POPUP_SPIKES', triggerDistance: 44, telegraphDuration: 0.11 },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_005',
    number: 5,
    worldId: 'world_01',
    title: 'The Room Remembers',
    mainMechanic: 'Advancing Chasing Spike Wall + Upper Escape Catwalk + Runaway Door',
    twistDescription: 'Outrun the advancing spike wall across the lower bridges to hit Switch #1, bounce up to the high catwalk for Switch #2, then drop to the runaway Exit Door!',
    purpose: 'Level 5: Extended 2-deck chase sequence.',
    ruleCardText: '1-5',
    spawn: { x: 52, y: 248 },
    door: {
      x: 518,
      y: 162,
      w: 28,
      h: 38,
      requiredSymbols: 2,
      dodgesOnceTo: { x: 576, y: 162 },
      dodgeTriggerDistance: 50,
      dodgeSpeed: 350,
    },
    fragment: { x: 210, y: 80 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      { id: 'floor_left', x: 16, y: 270, w: 140, h: 90 },
      { id: 'plat_move_1', x: 182, y: 242, w: 80, h: 14, moveAxis: 'x', moveRange: 24, moveSpeed: 2.3, reverseOnChaos: true },
      { id: 'plat_mid', x: 288, y: 220, w: 94, h: 16 },
      { id: 'plat_bridge_2', x: 404, y: 204, w: 68, h: 14, crumbleAfterTouch: true, crumbleDelay: 0.22 },
      { id: 'floor_right', x: 492, y: 200, w: 132, h: 160 },
      // Bounce pad on mid platform up to high catwalk
      { id: 'bounce_l05', x: 342, y: 208, w: 40, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.44 },
      { id: 'upper_catwalk_l05', x: 170, y: 112, w: 164, h: 14 },
    ],
    switches: [
      { id: 'sw_05_main', x: 300, y: 210, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_05_upper', x: 210, y: 102, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      {
        id: 'haz_l05_chasing_wall',
        x: 16,
        y: 152,
        w: 18,
        h: 196,
        type: 'CHASING_SPIKE_WALL',
        triggerX: 102,
        dashTargetX: 430,
        dashSpeed: 108,
      },
      {
        id: 'blade_chase_l05_top',
        x: 152,
        y: 86,
        w: 24,
        h: 24,
        type: 'CHASING_SAW_BLADE',
        chaseMode: 'RAIL_X',
        hiddenUntilTrigger: true,
        triggerOnSwitchCount: 2,
        chaseMinX: 152,
        chaseMaxX: 334,
        chaseSpeed: 112,
        chaseAccel: 360,
      },
    ],
    chaosEvents: [
      { id: 'ev_w1_l5_unlock', triggerType: 'DOOR_UNLOCKED', threshold: 1, warningText: '', effectType: 'SHIFT_PLATFORMS' },
    ],
  },
  {
    id: 'level_006',
    number: 6,
    worldId: 'world_01',
    title: 'Split Second',
    mainMechanic: 'Two-Deck Snake: Triple Domino Floor Splits (L->R) + Upper Return Catwalk (R->L)',
    twistDescription: 'Sprint L->R across three domino floor splits to Switch #1, bounce up on the far right, and run R->L across the upper catwalk to the Upper-Left Exit Door!',
    purpose: 'Level 6: Full 2-deck snake room doubling gameplay length.',
    ruleCardText: '1-6',
    spawn: { x: 42, y: 268 },
    door: {
      x: 102,
      y: 94,
      w: 28,
      h: 38,
      requiredSymbols: 2,
      dodgesOnceTo: { x: 42, y: 94 },
      dodgeTriggerDistance: 48,
      dodgeSpeed: 345,
    },
    fragment: { x: 340, y: 94 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      // Lower Deck (Left -> Right)
      { id: 'floor_start', x: 16, y: 290, w: 114, h: 70 },
      { id: 'split_a', x: 130, y: 290, w: 56, h: 70, triggerX: 108, chaosTargetX: 130, chaosTargetY: 380 },
      { id: 'floor_mid_1', x: 186, y: 290, w: 96, h: 70 },
      { id: 'split_b', x: 282, y: 290, w: 56, h: 70, triggerX: 260, chaosTargetX: 282, chaosTargetY: 380 },
      { id: 'floor_mid_2', x: 338, y: 290, w: 94, h: 70 },
      { id: 'split_c', x: 432, y: 290, w: 56, h: 70, triggerX: 410, chaosTargetX: 432, chaosTargetY: 380 },
      { id: 'floor_end', x: 488, y: 290, w: 136, h: 70 },
      { id: 'bounce_right_up', x: 556, y: 278, w: 52, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.48 },
      // Upper Deck (Right -> Left, unobstructed vertical bounce shaft on far right)
      { id: 'top_right_plat', x: 416, y: 156, w: 124, h: 15 },
      { id: 'top_crumble_mid', x: 308, y: 144, w: 88, h: 15, crumbleAfterTouch: true, crumbleDelay: 0.22 },
      { id: 'top_left_exit', x: 16, y: 132, w: 272, h: 16 },
    ],
    switches: [
      { id: 'sw_06_bot', x: 512, y: 280, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_06_top', x: 218, y: 122, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      { id: 'ceil_sp_06', x: 472, y: 24, w: 46, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 42, telegraphDuration: 0.11, fallSpeed: 375 },
      { id: 'pop_sp_06_top', x: 162, y: 120, w: 30, h: 12, type: 'POPUP_SPIKES', triggerDistance: 44, telegraphDuration: 0.11 },
      { id: 'ambush_l06_door', x: 264, y: 120, w: 22, h: 12, type: 'STATIC_SPIKES', triggerOnDoorOpen: true, dashTargetX: 124, dashSpeed: 310 },
      {
        id: 'blade_chase_06_top',
        x: 582,
        y: 114,
        w: 26,
        h: 26,
        type: 'CHASING_SAW_BLADE',
        chaseMode: 'RAIL_X',
        hiddenUntilTrigger: true,
        triggerX: 462,
        chaseMinX: 152,
        chaseMaxX: 582,
        chaseSpeed: 114,
        chaseAccel: 350,
      },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_007',
    number: 7,
    worldId: 'world_01',
    title: 'Shy Pedestal',
    mainMechanic: 'Center-Hub Twin-Wing Scavenger (Left Wing + Right Wing + Top Exit)',
    twistDescription: 'Start in the center plaza: travel left to claim Switch #1, travel right across the snapping pedestal to claim Switch #2, then launch up to the top-center Exit Door!',
    purpose: 'Level 7: Non-linear center-outward scavenger layout.',
    ruleCardText: '1-7',
    spawn: { x: 264, y: 258 },
    door: { x: 306, y: 82, w: 28, h: 38, requiredSymbols: 2 },
    fragment: { x: 320, y: 168 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      // Center Plaza + Bounce Elevator (player spawns safely left of spring pad)
      { id: 'center_plaza', x: 254, y: 280, w: 124, h: 80 },
      { id: 'center_bounce', x: 312, y: 268, w: 48, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.54 },
      // Left Wing
      { id: 'left_bridge_07', x: 152, y: 246, w: 80, h: 15, becomesDangerousOnTouch: true },
      { id: 'left_wing_07', x: 16, y: 220, w: 114, h: 140 },
      // Right Wing (gap x=378..416 gives clear space for saw_07_right_gap)
      { id: 'right_shy_07', x: 416, y: 246, w: 70, h: 15, triggerX: 372, chaosTargetX: 426, chaosTargetY: 236 },
      { id: 'right_wing_07', x: 506, y: 220, w: 118, h: 140 },
      // Top Center Door Sanctuary
      { id: 'top_sanctuary_07', x: 252, y: 120, w: 136, h: 16 },
    ],
    switches: [
      { id: 'sw_07_left', x: 54, y: 210, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_07_right', x: 556, y: 210, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      { id: 'ceil_07_left', x: 48, y: 24, w: 46, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 44, telegraphDuration: 0.11, fallSpeed: 375 },
      { id: 'pop_07_right', x: 518, y: 208, w: 28, h: 12, type: 'POPUP_SPIKES', triggerDistance: 44, telegraphDuration: 0.11 },
      { id: 'saw_07_right_gap', x: 386, y: 220, w: 22, h: 22, type: 'SAW_GEAR', moveAxis: 'y', moveRange: 24, moveSpeed: 2.3 },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_008',
    number: 8,
    worldId: 'world_01',
    title: 'Ceiling Knock',
    mainMechanic: 'Alternating Ceiling Slab & Rising Floor Pillar + Teleport Upper Return',
    twistDescription: 'Dodge the downward ceiling slam AND the upward rising floor pillar on the lower corridor, warp to the upper deck, and cross the saw catwalk to the exit!',
    purpose: 'Level 8: Introduce rising floor pillars paired with ceiling slams and teleport return.',
    ruleCardText: '1-8',
    spawn: { x: 44, y: 268 },
    door: { x: 64, y: 92, w: 28, h: 38, requiredSymbols: 2 },
    teleportPads: [
      { id: 'tp_08_up', x: 572, y: 276, w: 24, h: 14, targetX: 548, targetY: 112 },
    ],
    fragment: { x: 318, y: 102 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      // Lower Pinch Corridor
      { id: 'floor_lower_08', x: 16, y: 290, w: 608, h: 70 },
      { id: 'crush_ceil_08', x: 162, y: 24, w: 66, h: 36, crushProximityX: 138, crushTargetY: 254, crushSpeed: 340 },
      { id: 'crush_floor_08', x: 318, y: 292, w: 64, h: 68, crushProximityX: 294, crushTargetY: 166, crushSpeed: 345 },
      // Upper Return Catwalk
      { id: 'upper_right_08', x: 420, y: 142, w: 184, h: 15 },
      { id: 'upper_bridge_08', x: 254, y: 136, w: 140, h: 15, crumbleAfterTouch: true, crumbleDelay: 0.58 },
      { id: 'upper_left_08', x: 16, y: 130, w: 214, h: 16 },
    ],
    switches: [
      { id: 'sw_08_bot', x: 468, y: 280, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_08_top', x: 170, y: 120, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      { id: 'saw_08_top', x: 312, y: 110, w: 26, h: 26, type: 'SAW_GEAR', moveAxis: 'x', moveRange: 44, moveSpeed: 2.5 },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_009',
    number: 9,
    worldId: 'world_01',
    title: 'Runaway Exit',
    mainMechanic: 'Reverse Right-to-Left Spawn + Leftward Chasing Spike Wall + Upper Runaway Door',
    twistDescription: 'You spawn on the bottom-right as a spike wall charges LEFT! Outrun it to the left bounce pad, climb to the top deck, and catch the runaway door across a floor split!',
    purpose: 'Level 9: Surprise reverse right-to-left chase into upper-deck runaway door.',
    ruleCardText: '1-9',
    spawn: { x: 554, y: 268 },
    door: {
      x: 472,
      y: 94,
      w: 28,
      h: 38,
      requiredSymbols: 2,
      dodgesOnceTo: { x: 572, y: 94 },
      dodgeTriggerDistance: 54,
      dodgeSpeed: 350,
    },
    fragment: { x: 276, y: 98 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      // Lower Deck (Run Right -> Left!)
      { id: 'bot_right_09', x: 430, y: 290, w: 194, h: 70 },
      { id: 'bot_step_1', x: 316, y: 272, w: 88, h: 15, becomesDangerousOnTouch: true },
      { id: 'bot_step_2', x: 196, y: 260, w: 94, h: 15, fallOnTouch: true, crumbleDelay: 0.26 },
      { id: 'bot_left_09', x: 16, y: 260, w: 156, h: 100 },
      { id: 'bounce_left_09', x: 36, y: 248, w: 50, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.46 },
      // Upper Deck (Run Left -> Right!)
      { id: 'top_left_09', x: 108, y: 132, w: 176, h: 16 },
      { id: 'top_mid_09', x: 308, y: 132, w: 194, h: 16 },
      { id: 'split_09', x: 502, y: 132, w: 58, h: 16, triggerX: 468, chaosTargetX: 502, chaosTargetY: 380 },
      { id: 'top_right_09', x: 560, y: 132, w: 64, h: 16 },
    ],
    switches: [
      { id: 'sw_09_bot', x: 112, y: 250, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_09_top', x: 326, y: 122, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      {
        id: 'wall_leftward_09',
        x: 604,
        y: 160,
        w: 18,
        h: 190,
        type: 'CHASING_SPIKE_WALL',
        triggerX: 510,
        dashTargetX: 168,
        dashSpeed: 98,
      },
      { id: 'ceil_09_top', x: 368, y: 24, w: 48, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 44, telegraphDuration: 0.14, fallSpeed: 365 },
    ],
    chaosEvents: [],
  },
  {
    id: 'level_010',
    number: 10,
    worldId: 'world_01',
    title: 'Green Glitch Finale',
    mainMechanic: 'World 1 Three-Stage Boss Room: Sinkhole + Teleport Sky-Vault + Lunging Spikes + Runaway Door',
    twistDescription: 'World 1 Finale: jump the sinkhole, hit Switch #1, warp to the upper ice vault for Patrolling Key #2, then drop to the lower-right gauntlet and catch the runaway door!',
    purpose: 'Level 10: Complete World 1 and unlock Pip.',
    ruleCardText: '1-10',
    spawn: { x: 44, y: 248 },
    door: {
      x: 512,
      y: 192,
      w: 28,
      h: 38,
      requiredSymbols: 2,
      dodgesOnceTo: { x: 572, y: 192 },
      dodgeTriggerDistance: 52,
      dodgeSpeed: 365,
    },
    teleportPads: [
      { id: 'tp_10_sky', x: 304, y: 240, w: 24, h: 14, targetX: 64, targetY: 88 },
    ],
    fragment: { x: 254, y: 80 },
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      ...standardSideWallsAndCeiling(),
      { id: 'floor_left', x: 16, y: 270, w: 126, h: 90 },
      { id: 'split_10', x: 142, y: 270, w: 60, h: 90, triggerX: 118, chaosTargetX: 142, chaosTargetY: 380 },
      { id: 'floor_mid', x: 202, y: 254, w: 138, h: 106 },
      { id: 'crumble_10', x: 364, y: 238, w: 74, h: 16, crumbleAfterTouch: true, crumbleDelay: 0.34 },
      { id: 'floor_right', x: 460, y: 230, w: 164, h: 130 },
      // Upper Ice Sky-Vault
      { id: 'sky_ice_10', x: 44, y: 118, w: 340, h: 15, surfaceType: 'ICE_SLIPPERY' },
    ],
    switches: [
      { id: 'sw_10_bot', x: 242, y: 244, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: 'sw_10_sky', x: 230, y: 108, w: 26, h: 10, type: 'MOVING_KEY', patrolRangeX: 54, patrolSpeed: 2.5, countsForDoor: true },
    ],
    gravityZones: [],
    hazards: [
      { id: 'ceil_10', x: 244, y: 24, w: 46, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 44, telegraphDuration: 0.14, fallSpeed: 375 },
      { id: 'lunge_10', x: 548, y: 218, w: 24, h: 12, type: 'STATIC_SPIKES', triggerX: 472, dashTargetX: 500, dashSpeed: 265 },
      {
        id: 'blade_chase_10_sky',
        x: 20,
        y: 90,
        w: 28,
        h: 28,
        type: 'CHASING_SAW_BLADE',
        chaseMode: 'RAIL_X',
        hiddenUntilTrigger: true,
        triggerX: 122,
        chaseMinX: 20,
        chaseMaxX: 356,
        chaseSpeed: 116,
        chaseAccel: 360,
      },
    ],
    chaosEvents: [],
  },
];

const LEVEL_TITLES_11_TO_100: readonly string[] = [
  'Mind The Crack', 'Twin Sinkholes', 'The Shy Lever', 'Vanishing Step', 'Trapdoor Alley',
  'Slippery Seam', 'The Moving Threshold', 'False Foundation', 'Split Decision', 'Cavern King',
  'Red Carpet', 'Needle Floor', 'Sudden Lunge', 'Thorny Path', 'Bait And Jump',
  'Crimson Ambush', 'Double Dart', 'Spiked Landing', 'Razor Corridor', 'Crown Of Thorns',
  'Look Up', 'Heavy Stone', 'Crushing Weight', 'Falling Teeth', 'Low Clearance',
  'Slam Corridor', 'Trembling Roof', 'Double Press', 'Stone Guillotine', 'Skyfall Finale',
  'Which Door?', 'Knock Knock', 'Runaway Key', 'The Liar’s Arch', 'Mirage Exit',
  'Two Golden Doors', 'Patrolling Lock', 'Decoy Ledge', 'Door On Wheels', 'Master Of Doors',
  'Spinning Teeth', 'Gear Shift', 'Bridge Over Saws', 'Pendulum Grind', 'Iron Mill',
  'Twin Rotors', 'Collapsing Catwalk', 'Clockwork Trap', 'Sawtooth Sprint', 'Foundry Core',
  'Spring Loaded', 'Black Ice', 'Trampoline Trap', 'Frostbite Ledge', 'Ricochet Room',
  'Glacier Gap', 'High Bounce Spike', 'Skating Over Pits', 'Frozen Spring', 'Vault Breaker',
  'Don’t Look Back', 'Marching Spikes', 'Ticking Clock', 'Outrun The Wall', 'Panic Bridge',
  'Relentless Iron', 'Sprint Or Perish', 'Closing In', 'No Time To Stop', 'Wall Crusher',
  'Triple Threat', 'Nothing Is Safe', 'Sinkhole & Saw', 'Slam & Lunge', 'Gauntlet Of Lies',
  'Betrayal Bridge', 'The Troll’s Hall', 'Chain Reaction', 'Zero Trust', 'Gauntlet Finale',
  'The Last Mile', 'Hundredth Trick', 'Shattered Floor', 'Phantom’s Trial', 'Cruel Geometry',
  'Every Trap Awake', 'No Safe Ground', 'Architect’s Revenge', 'Edge Of Sanity', 'The Final Lie',
];

/**
 * Generates levels 11 through 100 across Worlds 2–10 using 10 distinct multi-deck, multi-stage
 * Level Devil room topologies so every single room looks different, plays longer, and surprises the player!
 */
function buildLevel11To100(levelNumber: number): LevelDefinition {
  const id = `level_${String(levelNumber).padStart(3, '0')}`;
  const worldIndex = Math.floor((levelNumber - 1) / 10); // 1..9 for Worlds 2..10
  const worldNum = worldIndex + 1;
  const stageInWorld = ((levelNumber - 1) % 10) + 1;
  const worldId = `world_${String(worldNum).padStart(2, '0')}` as WorldId;
  const title = LEVEL_TITLES_11_TO_100[levelNumber - 11] ?? `Room ${levelNumber}`;

  const difficulty = (levelNumber - 10) / 90;
  const reactionTelegraph = Math.max(0.14, Number((0.18 - difficulty * 0.04).toFixed(2)));
  const crumbleTime = Math.max(0.24, Number((0.30 - difficulty * 0.06).toFixed(2)));
  const fairCrumbleDelay = (w: number): number =>
    Math.max(crumbleTime, Number(Math.min(0.64, Math.max(0.24, w / 225)).toFixed(2)));
  const varShift = ((levelNumber * 17 + worldNum * 11) % 26) - 13;
  // Deterministic room signature shifts (prime moduli ensure every level 11..100 has unique geometry)
  const sigA = ((levelNumber * 13 + 7) % 29) - 14; // -14..+14
  const sigB = ((levelNumber * 19 + 3) % 23) - 11; // -11..+11

  const platforms: PlatformDef[] = [...standardSideWallsAndCeiling()];
  const switches: SwitchDef[] = [];
  const hazards: HazardDef[] = [];
  const fakeDoors: NonNullable<LevelDefinition['fakeDoors']> = [];
  const teleportPads: NonNullable<LevelDefinition['teleportPads']> = [];
  const chaosEvents: LevelDefinition['chaosEvents'] = [];

  // Distinct stepped cavern ceiling & wall architecture per room so no two rooms share the same outer frame
  const archStyle = (levelNumber * 5 + worldNum * 3) % 7;
  const archTrim = ((levelNumber * 3) % 13) - 6;
  if (archStyle === 0) {
    platforms.push(
      { id: `${id}_arch_l`, x: 16, y: 24, w: 92 + archTrim, h: 24 },
      { id: `${id}_arch_m`, x: 268 + archTrim, y: 24, w: 104, h: 16 }
    );
  } else if (archStyle === 1) {
    platforms.push(
      { id: `${id}_arch_r`, x: 524 - archTrim, y: 24, w: 100 + archTrim, h: 24 },
      { id: `${id}_arch_m`, x: 180 + archTrim, y: 24, w: 88, h: 16 }
    );
  } else if (archStyle === 2) {
    platforms.push(
      { id: `${id}_arch_c1`, x: 140 + archTrim, y: 24, w: 72, h: 20 },
      { id: `${id}_arch_c2`, x: 428 - archTrim, y: 24, w: 72, h: 20 }
    );
  } else if (archStyle === 3) {
    platforms.push(
      { id: `${id}_arch_step1`, x: 16, y: 24, w: 68 + archTrim, h: 28 },
      { id: `${id}_arch_step2`, x: 84 + archTrim, y: 24, w: 64, h: 14 },
      { id: `${id}_arch_step3`, x: 548, y: 24, w: 76, h: 20 }
    );
  } else if (archStyle === 4) {
    platforms.push(
      { id: `${id}_arch_crown`, x: 244 + archTrim, y: 24, w: 152, h: 20 },
      { id: `${id}_arch_wing_l`, x: 16, y: 24, w: 56 + Math.abs(archTrim), h: 16 },
      { id: `${id}_arch_wing_r`, x: 568, y: 24, w: 56, h: 16 }
    );
  } else if (archStyle === 5) {
    platforms.push(
      { id: `${id}_arch_r1`, x: 552 - Math.abs(archTrim), y: 24, w: 72 + Math.abs(archTrim), h: 28 },
      { id: `${id}_arch_r2`, x: 484, y: 24, w: 68, h: 14 },
      { id: `${id}_arch_l1`, x: 16, y: 24, w: 74 + archTrim, h: 18 }
    );
  } else {
    platforms.push(
      { id: `${id}_arch_tooth1`, x: 112 + archTrim, y: 24, w: 58, h: 18 },
      { id: `${id}_arch_tooth2`, x: 290, y: 24, w: 60 + Math.abs(archTrim), h: 22 },
      { id: `${id}_arch_tooth3`, x: 468 - archTrim, y: 24, w: 58, h: 18 }
    );
  }

  // 10 distinct multi-phase room layouts with coprime world shift so every stage & world combination rotates cleanly
  const layoutType = (stageInWorld - 1 + worldNum * 3) % 10;

  let spawn = { x: 44, y: 266 };
  let doorX = 564;
  let doorY = 182;
  let requiredSymbols = 2;
  let dodgesOnceTo: { x: number; y: number } | undefined;
  let dodgeSpeed: number | undefined;
  let fragment = { x: 318, y: 110 };
  let mainMechanic = '';
  let twistDescription = '';

  if (layoutType === 0) {
    // ========================================================================
    // LAYOUT 0: TWO-DECK SNAKE GAUNTLET (Bottom L->R, Bounce Right, Top R->L to Upper-Left Exit)
    // ========================================================================
    mainMechanic = 'Two-Deck Snake Gauntlet + Domino Floor Splits + Upper Return Catwalk';
    twistDescription = 'Cross the lower floor splits to Switch #1, launch up the right bounce pad, and traverse the upper deck R->L past ceiling spikes to the Upper-Left Exit Door!';
    spawn = { x: 42, y: 268 };
    doorX = 104;
    doorY = 92;
    requiredSymbols = 2;
    dodgesOnceTo = { x: 44, y: 92 };
    dodgeSpeed = Math.round(350 + difficulty * 50);
    fragment = { x: 340, y: 98 };

    const l0Widths = [52, 134, 68, 152, 46, 98, 122, 60, 144, 78];
    const midW = l0Widths[(worldNum * 3 + stageInWorld) % l0Widths.length] + (sigB % 7);
    const gapL0 = 22 + ((levelNumber * 5) % 10);
    const gapR0 = 22 + ((worldNum * 7 + levelNumber) % 10);
    const maxMidX0 = 540 - 76 - gapR0 - midW;
    const rawMidX0 = Math.round(330 - midW * 0.5 + ((levelNumber * 11) % 36) - 18);
    const midX0 = Math.max(236 + gapL0, Math.min(maxMidX0, rawMidX0));
    const topLW = midX0 - gapL0 - 16;
    const topRX = midX0 + midW + gapR0;
    const topRW = 540 - topRX;

    platforms.push(
      // Lower Deck (L -> R)
      { id: `${id}_bot_1`, x: 16, y: 290, w: 122 + varShift, h: 70 },
      { id: `${id}_split_1`, x: 138 + varShift, y: 290, w: 58, h: 70, triggerX: 114 + varShift, chaosTargetX: 138 + varShift, chaosTargetY: 380 },
      { id: `${id}_bot_2`, x: 196 + varShift, y: 290, w: 136, h: 70 },
      { id: `${id}_split_2`, x: 332 + varShift, y: 290, w: 58, h: 70, triggerX: 308 + varShift, chaosTargetX: 332 + varShift, chaosTargetY: 380 },
      { id: `${id}_bot_3`, x: 390 + varShift, y: 290, w: 234 - varShift, h: 70 },
      { id: `${id}_bounce_r`, x: 558, y: 278, w: 50, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.48 },
      // Upper Deck (R -> L, unobstructed bounce shaft x=540..624)
      { id: `${id}_top_r`, x: topRX, y: 154, w: topRW, h: 15 },
      { id: `${id}_top_mid`, x: midX0, y: 142, w: midW, h: 15, crumbleAfterTouch: true, crumbleDelay: fairCrumbleDelay(midW) },
      { id: `${id}_top_l`, x: 16, y: 130, w: topLW, h: 16 }
    );

    switches.push(
      { id: `${id}_sw_1`, x: 492, y: 280, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_2`, x: 210, y: 120, w: 26, h: 10, type: 'RELOCATING', relocateToX: 148, relocateToY: 120, countsForDoor: true }
    );

    hazards.push(
      { id: `${id}_bot_pop`, x: 246 + varShift, y: 278, w: 30, h: 12, type: 'POPUP_SPIKES', triggerDistance: 46, telegraphDuration: reactionTelegraph },
      { id: `${id}_top_ceil`, x: Math.max(topRX + 16, 450), y: 24, w: 46, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 44, telegraphDuration: reactionTelegraph, fallSpeed: Math.round(365 + difficulty * 40) },
      worldNum % 2 === 1
        ? { id: `${id}_door_saw_ambush`, x: 236, y: 106, w: 24, h: 24, type: 'SAW_GEAR', triggerOnDoorOpen: true, dashTargetX: 124, dashSpeed: 245 }
        : { id: `${id}_door_ambush`, x: 180, y: 118, w: 26, h: 12, type: 'STATIC_SPIKES', triggerOnDoorOpen: true, dashTargetX: 128, dashSpeed: 260 }
    );
  } else if (layoutType === 1) {
    // ========================================================================
    // LAYOUT 1: HIGH-TO-LOW CANYON TELEPORT LOOP (Spawn Upper-Left -> Sky Islands -> Teleport to Lower Gauntlet)
    // ========================================================================
    mainMechanic = 'High Canyon Islands + Teleport Chamber Warp + Rising Floor Pillar';
    twistDescription = 'Start high on the upper-left ledge, hop across suspended sky islands to Switch #1 and the Teleport Pad, then survive the lower pinch chamber to reach the exit!';
    spawn = { x: 42, y: 104 };
    doorX = 564;
    doorY = 252;
    requiredSymbols = 2;
    fragment = { x: 312, y: 84 };

    teleportPads.push({
      id: `${id}_tp_canyon`,
      x: 568,
      y: 120,
      w: 24,
      h: 14,
      targetX: 54,
      targetY: 264,
    });

    const l1Widths = [46, 114, 62, 130, 54, 92, 104, 48, 86];
    const wSky4 = l1Widths[(levelNumber * 5 + worldNum) % l1Widths.length] + (sigB % 5);
    const gap1L = 22 + ((levelNumber * 3) % 8);
    const gap1R = 22 + ((worldNum * 5 + levelNumber) % 8);
    const maxSky4X = 532 - gap1R - wSky4;
    const minSky4X = 360 + gap1L;
    const rawSky4X = Math.round(434 - wSky4 * 0.5 + sigA);
    const sky4X = Math.max(minSky4X, Math.min(maxSky4X, rawSky4X));
    const sky3W = sky4X - gap1L - 278;
    const sky5X = sky4X + wSky4 + gap1R;
    const sky5W = 624 - sky5X;

    platforms.push(
      // Upper Sky Islands (L -> R)
      { id: `${id}_sky_1`, x: 16, y: 128, w: 124, h: 16 },
      { id: `${id}_sky_2`, x: 166, y: 134, w: 86, h: 15, becomesDangerousOnTouch: true },
      { id: `${id}_sky_3`, x: 278, y: 126, w: sky3W, h: 15 },
      { id: `${id}_sky_4`, x: sky4X, y: 134, w: wSky4, h: 15, crumbleAfterTouch: true, crumbleDelay: fairCrumbleDelay(wSky4) },
      { id: `${id}_sky_5`, x: sky5X, y: 134, w: sky5W, h: 16 },
      // Lower Chamber (L -> R)
      { id: `${id}_low_floor`, x: 16, y: 290, w: 608, h: 70 },
      { id: `${id}_riser_pillar`, x: 224 + varShift, y: 292, w: 64, h: 68, crushProximityX: 198 + varShift, crushTargetY: 178, crushSpeed: Math.round(335 + difficulty * 45) }
    );

    switches.push(
      { id: `${id}_sw_sky`, x: 316, y: 116, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_low`, x: 374, y: 280, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      { id: `${id}_lunge_low`, x: 512, y: 278, w: 28, h: 12, type: 'STATIC_SPIKES', triggerX: 432, dashTargetX: 462, dashSpeed: Math.round(285 + difficulty * 45) },
      worldNum >= 3 && worldNum % 2 === 1
        ? {
            id: `${id}_wall_blade_opp`,
            x: 628,
            y: 262,
            w: 24,
            h: 24,
            type: 'WALL_BLADE_EMERGE',
            triggerX: 280,
            dashTargetX: 90,
            dashSpeed: Math.round(175 + difficulty * 32),
          }
        : {
            id: `${id}_low_chaser`,
            x: 20,
            y: 262,
            w: 28,
            h: 28,
            type: 'CHASING_SAW_BLADE',
            chaseMode: 'RAIL_X',
            hiddenUntilTrigger: true,
            triggerX: 120,
            chaseMinX: 20,
            chaseMaxX: 498,
            chaseSpeed: Math.round(112 + difficulty * 22),
            chaseAccel: 370,
          }
    );
  } else if (layoutType === 2) {
    // ========================================================================
    // LAYOUT 2: THREE-TIER ZIG-ZAG TOWER ASCENT (Bottom L->R, Mid R->L, Top L->R to Sky Door)
    // ========================================================================
    mainMechanic = 'Three-Tier Zig-Zag Tower + Dual Bounce Elevators + Oscillating Saw';
    twistDescription = 'Climb three full tiers: cross the bottom floor split to the right bounce pad, cross the middle saw deck R->L to the left bounce pad, and sprint the top skywalk to the exit!';
    spawn = { x: 42, y: 284 };
    doorX = 566;
    doorY = 66;
    requiredSymbols = 2;
    fragment = { x: 318, y: 176 };

    const l2Widths = [48, 126, 66, 148, 56, 94, 114, 72, 138];
    const t3BW = l2Widths[(levelNumber * 7 + worldNum * 2) % l2Widths.length] + (sigA % 6);
    const gap2L = 22 + ((levelNumber * 3) % 8);
    const gap2R = 22 + ((worldNum * 9 + levelNumber) % 8);
    const maxT3BX = 486 - gap2R - t3BW;
    const minT3BX = 294 + gap2L;
    const rawT3BX = Math.round(376 - t3BW * 0.5 + sigB);
    const t3BX = Math.max(minT3BX, Math.min(maxT3BX, rawT3BX));
    const t3LW = t3BX - gap2L - 108;
    const t3RX = t3BX + t3BW + gap2R;
    const t3RW = 624 - t3RX;
    const t1SplitX = 200 + sigB;

    platforms.push(
      // Tier 1: Bottom (y = 308, L -> R)
      { id: `${id}_t1_l`, x: 16, y: 308, w: t1SplitX - 16, h: 52 },
      { id: `${id}_t1_split`, x: t1SplitX, y: 308, w: 56, h: 52, triggerX: t1SplitX - 24, chaosTargetX: t1SplitX, chaosTargetY: 380 },
      { id: `${id}_t1_r`, x: t1SplitX + 56, y: 308, w: 624 - (t1SplitX + 56), h: 52 },
      { id: `${id}_bounce_t1`, x: 562, y: 296, w: 48, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.42 },
      // Tier 2: Middle (y = 206, R -> L)
      { id: `${id}_t2_r`, x: 110, y: 206, w: 424, h: 14, surfaceType: 'ICE_SLIPPERY' },
      { id: `${id}_t2_l`, x: 16, y: 206, w: 94, h: 14 },
      { id: `${id}_bounce_t2`, x: 32, y: 194, w: 48, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.42 },
      // Tier 3: Top (y = 104, L -> R)
      { id: `${id}_t3_l`, x: 108, y: 104, w: t3LW, h: 14 },
      { id: `${id}_t3_bridge`, x: t3BX, y: 104, w: t3BW, h: 14, crumbleAfterTouch: true, crumbleDelay: fairCrumbleDelay(t3BW) },
      { id: `${id}_t3_r`, x: t3RX, y: 104, w: t3RW, h: 14 }
    );

    switches.push(
      { id: `${id}_sw_t2`, x: 180, y: 196, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_t3`, x: 248, y: 94, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );
    requiredSymbols = 2;

    hazards.push(
      { id: `${id}_saw_t2`, x: 320, y: 180, w: 26, h: 26, type: 'SAW_GEAR', moveAxis: 'x', moveRange: 55, moveSpeed: Number((2.3 + difficulty * 0.6).toFixed(2)) },
      { id: `${id}_pop_t3`, x: Math.max(t3RX + 14, 502), y: 92, w: 28, h: 12, type: 'POPUP_SPIKES', triggerDistance: 44, telegraphDuration: reactionTelegraph },
      { id: `${id}_t1_lunge`, x: 360, y: 296, w: 26, h: 12, type: 'STATIC_SPIKES', triggerX: 290, dashTargetX: 318, dashSpeed: 265 }
    );
  } else if (layoutType === 3) {
    // ========================================================================
    // LAYOUT 3: CENTER-OUTWARD TWIN-WING SCAVENGER HUB
    // ========================================================================
    mainMechanic = 'Center Spawn Hub + Left & Right Wing Challenges + Top Sanctuary Door';
    twistDescription = 'Spawn in the center plaza: conquer the Left Wing ceiling slam for Switch #1, conquer the Right Wing snapping bridge for Switch #2, then bounce up to the top exit!';
    spawn = { x: 262, y: 256 };
    doorX = 306;
    doorY = 80;
    requiredSymbols = 2;
    fragment = { x: 320, y: 164 };

    const l3Widths = [50, 96, 64, 108, 46, 78, 90, 56, 102];
    const lStepW = l3Widths[(levelNumber * 3 + worldNum * 5) % l3Widths.length] + (sigA % 5);
    const gap3L = 20 + ((levelNumber * 3) % 8);
    const lStepX = 254 - gap3L - lStepW;
    const lWingW = Math.max(84, lStepX - 22 - 16);
    const rStepW = 68 + ((levelNumber * 5) % 12);
    const rStepX = 416; // Center hub ends at 378 -> 38px gap so vertical saw at x=386 fits strictly inside!

    platforms.push(
      // Center Hub (spawn safely left of bounce pad!)
      { id: `${id}_hub`, x: 254, y: 280, w: 124, h: 80 },
      { id: `${id}_hub_bounce`, x: 312, y: 268, w: 48, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.54 },
      // Left Wing
      { id: `${id}_l_step`, x: lStepX, y: 244, w: lStepW, h: 15, fallOnTouch: true, crumbleDelay: fairCrumbleDelay(lStepW) },
      { id: `${id}_l_wing`, x: 16, y: 218, w: lWingW, h: 142 },
      { id: `${id}_l_crush`, x: 44, y: 24, w: 62, h: 34, crushProximityX: 88, crushTargetY: 184, crushSpeed: Math.round(330 + difficulty * 45) },
      // Right Wing
      { id: `${id}_r_step`, x: rStepX, y: 244, w: rStepW, h: 15, triggerX: 374, chaosTargetX: 428, chaosTargetY: 234 },
      { id: `${id}_r_wing`, x: 510, y: 218, w: 114, h: 142 },
      // Top Center Sanctuary
      { id: `${id}_top_hub`, x: 248, y: 118, w: 144, h: 16 }
    );

    const rightSwitchX3 = worldNum >= 6 && stageInWorld % 2 === 0 ? 544 : 556;
    switches.push(
      { id: `${id}_sw_left`, x: 52, y: 208, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_right`, x: rightSwitchX3, y: 208, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      { id: `${id}_r_pop`, x: 512, y: 206, w: 22, h: 12, type: 'POPUP_SPIKES', triggerDistance: 44, telegraphDuration: reactionTelegraph }
    );
    if (worldNum % 2 === 0) {
      hazards.push({
        id: `${id}_saw_gap`,
        x: 386,
        y: 220,
        w: 22,
        h: 22,
        type: 'SAW_GEAR',
        moveAxis: 'y',
        moveRange: 24,
        moveSpeed: Number((2.2 + difficulty * 0.4).toFixed(2)),
      });
    }
    if (worldNum >= 6 && stageInWorld % 2 === 0) {
      hazards.push({
        id: `${id}_r_trident`,
        x: 626,
        y: 194,
        w: 50,
        h: 16,
        type: 'WALL_TRIDENT',
        triggerX: 526,
        dashTargetX: 576,
        dashSpeed: Math.round(280 + difficulty * 30),
      });
    }
  } else if (layoutType === 4) {
    // ========================================================================
    // LAYOUT 4: TWIN TROLL DECOY DOORS & UPPER CATWALK ESCAPE
    // ========================================================================
    mainMechanic = 'Two Lethal Troll Decoy Doors + Upper Saw Catwalk + Runaway True Door';
    twistDescription = 'Both golden doors on the lower floor are lethal troll decoys! Grab Switch #1 on the bottom floor, bounce up to the high catwalk for Switch #2, and enter the upper-left exit!';
    spawn = { x: 42, y: 268 };
    doorX = 52;
    doorY = 92;
    requiredSymbols = 2;
    fragment = { x: 320, y: 98 };

    fakeDoors.push(
      { id: `${id}_troll_1`, x: 316, y: 252, w: 28, h: 38, vanishMessage: 'TROLL DOOR!', lethalOnTouch: true },
      { id: `${id}_troll_2`, x: 514, y: 252, w: 28, h: 38, vanishMessage: 'TROLL DOOR!', lethalOnTouch: true }
    );

    const botSplitX = 160 + sigA;
    const catMW = 92 + ((levelNumber * 11 + worldNum * 5) % 60); // 92..151px varied width
    const catMX = Math.max(218, Math.min(352, Math.round(290 - catMW * 0.5 + sigB)));
    const catLW = catMX - (22 + (levelNumber % 8)) - 16;
    const catRX = catMX + catMW + (22 + ((levelNumber * 3) % 8));
    const catRW = Math.max(120, 570 - catRX);

    platforms.push(
      // Lower Floor with floor split + 2 troll doors
      { id: `${id}_bot_l`, x: 16, y: 290, w: botSplitX - 16, h: 70 },
      { id: `${id}_bot_split`, x: botSplitX, y: 290, w: 58, h: 70, triggerX: botSplitX - 24, chaosTargetX: botSplitX, chaosTargetY: 380 },
      { id: `${id}_bot_r`, x: botSplitX + 58, y: 290, w: 624 - (botSplitX + 58), h: 70 },
      { id: `${id}_bounce_up`, x: 562, y: 278, w: 48, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.48 },
      // Upper Catwalk (R -> L)
      { id: `${id}_cat_r`, x: catRX, y: 150, w: catRW, h: 15 },
      { id: `${id}_cat_m`, x: catMX, y: 140, w: catMW, h: 15, becomesDangerousOnTouch: true },
      { id: `${id}_cat_l`, x: 16, y: 130, w: catLW, h: 16 }
    );

    switches.push(
      { id: `${id}_sw_bot`, x: 428, y: 280, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_top`, x: catMX + Math.floor(catMW * 0.4), y: 130, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      worldNum % 2 === 0
        ? {
            id: `${id}_saw_cat_chase`,
            x: 580,
            y: 120,
            w: 26,
            h: 26,
            type: 'CHASING_SAW_BLADE',
            chaseMode: 'RAIL_X',
            hiddenUntilTrigger: true,
            triggerX: 472,
            chaseMinX: 164,
            chaseMaxX: 580,
            chaseSpeed: Math.round(114 + difficulty * 18),
            chaseAccel: 350,
          }
        : { id: `${id}_saw_cat`, x: 456, y: 124, w: 26, h: 26, type: 'SAW_GEAR', moveAxis: 'x', moveRange: 44, moveSpeed: 2.5 },
      { id: `${id}_saw_bot`, x: 252, y: 264, w: 26, h: 26, type: 'SAW_GEAR', moveAxis: 'x', moveRange: 38, moveSpeed: 2.3 + difficulty * 0.25 },
      { id: `${id}_pop_top`, x: 128, y: 118, w: 28, h: 12, type: 'POPUP_SPIKES', triggerDistance: 44, telegraphDuration: reactionTelegraph }
    );
    if (worldNum >= 2 && stageInWorld % 2 === 0) {
      hazards.push({
        id: `${id}_cat_wall_blade`,
        x: -26,
        y: 102,
        w: 24,
        h: 24,
        type: 'WALL_BLADE_EMERGE',
        triggerX: 252,
        dashTargetX: 560,
        dashSpeed: Math.round(175 + difficulty * 28),
      });
    }
  } else if (layoutType === 5) {
    // ========================================================================
    // LAYOUT 5: REVERSE RIGHT-TO-LEFT SPIKE WALL CHASE + UPPER BALCONY SPRINT
    // ========================================================================
    mainMechanic = 'Right-Side Spawn + Leftward Chasing Spike Wall + Upper Balcony Return';
    twistDescription = 'Surprise! You start on the bottom-right as a spike wall charges LEFT! Sprint R->L across dropping bridges to the left bounce pad, then cross the upper balcony L->R to the exit!';
    spawn = { x: 556, y: 268 };
    doorX = 520;
    doorY = 92;
    requiredSymbols = 2;
    dodgesOnceTo = { x: 572, y: 92 };
    dodgeSpeed = Math.round(355 + difficulty * 45);
    fragment = { x: 318, y: 96 };

    const l5Pairs: ReadonlyArray<readonly [number, number]> = [
      [54, 132], [116, 52], [68, 96], [104, 148], [48, 76],
      [124, 62], [82, 118], [58, 140], [110, 84],
    ];
    const [baseLow5, baseUp5] = l5Pairs[(levelNumber * 3 + worldNum) % l5Pairs.length];
    const wLow5 = baseLow5 + (sigB % 5);
    const wUp5 = baseUp5 + (sigA % 7);
    const balcLX = 108;
    const balcMX = Math.max(288, Math.min(486 - wUp5 - 24, Math.round(366 - wUp5 * 0.5 + (sigB % 9))));
    const balcLW = balcMX - 22 - balcLX;
    const balcRX = balcMX + wUp5 + 22;
    const balcRW = 624 - balcRX;
    const revB1X = 432 - 22 - wLow5;
    const revB2X = Math.max(194, revB1X - 114);
    const revB2W = revB1X - 22 - revB2X;

    platforms.push(
      // Lower Deck (Run R -> L)
      { id: `${id}_rev_r`, x: 432, y: 290, w: 192, h: 70 },
      { id: `${id}_rev_b1`, x: revB1X, y: 274, w: wLow5, h: 15, fallOnTouch: true, crumbleDelay: fairCrumbleDelay(wLow5) },
      { id: `${id}_rev_b2`, x: revB2X, y: 262, w: revB2W, h: 15, becomesDangerousOnTouch: true },
      { id: `${id}_rev_l`, x: 16, y: 260, w: Math.max(152, revB2X - 24 - 16), h: 100 },
      { id: `${id}_rev_bounce`, x: 34, y: 248, w: 50, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.48 },
      // Upper Balcony (Run L -> R)
      { id: `${id}_balc_l`, x: balcLX, y: 130, w: balcLW, h: 16 },
      { id: `${id}_balc_m`, x: balcMX, y: 130, w: wUp5, h: 15, crumbleAfterTouch: true, crumbleDelay: fairCrumbleDelay(wUp5) },
      { id: `${id}_balc_r`, x: balcRX, y: 130, w: balcRW, h: 16 }
    );

    switches.push(
      { id: `${id}_sw_rev_1`, x: 114, y: 250, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_rev_2`, x: 240, y: 120, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      worldNum % 2 === 0
        ? {
            id: `${id}_left_mega_blade`,
            x: 586,
            y: 256,
            w: 34,
            h: 34,
            type: 'CHASING_SAW_BLADE',
            chaseMode: 'RAIL_X',
            hiddenUntilTrigger: true,
            triggerX: 506,
            chaseMinX: 174,
            chaseMaxX: 586,
            chaseSpeed: Math.round(110 + difficulty * 20),
            chaseAccel: 370,
          }
        : {
            id: `${id}_left_wall`,
            x: 604,
            y: 160,
            w: 18,
            h: 190,
            type: 'CHASING_SPIKE_WALL',
            triggerX: 512,
            dashTargetX: 168,
            dashSpeed: Math.round(106 + difficulty * 20),
          },
      { id: `${id}_balc_ceil`, x: 472, y: 24, w: 44, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 42, telegraphDuration: reactionTelegraph, fallSpeed: Math.round(375 + difficulty * 45) },
      { id: `${id}_balc_lunge`, x: 586, y: 118, w: 26, h: 12, type: 'STATIC_SPIKES', triggerOnDoorOpen: true, dashTargetX: 468, dashSpeed: Math.round(310 + difficulty * 30) }
    );
  } else if (layoutType === 6) {
    // ========================================================================
    // LAYOUT 6: PINCH CORRIDOR (CEILING SLAM + RISING PILLAR) & MATERIALIZING STAIRCASE
    // ========================================================================
    mainMechanic = 'Ceiling Slam + Rising Floor Pillar + Switch-Materialized Sky Staircase';
    twistDescription = 'Run the lower pinch gauntlet to hit Switch #1 on the far right—materializing a golden staircase in the center of the room that leads up to Switch #2 and the top exit!';
    spawn = { x: 44, y: 268 };
    doorX = 48;
    doorY = 82;
    requiredSymbols = 2;
    fragment = { x: 318, y: 144 };

    const slamX = 158 + sigA;
    const pillarX = 334 + sigB;
    const matW1 = 72 + ((levelNumber * 7) % 20);
    const matW2 = 76 + ((levelNumber * 5) % 24);
    const matW3 = 82 + ((levelNumber * 3) % 22);

    platforms.push(
      { id: `${id}_pinch_fl`, x: 16, y: 290, w: 608, h: 70 },
      { id: `${id}_slam_down`, x: slamX, y: 24, w: 66, h: 36, crushProximityX: slamX - 24, crushTargetY: 254, crushSpeed: Math.round(335 + difficulty * 45) },
      { id: `${id}_pillar_up`, x: pillarX, y: 292, w: 66, h: 68, crushProximityX: pillarX - 26, crushTargetY: 170, crushSpeed: Math.round(340 + difficulty * 45) },
      // Materializing Return Staircase (R -> L ascending)
      { id: `${id}_mat_1`, x: 446 + (sigB % 6), y: 222, w: matW1, h: 14, visibility: 'APPEAR_ON_TRIGGER' },
      { id: `${id}_mat_2`, x: 312 + (sigA % 6), y: 174, w: matW2, h: 14, visibility: 'APPEAR_ON_TRIGGER' },
      { id: `${id}_mat_3`, x: 176, y: 136, w: matW3, h: 14, visibility: 'APPEAR_ON_TRIGGER' },
      { id: `${id}_top_exit_ledge`, x: 16, y: 120, w: 136, h: 16 }
    );

    // Anchor tile on far right materializes the staircase AND Switch #1 counts for door
    const swRightX6 = worldNum >= 5 && worldNum % 2 === 1 ? 528 : 548;
    switches.push(
      { id: `${id}_sw_right`, x: swRightX6, y: 280, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_stair`, x: 204, y: 126, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      { id: `${id}_pop_right`, x: 484, y: 278, w: 30, h: 12, type: 'POPUP_SPIKES', triggerDistance: 46, telegraphDuration: reactionTelegraph }
    );
    if (worldNum % 2 === 1) {
      hazards.push({
        id: `${id}_pinch_blade`,
        x: 20,
        y: 262,
        w: 28,
        h: 28,
        type: 'CHASING_SAW_BLADE',
        chaseMode: 'RAIL_X',
        hiddenUntilTrigger: true,
        triggerX: 122,
        chaseMinX: 20,
        chaseMaxX: 468,
        chaseSpeed: Math.round(112 + difficulty * 20),
        chaseAccel: 360,
      });
    } else if (worldNum >= 2) {
      hazards.push({
        id: `${id}_pinch_wall_blade`,
        x: 628,
        y: 262,
        w: 24,
        h: 24,
        type: 'WALL_BLADE_EMERGE',
        triggerX: 305,
        dashTargetX: 70,
        dashSpeed: Math.round(176 + difficulty * 32),
      });
    }
    if (worldNum >= 5 && worldNum % 2 === 1) {
      hazards.push({
        id: `${id}_pinch_trident`,
        x: 626,
        y: 266,
        w: 52,
        h: 16,
        type: 'WALL_TRIDENT',
        triggerX: 492,
        dashTargetX: 574,
        dashSpeed: Math.round(285 + difficulty * 30),
      });
    }

    chaosEvents.push({
      id: `${id}_ev_stairs`,
      triggerType: 'X_THRESHOLD',
      threshold: 515,
      warningText: '',
      effectType: 'SPAWN_SAFETY_BRIDGE',
    });
  } else if (layoutType === 7) {
    // ========================================================================
    // LAYOUT 7: FIVE-ISLAND SKY HOPPER & PORTAL ELEVATOR (Includes Levels 12 & 98!)
    // ========================================================================
    mainMechanic = 'Five Suspended Trap Islands + Portal Warp + Skybridge Saw Gauntlet';
    twistDescription = 'Hop across five treacherous islands above a crimson spike pit, take the far-right portal up to the high skybridge, and dodge the vertical saw to reach the exit!';
    spawn = { x: 42, y: 238 };
    doorX = 564;
    doorY = 80;
    requiredSymbols = 2;
    fragment = { x: 318, y: 84 };

    teleportPads.push({
      id: `${id}_tp_isl`,
      x: 568,
      y: 214,
      w: 24,
      h: 14,
      targetX: 60,
      targetY: 94,
    });

    const l7Widths = [48, 128, 68, 144, 58, 96, 118, 80, 136];
    const skyMW7 = l7Widths[(levelNumber * 7 + worldNum * 3) % l7Widths.length] + (sigA % 5);
    // Open left gap 48..57px so the centered vertical saw never intersects sky_l or sky_m!
    const gap7L = 48 + ((levelNumber * 5 + worldNum) % 10);
    const gap7R = 24 + ((worldNum * 7 + levelNumber) % 10);
    const minSkyMX7 = 36 + 116 + gap7L;
    const maxSkyMX7 = 468 - gap7R - skyMW7;
    const skyMX7 = Math.max(minSkyMX7, Math.min(maxSkyMX7, Math.round(334 - skyMW7 * 0.5 + (sigB % 10))));
    const skyLW7 = skyMX7 - gap7L - 36;
    const skyRX7 = skyMX7 + skyMW7 + gap7R;
    const skyRW7 = 624 - skyRX7;
    const sawX7 = skyMX7 - Math.floor(gap7L / 2) - 11;

    platforms.push(
      // Lower 5 Islands over full-width spike pit
      { id: `${id}_isl_1`, x: 16, y: 260, w: 102, h: 100 },
      { id: `${id}_isl_2`, x: 142, y: 244, w: 72 + (sigB % 6), h: 15, triggerX: 108, chaosTargetX: 160, chaosTargetY: 236 },
      { id: `${id}_isl_3`, x: 248, y: 228, w: 88, h: 15 },
      { id: `${id}_isl_4`, x: 364, y: 236, w: 80, h: 15, becomesDangerousOnTouch: true },
      { id: `${id}_isl_5`, x: 472, y: 228, w: 152, h: 132 },
      // Upper Skybridge
      { id: `${id}_sky_l`, x: 36, y: 122, w: skyLW7, h: 15 },
      { id: `${id}_sky_m`, x: skyMX7, y: 122, w: skyMW7, h: 15, crumbleAfterTouch: true, crumbleDelay: fairCrumbleDelay(skyMW7) },
      { id: `${id}_sky_r`, x: skyRX7, y: 118, w: skyRW7, h: 16 }
    );

    switches.push(
      { id: `${id}_sw_isl`, x: 278, y: 218, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_sky`, x: Math.max(skyRX7 + 16, 476), y: 108, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      { id: `${id}_pit_all`, x: 122, y: 348, w: 344, h: 12, type: 'STATIC_SPIKES' },
      { id: `${id}_saw_vert`, x: sawX7, y: 100, w: 22, h: 22, type: 'SAW_GEAR', moveAxis: 'y', moveRange: 24, moveSpeed: Number((2.3 + difficulty * 0.4).toFixed(2)) },
      { id: `${id}_lunge_sky`, x: 540, y: 106, w: 24, h: 12, type: 'STATIC_SPIKES', triggerX: 486, dashTargetX: 510, dashSpeed: 285 }
    );
  } else if (layoutType === 8) {
    // ========================================================================
    // LAYOUT 8: DOUBLE-DECK ICE RICOCHET & MOVING SHUTTLE VAULT
    // ========================================================================
    mainMechanic = 'Two-Deck Slippery Ice Vault + Patrolling Key + Moving Sky Shuttle';
    twistDescription = 'Control your momentum across the lower ice deck to catch Patrolling Key #1, bounce up to the upper ice deck for Switch #2, and ride the moving shuttle to the exit!';
    spawn = { x: 42, y: 268 };
    doorX = 562;
    doorY = 76;
    requiredSymbols = 2;
    fragment = { x: 180, y: 92 };

    const iceStartW = 116 + sigA;
    const iceBotX = iceStartW + 34;
    const iceBotW = 438 - iceBotX;
    const topLeftIceW = 294 + (sigB % 18);

    platforms.push(
      // Lower Ice Deck (L -> R)
      { id: `${id}_ice_start`, x: 16, y: 290, w: iceStartW, h: 70 },
      { id: `${id}_ice_bot`, x: iceBotX, y: 282, w: iceBotW, h: 16, surfaceType: 'ICE_SLIPPERY' },
      { id: `${id}_ice_end`, x: 454, y: 282, w: 170, h: 78 },
      { id: `${id}_ice_bounce`, x: 460, y: 270, w: 48, h: 12, surfaceType: 'BOUNCE_PAD', bounceMultiplier: 1.48 },
      // Upper Ice Deck (Unobstructed bounce shaft x=454..520 straight onto shuttle & upper ice!)
      { id: `${id}_ice_top_l`, x: 16, y: 146, w: topLeftIceW, h: 15, surfaceType: 'ICE_SLIPPERY' },
      { id: `${id}_shuttle_top`, x: 368, y: 132, w: 80 + (sigA % 10), h: 14, moveAxis: 'x', moveRange: 38, moveSpeed: 2.2 },
      { id: `${id}_top_door_plat`, x: 522, y: 114, w: 102, h: 16 }
    );

    const swTopLX8 = worldNum >= 4 && worldNum % 2 === 0 ? 96 : 64;
    switches.push(
      { id: `${id}_key_bot`, x: 310, y: 272, w: 26, h: 10, type: 'MOVING_KEY', patrolRangeX: 60, patrolSpeed: 2.5, countsForDoor: true },
      { id: `${id}_sw_top_l`, x: swTopLX8, y: 136, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      { id: `${id}_ice_pop`, x: 418, y: 270, w: 30, h: 12, type: 'POPUP_SPIKES', triggerDistance: 46, telegraphDuration: reactionTelegraph },
      { id: `${id}_ice_ceil`, x: 184, y: 24, w: 48, h: 14, type: 'FALLING_CEILING_SPIKE', triggerDistance: 44, telegraphDuration: reactionTelegraph, fallSpeed: Math.round(375 + difficulty * 45) },
      {
        id: `${id}_ice_chaser`,
        x: 20,
        y: 256,
        w: 26,
        h: 26,
        type: 'CHASING_SAW_BLADE',
        chaseMode: 'RAIL_X',
        hiddenUntilTrigger: true,
        triggerX: Math.max(144, iceBotX - 8),
        chaseMinX: 20,
        chaseMaxX: 432,
        chaseSpeed: Math.round(108 + difficulty * 20),
        chaseAccel: 340,
      }
    );
    if (worldNum >= 4 && worldNum % 2 === 0) {
      hazards.push({
        id: `${id}_ice_trident`,
        x: -54,
        y: 122,
        w: 54,
        h: 16,
        type: 'WALL_TRIDENT',
        triggerX: 162,
        dashTargetX: 16,
        dashSpeed: Math.round(285 + difficulty * 28),
      });
    }
  } else {
    // ========================================================================
    // LAYOUT 9: GRANDMASTER THREE-SWITCH LABYRINTH (Chasing Wall + Teleport + Troll Door + Runaway Exit)
    // ========================================================================
    mainMechanic = 'Three-Switch Grandmaster Labyrinth: Chasing Wall + Teleport + Ceiling Slam + Runaway Door';
    twistDescription = 'Outrun the lower spike wall to Switch #1 and the Teleport Pad, cross the upper labyrinth collecting Switch #2 and #3 while avoiding the troll door, and catch the runaway exit!';
    spawn = { x: 46, y: 268 };
    doorX = 514;
    doorY = 90;
    requiredSymbols = 2;
    dodgesOnceTo = { x: 572, y: 90 };
    dodgeSpeed = Math.round(360 + difficulty * 50);
    fragment = { x: 318, y: 88 };

    fakeDoors.push({
      id: `${id}_gm_troll`,
      x: 492,
      y: 252,
      w: 28,
      h: 38,
      vanishMessage: 'TROLL DOOR!',
      lethalOnTouch: true,
    });

    teleportPads.push({
      id: `${id}_gm_tp`,
      x: 568,
      y: 276,
      w: 24,
      h: 14,
      targetX: 54,
      targetY: 96,
    });

    const gmSplitX = 158 + (sigA % 12);
    const gmBridgeW = 148 + ((levelNumber * 7) % 30);
    const gmCrushX = 282 + (sigB % 10);

    platforms.push(
      // Lower Chase Corridor
      { id: `${id}_gm_bot_1`, x: 16, y: 290, w: gmSplitX - 16, h: 70 },
      { id: `${id}_gm_split`, x: gmSplitX, y: 290, w: 56, h: 70, triggerX: gmSplitX - 24, chaosTargetX: gmSplitX, chaosTargetY: 380 },
      { id: `${id}_gm_bot_2`, x: gmSplitX + 56, y: 290, w: 624 - (gmSplitX + 56), h: 70 },
      // Upper Grandmaster Deck
      { id: `${id}_gm_top_1`, x: 16, y: 128, w: 196, h: 16 },
      { id: `${id}_gm_top_bridge`, x: 234, y: 128, w: gmBridgeW, h: 15 },
      { id: `${id}_gm_crush`, x: gmCrushX, y: 24, w: 60, h: 32, crushProximityX: gmCrushX - 28, crushTargetY: 96, crushSpeed: Math.round(340 + difficulty * 45) },
      { id: `${id}_gm_top_exit`, x: 420, y: 128, w: 204, h: 16 }
    );

    switches.push(
      { id: `${id}_sw_gm_1`, x: 356, y: 280, w: 26, h: 10, type: 'LATCH', countsForDoor: true },
      { id: `${id}_sw_gm_3`, x: 344, y: 118, w: 26, h: 10, type: 'LATCH', countsForDoor: true }
    );

    hazards.push(
      worldNum % 2 === 0
        ? {
            id: `${id}_gm_mega_blade`,
            x: 20,
            y: 256,
            w: 34,
            h: 34,
            type: 'CHASING_SAW_BLADE',
            chaseMode: 'RAIL_X',
            hiddenUntilTrigger: true,
            triggerX: 112,
            chaseMinX: 20,
            chaseMaxX: 454,
            chaseSpeed: Math.round(114 + difficulty * 20),
            chaseAccel: 380,
          }
        : {
            id: `${id}_gm_wall`,
            x: 16,
            y: 170,
            w: 18,
            h: 180,
            type: 'CHASING_SPIKE_WALL',
            triggerX: 104,
            dashTargetX: 430,
            dashSpeed: Math.round(108 + difficulty * 22),
          },
      { id: `${id}_gm_pop`, x: 454, y: 116, w: 28, h: 12, type: 'POPUP_SPIKES', triggerDistance: 44, telegraphDuration: reactionTelegraph }
    );
    if (worldNum >= 7) {
      hazards.push({
        id: `${id}_gm_homing_blade`,
        x: 564,
        y: 38,
        w: 22,
        h: 22,
        type: 'CHASING_SAW_BLADE',
        chaseMode: 'HOMING',
        triggerOnSwitchCount: 2,
        chaseSpeed: Math.round(80 + difficulty * 14),
        chaseAccel: 195,
      });
    }
  }

  return {
    id,
    number: levelNumber,
    worldId,
    title,
    mainMechanic,
    twistDescription,
    purpose: `World ${worldNum}-${stageInWorld} (${levelNumber}/100)`,
    ruleCardText: `${worldNum}-${stageInWorld}`,
    spawn,
    door: {
      x: doorX,
      y: doorY,
      w: 28,
      h: 38,
      requiredSymbols,
      startsOpen: requiredSymbols === 0,
      dodgesOnceTo,
      dodgeTriggerDistance: dodgesOnceTo ? 50 : undefined,
      dodgeSpeed,
    },
    fakeDoors: fakeDoors.length > 0 ? fakeDoors : undefined,
    teleportPads: teleportPads.length > 0 ? teleportPads : undefined,
    fragment,
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms,
    switches,
    gravityZones: [],
    hazards,
    chaosEvents,
  };
}

const GENERATED_LEVELS_11_TO_100: LevelDefinition[] = [];
for (let n = 11; n <= 100; n++) {
  GENERATED_LEVELS_11_TO_100.push(buildLevel11To100(n));
}

export const LEVELS: readonly LevelDefinition[] = [
  ...WORLD_1_HANDCRAFTED_LEVELS,
  ...GENERATED_LEVELS_11_TO_100,
];

export function getLevelById(id: string): LevelDefinition {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}

export function getWorldById(id: WorldId): WorldDefinition {
  return WORLDS.find((w) => w.id === id) ?? WORLDS[0];
}

export function getCharacterById(id: string): CharacterDefinition {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}
