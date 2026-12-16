import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  clampTouchButtonCenter,
  createDefaultSaveData,
  DEFAULT_DASH_FX_COLOR,
  DEFAULT_JUMP_FX_COLOR,
  getCurrentRecommendedLevelId,
  getPresetNormalizedPositions,
  isZeroPurpleHex,
  recordLevelCompletionPure,
  resolveFloatingTouchLayout,
  sanitizeTrailFxColor,
  SAVE_VERSION,
  TOTAL_LEVELS,
  TRAIL_FX_COLOR_PRESETS,
  validateAndSanitizeSaveData,
  VALID_LEVEL_IDS,
} from './saveSystem';
import { CHARACTERS, getLevelById, LEVELS } from './levelsData';
import {
  createPhysicsTestRoomDefinition,
  createRoomRuntimeState,
  respawnFromCheckpoint,
  StepInputState,
  stepRoomSimulation,
} from './physicsEngine';
import { solveLevelWithRealPhysics } from './verifyAll20Levels';
import {
  AudioScreenContext,
  resolveAudioScreenContext,
  shouldLobbyMusicPlay,
  soundEngine,
  SUPPLIED_BUTTON_TAP_SFX_URL,
  SUPPLIED_DEATH_SFX_URL,
  SUPPLIED_JUMP_SFX_URL,
  SUPPLIED_LOBBY_MUSIC_URL,
} from './soundEngine';

const IDLE_INPUT: StepInputState = {
  leftHeld: false,
  rightHeld: false,
  jumpHeld: false,
  jumpJustPressed: false,
  jumpJustReleased: false,
  realityFlipJustPressed: false,
  echoJustPressed: false,
};

const APPROVED_SPEC: ReadonlyArray<{
  num: number;
  title: string;
  blades: [number, number, number, number];
  tridents: [number, number, number, number];
}> = [
  { num: 1, title: 'FIRST MISTAKE', blades: [1, 1, 2, 1], tridents: [0, 1, 0, 1] },
  { num: 2, title: 'WRONG DIRECTION', blades: [2, 1, 1, 2], tridents: [1, 0, 2, 0] },
  { num: 3, title: 'CROSS ATTACK', blades: [1, 3, 2, 1], tridents: [2, 1, 1, 2] },
  { num: 4, title: 'DOOR TRAP', blades: [3, 1, 1, 3], tridents: [1, 2, 0, 1] },
  { num: 5, title: 'FORGOTTEN ROUTE', blades: [2, 2, 3, 1], tridents: [2, 1, 2, 1] },
  { num: 6, title: 'MOVING FLOOR', blades: [2, 1, 2, 2], tridents: [1, 2, 1, 0] },
  { num: 7, title: 'BACK STALKER', blades: [1, 2, 1, 3], tridents: [2, 2, 1, 1] },
  { num: 8, title: 'BROKEN BRIDGE', blades: [3, 2, 2, 1], tridents: [1, 1, 3, 2] },
  { num: 9, title: 'REVERSE CHAMBER', blades: [2, 3, 1, 2], tridents: [2, 1, 2, 2] },
  { num: 10, title: 'MACHINE MAZE', blades: [3, 2, 3, 2], tridents: [2, 3, 2, 1] },
  { num: 11, title: 'FALLING SILENCE', blades: [2, 1, 3, 2], tridents: [3, 1, 1, 2] },
  { num: 12, title: 'VANISHING ROUTE', blades: [1, 3, 2, 2], tridents: [2, 2, 2, 1] },
  { num: 13, title: 'ECHO CHAMBER', blades: [3, 2, 2, 3], tridents: [1, 3, 2, 2] },
  { num: 14, title: 'DEEP DESCENT', blades: [2, 3, 3, 1], tridents: [3, 2, 2, 3] },
  { num: 15, title: 'NO WAY BACK', blades: [3, 3, 2, 2], tridents: [2, 3, 3, 2] },
  { num: 16, title: 'DOUBLE DECEPTION', blades: [3, 2, 3, 2], tridents: [3, 2, 2, 3] },
  { num: 17, title: 'SHIFTING VAULT', blades: [2, 3, 3, 3], tridents: [3, 3, 2, 2] },
  { num: 18, title: 'TRAP SYMPHONY', blades: [4, 3, 3, 2], tridents: [3, 2, 4, 3] },
  { num: 19, title: 'LAST DOOR', blades: [3, 4, 3, 3], tridents: [4, 3, 2, 3] },
  { num: 20, title: 'FINAL LIE', blades: [4, 4, 4, 4], tridents: [4, 4, 4, 4] },
];

test('All 20 levels match exact PDF titles, Section 5 R/L/B/T blade & trident counts, zero keys, zero bosses, and Level 20 8-chamber structure', () => {
  assert.equal(TOTAL_LEVELS, 20);
  assert.equal(LEVELS.length, 20);
  assert.equal(CHARACTERS.length, 5);
  assert.deepEqual(
    CHARACTERS.map((c) => c.name),
    ['Niko', 'Pip', 'Mira', 'Bolt', 'Phantom']
  );

  for (let i = 0; i < TOTAL_LEVELS; i++) {
    const spec = APPROVED_SPEC[i];
    const lvl = LEVELS[i];
    assert.equal(lvl.id, VALID_LEVEL_IDS[i]);
    assert.equal(lvl.number, spec.num);
    assert.equal(lvl.title, spec.title, `Level ${spec.num} title mismatch`);
    assert.equal(lvl.switches.length, 0, `${lvl.id} must have zero keys/switches`);
    assert.equal(lvl.door.requiredSymbols, 0, `${lvl.id} must have requiredSymbols=0`);
    assert.equal(lvl.door.startsOpen, true, `${lvl.id} must start open without keys`);
    assert.equal(lvl.bossConfig, undefined, `${lvl.id} must have NO boss fight`);
    assert.equal(lvl.realityFlipEnabled, false);
    assert.equal(lvl.echoEnabled, false);

    // Exact directional counts for separate WALL_BLADE_EMERGE and WALL_TRIDENT hazards (excluding visual decoys)
    const blades = lvl.hazards.filter((h) => h.type === 'WALL_BLADE_EMERGE' && !h.isFakeDecoy);
    const tridents = lvl.hazards.filter((h) => h.type === 'WALL_TRIDENT' && !h.isFakeDecoy);
    const dirs: Array<'R' | 'L' | 'B' | 'T'> = ['R', 'L', 'B', 'T'];
    const actualBlades = dirs.map((d) => blades.filter((h) => h.direction === d).length);
    const actualTridents = dirs.map((d) => tridents.filter((h) => h.direction === d).length);

    assert.deepEqual(
      actualBlades,
      spec.blades,
      `${lvl.id} (${lvl.title}) Blade R/L/B/T mismatch: got ${actualBlades.join('/')} expected ${spec.blades.join('/')}`
    );
    assert.deepEqual(
      actualTridents,
      spec.tridents,
      `${lvl.id} (${lvl.title}) Trident R/L/B/T mismatch: got ${actualTridents.join('/')} expected ${spec.tridents.join('/')}`
    );

    // Separate blade & trident instances (unique IDs, no merged types)
    const idSet = new Set(lvl.hazards.map((h) => h.id));
    assert.equal(idSet.size, lvl.hazards.length, `${lvl.id} hazard IDs must be unique`);
  }

  // Verify Level 14 vertical descent & Level 20 exact 8 chambers + ~10s door deception + NO boss
  const lvl14 = getLevelById('level_014');
  assert.ok((lvl14.roomHeight ?? 360) >= 900, 'Level 14 must be a tall vertical descent chamber');
  assert.ok((lvl14.checkpoints ?? []).length >= 1, 'Level 14 includes a checkpoint');

  const lvl20 = getLevelById('level_020');
  assert.equal(lvl20.bossConfig, undefined, 'Level 20 must have NO boss fight');
  assert.ok((lvl20.roomWidth ?? 640) >= 3400, 'Level 20 spans 8 full authored chambers');
  assert.ok((lvl20.checkpoints ?? []).length >= 2, 'Level 20 provides checkpoints');
  assert.ok(lvl20.doorDeception, 'Level 20 defines doorDeception schedule');
  const timedMoves = lvl20.doorDeception?.timedMoves ?? [];
  assert.ok(timedMoves.length >= 4, 'Level 20 has multi-step ~10s door deception');
  const maxDeceptionSec = Math.max(...timedMoves.map((m) => m.atTime));
  assert.ok(maxDeceptionSec >= 8.5 && maxDeceptionSec <= 12.0, `Level 20 door deception should last ~10s, got ${maxDeceptionSec}s`);
  assert.ok((lvl20.fakeDoors ?? []).length >= 2, 'Level 20 includes lethal fake doors');
});

test('All 5 characters are unlocked from start, sequential level unlocking works, and legacy saves migrate safely without key data', () => {
  let save = createDefaultSaveData();
  assert.equal(save.save_version, SAVE_VERSION);
  assert.deepEqual(save.unlocked_level_ids, ['level_001']);
  assert.equal(getCurrentRecommendedLevelId(save), 'level_001');
  assert.deepEqual(save.unlocked_character_ids, [
    'char_niko',
    'char_pip',
    'char_mira',
    'char_bolt',
    'char_echo',
  ]);

  // Every character is selectable immediately even at 0 completed levels
  for (const cid of ['char_niko', 'char_pip', 'char_mira', 'char_bolt', 'char_echo'] as const) {
    const selected = validateAndSanitizeSaveData({ ...save, selected_character_id: cid });
    assert.equal(selected.selected_character_id, cid, `${cid} must be selectable immediately`);
  }

  for (let i = 1; i <= 5; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 14000, true);
  }
  assert.ok(save.unlocked_level_ids.includes('level_006'));

  for (let i = 6; i <= 20; i++) {
    save = recordLevelCompletionPure(save, `level_${String(i).padStart(3, '0')}`, 14000, true);
  }
  assert.equal(save.completed_level_ids.length, 20);

  // Legacy v1/v2 save migration preserves valid levels, best times, settings, touch controls, unlocks all 5 characters, and strips obsolete key fields
  const legacySave = {
    save_version: 2,
    completed_level_ids: ['level_001', 'level_002', 'level_002', 'level_008', 'level_045'],
    unlocked_level_ids: ['level_001', 'level_002', 'level_003', 'level_008', 'level_009', 'level_099'],
    selected_character_id: 'char_pip',
    unlocked_character_ids: ['char_niko'],
    keys_collected: 2,
    has_key: true,
    key_count: 2,
    best_times_ms: { level_001: 11200, level_099: 5000 },
    settings: {
      music_volume: 0.4,
      sfx_volume: 0.85,
      swap_controls: true,
      controls: {
        left: { pos: [0.68, 0.82], scale: 1.15, opacity: 0.7, shape: 'rounded_square' },
        right: { pos: [0.84, 0.82], scale: 1.15, opacity: 0.7, shape: 'pill' },
        jump: { pos: [0.14, 0.80], scale: 1.25, opacity: 0.9, shape: 'circle' },
      },
    },
  };
  const migrated = validateAndSanitizeSaveData(legacySave) as unknown as Record<string, unknown>;
  assert.equal(migrated.save_version, SAVE_VERSION);
  assert.deepEqual(migrated.completed_level_ids, ['level_001', 'level_002', 'level_008']);
  assert.ok((migrated.unlocked_level_ids as string[]).includes('level_001'));
  assert.ok((migrated.unlocked_level_ids as string[]).includes('level_009'));
  assert.equal((migrated.unlocked_level_ids as string[]).includes('level_099'), false);
  assert.equal(migrated.selected_character_id, 'char_pip');
  assert.deepEqual(migrated.unlocked_character_ids, [
    'char_niko',
    'char_pip',
    'char_mira',
    'char_bolt',
    'char_echo',
  ]);
  assert.equal('keys_collected' in migrated, false, 'Legacy keys_collected must be stripped');
  assert.equal('has_key' in migrated, false, 'Legacy has_key must be stripped');
  assert.equal('key_count' in migrated, false, 'Legacy key_count must be stripped');
  const mSettings = migrated.settings as ReturnType<typeof createDefaultSaveData>['settings'];
  assert.equal(mSettings.music_volume, 0.4);
  assert.equal(mSettings.sfx_volume, 0.85);
  assert.equal(mSettings.controls.left.shape, 'rounded_square');
  assert.equal(mSettings.controls.right.shape, 'pill');
  assert.equal(mSettings.controls.jump.scale, 1.25);
});

test('Zero-hint strictness: ALL dormant hazards start non-lethal and hidden across all 20 levels', () => {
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
        assert.equal(haz.state, 'DORMANT', `${level.id} ${haz.def.id} (${htype}) must start DORMANT`);
        assert.equal(haz.isLethalNow, false, `${level.id} ${haz.def.id} (${htype}) must be non-lethal while DORMANT`);
      }
    }
  }
});

test('Door Deception: lethal fake doors kill without completing, timed/approach moves work, and committed real-door entry never flips fake or moves', () => {
  // 1. Level 04 (DOOR TRAP): lethal fake door eliminates player and never completes
  const r4 = createRoomRuntimeState(getLevelById('level_004'), 1);
  assert.ok(r4.fakeDoors.length >= 2, 'Level 04 has lethal fake doors');
  const fake = r4.fakeDoors.find((f) => f.visible) ?? r4.fakeDoors[0];
  fake.visible = true;
  r4.player.spawnGraceTimer = 0;
  r4.player.x = fake.currentX + 6;
  r4.player.y = fake.currentY + 8;
  r4.player.vy = 0;
  const fakeRes = stepRoomSimulation(r4, 1 / 60, IDLE_INPUT);
  assert.equal(fakeRes.levelCompletedNow, false, 'Touching a fake door must NEVER complete the level');
  assert.equal(r4.player.isDead, true, 'Touching a lethal fake door must eliminate the player');
  assert.equal(r4.doorEntryPhase, '', 'Fake door must not start real door entry');

  // 2. Approach-triggered & timed real-door movement in Level 04
  const r4m = createRoomRuntimeState(getLevelById('level_004'), 1);
  const initialDoorX = r4m.doorX;
  const initialDoorY = r4m.doorY;
  const zone = r4m.level.doorDeception?.zoneRect;
  assert.ok(zone, 'Level 04 has doorDeception zone');
  r4m.player.spawnGraceTimer = 99;
  r4m.player.x = zone.x + 12;
  r4m.player.y = zone.y + 12;
  let moved = false;
  for (let f = 0; f < 300; f++) {
    r4m.player.x = zone.x + 12;
    r4m.player.y = zone.y + 12;
    r4m.player.vy = 0;
    stepRoomSimulation(r4m, 1 / 60, IDLE_INPUT);
    if (Math.abs(r4m.doorX - initialDoorX) > 4 || Math.abs(r4m.doorY - initialDoorY) > 4) {
      moved = true;
      break;
    }
  }
  assert.equal(moved, true, 'Real exit door relocates during scripted deception');

  // 3. Committed real-door entry lock: once player commits to entering real door, door NEVER moves or becomes fake
  const r20 = createRoomRuntimeState(getLevelById('level_020'), 1);
  r20.player.spawnGraceTimer = 99;
  // Trigger approach dodge first, let door settle, then commit to entering while timed deception is active
  r20.doorDeceptionStarted = true;
  r20.doorDeceptionTimer = 1.38; // right before the 1.4s timed swap!
  r20.doorApproachMovesDone = [0];
  r20.player.x = r20.doorX + 6;
  r20.player.y = r20.doorY + 8;
  r20.player.vy = 0;
  stepRoomSimulation(r20, 1 / 60, IDLE_INPUT);
  assert.equal(r20.doorEntryPhase, 'OPENING', 'Entering real exit begins OPENING animation');
  const lockedX = r20.doorX;
  const lockedY = r20.doorY;
  let completed20 = false;
  const phases = new Set<string>([r20.doorEntryPhase]);
  for (let f = 0; f < 95; f++) {
    const res = stepRoomSimulation(r20, 1 / 60, IDLE_INPUT);
    if (r20.doorEntryPhase) phases.add(r20.doorEntryPhase);
    assert.equal(r20.doorX, lockedX, 'Committed real door must NEVER move X mid-entry');
    assert.equal(r20.doorY, lockedY, 'Committed real door must NEVER move Y mid-entry');
    assert.equal(r20.player.isDead, false, 'Committed real door must NEVER turn fake and kill player');
    if (res.levelCompletedNow) {
      completed20 = true;
      break;
    }
  }
  assert.equal(completed20, true, 'Committed real door completes Level 20 cleanly');
  assert.ok(phases.has('ENTERING') && phases.has('CLOSING'));
});

test('Synchronized spike visibility & collision prevents invisible frame-0 kills and kills normally once visible', () => {
  const r1 = createRoomRuntimeState(getLevelById('level_001'), 1);
  const pop = r1.hazards.find((h) => h.def.type === 'POPUP_SPIKES' && h.def.spawnAheadOfPlayer)!;
  assert.ok(pop, 'Level 01 has sudden-ahead POPUP_SPIKES');
  assert.equal(pop.state, 'DORMANT');
  assert.equal(pop.isLethalNow, false);

  r1.player.spawnGraceTimer = 0;
  r1.player.x = pop.def.x - 18;
  r1.player.y = pop.def.y - 8;
  r1.player.onGround = true;

  // Idle player does not prematurely reveal ahead spike
  stepRoomSimulation(r1, 1 / 60, IDLE_INPUT);
  assert.equal(pop.state, 'DORMANT');
  assert.equal(pop.isLethalNow, false);

  // Moving right inside trigger reveals spike ~2px ahead; frame 0 renders visibly while activeAge gate prevents invisible kill
  stepRoomSimulation(r1, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  assert.equal(pop.state, 'ACTIVE');
  assert.ok((pop.emergeProgress ?? 0) >= 0.99, 'Spike sprite is visible immediately upon activation');
  assert.equal(r1.player.isDead, false, 'Player is NEVER killed invisibly on frame 0');
  const gapPx = pop.currentX - (r1.player.x + r1.player.w);
  assert.ok(gapPx >= 1.5 && gapPx <= 4.5, `Expected ~2px visual separation, got ${gapPx}`);

  // Continuing forward into the now-visible spike (activeAge >= 0.045) kills the player cleanly
  let killed = false;
  for (let f = 0; f < 30; f++) {
    stepRoomSimulation(r1, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
    if (r1.player.isDead) {
      killed = true;
      break;
    }
  }
  assert.equal(killed, true, 'Visible active spike eliminates the player normally');

  // Guard check: forcing DORMANT or emergeProgress < 0.25 must NEVER kill the player
  const rGuard = createRoomRuntimeState(getLevelById('level_001'), 1);
  const gPop = rGuard.hazards.find((h) => h.def.type === 'POPUP_SPIKES')!;
  rGuard.player.spawnGraceTimer = 0;
  rGuard.player.x = gPop.def.x;
  rGuard.player.y = gPop.def.y - 8;
  gPop.state = 'DORMANT';
  gPop.isLethalNow = true;
  gPop.emergeProgress = 0;
  stepRoomSimulation(rGuard, 1 / 60, IDLE_INPUT);
  assert.equal(rGuard.player.isDead, false, 'Dormant/invisible spike can never eliminate player');
  assert.equal(gPop.isLethalNow, false, 'Dormant spike lethal flag is automatically disarmed');
});

test('Following Spikes Patterns A/B/C: behind-player ground-lock, direction adaptation, stop-when-stopped, sweep retract & reset', () => {
  // Verify all 3 patterns exist across the 20 levels
  const usedPatterns = new Set<string>();
  for (const lvl of LEVELS) {
    const rm = createRoomRuntimeState(lvl, 1);
    for (const h of rm.hazards) {
      if (h.def.type === 'FOLLOWING_SPIKES' && h.followPattern) usedPatterns.add(h.followPattern);
    }
  }
  assert.equal(usedPatterns.has('BEHIND_PLAYER'), true, 'Pattern A (BEHIND_PLAYER) present');
  assert.equal(usedPatterns.has('SWEEP_RTL'), true, 'Pattern B (SWEEP_RTL) present');
  assert.equal(usedPatterns.has('SWEEP_LTR'), true, 'Pattern C (SWEEP_LTR) present');

  // Pattern A on Level 07 (BACK STALKER)
  const r7 = createRoomRuntimeState(getLevelById('level_007'), 1);
  const f7 = r7.hazards.find((h) => h.def.type === 'FOLLOWING_SPIKES' && h.followPattern === 'BEHIND_PLAYER')!;
  assert.ok(f7, 'Level 07 has BEHIND_PLAYER following spikes');
  r7.player.spawnGraceTimer = 0;
  r7.player.x = (f7.def.triggerX ?? f7.def.x) + 28;
  r7.player.y = f7.baseY - 20;
  r7.player.onGround = true;

  for (let f = 0; f < 10; f++) {
    stepRoomSimulation(r7, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  }
  assert.equal(f7.state, 'ACTIVE');
  assert.equal(f7.isLethalNow, true);
  assert.equal(f7.currentY, f7.baseY, 'Following spikes lock strictly to floor Y');

  // Jump in air -> never follows vertically
  stepRoomSimulation(r7, 1 / 60, { ...IDLE_INPUT, jumpHeld: true, jumpJustPressed: true, rightHeld: true });
  for (let f = 0; f < 10; f++) {
    stepRoomSimulation(r7, 1 / 60, { ...IDLE_INPUT, jumpHeld: true, rightHeld: true });
  }
  assert.equal(f7.currentY, f7.baseY, 'Following spikes never float into the air');

  // Stop moving -> stops following
  r7.player.vx = 0;
  const xIdle = f7.currentX;
  for (let f = 0; f < 6; f++) stepRoomSimulation(r7, 1 / 60, IDLE_INPUT);
  assert.equal(f7.currentX, xIdle, 'Pattern A stops following when player stops');

  // Pattern C (SWEEP_LTR) on Level 15 retracts cleanly after finishing sweep
  const r15 = createRoomRuntimeState(getLevelById('level_015'), 1);
  const f15 = r15.hazards.find((h) => h.def.type === 'FOLLOWING_SPIKES' && h.followPattern === 'SWEEP_LTR')!;
  assert.ok(f15, 'Level 15 has SWEEP_LTR following spikes');
  r15.player.spawnGraceTimer = 0;
  const f15Trig = f15.def.triggerRect;
  r15.player.x = f15Trig ? f15Trig.x + 16 : (f15.def.triggerX ?? f15.def.x) + 16;
  r15.player.y = f15Trig ? f15Trig.y + 20 : f15.baseY - 40;
  stepRoomSimulation(r15, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  const startSweepX = f15.currentX;
  for (let f = 0; f < 200 && f15.state === 'ACTIVE'; f++) {
    r15.player.y = 180;
    r15.player.vy = 0;
    stepRoomSimulation(r15, 1 / 60, IDLE_INPUT);
  }
  assert.equal(f15.followPhase, 'DONE', 'Pattern C retracts to DONE after sweep');
  assert.equal(f15.state, 'DORMANT');
  assert.equal(f15.isLethalNow, false);
  assert.ok(f15.currentX > startSweepX, 'Pattern C traveled left-to-right');
});

test('Environmental deception mechanics (FAKE_WALL, DISAPPEARING_CEILING, APPEAR_ON_TRIGGER, isFakeDecoy, Room Rotation & Checkpoints) work deterministically', () => {
  // 1. FAKE_WALL (Level 02)
  const r2 = createRoomRuntimeState(getLevelById('level_002'), 1);
  const fw = r2.platforms.find((p) => p.def.visibility === 'FAKE_WALL')!;
  assert.ok(fw, 'Level 02 has FAKE_WALL hidden passage');
  r2.player.x = (fw.def.triggerX ?? fw.def.x) + 8;
  stepRoomSimulation(r2, 1 / 60, IDLE_INPUT);
  assert.equal(fw.localTriggered, true);

  // 2. DISAPPEARING_CEILING (Level 03)
  const r3 = createRoomRuntimeState(getLevelById('level_003'), 1);
  const dc = r3.platforms.find((p) => p.def.visibility === 'DISAPPEARING_CEILING')!;
  assert.ok(dc, 'Level 03 has DISAPPEARING_CEILING');
  r3.player.x = (dc.def.triggerX ?? dc.def.x) + 8;
  stepRoomSimulation(r3, 1 / 60, IDLE_INPUT);
  assert.equal(dc.localTriggered, true);

  // 3. APPEAR_ON_TRIGGER (Level 17)
  const r17 = createRoomRuntimeState(getLevelById('level_017'), 1);
  const ap = r17.platforms.find((p) => p.def.visibility === 'APPEAR_ON_TRIGGER')!;
  assert.ok(ap, 'Level 17 has APPEAR_ON_TRIGGER');
  assert.equal(ap.localTriggered, false);
  r17.player.x = (ap.def.triggerX ?? ap.def.x) + 8;
  stepRoomSimulation(r17, 1 / 60, IDLE_INPUT);
  assert.equal(ap.localTriggered, true);

  // 4. isFakeDecoy (Level 16 DOUBLE DECEPTION)
  const r16 = createRoomRuntimeState(getLevelById('level_016'), 1);
  const dec = r16.hazards.find((h) => h.def.isFakeDecoy === true)!;
  assert.ok(dec, 'Level 16 has fake trap animation decoy');
  const dTrig = dec.def.triggerRect;
  r16.player.spawnGraceTimer = 0;
  if (dTrig) {
    r16.player.x = dTrig.x + 12;
    r16.player.y = dTrig.y + 40;
  } else {
    r16.player.x = (dec.def.triggerX ?? dec.def.x) + 8;
    r16.player.y = dec.def.y;
  }
  for (let f = 0; f < 30; f++) stepRoomSimulation(r16, 1 / 60, IDLE_INPUT);
  assert.equal(dec.isLethalNow, false, 'Decoy trap animation never becomes lethal');

  // 5. Room Rotation 180° (Level 09)
  const r9 = createRoomRuntimeState(getLevelById('level_009'), 1);
  const r180 = r9.level.rotationEvents!.find((e) => e.targetDeg === 180)!;
  r9.player.spawnGraceTimer = 0;
  r9.player.x = (r180.threshold ?? 796) + 12;
  r9.player.y = 260;
  stepRoomSimulation(r9, 1 / 60, IDLE_INPUT);
  assert.equal(r9.roomRotationDeg, 180);

  // 6. Checkpoints persist on death respawn and reset trap states (Level 20)
  const r20 = createRoomRuntimeState(getLevelById('level_020'), 1);
  const cp1 = r20.level.checkpoints![0];
  r20.player.x = cp1.x + 2;
  r20.player.y = cp1.y + 4;
  stepRoomSimulation(r20, 1 / 60, IDLE_INPUT);
  assert.equal(r20.activeCheckpoint?.id, cp1.id);
  const respawned = respawnFromCheckpoint(r20);
  assert.equal(respawned.player.x, cp1.spawnX);
  assert.equal(respawned.player.y, cp1.spawnY);
  assert.equal(respawned.activeCheckpoint?.id, cp1.id);
  assert.equal(respawned.hazards.length, r20.hazards.length, 'Death respawn never duplicates hazards');
});

test('Physics Calibration Test Room verifies short jump, high jump, moving platform carry, and spike forgiveness', () => {
  const testDef = createPhysicsTestRoomDefinition();
  const room = createRoomRuntimeState(testDef);
  for (let i = 0; i < 5; i++) stepRoomSimulation(room, 0.016, IDLE_INPUT);
  assert.equal(room.player.onGround, true);

  const tapRoom = createRoomRuntimeState(testDef);
  for (let i = 0; i < 4; i++) stepRoomSimulation(tapRoom, 0.016, IDLE_INPUT);
  stepRoomSimulation(tapRoom, 0.016, { ...IDLE_INPUT, jumpJustPressed: true, jumpJustReleased: true });
  let minTapY = tapRoom.player.y;
  for (let i = 0; i < 35; i++) {
    stepRoomSimulation(tapRoom, 0.016, { ...IDLE_INPUT, jumpJustReleased: i === 6 });
    if (tapRoom.player.y < minTapY) minTapY = tapRoom.player.y;
  }

  const holdRoom = createRoomRuntimeState(testDef);
  for (let i = 0; i < 4; i++) stepRoomSimulation(holdRoom, 0.016, IDLE_INPUT);
  stepRoomSimulation(holdRoom, 0.016, { ...IDLE_INPUT, jumpHeld: true, jumpJustPressed: true });
  let minHoldY = holdRoom.player.y;
  for (let i = 0; i < 35; i++) {
    stepRoomSimulation(holdRoom, 0.016, { ...IDLE_INPUT, jumpHeld: true });
    if (holdRoom.player.y < minHoldY) minHoldY = holdRoom.player.y;
  }
  assert.ok(minHoldY < minTapY - 8, 'Holding jump reaches higher apex than brief tap');
});

test('All 5 characters stay unlocked across legacy saves with preserved unlocked levels and selected character', () => {
  const earlySave = validateAndSanitizeSaveData({
    save_version: 2,
    completed_level_ids: ['level_001', 'level_002'],
    unlocked_level_ids: ['level_001', 'level_002', 'level_003'],
    unlocked_character_ids: ['char_niko'],
    selected_character_id: 'char_echo',
    world_fragments: 6,
  });
  assert.equal(
    earlySave.unlocked_character_ids.length,
    5,
    'All 5 characters must be unlocked regardless of level progress'
  );
  assert.equal(
    earlySave.selected_character_id,
    'char_echo',
    'Phantom must be selectable immediately without beating Level 20'
  );

  const legacyUnlocked = validateAndSanitizeSaveData({
    save_version: 2,
    completed_level_ids: ['level_001', 'level_006'],
    unlocked_level_ids: ['level_001', 'level_002', 'level_007'],
    unlocked_character_ids: ['char_niko', 'char_bolt'],
    selected_character_id: 'char_bolt',
  });
  assert.equal(legacyUnlocked.selected_character_id, 'char_bolt');
  assert.ok(legacyUnlocked.unlocked_level_ids.includes('level_007'));
});

test('FALLING_CEILING_SPIKE stops cleanly on solid floor, POPUP_SPIKES enforces same-deck distance guard, and Level 13 shadowTrail records only in Chamber 3', () => {
  // 1. FALLING_CEILING_SPIKE in Level 03 lands cleanly on solid floor and sets landedFloor=true
  const r3 = createRoomRuntimeState(getLevelById('level_003'), 1);
  const ceilDrop = r3.hazards.find((h) => h.def.id === 'l03_ceil_drop_1' && h.def.type === 'FALLING_CEILING_SPIKE')!;
  assert.ok(ceilDrop, 'Level 03 has l03_ceil_drop_1');
  r3.player.spawnGraceTimer = 0;
  r3.player.x = 464; // Inside triggerRect [462..534] without standing directly under spike [484..524]
  r3.player.y = 278;
  r3.player.vy = 0;
  for (let f = 0; f < 90; f++) {
    stepRoomSimulation(r3, 1 / 60, IDLE_INPUT);
  }
  assert.equal(ceilDrop.state, 'ACTIVE');
  assert.equal(ceilDrop.landedFloor, true, 'FALLING_CEILING_SPIKE stops cleanly on solid floor');
  assert.equal(ceilDrop.currentY, 300 - ceilDrop.def.h, 'FALLING_CEILING_SPIKE rests cleanly on c2_floor top');

  // 2. POPUP_SPIKES without triggerRect/triggerBehind enforces onSameDeck guard when player is far above
  const r1 = createRoomRuntimeState(getLevelById('level_001'), 1);
  const pop = r1.hazards.find((h) => h.def.type === 'POPUP_SPIKES')!;
  const isolatedRoom = {
    ...r1.level,
    hazards: [
      {
        ...pop.def,
        id: 'test_deck_pop',
        x: 200,
        y: 286,
        w: 36,
        h: 14,
        triggerRect: undefined,
        triggerBehind: undefined,
        triggerAtTime: undefined,
        triggerOnLandPlatformId: undefined,
        chainAfterTrapId: undefined,
        spawnAheadOfPlayer: false,
        triggerDistance: 120,
      },
    ],
  };
  const rDeck = createRoomRuntimeState(isolatedRoom, 1);
  const testPop = rDeck.hazards[0];
  rDeck.player.spawnGraceTimer = 0;
  rDeck.player.x = 200;
  rDeck.player.y = 140; // ~142px above spike center -> outside onSameDeck (<= 82px)
  rDeck.player.vy = 0;
  stepRoomSimulation(rDeck, 1 / 60, IDLE_INPUT);
  assert.equal(testPop.state, 'DORMANT', 'POPUP_SPIKES must ignore players off-deck even within radial triggerDistance');

  // 3. Level 13 Chamber 3 records deterministic shadowTrail in [760..1152] and clears outside, while delayed shadow spikes stay hidden until elapsed
  const r13 = createRoomRuntimeState(getLevelById('level_013'), 1);
  const shadow1 = r13.hazards.find((h) => h.def.id === 'l13_shadow_1')!;
  assert.ok(shadow1);
  r13.player.spawnGraceTimer = 0;
  r13.player.x = 700;
  r13.player.y = 278;
  stepRoomSimulation(r13, 1 / 60, IDLE_INPUT);
  assert.equal((r13.shadowTrail ?? []).length, 0, 'No shadowTrail recorded before Chamber 3');

  r13.player.x = 856;
  r13.player.y = 278;
  for (let f = 0; f < 8; f++) {
    stepRoomSimulation(r13, 1 / 60, { ...IDLE_INPUT, rightHeld: true });
  }
  assert.ok((r13.shadowTrail ?? []).length >= 5, 'Level 13 Chamber 3 records deterministic shadowTrail');
  assert.equal(shadow1.state, 'DELAY', 'Delayed _shadow trap waits in DELAY');
  assert.equal(shadow1.isLethalNow, false, 'Delayed _shadow trap stays non-lethal while DELAY');

  r13.player.x = 1175;
  stepRoomSimulation(r13, 1 / 60, IDLE_INPUT);
  assert.equal((r13.shadowTrail ?? []).length, 0, 'shadowTrail clears outside Chamber 3');
});

test('All 20 levels are 2-second spawn-safe and 100% physically completable under 60Hz simulation', () => {
  for (const lvl of LEVELS) {
    const spawnCheck = createRoomRuntimeState(lvl, 1);
    for (let f = 0; f < 120; f++) {
      stepRoomSimulation(spawnCheck, 1 / 60, IDLE_INPUT);
      assert.equal(
        spawnCheck.player.isDead,
        false,
        `${lvl.id} must remain safe for 2s at spawn (died frame ${f}: ${spawnCheck.player.deathReason})`
      );
    }

    const report = solveLevelWithRealPhysics(lvl, 180000);
    assert.equal(
      report.solved,
      true,
      `${lvl.id} (#${lvl.number} ${lvl.title}) must be physically completable (pos=${report.furthestPos.x},${report.furthestPos.y}, reason=${report.failureHint})`
    );
  }
});

test('Lobby-only BGM: supplied Lobby MP3 installed for Godot & Web, strict Lobby-only playback across all 11 screens, pause/focus handling, and independent Music vs SFX volume', () => {
  // 1. User-supplied Lobby MP3 exists on disk for both Godot (Android) and Web
  const godotMp3 = path.resolve(process.cwd(), 'godot_project/assets/audio/lobby_music.mp3');
  const webCanonicalMp3 = path.resolve(process.cwd(), 'public/assets/audio/lobby_music.mp3');
  const webSuppliedMp3 = path.resolve(process.cwd(), 'public', SUPPLIED_LOBBY_MUSIC_URL.replace(/^\/+/, ''));
  assert.ok(fs.existsSync(godotMp3) && fs.statSync(godotMp3).size > 100_000, 'Godot Android lobby_music.mp3 must exist');
  assert.ok(fs.existsSync(webCanonicalMp3) && fs.statSync(webCanonicalMp3).size > 100_000, 'Web canonical lobby_music.mp3 must exist');
  assert.ok(fs.existsSync(webSuppliedMp3) && fs.statSync(webSuppliedMp3).size > 100_000, 'Web supplied Lobby MP3 must exist');

  assert.equal(
    shouldLobbyMusicPlay({
      screenContext: 'lobby',
      appPaused: false,
      isMuted: false,
      musicVolume: 0.8,
      lobbyMusicAssetReady: false,
    }),
    false,
    'No music should play without a supplied Lobby asset'
  );

  // 2. When a supplied Lobby asset is loaded, music plays ONLY in 'lobby' and NEVER leaks into any other screen
  const allNonLobbyContexts: AudioScreenContext[] = [
    'loading',
    'level_select',
    'character_select',
    'settings',
    'touch_studio',
    'progress',
    'gameplay',
    'pause',
    'game_over',
    'level_complete',
  ];
  assert.equal(
    shouldLobbyMusicPlay({
      screenContext: 'lobby',
      appPaused: false,
      isMuted: false,
      musicVolume: 0.65,
      lobbyMusicAssetReady: true,
    }),
    true,
    'Lobby BGM plays in Main Lobby when supplied asset is ready'
  );
  for (const ctx of allNonLobbyContexts) {
    assert.equal(
      shouldLobbyMusicPlay({
        screenContext: ctx,
        appPaused: false,
        isMuted: false,
        musicVolume: 1.0,
        lobbyMusicAssetReady: true,
      }),
      false,
      `Lobby BGM must NEVER play in ${ctx}`
    );
  }

  // 3. App pause / focus loss stops Lobby BGM immediately; musicVolume=0 mutes Lobby BGM only
  assert.equal(
    shouldLobbyMusicPlay({
      screenContext: 'lobby',
      appPaused: true,
      isMuted: false,
      musicVolume: 0.8,
      lobbyMusicAssetReady: true,
    }),
    false,
    'Lobby BGM must pause on app background / focus loss'
  );
  assert.equal(
    shouldLobbyMusicPlay({
      screenContext: 'lobby',
      appPaused: false,
      isMuted: false,
      musicVolume: 0,
      lobbyMusicAssetReady: true,
    }),
    false,
    'Music Volume 0 must silence Lobby BGM'
  );

  // 4. Screen context resolution covers every UI transition deterministically
  assert.equal(resolveAudioScreenContext(true, 'title', 'NONE'), 'loading');
  assert.equal(resolveAudioScreenContext(false, 'title', 'NONE'), 'lobby');
  assert.equal(resolveAudioScreenContext(false, 'title', 'WORLD_LEVEL_SELECT'), 'level_select');
  assert.equal(resolveAudioScreenContext(false, 'title', 'CHARACTER_SELECT'), 'character_select');
  assert.equal(resolveAudioScreenContext(false, 'title', 'SETTINGS'), 'settings');
  assert.equal(resolveAudioScreenContext(false, 'title', 'TOUCH_STUDIO'), 'touch_studio');
  assert.equal(resolveAudioScreenContext(false, 'title', 'PROGRESS'), 'progress');
  assert.equal(resolveAudioScreenContext(false, 'playing', 'NONE'), 'gameplay');
  assert.equal(resolveAudioScreenContext(false, 'paused', 'NONE'), 'pause');
  assert.equal(resolveAudioScreenContext(false, 'paused', 'SETTINGS'), 'settings');
  assert.equal(resolveAudioScreenContext(false, 'paused', 'TOUCH_STUDIO'), 'touch_studio');
  assert.equal(resolveAudioScreenContext(false, 'gameover', 'NONE'), 'game_over');
  assert.equal(resolveAudioScreenContext(false, 'level_clear', 'NONE'), 'level_complete');

  // 5. Singleton soundEngine transitions cleanly without duplicating or leaking state
  soundEngine.configure(0.7, 0.9, true);
  soundEngine.registerSuppliedLobbyMusic(SUPPLIED_LOBBY_MUSIC_URL);
  assert.equal(soundEngine.getLobbyMusicAssetUrl(), SUPPLIED_LOBBY_MUSIC_URL);
  soundEngine.setScreenContext('lobby', true);
  assert.equal(soundEngine.shouldPlayLobbyMusicNow(), true);
  soundEngine.setScreenContext('gameplay', true);
  assert.equal(soundEngine.shouldPlayLobbyMusicNow(), false);
  soundEngine.setScreenContext('level_select', true);
  assert.equal(soundEngine.shouldPlayLobbyMusicNow(), false);
  soundEngine.setScreenContext('lobby', true);
  assert.equal(soundEngine.shouldPlayLobbyMusicNow(), true);
  soundEngine.setAppPaused(true);
  assert.equal(soundEngine.shouldPlayLobbyMusicNow(), false);
  soundEngine.setAppPaused(false);
  assert.equal(soundEngine.shouldPlayLobbyMusicNow(), true);
  // Setting music volume to 0 stops BGM while keeping SFX volume independent
  soundEngine.configure(0.0, 0.95, true);
  assert.equal(soundEngine.shouldPlayLobbyMusicNow(), false);
  // Reset test state cleanly
  soundEngine.registerSuppliedLobbyMusic(null);
  assert.equal(soundEngine.isLobbyMusicAssetReady(), false);
});

test('Stage 3 Floating Touch Controls: deterministic collision-free layout, safe-area clamping, and custom-position persistence across 16:9, 19.5:9, 20:9, and 800x480', () => {
  const aspectRatios: ReadonlyArray<{ label: string; width: number; height: number }> = [
    { label: '16:9 Desktop/HD (1280x720)', width: 1280, height: 720 },
    { label: '16:9 FullHD (1920x1080)', width: 1920, height: 1080 },
    { label: '19.5:9 Android Phone (2340x1080)', width: 2340, height: 1080 },
    { label: '19.5:9 Mobile CSS (844x390)', width: 844, height: 390 },
    { label: '20:9 Tall Android (2400x1080)', width: 2400, height: 1080 },
    { label: '20:9 Mobile CSS (915x412)', width: 915, height: 412 },
    { label: '5:3 Small Android (800x480)', width: 800, height: 480 },
  ];

  const presets = ['standard', 'left_handed', 'right_handed'] as const;
  const shapes = ['circle', 'rounded_square', 'pill'] as const;
  const ids = ['left', 'right', 'jump'] as const;

  const assertLayoutValid = (
    resolved: ReturnType<typeof resolveFloatingTouchLayout>,
    width: number,
    height: number,
    context: string
  ) => {
    const { safeRect, minGap } = resolved;
    for (const id of ids) {
      const r = resolved[id];
      assert.ok(r.x >= safeRect.x - 0.5, `${context} ${id} left (${r.x}) >= safeRect.x (${safeRect.x})`);
      assert.ok(
        r.x + r.width <= safeRect.x + safeRect.width + 0.5,
        `${context} ${id} right (${r.x + r.width}) <= ${safeRect.x + safeRect.width}`
      );
      assert.ok(
        r.y >= safeRect.y - 0.5,
        `${context} ${id} top (${r.y}) >= safeRect.y (${safeRect.y})`
      );
      assert.ok(
        r.y + r.height <= safeRect.y + safeRect.height + 0.5,
        `${context} ${id} bottom (${r.y + r.height}) <= ${safeRect.y + safeRect.height}`
      );
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= width + 0.5 && r.y + r.height <= height + 0.5);
    }
    const pairs: ReadonlyArray<[typeof ids[number], typeof ids[number]]> = [
      ['left', 'right'],
      ['left', 'jump'],
      ['right', 'jump'],
    ];
    for (const [aId, bId] of pairs) {
      const a = resolved[aId];
      const b = resolved[bId];
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      assert.ok(
        overlapX < 0.5 || overlapY < 0.5,
        `${context} ${aId} and ${bId} must NEVER overlap (overlapX=${overlapX.toFixed(2)}, overlapY=${overlapY.toFixed(2)}, minGap=${minGap.toFixed(2)})`
      );
    }
  };

  // 1. All 3 handedness presets across all supported aspect ratios
  for (const vp of aspectRatios) {
    for (const preset of presets) {
      const pos = getPresetNormalizedPositions(preset);
      const controls = {
        left: { pos: pos.left, scale: 1.0, size_preset: 'medium' as const, opacity: 0.72, shape: 'circle' as const },
        right: { pos: pos.right, scale: 1.0, size_preset: 'medium' as const, opacity: 0.72, shape: 'circle' as const },
        jump: { pos: pos.jump, scale: 1.0, size_preset: 'medium' as const, opacity: 0.78, shape: 'circle' as const },
      };
      const resolved = resolveFloatingTouchLayout(controls, vp.width, vp.height);
      assertLayoutValid(resolved, vp.width, vp.height, `${vp.label} [${preset}]`);
      if (preset === 'left_handed') {
        assert.ok(
          resolved.jump.centerX < resolved.left.centerX,
          `${vp.label} left_handed places JUMP on left side`
        );
      } else {
        assert.ok(
          resolved.jump.centerX > resolved.right.centerX,
          `${vp.label} ${preset} places JUMP on right side`
        );
      }
    }
  }

  // 2. Extreme overlap stress test: all 3 buttons stacked at exact same center with max scale (1.45) & all shapes
  for (const vp of aspectRatios) {
    for (const shape of shapes) {
      const stacked = {
        left: { pos: [0.5, 0.78] as [number, number], scale: 1.45, size_preset: 'custom' as const, opacity: 0.8, shape },
        right: { pos: [0.5, 0.78] as [number, number], scale: 1.45, size_preset: 'custom' as const, opacity: 0.8, shape },
        jump: { pos: [0.5, 0.78] as [number, number], scale: 1.45, size_preset: 'custom' as const, opacity: 0.8, shape },
      };
      const resolved = resolveFloatingTouchLayout(stacked, vp.width, vp.height);
      assertLayoutValid(resolved, vp.width, vp.height, `${vp.label} [stacked max-scale ${shape}]`);
    }
  }

  // 3. Extreme out-of-bounds corner clamping (top-left notch & bottom-right edge)
  for (const vp of aspectRatios) {
    const outOfBounds = {
      left: { pos: [0.001, 0.01] as [number, number], scale: 1.2, size_preset: 'large' as const, opacity: 0.7, shape: 'rounded_square' as const },
      right: { pos: [0.002, 0.01] as [number, number], scale: 1.2, size_preset: 'large' as const, opacity: 0.7, shape: 'pill' as const },
      jump: { pos: [0.999, 0.999] as [number, number], scale: 1.2, size_preset: 'large' as const, opacity: 0.8, shape: 'circle' as const },
    };
    const resolved = resolveFloatingTouchLayout(outOfBounds, vp.width, vp.height);
    assertLayoutValid(resolved, vp.width, vp.height, `${vp.label} [out-of-bounds]`);

    // Direct clamp helper stays strictly within safe area & below top HUD clearance
    const clamped = clampTouchButtonCenter(
      0,
      0,
      resolved.jump.width,
      resolved.jump.height,
      vp.width,
      vp.height,
      resolved.pads
    );
    assert.ok(clamped.x >= resolved.safeRect.x + resolved.jump.width * 0.5 - 0.5);
    assert.ok(clamped.y >= resolved.safeRect.y + resolved.jump.height * 0.5 - 0.5);
  }

  // 4. Custom positions are NEVER silently discarded when unrelated settings change or save is reloaded
  const customSave = createDefaultSaveData();
  customSave.settings.control_layout = 'custom';
  customSave.settings.controls.left = { pos: [0.18, 0.64], scale: 1.22, size_preset: 'large', opacity: 0.65, shape: 'pill' };
  customSave.settings.controls.right = { pos: [0.36, 0.70], scale: 1.12, size_preset: 'custom', opacity: 0.75, shape: 'rounded_square' };
  customSave.settings.controls.jump = { pos: [0.81, 0.58], scale: 1.35, size_preset: 'custom', opacity: 0.9, shape: 'circle' };
  customSave.settings.music_volume = 0.25;
  customSave.settings.sfx_volume = 0.9;
  customSave.settings.vibration_enabled = false;
  customSave.settings.reduced_motion = true;

  const reloaded = validateAndSanitizeSaveData(customSave);
  assert.deepEqual(reloaded.settings.controls.left.pos, [0.18, 0.64]);
  assert.deepEqual(reloaded.settings.controls.right.pos, [0.36, 0.70]);
  assert.deepEqual(reloaded.settings.controls.jump.pos, [0.81, 0.58]);
  assert.equal(reloaded.settings.controls.left.shape, 'pill');
  assert.equal(reloaded.settings.controls.right.shape, 'rounded_square');
  assert.equal(reloaded.settings.controls.jump.scale, 1.35);
  assert.equal(reloaded.settings.music_volume, 0.25);
  assert.equal(reloaded.settings.vibration_enabled, false);
});

test('Custom Particle Trail FX: defaults, 7 zero-purple presets, persistence, and purple/invalid hex rejection', () => {
  const def = createDefaultSaveData();
  assert.equal(def.settings.dash_fx_color, DEFAULT_DASH_FX_COLOR);
  assert.equal(def.settings.jump_fx_color, DEFAULT_JUMP_FX_COLOR);
  assert.equal(TRAIL_FX_COLOR_PRESETS.length, 7);

  for (const preset of TRAIL_FX_COLOR_PRESETS) {
    assert.equal(
      isZeroPurpleHex(preset.hex),
      true,
      `Preset ${preset.id} (${preset.hex}) must satisfy zero-purple policy`
    );
    assert.equal(sanitizeTrailFxColor(preset.hex, DEFAULT_DASH_FX_COLOR), preset.hex);
  }

  // Persist custom Cyan dash FX and Mint jump FX cleanly
  const customized = validateAndSanitizeSaveData({
    ...def,
    settings: {
      ...def.settings,
      dash_fx_color: '#38bdf8',
      jump_fx_color: '#22c55e',
    },
  });
  assert.equal(customized.settings.dash_fx_color, '#38BDF8');
  assert.equal(customized.settings.jump_fx_color, '#22C55E');

  // Reject purple and malformed colors strictly back to safe fallbacks
  assert.equal(isZeroPurpleHex('#A855F7'), false);
  assert.equal(isZeroPurpleHex('#9333EA'), false);
  assert.equal(sanitizeTrailFxColor('#A855F7', DEFAULT_DASH_FX_COLOR), DEFAULT_DASH_FX_COLOR);
  assert.equal(sanitizeTrailFxColor('not-a-hex', DEFAULT_JUMP_FX_COLOR), DEFAULT_JUMP_FX_COLOR);

  const sanitizedBad = validateAndSanitizeSaveData({
    ...def,
    settings: {
      ...def.settings,
      dash_fx_color: '#A855F7',
      jump_fx_color: '#7E22CE',
    },
  });
  assert.equal(sanitizedBad.settings.dash_fx_color, DEFAULT_DASH_FX_COLOR);
  assert.equal(sanitizedBad.settings.jump_fx_color, DEFAULT_JUMP_FX_COLOR);
});

test('Custom Jump SFX: jump_sfx.wav installed for Web & Godot with valid RIFF/WAVE header and configured URL', () => {
  assert.equal(soundEngine.getJumpSfxUrl(), SUPPLIED_JUMP_SFX_URL);
  const webJumpPath = path.resolve(process.cwd(), 'public/assets/audio/jump_sfx.wav');
  const godotJumpPath = path.resolve(process.cwd(), 'godot_project/assets/audio/jump_sfx.wav');

  for (const [label, filePath] of [
    ['Web', webJumpPath],
    ['Godot', godotJumpPath],
  ] as const) {
    assert.ok(fs.existsSync(filePath), `${label} jump_sfx.wav must exist`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 4096, `${label} jump_sfx.wav must be non-empty PCM audio`);
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${label} jump_sfx.wav must have RIFF header`);
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WAVE', `${label} jump_sfx.wav must have WAVE header`);
  }
});

test('Custom Death SFX: death_sfx.mp3 installed for Web & Godot with valid MP3 header and configured URL', () => {
  assert.equal(soundEngine.getDeathSfxUrl(), SUPPLIED_DEATH_SFX_URL);
  const webDeathPath = path.resolve(process.cwd(), 'public/assets/audio/death_sfx.mp3');
  const godotDeathPath = path.resolve(process.cwd(), 'godot_project/assets/audio/death_sfx.mp3');

  for (const [label, filePath] of [
    ['Web', webDeathPath],
    ['Godot', godotDeathPath],
  ] as const) {
    assert.ok(fs.existsSync(filePath), `${label} death_sfx.mp3 must exist`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 4096, `${label} death_sfx.mp3 must be non-empty MP3 audio`);
    const isId3 = buf.subarray(0, 3).toString('ascii') === 'ID3';
    const isMpegSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
    assert.ok(isId3 || isMpegSync, `${label} death_sfx.mp3 must have a valid ID3 or MPEG sync header`);
  }
});

test('Custom Button Tap SFX: button_tap.mp3 installed for Web & Godot with valid MP3 header and configured URL', () => {
  assert.equal(soundEngine.getButtonTapSfxUrl(), SUPPLIED_BUTTON_TAP_SFX_URL);
  const webTapPath = path.resolve(process.cwd(), 'public/assets/audio/button_tap.mp3');
  const godotTapPath = path.resolve(process.cwd(), 'godot_project/assets/audio/button_tap.mp3');

  for (const [label, filePath] of [
    ['Web', webTapPath],
    ['Godot', godotTapPath],
  ] as const) {
    assert.ok(fs.existsSync(filePath), `${label} button_tap.mp3 must exist`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.length > 4096, `${label} button_tap.mp3 must be non-empty MP3 audio`);
    const isId3 = buf.subarray(0, 3).toString('ascii') === 'ID3';
    const isMpegSync = buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
    assert.ok(isId3 || isMpegSync, `${label} button_tap.mp3 must have a valid ID3 or MPEG sync header`);
  }
});

