import {
  BladeBehaviorMode,
  HazardDef,
  LevelDefinition,
  PlatformDef,
  RealityState,
  ResolvedFollowingSpikePattern,
  RoomRuntimeState,
  RuntimeDoorSequenceStepState,
  RuntimeFakeDoorState,
  RuntimeHazardState,
  RuntimePlatformState,
  RuntimeSwitchState,
  SurfaceModifier,
} from './types';

const DEFAULT_FOLLOW_PATTERN_POOL: ResolvedFollowingSpikePattern[] = [
  'BEHIND_PLAYER',
  'SWEEP_RTL',
  'SWEEP_LTR',
];

export function resolveFollowingSpikePattern(
  def: HazardDef,
  levelNumber: number,
  encounterIndex: number
): ResolvedFollowingSpikePattern {
  const raw = def.followPattern;
  if (raw === 'BEHIND_PLAYER' || raw === 'SWEEP_RTL' || raw === 'SWEEP_LTR') {
    return raw;
  }
  const pool =
    def.patternPool && def.patternPool.length > 0
      ? def.patternPool
      : DEFAULT_FOLLOW_PATTERN_POOL;
  const seedOffset = Math.trunc(def.patternSeed ?? 0);
  const hash = Math.abs(
    ((levelNumber * 1103 + encounterIndex * 419 + seedOffset * 257 + 37) * 7919 +
      104729) %
      1000003
  );
  return pool[hash % pool.length];
}

export interface StepInputState {
  leftHeld: boolean;
  rightHeld: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  realityFlipJustPressed: boolean;
  echoJustPressed: boolean;
  abilityPulseJustPressed?: boolean;
}

export interface StepSimulationResult {
  events: string[];
  levelCompletedNow: boolean;
  levelFailedNow?: boolean;
}

// ============================================================================
// DETERMINISTIC 2D PLATFORMER PHYSICS CONSTANTS (Synced 1:1 with Godot)
// ============================================================================
export const LOGICAL_ROOM_W = 640;
export const LOGICAL_ROOM_H = 360;
export const MOVE_SPEED = 212;
export const GROUND_ACCEL = 2300;
export const GROUND_DECEL = 3600;
export const ICE_DECEL = 320;
export const AIR_ACCEL = 1720;
export const JUMP_SPEED = 376;
export const JUMP_HOLD_BOOST = 225;
export const VARIABLE_JUMP_CUT = 0.52;
export const MIN_JUMP_THRUST_TIME = 0.075;
export const GRAVITY_ACCEL = 920;
export const FALL_GRAVITY_MULT = 1.38;
export const MAX_FALL_SPEED = 520;
export const COYOTE_TIME_MAX = 0.135;
export const JUMP_BUFFER_MAX = 0.15;
export const MIN_SAFE_SPAWN_CLEARANCE = 42;

export const ENTRY_OPEN_DUR = 0.2;
export const ENTRY_WALK_DUR = 0.34;
export const ENTRY_CLOSE_DUR = 0.2;
export const ENTRY_DONE_DUR = 0.16;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function moveToward(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

export function aabbIntersects(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function resolveBladeMode(def: HazardDef): BladeBehaviorMode {
  if (def.bladeMode) return def.bladeMode;
  if (def.type === 'WALL_BLADE_EMERGE') return 'WALL_EMERGE';
  if (def.moveAxis === 'y' && def.moveRange) return 'PATROL_VERTICAL';
  if (def.moveAxis === 'x' && def.moveRange) return 'PATROL_HORIZONTAL';
  return 'STATIONARY_SPIN';
}

export function isBladeInitiallyDormant(def: HazardDef): boolean {
  const mode = resolveBladeMode(def);
  return (
    mode === 'WALL_EMERGE' ||
    mode === 'VERTICAL_WALL_EMERGE' ||
    mode === 'TRIGGER_ACTIVATE'
  );
}

export function isVerticalTrident(def: HazardDef): boolean {
  if (def.tridentAxis === 'VERTICAL') return true;
  if (def.tridentAxis === 'HORIZONTAL') return false;
  return typeof def.dashTargetY === 'number' && typeof def.dashTargetX !== 'number';
}

export function isBladeVisibleInRoom(
  haz: RuntimeHazardState,
  roomWidth = 640,
  roomHeight = 360
): boolean {
  if (haz.state === 'DORMANT' || haz.state === 'DELAY') return false;
  const hx = haz.currentX;
  const hy = haz.currentY;
  const hw = haz.def.w;
  const hh = haz.def.h;
  if (hx + hw <= 16 || hx >= roomWidth - 16 || hy + hh <= 20 || hy >= roomHeight - 8) {
    return false;
  }
  return true;
}

export function getWallTridentHitbox(
  haz: RuntimeHazardState,
  roomWidth = 640,
  roomHeight = 360
): { x: number; y: number; w: number; h: number } | null {
  if (haz.state !== 'ACTIVE' || !haz.isLethalNow || haz.def.isFakeDecoy) return null;
  const hx = haz.currentX;
  const hy = haz.currentY;
  const hw = haz.def.w;
  const hh = haz.def.h;
  if (isVerticalTrident(haz.def)) {
    const pointingDown = (haz.def.dashTargetY ?? hy + 100) > haz.def.y;
    const minY = pointingDown && typeof haz.def.slotCoord === 'number' ? haz.def.slotCoord : 24;
    const maxY =
      !pointingDown && typeof haz.def.slotCoord === 'number'
        ? haz.def.slotCoord
        : roomHeight - 12;
    const visTop = Math.max(minY, hy + 2);
    const visBot = Math.min(maxY, hy + hh - 2);
    if (visBot <= visTop + 3) return null;
    return {
      x: hx + 2,
      y: visTop,
      w: Math.max(4, hw - 4),
      h: visBot - visTop,
    };
  }
  const pointingLeft = (haz.def.dashTargetX ?? hx) < haz.def.x;
  const minX = !pointingLeft && typeof haz.def.slotCoord === 'number' ? haz.def.slotCoord : 16;
  const maxX =
    pointingLeft && typeof haz.def.slotCoord === 'number'
      ? haz.def.slotCoord
      : roomWidth - 16;
  const visLeft = Math.max(minX, hx + 2);
  const visRight = Math.min(maxX, hx + hw - 2);
  if (visRight <= visLeft + 3) return null;
  return {
    x: visLeft,
    y: hy + 2,
    w: visRight - visLeft,
    h: Math.max(4, hh - 4),
  };
}

export function evaluatePlatformSolidity(
  def: PlatformDef,
  _reality: RealityState,
  _ruleVariant: 'A' | 'B',
  anchorActive: boolean,
  chaosShifted: boolean,
  localTriggered = false
): boolean {
  if (def.appearOnChaosOnly) return chaosShifted;
  switch (def.visibility ?? 'ALWAYS') {
    case 'ALWAYS':
    case 'INVISIBLE_CLUE':
      return true;
    case 'FAKE_WALL':
    case 'DISAPPEARING_CEILING':
      return !localTriggered;
    case 'APPEAR_ON_TRIGGER':
      return chaosShifted || localTriggered;
    case 'BRIDGE_WHEN_ANCHORED':
      return anchorActive || chaosShifted;
    case 'DECOY_FAKE':
      return false;
    default:
      return true;
  }
}

export function evaluateHazardVisibility(def: HazardDef, reality: RealityState): boolean {
  switch (def.visibility ?? 'ALWAYS') {
    case 'NORMAL_ONLY':
      return reality === 'NORMAL';
    case 'DISTORTED_ONLY':
      return reality === 'DISTORTED';
    default:
      return true;
  }
}

function buildDoorSequenceState(level: LevelDefinition): RuntimeDoorSequenceStepState[] {
  const rawSeq =
    level.doorSequence && level.doorSequence.length > 0
      ? level.doorSequence
      : [
          {
            id: 'genuine_exit',
            x: level.door.x,
            y: level.door.y,
            w: level.door.w,
            h: level.door.h,
            isGenuine: true,
            appearTrigger: 'IMMEDIATE' as const,
            fakeBehavior: 'VANISH_ADVANCE' as const,
            triggerRadius: 26,
            dodgesOnceTo: level.door.dodgesOnceTo,
            dodgeTriggerDistance: level.door.dodgeTriggerDistance,
            dodgeSpeed: level.door.dodgeSpeed,
          },
        ];

  return rawSeq.map((step, idx) => {
    const isFirstImmediate =
      idx === 0 && (step.appearTrigger ?? 'IMMEDIATE') === 'IMMEDIATE';
    return {
      def: {
        ...step,
        isGenuine: idx === rawSeq.length - 1,
      },
      state: isFirstImmediate ? 'VISIBLE' : 'HIDDEN',
      animAlpha: isFirstImmediate ? 1 : 0,
      openAmount: 0,
      stateTimer: 0,
      currentX: step.x,
      currentY: step.y,
      targetX: step.x,
      targetY: step.y,
      hasDodged: false,
    };
  });
}

export function createRoomRuntimeState(
  level: LevelDefinition,
  attemptCount = 1,
  checkpoint?: RoomRuntimeState['activeCheckpoint']
): RoomRuntimeState {
  const roomWidth = Math.max(LOGICAL_ROOM_W, level.roomWidth ?? LOGICAL_ROOM_W);
  const roomHeight = Math.max(LOGICAL_ROOM_H, level.roomHeight ?? LOGICAL_ROOM_H);
  const startX = checkpoint ? checkpoint.spawnX : level.spawn.x;
  const startY = checkpoint ? checkpoint.spawnY : level.spawn.y;

  const platforms: RuntimePlatformState[] = level.platforms.map((def) => ({
    def,
    currentX: def.x,
    currentY: def.y,
    prevX: def.x,
    prevY: def.y,
    vx: 0,
    vy: 0,
    isSolid: evaluatePlatformSolidity(def, 'NORMAL', 'A', false, false, false),
    crumbleState: 'STABLE',
    crumbleTimer: 0,
    fallVelocityY: 0,
    dangerTimer: 0,
    dangerActiveTimer: 0,
    isDangerousNow: false,
    localTriggered: false,
    crushTriggered: false,
    crushPhase: 'IDLE',
    crushTimer: 0,
  }));

  const switches: RuntimeSwitchState[] = [];

  let followEncounterIndex = 0;
  const hazards: RuntimeHazardState[] = level.hazards.map((def) => {
    const htype = def.type ?? 'STATIC_SPIKES';
    const isBlade = htype === 'SAW_GEAR' || htype === 'WALL_BLADE_EMERGE';
    const bladeMode = resolveBladeMode(def);
    const initiallyDormant =
      htype === 'POPUP_SPIKES' ||
      htype === 'FOLLOWING_SPIKES' ||
      htype === 'FALLING_CEILING_SPIKE' ||
      htype === 'RETRACTING_SPIKES' ||
      htype === 'WALL_TRIDENT' ||
      htype === 'CHASING_SAW_BLADE' ||
      Boolean(def.hiddenUntilTrigger) ||
      (isBlade && isBladeInitiallyDormant(def));

    const resolvedFollowPattern =
      htype === 'FOLLOWING_SPIKES'
        ? resolveFollowingSpikePattern(def, level.number, followEncounterIndex++)
        : undefined;

    const isLethalStart = !initiallyDormant && !def.isFakeDecoy;
    const startState: RuntimeHazardState['state'] = initiallyDormant ? 'DORMANT' : 'ACTIVE';

    return {
      def,
      currentX: def.x,
      currentY: def.y,
      baseX: def.x,
      baseY: def.y,
      state: startState,
      timer: def.initialDelay ?? def.cyclePhase ?? 0,
      isLethalNow: isLethalStart && evaluateHazardVisibility(def, 'NORMAL'),
      fallVy: 0,
      dashTriggered: false,
      vx: 0,
      vy: 0,
      spinAngle: 0,
      tridentState: 'DORMANT',
      tridentTimer: 0,
      tridentAxis: isVerticalTrident(def) ? 'VERTICAL' : 'HORIZONTAL',
      tridentDirection: 1,
      tridentTotalSpan: Math.max(
        1,
        isVerticalTrident(def)
          ? Math.abs((def.dashTargetY ?? def.y) - def.y)
          : Math.abs((def.dashTargetX ?? def.x) - def.x)
      ),
      bladeMode,
      bladeState: initiallyDormant ? 'DORMANT' : 'ACTIVE',
      bladeTimer: def.initialDelay ?? def.cyclePhase ?? 0,
      bladePauseTimer: 0,
      bladePhase: def.movePhase ?? def.phaseOffset ?? 0,
      bladeSpinDir: def.spinDir ?? 1,
      bladeSpinSpeed: def.spinSpeed ?? 11,
      bladePatrolDir: 1,
      bladeActivatedOnce: false,
      bladeAnchorX: def.x,
      bladeAnchorY: def.y,
      bladeTargetX: def.dashTargetX ?? def.x,
      bladeTargetY: def.dashTargetY ?? def.y,
      bladeRetractProgress: 0,
      followActive: false,
      followDir: 0,
      followPattern: resolvedFollowPattern,
      followPhase: 'DORMANT',
      emergeProgress: initiallyDormant ? 0 : 1,
      activeAge: initiallyDormant ? 0 : 1,
      sweepCompleted: false,
      isFakeDecoy: Boolean(def.isFakeDecoy),
      landedFloor: false,
    };
  });

  const doorSequence = buildDoorSequenceState(level);
  const activeStep = doorSequence[0];
  const initialFakeDoors: RuntimeFakeDoorState[] = (level.fakeDoors ?? []).map((fd) => ({
    def: fd,
    currentX: fd.x,
    currentY: fd.y,
    targetX: fd.x,
    targetY: fd.y,
    visible: fd.startsVisible !== false,
    triggered: false,
    moveSpeed: fd.moveSpeed ?? 340,
  }));
  const initialCameraX = clamp(
    startX + 8 - LOGICAL_ROOM_W * 0.42,
    0,
    Math.max(0, roomWidth - LOGICAL_ROOM_W)
  );
  const initialCameraY = clamp(
    startY + 11 - LOGICAL_ROOM_H * 0.5,
    0,
    Math.max(0, roomHeight - LOGICAL_ROOM_H)
  );

  return {
    level,
    roomWidth,
    roomHeight,
    cameraX: initialCameraX,
    cameraY: initialCameraY,
    roomRotationDeg: 0,
    visualRotationDeg: 0,
    triggeredRotationIds: [],
    player: {
      x: startX,
      y: startY,
      w: 16,
      h: 22,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      gravityDir: 1,
      gravityScale: 1,
      controlsReversed: false,
      controlsReverseTimer: 0,
      surfaceModifier: 'NORMAL',
      coyoteTimer: COYOTE_TIME_MAX,
      jumpBufferTimer: 0,
      jumpAirTimer: 0,
      teleportCooldown: 0,
      scaleX: 1,
      scaleY: 1,
      animState: 'idle',
      distanceWalked: 0,
      jumpCount: 0,
      idleTimer: 0,
      abilityPulseTimer: 0,
      hitFlashTimer: 0,
      isDead: false,
      deathTimer: 0,
      deathReason: null,
      spawnGraceTimer: 0.35,
      bounceAirLockTimer: 0,
    },
    activeCheckpoint: checkpoint ? { ...checkpoint } : undefined,
    activatedCheckpointIds: checkpoint ? [checkpoint.id] : [],
    bossState: undefined,
    realityState: 'NORMAL',
    realityCooldown: 0,
    activeRuleVariant: 'A',
    currentRuleText: level.ruleCardText,
    doorState: 'OPEN',
    doorX: activeStep ? activeStep.currentX : level.door.x,
    doorY: activeStep ? activeStep.currentY : level.door.y,
    targetDoorX: activeStep ? activeStep.targetX : level.door.x,
    targetDoorY: activeStep ? activeStep.targetY : level.door.y,
    doorHasDodged: false,
    doorUnlockAnimTimer: 0,
    doorSequence,
    doorSequenceIndex: 0,
    doorAnimAlpha: activeStep ? activeStep.animAlpha : 1,
    doorOpenAmount: 0,
    doorEntryPhase: '',
    doorEntryTimer: 0,
    doorEntryStartPos: { x: startX, y: startY },
    doorEntryTargetPos: { x: startX, y: startY },
    playerVisualScale: 1,
    playerVisualAlpha: 1,
    fakeDoors: initialFakeDoors,
    doorDeceptionStarted: false,
    doorDeceptionTimer: 0,
    doorTimedMovesDone: [],
    doorApproachMovesDone: [],
    activatedSymbols: 0,
    requiredSymbols: 0,
    landedPlatformIds: [],
    completedTrapIds: [],
    platforms,
    switches,
    hazards,
    anchorActive: checkpoint?.anchorActive ?? false,
    fragmentCollected: checkpoint?.fragmentCollected ?? false,
    echoMode: 'IDLE',
    echoFrames: [],
    echoPlaybackIdx: 0,
    echoGhost: {
      active: false,
      x: startX,
      y: startY,
      w: 16,
      h: 22,
      facing: 1,
      gravityDir: 1,
    },
    triggeredChaosIds: [],
    activeWarning: null,
    chaosShifted: false,
    elapsedTime: 0,
    hitstopTimer: 0,
    cameraTrauma: 0,
    doorPopTimer: 0,
    spikeSparkTimer: 0,
    preLandSvy: 0,
    statusBanner: null,
    statusBannerTimer: 0,
    completedAtMs: null,
    attemptCount,
    shadowTrail: [],
  };
}

export function respawnFromCheckpoint(
  state: RoomRuntimeState
): RoomRuntimeState {
  return createRoomRuntimeState(state.level, state.attemptCount + 1, state.activeCheckpoint);
}

export function respawnFromDeathKeepingKeys(
  state: RoomRuntimeState
): RoomRuntimeState {
  return createRoomRuntimeState(state.level, state.attemptCount + 1, state.activeCheckpoint);
}

function shapedPatrolWave(angle: number, endpointPause: number): number {
  const s = Math.sin(angle);
  if (endpointPause <= 0.01) return s;
  const k = clamp(1 + endpointPause * 1.4, 1, 2.2);
  return clamp(s * k, -1, 1);
}

function checkExtraTrapTriggers(
  def: HazardDef,
  px: number,
  py: number,
  pw: number,
  ph: number,
  elapsedTime: number,
  completedTrapIds: string[],
  landedPlatformIds: string[]
): boolean {
  if (def.chainAfterTrapId) {
    return completedTrapIds.includes(def.chainAfterTrapId);
  }
  if (def.triggerOnLandPlatformId && landedPlatformIds.includes(def.triggerOnLandPlatformId)) {
    return true;
  }
  if (typeof def.triggerAtTime === 'number' && elapsedTime >= def.triggerAtTime) {
    return true;
  }
  if (def.triggerRect) {
    const r = def.triggerRect;
    if (aabbIntersects(px, py, pw, ph, r.x, r.y, r.w, r.h)) {
      return true;
    }
  }
  return false;
}

function stepBladeBehavior(
  haz: RuntimeHazardState,
  state: RoomRuntimeState,
  dt: number
): string {
  const def = haz.def;
  const mode = haz.bladeMode;
  const ox = def.x;
  const oy = def.y;
  const hw = def.w;
  const hh = def.h;
  const spinDir = def.spinDir ?? 1;
  const baseSpin = def.spinSpeed ?? 11;
  const px = state.player.x;
  const py = state.player.y;
  const pw = state.player.w;
  const ph = state.player.h;
  const pcx = px + pw * 0.5;
  const pcy = py + ph * 0.5;
  const spawnGrace = state.player.spawnGraceTimer ?? 0;
  let cue = '';

  switch (mode) {
    case 'STATIONARY_SPIN': {
      haz.state = 'ACTIVE';
      haz.bladeState = 'ACTIVE';
      haz.isLethalNow = true;
      haz.currentX = ox;
      haz.currentY = oy;
      haz.spinAngle = (haz.spinAngle ?? 0) + baseSpin * spinDir * dt;
      break;
    }

    case 'PATROL_HORIZONTAL': {
      haz.state = 'ACTIVE';
      haz.bladeState = 'ACTIVE';
      haz.isLethalNow = true;
      const rangeX = def.moveRange ?? 42;
      const spdX = def.moveSpeed ?? 2.4;
      const phsX = def.movePhase ?? def.phaseOffset ?? 0;
      const wave = shapedPatrolWave(
        state.elapsedTime * spdX + phsX,
        def.endpointPause ?? 0
      );
      haz.currentX = ox + wave * rangeX;
      haz.currentY = oy;
      haz.spinAngle =
        (haz.spinAngle ?? 0) + (baseSpin + Math.abs(spdX) * 1.5) * spinDir * dt;
      break;
    }

    case 'PATROL_VERTICAL': {
      haz.state = 'ACTIVE';
      haz.bladeState = 'ACTIVE';
      haz.isLethalNow = true;
      const rangeY = def.moveRange ?? 38;
      const spdY = def.moveSpeed ?? 2.4;
      const phsY = def.movePhase ?? def.phaseOffset ?? 0;
      const wave = shapedPatrolWave(
        state.elapsedTime * spdY + phsY,
        def.endpointPause ?? 0
      );
      haz.currentX = ox;
      haz.currentY = oy + wave * rangeY;
      haz.spinAngle =
        (haz.spinAngle ?? 0) + (baseSpin + Math.abs(spdY) * 1.5) * spinDir * dt;
      break;
    }

    case 'TIMED_SURGE': {
      haz.state = 'ACTIVE';
      haz.isLethalNow = true;
      const tx = def.dashTargetX ?? ox;
      const ty = def.dashTargetY ?? oy;
      const dashSpd = def.dashSpeed ?? 255;
      const retSpd = def.returnSpeed ?? dashSpd * 0.65;
      const waitDur = def.cycleWait ?? 1.05;
      const holdDur = def.holdDuration ?? 0.28;

      if (haz.bladeState === 'ACTIVE' || haz.bladeState === 'DORMANT') {
        haz.bladeState = 'EMERGE';
        haz.bladeTimer = 0;
      }

      if (haz.bladeState === 'DELAY') {
        haz.currentX = ox;
        haz.currentY = oy;
        haz.spinAngle = (haz.spinAngle ?? 0) + baseSpin * 0.7 * spinDir * dt;
        haz.bladeTimer += dt;
        if (haz.bladeTimer >= waitDur) {
          haz.bladeState = 'EMERGE';
          haz.bladeTimer = 0;
        }
      } else if (haz.bladeState === 'EMERGE') {
        haz.spinAngle = (haz.spinAngle ?? 0) + baseSpin * 2.2 * spinDir * dt;
        haz.currentX = moveToward(haz.currentX, tx, dashSpd * dt);
        haz.currentY = moveToward(haz.currentY, ty, dashSpd * dt);
        if (Math.hypot(haz.currentX - tx, haz.currentY - ty) <= 0.8) {
          haz.currentX = tx;
          haz.currentY = ty;
          haz.bladeState = 'HOLD';
          haz.bladeTimer = holdDur;
        }
      } else if (haz.bladeState === 'HOLD') {
        haz.spinAngle = (haz.spinAngle ?? 0) + baseSpin * 1.4 * spinDir * dt;
        haz.bladeTimer -= dt;
        if (haz.bladeTimer <= 0) {
          haz.bladeState = 'RETRACT';
        }
      } else if (haz.bladeState === 'RETRACT') {
        haz.spinAngle = (haz.spinAngle ?? 0) + baseSpin * spinDir * dt;
        haz.currentX = moveToward(haz.currentX, ox, retSpd * dt);
        haz.currentY = moveToward(haz.currentY, oy, retSpd * dt);
        if (Math.hypot(haz.currentX - ox, haz.currentY - oy) <= 0.8) {
          haz.currentX = ox;
          haz.currentY = oy;
          haz.bladeState = 'DELAY';
          haz.bladeTimer = 0;
          haz.bladeActivatedOnce = true;
        }
      }
      break;
    }

    case 'WALL_EMERGE': {
      const targetX = def.dashTargetX ?? 320;
      const trigX = def.triggerX ?? 320;
      const spd = def.dashSpeed ?? 300;
      const holdDur = def.holdDuration ?? 0.24;
      const retMult = def.retractMultiplier ?? 0.8;
      const bandY = def.triggerBandY?.[1] ?? 92;
      const delayS = def.activationDelay ?? 0;
      const behindMode = Boolean(def.triggerBehind);
      const chasesLeft = targetX < ox;
      const hcy = oy + hh * 0.5;

      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.currentX = ox;
        haz.currentY = oy;
        if (spawnGrace <= 0 && !haz.dashTriggered) {
          const distMouth = Math.hypot(pcx - (ox + hw * 0.5), pcy - hcy);
          let hitTrig = false;
          if (distMouth >= 26) {
            if (
              def.chainAfterTrapId ||
              def.triggerOnLandPlatformId ||
              typeof def.triggerAtTime === 'number' ||
              def.triggerRect
            ) {
              hitTrig = checkExtraTrapTriggers(
                def,
                px,
                py,
                pw,
                ph,
                state.elapsedTime,
                state.completedTrapIds,
                state.landedPlatformIds
              );
            } else if (Math.abs(pcy - hcy) <= bandY) {
              if (behindMode) {
                hitTrig = !chasesLeft ? px >= trigX : px <= trigX;
              } else {
                hitTrig = chasesLeft ? px >= trigX : px <= trigX;
              }
            }
          }
          if (hitTrig) {
            haz.dashTriggered = true;
            if (def.predictiveFollow) {
              const lead = def.predictiveLead ?? 0.24;
              const predY = pcy + state.player.vy * lead - hh * 0.5;
              haz.currentY = clamp(predY, Math.max(24, oy - 48), Math.min(state.roomHeight - 40, oy + 48));
            }
            if (delayS > 0.01) {
              haz.state = 'DELAY';
              haz.timer = delayS;
            } else {
              haz.state = 'ACTIVE';
              haz.timer = 0;
              haz.isLethalNow = !Boolean(def.isFakeDecoy);
              cue = 'blade_chase';
            }
          }
        }
      } else if (haz.state === 'DELAY') {
        haz.isLethalNow = false;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          if (def.predictiveFollow) {
            const lead = def.predictiveLead ?? 0.24;
            const predY = pcy + state.player.vy * lead - hh * 0.5;
            haz.currentY = clamp(predY, Math.max(24, oy - 48), Math.min(state.roomHeight - 40, oy + 48));
          }
          haz.state = 'ACTIVE';
          haz.timer = 0;
          haz.isLethalNow = !Boolean(def.isFakeDecoy);
          cue = 'blade_chase';
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = !Boolean(def.isFakeDecoy);
        haz.spinAngle = (haz.spinAngle ?? 0) + 26 * spinDir * dt;
        if (haz.timer <= 0) {
          haz.currentX = moveToward(haz.currentX, targetX, spd * dt);
          if (Math.abs(haz.currentX - targetX) <= 1.2) {
            haz.currentX = targetX;
            haz.timer = holdDur;
          }
        } else {
          haz.timer -= dt;
          if (haz.timer <= 0) {
            haz.state = 'COOLDOWN';
            haz.isLethalNow = false;
          }
        }
      } else if (haz.state === 'COOLDOWN') {
        haz.isLethalNow = false;
        haz.spinAngle = (haz.spinAngle ?? 0) + 15 * spinDir * dt;
        haz.currentX = moveToward(haz.currentX, ox, spd * retMult * dt);
        if (Math.abs(haz.currentX - ox) <= 1.2) {
          haz.currentX = ox;
          haz.state = 'DORMANT';
          haz.bladeActivatedOnce = true;
        }
      }
      break;
    }

    case 'VERTICAL_WALL_EMERGE': {
      const targetY = def.dashTargetY ?? 180;
      const trigX = def.triggerX ?? ox;
      const spd = def.dashSpeed ?? 300;
      const holdDur = def.holdDuration ?? 0.24;
      const retMult = def.retractMultiplier ?? 0.8;
      const bandX = def.triggerBandX?.[1] ?? 60;
      const delayS = def.activationDelay ?? 0;
      const hcx = ox + hw * 0.5;

      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.currentX = ox;
        haz.currentY = oy;
        if (spawnGrace <= 0 && !haz.dashTriggered) {
          const distOrigin = Math.hypot(pcx - hcx, pcy - (oy + hh * 0.5));
          let hitV = false;
          if (distOrigin >= MIN_SAFE_SPAWN_CLEARANCE) {
            if (
              def.chainAfterTrapId ||
              def.triggerOnLandPlatformId ||
              typeof def.triggerAtTime === 'number' ||
              def.triggerRect
            ) {
              hitV = checkExtraTrapTriggers(
                def,
                px,
                py,
                pw,
                ph,
                state.elapsedTime,
                state.completedTrapIds,
                state.landedPlatformIds
              );
            } else if (typeof def.triggerX === 'number') {
              hitV = Math.abs(pcx - trigX) <= bandX;
            } else {
              hitV = Math.abs(pcx - hcx) <= bandX;
            }
          }
          if (hitV) {
            haz.dashTriggered = true;
            if (def.predictiveFollow) {
              const lead = def.predictiveLead ?? 0.28;
              const predX = pcx + state.player.vx * lead - hw * 0.5;
              haz.currentX = clamp(predX, Math.max(20, ox - 56), Math.min(state.roomWidth - 44, ox + 56));
            }
            if (delayS > 0.01) {
              haz.state = 'DELAY';
              haz.timer = delayS;
            } else {
              haz.state = 'ACTIVE';
              haz.timer = 0;
              haz.isLethalNow = !Boolean(def.isFakeDecoy);
              cue = 'blade_chase';
            }
          }
        }
      } else if (haz.state === 'DELAY') {
        haz.isLethalNow = false;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          if (def.predictiveFollow) {
            const lead = def.predictiveLead ?? 0.28;
            const predX = pcx + state.player.vx * lead - hw * 0.5;
            haz.currentX = clamp(predX, Math.max(20, ox - 56), Math.min(state.roomWidth - 44, ox + 56));
          }
          haz.state = 'ACTIVE';
          haz.timer = 0;
          haz.isLethalNow = !Boolean(def.isFakeDecoy);
          cue = 'blade_chase';
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = !Boolean(def.isFakeDecoy);
        haz.spinAngle = (haz.spinAngle ?? 0) + 26 * spinDir * dt;
        if (haz.timer <= 0) {
          haz.currentY = moveToward(haz.currentY, targetY, spd * dt);
          if (Math.abs(haz.currentY - targetY) <= 1.2) {
            haz.currentY = targetY;
            haz.timer = holdDur;
          }
        } else {
          haz.timer -= dt;
          if (haz.timer <= 0) {
            haz.state = 'COOLDOWN';
            haz.isLethalNow = false;
          }
        }
      } else if (haz.state === 'COOLDOWN') {
        haz.isLethalNow = false;
        haz.spinAngle = (haz.spinAngle ?? 0) + 15 * spinDir * dt;
        haz.currentY = moveToward(haz.currentY, oy, spd * retMult * dt);
        if (Math.abs(haz.currentY - oy) <= 1.2) {
          haz.currentY = oy;
          haz.state = 'DORMANT';
          haz.bladeActivatedOnce = true;
        }
      }
      break;
    }

    case 'TRIGGER_ACTIVATE': {
      const originX = ox + hw * 0.5;
      const originY = oy + hh * 0.5;
      const delayS = def.activationDelay ?? 0;
      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.currentX = ox;
        haz.currentY = oy;
        if (spawnGrace <= 0 && !haz.dashTriggered) {
          const distP = Math.hypot(pcx - originX, pcy - originY);
          let trigHit = false;
          if (distP >= MIN_SAFE_SPAWN_CLEARANCE) {
            if (
              def.chainAfterTrapId ||
              def.triggerOnLandPlatformId ||
              typeof def.triggerAtTime === 'number' ||
              def.triggerRect
            ) {
              trigHit = checkExtraTrapTriggers(
                def,
                px,
                py,
                pw,
                ph,
                state.elapsedTime,
                state.completedTrapIds,
                state.landedPlatformIds
              );
            } else if (typeof def.triggerX === 'number') {
              const bandT = def.triggerBandY?.[1] ?? 92;
              if (Math.abs(pcy - originY) <= bandT) {
                trigHit = def.triggerX <= originX ? px >= def.triggerX : px <= def.triggerX;
              }
            } else if (typeof def.triggerDistance === 'number') {
              trigHit = distP <= def.triggerDistance;
            }
          }
          if (trigHit) {
            haz.dashTriggered = true;
            if (delayS > 0.01) {
              haz.state = 'DELAY';
              haz.timer = delayS;
            } else {
              haz.state = 'ACTIVE';
              haz.isLethalNow = true;
              haz.bladeTimer = 0;
              haz.timer = 0;
              cue = 'blade_chase';
            }
          }
        }
      } else if (haz.state === 'DELAY') {
        haz.isLethalNow = false;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          const distNow = Math.hypot(pcx - originX, pcy - originY);
          if (distNow >= MIN_SAFE_SPAWN_CLEARANCE * 0.75) {
            haz.state = 'ACTIVE';
            haz.isLethalNow = true;
            haz.bladeTimer = 0;
            haz.timer = 0;
            cue = 'blade_chase';
          }
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = true;
        haz.bladeTimer += dt;
        haz.spinAngle = (haz.spinAngle ?? 0) + baseSpin * 1.9 * spinDir * dt;
        if (typeof def.dashTargetX === 'number' || typeof def.dashTargetY === 'number') {
          const dstX = def.dashTargetX ?? ox;
          const dstY = def.dashTargetY ?? oy;
          const tSpd = def.dashSpeed ?? 220;
          const rem = Math.hypot(dstX - haz.currentX, dstY - haz.currentY);
          const nx =
            rem > 0.001
              ? haz.currentX + ((dstX - haz.currentX) / rem) * Math.min(rem, tSpd * dt)
              : dstX;
          const ny =
            rem > 0.001
              ? haz.currentY + ((dstY - haz.currentY) / rem) * Math.min(rem, tSpd * dt)
              : dstY;
          haz.currentX = nx;
          haz.currentY = ny;
          if (def.retractAfterHold && Math.hypot(nx - dstX, ny - dstY) <= 1.2) {
            if (haz.timer <= 0) {
              haz.timer = def.holdDuration ?? 0.28;
            } else {
              haz.timer -= dt;
              if (haz.timer <= 0) {
                haz.state = 'COOLDOWN';
                haz.isLethalNow = false;
              }
            }
          }
        } else if (def.moveAxis && def.moveRange) {
          const rT = def.moveRange;
          const sT = def.moveSpeed ?? 2.5;
          const offT = Math.sin(haz.bladeTimer * sT) * rT;
          haz.currentX = ox + (def.moveAxis === 'x' ? offT : 0);
          haz.currentY = oy + (def.moveAxis === 'y' ? offT : 0);
        }
      } else if (haz.state === 'COOLDOWN') {
        haz.isLethalNow = false;
        haz.spinAngle = (haz.spinAngle ?? 0) + baseSpin * spinDir * dt;
        const retSpd = (def.dashSpeed ?? 220) * 0.78;
        const rem = Math.hypot(ox - haz.currentX, oy - haz.currentY);
        haz.currentX =
          rem > 0.001
            ? haz.currentX + ((ox - haz.currentX) / rem) * Math.min(rem, retSpd * dt)
            : ox;
        haz.currentY =
          rem > 0.001
            ? haz.currentY + ((oy - haz.currentY) / rem) * Math.min(rem, retSpd * dt)
            : oy;
        if (Math.hypot(haz.currentX - ox, haz.currentY - oy) <= 1.2) {
          haz.currentX = ox;
          haz.currentY = oy;
          haz.state = 'DORMANT';
          haz.bladeActivatedOnce = true;
        }
      }
      break;
    }
  }
  return cue;
}

function stepWallTrident(
  haz: RuntimeHazardState,
  state: RoomRuntimeState,
  dt: number
): string {
  const def = haz.def;
  const px = state.player.x;
  const py = state.player.y;
  const pw = state.player.w;
  const ph = state.player.h;
  const pcx = px + pw * 0.5;
  const pcy = py + ph * 0.5;
  const ox = def.x;
  const oy = def.y;
  const hw = def.w;
  const hh = def.h;
  const vertical = isVerticalTrident(def);
  const spd = def.dashSpeed ?? 370;
  const retSpd = def.retractSpeed ?? spd * 0.74;
  const holdDur = clamp(def.holdDuration ?? 0.42, 0.2, 1.4);
  const delayS = def.activationDelay ?? 0;
  const spawnGrace = state.player.spawnGraceTimer ?? 0;
  let cue = '';

  if (vertical) {
    const targetY = def.dashTargetY ?? oy + 140;
    const trigX = def.triggerX ?? ox;
    const bandX = def.triggerBandX?.[1] ?? 58;
    const emergesDown = targetY > oy;
    const hcx = ox + hw * 0.5;
    const slotY = def.slotCoord ?? (emergesDown ? 24 : 348);

    if (haz.state === 'DORMANT') {
      haz.isLethalNow = false;
      haz.currentX = ox;
      haz.currentY = oy;
      if (spawnGrace <= 0 && !haz.dashTriggered) {
        const distMouth = Math.hypot(pcx - hcx, pcy - slotY);
        let hitV = false;
        if (distMouth >= 28) {
          if (
            def.chainAfterTrapId ||
            def.triggerOnLandPlatformId ||
            typeof def.triggerAtTime === 'number' ||
            def.triggerRect
          ) {
            hitV = checkExtraTrapTriggers(
              def,
              px,
              py,
              pw,
              ph,
              state.elapsedTime,
              state.completedTrapIds,
              state.landedPlatformIds
            );
          } else if (typeof def.triggerX === 'number') {
            hitV = Math.abs(pcx - trigX) <= bandX;
          } else {
            hitV = Math.abs(pcx - hcx) <= bandX;
          }
        }
      if (hitV) {
          haz.dashTriggered = true;
          if (def.predictiveFollow) {
            const lead = def.predictiveLead ?? 0.28;
            const predX = pcx + state.player.vx * lead - hw * 0.5;
            haz.currentX = clamp(predX, Math.max(20, ox - 56), Math.min(state.roomWidth - 44, ox + 56));
          }
          if (delayS > 0.01) {
            haz.state = 'DELAY';
            haz.timer = delayS;
          } else {
            haz.state = 'ACTIVE';
            haz.timer = 0;
            haz.isLethalNow = !Boolean(def.isFakeDecoy);
            cue = 'trident_thrust';
          }
        }
      }
    } else if (haz.state === 'DELAY') {
      haz.isLethalNow = false;
      haz.timer -= dt;
      if (haz.timer <= 0) {
        if (def.predictiveFollow) {
          const lead = def.predictiveLead ?? 0.28;
          const predX = pcx + state.player.vx * lead - hw * 0.5;
          haz.currentX = clamp(predX, Math.max(20, ox - 56), Math.min(state.roomWidth - 44, ox + 56));
        }
        haz.state = 'ACTIVE';
        haz.timer = 0;
        haz.isLethalNow = !Boolean(def.isFakeDecoy);
        cue = 'trident_thrust';
      }
    } else if (haz.state === 'ACTIVE') {
      haz.isLethalNow = !Boolean(def.isFakeDecoy);
      if (haz.timer <= 0) {
        const distRem = Math.abs(haz.currentY - targetY);
        const totalSpan = Math.max(1, Math.abs(oy - targetY));
        const easeK = clamp(0.55 + 0.7 * (distRem / totalSpan), 0.55, 1.2);
        haz.currentY = moveToward(haz.currentY, targetY, spd * easeK * dt);
        if (Math.abs(haz.currentY - targetY) <= 0.8) {
          haz.currentY = targetY;
          haz.timer = holdDur;
        }
      } else {
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.state = 'COOLDOWN';
          haz.isLethalNow = false;
        }
      }
    } else if (haz.state === 'COOLDOWN') {
      haz.isLethalNow = false;
      haz.currentY = moveToward(haz.currentY, oy, retSpd * dt);
      if (Math.abs(haz.currentY - oy) <= 0.8) {
        haz.currentY = oy;
        haz.state = 'DORMANT';
        haz.bladeActivatedOnce = true;
      }
    }
    return cue;
  }

  // Horizontal wall-emerging trident
  const targetX = def.dashTargetX ?? ox;
  const trigX = def.triggerX ?? ox;
  const bandY = def.triggerBandY?.[1] ?? 78;
  const emergesLeftward = targetX < ox;
  const hcy = oy + hh * 0.5;
  const wallSlotX =
    def.slotCoord ?? (emergesLeftward ? state.roomWidth - 16 : 16);

  if (haz.state === 'DORMANT') {
    haz.isLethalNow = false;
    haz.currentX = ox;
    haz.currentY = oy;
    if (spawnGrace <= 0 && !haz.dashTriggered) {
      const distSlot = Math.hypot(pcx - wallSlotX, pcy - hcy);
      let hitTrig = false;
      if (distSlot >= 24) {
        if (
          def.chainAfterTrapId ||
          def.triggerOnLandPlatformId ||
          typeof def.triggerAtTime === 'number' ||
          def.triggerRect
        ) {
          hitTrig = checkExtraTrapTriggers(
            def,
            px,
            py,
            pw,
            ph,
            state.elapsedTime,
            state.completedTrapIds,
            state.landedPlatformIds
          );
        } else if (Math.abs(pcy - hcy) <= bandY) {
          if (typeof def.triggerDistance === 'number') {
            hitTrig = distSlot <= def.triggerDistance;
          } else if (def.triggerBehind) {
            hitTrig = emergesLeftward ? px <= trigX : px >= trigX;
          } else {
            hitTrig = emergesLeftward ? px >= trigX : px <= trigX;
          }
        }
      }
      if (hitTrig) {
        haz.dashTriggered = true;
        if (def.predictiveFollow) {
          const lead = def.predictiveLead ?? 0.24;
          const predY = pcy + state.player.vy * lead - hh * 0.5;
          haz.currentY = clamp(predY, Math.max(24, oy - 48), Math.min(state.roomHeight - 36, oy + 48));
        }
        if (delayS > 0.01) {
          haz.state = 'DELAY';
          haz.timer = delayS;
        } else {
          haz.state = 'ACTIVE';
          haz.timer = 0;
          haz.isLethalNow = !Boolean(def.isFakeDecoy);
          cue = 'trident_thrust';
        }
      }
    }
  } else if (haz.state === 'DELAY') {
    haz.isLethalNow = false;
    haz.timer -= dt;
    if (haz.timer <= 0) {
      if (def.predictiveFollow) {
        const lead = def.predictiveLead ?? 0.24;
        const predY = pcy + state.player.vy * lead - hh * 0.5;
        haz.currentY = clamp(predY, Math.max(24, oy - 48), Math.min(state.roomHeight - 36, oy + 48));
      }
      haz.state = 'ACTIVE';
      haz.timer = 0;
      haz.isLethalNow = !Boolean(def.isFakeDecoy);
      cue = 'trident_thrust';
    }
  } else if (haz.state === 'ACTIVE') {
    haz.isLethalNow = !Boolean(def.isFakeDecoy);
    if (haz.timer <= 0) {
      const distRem = Math.abs(haz.currentX - targetX);
      const totalSpan = Math.max(1, Math.abs(ox - targetX));
      const easeK = clamp(0.55 + 0.7 * (distRem / totalSpan), 0.55, 1.2);
      haz.currentX = moveToward(haz.currentX, targetX, spd * easeK * dt);
      if (Math.abs(haz.currentX - targetX) <= 0.8) {
        haz.currentX = targetX;
        haz.timer = holdDur;
      }
    } else {
      haz.timer -= dt;
      if (haz.timer <= 0) {
        haz.state = 'COOLDOWN';
        haz.isLethalNow = false;
      }
    }
  } else if (haz.state === 'COOLDOWN') {
    haz.isLethalNow = false;
    haz.currentX = moveToward(haz.currentX, ox, retSpd * dt);
    if (Math.abs(haz.currentX - ox) <= 0.8) {
      haz.currentX = ox;
      haz.state = 'DORMANT';
      haz.bladeActivatedOnce = true;
    }
  }
  return cue;
}

function wakeLinkedTrap(state: RoomRuntimeState, trapId: string | undefined): void {
  if (!trapId) return;
  for (const haz of state.hazards) {
    if (haz.def.id === trapId && haz.state === 'DORMANT') {
      const ht = haz.def.type ?? 'STATIC_SPIKES';
      if (ht === 'POPUP_SPIKES' || ht === 'STATIC_SPIKES' || ht === 'CEILING_SPIKES' || ht === 'MOVING_SPIKES') {
        haz.state = 'ACTIVE';
        haz.timer = 0;
        haz.emergeProgress = 1;
        haz.isLethalNow = !Boolean(haz.def.isFakeDecoy);
        haz.bladeActivatedOnce = true;
      } else if (
        ht === 'WALL_BLADE_EMERGE' ||
        ht === 'SAW_GEAR' ||
        ht === 'WALL_TRIDENT'
      ) {
        haz.dashTriggered = true;
        haz.state = 'ACTIVE';
        haz.timer = 0;
        haz.isLethalNow = !Boolean(haz.def.isFakeDecoy);
      }
    }
  }
}

function stepDoorSequence(
  state: RoomRuntimeState,
  dt: number,
  events: string[]
): boolean {
  const idx = state.doorSequenceIndex;
  if (idx < 0 || idx >= state.doorSequence.length) {
    return false;
  }
  const cur = state.doorSequence[idx];
  // Committed entry lock: NEVER move or alter real door identity once player commits to entering!
  if (cur.state === 'ENTERING' || cur.state === 'DONE' || state.doorEntryPhase !== '') {
    return false;
  }

  const px = state.player.x;
  const py = state.player.y;
  const pw = state.player.w;
  const ph = state.player.h;
  const pcx = px + pw * 0.5;
  const pcy = py + ph * 0.5;
  const dec = state.level.doorDeception;

  // 1. Start deception timer when entering authored deception zone (or immediately if no zone)
  if (dec) {
    if (!state.doorDeceptionStarted) {
      if (!dec.zoneRect) {
        if ((dec.timedMoves?.length ?? 0) > 0) {
          state.doorDeceptionStarted = true;
        }
      } else {
        const zr = dec.zoneRect;
        if (aabbIntersects(px, py, pw, ph, zr.x, zr.y, zr.w, zr.h)) {
          state.doorDeceptionStarted = true;
        }
      }
    }
    if (state.doorDeceptionStarted) {
      state.doorDeceptionTimer = (state.doorDeceptionTimer ?? 0) + dt;
    }
  }

  // 2. Update identical lethal fake doors (visibility, smooth swap movement, lethal touch)
  for (const fd of state.fakeDoors) {
    if (!fd.visible) {
      const hitAppearX =
        typeof fd.def.appearX === 'number' && px >= fd.def.appearX;
      const hitAppearTime =
        typeof fd.def.appearAtDeceptionTime === 'number' &&
        Boolean(state.doorDeceptionStarted) &&
        (state.doorDeceptionTimer ?? 0) >= fd.def.appearAtDeceptionTime;
      if (hitAppearX || hitAppearTime) {
        fd.visible = true;
      }
    }
    if (!fd.visible) continue;
    const fspd = fd.moveSpeed ?? fd.def.moveSpeed ?? 340;
    fd.currentX = moveToward(fd.currentX, fd.targetX, fspd * dt);
    fd.currentY = moveToward(fd.currentY, fd.targetY, fspd * dt);
    if (
      aabbIntersects(
        px,
        py,
        pw,
        ph,
        fd.currentX + 3,
        fd.currentY + 3,
        fd.def.w - 6,
        fd.def.h - 5
      )
    ) {
      fd.triggered = true;
      if (fd.def.lethalOnTouch !== false) {
        killPlayer(state, 'FAKE EXIT DOOR TRAP!', events);
        return true;
      }
    }
  }

  // 3. Timed & Approach-Triggered Door Deception (only while genuine door is visible & uncommitted)
  if (dec && cur.def.isGenuine && cur.state === 'VISIBLE') {
    const doneTimed = state.doorTimedMovesDone ?? (state.doorTimedMovesDone = []);
    const doneApproach = state.doorApproachMovesDone ?? (state.doorApproachMovesDone = []);

    if (state.doorDeceptionStarted && dec.timedMoves) {
      dec.timedMoves.forEach((tm, tIdx) => {
        if (doneTimed.includes(tIdx)) return;
        if ((state.doorDeceptionTimer ?? 0) >= tm.atTime) {
          doneTimed.push(tIdx);
          const mspd = tm.speed ?? 360;
          cur.moveSpeed = mspd;
          if (tm.swapWithFakeId) {
            const targetFake = state.fakeDoors.find((f) => f.def.id === tm.swapWithFakeId);
            if (targetFake) {
              const oldRx = cur.currentX;
              const oldRy = cur.currentY;
              cur.targetX = targetFake.currentX;
              cur.targetY = targetFake.currentY;
              targetFake.targetX = oldRx;
              targetFake.targetY = oldRy;
              targetFake.moveSpeed = mspd;
              targetFake.visible = true;
            }
          } else {
            if (tm.leaveFakeAtOldPos) {
              state.fakeDoors.push({
                def: {
                  id: `spawned_fake_${state.fakeDoors.length}`,
                  x: cur.currentX,
                  y: cur.currentY,
                  w: cur.def.w,
                  h: cur.def.h,
                  lethalOnTouch: true,
                  startsVisible: true,
                  moveSpeed: mspd,
                },
                currentX: cur.currentX,
                currentY: cur.currentY,
                targetX: cur.currentX,
                targetY: cur.currentY,
                visible: true,
                triggered: false,
                moveSpeed: mspd,
              });
            }
            if (typeof tm.targetX === 'number') cur.targetX = tm.targetX;
            if (typeof tm.targetY === 'number') cur.targetY = tm.targetY;
          }
          state.doorPopTimer = 0.08;
          events.push('trap_activate');
        }
      });
    }

    if (dec.approachMoves) {
      dec.approachMoves.forEach((am, aIdx) => {
        if (doneApproach.includes(aIdx)) return;
        let hitAm = false;
        if (am.triggerRect) {
          const r = am.triggerRect;
          hitAm = aabbIntersects(px, py, pw, ph, r.x, r.y, r.w, r.h);
        } else if (typeof am.triggerDistance === 'number') {
          const dcxA = cur.currentX + cur.def.w * 0.5;
          const dcyA = cur.currentY + cur.def.h * 0.5;
          hitAm = Math.hypot(pcx - dcxA, pcy - dcyA) <= am.triggerDistance;
        } else if (typeof am.triggerX === 'number') {
          hitAm = px >= am.triggerX;
        }
        if (hitAm) {
          doneApproach.push(aIdx);
          const amSpd = am.speed ?? 340;
          cur.moveSpeed = amSpd;
          if (am.leaveFakeAtOldPos) {
            state.fakeDoors.push({
              def: {
                id: `approach_fake_${state.fakeDoors.length}`,
                x: cur.currentX,
                y: cur.currentY,
                w: cur.def.w,
                h: cur.def.h,
                lethalOnTouch: true,
                startsVisible: true,
                moveSpeed: amSpd,
              },
              currentX: cur.currentX,
              currentY: cur.currentY,
              targetX: cur.currentX,
              targetY: cur.currentY,
              visible: true,
              triggered: false,
              moveSpeed: amSpd,
            });
          }
          cur.targetX = am.targetX;
          cur.targetY = am.targetY;
          state.doorHasDodged = true;
          state.doorPopTimer = 0.08;
          events.push('trap_activate');
        }
      });
    }
  }

  if (cur.state === 'HIDDEN') {
    const trig = cur.def.appearTrigger ?? 'IMMEDIATE';
    let shouldAppear = false;
    if (trig === 'IMMEDIATE' || trig === ('AFTER_PREVIOUS' as string)) {
      shouldAppear = true;
    } else if (trig === 'X_THRESHOLD') {
      if (px >= (cur.def.appearX ?? 140)) shouldAppear = true;
    } else if (trig === 'ENTER_REGION' && cur.def.appearRect) {
      const r = cur.def.appearRect;
      if (aabbIntersects(px, py, pw, ph, r.x, r.y, r.w, r.h)) shouldAppear = true;
    } else if (trig === 'LAND_PLATFORM' && cur.def.appearOnLandPlatformId) {
      if (state.landedPlatformIds.includes(cur.def.appearOnLandPlatformId)) {
        shouldAppear = true;
      }
    } else if (trig === 'AFTER_TRAP' && cur.def.appearAfterTrapId) {
      if (state.completedTrapIds.includes(cur.def.appearAfterTrapId)) {
        shouldAppear = true;
      }
    } else if (trig === 'TIME_ELAPSED') {
      if (state.elapsedTime >= (cur.def.appearAtTime ?? 1.5)) {
        shouldAppear = true;
      }
    }

    if (shouldAppear) {
      cur.state = 'APPEARING';
      cur.animAlpha = 0;
      cur.openAmount = 0;
      state.doorPopTimer = 0.08;
      events.push('door_appear');
    }
  } else if (cur.state === 'APPEARING') {
    cur.animAlpha = Math.min(1, cur.animAlpha + dt * 4.5);
    if (cur.animAlpha >= 1) {
      cur.state = 'VISIBLE';
    }
  } else if (cur.state === 'VISIBLE') {
    cur.animAlpha = 1;
    const dx = cur.currentX;
    const dy = cur.currentY;
    const dw = cur.def.w;
    const dh = cur.def.h;
    const dcx = dx + dw * 0.5;
    const dcy = dy + dh * 0.5;

    if (cur.def.isGenuine && !cur.hasDodged && cur.def.dodgesOnceTo) {
      const dist = Math.hypot(pcx - dcx, pcy - dcy);
      if (dist <= (cur.def.dodgeTriggerDistance ?? 48)) {
        cur.hasDodged = true;
        state.doorHasDodged = true;
        cur.targetX = cur.def.dodgesOnceTo.x;
        cur.targetY = cur.def.dodgesOnceTo.y;
        cur.moveSpeed = cur.def.dodgeSpeed ?? 320;
        state.doorPopTimer = 0.08;
        events.push('trap_activate');
      }
    }

    let isMovingNow = false;
    if (
      Math.abs(cur.currentX - cur.targetX) > 1 ||
      Math.abs(cur.currentY - cur.targetY) > 1
    ) {
      const dspd = cur.moveSpeed ?? cur.def.dodgeSpeed ?? 320;
      cur.currentX = moveToward(cur.currentX, cur.targetX, dspd * dt);
      cur.currentY = moveToward(cur.currentY, cur.targetY, dspd * dt);
      if (
        Math.abs(cur.currentX - cur.targetX) > 1 ||
        Math.abs(cur.currentY - cur.targetY) > 1
      ) {
        isMovingNow = true;
      }
    }

    const overlapsDoor = aabbIntersects(
      px,
      py,
      pw,
      ph,
      cur.currentX + 2,
      cur.currentY + 2,
      dw - 4,
      dh - 2
    );

    if (cur.def.isGenuine) {
      if (overlapsDoor && !isMovingNow) {
        cur.state = 'ENTERING';
        state.doorEntryPhase = 'OPENING';
        state.doorEntryTimer = 0;
        state.doorEntryStartPos = { x: px, y: py };
        state.doorEntryTargetPos = {
          x: cur.currentX + (dw - pw) * 0.5,
          y: cur.currentY + dh - ph - 1,
        };
        state.player.facing = state.doorEntryTargetPos.x >= px ? 1 : -1;
        state.player.vx = 0;
        state.player.vy = 0;
        state.player.onGround = true;
        state.playerVisualScale = 1;
        state.playerVisualAlpha = 1;
        events.push('door_open');
        state.doorX = cur.currentX;
        state.doorY = cur.currentY;
        state.doorAnimAlpha = cur.animAlpha;
        state.doorOpenAmount = cur.openAmount;
        return true;
      }
    } else {
      const fBeh = (cur.def.fakeBehavior as string | undefined) ?? 'LETHAL';
      if (fBeh === 'LETHAL') {
        if (overlapsDoor) {
          killPlayer(state, 'FAKE EXIT DOOR TRAP!', events);
          return true;
        }
        const nextStep =
          idx + 1 < state.doorSequence.length ? state.doorSequence[idx + 1] : undefined;
        const bypassedFake =
          Boolean(nextStep) &&
          (nextStep!.def.appearTrigger ?? 'IMMEDIATE') === 'X_THRESHOLD' &&
          typeof nextStep!.def.appearX === 'number' &&
          px >= Math.max(cur.currentX + dw + 48, nextStep!.def.appearX);
        if (bypassedFake) {
          cur.state = 'VANISHING';
          cur.stateTimer = 0.14;
          events.push('door_vanish');
        }
      } else {
        const trigDist = Math.hypot(
          pcx - (cur.currentX + dw * 0.5),
          pcy - (cur.currentY + dh * 0.5)
        );
        const nextStep =
          idx + 1 < state.doorSequence.length ? state.doorSequence[idx + 1] : undefined;
        const bypassedFake =
          Boolean(nextStep) &&
          (nextStep!.def.appearTrigger ?? 'IMMEDIATE') === 'X_THRESHOLD' &&
          typeof nextStep!.def.appearX === 'number' &&
          px >= Math.max(cur.currentX + dw + 48, nextStep!.def.appearX);
        if (overlapsDoor || trigDist <= (cur.def.triggerRadius ?? 26) || bypassedFake) {
          cur.state = 'VANISHING';
          cur.stateTimer = bypassedFake ? 0.14 : 0.24;
          if (!bypassedFake && cur.def.fakeBehavior === 'TRAP_ADVANCE' && cur.def.linkedTrapId) {
            wakeLinkedTrap(state, cur.def.linkedTrapId);
          }
          events.push('door_vanish');
        }
      }
    }
  } else if (cur.state === 'VANISHING') {
    cur.stateTimer -= dt;
    cur.animAlpha = clamp(cur.stateTimer / 0.24, 0, 1);
    if (cur.stateTimer <= 0) {
      cur.animAlpha = 0;
      cur.state = 'DONE';
      state.doorSequenceIndex += 1;
      if (state.doorSequenceIndex < state.doorSequence.length) {
        state.doorSequence[state.doorSequenceIndex].state = 'HIDDEN';
      }
    }
  }

  const active = state.doorSequence[state.doorSequenceIndex];
  if (active) {
    state.doorX = active.currentX;
    state.doorY = active.currentY;
    state.targetDoorX = active.targetX;
    state.targetDoorY = active.targetY;
    state.doorAnimAlpha = active.animAlpha;
    state.doorOpenAmount = active.openAmount;
  }
  return false;
}

function stepDoorEntryAnimation(
  state: RoomRuntimeState,
  dt: number,
  events: string[]
): StepSimulationResult {
  state.elapsedTime += dt;
  state.doorEntryTimer += dt;
  const active = state.doorSequence[state.doorSequenceIndex];

  if (state.doorEntryPhase === 'OPENING') {
    const t = clamp(state.doorEntryTimer / ENTRY_OPEN_DUR, 0, 1);
    const smooth = t * t * (3 - 2 * t);
    state.doorOpenAmount = smooth;
    if (active) active.openAmount = smooth;
    state.player.x = lerp(
      state.doorEntryStartPos.x,
      lerp(state.doorEntryStartPos.x, state.doorEntryTargetPos.x, 0.28),
      smooth
    );
    state.player.y = lerp(
      state.doorEntryStartPos.y,
      state.doorEntryTargetPos.y,
      smooth * 0.45
    );
    if (state.doorEntryTimer >= ENTRY_OPEN_DUR) {
      state.doorEntryPhase = 'ENTERING';
      state.doorEntryTimer = 0;
      state.doorEntryStartPos = { x: state.player.x, y: state.player.y };
      state.doorOpenAmount = 1;
      if (active) active.openAmount = 1;
    }
  } else if (state.doorEntryPhase === 'ENTERING') {
    const t = clamp(state.doorEntryTimer / ENTRY_WALK_DUR, 0, 1);
    const smooth = t * t * (3 - 2 * t);
    state.player.x = lerp(state.doorEntryStartPos.x, state.doorEntryTargetPos.x, smooth);
    state.player.y = lerp(state.doorEntryStartPos.y, state.doorEntryTargetPos.y, smooth);
    state.playerVisualScale = lerp(1.0, 0.68, smooth);
    state.playerVisualAlpha = clamp(1.0 - smooth * 1.12, 0, 1);
    if (state.doorEntryTimer >= ENTRY_WALK_DUR) {
      state.doorEntryPhase = 'CLOSING';
      state.doorEntryTimer = 0;
      state.playerVisualAlpha = 0;
      events.push('door_close');
    }
  } else if (state.doorEntryPhase === 'CLOSING') {
    const t = clamp(state.doorEntryTimer / ENTRY_CLOSE_DUR, 0, 1);
    const smooth = t * t * (3 - 2 * t);
    state.doorOpenAmount = 1 - smooth;
    if (active) active.openAmount = state.doorOpenAmount;
    if (state.doorEntryTimer >= ENTRY_CLOSE_DUR) {
      state.doorEntryPhase = 'COMPLETE';
      state.doorEntryTimer = 0;
      state.doorOpenAmount = 0;
      if (active) active.openAmount = 0;
    }
  } else if (state.doorEntryPhase === 'COMPLETE') {
    if (state.doorEntryTimer >= ENTRY_DONE_DUR) {
      state.doorEntryPhase = '';
      state.doorState = 'COMPLETED';
      state.player.animState = 'celebrate';
      state.completedAtMs = Math.max(1, Math.round(state.elapsedTime * 1000));
      events.push('level_complete');
      return { events, levelCompletedNow: true };
    }
  }

  return { events, levelCompletedNow: false };
}

function collidesWithOtherSolid(
  state: RoomRuntimeState,
  candX: number,
  candY: number,
  ignorePlat: RuntimePlatformState
): boolean {
  const pw = state.player.w;
  const ph = state.player.h;
  for (const other of state.platforms) {
    if (other === ignorePlat || !other.isSolid) continue;
    if (aabbIntersects(candX, candY, pw, ph, other.currentX, other.currentY, other.def.w, other.def.h)) {
      return true;
    }
  }
  return false;
}

function killPlayer(state: RoomRuntimeState, reason: string, events: string[]): void {
  if (state.player.isDead || state.doorEntryPhase !== '') return;
  state.player.isDead = true;
  state.player.deathTimer = 0.16;
  state.player.deathReason = reason;
  state.player.animState = 'death';
  state.player.vx = 0;
  state.player.vy = -135 * state.player.gravityDir;
  state.player.hitFlashTimer = 0.16;
  state.hitstopTimer = 0.042;
  state.cameraTrauma = 1;
  state.statusBanner = reason;
  state.statusBannerTimer = 1.25;
  events.push('player_death');
}

export function stepRoomSimulation(
  state: RoomRuntimeState,
  dtRaw: number,
  input: StepInputState,
  reducedMotion = false
): StepSimulationResult {
  const dt = Math.min(Math.max(dtRaw, 0.0001), 0.05);
  const events: string[] = [];

  if (state.cameraTrauma > 0) {
    state.cameraTrauma = Math.max(0, state.cameraTrauma - dt * 2.2);
  }
  state.doorPopTimer = Math.max(0, (state.doorPopTimer ?? 0) - dt);
  state.spikeSparkTimer = Math.max(0, (state.spikeSparkTimer ?? 0) - dt);
  state.player.scaleX = lerp(state.player.scaleX, 1, clamp(14 * dt, 0, 1));
  state.player.scaleY = lerp(state.player.scaleY, 1, clamp(14 * dt, 0, 1));
  if (state.statusBannerTimer > 0) {
    state.statusBannerTimer -= dt;
    if (state.statusBannerTimer <= 0) state.statusBanner = null;
  }

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return {
      events,
      levelCompletedNow: false,
      levelFailedNow: false,
    };
  }

  if (state.doorEntryPhase !== '') {
    return stepDoorEntryAnimation(state, dt, events);
  }

  if (state.player.isDead) {
    state.player.deathTimer -= dt;
    return {
      events,
      levelCompletedNow: false,
      levelFailedNow: false,
    };
  }

  state.elapsedTime += dt;
  state.player.spawnGraceTimer = Math.max(
    0,
    (state.player.spawnGraceTimer ?? 0) - dt
  );
  state.player.bounceAirLockTimer = Math.max(
    0,
    (state.player.bounceAirLockTimer ?? 0) - dt
  );
  state.player.teleportCooldown = Math.max(0, state.player.teleportCooldown - dt);

  // 0. Positional Chaos Events
  const activeStep = state.doorSequence[state.doorSequenceIndex];
  for (const cev of state.level.chaosEvents) {
    if (state.triggeredChaosIds.includes(cev.id)) continue;
    let hit = false;
    if (cev.triggerType === 'X_THRESHOLD' && state.player.x >= cev.threshold) {
      hit = true;
    } else if (cev.triggerType === 'NEAR_DOOR' && activeStep) {
      const dist = Math.hypot(
        state.player.x - activeStep.currentX,
        state.player.y - activeStep.currentY
      );
      if (dist <= cev.threshold) hit = true;
    } else if (
      cev.triggerType === 'IDLE_WAIT' &&
      state.player.idleTimer >= cev.threshold
    ) {
      hit = true;
    } else if (
      cev.triggerType === 'JUMP_COUNT' &&
      state.player.jumpCount >= cev.threshold
    ) {
      hit = true;
    }

    if (hit) {
      state.triggeredChaosIds.push(cev.id);
      if (
        cev.effectType === 'SPAWN_SAFETY_BRIDGE' ||
        cev.effectType === 'SHIFT_PLATFORMS' ||
        cev.effectType === 'REVEAL_TRUE_EXIT'
      ) {
        state.chaosShifted = true;
      }
      events.push('chaos_shift');
    }
  }

  // 1. Update Platforms (triggers, crushers, crumbling, moving)
  const spawnGrace = state.player.spawnGraceTimer ?? 0;
  const pcx = state.player.x + state.player.w * 0.5;
  const pcy = state.player.y + state.player.h * 0.5;

  for (const plat of state.platforms) {
    const d = plat.def;
    plat.prevX = plat.currentX;
    plat.prevY = plat.currentY;

    const platCx = plat.currentX + d.w * 0.5;
    const platCy = plat.currentY + d.h * 0.5;
    const onSameDeck =
      Math.abs(pcy - platCy) <= 96 ||
      Math.abs(state.player.y + state.player.h - plat.currentY) <= 72 ||
      (pcy >= plat.currentY - 96 && pcy <= plat.currentY + d.h + 96) ||
      (d.visibility === 'DISAPPEARING_CEILING' && state.roomHeight <= 400);

    if (!plat.localTriggered) {
      if (d.chainAfterTrapId && state.completedTrapIds.includes(d.chainAfterTrapId)) {
        plat.localTriggered = true;
        events.push('trap_activate');
      } else if (d.triggerOnLandPlatformId && state.landedPlatformIds.includes(d.triggerOnLandPlatformId)) {
        plat.localTriggered = true;
        events.push('trap_activate');
      } else if (d.triggerRect) {
        const r = d.triggerRect;
        if (aabbIntersects(state.player.x, state.player.y, state.player.w, state.player.h, r.x, r.y, r.w, r.h)) {
          plat.localTriggered = true;
          events.push('trap_activate');
        }
      } else if (typeof d.triggerX === 'number' && onSameDeck) {
        const trigX = d.triggerX;
        const hitLR =
          trigX <= d.x + d.w * 0.5 &&
          state.player.x >= trigX &&
          state.player.x <= d.x + d.w + 48;
        const hitRL =
          trigX > d.x + d.w * 0.5 &&
          state.player.x <= trigX &&
          state.player.x + state.player.w >= d.x - 48;
        if (hitLR || hitRL) {
          plat.localTriggered = true;
          events.push('trap_activate');
        }
      } else if (typeof d.triggerDistance === 'number') {
        if (Math.hypot(pcx - platCx, pcy - platCy) <= d.triggerDistance) {
          plat.localTriggered = true;
          events.push('trap_activate');
        }
      }
    }

    if (
      typeof d.crushProximityX === 'number' &&
      !plat.crushTriggered &&
      (plat.crushPhase ?? 'IDLE') === 'IDLE'
    ) {
      const proxX = d.crushProximityX;
      const crushT = d.crushTargetY ?? d.y;
      const impactCy = crushT < d.y ? (d.y + crushT) * 0.5 : crushT + d.h * 0.5;
      if (Math.abs(pcy - impactCy) <= 78 && spawnGrace <= 0) {
        const inLR =
          proxX <= d.x + d.w * 0.5 &&
          state.player.x >= proxX &&
          state.player.x <= d.x + d.w + 44;
        const inRL =
          proxX > d.x + d.w * 0.5 &&
          state.player.x <= proxX &&
          state.player.x + state.player.w >= d.x - 44;
        const closeH = Math.abs(pcx - platCx) <= 36;
        if (inLR || inRL || closeH) {
          plat.crushTriggered = true;
          plat.crushPhase = 'SLAMMING';
          events.push('crush_slam');
        }
      }
    }

    if (
      typeof d.fallProximityX === 'number' &&
      plat.crumbleState === 'STABLE' &&
      onSameDeck &&
      state.player.x >= d.fallProximityX
    ) {
      plat.crumbleState = 'SHAKING';
      plat.crumbleTimer = 0.08;
    }

    if (plat.crumbleState === 'SHAKING') {
      plat.crumbleTimer -= dt;
      if (plat.crumbleTimer <= 0) {
        if (d.fallOnTouch || typeof d.fallProximityX === 'number') {
          if (plat.fallVelocityY === 0) {
            events.push('crumble');
          }
          plat.fallVelocityY += 960 * dt;
          plat.currentY += plat.fallVelocityY * dt;
          if (plat.currentY > state.roomHeight + 40) {
            plat.crumbleState = 'CRUMBLED';
            plat.crumbleTimer = 2.4;
          }
        } else {
          plat.crumbleState = 'CRUMBLED';
          plat.crumbleTimer = 1.9;
          events.push('crumble');
        }
      }
    } else if (plat.crumbleState === 'CRUMBLED') {
      plat.crumbleTimer -= dt;
      if (plat.crumbleTimer <= 0) {
        plat.crumbleState = 'STABLE';
        plat.currentY = d.y;
        plat.fallVelocityY = 0;
      }
    }

    if (plat.dangerTimer > 0) {
      plat.dangerTimer -= dt;
      if (plat.dangerTimer <= 0) {
        plat.isDangerousNow = true;
        plat.dangerActiveTimer = 1.35;
        events.push('spike_emerge');
      }
    } else if (plat.isDangerousNow) {
      plat.dangerActiveTimer = (plat.dangerActiveTimer ?? 1.35) - dt;
      if ((plat.dangerActiveTimer ?? 0) <= 0) {
        plat.isDangerousNow = false;
      }
    }

    let bx = d.x;
    let by = d.y;
    const platShifted = state.chaosShifted || plat.localTriggered;
    if (platShifted) {
      if (typeof d.chaosTargetX === 'number') bx = d.chaosTargetX;
      if (typeof d.chaosTargetY === 'number') by = d.chaosTargetY;
    }

    if (plat.crushPhase === 'COOLDOWN') {
      plat.crushTimer = (plat.crushTimer ?? 0) - dt;
      if ((plat.crushTimer ?? 0) <= 0) {
        plat.crushPhase = 'IDLE';
        plat.crushTriggered = false;
      }
    }

    if (plat.crushTriggered && typeof d.crushTargetY === 'number') {
      const cspd = d.crushSpeed ?? 340;
      const ty = d.crushTargetY;
      if (plat.crushPhase === 'SLAMMING') {
        plat.currentY = moveToward(plat.currentY, ty, cspd * dt);
        if (Math.abs(plat.currentY - ty) <= 0.5) {
          plat.currentY = ty;
          plat.crushPhase = 'HOLDING';
          plat.crushTimer = 0.72;
          state.cameraTrauma = Math.max(state.cameraTrauma, 0.55);
        }
      } else if (plat.crushPhase === 'HOLDING') {
        plat.crushTimer = (plat.crushTimer ?? 0) - dt;
        if ((plat.crushTimer ?? 0) <= 0) {
          plat.crushPhase = 'RETRACTING';
        }
      } else if (plat.crushPhase === 'RETRACTING') {
        plat.currentY = moveToward(plat.currentY, d.y, cspd * 0.55 * dt);
        if (Math.abs(plat.currentY - d.y) <= 0.5) {
          plat.currentY = d.y;
          plat.crushTriggered = false;
          plat.crushPhase = 'COOLDOWN';
          plat.crushTimer = 0.65;
        }
      }
    } else if (
      d.moveAxis &&
      typeof d.moveRange === 'number' &&
      typeof d.moveSpeed === 'number' &&
      plat.crumbleState !== 'CRUMBLED'
    ) {
      const dirSign = d.reverseOnChaos && platShifted ? -1 : 1;
      const off =
        Math.sin(state.elapsedTime * d.moveSpeed * dirSign + (d.movePhase ?? 0)) *
        d.moveRange;
      if (d.moveAxis === 'x') {
        plat.currentX = bx + off;
        plat.currentY = by;
      } else {
        plat.currentX = bx;
        plat.currentY = by + off;
      }
    } else if (plat.crumbleState === 'STABLE') {
      plat.currentX = moveToward(plat.currentX, bx, 440 * dt);
      plat.currentY = moveToward(plat.currentY, by, 580 * dt);
    }

    plat.vx = (plat.currentX - plat.prevX) / dt;
    plat.vy = (plat.currentY - plat.prevY) / dt;

    const droppedSplit =
      plat.localTriggered &&
      typeof d.chaosTargetY === 'number' &&
      d.chaosTargetY >= d.y + 50 &&
      plat.currentY - d.y > 18;
    const baseSolid = evaluatePlatformSolidity(
      d,
      state.realityState,
      state.activeRuleVariant,
      state.anchorActive,
      state.chaosShifted,
      plat.localTriggered
    );
    plat.isSolid = baseSolid && plat.crumbleState !== 'CRUMBLED' && !droppedSplit;

    if (
      spawnGrace <= 0 &&
      plat.crushTriggered &&
      plat.crushPhase === 'SLAMMING' &&
      Math.abs(plat.vy) > 20
    ) {
      if (
        aabbIntersects(
          state.player.x + 2,
          state.player.y + 2,
          state.player.w - 4,
          state.player.h - 4,
          plat.currentX,
          plat.currentY,
          d.w,
          d.h
        )
      ) {
        killPlayer(state, 'CRUSHED BY SUDDEN SLAM!', events);
        return { events, levelCompletedNow: false, levelFailedNow: false };
      }
    }
  }

  // 1b. Rotating Room Events & Smooth Rotation Orientation
  let targetRotDeg: 0 | 90 | 180 | 270 = state.roomRotationDeg;
  if (state.level.rotationEvents) {
    for (const rev of state.level.rotationEvents) {
      if (state.triggeredRotationIds.includes(rev.id)) continue;
      let hitRot = false;
      if (rev.triggerType === 'X_THRESHOLD' && typeof rev.threshold === 'number') {
        hitRot = state.player.x >= rev.threshold;
      } else if (rev.triggerType === 'ENTER_REGION' && rev.triggerRect) {
        const r = rev.triggerRect;
        hitRot = aabbIntersects(state.player.x, state.player.y, state.player.w, state.player.h, r.x, r.y, r.w, r.h);
      } else if (rev.triggerType === 'TIME_ELAPSED' && typeof rev.threshold === 'number') {
        hitRot = state.elapsedTime >= rev.threshold;
      } else if (rev.triggerType === 'LAND_PLATFORM' && rev.platformId) {
        hitRot = state.landedPlatformIds.includes(rev.platformId);
      }
      if (hitRot) {
        state.triggeredRotationIds.push(rev.id);
        targetRotDeg = rev.targetDeg;
        state.roomRotationDeg = rev.targetDeg;
        if (reducedMotion) {
          state.visualRotationDeg = rev.targetDeg;
        }
        if (rev.bannerText) {
          state.statusBanner = rev.bannerText;
          state.statusBannerTimer = 1.1;
        }
        events.push('room_rotate');
      }
    }
  }
  const rotGoal = state.roomRotationDeg;
  if (reducedMotion) {
    state.visualRotationDeg = rotGoal;
  } else {
    let diff = ((rotGoal - state.visualRotationDeg + 540) % 360) - 180;
    const stepDeg = 360 * dt;
    if (Math.abs(diff) <= stepDeg) {
      state.visualRotationDeg = rotGoal;
    } else {
      state.visualRotationDeg = (state.visualRotationDeg + Math.sign(diff) * stepDeg + 360) % 360;
    }
  }
  void targetRotDeg;

  // Screen-aligned cardinal axes so movement, gravity & jumping remain intuitive during 0/90/180/270 rotations
  const rotNorm = (((Math.round(state.roomRotationDeg / 90) * 90) % 360) + 360) % 360;
  const rx = rotNorm === 0 ? 1 : rotNorm === 180 ? -1 : 0;
  const ry = rotNorm === 90 ? -1 : rotNorm === 270 ? 1 : 0;
  const dx = rotNorm === 90 ? 1 : rotNorm === 270 ? -1 : 0;
  const dy = rotNorm === 0 ? 1 : rotNorm === 180 ? -1 : 0;

  // 2. Screen-Horizontal Player Input & Motion
  const rawDir = (input.rightHeld ? 1 : 0) - (input.leftHeld ? 1 : 0);
  if (rawDir !== 0) {
    state.player.facing = rawDir > 0 ? 1 : -1;
    state.player.idleTimer = 0;
  } else {
    state.player.idleTimer += dt;
  }

  let svx = state.player.vx * rx + state.player.vy * ry;
  let svy = state.player.vx * dx + state.player.vy * dy;

  let spdMult = 1;
  if (state.player.surfaceModifier === 'STICKY_SLOW') spdMult = 0.65;
  else if (state.player.surfaceModifier === 'SPEED_BOOST') spdMult = 1.32;

  const targetSvx = rawDir * MOVE_SPEED * spdMult;
  const decelRate =
    state.player.surfaceModifier === 'ICE_SLIPPERY' ? ICE_DECEL : GROUND_DECEL;
  const isReversing =
    rawDir !== 0 && Math.abs(svx) > 1 && Math.sign(rawDir) !== Math.sign(svx);
  const accel = state.player.onGround
    ? rawDir === 0 || isReversing
      ? decelRate
      : GROUND_ACCEL
    : AIR_ACCEL;
  svx = moveToward(svx, targetSvx, accel * dt);

  // 3. Coyote, Jump Buffer & Variable Jump (in screen-vertical space)
  if (state.player.onGround) {
    state.player.coyoteTimer = COYOTE_TIME_MAX;
    state.player.jumpAirTimer = 0;
  } else {
    state.player.coyoteTimer = Math.max(0, state.player.coyoteTimer - dt);
    state.player.jumpAirTimer += dt;
  }

  if (input.jumpJustPressed) {
    state.player.jumpBufferTimer = JUMP_BUFFER_MAX;
  } else {
    state.player.jumpBufferTimer = Math.max(0, state.player.jumpBufferTimer - dt);
  }

  let jumpedNow = false;
  if (state.player.jumpBufferTimer > 0 && state.player.coyoteTimer > 0) {
    svy = -JUMP_SPEED;
    state.player.onGround = false;
    state.player.jumpBufferTimer = 0;
    state.player.coyoteTimer = 0;
    state.player.jumpAirTimer = 0;
    state.player.jumpCount += 1;
    state.player.scaleX = 0.84;
    state.player.scaleY = 1.18;
    jumpedNow = true;
    events.push('jump');
  }

  if (!state.player.onGround && input.jumpHeld && state.player.jumpAirTimer < 0.15) {
    svy -= JUMP_HOLD_BOOST * dt;
  }

  if (
    input.jumpJustReleased &&
    !jumpedNow &&
    (state.player.bounceAirLockTimer ?? 0) <= 0 &&
    state.player.jumpAirTimer >= MIN_JUMP_THRUST_TIME &&
    svy < 0
  ) {
    svy *= VARIABLE_JUMP_CUT;
  }

  const gravEff =
    GRAVITY_ACCEL *
    (!state.player.onGround && (svy > 0 || !input.jumpHeld) ? FALL_GRAVITY_MULT : 1);
  svy = Math.min(svy + gravEff * dt, MAX_FALL_SPEED);

  // 4. Moving Platform Carry + Horizontal Collisions + 6px Step-Up
  const wasOnGround = state.player.onGround;
  state.player.surfaceModifier = 'NORMAL';
  if (wasOnGround) {
    const probeX = state.player.x + dx * 2;
    const probeY = state.player.y + dy * 2;
    for (const plat of state.platforms) {
      if (!plat.isSolid) continue;
      if (
        aabbIntersects(
          probeX,
          probeY,
          state.player.w,
          state.player.h,
          plat.prevX,
          plat.prevY,
          plat.def.w,
          plat.def.h
        )
      ) {
        state.player.x += plat.currentX - plat.prevX;
        if (!plat.localTriggered || (plat.currentY - plat.prevY) * dy <= 0) {
          state.player.y += plat.currentY - plat.prevY;
        }
        state.player.surfaceModifier = plat.def.surfaceType ?? 'NORMAL';
        break;
      }
    }
  }

  const prevPx = state.player.x;
  const prevPy = state.player.y;
  state.player.x += rx * svx * dt;
  state.player.y += ry * svx * dt;

  for (const plat of state.platforms) {
    if (!plat.isSolid || plat.def.surfaceType === 'BOUNCE_PAD') continue;
    if (
      aabbIntersects(
        state.player.x,
        state.player.y,
        state.player.w,
        state.player.h,
        plat.currentX,
        plat.currentY,
        plat.def.w,
        plat.def.h
      )
    ) {
      if (rx !== 0) {
        const footDepth =
          dy > 0
            ? state.player.y + state.player.h - plat.currentY
            : plat.currentY + plat.def.h - state.player.y;
        if (footDepth > 0 && footDepth <= 6 && svy >= -40) {
          state.player.y = dy > 0 ? plat.currentY - state.player.h : plat.currentY + plat.def.h;
          state.player.onGround = true;
          svy = 0;
        } else {
          const moveSignX = rx * svx;
          if (moveSignX > 0) {
            state.player.x = plat.currentX - state.player.w;
          } else if (moveSignX < 0) {
            state.player.x = plat.currentX + plat.def.w;
          }
          svx = 0;
        }
      } else if (ry !== 0) {
        const footDepth =
          dx > 0
            ? state.player.x + state.player.w - plat.currentX
            : plat.currentX + plat.def.w - state.player.x;
        if (footDepth > 0 && footDepth <= 6 && svy >= -40) {
          state.player.x = dx > 0 ? plat.currentX - state.player.w : plat.currentX + plat.def.w;
          state.player.onGround = true;
          svy = 0;
        } else {
          const moveSignY = ry * svx;
          if (moveSignY > 0) {
            state.player.y = plat.currentY - state.player.h;
          } else if (moveSignY < 0) {
            state.player.y = plat.currentY + plat.def.h;
          }
          svx = 0;
        }
      }
    }
  }
  state.player.distanceWalked += Math.hypot(state.player.x - prevPx, state.player.y - prevPy);

  // Clamp player strictly inside horizontal room bounds
  state.player.x = clamp(
    state.player.x,
    0,
    Math.max(0, state.roomWidth - state.player.w)
  );

  // 5. Screen-Vertical Movement + 6px Head-Bonk Nudge + Bounce Pads
  const preLandSvy = Math.max(0, svy);
  state.preLandSvy = preLandSvy;
  const vDelta = svy * dt;
  const vSteps = Math.abs(vDelta) > 7 ? 2 : 1;
  const stepDv = vDelta / vSteps;
  state.player.onGround = false;

  for (let s = 0; s < vSteps; s++) {
    state.player.x += dx * stepDv;
    state.player.y += dy * stepDv;
    let hitV = false;
    for (const plat of state.platforms) {
      if (!plat.isSolid) continue;
      if (
        aabbIntersects(
          state.player.x,
          state.player.y,
          state.player.w,
          state.player.h,
          plat.currentX,
          plat.currentY,
          plat.def.w,
          plat.def.h
        )
      ) {
        if (dy !== 0) {
          const worldVy = dy * svy;
          if (svy > 0) {
            state.player.y = worldVy > 0 ? plat.currentY - state.player.h : plat.currentY + plat.def.h;
            state.player.onGround = true;
            state.player.surfaceModifier = plat.def.surfaceType ?? 'NORMAL';
          } else if (svy < 0) {
            const ovL = state.player.x + state.player.w - plat.currentX;
            const ovR = plat.currentX + plat.def.w - state.player.x;
            if (
              ovL > 0 &&
              ovL <= 6 &&
              !collidesWithOtherSolid(
                state,
                plat.currentX - state.player.w,
                state.player.y,
                plat
              )
            ) {
              state.player.x = plat.currentX - state.player.w;
              continue;
            }
            if (
              ovR > 0 &&
              ovR <= 6 &&
              !collidesWithOtherSolid(
                state,
                plat.currentX + plat.def.w,
                state.player.y,
                plat
              )
            ) {
              state.player.x = plat.currentX + plat.def.w;
              continue;
            }
            state.player.y = worldVy < 0 ? plat.currentY + plat.def.h : plat.currentY - state.player.h;
          }
        } else if (dx !== 0) {
          const worldVx = dx * svx;
          if (svy > 0) {
            state.player.x = worldVx > 0 ? plat.currentX - state.player.w : plat.currentX + plat.def.w;
            state.player.onGround = true;
            state.player.surfaceModifier = plat.def.surfaceType ?? 'NORMAL';
          } else if (svy < 0) {
            state.player.x = worldVx < 0 ? plat.currentX + plat.def.w : plat.currentX - state.player.w;
          }
        }

        if (state.player.onGround) {
          const pid = plat.def.id;
          if (pid && !state.landedPlatformIds.includes(pid)) {
            state.landedPlatformIds.push(pid);
          }
          if (
            (plat.def.crumbleAfterTouch || plat.def.fallOnTouch) &&
            plat.crumbleState === 'STABLE'
          ) {
            plat.crumbleState = 'SHAKING';
            plat.crumbleTimer =
              plat.def.crumbleDelay ?? (plat.def.fallOnTouch ? 0.16 : 0.3);
          }
          if (
            plat.def.becomesDangerousOnTouch &&
            plat.dangerTimer <= 0 &&
            !plat.isDangerousNow
          ) {
            plat.dangerTimer = 0.36;
          }
          if (plat.isDangerousNow) {
            killPlayer(state, 'PLATFORM SPROUTED SPIKES!', events);
            return { events, levelCompletedNow: false, levelFailedNow: false };
          }
          if (plat.def.surfaceType === 'BOUNCE_PAD') {
            const mult = Math.max(1.32, plat.def.bounceMultiplier ?? 1.42);
            svy = -Math.max(465, JUMP_SPEED * mult);
            state.player.onGround = false;
            state.player.coyoteTimer = 0;
            state.player.jumpAirTimer = 0;
            state.player.bounceAirLockTimer = 0.28;
            events.push('bounce');
          } else {
            svy = 0;
            if (!wasOnGround && preLandSvy > 120) {
              state.player.scaleX = 1.20;
              state.player.scaleY = 0.80;
            }
            if (!wasOnGround && preLandSvy > 180) {
              events.push('land');
            }
          }
        } else {
          svy = 0;
        }
        hitV = true;
        break;
      }
    }
    if (hitV) break;
  }

  // Glitch-free walk-on bounce pad check
  if (svy >= -60 && (state.player.bounceAirLockTimer ?? 0) <= 0.16 && dy === 1) {
    for (const plat of state.platforms) {
      if (!plat.isSolid || plat.def.surfaceType !== 'BOUNCE_PAD') continue;
      if (
        state.player.x + state.player.w > plat.currentX - 2 &&
        state.player.x < plat.currentX + plat.def.w + 2 &&
        state.player.y + state.player.h >= plat.currentY - 3 &&
        state.player.y + state.player.h <= plat.currentY + plat.def.h + 4
      ) {
        const mult = Math.max(1.32, plat.def.bounceMultiplier ?? 1.42);
        state.player.y = plat.currentY - state.player.h;
        svy = -Math.max(465, JUMP_SPEED * mult);
        state.player.onGround = false;
        state.player.coyoteTimer = 0;
        state.player.jumpAirTimer = 0;
        state.player.bounceAirLockTimer = 0.28;
        events.push('bounce');
        break;
      }
    }
  }

  state.player.vx = rx * svx + dx * svy;
  state.player.vy = ry * svx + dy * svy;

  // Animation state
  if (state.player.onGround) {
    state.player.animState = Math.abs(svx) > 15 ? 'run' : 'idle';
  } else {
    state.player.animState = svy < 0 ? 'jump' : 'fall';
  }

  // Pit / ceiling out-of-bounds death (scales cleanly with tall vertical-scrolling rooms)
  if (state.player.y > state.roomHeight + 8 || state.player.y < -36) {
    killPlayer(state, 'FELL INTO SUDDEN PIT!', events);
    return { events, levelCompletedNow: false, levelFailedNow: false };
  }

  // 5b. Checkpoints, Boss State, Teleport Pads & World Fragment
  if (state.level.checkpoints) {
    for (const cp of state.level.checkpoints) {
      if (state.activatedCheckpointIds.includes(cp.id)) continue;
      const cw = cp.w ?? 20;
      const ch = cp.h ?? 30;
      if (
        aabbIntersects(
          state.player.x,
          state.player.y,
          state.player.w,
          state.player.h,
          cp.x,
          cp.y,
          cw,
          ch
        )
      ) {
        state.activatedCheckpointIds.push(cp.id);
        state.activeCheckpoint = {
          id: cp.id,
          x: cp.x,
          y: cp.y,
          spawnX: cp.spawnX,
          spawnY: cp.spawnY,
          bossPhase: cp.bossPhase,
          activatedSwitchIds: [],
          fragmentCollected: state.fragmentCollected,
          anchorActive: state.anchorActive,
        };
        state.statusBanner = cp.label ?? 'CHECKPOINT SAVED';
        state.statusBannerTimer = 1.15;
        events.push('checkpoint');
      }
    }
  }

  // No boss fight in any level (including Level 20 — FINAL LIE)

  if (state.player.teleportCooldown <= 0 && state.level.teleportPads) {
    for (const tp of state.level.teleportPads) {
      if (
        aabbIntersects(
          state.player.x,
          state.player.y,
          state.player.w,
          state.player.h,
          tp.x,
          tp.y,
          tp.w,
          tp.h
        )
      ) {
        if (tp.isFakeTrap) {
          killPlayer(state, 'PORTAL TRAP!', events);
          return { events, levelCompletedNow: false, levelFailedNow: false };
        }
        state.player.x = tp.targetX;
        state.player.y = tp.targetY;
        state.player.vy = 0;
        state.player.teleportCooldown = 0.65;
        events.push('teleport');
        break;
      }
    }
  }

  // Optional fragments removed per PDF spec (keep state clean)

  // 6. Hazards (Zero-Hint Pop-up/Moving/Following Spikes, Wall Blades, Tridents, Ceiling Spikes)
  const pCenterX = state.player.x + state.player.w * 0.5;
  const pCenterY = state.player.y + state.player.h * 0.5;

  for (const haz of state.hazards) {
    const def = haz.def;
    const htype = def.type ?? 'STATIC_SPIKES';
    const hcx = haz.currentX + def.w * 0.5;
    const hcy = haz.currentY + def.h * 0.5;
    const onSameDeck = Math.abs(pCenterY - hcy) <= 82;

    if (htype === 'WALL_BLADE_EMERGE' || htype === 'SAW_GEAR') {
      const cueB = stepBladeBehavior(haz, state, dt);
      if (cueB) events.push(cueB);
    } else if (htype === 'WALL_TRIDENT') {
      const cueT = stepWallTrident(haz, state, dt);
      if (cueT) events.push(cueT);
    } else if (htype === 'FOLLOWING_SPIKES') {
      const pattern = haz.followPattern ?? 'BEHIND_PLAYER';
      const minX = def.followMinX ?? Math.min(def.x, def.dashTargetX ?? def.x - 140);
      const maxX = def.followMaxX ?? Math.max(def.x, def.dashTargetX ?? def.x + 180);
      const floorY = def.y;
      const px = state.player.x;
      const pw = state.player.w;

      if (haz.sweepCompleted || haz.followPhase === 'DONE') {
        haz.state = 'DORMANT';
        haz.isLethalNow = false;
        haz.followActive = false;
        haz.followDir = 0;
        haz.emergeProgress = 0;
        haz.currentY = floorY;
      } else if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.followActive = false;
        haz.followDir = 0;
        haz.emergeProgress = 0;
        haz.currentX = def.x;
        haz.currentY = floorY;

        if (spawnGrace <= 0) {
          let insideZone = false;
          if (def.triggerRect) {
            const r = def.triggerRect;
            insideZone = aabbIntersects(
              px,
              state.player.y,
              pw,
              state.player.h,
              r.x,
              r.y,
              r.w,
              r.h
            );
          } else {
            const zMinX = def.triggerX ?? minX + 20;
            const zMaxX = maxX;
            insideZone = px >= zMinX && px <= zMaxX && onSameDeck;
          }

          if (insideZone) {
            if (pattern === 'BEHIND_PLAYER') {
              if (rawDir !== 0) {
                const behindGap = 32;
                const spawnX =
                  rawDir > 0
                    ? clamp(px - def.w - behindGap, minX, maxX)
                    : clamp(px + pw + behindGap, minX, maxX);
                const clearGap = Math.max(px - (spawnX + def.w), spawnX - (px + pw));
                const strictlyBehind =
                  rawDir > 0 ? spawnX + def.w <= px - 18 : spawnX >= px + pw + 18;
                if (clearGap >= 20 && strictlyBehind) {
                  haz.currentX = spawnX;
                  haz.currentY = floorY;
                  haz.state = 'ACTIVE';
                  haz.followPhase = 'EMERGING';
                  haz.emergeProgress = 0.25;
                  haz.followActive = true;
                  haz.followDir = rawDir > 0 ? 1 : -1;
                  haz.isLethalNow = !Boolean(def.isFakeDecoy);
                  haz.bladeActivatedOnce = true;
                }
              }
            } else if (pattern === 'SWEEP_RTL') {
              const spawnX = maxX;
              const clearGap = Math.max(px - (spawnX + def.w), spawnX - (px + pw));
              if (clearGap >= 34) {
                haz.currentX = spawnX;
                haz.currentY = floorY;
                haz.state = 'ACTIVE';
                haz.followPhase = 'EMERGING';
                haz.emergeProgress = 0.25;
                haz.followActive = true;
                haz.followDir = -1;
                haz.isLethalNow = !Boolean(def.isFakeDecoy);
                haz.bladeActivatedOnce = true;
              }
            } else if (pattern === 'SWEEP_LTR') {
              const spawnX = minX;
              const clearGap = Math.max(px - (spawnX + def.w), spawnX - (px + pw));
              if (clearGap >= 28) {
                haz.currentX = spawnX;
                haz.currentY = floorY;
                haz.state = 'ACTIVE';
                haz.followPhase = 'EMERGING';
                haz.emergeProgress = 0.25;
                haz.followActive = true;
                haz.followDir = 1;
                haz.isLethalNow = !Boolean(def.isFakeDecoy);
                haz.bladeActivatedOnce = true;
              }
            }
          }
        }
      } else if (haz.followPhase === 'RETRACTING') {
        haz.currentY = floorY;
        haz.followDir = 0;
        haz.emergeProgress = Math.max(0, (haz.emergeProgress ?? 1) - dt / 0.11);
        haz.isLethalNow = haz.emergeProgress > 0.01 && !Boolean(def.isFakeDecoy);
        if (haz.emergeProgress <= 0.001) {
          haz.emergeProgress = 0;
          haz.isLethalNow = false;
          haz.followActive = false;
          haz.sweepCompleted = true;
          haz.followPhase = 'DONE';
          haz.state = 'DORMANT';
        }
      } else if (haz.state === 'ACTIVE') {
        haz.currentY = floorY; // Strictly stays on ground, never follows into the air
        haz.emergeProgress = Math.min(1, (haz.emergeProgress ?? 0) + dt / 0.09);
        if (haz.emergeProgress >= 1) {
          haz.followPhase = 'ACTIVE';
        }
        haz.isLethalNow = haz.emergeProgress > 0.01 && !Boolean(def.isFakeDecoy);

        if (pattern === 'BEHIND_PLAYER') {
          const spd = def.followSpeed ?? 168;
          const fDir: -1 | 0 | 1 = rawDir > 0 ? 1 : rawDir < 0 ? -1 : 0;
          haz.followDir = fDir;
          if (fDir !== 0) {
            haz.currentX = clamp(haz.currentX + fDir * spd * dt, minX, maxX);
          }
        } else if (pattern === 'SWEEP_RTL') {
          const sweepSpd =
            def.sweepSpeed ?? def.dashSpeed ?? Math.max(205, (def.followSpeed ?? 160) * 1.45);
          haz.followDir = -1;
          haz.currentX = moveToward(haz.currentX, minX, sweepSpd * dt);
          if (Math.abs(haz.currentX - minX) <= 1.0) {
            haz.currentX = minX;
            haz.followDir = 0;
            if (def.retractAfterSweep !== false) {
              haz.followPhase = 'RETRACTING';
            }
          }
        } else if (pattern === 'SWEEP_LTR') {
          const sweepSpd =
            def.sweepSpeed ?? def.dashSpeed ?? Math.max(205, (def.followSpeed ?? 160) * 1.45);
          haz.followDir = 1;
          haz.currentX = moveToward(haz.currentX, maxX, sweepSpd * dt);
          if (Math.abs(haz.currentX - maxX) <= 1.0) {
            haz.currentX = maxX;
            haz.followDir = 0;
            if (def.retractAfterSweep !== false) {
              haz.followPhase = 'RETRACTING';
            }
          }
        }
        if ((haz.followDir ?? 0) !== 0 && (state.spikeSparkTimer ?? 0) <= 0 && !reducedMotion) {
          state.spikeSparkTimer = 0.055;
          events.push('spike_spark');
        }
      }
    } else if (htype === 'POPUP_SPIKES') {
      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.emergeProgress = 0;
        let trigPop = false;
        if (def.chainAfterTrapId) {
          trigPop = state.completedTrapIds.includes(def.chainAfterTrapId);
        } else if (def.triggerOnLandPlatformId) {
          trigPop = state.landedPlatformIds.includes(def.triggerOnLandPlatformId);
        } else if (typeof def.triggerAtTime === 'number') {
          trigPop = state.elapsedTime >= def.triggerAtTime;
        } else if (def.triggerRect) {
          const r = def.triggerRect;
          trigPop = aabbIntersects(
            state.player.x,
            state.player.y,
            state.player.w,
            state.player.h,
            r.x,
            r.y,
            r.w,
            r.h
          );
        } else if (def.triggerBehind && typeof def.triggerX === 'number') {
          if (onSameDeck && state.player.x >= def.triggerX) {
            trigPop = true;
          }
        } else if (
          onSameDeck &&
          Math.hypot(pCenterX - hcx, pCenterY - hcy) <= (def.triggerDistance ?? 46)
        ) {
          trigPop = true;
        }

        if (trigPop && spawnGrace <= 0) {
          if (def.spawnAheadOfPlayer) {
            if (rawDir !== 0 && (state.player.onGround || onSameDeck)) {
              const gapPx = clamp(def.aheadGapPx ?? 2, 1.5, 4);
              const minAx = def.aheadMinX ?? Math.min(def.x - 96, 16);
              const maxAx =
                def.aheadMaxX ?? Math.max(def.x + 96, state.roomWidth - def.w - 16);
              const candX =
                rawDir > 0
                  ? clamp(state.player.x + state.player.w + gapPx, minAx, maxAx)
                  : clamp(state.player.x - def.w - gapPx, minAx, maxAx);
              const clearAhead =
                rawDir > 0
                  ? candX - (state.player.x + state.player.w)
                  : state.player.x - (candX + def.w);
              if (clearAhead >= 1.5) {
                haz.currentX = candX;
                haz.currentY = def.y;
                haz.state = 'ACTIVE';
                haz.emergeProgress = 1;
                haz.isLethalNow = !Boolean(def.isFakeDecoy);
                haz.bladeActivatedOnce = true;
              }
            }
          } else {
            const dly = def.activationDelay ?? 0;
            if (dly > 0.01) {
              haz.state = 'DELAY';
              haz.timer = dly;
              haz.emergeProgress = 0;
            } else {
              haz.state = 'ACTIVE';
              haz.emergeProgress = 1;
              haz.isLethalNow = !Boolean(def.isFakeDecoy);
              haz.bladeActivatedOnce = true;
              events.push('spike_emerge');
            }
          }
        }
      } else if (haz.state === 'DELAY') {
        haz.isLethalNow = false;
        haz.emergeProgress = 0;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.state = 'ACTIVE';
          haz.emergeProgress = 1;
          haz.isLethalNow = !Boolean(def.isFakeDecoy);
          haz.bladeActivatedOnce = true;
          events.push('spike_emerge');
        }
      } else if (haz.state === 'ACTIVE') {
        haz.emergeProgress = 1;
        haz.isLethalNow = !Boolean(def.isFakeDecoy);
      }
    } else if (htype === 'FALLING_CEILING_SPIKE') {
      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.emergeProgress = 0;
        const hitTrig =
          def.triggerRect
            ? aabbIntersects(
                state.player.x,
                state.player.y,
                state.player.w,
                state.player.h,
                def.triggerRect.x,
                def.triggerRect.y,
                def.triggerRect.w,
                def.triggerRect.h
              )
            : Math.abs(pCenterX - hcx) <= (def.triggerDistance ?? 44) &&
              pCenterY > hcy &&
              pCenterY - hcy <= 220;
        if (hitTrig && spawnGrace <= 0) {
          const dly = def.activationDelay ?? 0;
          if (dly > 0.01) {
            haz.state = 'DELAY';
            haz.timer = dly;
            haz.emergeProgress = 0;
          } else {
            haz.state = 'ACTIVE';
            haz.emergeProgress = 1;
            haz.isLethalNow = true;
            haz.bladeActivatedOnce = true;
            events.push('spike_emerge');
          }
        }
      } else if (haz.state === 'DELAY') {
        haz.isLethalNow = false;
        haz.emergeProgress = 0;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.state = 'ACTIVE';
          haz.emergeProgress = 1;
          haz.isLethalNow = true;
          haz.bladeActivatedOnce = true;
          events.push('spike_emerge');
        }
      } else if (haz.state === 'ACTIVE') {
        haz.emergeProgress = 1;
        if (!haz.landedFloor) {
          let nextFy = haz.currentY + (def.fallSpeed ?? 360) * dt;
          for (const plat of state.platforms) {
            if (!plat.isSolid || plat.def.surfaceType === 'BOUNCE_PAD') continue;
            if (
              haz.currentX + def.w > plat.currentX + 2 &&
              haz.currentX < plat.currentX + plat.def.w - 2
            ) {
              if (
                haz.currentY + def.h <= plat.currentY + 4 &&
                nextFy + def.h >= plat.currentY
              ) {
                nextFy = plat.currentY - def.h;
                haz.landedFloor = true;
                break;
              }
            }
          }
          if (nextFy + def.h >= state.roomHeight) {
            nextFy = state.roomHeight - def.h;
            haz.landedFloor = true;
          }
          haz.currentY = nextFy;
        }
      }
    } else if (
      (htype === 'STATIC_SPIKES' || htype === 'CEILING_SPIKES' || htype === 'MOVING_SPIKES') &&
      def.hiddenUntilTrigger &&
      haz.state === 'DORMANT'
    ) {
      haz.isLethalNow = false;
      let hitHidden = false;
      if (
        def.chainAfterTrapId ||
        def.triggerOnLandPlatformId ||
        typeof def.triggerAtTime === 'number' ||
        def.triggerRect
      ) {
        hitHidden = checkExtraTrapTriggers(
          def,
          state.player.x,
          state.player.y,
          state.player.w,
          state.player.h,
          state.elapsedTime,
          state.completedTrapIds,
          state.landedPlatformIds
        );
      } else if (typeof def.triggerX === 'number' && onSameDeck) {
        hitHidden = def.triggerBehind
          ? state.player.x >= def.triggerX
          : Math.abs(pCenterX - def.triggerX) <= 36 || state.player.x >= def.triggerX;
      } else if (typeof def.triggerDistance === 'number') {
        hitHidden = Math.hypot(pCenterX - hcx, pCenterY - hcy) <= def.triggerDistance;
      }

      if (hitHidden && spawnGrace <= 0) {
        const dly = def.activationDelay ?? 0;
        if (dly > 0.01) {
          haz.state = 'DELAY';
          haz.timer = dly;
        } else {
          haz.state = 'ACTIVE';
          haz.emergeProgress = htype === 'MOVING_SPIKES' ? 0.25 : 1;
          haz.followPhase = htype === 'MOVING_SPIKES' ? 'EMERGING' : haz.followPhase;
          haz.isLethalNow = (haz.emergeProgress > 0.01) && !Boolean(def.isFakeDecoy);
          haz.dashTriggered = true;
          haz.bladeActivatedOnce = true;
          if (htype !== 'MOVING_SPIKES') {
            events.push('spike_emerge');
          }
        }
      }
    } else if (
      (htype === 'STATIC_SPIKES' || htype === 'CEILING_SPIKES' || htype === 'MOVING_SPIKES') &&
      haz.state === 'DELAY'
    ) {
      haz.isLethalNow = false;
      haz.emergeProgress = 0;
      haz.timer -= dt;
      if (haz.timer <= 0) {
        haz.state = 'ACTIVE';
        haz.emergeProgress = htype === 'MOVING_SPIKES' ? 0.25 : 1;
        haz.followPhase = htype === 'MOVING_SPIKES' ? 'EMERGING' : haz.followPhase;
        haz.isLethalNow = (haz.emergeProgress > 0.01) && !Boolean(def.isFakeDecoy);
        haz.dashTriggered = true;
        haz.bladeActivatedOnce = true;
        if (htype !== 'MOVING_SPIKES') {
          events.push('spike_emerge');
        }
      }
    } else if (htype === 'CHASING_SPIKE_WALL') {
      const tx = def.dashTargetX ?? 450;
      const sx = def.triggerX ?? 85;
      const leftWall = tx < def.x;
      const inVspan = pCenterY >= def.y - 16 && pCenterY <= def.y + def.h + 16;
      if (!haz.dashTriggered && inVspan) {
        if ((!leftWall && state.player.x >= sx) || (leftWall && state.player.x <= sx)) {
          haz.dashTriggered = true;
          haz.state = 'ACTIVE';
          haz.isLethalNow = !Boolean(def.isFakeDecoy);
          events.push('trap_activate');
        }
      }
      if (haz.dashTriggered) {
        haz.currentX = moveToward(haz.currentX, tx, (def.dashSpeed ?? 108) * dt);
      }
    } else if (htype === 'CHASING_SAW_BLADE') {
      const mode = def.chaseMode ?? 'RAIL_X';
      const maxSpd = def.chaseSpeed ?? (mode === 'HOMING' ? 92 : 124);
      const accelB = def.chaseAccel ?? (mode === 'HOMING' ? 230 : 390);
      const inBand = mode === 'HOMING' || Math.abs(pCenterY - hcy) <= 88;
      const chaseHiX = def.chaseMaxX ?? state.roomWidth - 40;
      const chaseLoX = def.chaseMinX ?? 18;

      if (haz.state === 'DORMANT') {
        let triggerNow = false;
        if (typeof def.triggerX === 'number' && inBand) {
          const hasMax =
            typeof def.chaseMaxX === 'number' || typeof def.dashTargetX === 'number';
          const maxX = def.chaseMaxX ?? def.dashTargetX ?? def.x;
          const minX = def.chaseMinX ?? def.x;
          const chasesRight =
            hasMax && maxX > def.x
              ? true
              : typeof def.chaseMinX === 'number' && minX < def.x
              ? false
              : def.triggerX >= def.x;
          if (
            (chasesRight && state.player.x >= def.triggerX) ||
            (!chasesRight && state.player.x <= def.triggerX)
          ) {
            triggerNow = true;
          }
        }
        if (
          typeof def.triggerDistance === 'number' &&
          Math.hypot(pCenterX - hcx, pCenterY - hcy) <= def.triggerDistance
        ) {
          triggerNow = true;
        }
        if (triggerNow) {
          haz.state = 'ACTIVE';
          haz.isLethalNow = !Boolean(def.isFakeDecoy);
          events.push('blade_chase');
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = !Boolean(def.isFakeDecoy);
        if (mode === 'HOMING') {
          const ddx = pCenterX - hcx;
          const ddy = pCenterY - hcy;
          const len = Math.hypot(ddx, ddy);
          const dirX = len > 1 ? ddx / len : 0;
          const dirY = len > 1 ? ddy / len : 0;
          haz.vx = moveToward(haz.vx ?? 0, dirX * maxSpd, accelB * dt);
          haz.vy = moveToward(haz.vy ?? 0, dirY * maxSpd, accelB * dt);
          haz.currentX = clamp(haz.currentX + (haz.vx ?? 0) * dt, chaseLoX, chaseHiX);
          haz.currentY = clamp(haz.currentY + (haz.vy ?? 0) * dt, 26, state.roomHeight - 34);
        } else {
          const goalX = inBand
            ? clamp(pCenterX - def.w * 0.5, chaseLoX, chaseHiX)
            : def.x;
          const dirX =
            Math.abs(goalX - haz.currentX) <= 3
              ? 0
              : goalX > haz.currentX
              ? 1
              : -1;
          const capS = inBand ? maxSpd : maxSpd * 0.58;
          haz.vx = moveToward(haz.vx ?? 0, dirX * capS, accelB * dt);
          haz.currentX = clamp(haz.currentX + (haz.vx ?? 0) * dt, chaseLoX, chaseHiX);
        }
        haz.spinAngle =
          (haz.spinAngle ?? 0) +
          (10 + Math.hypot(haz.vx ?? 0, haz.vy ?? 0) * 0.08) * dt;
      }
    }

    if (
      (htype === 'STATIC_SPIKES' || htype === 'POPUP_SPIKES' || htype === 'MOVING_SPIKES') &&
      typeof def.triggerX === 'number' &&
      typeof def.dashTargetX === 'number'
    ) {
      if (haz.sweepCompleted || haz.followPhase === 'DONE') {
        haz.state = 'DORMANT';
        haz.isLethalNow = false;
        haz.emergeProgress = 0;
      } else if (haz.followPhase === 'RETRACTING') {
        haz.currentY = def.y;
        haz.emergeProgress = Math.max(0, (haz.emergeProgress ?? 1) - dt / 0.11);
        haz.isLethalNow = haz.emergeProgress > 0.01 && !Boolean(def.isFakeDecoy);
        if (haz.emergeProgress <= 0.001) {
          haz.emergeProgress = 0;
          haz.isLethalNow = false;
          haz.sweepCompleted = true;
          haz.followPhase = 'DONE';
          haz.state = 'DORMANT';
        }
      } else {
        if (!haz.dashTriggered && onSameDeck && spawnGrace <= 0) {
          const hl =
            def.triggerX <= def.x &&
            state.player.x >= def.triggerX &&
            state.player.x <= def.x + def.w + 48;
          const hr =
            def.triggerX > def.x &&
            state.player.x <= def.triggerX &&
            state.player.x + state.player.w >= def.x - 48;
          if (hl || hr) {
            haz.dashTriggered = true;
            if ((htype === 'POPUP_SPIKES' || def.hiddenUntilTrigger) && haz.state === 'DORMANT') {
              const dly = def.activationDelay ?? 0;
              if (dly > 0.01) {
                haz.state = 'DELAY';
                haz.timer = dly;
                haz.emergeProgress = 0;
              } else {
                haz.state = 'ACTIVE';
                haz.emergeProgress = htype === 'MOVING_SPIKES' ? 0.25 : 1;
                haz.followPhase = htype === 'MOVING_SPIKES' ? 'EMERGING' : haz.followPhase;
                haz.isLethalNow = (haz.emergeProgress > 0.01) && !Boolean(def.isFakeDecoy);
                haz.bladeActivatedOnce = true;
              }
            }
            if (htype !== 'MOVING_SPIKES') {
              events.push('trap_activate');
            }
          }
        }
        if (haz.dashTriggered && haz.state === 'ACTIVE') {
          if (htype === 'MOVING_SPIKES') {
            haz.currentY = def.y;
            haz.emergeProgress = Math.min(1, (haz.emergeProgress ?? 1) + dt / 0.09);
            if (haz.emergeProgress >= 1) {
              haz.followPhase = 'ACTIVE';
            }
            haz.isLethalNow = haz.emergeProgress > 0.01 && !Boolean(def.isFakeDecoy);
          }
          haz.currentX = moveToward(
            haz.currentX,
            def.dashTargetX,
            (def.dashSpeed ?? 270) * dt
          );
          if (
            htype === 'MOVING_SPIKES' &&
            def.retractAfterSweep !== false &&
            Math.abs(haz.currentX - def.dashTargetX) <= 1.0
          ) {
            haz.currentX = def.dashTargetX;
            haz.followPhase = 'RETRACTING';
          }
          if (htype === 'MOVING_SPIKES' && (state.spikeSparkTimer ?? 0) <= 0 && !reducedMotion) {
            state.spikeSparkTimer = 0.055;
            events.push('spike_spark');
          }
        }
      }
    }

    if (
      def.id &&
      haz.bladeActivatedOnce &&
      !state.completedTrapIds.includes(def.id)
    ) {
      state.completedTrapIds.push(def.id);
    }

    // Track visible-active age so newly emerged spikes are rendered before collision engages
    if (haz.state === 'ACTIVE') {
      haz.activeAge = (haz.activeAge ?? 0) + dt;
    } else {
      haz.activeAge = 0;
    }

    // Strict visible-only hazard collision
    if (haz.isLethalNow && spawnGrace <= 0) {
      if (
        htype === 'SAW_GEAR' ||
        htype === 'CHASING_SAW_BLADE' ||
        htype === 'WALL_BLADE_EMERGE'
      ) {
        if (
          htype === 'CHASING_SAW_BLADE' ||
          isBladeVisibleInRoom(haz, state.roomWidth, state.roomHeight)
        ) {
          const r = Math.min(def.w, def.h) * 0.5 - 2;
          const cxb = haz.currentX + def.w * 0.5;
          const cyb = haz.currentY + def.h * 0.5;
          const nearX = clamp(
            cxb,
            state.player.x + 3,
            state.player.x + state.player.w - 3
          );
          const nearY = clamp(
            cyb,
            state.player.y + 3,
            state.player.y + state.player.h - 3
          );
          if ((cxb - nearX) ** 2 + (cyb - nearY) ** 2 < r * r) {
            killPlayer(
              state,
              htype === 'WALL_BLADE_EMERGE'
                ? 'SHREDDED BY SURPRISE BLADE!'
                : 'SHREDDED BY CUTTING BLADE!',
              events
            );
            return { events, levelCompletedNow: false, levelFailedNow: false };
          }
        }
      } else if (htype === 'WALL_TRIDENT') {
        const rect = getWallTridentHitbox(haz, state.roomWidth, state.roomHeight);
        if (
          rect &&
          aabbIntersects(
            state.player.x + 3,
            state.player.y + 3,
            state.player.w - 6,
            state.player.h - 5,
            rect.x,
            rect.y,
            rect.w,
            rect.h
          )
        ) {
          killPlayer(state, 'IMPALED BY WALL TRIDENT!', events);
          return { events, levelCompletedNow: false, levelFailedNow: false };
        }
      } else {
        const emergeScale = clamp(haz.emergeProgress ?? 1, 0, 1);
        const visAge = haz.activeAge ?? 0;
        if (haz.state !== 'ACTIVE' || emergeScale < 0.25 || visAge < 0.045) {
          // Never eliminate player while spike is invisible or on frame 0 of emergence
        } else {
          const effH = Math.max(2, def.h * emergeScale);
          const isCeil = htype === 'CEILING_SPIKES' || htype === 'FALLING_CEILING_SPIKE';
          const effY = isCeil ? haz.currentY : haz.currentY + (def.h - effH);
          if (
            aabbIntersects(
              state.player.x + 3,
              state.player.y + 3,
              state.player.w - 6,
              state.player.h - 5,
              haz.currentX + 1,
              effY + 1,
              Math.max(2, def.w - 2),
              Math.max(2, effH - 2)
            )
          ) {
            killPlayer(state, 'HIT BY TRAP SPIKES!', events);
            return { events, levelCompletedNow: false, levelFailedNow: false };
          }
        }
      }
    }
  }

  // 7. Sequential Door Appearance System
  stepDoorSequence(state, dt, events);

  // 7b. Level 13 Trap Shadow deterministic echo trail inside Chamber 3 (zero-hint outside Chamber 3)
  if (state.level.id === 'level_013' && state.player.x >= 760 && state.player.x <= 1152) {
    if (!state.shadowTrail) state.shadowTrail = [];
    state.shadowTrail.push({
      t: state.elapsedTime,
      x: state.player.x,
      y: state.player.y,
      facing: state.player.facing,
    });
    while (
      state.shadowTrail.length > 64 ||
      (state.shadowTrail.length > 0 && state.elapsedTime - state.shadowTrail[0].t > 0.6)
    ) {
      state.shadowTrail.shift();
    }
  } else if (state.shadowTrail && state.shadowTrail.length > 0) {
    state.shadowTrail = [];
  }

  // 8. Smooth horizontal & vertical camera tracking across multi-section / vertical chambers
  const maxCamX = Math.max(0, state.roomWidth - LOGICAL_ROOM_W);
  if (maxCamX > 0.5) {
    const lookAhead = rx * state.player.facing * 72;
    const targetCamX = clamp(
      state.player.x + state.player.w * 0.5 + lookAhead - LOGICAL_ROOM_W * 0.42,
      0,
      maxCamX
    );
    const camRate = reducedMotion ? 14 : 7.8;
    state.cameraX = lerp(state.cameraX, targetCamX, clamp(camRate * dt, 0, 1));
  } else {
    state.cameraX = 0;
  }

  const maxCamY = Math.max(0, state.roomHeight - LOGICAL_ROOM_H);
  if (maxCamY > 0.5) {
    const vBias = svy > 80 ? 32 : 0;
    const targetCamY = clamp(
      state.player.y + state.player.h * 0.5 + vBias - LOGICAL_ROOM_H * 0.45,
      0,
      maxCamY
    );
    const camRateY = reducedMotion ? 14 : 7.8;
    state.cameraY = lerp(state.cameraY, targetCamY, clamp(camRateY * dt, 0, 1));
  } else {
    state.cameraY = 0;
  }

  return { events, levelCompletedNow: false };
}

export function createPhysicsTestRoomDefinition(): LevelDefinition {
  return {
    id: 'level_physics_test',
    number: 0,
    worldId: 'world_01',
    title: 'Physics Calibration Chamber',
    mainMechanic: 'Jump Arc, Ledge Snap, Moving Platform Carry & Spike Hitbox',
    twistDescription:
      'Dedicated QA calibration room verifying short jumps, full held jumps, wide gaps, narrow landings, moving platform carry, and spike forgiveness.',
    purpose: 'Verify all jump and collision requirements.',
    ruleCardText: 'PHYSICS TEST ROOM',
    roomWidth: 640,
    roomHeight: 360,
    spawn: { x: 40, y: 278 },
    door: { x: 576, y: 262, w: 28, h: 38, requiredSymbols: 0, startsOpen: true },
    doorSequence: [
      {
        id: 'door_main',
        x: 576,
        y: 262,
        w: 28,
        h: 38,
        isGenuine: true,
        appearTrigger: 'IMMEDIATE',
      },
    ],
    realityFlipEnabled: false,
    echoEnabled: false,
    platforms: [
      { id: 'wall_top', x: 0, y: 0, w: 640, h: 16 },
      { id: 'wall_left', x: 0, y: 0, w: 16, h: 360 },
      { id: 'wall_right', x: 624, y: 0, w: 16, h: 360 },
      { id: 'floor_main', x: 16, y: 300, w: 608, h: 60 },
      { id: 'short_plat', x: 110, y: 264, w: 64, h: 14 },
      { id: 'high_plat', x: 196, y: 204, w: 64, h: 14 },
      { id: 'narrow_plat', x: 356, y: 224, w: 28, h: 14 },
      {
        id: 'moving_plat',
        x: 430,
        y: 244,
        w: 64,
        h: 14,
        moveAxis: 'x',
        moveRange: 28,
        moveSpeed: 2.0,
      },
      { id: 'test_wall', x: 528, y: 240, w: 16, h: 60 },
    ],
    switches: [],
    gravityZones: [],
    hazards: [
      { id: 'test_spikes', x: 280, y: 288, w: 48, h: 12, type: 'STATIC_SPIKES' },
    ],
    chaosEvents: [],
  };
}
