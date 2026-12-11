import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultSaveData,
  getCurrentRecommendedLevelId,
  getWorldProgressCount,
  isWorldUnlocked,
  LEVELS_PER_WORLD,
  recordLevelCompletionPure,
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
import { solveLevelWithRealPhysics } from './verifyAll100Levels';

const IDLE_INPUT: StepInputState = {
  leftHeld: false,
  rightHeld: false,
  jumpHeld: false,
  jumpJustPressed: false,
  jumpJustReleased: false,
  realityFlipJustPressed: false,
  echoJustPressed: false,
};

test('100 levels across 10 worlds (10 per world) and 5 characters are properly defined with zero Echo or Invert features', () => {
  assert.equal(WORLDS.length, TOTAL_WORLDS);
  assert.equal(LEVELS.length, TOTAL_LEVELS);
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
    assert.ok(lvl.door.w > 0 && lvl.door.h > 0, `Level ${lvl.id} must have an exit door`);
    assert.ok(lvl.door.requiredSymbols >= 2, `Level ${lvl.id} must have at least 2 checkpoint switches for extended multi-stage gameplay`);
  }
});

test('mandatory sequential unlocking starts with only level_001 unlocked and unlocks N+1 only upon completing level N', () => {
  let save = createDefaultSaveData();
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

  // Complete level_001 -> unlocks level_002 only
  save = recordLevelCompletionPure(save, 'level_001', 14200, true);
  assert.equal(save.completed_level_ids.length, 1);
  assert.deepEqual(save.unlocked_level_ids, ['level_001', 'level_002']);
  assert.equal(getWorldProgressCount(save, 'world_01'), 1);
  assert.equal(getCurrentRecommendedLevelId(save), 'level_002');
  assert.equal(isWorldUnlocked(save, 'world_02'), false);

  // Replay level_001 -> must still be 1/100 and not unlock level_003
  save = recordLevelCompletionPure(save, 'level_001', 12100, true);
  assert.equal(save.completed_level_ids.length, 1);
  assert.deepEqual(save.unlocked_level_ids, ['level_001', 'level_002']);
  assert.equal(save.best_times_ms['level_001'], 12100);

  // Complete levels 2..10 -> unlocks level_011 and World 2
  for (let i = 2; i <= 10; i++) {
    save = recordLevelCompletionPure(
      save,
      `level_${String(i).padStart(3, '0')}`,
      14000,
      false
    );
  }
  assert.equal(isWorldUnlocked(save, 'world_02'), true, 'World 2 unlocks once World 1 is cleared');
  assert.ok(save.unlocked_level_ids.includes('level_011'));
  assert.equal(save.unlocked_level_ids.includes('level_012'), false);
});

test('5 playable characters unlock at correct progression milestones across the 100-level road', () => {
  let save = createDefaultSaveData();
  for (let i = 1; i <= 10; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 15000, true);
  }
  assert.equal(getWorldProgressCount(save, 'world_01'), 10);
  assert.ok(save.unlocked_character_ids.includes('char_pip'), 'Pip unlocks after World 1 (Level 10)');

  for (let i = 11; i <= 30; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 15000, true);
  }
  assert.ok(save.unlocked_character_ids.includes('char_mira'), 'Mira unlocks at Level 30');
  assert.ok(save.unlocked_character_ids.includes('char_bolt'), 'Bolt unlocks after 20+ fragments');

  for (let i = 31; i <= 100; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 15000, true);
  }
  assert.equal(save.completed_level_ids.length, 100);
  assert.equal(save.unlocked_level_ids.length, 100);
  assert.ok(save.unlocked_character_ids.includes('char_echo'), 'Phantom unlocks at Level 100');
  assert.equal(getCurrentRecommendedLevelId(save), 'level_001');
});

test('save validation sanitizes malformed data, invalid IDs, and enforces sequential unlock integrity', () => {
  const tampered = {
    save_version: 999,
    completed_level_ids: ['level_001', 'level_001', 'level_045', 'hacked_level_999', 42],
    unlocked_level_ids: ['level_001', 'level_099'], // Cannot skip ahead without completing prior level!
    selected_character_id: 'char_echo', // Not unlocked yet!
    unlocked_character_ids: ['char_niko', 'invalid_char'],
    settings: {
      music_volume: 99.5,
      sfx_volume: -5,
      control_scale: 10.0,
    },
  };

  const clean = validateAndSanitizeSaveData(tampered);
  assert.deepEqual(clean.completed_level_ids, ['level_001', 'level_045']);
  assert.deepEqual(clean.unlocked_level_ids, ['level_001', 'level_002', 'level_045', 'level_046']);
  assert.equal(clean.selected_character_id, 'char_niko');
  assert.equal(clean.settings.music_volume, 1.0);
  assert.equal(clean.settings.sfx_volume, 0.0);
  assert.equal(clean.settings.control_scale, 1.35);
});

test('all 100 levels simulate cleanly with normal upright physics and complete when switches & exit door are reached', () => {
  for (const level of LEVELS) {
    const state = createRoomRuntimeState(level);
    assert.equal(state.realityState, 'NORMAL');
    assert.equal(state.echoMode, 'IDLE');
    assert.equal(state.player.gravityDir, 1);
    assert.equal(state.player.controlsReversed, false);

    const expectsInitiallyOpen = Boolean(level.door.startsOpen || level.door.requiredSymbols <= 0);
    assert.equal(
      state.doorState,
      expectsInitiallyOpen ? 'OPEN' : 'LOCKED',
      `Level ${level.id} initial door state`
    );

    for (const sw of state.switches) {
      if (sw.def.countsForDoor) {
        if (sw.def.type === 'RELOCATING') {
          sw.hasRelocated = true;
        }
        sw.activated = true;
      }
    }
    stepRoomSimulation(state, 0.016, IDLE_INPUT);
    const unlockedDoorState: string = state.doorState;
    assert.ok(
      unlockedDoorState === 'OPEN' || unlockedDoorState === 'UNLOCKING',
      `Level ${level.id} door must unlock when symbols are active`
    );

    if (level.door.dodgesOnceTo) {
      state.doorX = level.door.dodgesOnceTo.x;
      state.doorY = level.door.dodgesOnceTo.y;
      state.doorHasDodged = true;
    }

    state.player.x = state.doorX + 4;
    state.player.y = state.doorY + 4;
    const res = stepRoomSimulation(state, 0.016, IDLE_INPUT);
    assert.equal(res.levelCompletedNow, true, `Level ${level.id} must complete on entering open door`);
    const finalDoorState: string = state.doorState;
    assert.equal(finalDoorState, 'COMPLETED');
  }
});

test('Physics Calibration Test Room verifies short jump, high jump, moving platform carry, and spike forgiveness', () => {
  const testDef = createPhysicsTestRoomDefinition();
  const room = createRoomRuntimeState(testDef);

  for (let i = 0; i < 5; i++) {
    stepRoomSimulation(room, 0.016, IDLE_INPUT);
  }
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
  assert.equal(spikeRoom.player.isDead, false, 'Player 1px outside spike must remain alive');
});

test('Level Devil progressive twists trigger platform shifts, sudden floor splits, sliding doors, lunging spikes, ceiling crush slabs, chasing walls, and lethal troll doors', () => {
  // 1. Level 1 (World 1-1: The Room That Lies) — sudden platform shift on triggerX=138
  const room1 = createRoomRuntimeState(getLevelById('level_001'));
  const shiftPlat = room1.platforms.find((p) => p.def.id === 'plat_left_spiked');
  assert.ok(shiftPlat, 'Level 1 includes the shifting spiked platform');
  const startPlatX = shiftPlat.currentX;
  room1.player.x = 142;
  stepRoomSimulation(room1, 0.016, IDLE_INPUT);
  assert.equal(shiftPlat.localTriggered, true, 'Crossing triggerX triggers sudden platform shift');
  assert.ok(shiftPlat.currentX > startPlatX, 'Platform shifts horizontally when approached');

  // 2. Level 2 (World 1-2: The Patient Door) — sudden floor split & smoothly sliding exit door
  const room2 = createRoomRuntimeState(getLevelById('level_002'));
  const splitFloor = room2.platforms.find((p) => p.def.id === 'floor_split_1');
  assert.ok(splitFloor, 'Level 2 includes sudden floor split');
  const startFloorY = splitFloor.currentY;
  room2.player.x = 136;
  stepRoomSimulation(room2, 0.016, IDLE_INPUT);
  assert.equal(splitFloor.localTriggered, true, 'Crossing triggerX triggers sudden floor split');
  assert.ok(splitFloor.currentY > startFloorY, 'Split floor drops downward to open a pit');

  for (const sw of room2.switches) {
    sw.hasRelocated = true;
    sw.activated = true;
  }
  stepRoomSimulation(room2, 0.016, IDLE_INPUT);
  const startDoorX = room2.doorX;
  room2.player.x = startDoorX - 30;
  room2.player.y = room2.doorY;
  stepRoomSimulation(room2, 0.016, IDLE_INPUT);
  assert.equal(room2.doorHasDodged, true, 'Approaching the door triggers the Level Devil door dodge');
  assert.ok(room2.doorX > startDoorX, 'Door slides smoothly toward its dodge target');

  // 3. Level 3 (World 1-3: Borrowed Ground) — lunging spikes on triggerX=455
  const room3 = createRoomRuntimeState(getLevelById('level_003'));
  const lungeSpikes = room3.hazards.find((h) => h.def.id === 'haz_l03_lunge');
  assert.ok(lungeSpikes, 'Level 3 includes lunging floor spikes');
  const startSpikeX = lungeSpikes.currentX;
  room3.player.x = 460;
  stepRoomSimulation(room3, 0.016, IDLE_INPUT);
  assert.equal(lungeSpikes.dashTriggered, true, 'Crossing triggerX triggers lunging spikes');
  assert.ok(lungeSpikes.currentX < startSpikeX, 'Lunging spikes dash toward the player');

  // 4. Level 4 (World 1-4: Two-Sided Room) — multi-deck scoped ceiling crush slab & lethal troll door
  const room4 = createRoomRuntimeState(getLevelById('level_004'));
  const crushSlab = room4.platforms.find((p) => p.def.id === 'crush_slab_l04');
  assert.ok(crushSlab, 'Level 4 includes a ceiling crush slab');
  const startSlabY = crushSlab.currentY;
  // Running on the lower deck (y=258) must NOT prematurely trigger the upper-deck slab
  room4.player.x = 255;
  room4.player.y = 258;
  stepRoomSimulation(room4, 0.016, IDLE_INPUT);
  assert.equal(crushSlab.crushTriggered, false, 'Lower-deck traversal does not prematurely trigger upper-deck slab');
  // Climbing to the upper staircase (y=176) triggers the ceiling crush slab
  room4.player.y = 176;
  stepRoomSimulation(room4, 0.016, IDLE_INPUT);
  assert.equal(crushSlab.crushTriggered, true, 'Crossing crushProximityX on the upper deck triggers the ceiling crush slab');
  assert.ok(crushSlab.currentY > startSlabY, 'Ceiling crush slab slams downward');

  room4.player.x = 550;
  room4.player.y = 240;
  stepRoomSimulation(room4, 0.016, IDLE_INPUT);
  assert.equal(room4.player.isDead, true, 'Touching a lethal troll door eliminates the player');

  // 5. Level 5 (World 1-5: The Room Remembers) — advancing Chasing Spike Wall
  const room5 = createRoomRuntimeState(getLevelById('level_005'));
  const chasingWall = room5.hazards.find((h) => h.def.type === 'CHASING_SPIKE_WALL');
  assert.ok(chasingWall, 'Level 5 includes an advancing Chasing Spike Wall');
  const startWallX = chasingWall.currentX;
  room5.player.x = 110;
  stepRoomSimulation(room5, 0.016, IDLE_INPUT);
  assert.equal(chasingWall.dashTriggered, true, 'Chasing Spike Wall activates when player crosses triggerX');
  assert.ok(chasingWall.currentX > startWallX, 'Chasing Spike Wall advances across the room');

  // 6. Level 8 (World 1-8: Ceiling Knock) — upward-slamming floor crush pillar
  const room8 = createRoomRuntimeState(getLevelById('level_008'));
  const risingPillar = room8.platforms.find((p) => p.def.id === 'crush_floor_08');
  assert.ok(risingPillar, 'Level 8 includes an upward-slamming floor pillar');
  const startPillarY = risingPillar.currentY;
  room8.player.x = 300;
  room8.player.y = 268;
  stepRoomSimulation(room8, 0.016, IDLE_INPUT);
  assert.equal(risingPillar.crushTriggered, true, 'Approaching crushProximityX triggers the upward floor pillar');
  assert.ok(risingPillar.currentY < startPillarY, 'Upward floor pillar slams upward toward the ceiling');

  // 7. Level 9 (World 1-9: Runaway Exit) — leftward-marching right-to-left spike wall
  const room9 = createRoomRuntimeState(getLevelById('level_009'));
  const leftWall = room9.hazards.find((h) => h.def.id === 'wall_leftward_09');
  assert.ok(leftWall, 'Level 9 includes a leftward-marching Chasing Spike Wall');
  const startRightWallX = leftWall.currentX;
  room9.player.x = 505;
  stepRoomSimulation(room9, 0.016, IDLE_INPUT);
  assert.equal(leftWall.dashTriggered, true, 'Crossing triggerX going leftward triggers the right-hand spike wall');
  assert.ok(leftWall.currentX < startRightWallX, 'Right-hand spike wall charges leftward across the room');

  // 8. Mid-Room Phase Checkpoints preserve activated switches and respawn player at the latest safe switch pedestal
  const cpRoom = createRoomRuntimeState(getLevelById('level_001'));
  const firstSwitch = cpRoom.switches[0];
  cpRoom.player.x = firstSwitch.currentX;
  cpRoom.player.y = firstSwitch.currentY - cpRoom.player.h;
  stepRoomSimulation(cpRoom, 0.016, IDLE_INPUT);
  assert.equal(firstSwitch.activated, true, 'Touching Switch #1 activates it');
  assert.ok(cpRoom.activeCheckpoint, 'Activating Switch #1 records an active mid-room Phase Checkpoint');
  const respawned = respawnFromCheckpoint(cpRoom, 2);
  assert.equal(respawned.switches[0].activated, true, 'Respawn from checkpoint preserves Switch #1 activation');
  assert.equal(respawned.activatedSymbols, 1, 'Respawn from checkpoint preserves activated symbol count');
  assert.equal(respawned.player.x, cpRoom.activeCheckpoint!.x, 'Player respawns at the checkpoint X coordinate');

  // 9. Unpredictable switch-triggered crush slab & door-open ambush spike in Level 1
  const surpriseRoom = createRoomRuntimeState(getLevelById('level_001'));
  const switchCrush = surpriseRoom.platforms.find((p) => p.def.id === 'crush_l01_surprise');
  const doorAmbush = surpriseRoom.hazards.find((h) => h.def.id === 'haz_l01_ambush_lunge');
  assert.ok(switchCrush, 'Level 1 includes switch-triggered ceiling crush slab');
  assert.ok(doorAmbush, 'Level 1 includes door-open ambush spike');
  assert.equal(switchCrush.crushTriggered, false);
  assert.equal(doorAmbush.dashTriggered, false);

  surpriseRoom.switches[0].activated = true;
  stepRoomSimulation(surpriseRoom, 0.016, IDLE_INPUT);
  assert.equal(switchCrush.crushTriggered, true, 'Activating Switch #1 triggers the surprise ceiling crush slab');

  for (const sw of surpriseRoom.switches) sw.activated = true;
  stepRoomSimulation(surpriseRoom, 0.016, IDLE_INPUT);
  assert.equal(doorAmbush.dashTriggered, true, 'Unlocking the exit door triggers the door-open ambush spike');
});

test('Jump pad glitch fixes: walking into a BOUNCE_PAD launches cleanly, releasing jump mid-bounce preserves arc, and no level spawns on a bounce pad', () => {
  // 1. Verify no level spawns the player overlapping a BOUNCE_PAD
  for (const lvl of LEVELS) {
    const px = lvl.spawn.x;
    const py = lvl.spawn.y;
    const pw = 16;
    const ph = 22;
    for (const p of lvl.platforms) {
      if (p.surfaceType !== 'BOUNCE_PAD') continue;
      const overlaps =
        px < p.x + p.w && px + pw > p.x && py < p.y + p.h && py + ph > p.y;
      assert.equal(
        overlaps,
        false,
        `Level ${lvl.id} must not spawn the player directly on top of BOUNCE_PAD ${p.id}`
      );
    }
  }

  // 2. Walking horizontally into a floor-mounted BOUNCE_PAD must NEVER block like a wall and must launch immediately
  const room = createRoomRuntimeState(getLevelById('level_001'));
  const pad = room.platforms.find((p) => p.def.id === 'bounce_l01_pit');
  assert.ok(pad, 'Level 1 has pit bounce pad');
  room.player.x = pad.currentX - room.player.w - 2;
  room.player.y = pad.currentY + pad.def.h - room.player.h;
  room.player.vy = 0;
  room.player.onGround = true;

  let launched = false;
  let launchVy = 0;
  for (let i = 0; i < 12; i++) {
    stepRoomSimulation(room, 0.016, { ...IDLE_INPUT, rightHeld: true });
    if (room.player.vy < -440) {
      launched = true;
      launchVy = room.player.vy;
      break;
    }
  }
  assert.equal(launched, true, 'Walking horizontally into a BOUNCE_PAD must launch player upward without wall-blocking');
  assert.ok(launchVy < -450, 'Bounce launch velocity must reach full spring apex');

  // 3. Releasing Jump immediately after a bounce must NOT cut spring velocity short
  const vyBeforeRelease = room.player.vy;
  stepRoomSimulation(room, 0.016, { ...IDLE_INPUT, jumpJustReleased: true });
  assert.ok(
    room.player.vy < vyBeforeRelease + 45,
    'bounceAirLockTimer prevents VARIABLE_JUMP_CUT from ruining a spring bounce arc'
  );
});

test('Anti-softlock mechanics: crush slabs retract after slamming and spike-sprouting ledges retract spikes after 1.35s', () => {
  // 1. Crush slab cycles SLAMMING -> HOLDING -> RETRACTING -> COOLDOWN -> IDLE (never permanently seals a corridor)
  const room8 = createRoomRuntimeState(getLevelById('level_008'));
  const pillar = room8.platforms.find((p) => p.def.id === 'crush_floor_08');
  assert.ok(pillar, 'Level 8 has rising floor crush pillar');
  const startY = pillar.currentY;
  room8.player.x = 300;
  room8.player.y = 268;
  stepRoomSimulation(room8, 0.016, IDLE_INPUT);
  assert.equal(pillar.crushPhase, 'SLAMMING');

  // Move player away so pillar can complete its slam, hold, and retract back to startY
  room8.player.x = 44;
  let reachedTarget = false;
  let retractedBack = false;
  for (let f = 0; f < 300; f++) {
    stepRoomSimulation(room8, 1 / 60, IDLE_INPUT);
    if (Math.abs(pillar.currentY - pillar.def.crushTargetY!) < 2) {
      reachedTarget = true;
    }
    if (reachedTarget && Math.abs(pillar.currentY - startY) < 2) {
      retractedBack = true;
      break;
    }
  }
  assert.equal(reachedTarget, true, 'Crush pillar must reach its slam target');
  assert.equal(retractedBack, true, 'Crush pillar must retract back to resting position to prevent softlocks');

  // 2. becomesDangerousOnTouch platform arms spikes, then retracts after 1.35s so player can backtrack
  const room7 = createRoomRuntimeState(getLevelById('level_007'));
  const spikyBridge = room7.platforms.find((p) => p.def.id === 'left_bridge_07');
  assert.ok(spikyBridge, 'Level 7 has becomesDangerousOnTouch bridge');
  room7.player.x = spikyBridge.currentX + 20;
  room7.player.y = spikyBridge.currentY - room7.player.h;
  room7.player.vy = 0;
  stepRoomSimulation(room7, 1 / 60, IDLE_INPUT);
  assert.equal(spikyBridge.dangerTimer > 0, true, 'Touching bridge arms spike countdown');

  // Move player safely to center plaza (clear of ceiling spikes) and advance simulation
  room7.player.x = 264;
  room7.player.y = 258;
  let becameDangerous = false;
  let becameSafeAgain = false;
  for (let f = 0; f < 180; f++) {
    stepRoomSimulation(room7, 1 / 60, IDLE_INPUT);
    if (spikyBridge.isDangerousNow) becameDangerous = true;
    if (becameDangerous && !spikyBridge.isDangerousNow) {
      becameSafeAgain = true;
      break;
    }
  }
  assert.equal(becameDangerous, true, 'Bridge must sprout spikes after touch delay');
  assert.equal(becameSafeAgain, true, 'Bridge spikes must retract after cooldown to prevent permanent softlocks');
});

test('All 100 levels are 100% completable using real frame-by-frame physics with zero geometry glitches', () => {
  const overlap = (ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) =>
    ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

  for (const lvl of LEVELS) {
    // 1. Verify no bounce pad is obstructed overhead and no static hazard overlaps a door or switch
    const solids = lvl.platforms.filter((p) => p.visibility !== 'DISTORTED_ONLY');
    for (const bp of lvl.platforms.filter((p) => p.surfaceType === 'BOUNCE_PAD')) {
      for (const p of solids) {
        if (p.id === bp.id || p.y >= bp.y) continue;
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
        h.type === 'FALLING_CEILING_SPIKE'
      ) {
        continue;
      }
      assert.equal(
        overlap(h.x, h.y, h.w, h.h, lvl.door.x + 2, lvl.door.y + 2, lvl.door.w - 4, lvl.door.h - 4),
        false,
        `Level ${lvl.id}: hazard ${h.id} must not overlap exit door`
      );
      for (const sw of lvl.switches) {
        assert.equal(
          overlap(h.x, h.y, h.w, h.h, sw.x, sw.y, sw.w, sw.h),
          false,
          `Level ${lvl.id}: hazard ${h.id} must not overlap switch ${sw.id}`
        );
      }
    }

    // 2. Verify 2-second spawn safety (player standing still at spawn must not die immediately)
    const spawnCheck = createRoomRuntimeState(lvl, 1);
    for (let f = 0; f < 120; f++) {
      stepRoomSimulation(spawnCheck, 1 / 60, IDLE_INPUT);
      assert.equal(
        spawnCheck.player.isDead,
        false,
        `Level ${lvl.id} must remain safe for 2s at spawn (died at frame ${f}: ${spawnCheck.player.deathReason})`
      );
    }

    // 3. Verify real-physics completion via stepRoomSimulation (zero cheating)
    const report = solveLevelWithRealPhysics(lvl, 7500);
    assert.equal(
      report.solved,
      true,
      `Level ${lvl.id} (#${lvl.number} ${lvl.title}) must be physically completable (switches=${report.bestSwitchesHit}/${report.requiredSwitches}, pos=${report.furthestPos.x},${report.furthestPos.y})`
    );
  }
});

test('Level Devil cutting blades: RAIL_X chasing blade revs up & pursues player, HOMING blade steers in 2D, and circular hitbox spares empty corners', () => {
  // 1. RAIL_X chasing blade on Level 3 upper skywalk
  const room3 = createRoomRuntimeState(getLevelById('level_003'));
  const railBlade = room3.hazards.find((h) => h.def.id === 'haz_l03_chasing_blade');
  assert.ok(railBlade, 'Level 3 includes a RAIL_X chasing cutting blade');
  assert.equal(railBlade.state, 'DORMANT');

  // Place player on upper skywalk past triggerX=112 (avoiding ceiling spike at x=130..174)
  room3.player.x = 220;
  room3.player.y = 96;
  room3.player.spawnGraceTimer = 0;
  const triggerRes = stepRoomSimulation(room3, 1 / 60, IDLE_INPUT);
  assert.equal(railBlade.state, 'TELEGRAPHING', 'Crossing triggerX puts chasing blade into rev-up telegraph');
  assert.ok(triggerRes.events.includes('blade_chase'), 'Triggering chasing blade emits blade_chase audio cue');

  // Advance simulation while holding player ahead on the skywalk; blade must become ACTIVE and chase right
  const startBladeX = railBlade.currentX;
  for (let f = 0; f < 45; f++) {
    room3.player.x = 340;
    room3.player.y = 96;
    room3.player.vy = 0;
    stepRoomSimulation(room3, 1 / 60, IDLE_INPUT);
  }
  assert.equal(railBlade.state, 'ACTIVE');
  assert.ok(railBlade.currentX > startBladeX + 35, 'RAIL_X chasing blade accelerates rightward in pursuit of player');
  assert.ok((railBlade.spinAngle ?? 0) > 4, 'Cutting blade spins rapidly while chasing');

  // Direct contact kills player with chasing cutting blade death message
  room3.player.x = railBlade.currentX + 6;
  room3.player.y = railBlade.currentY + 4;
  stepRoomSimulation(room3, 1 / 60, IDLE_INPUT);
  assert.equal(room3.player.isDead, true);
  assert.equal(room3.player.deathReason, 'SHREDDED BY CHASING CUTTING BLADE!');

  // 2. HOMING chasing blade in World 7+ Grandmaster layout activates on 2 switches and steers in both X and Y
  const homingLvl = LEVELS.find((l) =>
    l.hazards.some((h) => h.type === 'CHASING_SAW_BLADE' && h.chaseMode === 'HOMING')
  );
  assert.ok(homingLvl, 'High worlds include a free-flight HOMING cutting blade');
  const hRoom = createRoomRuntimeState(homingLvl);
  const homingBlade = hRoom.hazards.find(
    (h) => h.def.type === 'CHASING_SAW_BLADE' && h.def.chaseMode === 'HOMING'
  )!;
  const initHx = homingBlade.currentX;
  const initHy = homingBlade.currentY;
  hRoom.switches[0].activated = true;
  hRoom.switches[1].activated = true;
  hRoom.player.x = 120;
  hRoom.player.y = 104;
  hRoom.player.spawnGraceTimer = 0;
  for (let f = 0; f < 45; f++) {
    stepRoomSimulation(hRoom, 1 / 60, IDLE_INPUT);
  }
  assert.equal(homingBlade.state, 'ACTIVE');
  assert.ok(homingBlade.currentX < initHx - 12, 'HOMING blade steers horizontally toward player');
  assert.ok(homingBlade.currentY > initHy + 4, 'HOMING blade steers vertically toward player');

  // 3. Circular hitbox fairness: standing just outside diagonal corner of a 28x28 blade does not kill player
  const cornerRoom = createRoomRuntimeState(getLevelById('level_003'));
  const blade = cornerRoom.hazards.find((h) => h.def.id === 'haz_l03_chasing_blade')!;
  blade.state = 'ACTIVE';
  blade.isLethalNow = true;
  blade.currentX = 200;
  blade.currentY = 200;
  cornerRoom.player.spawnGraceTimer = 0;
  // Blade center=(214,214), r=11.48. Player inner box=(186..194, 185..201) -> nearest point (194,201), dist=sqrt(400+169)=23.8 > 11.48
  cornerRoom.player.x = 182;
  cornerRoom.player.y = 182;
  stepRoomSimulation(cornerRoom, 1 / 60, IDLE_INPUT);
  assert.equal(cornerRoom.player.isDead, false, 'Circular cutting blade hitbox spares empty AABB diagonal corner');
});

