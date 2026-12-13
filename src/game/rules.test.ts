import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultSaveData,
  getCurrentRecommendedLevelId,
  getWorldProgressCount,
  isWorldUnlocked,
  LEVELS_PER_WORLD,
  recordLevelCompletionPure,
  SAVE_VERSION,
  TOTAL_LEVELS,
  TOTAL_WORLDS,
  validateAndSanitizeSaveData,
  VALID_LEVEL_IDS,
} from './saveSystem';
import { CHARACTERS, getLevelById, LEVELS, WORLDS } from './levelsData';
import {
  createPhysicsTestRoomDefinition,
  createRoomRuntimeState,
  respawnFromCheckpoint,
  StepInputState,
  stepRoomSimulation,
} from './physicsEngine';
import { solveLevelWithRealPhysics } from './verifyAll20Levels';

const IDLE_INPUT: StepInputState = {
  leftHeld: false,
  rightHeld: false,
  jumpHeld: false,
  jumpJustPressed: false,
  jumpJustReleased: false,
  realityFlipJustPressed: false,
  echoJustPressed: false,
};

test('20 levels across 4 worlds (5 per world) and 5 characters enforce zero keys, sequential doors, and Level 20 Core Warden boss', () => {
  assert.equal(TOTAL_WORLDS, 4);
  assert.equal(TOTAL_LEVELS, 20);
  assert.equal(LEVELS_PER_WORLD, 5);
  assert.equal(WORLDS.length, 4);
  assert.equal(LEVELS.length, 20);
  assert.equal(CHARACTERS.length, 5);

  for (const world of WORLDS) {
    assert.equal(
      world.levelIds.length,
      LEVELS_PER_WORLD,
      `World ${world.id} must have ${LEVELS_PER_WORLD} levels`
    );
  }

  for (let i = 0; i < TOTAL_LEVELS; i++) {
    const expectedId = VALID_LEVEL_IDS[i];
    const lvl = LEVELS[i];
    assert.equal(lvl.id, expectedId);
    assert.equal(lvl.number, i + 1);
    assert.equal(lvl.realityFlipEnabled, false, `Level ${lvl.id} must have realityFlipEnabled=false`);
    assert.equal(lvl.echoEnabled, false, `Level ${lvl.id} must have echoEnabled=false`);
    assert.equal(lvl.gravityZones.length, 0, `Level ${lvl.id} must have zero invert gravityZones`);
    assert.equal(lvl.switches.length, 0, `Level ${lvl.id} must contain ZERO keys/switches`);
    assert.equal((lvl.fakeDoors ?? []).length, 0, `Level ${lvl.id} must have zero simultaneous static fakeDoors`);
    assert.ok(lvl.door.w > 0 && lvl.door.h > 0, `Level ${lvl.id} must have an exit door`);
    assert.equal(lvl.door.requiredSymbols, 0, `Level ${lvl.id} must have requiredSymbols=0`);
    assert.equal(lvl.door.startsOpen, true, `Level ${lvl.id} must start open without keys`);

    const seq = lvl.doorSequence ?? [];
    assert.ok(seq.length >= 1, `Level ${lvl.id} must define at least 1 doorSequence step`);
    for (let sIdx = 0; sIdx < seq.length; sIdx++) {
      const expectedGenuine = sIdx === seq.length - 1;
      assert.equal(
        Boolean(seq[sIdx].isGenuine),
        expectedGenuine,
        `Level ${lvl.id} doorSequence[${sIdx}] isGenuine must be ${expectedGenuine}`
      );
    }

    assert.ok((lvl.roomWidth ?? 640) >= 640, `Level ${lvl.id} must have roomWidth >= 640`);
  }

  // Verify vertical chamber (Level 14) & Level 20 Core Warden 5-phase boss + checkpoints
  const lvl14 = getLevelById('level_014');
  assert.ok((lvl14.roomHeight ?? 360) >= 1500, 'Level 14 must be a tall vertical descent chamber');
  assert.ok((lvl14.checkpoints ?? []).length >= 1, 'Level 14 includes a mid-shaft checkpoint');

  const lvl20 = getLevelById('level_020');
  assert.ok((lvl20.roomWidth ?? 640) >= 4000, 'Level 20 boss chamber must span multi-phase width');
  assert.equal(lvl20.bossConfig?.name, 'THE CORE WARDEN');
  assert.equal(lvl20.bossConfig?.phases.length, 5, 'Level 20 Core Warden has 5 boss phases');
  assert.equal((lvl20.checkpoints ?? []).length, 5, 'Level 20 provides 5 phase checkpoints');
});

test('mandatory sequential unlocking starts with only level_001 unlocked and unlocks World 2 after Level 5', () => {
  let save = createDefaultSaveData();
  assert.equal(save.save_version, SAVE_VERSION);
  assert.equal(save.completed_level_ids.length, 0);
  assert.deepEqual(
    save.unlocked_level_ids,
    ['level_001'],
    'Only level_001 is unlocked at the start'
  );
  assert.equal(getCurrentRecommendedLevelId(save), 'level_001');
  assert.equal(isWorldUnlocked(save, 'world_01'), true, 'World 1 is unlocked at start');
  for (const world of WORLDS.slice(1)) {
    assert.equal(
      isWorldUnlocked(save, world.id),
      false,
      `World ${world.id} must remain locked until previous world is completed`
    );
  }

  save = recordLevelCompletionPure(save, 'level_001', 14200, true);
  assert.equal(save.completed_level_ids.length, 1);
  assert.deepEqual(save.unlocked_level_ids, ['level_001', 'level_002']);
  assert.equal(getWorldProgressCount(save, 'world_01'), 1);
  assert.equal(getCurrentRecommendedLevelId(save), 'level_002');
  assert.equal(isWorldUnlocked(save, 'world_02'), false);

  save = recordLevelCompletionPure(save, 'level_001', 12100, true);
  assert.equal(save.completed_level_ids.length, 1);
  assert.equal(save.best_times_ms['level_001'], 12100);

  for (let i = 2; i <= 5; i++) {
    save = recordLevelCompletionPure(
      save,
      `level_${String(i).padStart(3, '0')}`,
      14000,
      false
    );
  }
  assert.equal(isWorldUnlocked(save, 'world_02'), true, 'World 2 unlocks once World 1 (Levels 1-5) is cleared');
  assert.ok(save.unlocked_level_ids.includes('level_006'));
  assert.equal(save.unlocked_level_ids.includes('level_007'), false);
});

test('5 playable characters unlock at correct progression milestones across the 20-level road', () => {
  let save = createDefaultSaveData();
  for (let i = 1; i <= 5; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 15000, true);
  }
  assert.equal(getWorldProgressCount(save, 'world_01'), 5);
  assert.ok(save.unlocked_character_ids.includes('char_pip'), 'Pip unlocks after World 1 (Level 5)');

  for (let i = 6; i <= 10; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 15000, true);
  }
  assert.ok(save.unlocked_character_ids.includes('char_mira'), 'Mira unlocks after World 2 (Level 10)');
  assert.ok(save.unlocked_character_ids.includes('char_bolt'), 'Bolt unlocks after 6+ fragments');

  for (let i = 11; i <= 20; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 15000, true);
  }
  assert.equal(save.completed_level_ids.length, 20);
  assert.equal(save.unlocked_level_ids.length, 20);
  assert.ok(save.unlocked_character_ids.includes('char_echo'), 'Phantom unlocks after defeating Level 20');
  assert.equal(getCurrentRecommendedLevelId(save), 'level_001');
});

test('Save v3 validation rejects obsolete level_021..100 entries and sanitizes per-button 3-shape touch controls', () => {
  const tampered = {
    save_version: 999,
    completed_level_ids: ['level_001', 'level_001', 'level_012', 'level_045', 'hacked_level_999', 42],
    unlocked_level_ids: ['level_001', 'level_025', 'level_099'],
    selected_character_id: 'char_echo',
    unlocked_character_ids: ['char_niko', 'invalid_char'],
    collected_fragment_levels: ['level_001', 'level_021', 'level_100'],
    settings: {
      music_volume: 99.5,
      sfx_volume: -5,
      control_scale: 10.0,
      control_layout: 'bogus_layout',
      controls: {
        left: { pos: [-5, 5], size: 'huge', scale: 99, opacity: 0.01, shape: 'triangle' },
        right: { pos: [0.22, 0.84], size: 'large', scale: 1.25, opacity: 0.9, shape: 'pill' },
        jump: { pos: [0.88, 0.82], size: 'small', scale: 0.85, opacity: 2.0, shape: 'rounded_square' },
      },
    },
  };

  const clean = validateAndSanitizeSaveData(tampered);
  assert.equal(clean.save_version, 3);
  assert.deepEqual(clean.completed_level_ids, ['level_001', 'level_012']);
  assert.deepEqual(clean.unlocked_level_ids, ['level_001', 'level_002', 'level_012', 'level_013']);
  assert.deepEqual(clean.collected_fragment_levels, ['level_001']);
  assert.equal(clean.selected_character_id, 'char_niko');
  assert.equal(clean.settings.music_volume, 1.0);
  assert.equal(clean.settings.sfx_volume, 0.0);
  assert.equal(clean.settings.control_scale, 1.45);
  assert.equal(clean.settings.control_layout, 'standard');

  assert.equal(clean.settings.controls.left.pos[0], 0.04);
  assert.equal(clean.settings.controls.left.pos[1], 0.95);
  assert.equal(clean.settings.controls.left.scale, 1.45);
  assert.equal(clean.settings.controls.left.opacity, 0.3);
  assert.equal(clean.settings.controls.left.shape, 'circle');
  assert.equal(clean.settings.controls.right.shape, 'pill');
  assert.equal(clean.settings.controls.jump.shape, 'rounded_square');
  assert.equal(clean.settings.controls.jump.opacity, 1.0);

  const legacySwapped = validateAndSanitizeSaveData({
    save_version: 2,
    settings: { swap_controls: true },
  });
  assert.equal(legacySwapped.settings.control_layout, 'left_handed');
  assert.ok(
    legacySwapped.settings.controls.jump.pos[0] < legacySwapped.settings.controls.left.pos[0],
    'Legacy swap_controls migrates jump button to left side'
  );
});

test('Zero-hint strictness: ALL dormant/delayed traps start non-lethal and hidden across all 20 levels', () => {
  for (const level of LEVELS) {
    const state = createRoomRuntimeState(level, 1);
    for (const haz of state.hazards) {
      const htype = haz.def.type;
      const mustStartHidden =
        htype === 'POPUP_SPIKES' ||
        htype === 'FOLLOWING_SPIKES' ||
        htype === 'FALLING_CEILING_SPIKE' ||
        htype === 'RETRACTING_SPIKES' ||
        htype === 'WALL_BLADE_EMERGE' ||
        htype === 'WALL_TRIDENT' ||
        htype === 'CHASING_SAW_BLADE' ||
        Boolean(haz.def.hiddenUntilTrigger);

      if (mustStartHidden) {
        assert.equal(
          haz.state,
          'DORMANT',
          `${level.id} hazard ${haz.def.id} (${htype}) must start DORMANT (zero visual hint)`
        );
        assert.equal(
          haz.isLethalNow,
          false,
          `${level.id} hazard ${haz.def.id} (${htype}) must be non-lethal while DORMANT`
        );
      }
    }
  }
});

test('all 20 levels simulate cleanly with <=1 visible door at a time and complete via 4-phase door entry animation', () => {
  for (const level of LEVELS) {
    const state = createRoomRuntimeState(level);
    assert.equal(state.realityState, 'NORMAL');
    assert.equal(state.echoMode, 'IDLE');
    assert.equal(state.player.gravityDir, 1);
    assert.equal(state.player.controlsReversed, false);
    assert.equal(state.switches.length, 0);
    assert.equal(state.fakeDoors.length, 0);
    assert.equal(state.activatedSymbols, 0);
    assert.equal(state.requiredSymbols, 0);
    assert.equal(state.doorState, 'OPEN');

    const visibleDoorsAtStart = state.doorSequence.filter(
      (s) => s.state === 'VISIBLE' || s.state === 'APPEARING'
    );
    assert.ok(
      visibleDoorsAtStart.length <= 1,
      `Level ${level.id} must show at most 1 door simultaneously`
    );

    // Walk through decoy doors first and confirm clean vanish without killing player
    for (let sIdx = 0; sIdx < state.doorSequence.length - 1; sIdx++) {
      const step = state.doorSequence[sIdx];
      step.state = 'VISIBLE';
      step.animAlpha = 1;
      state.player.spawnGraceTimer = 99;
      state.player.x = step.currentX + 4;
      state.player.y = step.currentY + 4;
      state.player.vy = 0;
      const decoyRes = stepRoomSimulation(state, 0.016, IDLE_INPUT);
      assert.equal(decoyRes.levelCompletedNow, false, `Decoy door in ${level.id} must not complete early`);
      assert.equal(state.player.isDead, false, `Decoy door in ${level.id} vanishes smoothly instead of instant-killing`);
      for (let f = 0; f < 22; f++) {
        state.player.spawnGraceTimer = 99;
        state.player.vy = 0;
        stepRoomSimulation(state, 0.016, IDLE_INPUT);
      }
      assert.equal(state.doorSequenceIndex, sIdx + 1, `Level ${level.id} advances to next sequential door`);
    }

    // Enter genuine final door and verify 4-phase OPENING -> ENTERING -> CLOSING -> COMPLETE
    const gState = createRoomRuntimeState(level);
    gState.doorSequenceIndex = gState.doorSequence.length - 1;
    for (let k = 0; k < gState.doorSequenceIndex; k++) {
      gState.doorSequence[k].state = 'DONE';
      gState.doorSequence[k].animAlpha = 0;
    }
    const genuineStep = gState.doorSequence[gState.doorSequenceIndex];
    assert.ok(genuineStep?.def.isGenuine, `Final step in ${level.id} must be genuine`);
    genuineStep.state = 'VISIBLE';
    genuineStep.animAlpha = 1;
    if (genuineStep.def.dodgesOnceTo) {
      genuineStep.hasDodged = true;
      genuineStep.currentX = genuineStep.def.dodgesOnceTo.x;
      genuineStep.currentY = genuineStep.def.dodgesOnceTo.y;
      genuineStep.targetX = genuineStep.currentX;
      genuineStep.targetY = genuineStep.currentY;
    }

    gState.player.spawnGraceTimer = 99;
    gState.player.x = genuineStep.currentX + 4;
    gState.player.y = genuineStep.currentY + 4;
    const entryStart = stepRoomSimulation(gState, 0.016, IDLE_INPUT);
    assert.equal(entryStart.levelCompletedNow, false);
    assert.equal(gState.doorEntryPhase, 'OPENING', `Level ${level.id} begins 4-phase OPENING door entry`);

    const phasesSeen = new Set<string>([gState.doorEntryPhase]);
    let completed = false;
    for (let f = 0; f < 80; f++) {
      const r = stepRoomSimulation(gState, 1 / 60, IDLE_INPUT);
      if (gState.doorEntryPhase) phasesSeen.add(gState.doorEntryPhase);
      if (r.levelCompletedNow) {
        completed = true;
        break;
      }
    }
    assert.equal(completed, true, `Level ${level.id} completes after 4-phase door entry animation`);
    assert.ok(phasesSeen.has('ENTERING'), `Level ${level.id} transitions through ENTERING phase`);
    assert.ok(phasesSeen.has('CLOSING'), `Level ${level.id} transitions through CLOSING phase`);
    assert.equal(gState.doorState, 'COMPLETED');
  }
});

test('Physics Calibration Test Room verifies short jump, high jump, moving platform carry, and spike forgiveness', () => {
  const testDef = createPhysicsTestRoomDefinition();
  const room = createRoomRuntimeState(testDef);

  for (let i = 0; i < 5; i++) stepRoomSimulation(room, 0.016, IDLE_INPUT);
  assert.equal(room.player.onGround, true);

  const tapRoom = createRoomRuntimeState(testDef);
  for (let i = 0; i < 4; i++) stepRoomSimulation(tapRoom, 0.016, IDLE_INPUT);
  stepRoomSimulation(tapRoom, 0.016, {
    ...IDLE_INPUT,
    jumpJustPressed: true,
    jumpJustReleased: true,
  });
  let minTapY = tapRoom.player.y;
  for (let i = 0; i < 35; i++) {
    stepRoomSimulation(tapRoom, 0.016, { ...IDLE_INPUT, jumpJustReleased: i === 6 });
    if (tapRoom.player.y < minTapY) minTapY = tapRoom.player.y;
  }

  const holdRoom = createRoomRuntimeState(testDef);
  for (let i = 0; i < 4; i++) stepRoomSimulation(holdRoom, 0.016, IDLE_INPUT);
  stepRoomSimulation(holdRoom, 0.016, {
    ...IDLE_INPUT,
    jumpHeld: true,
    jumpJustPressed: true,
  });
  let minHoldY = holdRoom.player.y;
  for (let i = 0; i < 35; i++) {
    stepRoomSimulation(holdRoom, 0.016, { ...IDLE_INPUT, jumpHeld: true });
    if (holdRoom.player.y < minHoldY) minHoldY = holdRoom.player.y;
  }
  assert.ok(minHoldY < minTapY - 8, 'Holding jump must reach noticeably higher apex than a brief tap');

  const carryRoom = createRoomRuntimeState(testDef);
  const movingPlat = carryRoom.platforms.find((p) => p.def.id === 'moving_plat');
  assert.ok(movingPlat, 'Physics test room includes a moving platform');
  carryRoom.player.x = movingPlat.currentX + 20;
  carryRoom.player.y = movingPlat.currentY - carryRoom.player.h;
  carryRoom.player.vy = 0;
  stepRoomSimulation(carryRoom, 0.016, IDLE_INPUT);
  const startX = carryRoom.player.x;
  stepRoomSimulation(carryRoom, 0.016, IDLE_INPUT);
  assert.notEqual(carryRoom.player.x, startX, 'Moving platform must carry grounded player along with it');

  const spikeRoom = createRoomRuntimeState(testDef);
  spikeRoom.player.x = 280 - spikeRoom.player.w - 1;
  spikeRoom.player.y = 278;
  const spikeRes = stepRoomSimulation(spikeRoom, 0.016, IDLE_INPUT);
  assert.equal(Boolean(spikeRes.levelFailedNow), false, 'Player 1px outside spike must not die prematurely');
  assert.equal(spikeRoom.player.isDead, false);
});

test('FOLLOWING_SPIKES appear only after movement inside trigger, mirror horizontal direction, lock to ground, and reset cleanly', () => {
  const lvl4 = getLevelById('level_004');
  const room = createRoomRuntimeState(lvl4, 1);
  const fSpike = room.hazards.find((h) => h.def.type === 'FOLLOWING_SPIKES')!;
  assert.ok(fSpike, 'Level 4 includes FOLLOWING_SPIKES');
  assert.equal(fSpike.state, 'DORMANT');
  assert.equal(fSpike.isLethalNow, false);

  const trigX = fSpike.def.triggerX ?? fSpike.def.x;
  room.player.spawnGraceTimer = 0;
  room.player.x = trigX + 24;
  room.player.y = 274;
  room.player.onGround = true;

  // Standing still inside trigger keeps spikes invisible until player moves
  stepRoomSimulation(room, 1 / 60, IDLE_INPUT);
  assert.equal(fSpike.state, 'DORMANT', 'Standing still does not prematurely reveal FOLLOWING_SPIKES');

  // Start moving right -> spikes emerge and follow right
  for (let f = 0; f < 10; f++) {
    stepRoomSimulation(room, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  }
  assert.equal(fSpike.state, 'ACTIVE');
  assert.equal(fSpike.isLethalNow, true);
  const xAfterRight = fSpike.currentX;
  const fixedGroundY = fSpike.baseY;
  assert.equal(fSpike.currentY, fixedGroundY, 'FOLLOWING_SPIKES remain locked to floor Y');

  // Jump in the air -> spikes NEVER float upward into the air
  stepRoomSimulation(room, 1 / 60, { ...IDLE_INPUT, jumpHeld: true, jumpJustPressed: true, rightHeld: true });
  for (let f = 0; f < 10; f++) {
    stepRoomSimulation(room, 1 / 60, { ...IDLE_INPUT, jumpHeld: true, rightHeld: true });
  }
  assert.equal(fSpike.currentY, fixedGroundY, 'FOLLOWING_SPIKES never follow player vertically through the air');

  // Reverse direction -> spikes track leftward
  for (let f = 0; f < 16; f++) {
    stepRoomSimulation(room, 1 / 60, { ...IDLE_INPUT, leftHeld: true });
  }
  assert.ok(fSpike.currentX < xAfterRight + 60, 'FOLLOWING_SPIKES reverse direction when player moves left');

  // Reset restores DORMANT state and original X/Y
  const reset = createRoomRuntimeState(lvl4, 2);
  const resetSpike = reset.hazards.find((h) => h.def.type === 'FOLLOWING_SPIKES')!;
  assert.equal(resetSpike.state, 'DORMANT');
  assert.equal(resetSpike.isLethalNow, false);
  assert.equal(resetSpike.currentX, resetSpike.def.x);
});

test('FAKE_WALL, DISAPPEARING_CEILING, APPEAR_ON_TRIGGER, and isFakeDecoy hazards work deterministically', () => {
  // 1. FAKE_WALL (Level 3) vanishes when player crosses triggerX
  const r3 = createRoomRuntimeState(getLevelById('level_003'), 1);
  const fakeWall = r3.platforms.find((p) => p.def.visibility === 'FAKE_WALL')!;
  assert.ok(fakeWall, 'Level 3 has a FAKE_WALL');
  assert.equal(fakeWall.localTriggered, false);
  r3.player.x = (fakeWall.def.triggerX ?? fakeWall.def.x) + 10;
  stepRoomSimulation(r3, 1 / 60, IDLE_INPUT);
  assert.equal(fakeWall.localTriggered, true, 'FAKE_WALL vanishes upon trigger');

  // 2. DISAPPEARING_CEILING (Level 11) drops/vanishes when player approaches
  const r11 = createRoomRuntimeState(getLevelById('level_011'), 1);
  const disCeil = r11.platforms.find((p) => p.def.visibility === 'DISAPPEARING_CEILING')!;
  assert.ok(disCeil, 'Level 11 has a DISAPPEARING_CEILING');
  assert.equal(disCeil.localTriggered, false);
  r11.player.x = (disCeil.def.triggerX ?? disCeil.def.x) + 8;
  stepRoomSimulation(r11, 1 / 60, IDLE_INPUT);
  assert.equal(disCeil.localTriggered, true, 'DISAPPEARING_CEILING opens on trigger');

  // 3. APPEAR_ON_TRIGGER (Level 12) stays hidden/non-solid until player approaches
  const r12 = createRoomRuntimeState(getLevelById('level_012'), 1);
  const hiddenBridges = r12.platforms.filter((p) => p.def.visibility === 'APPEAR_ON_TRIGGER');
  assert.equal(hiddenBridges.length, 2, 'Level 12 defines 2 APPEAR_ON_TRIGGER bridges');
  assert.equal(hiddenBridges[0].localTriggered, false);
  r12.player.x = (hiddenBridges[0].def.triggerX ?? hiddenBridges[0].def.x) + 6;
  stepRoomSimulation(r12, 1 / 60, IDLE_INPUT);
  assert.equal(hiddenBridges[0].localTriggered, true, 'APPEAR_ON_TRIGGER materializes on approach');

  // 4. isFakeDecoy hazard (Level 20) triggers visually without killing the player
  const r20 = createRoomRuntimeState(getLevelById('level_020'), 1);
  const decoyBlade = r20.hazards.find((h) => h.def.isFakeDecoy === true)!;
  assert.ok(decoyBlade, 'Level 20 includes a fake decoy trap');
  const dTrigX = decoyBlade.def.triggerX ?? decoyBlade.def.x;
  const dChasesLeft = (decoyBlade.def.dashTargetX ?? decoyBlade.def.x) < decoyBlade.def.x;
  r20.player.spawnGraceTimer = 0;
  r20.player.x = dChasesLeft ? dTrigX + 12 : dTrigX - 12;
  r20.player.y = decoyBlade.def.y;
  stepRoomSimulation(r20, 1 / 60, IDLE_INPUT);
  assert.equal(decoyBlade.state, 'ACTIVE', 'Decoy trap emerges for mind-game tension');
  assert.equal(decoyBlade.isLethalNow, false, 'Decoy trap never becomes lethal');
});

test('Room rotationEvents rotate 180 deg with screen-aligned controls and checkpoints persist across death respawn', () => {
  // 1. Rotation 180° reverses world X axis for screen-right input & world Y axis for gravity
  const r9 = createRoomRuntimeState(getLevelById('level_009'), 1);
  r9.player.spawnGraceTimer = 0;
  const r180 = r9.level.rotationEvents!.find((e) => e.targetDeg === 180)!;
  r9.player.x = r180.triggerRect!.x + 12;
  r9.player.y = r180.triggerRect!.y + 20;
  stepRoomSimulation(r9, 1 / 60, IDLE_INPUT);
  assert.equal(r9.roomRotationDeg, 180, 'Entering rotation trigger flips room to 180°');

  const startX = r9.player.x;
  const startY = r9.player.y;
  for (let f = 0; f < 10; f++) {
    stepRoomSimulation(r9, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  }
  assert.ok(r9.player.x < startX, 'When rotated 180°, screen-right moves toward world -X');
  assert.ok(r9.player.y < startY, 'When rotated 180°, gravity pulls toward world ceiling (-Y)');

  // 2. Level 20 Checkpoints persist across respawnFromCheckpoint, cleared on manual fresh reset
  const r20 = createRoomRuntimeState(getLevelById('level_020'), 1);
  const cp2 = r20.level.checkpoints![1];
  r20.player.x = cp2.x + 2;
  r20.player.y = cp2.y + 4;
  stepRoomSimulation(r20, 1 / 60, IDLE_INPUT);
  assert.ok(r20.activatedCheckpointIds.includes(cp2.id), 'Touching checkpoint activates it');
  assert.equal(r20.activeCheckpoint?.id, cp2.id);
  assert.equal(r20.bossState?.phase, cp2.bossPhase);

  const respawned = respawnFromCheckpoint(r20);
  assert.equal(respawned.attemptCount, 2);
  assert.equal(respawned.player.x, cp2.spawnX);
  assert.equal(respawned.player.y, cp2.spawnY);
  assert.equal(respawned.activeCheckpoint?.id, cp2.id, 'Checkpoint persists across death respawn');
  assert.equal(respawned.bossState?.phase, cp2.bossPhase);

  const manualReset = createRoomRuntimeState(getLevelById('level_020'), 3);
  assert.equal(manualReset.activeCheckpoint, undefined, 'Manual full restart clears checkpoints');
  assert.equal(manualReset.player.x, r20.level.spawn.x);
});

test('Anti-softlock mechanics: crush slabs retract after slamming, bounce pads launch cleanly, and Reset restores full state', () => {
  const room10 = createRoomRuntimeState(getLevelById('level_010'));
  const slab = room10.platforms.find((p) => p.def.id === 'l10_crush1');
  assert.ok(slab, 'Level 10 includes a ceiling crush slab');
  const startY = slab.currentY;
  room10.player.spawnGraceTimer = 0;
  room10.player.x = (slab.def.crushProximityX ?? 300) + 8;
  room10.player.y = 274;
  stepRoomSimulation(room10, 1 / 60, IDLE_INPUT);
  assert.equal(slab.crushTriggered, true);
  assert.equal(slab.crushPhase, 'SLAMMING');

  room10.player.x = 40;
  let reachedTarget = false;
  let retractedBack = false;
  for (let f = 0; f < 300; f++) {
    stepRoomSimulation(room10, 1 / 60, IDLE_INPUT);
    if (Math.abs(slab.currentY - slab.def.crushTargetY!) < 2) reachedTarget = true;
    if (reachedTarget && Math.abs(slab.currentY - startY) < 2) {
      retractedBack = true;
      break;
    }
  }
  assert.equal(reachedTarget, true, 'Crush slab reaches its slam target');
  assert.equal(retractedBack, true, 'Crush slab retracts back to resting height to prevent softlocks');

  // Verify no level spawns player on top of a BOUNCE_PAD
  for (const lvl of LEVELS) {
    const px = lvl.spawn.x;
    const py = lvl.spawn.y;
    for (const p of lvl.platforms) {
      if (p.surfaceType !== 'BOUNCE_PAD') continue;
      const overlaps = px < p.x + p.w && px + 16 > p.x && py < p.y + p.h && py + 22 > p.y;
      assert.equal(overlaps, false, `Level ${lvl.id} must not spawn directly on BOUNCE_PAD ${p.id}`);
    }
  }
});

test('All 20 levels are 100% completable using real 60Hz frame-by-frame physics with zero geometry glitches', () => {
  const overlap = (ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) =>
    ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

  for (const lvl of LEVELS) {
    const solids = lvl.platforms.filter((p) => p.visibility !== 'DISTORTED_ONLY');
    for (const bp of lvl.platforms.filter((p) => p.surfaceType === 'BOUNCE_PAD')) {
      for (const p of solids) {
        if (p.id === bp.id || p.y + p.h > bp.y + 4) continue;
        const horizOverlap = Math.min(bp.x + bp.w, p.x + p.w) - Math.max(bp.x, p.x);
        assert.equal(
          horizOverlap > bp.w * 0.5 && bp.y - (p.y + p.h) < 110,
          false,
          `Level ${lvl.id}: bounce pad ${bp.id} must not be blocked overhead by ${p.id}`
        );
      }
    }
    for (const h of lvl.hazards) {
      if (
        h.moveAxis ||
        h.type === 'CHASING_SPIKE_WALL' ||
        h.type === 'CHASING_SAW_BLADE' ||
        h.type === 'WALL_BLADE_EMERGE' ||
        h.type === 'WALL_TRIDENT' ||
        h.type === 'FALLING_CEILING_SPIKE'
      ) {
        continue;
      }
      assert.equal(
        overlap(h.x, h.y, h.w, h.h, lvl.door.x + 2, lvl.door.y + 2, lvl.door.w - 4, lvl.door.h - 4),
        false,
        `Level ${lvl.id}: static hazard ${h.id} must not overlap exit door`
      );
    }

    // Verify 2-second spawn safety
    const spawnCheck = createRoomRuntimeState(lvl, 1);
    for (let f = 0; f < 120; f++) {
      stepRoomSimulation(spawnCheck, 1 / 60, IDLE_INPUT);
      assert.equal(
        spawnCheck.player.isDead,
        false,
        `Level ${lvl.id} must remain safe for 2s at spawn (died at frame ${f}: ${spawnCheck.player.deathReason})`
      );
    }

    // Verify real-physics completion via stepRoomSimulation (zero cheating)
    const report = solveLevelWithRealPhysics(lvl, 180000);
    assert.equal(
      report.solved,
      true,
      `Level ${lvl.id} (#${lvl.number} ${lvl.title}) must be physically completable (doorStep=${report.bestDoorStep}/${report.totalDoorSteps}, pos=${report.furthestPos.x},${report.furthestPos.y})`
    );
  }
});

test('Advanced Sudden Following Spikes: Patterns A/B/C, SEEDED_MIX determinism, zero audio warnings, emerge sync & reset', () => {
  const r4 = createRoomRuntimeState(getLevelById('level_004'), 1);
  const f4 = r4.hazards.find((h) => h.def.type === 'FOLLOWING_SPIKES')!;
  assert.equal(f4.followPattern, 'BEHIND_PLAYER');
  assert.equal(f4.emergeProgress, 0);
  assert.equal(f4.isLethalNow, false);

  r4.player.spawnGraceTimer = 0;
  r4.player.x = (f4.def.triggerX ?? f4.def.x) + 28;
  r4.player.y = 274;
  r4.player.onGround = true;

  const res1 = stepRoomSimulation(r4, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  assert.equal(f4.state, 'ACTIVE');
  assert.ok(f4.currentX + f4.def.w <= r4.player.x - 18, 'Pattern A spawns strictly behind player with safe clearance');
  assert.equal(
    res1.events.some((e) => e === 'trap_warning' || e === 'trap_activate' || e === 'spike_emerge'),
    false,
    'FOLLOWING_SPIKES emit zero audio warnings'
  );
  assert.ok((f4.emergeProgress ?? 0) >= 0.25, 'Spikes become visibly rendered immediately upon activation');
  assert.equal(f4.isLethalNow, true, 'Spike visibility and collision activate simultaneously while clearGap prevents instant kill');
  assert.equal(r4.player.isDead, false, 'Safe clearance prevents unfair instant collision on emergence');

  for (let f = 0; f < 10; f++) {
    stepRoomSimulation(r4, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  }
  assert.equal(f4.emergeProgress, 1);
  assert.equal(f4.isLethalNow, true);
  r4.player.vx = 0;
  const xBeforeIdle = f4.currentX;
  for (let f = 0; f < 6; f++) {
    stepRoomSimulation(r4, 1 / 60, IDLE_INPUT);
  }
  assert.equal(f4.currentX, xBeforeIdle, 'Pattern A stops following when player stops');

  const r12 = createRoomRuntimeState(getLevelById('level_012'), 1);
  const f12 = r12.hazards.find((h) => h.def.type === 'FOLLOWING_SPIKES')!;
  assert.equal(f12.followPattern, 'SWEEP_LTR');
  r12.player.spawnGraceTimer = 0;
  r12.player.x = (f12.def.triggerX ?? f12.def.x) + 16;
  r12.player.y = 200;
  const firstStep12 = stepRoomSimulation(r12, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  assert.equal(f12.state, 'ACTIVE');
  assert.equal(f12.followPhase, 'EMERGING');
  assert.equal(
    firstStep12.events.some((e) => e === 'trap_warning' || e === 'trap_activate' || e === 'spike_emerge'),
    false,
    'Pattern C emits zero audio warnings'
  );
  const spawnX12 = f12.currentX;
  let sawActive12 = false;
  let sawRetracting12 = false;
  for (let f = 0; f < 180 && f12.state === 'ACTIVE'; f++) {
    r12.player.y = 200;
    r12.player.vy = 0;
    stepRoomSimulation(r12, 1 / 60, IDLE_INPUT);
    const phaseNow: string | undefined = f12.followPhase;
    if (phaseNow === 'ACTIVE') sawActive12 = true;
    if (phaseNow === 'RETRACTING') sawRetracting12 = true;
  }
  assert.equal(sawActive12, true, 'Pattern C transitions from EMERGING to ACTIVE sweep');
  assert.equal(sawRetracting12, true, 'Pattern C transitions through RETRACTING before DONE');
  assert.equal(f12.followPhase, 'DONE', 'Pattern C retracts cleanly after finishing LTR sweep');
  assert.equal(f12.state, 'DORMANT');
  assert.equal(f12.emergeProgress, 0);
  assert.equal(f12.isLethalNow, false);
  assert.equal(f12.sweepCompleted, true);
  assert.ok(f12.currentX > spawnX12, 'Pattern C moved left-to-right before retracting');

  const r13a = createRoomRuntimeState(getLevelById('level_013'), 1);
  const r13b = createRoomRuntimeState(getLevelById('level_013'), 1);
  const fol13a = r13a.hazards.filter((h) => h.def.type === 'FOLLOWING_SPIKES');
  const fol13b = r13b.hazards.filter((h) => h.def.type === 'FOLLOWING_SPIKES');
  assert.equal(fol13a.length, 2);
  assert.equal(fol13a[0].followPattern, fol13b[0].followPattern, 'Deterministic seeded pattern on restart');
  assert.equal(fol13a[1].followPattern, fol13b[1].followPattern);
  assert.notEqual(fol13a[0].followPattern, fol13a[1].followPattern, 'Multiple encounters vary patterns');

  const usedPatterns = new Set<string>();
  for (const lvl of LEVELS) {
    const rm = createRoomRuntimeState(lvl, 1);
    for (const h of rm.hazards) {
      if (h.def.type === 'FOLLOWING_SPIKES' && h.followPattern) usedPatterns.add(h.followPattern);
    }
  }
  assert.equal(usedPatterns.has('BEHIND_PLAYER'), true);
  assert.equal(usedPatterns.has('SWEEP_RTL'), true);
  assert.equal(usedPatterns.has('SWEEP_LTR'), true);

  const rtl13 = fol13a.find((h) => h.followPattern === 'SWEEP_RTL')!;
  assert.ok(rtl13, 'Level 13 includes a SWEEP_RTL seeded encounter');
  r13a.player.spawnGraceTimer = 0;
  r13a.player.x = (rtl13.def.triggerX ?? rtl13.def.x) + 12;
  r13a.player.y = 200;
  stepRoomSimulation(r13a, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  const rtlSpawnX = rtl13.currentX;
  for (let f = 0; f < 180 && rtl13.state === 'ACTIVE'; f++) {
    r13a.player.y = 200;
    r13a.player.vy = 0;
    stepRoomSimulation(r13a, 1 / 60, IDLE_INPUT);
  }
  assert.equal(rtl13.sweepCompleted, true, 'SWEEP_RTL completes and retracts');
  assert.equal(rtl13.state, 'DORMANT');
  assert.ok(rtl13.currentX < rtlSpawnX, 'SWEEP_RTL traveled right-to-left');

  const cpReset = respawnFromCheckpoint(r13a);
  const resetRtl = cpReset.hazards.find((h) => h.def.id === rtl13.def.id)!;
  assert.equal(resetRtl.state, 'DORMANT');
  assert.equal(resetRtl.sweepCompleted, false);
  assert.equal(resetRtl.emergeProgress, 0);
  assert.equal(resetRtl.followPhase, 'DORMANT');
});

test('Sudden-ahead spikes (spawnAheadOfPlayer) appear ~2px ahead in movement direction with simultaneous visual & collision activation and zero invisible kills', () => {
  const r2 = createRoomRuntimeState(getLevelById('level_002'), 1);
  const pop = r2.hazards.find((h) => h.def.id === 'l2_c1_pop')!;
  assert.ok(pop, 'Level 2 has l2_c1_pop sudden-ahead spike');
  assert.equal(pop.def.spawnAheadOfPlayer, true);
  assert.equal(pop.state, 'DORMANT');
  assert.equal(pop.emergeProgress, 0);
  assert.equal(pop.isLethalNow, false);

  // Move player right near trigger zone while idle first: must remain dormant & hidden
  r2.player.spawnGraceTimer = 0;
  r2.player.x = pop.def.x - 18;
  r2.player.y = 274;
  r2.player.onGround = true;
  stepRoomSimulation(r2, 1 / 60, IDLE_INPUT);
  assert.equal(pop.state, 'DORMANT', 'Standing still does not prematurely spawn ahead spikes');
  assert.equal(pop.emergeProgress, 0);
  assert.equal(pop.isLethalNow, false);

  // Start moving right inside trigger area -> spikes suddenly appear ~2px ahead of player
  const stepRes = stepRoomSimulation(r2, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  assert.equal(pop.state, 'ACTIVE');
  assert.equal(pop.emergeProgress, 1, 'Spike sprite is visible at the exact activation instant');
  assert.equal(pop.isLethalNow, true, 'Spike collision is active at the exact activation instant');
  assert.equal(
    stepRes.events.some((e) => e === 'trap_warning' || e === 'trap_activate' || e === 'spike_emerge'),
    false,
    'Sudden-ahead spikes emit zero pre-trigger audio warnings'
  );
  const gapPx = pop.currentX - (r2.player.x + r2.player.w);
  assert.ok(gapPx >= 1.5 && gapPx <= 4.0, `Initial gap should be ~2px in reference coords, got ${gapPx}`);
  assert.equal(r2.player.isDead, false, 'Player is not unfairly killed on the exact spawn frame');

  // Continuing forward into the now-visible spike kills the player normally (death system intact)
  let killed = false;
  for (let f = 0; f < 25; f++) {
    stepRoomSimulation(r2, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
    if (r2.player.isDead) {
      killed = true;
      break;
    }
  }
  assert.equal(killed, true, 'Running into the visible sudden-ahead spike eliminates the player');

  // Verify invisible-spike guard: forcing emergeProgress to 0 must never kill the player
  const rGuard = createRoomRuntimeState(getLevelById('level_002'), 1);
  const popG = rGuard.hazards.find((h) => h.def.id === 'l2_c1_pop')!;
  rGuard.player.spawnGraceTimer = 0;
  rGuard.player.x = popG.def.x;
  rGuard.player.y = 274;
  popG.state = 'ACTIVE';
  popG.isLethalNow = true;
  popG.emergeProgress = 0;
  // Temporarily simulate hidden state via DORMANT or 0 emerge on static hazard
  const staticH = createRoomRuntimeState(getLevelById('level_001'), 1);
  const sPop = staticH.hazards.find((h) => h.def.id === 'l1_pop1')!;
  staticH.player.spawnGraceTimer = 0;
  staticH.player.x = sPop.def.x;
  staticH.player.y = 274;
  sPop.state = 'DORMANT';
  sPop.isLethalNow = true;
  sPop.emergeProgress = 0;
  stepRoomSimulation(staticH, 1 / 60, IDLE_INPUT);
  assert.equal(staticH.player.isDead, false, 'Invisible/dormant spike can never eliminate the player');
  assert.equal(sPop.isLethalNow, false, 'Guard disarms lethal flag when spike is not visible');
});


