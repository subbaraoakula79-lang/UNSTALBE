import {
  HazardDef,
  LevelDefinition,
  PlatformDef,
  RealityState,
  RoomRuntimeState,
  RuntimeFakeDoorState,
  RuntimeHazardState,
  RuntimePlatformState,
  RuntimeSwitchState,
  SurfaceModifier,
} from './types';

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
// DETERMINISTIC 2D PLATFORMER PHYSICS CONSTANTS (Calibrated for 640x360 Rooms)
// ============================================================================
export const MOVE_SPEED = 212; // px/s
export const GROUND_ACCEL = 2300;
export const GROUND_DECEL = 2900; // crisp stop on touch release so player never slides into spikes
export const ICE_DECEL = 320;
export const AIR_ACCEL = 1720;
export const JUMP_SPEED = 376; // px/s impulse — crisp, generous tap & full jump
export const JUMP_HOLD_BOOST = 225;
export const VARIABLE_JUMP_CUT = 0.68;
export const MIN_JUMP_THRUST_TIME = 0.115;
export const GRAVITY_ACCEL = 920;
export const MAX_FALL_SPEED = 520;
export const COYOTE_TIME_MAX = 0.135;
export const JUMP_BUFFER_MAX = 0.15;

export function createRoomRuntimeState(
  level: LevelDefinition,
  attemptCount = 1
): RoomRuntimeState {
  const platforms: RuntimePlatformState[] = level.platforms.map((def) => ({
    def,
    currentX: def.x,
    currentY: def.y,
    prevX: def.x,
    prevY: def.y,
    vx: 0,
    vy: 0,
    isSolid: evaluatePlatformSolidity(def, 'NORMAL', 'A', false, false),
    crumbleState: 'STABLE',
    crumbleTimer: 0,
    fallVelocityY: 0,
    dangerTimer: 0,
    isDangerousNow: false,
    localTriggered: false,
    crushTriggered: false,
  }));

  const switches: RuntimeSwitchState[] = level.switches.map((def) => ({
    def,
    currentX: def.x,
    currentY: def.y,
    activated: false,
    hasRelocated: false,
    timerRemaining: 0,
  }));

  const hazards: RuntimeHazardState[] = level.hazards.map((def) => {
    const isTriggeredTrap =
      def.type === 'POPUP_SPIKES' ||
      def.type === 'FALLING_CEILING_SPIKE' ||
      def.type === 'RETRACTING_SPIKES' ||
      def.type === 'WALL_BLADE_EMERGE' ||
      def.type === 'WALL_TRIDENT';
    const isHiddenBlade =
      def.type === 'CHASING_SAW_BLADE' && Boolean(def.hiddenUntilTrigger);
    return {
      def,
      currentX: def.x,
      currentY: def.y,
      state:
        isTriggeredTrap || def.type === 'CHASING_SAW_BLADE'
          ? 'DORMANT'
          : 'ACTIVE',
      timer: 0,
      isLethalNow:
        !isTriggeredTrap &&
        !isHiddenBlade &&
        evaluateHazardVisibility(def, 'NORMAL'),
      fallVy: 0,
      dashTriggered: false,
      vx: 0,
      vy: 0,
      spinAngle: 0,
    };
  });

  const fakeDoors: RuntimeFakeDoorState[] = (level.fakeDoors ?? []).map((def) => ({
    def,
    triggered: false,
  }));

  const startsOpen = Boolean(
    level.door.startsOpen || level.door.requiredSymbols <= 0
  );

  return {
    level,
    player: {
      x: level.spawn.x,
      y: level.spawn.y,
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
      spawnGraceTimer: 0,
      bounceAirLockTimer: 0,
    },
    realityState: 'NORMAL',
    realityCooldown: 0,
    activeRuleVariant: 'A',
    currentRuleText: level.ruleCardText,
    doorState: startsOpen ? 'OPEN' : 'LOCKED',
    doorX: level.door.x,
    doorY: level.door.y,
    targetDoorX: level.door.x,
    targetDoorY: level.door.y,
    doorHasDodged: false,
    doorUnlockAnimTimer: 0,
    fakeDoors,
    activatedSymbols: 0,
    requiredSymbols: Math.max(0, level.door.requiredSymbols),
    platforms,
    switches,
    hazards,
    anchorActive: false,
    fragmentCollected: false,
    echoMode: 'IDLE',
    echoFrames: [],
    echoPlaybackIdx: 0,
    echoGhost: {
      active: false,
      x: level.spawn.x,
      y: level.spawn.y,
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
    statusBanner: null,
    statusBannerTimer: 0,
    completedAtMs: null,
    attemptCount,
  };
}

/**
 * Respawns the player after a trap failure while preserving their latest mid-room Phase Checkpoint
 * (earned keys/switches, safe checkpoint position, and fragment) while resetting all traps and bridges
 * for the current phase so extended rooms feel fair, rewarding, and fun!
 */
export function respawnFromCheckpoint(
  prevRoom: RoomRuntimeState,
  nextAttempt: number
): RoomRuntimeState {
  const fresh = createRoomRuntimeState(prevRoom.level, nextAttempt);
  const cp = prevRoom.activeCheckpoint;
  if (!cp) {
    fresh.player.spawnGraceTimer = 0.35;
    return fresh;
  }

  fresh.activeCheckpoint = {
    x: cp.x,
    y: cp.y,
    activatedSwitchIds: [...cp.activatedSwitchIds],
    fragmentCollected: cp.fragmentCollected || prevRoom.fragmentCollected,
    anchorActive: cp.anchorActive || prevRoom.anchorActive,
  };
  fresh.player.x = cp.x;
  fresh.player.y = cp.y;
  fresh.player.spawnGraceTimer = 0.45;
  fresh.fragmentCollected = fresh.activeCheckpoint.fragmentCollected;
  fresh.anchorActive = fresh.activeCheckpoint.anchorActive;

  for (const sw of fresh.switches) {
    if (cp.activatedSwitchIds.includes(sw.def.id)) {
      sw.activated = true;
      if (sw.def.type === 'RELOCATING') {
        sw.hasRelocated = true;
        sw.currentX = sw.def.relocateToX ?? sw.currentX;
        sw.currentY = sw.def.relocateToY ?? sw.currentY;
      }
      if (sw.def.type === 'TIMED') {
        sw.timerRemaining = sw.def.timerDuration ?? 8.5;
      }
    }
  }

  const activeCount = fresh.switches.filter(
    (s) => s.def.countsForDoor && s.activated
  ).length;
  fresh.activatedSymbols = activeCount;
  if (activeCount >= fresh.requiredSymbols) {
    fresh.doorState = 'OPEN';
  }

  // Re-evaluate platform solidity in case anchorActive unlocked a materializing bridge
  for (const plat of fresh.platforms) {
    plat.isSolid = evaluatePlatformSolidity(
      plat.def,
      'NORMAL',
      'A',
      fresh.anchorActive,
      false
    );
  }

  return fresh;
}

/**
 * Respawns the player at the level's starting position after ANY death while preserving
 * collected keys for the current attempt session, and resetting traps, doors, and platforms.
 * Only leaving the level or triggering an explicit restart resets collected keys back to 0/2.
 */
export function respawnFromDeathKeepingKeys(
  prevRoom: RoomRuntimeState,
  nextAttempt: number
): RoomRuntimeState {
  const fresh = createRoomRuntimeState(prevRoom.level, nextAttempt);
  fresh.player.spawnGraceTimer = 0.35;
  fresh.fragmentCollected = prevRoom.fragmentCollected;
  fresh.anchorActive = prevRoom.anchorActive;

  const collectedIds = new Set(
    prevRoom.switches.filter((s) => s.activated).map((s) => s.def.id)
  );
  for (const sw of fresh.switches) {
    if (collectedIds.has(sw.def.id)) {
      sw.activated = true;
      sw.hasRelocated = true;
    }
  }

  const activeCount = fresh.switches.filter(
    (s) => s.def.countsForDoor && s.activated
  ).length;
  fresh.activatedSymbols = activeCount;
  if (activeCount >= fresh.requiredSymbols) {
    fresh.doorState = 'OPEN';
  }

  for (const plat of fresh.platforms) {
    plat.isSolid = evaluatePlatformSolidity(
      plat.def,
      'NORMAL',
      'A',
      fresh.anchorActive,
      false
    );
  }

  return fresh;
}

export function evaluatePlatformSolidity(
  def: PlatformDef,
  realityState: RealityState,
  ruleVariant: 'A' | 'B',
  anchorActive: boolean,
  chaosShifted: boolean
): boolean {
  const vis = def.visibility ?? 'ALWAYS';
  switch (vis) {
    case 'ALWAYS':
    case 'CHAOS_SHIFTED':
    case 'INVISIBLE_CLUE':
      return true;
    case 'APPEAR_ON_TRIGGER':
      return chaosShifted || anchorActive;
    case 'NORMAL_ONLY':
      return realityState === 'NORMAL';
    case 'DISTORTED_ONLY':
      return realityState === 'DISTORTED';
    case 'BRIDGE_WHEN_ANCHORED':
      return anchorActive;
    case 'RULE_A_SOLID':
      return ruleVariant === 'A';
    case 'RULE_B_SOLID':
      return ruleVariant === 'B';
    case 'DECOY_FAKE':
      return false;
    default:
      return true;
  }
}

export function evaluateHazardVisibility(
  def: HazardDef,
  realityState: RealityState
): boolean {
  const vis = def.visibility ?? 'ALWAYS';
  if (vis === 'NORMAL_ONLY') return realityState === 'NORMAL';
  if (vis === 'DISTORTED_ONLY') return realityState === 'DISTORTED';
  return true;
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

/**
 * Advances the 2D room simulation by one clamped frame delta.
 * Features sudden, readable Level Devil twists and sub-stepped collision resolution.
 */
export function stepRoomSimulation(
  state: RoomRuntimeState,
  rawDt: number,
  input: StepInputState
): StepSimulationResult {
  const events: string[] = [];
  const dt = Math.min(Math.max(rawDt, 0.001), 0.0333);

  state.cameraTrauma = Math.max(0, state.cameraTrauma - dt * 2.4);
  if (state.statusBannerTimer > 0) {
    state.statusBannerTimer = Math.max(0, state.statusBannerTimer - dt);
    if (state.statusBannerTimer === 0) {
      state.statusBanner = null;
    }
  }
  if (state.player.abilityPulseTimer > 0) {
    state.player.abilityPulseTimer = Math.max(
      0,
      state.player.abilityPulseTimer - dt
    );
  }
  if (state.player.hitFlashTimer > 0) {
    state.player.hitFlashTimer = Math.max(0, state.player.hitFlashTimer - dt);
  }
  if ((state.player.spawnGraceTimer ?? 0) > 0) {
    state.player.spawnGraceTimer = Math.max(
      0,
      (state.player.spawnGraceTimer ?? 0) - dt
    );
  }
  if ((state.player.bounceAirLockTimer ?? 0) > 0) {
    state.player.bounceAirLockTimer = Math.max(
      0,
      (state.player.bounceAirLockTimer ?? 0) - dt
    );
  }
  if (state.player.teleportCooldown > 0) {
    state.player.teleportCooldown = Math.max(
      0,
      state.player.teleportCooldown - dt
    );
  }
  if (state.player.controlsReverseTimer > 0) {
    state.player.controlsReverseTimer = Math.max(
      0,
      state.player.controlsReverseTimer - dt
    );
    if (state.player.controlsReverseTimer === 0) {
      state.player.controlsReversed = false;
    }
  }
  if (state.doorUnlockAnimTimer > 0) {
    state.doorUnlockAnimTimer = Math.max(0, state.doorUnlockAnimTimer - dt);
    if (state.doorUnlockAnimTimer === 0 && state.doorState === 'UNLOCKING') {
      state.doorState = 'OPEN';
    }
  }

  state.player.scaleX += (1 - state.player.scaleX) * Math.min(1, dt * 16);
  state.player.scaleY += (1 - state.player.scaleY) * Math.min(1, dt * 16);

  if (state.doorState === 'COMPLETED') {
    state.player.animState = 'celebrate';
    return { events, levelCompletedNow: false };
  }

  // Handle Player Death / Failure Animation Countdown (fast 0.25s Level Devil death pop -> instant auto-respawn!)
  if (state.player.isDead) {
    state.player.animState = 'death';
    state.player.deathTimer = Math.max(0, state.player.deathTimer - dt);
    if (state.player.deathTimer === 0) {
      return { events, levelCompletedNow: false, levelFailedNow: true };
    }
    return { events, levelCompletedNow: false, levelFailedNow: false };
  }

  // Check if Exit Door dodges once when approached (Level Devil signature trolling door!)
  const earlyDoor = state.level.door;
  if (
    earlyDoor.dodgesOnceTo &&
    !state.doorHasDodged &&
    (state.doorState === 'OPEN' || state.doorState === 'UNLOCKING')
  ) {
    const doorCx = state.doorX + earlyDoor.w / 2;
    const doorCy = state.doorY + earlyDoor.h / 2;
    const pCx = state.player.x + state.player.w / 2;
    const pCy = state.player.y + state.player.h / 2;
    const dist = Math.hypot(pCx - doorCx, pCy - doorCy);
    if (dist <= (earlyDoor.dodgeTriggerDistance ?? 48)) {
      state.doorHasDodged = true;
      state.targetDoorX = earlyDoor.dodgesOnceTo.x;
      state.targetDoorY = earlyDoor.dodgesOnceTo.y;
      if (!earlyDoor.dodgeSpeed) {
        state.doorX = earlyDoor.dodgesOnceTo.x;
        state.doorY = earlyDoor.dodgesOnceTo.y;
      }
      state.statusBanner = 'THE DOOR MOVED!';
      state.statusBannerTimer = 1.2;
      state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.3);
      events.push('switch_relocate');
    }
  }

  // Smoothly slide door toward targetDoorX / targetDoorY if dodgeSpeed is set
  if (state.doorHasDodged && earlyDoor.dodgeSpeed) {
    const dSpd = earlyDoor.dodgeSpeed;
    const dx = state.targetDoorX - state.doorX;
    const dy = state.targetDoorY - state.doorY;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.5) {
      const step = Math.min(dist, dSpd * dt);
      state.doorX += (dx / dist) * step;
      state.doorY += (dy / dist) * step;
    } else {
      state.doorX = state.targetDoorX;
      state.doorY = state.targetDoorY;
    }
  }

  // Check Fake Exit Doors first (always fatal trap, never completes level)
  for (const fd of state.fakeDoors) {
    if (fd.triggered) continue;
    if (
      aabbIntersects(
        state.player.x,
        state.player.y,
        state.player.w,
        state.player.h,
        fd.def.x + 2,
        fd.def.y + 2,
        fd.def.w - 4,
        fd.def.h - 2
      )
    ) {
      fd.triggered = true;
      state.player.isDead = true;
      state.player.deathTimer = 0.25;
      state.player.deathReason = fd.def.vanishMessage ?? 'IT WAS A TROLL DOOR!';
      state.player.animState = 'death';
      state.cameraTrauma = 0.7;
      events.push('player_death');
      return { events, levelCompletedNow: false, levelFailedNow: false };
    }
  }

  // Check player entry into Exit Door (requires all 2 keys; locked entry triggers death & restart)
  if (
    aabbIntersects(
      state.player.x,
      state.player.y,
      state.player.w,
      state.player.h,
      state.doorX + 2,
      state.doorY + 2,
      earlyDoor.w - 4,
      earlyDoor.h - 2
    )
  ) {
    if (state.doorState === 'OPEN' || state.doorState === 'UNLOCKING') {
      state.doorState = 'COMPLETED';
      state.player.vx = 0;
      state.player.vy = 0;
      state.player.animState = 'celebrate';
      state.completedAtMs = Math.round(state.elapsedTime * 1000);
      events.push('level_complete');
      return { events, levelCompletedNow: true };
    }
    state.player.isDead = true;
    state.player.deathTimer = 0.25;
    state.player.deathReason = 'DOOR LOCKED — NEED 2 KEYS!';
    state.player.animState = 'death';
    state.cameraTrauma = 0.7;
    events.push('player_death');
    return { events, levelCompletedNow: false, levelFailedNow: false };
  }

  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return { events, levelCompletedNow: false };
  }

  state.elapsedTime += dt;
  // Pure Level Devil physics: normal reality, no echo clones, no inverted gravity or controls
  state.realityState = 'NORMAL';
  state.echoMode = 'IDLE';
  state.echoGhost.active = false;
  state.player.gravityDir = 1;
  state.player.controlsReversed = false;

  // 4. Evaluate Anchor Tile activation
  if (state.level.anchorTile) {
    const at = state.level.anchorTile;
    const playerTouchesAnchor = aabbIntersects(
      state.player.x,
      state.player.y,
      state.player.w,
      state.player.h + 4,
      at.x,
      at.y - 6,
      at.w,
      at.h + 10
    );
    const echoTouchesAnchor =
      state.echoGhost.active &&
      aabbIntersects(
        state.echoGhost.x,
        state.echoGhost.y,
        state.echoGhost.w,
        state.echoGhost.h + 4,
        at.x,
        at.y - 6,
        at.w,
        at.h + 10
      );
    if (playerTouchesAnchor || echoTouchesAnchor) {
      if (!state.anchorActive) {
        state.anchorActive = true;
        state.statusBanner = 'BRIDGE MATERIALIZED!';
        state.statusBannerTimer = 1.2;
        events.push('switch');
      }
    }
  }

  // 5. Evaluate Fake Exit Doors (always fatal trap, never completes level)
  for (const fd of state.fakeDoors) {
    if (fd.triggered) continue;
    if (
      aabbIntersects(
        state.player.x,
        state.player.y,
        state.player.w,
        state.player.h,
        fd.def.x + 2,
        fd.def.y + 2,
        fd.def.w - 4,
        fd.def.h - 2
      )
    ) {
      fd.triggered = true;
      state.player.isDead = true;
      state.player.deathTimer = 0.25;
      state.player.deathReason = fd.def.vanishMessage ?? 'IT WAS A TROLL DOOR!';
      state.player.animState = 'death';
      state.cameraTrauma = 0.7;
      events.push('player_death');
      return { events, levelCompletedNow: false, levelFailedNow: false };
    }
  }

  // 6. Evaluate Teleport Pads
  if (state.level.teleportPads && state.player.teleportCooldown <= 0) {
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
        state.player.x = tp.isFakeTrap
          ? (tp.fakeRelocateTargetX ?? tp.targetX)
          : tp.targetX;
        state.player.y = tp.isFakeTrap
          ? (tp.fakeRelocateTargetY ?? tp.targetY)
          : tp.targetY;
        state.player.vy = 0;
        state.player.teleportCooldown = 0.65;
        if (!tp.isFakeTrap) {
          const activeIds = state.switches
            .filter((s) => s.activated)
            .map((s) => s.def.id);
          state.activeCheckpoint = {
            x: tp.targetX,
            y: tp.targetY,
            activatedSwitchIds: activeIds,
            fragmentCollected: state.fragmentCollected,
            anchorActive: state.anchorActive,
          };
        }
        state.statusBanner = tp.isFakeTrap
          ? 'TROLL TELEPORT!'
          : 'CHECKPOINT WARP!';
        state.statusBannerTimer = 1.1;
        events.push('reality_flip');
        break;
      }
    }
  }

  // 7. Evaluate Chaos Director events
  if (state.activeWarning) {
    state.activeWarning.timer -= dt;
    if (state.activeWarning.timer <= 0) {
      const effect = state.activeWarning.effectType;
      state.activeWarning = null;
      if (
        effect === 'SHIFT_PLATFORMS' ||
        effect === 'SPAWN_SAFETY_BRIDGE' ||
        effect === 'REVEAL_TRUE_EXIT'
      ) {
        state.chaosShifted = true;
      }
      state.hitstopTimer = 0.02;
      state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.35);
      events.push('chaos_shift');
    }
  } else {
    for (const ev of state.level.chaosEvents) {
      if (state.triggeredChaosIds.includes(ev.id)) continue;
      let triggered = false;
      if (ev.triggerType === 'X_THRESHOLD' && state.player.x >= ev.threshold) {
        triggered = true;
      } else if (
        ev.triggerType === 'IDLE_WAIT' &&
        state.player.idleTimer >= ev.threshold
      ) {
        triggered = true;
      } else if (
        ev.triggerType === 'JUMP_COUNT' &&
        state.player.jumpCount >= ev.threshold
      ) {
        triggered = true;
      } else if (
        ev.triggerType === 'DOOR_UNLOCKED' &&
        (state.doorState === 'OPEN' || state.doorState === 'UNLOCKING')
      ) {
        triggered = true;
      } else if (ev.triggerType === 'NEAR_DOOR') {
        const distToDoor = Math.hypot(
          state.player.x - state.doorX,
          state.player.y - state.doorY
        );
        if (distToDoor <= ev.threshold) triggered = true;
      }

      if (triggered) {
        state.triggeredChaosIds.push(ev.id);
        state.activeWarning = {
          eventId: ev.id,
          text: ev.warningText,
          timer: 0.12,
          effectType: ev.effectType,
        };
        state.statusBanner = ev.warningText;
        state.statusBannerTimer = 1.2;
        events.push('chaos_warning');
        break;
      }
    }
  }

  // 8. Update Moving Platforms, Sudden Floor Splits (triggerX), Ceiling/Floor Crush Slabs (crushProximityX) & Crumbling Ledges
  const pCenterX = state.player.x + state.player.w / 2;
  const pCenterY = state.player.y + state.player.h / 2;
  const liveActivatedSwitches = Math.max(
    state.activatedSymbols,
    state.switches.filter((s) => s.def.countsForDoor && s.activated).length
  );
  const doorUnlockedNow =
    state.doorState === 'OPEN' ||
    state.doorState === 'UNLOCKING' ||
    (state.requiredSymbols > 0 && liveActivatedSwitches >= state.requiredSymbols);

  for (const plat of state.platforms) {
    plat.prevX = plat.currentX;
    plat.prevY = plat.currentY;

    const platCenterX = plat.currentX + plat.def.w / 2;
    const platCenterY = plat.currentY + plat.def.h / 2;
    const onSameDeck = Math.abs(pCenterY - platCenterY) <= 96 || Math.abs((state.player.y + state.player.h) - plat.currentY) <= 72;

    // Unpredictable Switch-Triggered or Door-Open-Triggered Platform Shifts / Floor Drops / Slams
    const switchEventHit =
      (typeof plat.def.triggerOnSwitchCount === 'number' &&
        liveActivatedSwitches >= plat.def.triggerOnSwitchCount) ||
      (Boolean(plat.def.triggerOnDoorOpen) && doorUnlockedNow);
    if (switchEventHit && !plat.localTriggered) {
      plat.localTriggered = true;
      if (typeof plat.def.crushTargetY === 'number') {
        plat.crushTriggered = true;
        plat.crushPhase = 'SLAMMING';
      }
      state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.3);
      events.push('chaos_shift');
    }

    // Sudden Level Devil floor split or platform snap when crossing triggerX on the same deck (supports L->R and R->L)
    if (
      typeof plat.def.triggerX === 'number' &&
      !plat.localTriggered &&
      onSameDeck
    ) {
      const movingRightTrigger =
        plat.def.triggerX <= plat.def.x + plat.def.w / 2 &&
        state.player.x >= plat.def.triggerX &&
        state.player.x <= plat.def.x + plat.def.w + 48;
      const movingLeftTrigger =
        plat.def.triggerX > plat.def.x + plat.def.w / 2 &&
        state.player.x <= plat.def.triggerX &&
        state.player.x + state.player.w >= plat.def.x - 48;

      if (movingRightTrigger || movingLeftTrigger) {
        plat.localTriggered = true;
        state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.28);
        events.push('chaos_shift');
      }
    }

    // Sudden Level Devil ceiling slab slam OR rising floor pillar when crossing crushProximityX on the impact deck
    const crushTarget = plat.def.crushTargetY ?? plat.currentY;
    const targetImpactCenterY =
      crushTarget < plat.def.y
        ? (plat.def.y + crushTarget) / 2
        : crushTarget + plat.def.h / 2;
    if (
      typeof plat.def.crushProximityX === 'number' &&
      !plat.crushTriggered &&
      (plat.crushPhase ?? 'IDLE') === 'IDLE' &&
      Math.abs(pCenterY - targetImpactCenterY) <= 78
    ) {
      const triggeredLtoR =
        plat.def.crushProximityX <= plat.def.x + plat.def.w / 2 &&
        state.player.x >= plat.def.crushProximityX &&
        state.player.x <= plat.def.x + plat.def.w + 44;
      const triggeredRtoL =
        plat.def.crushProximityX > plat.def.x + plat.def.w / 2 &&
        state.player.x <= plat.def.crushProximityX &&
        state.player.x + state.player.w >= plat.def.x - 44;
      const closeHoriz = Math.abs(pCenterX - platCenterX) <= 36;

      if (triggeredLtoR || triggeredRtoL || closeHoriz) {
        plat.crushTriggered = true;
        plat.crushPhase = 'SLAMMING';
        state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.35);
        events.push('trap_warning');
      }
    }

    if (
      typeof plat.def.fallProximityX === 'number' &&
      plat.crumbleState === 'STABLE' &&
      onSameDeck &&
      state.player.x >= plat.def.fallProximityX
    ) {
      plat.crumbleState = 'SHAKING';
      plat.crumbleTimer = 0.12;
      events.push('trap_warning');
    }

    if (plat.crumbleState === 'SHAKING') {
      plat.crumbleTimer -= dt;
      if (plat.crumbleTimer <= 0) {
        if (plat.def.fallOnTouch || typeof plat.def.fallProximityX === 'number') {
          plat.fallVelocityY = 290;
          plat.crumbleState = 'CRUMBLED';
          plat.crumbleTimer = 2.4;
        } else {
          plat.crumbleState = 'CRUMBLED';
          plat.crumbleTimer = 1.9;
        }
        events.push('chaos_shift');
      }
    } else if (plat.crumbleState === 'CRUMBLED') {
      if (
        (plat.def.fallOnTouch || typeof plat.def.fallProximityX === 'number') &&
        plat.fallVelocityY > 0
      ) {
        plat.currentY += plat.fallVelocityY * dt;
        plat.fallVelocityY += 640 * dt;
      }
      plat.crumbleTimer -= dt;
      if (plat.crumbleTimer <= 0) {
        plat.crumbleState = 'STABLE';
        plat.crumbleTimer = 0;
        plat.fallVelocityY = 0;
        plat.currentY = plat.def.y;
      }
    }

    if (plat.dangerTimer > 0) {
      plat.dangerTimer -= dt;
      if (plat.dangerTimer <= 0) {
        plat.isDangerousNow = true;
        plat.dangerActiveTimer = 1.35;
        events.push('trap_activate');
      }
    } else if (plat.isDangerousNow && (plat.dangerActiveTimer ?? 0) > 0) {
      plat.dangerActiveTimer = Math.max(0, (plat.dangerActiveTimer ?? 0) - dt);
      if (plat.dangerActiveTimer <= 0) {
        plat.isDangerousNow = false;
      }
    }

    let baseX = plat.def.x;
    let baseY = plat.def.y;
    if (state.chaosShifted || plat.localTriggered) {
      if (typeof plat.def.chaosTargetX === 'number')
        baseX = plat.def.chaosTargetX;
      if (typeof plat.def.chaosTargetY === 'number')
        baseY = plat.def.chaosTargetY;
    }

    if (plat.crushPhase === 'COOLDOWN') {
      plat.crushTimer = Math.max(0, (plat.crushTimer ?? 0) - dt);
      if (plat.crushTimer <= 0) {
        plat.crushPhase = 'IDLE';
        plat.crushTriggered = false;
      }
    }

    if (plat.crushTriggered && typeof plat.def.crushTargetY === 'number') {
      const cSpd = plat.def.crushSpeed ?? 340;
      const phase = plat.crushPhase ?? 'SLAMMING';
      if (phase === 'SLAMMING') {
        if (plat.currentY < plat.def.crushTargetY) {
          plat.currentY = Math.min(
            plat.def.crushTargetY,
            plat.currentY + cSpd * dt
          );
        } else if (plat.currentY > plat.def.crushTargetY) {
          plat.currentY = Math.max(
            plat.def.crushTargetY,
            plat.currentY - cSpd * dt
          );
        }
        if (Math.abs(plat.currentY - plat.def.crushTargetY) <= 0.5) {
          plat.currentY = plat.def.crushTargetY;
          plat.crushPhase = 'HOLDING';
          plat.crushTimer = 0.72;
        }
      } else if (phase === 'HOLDING') {
        plat.crushTimer = Math.max(0, (plat.crushTimer ?? 0) - dt);
        if (plat.crushTimer <= 0) {
          plat.crushPhase = 'RETRACTING';
        }
      } else if (phase === 'RETRACTING') {
        const retSpd = cSpd * 0.55;
        if (plat.currentY < plat.def.y) {
          plat.currentY = Math.min(plat.def.y, plat.currentY + retSpd * dt);
        } else if (plat.currentY > plat.def.y) {
          plat.currentY = Math.max(plat.def.y, plat.currentY - retSpd * dt);
        }
        if (Math.abs(plat.currentY - plat.def.y) <= 0.5) {
          plat.currentY = plat.def.y;
          plat.crushTriggered = false;
          plat.crushPhase = 'COOLDOWN';
          plat.crushTimer = 0.65;
        }
      }
    } else if (
      plat.def.moveAxis &&
      plat.def.moveRange &&
      plat.def.moveSpeed &&
      plat.crumbleState !== 'CRUMBLED'
    ) {
      const phase = plat.def.movePhase ?? 0;
      const dirSign =
        plat.def.reverseOnChaos && (state.chaosShifted || plat.localTriggered)
          ? -1
          : 1;
      const offset =
        Math.sin(state.elapsedTime * plat.def.moveSpeed * dirSign + phase) *
        plat.def.moveRange;
      if (plat.def.moveAxis === 'x') {
        plat.currentX = baseX + offset;
        plat.currentY = baseY;
      } else {
        plat.currentX = baseX;
        plat.currentY = baseY + offset;
      }
    } else if (plat.crumbleState !== 'CRUMBLED') {
      // Snappy Level Devil linear snap for sudden floor splits (580 px/s) and sudden platform shifts (440 px/s)
      const dx = baseX - plat.currentX;
      const dy = baseY - plat.currentY;
      if (Math.abs(dx) > 0.5) {
        const stepX = Math.min(Math.abs(dx), 440 * dt);
        plat.currentX += Math.sign(dx) * stepX;
      } else {
        plat.currentX = baseX;
      }
      if (Math.abs(dy) > 0.5) {
        const stepY = Math.min(Math.abs(dy), 580 * dt);
        plat.currentY += Math.sign(dy) * stepY;
      } else {
        plat.currentY = baseY;
      }
    }

    plat.vx = (plat.currentX - plat.prevX) / dt;
    plat.vy = (plat.currentY - plat.prevY) / dt;
    const baseSolidity = evaluatePlatformSolidity(
      plat.def,
      state.realityState,
      state.activeRuleVariant,
      state.anchorActive,
      state.chaosShifted || plat.localTriggered
    );
    const isDroppedPitSplit =
      plat.localTriggered &&
      typeof plat.def.chaosTargetY === 'number' &&
      plat.def.chaosTargetY >= plat.def.y + 50 &&
      plat.currentY - plat.def.y > 18;
    plat.isSolid =
      baseSolidity && plat.crumbleState !== 'CRUMBLED' && !isDroppedPitSplit;

    // Check if an actively slamming ceiling crush slab OR rising floor pillar squashes the player!
    if (
      (state.player.spawnGraceTimer ?? 0) <= 0 &&
      plat.crushTriggered &&
      (plat.crushPhase ?? 'SLAMMING') === 'SLAMMING' &&
      Math.abs(plat.vy) > 20 &&
      aabbIntersects(
        state.player.x + 2,
        state.player.y + 2,
        state.player.w - 4,
        state.player.h - 4,
        plat.currentX,
        plat.currentY,
        plat.def.w,
        plat.def.h
      )
    ) {
      state.player.isDead = true;
      state.player.deathTimer = 0.25;
      state.player.deathReason = 'CRUSHED BY SUDDEN SLAM!';
      state.player.animState = 'death';
      state.cameraTrauma = 0.7;
      events.push('player_death');
      return { events, levelCompletedNow: false, levelFailedNow: false };
    }
  }

  // 9. Update Player Horizontal Velocity (No control inversion or gravity inversion)
  const rawDir = (input.rightHeld ? 1 : 0) - (input.leftHeld ? 1 : 0);
  if (rawDir !== 0) {
    state.player.facing = rawDir > 0 ? 1 : -1;
    state.player.idleTimer = 0;
  } else {
    state.player.idleTimer += dt;
  }

  let speedMult = 1.0;
  if (state.player.surfaceModifier === 'STICKY_SLOW') speedMult = 0.65;
  else if (state.player.surfaceModifier === 'SPEED_BOOST') speedMult = 1.32;

  const targetVx = rawDir * MOVE_SPEED * speedMult;
  const decelRate =
    state.player.surfaceModifier === 'ICE_SLIPPERY' ? ICE_DECEL : GROUND_DECEL;
  const accel = state.player.onGround
    ? rawDir === 0
      ? decelRate
      : GROUND_ACCEL
    : AIR_ACCEL;

  if (state.player.vx < targetVx) {
    state.player.vx = Math.min(targetVx, state.player.vx + accel * dt);
  } else if (state.player.vx > targetVx) {
    state.player.vx = Math.max(targetVx, state.player.vx - accel * dt);
  }

  // 11. Coyote Time, Air Timer & Jump Input Buffer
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
    state.player.jumpBufferTimer = Math.max(
      0,
      state.player.jumpBufferTimer - dt
    );
  }

  let jumpedThisFrame = false;
  const canJumpNow =
    state.player.coyoteTimer > 0 || Boolean(state.level.flappyJumpMode);
  if (state.player.jumpBufferTimer > 0 && canJumpNow) {
    state.player.vy = -JUMP_SPEED * state.player.gravityDir;
    state.player.onGround = false;
    state.player.jumpBufferTimer = 0;
    state.player.coyoteTimer = 0;
    state.player.jumpAirTimer = 0;
    state.player.jumpCount += 1;
    state.player.scaleX = 0.84;
    state.player.scaleY = 1.18;
    jumpedThisFrame = true;
    events.push('jump');
  }

  if (
    !state.player.onGround &&
    input.jumpHeld &&
    state.player.jumpAirTimer < 0.15
  ) {
    state.player.vy -= JUMP_HOLD_BOOST * state.player.gravityDir * dt;
  }

  if (
    input.jumpJustReleased &&
    !jumpedThisFrame &&
    (state.player.bounceAirLockTimer ?? 0) <= 0 &&
    state.player.jumpAirTimer >= MIN_JUMP_THRUST_TIME
  ) {
    if (state.player.vy < 0) {
      state.player.vy *= VARIABLE_JUMP_CUT;
    }
  }

  state.player.vy +=
    GRAVITY_ACCEL *
    state.player.gravityScale *
    state.player.gravityDir *
    dt;
  if (state.player.gravityDir === 1) {
    state.player.vy = Math.min(state.player.vy, MAX_FALL_SPEED);
  } else {
    state.player.vy = Math.max(state.player.vy, -MAX_FALL_SPEED);
  }

  // 12. Move & Collide
  const wasOnGround = state.player.onGround;
  const prevVy = state.player.vy;
  let activeSurface: SurfaceModifier = 'NORMAL';

  if (wasOnGround) {
    const checkY =
      state.player.gravityDir === 1
        ? state.player.y + state.player.h + 2
        : state.player.y - 2;
    for (const plat of state.platforms) {
      if (!plat.isSolid) continue;
      if (
        state.player.x + state.player.w > plat.prevX &&
        state.player.x < plat.prevX + plat.def.w &&
        checkY >= plat.prevY &&
        checkY <= plat.prevY + plat.def.h + 4
      ) {
        state.player.x += plat.currentX - plat.prevX;
        if (!plat.localTriggered || plat.currentY <= plat.prevY) {
          state.player.y += plat.currentY - plat.prevY;
        }
        activeSurface = plat.def.surfaceType ?? 'NORMAL';

        if (
          (plat.def.crumbleAfterTouch || plat.def.fallOnTouch) &&
          plat.crumbleState === 'STABLE'
        ) {
          plat.crumbleState = 'SHAKING';
          plat.crumbleTimer =
            plat.def.crumbleDelay ?? (plat.def.fallOnTouch ? 0.18 : 0.22);
          state.statusBanner = plat.def.fallOnTouch
            ? 'FLOOR DROPPING!'
            : 'CRUMBLING LEDGE!';
          state.statusBannerTimer = 0.9;
          events.push('trap_warning');
        }

        if (
          plat.def.becomesDangerousOnTouch &&
          plat.dangerTimer <= 0 &&
          !plat.isDangerousNow
        ) {
          plat.dangerTimer = 0.22;
          state.statusBanner = 'SPIKE PLATFORM!';
          state.statusBannerTimer = 0.9;
          events.push('trap_warning');
        }
        break;
      }
    }
  }

  state.player.x += state.player.vx * dt;

  if (state.level.screenWrapEnabled) {
    if (state.player.x + state.player.w < 16) {
      state.player.x = 624 - state.player.w - 2;
    } else if (state.player.x > 624) {
      state.player.x = 18;
    }
  }

  for (const plat of state.platforms) {
    if (!plat.isSolid) continue;
    // Never treat a BOUNCE_PAD as a horizontal blocking wall — walking into a spring pad immediately launches the player!
    if (plat.def.surfaceType === 'BOUNCE_PAD') continue;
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
      const footDepth =
        state.player.gravityDir === 1
          ? state.player.y + state.player.h - plat.currentY
          : plat.currentY + plat.def.h - state.player.y;
      if (footDepth > 0 && footDepth <= 6 && state.player.vy >= -40) {
        if (state.player.gravityDir === 1) {
          state.player.y = plat.currentY - state.player.h;
        } else {
          state.player.y = plat.currentY + plat.def.h;
        }
        state.player.onGround = true;
        state.player.vy = 0;
      } else {
        if (state.player.vx > 0) {
          state.player.x = plat.currentX - state.player.w;
        } else if (state.player.vx < 0) {
          state.player.x = plat.currentX + plat.def.w;
        }
        state.player.vx = 0;
      }
    }
  }

  const verticalDelta = state.player.vy * dt;
  const vSteps = Math.abs(verticalDelta) > 7 ? 2 : 1;
  const stepDy = verticalDelta / vSteps;
  state.player.onGround = false;

  for (let s = 0; s < vSteps; s++) {
    state.player.y += stepDy;
    let collidedVert = false;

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
        if (state.player.vy > 0) {
          state.player.y = plat.currentY - state.player.h;
          state.player.onGround = true;
          activeSurface = plat.def.surfaceType ?? 'NORMAL';
        } else if (state.player.vy < 0) {
          // Real platformer 6px corner correction: if player's head barely clips an overhead ledge edge while jumping, nudge cleanly around it!
          const CORNER_NUDGE_PX = 6;
          const overlapLeft = state.player.x + state.player.w - plat.currentX;
          const overlapRight = plat.currentX + plat.def.w - state.player.x;
          let nudgedAroundCorner = false;

          if (overlapLeft > 0 && overlapLeft <= CORNER_NUDGE_PX) {
            const candidateX = plat.currentX - state.player.w;
            const blocked = state.platforms.some(
              (other) =>
                other.isSolid &&
                other !== plat &&
                aabbIntersects(
                  candidateX,
                  state.player.y,
                  state.player.w,
                  state.player.h,
                  other.currentX,
                  other.currentY,
                  other.def.w,
                  other.def.h
                )
            );
            if (!blocked) {
              state.player.x = candidateX;
              nudgedAroundCorner = true;
            }
          } else if (overlapRight > 0 && overlapRight <= CORNER_NUDGE_PX) {
            const candidateX = plat.currentX + plat.def.w;
            const blocked = state.platforms.some(
              (other) =>
                other.isSolid &&
                other !== plat &&
                aabbIntersects(
                  candidateX,
                  state.player.y,
                  state.player.w,
                  state.player.h,
                  other.currentX,
                  other.currentY,
                  other.def.w,
                  other.def.h
                )
            );
            if (!blocked) {
              state.player.x = candidateX;
              nudgedAroundCorner = true;
            }
          }

          if (nudgedAroundCorner) {
            continue;
          }
          state.player.y = plat.currentY + plat.def.h;
        }

        if (state.player.onGround) {
          if (
            (plat.def.crumbleAfterTouch || plat.def.fallOnTouch) &&
            plat.crumbleState === 'STABLE'
          ) {
            plat.crumbleState = 'SHAKING';
            plat.crumbleTimer =
              plat.def.crumbleDelay ?? (plat.def.fallOnTouch ? 0.24 : 0.34);
            events.push('trap_warning');
          }
          if (
            plat.def.becomesDangerousOnTouch &&
            plat.dangerTimer <= 0 &&
            !plat.isDangerousNow
          ) {
            plat.dangerTimer = 0.36;
            events.push('trap_warning');
          }
        }

        if (plat.isDangerousNow && state.player.onGround) {
          state.player.isDead = true;
          state.player.deathTimer = 0.25;
          state.player.deathReason = 'PLATFORM SPROUTED SPIKES!';
          state.player.animState = 'death';
          events.push('player_death');
          return { events, levelCompletedNow: false, levelFailedNow: false };
        }

        if (
          state.player.onGround &&
          plat.def.surfaceType === 'BOUNCE_PAD'
        ) {
          const mult = Math.max(1.32, plat.def.bounceMultiplier ?? 1.42);
          state.player.vy = -Math.max(465, JUMP_SPEED * mult) * state.player.gravityDir;
          state.player.onGround = false;
          state.player.coyoteTimer = 0;
          state.player.jumpAirTimer = 0;
          state.player.bounceAirLockTimer = 0.28;
          state.player.scaleX = 0.76;
          state.player.scaleY = 1.28;
          events.push('jump');
        } else {
          state.player.vy = 0;
        }
        collidedVert = true;
        break;
      }
    }
    if (collidedVert) break;
  }

  // 12b. Dedicated Glitch-Free Bounce Pad Step-On Spring Trigger (works whether walking horizontally onto pad or landing with vy=0)
  if (state.player.vy >= -60 && (state.player.bounceAirLockTimer ?? 0) <= 0.16) {
    for (const plat of state.platforms) {
      if (!plat.isSolid || plat.def.surfaceType !== 'BOUNCE_PAD') continue;
      const horizOverlap =
        state.player.x + state.player.w > plat.currentX - 2 &&
        state.player.x < plat.currentX + plat.def.w + 2;
      const feetY = state.player.y + state.player.h;
      const vertOverlap =
        feetY >= plat.currentY - 3 && feetY <= plat.currentY + plat.def.h + 4;
      if (horizOverlap && vertOverlap) {
        const mult = Math.max(1.32, plat.def.bounceMultiplier ?? 1.42);
        state.player.y = plat.currentY - state.player.h;
        state.player.vy = -Math.max(465, JUMP_SPEED * mult) * state.player.gravityDir;
        state.player.onGround = false;
        state.player.coyoteTimer = 0;
        state.player.jumpAirTimer = 0;
        state.player.bounceAirLockTimer = 0.28;
        state.player.scaleX = 0.76;
        state.player.scaleY = 1.28;
        events.push('jump');
        break;
      }
    }
  }

  state.player.surfaceModifier = activeSurface;

  if (state.player.y > 356 || state.player.y < -32) {
    state.player.isDead = true;
    state.player.deathTimer = 0.25;
    state.player.deathReason = 'FELL INTO SUDDEN PIT!';
    state.player.animState = 'death';
    state.cameraTrauma = 0.6;
    events.push('player_death');
    return { events, levelCompletedNow: false, levelFailedNow: false };
  }

  if (state.player.onGround && !wasOnGround && Math.abs(prevVy) > 90) {
    state.player.scaleX = 1.22;
    state.player.scaleY = 0.78;
    events.push('land');
  }

  if (state.player.onGround) {
    if (Math.abs(state.player.vx) > 15) {
      state.player.animState = 'run';
      state.player.distanceWalked += Math.abs(state.player.vx) * dt;
    } else if (
      state.player.scaleY < 0.88 &&
      Math.abs(state.player.vx) <= 15
    ) {
      state.player.animState = 'land';
    } else {
      state.player.animState = 'idle';
    }
  } else {
    const ascending = state.player.vy < 0;
    state.player.animState = ascending ? 'jump' : 'fall';
  }

  // 13. Update TrapManager Hazards (Calibrated Level Devil Fairness & Sudden Twists)
  const playerCx = state.player.x + state.player.w / 2;
  const playerCy = state.player.y + state.player.h / 2;

  for (const haz of state.hazards) {
    const visible = evaluateHazardVisibility(haz.def, state.realityState);
    if (!visible) {
      haz.isLethalNow = false;
      continue;
    }

    const hazCx = haz.currentX + haz.def.w / 2;
    const hazCy = haz.currentY + haz.def.h / 2;
    const onSameHazardDeck = Math.abs(playerCy - hazCy) <= 82;

    // Unpredictable Switch-Triggered or Door-Open-Triggered Hazard Ambush
    const hazardEventHit =
      (typeof haz.def.triggerOnSwitchCount === 'number' &&
        liveActivatedSwitches >= haz.def.triggerOnSwitchCount) ||
      (Boolean(haz.def.triggerOnDoorOpen) && doorUnlockedNow);
    if (hazardEventHit && !haz.dashTriggered) {
      haz.dashTriggered = true;
      if (haz.def.type === 'POPUP_SPIKES' && haz.state === 'DORMANT') {
        haz.state = 'TELEGRAPHING';
        haz.timer = Math.min(0.16, haz.def.telegraphDuration ?? 0.14);
        events.push('trap_activate');
      } else if (haz.def.type === 'CHASING_SAW_BLADE' && haz.state === 'DORMANT') {
        haz.state = 'TELEGRAPHING';
        haz.timer = Math.min(0.16, haz.def.telegraphDuration ?? 0.14);
        state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.18);
        events.push('blade_chase');
      } else {
        events.push('trap_activate');
      }
    }

    // Sudden lunging spike cluster or lunging saw blade when player crosses triggerX on the same deck (supports L->R and R->L)
    if (
      typeof haz.def.triggerX === 'number' &&
      typeof haz.def.dashTargetX === 'number' &&
      haz.def.type !== 'CHASING_SPIKE_WALL' &&
      haz.def.type !== 'CHASING_SAW_BLADE' &&
      haz.def.type !== 'WALL_BLADE_EMERGE' &&
      haz.def.type !== 'WALL_TRIDENT' &&
      !haz.dashTriggered &&
      onSameHazardDeck
    ) {
      const trigLtoR =
        haz.def.triggerX <= haz.def.x &&
        state.player.x >= haz.def.triggerX &&
        state.player.x <= haz.def.x + haz.def.w + 48;
      const trigRtoL =
        haz.def.triggerX > haz.def.x &&
        state.player.x <= haz.def.triggerX &&
        state.player.x + state.player.w >= haz.def.x - 48;
      if (trigLtoR || trigRtoL) {
        haz.dashTriggered = true;
        events.push(haz.def.type === 'SAW_GEAR' ? 'blade_chase' : 'trap_activate');
      }
    }

    // Execute dash movement for any triggered lunging hazard (whether via triggerX, switch count, or door-open ambush)
    if (
      haz.dashTriggered &&
      typeof haz.def.dashTargetX === 'number' &&
      haz.def.type !== 'CHASING_SPIKE_WALL' &&
      haz.def.type !== 'CHASING_SAW_BLADE' &&
      haz.def.type !== 'WALL_BLADE_EMERGE' &&
      haz.def.type !== 'WALL_TRIDENT'
    ) {
      const dashSpd = haz.def.dashSpeed ?? 270;
      if (haz.currentX < haz.def.dashTargetX) {
        haz.currentX = Math.min(
          haz.def.dashTargetX,
          haz.currentX + dashSpd * dt
        );
      } else if (haz.currentX > haz.def.dashTargetX) {
        haz.currentX = Math.max(
          haz.def.dashTargetX,
          haz.currentX - dashSpd * dt
        );
      }
    }

    // Advancing CHASING_SPIKE_WALL (supports marching rightward from left wall OR leftward from right wall)
    if (haz.def.type === 'CHASING_SPIKE_WALL') {
      const startX = haz.def.triggerX ?? 85;
      const targetX = haz.def.dashTargetX ?? 450;
      const isLeftwardWall = targetX < haz.def.x;
      const inVerticalSpan =
        playerCy >= haz.def.y - 16 && playerCy <= haz.def.y + haz.def.h + 16;

      if (!haz.dashTriggered && inVerticalSpan) {
        if (!isLeftwardWall && state.player.x >= startX) {
          haz.dashTriggered = true;
          events.push('trap_activate');
        } else if (isLeftwardWall && state.player.x <= startX) {
          haz.dashTriggered = true;
          events.push('trap_activate');
        }
      }
      if (haz.dashTriggered) {
        const spd = haz.def.dashSpeed ?? 108;
        if (!isLeftwardWall && haz.currentX < targetX) {
          haz.currentX = Math.min(targetX, haz.currentX + spd * dt);
        } else if (isLeftwardWall && haz.currentX > targetX) {
          haz.currentX = Math.max(targetX, haz.currentX - spd * dt);
        }
      }
      haz.state = 'ACTIVE';
      haz.isLethalNow = true;
    }

    // Level Devil CHASING_SAW_BLADE (Rail Chaser or Free-Flight Homing Saw Blade)
    if (haz.def.type === 'CHASING_SAW_BLADE') {
      const mode = haz.def.chaseMode ?? 'RAIL_X';
      const maxSpd = haz.def.chaseSpeed ?? (mode === 'HOMING' ? 92 : 124);
      const accel = haz.def.chaseAccel ?? (mode === 'HOMING' ? 230 : 390);
      const inChaseBand =
        mode === 'HOMING' || Math.abs(playerCy - hazCy) <= 88;

      if (haz.state === 'DORMANT') {
        haz.isLethalNow = !haz.def.hiddenUntilTrigger;
        let shouldTrigger = false;
        if (typeof haz.def.triggerX === 'number' && inChaseBand) {
          // Supports left-origin blade chasing right and right-origin blade chasing left
          const targetMaxX = haz.def.chaseMaxX ?? haz.def.dashTargetX;
          const targetMinX = haz.def.chaseMinX;
          const chasesRight =
            typeof targetMaxX === 'number' && targetMaxX > haz.def.x
              ? true
              : typeof targetMinX === 'number' && targetMinX < haz.def.x
              ? false
              : typeof haz.def.dashTargetX === 'number'
              ? haz.def.dashTargetX > haz.def.x
              : haz.def.triggerX >= haz.def.x;
          if (chasesRight && state.player.x >= haz.def.triggerX) {
            shouldTrigger = true;
          } else if (!chasesRight && state.player.x <= haz.def.triggerX) {
            shouldTrigger = true;
          }
        }
        if (
          typeof haz.def.triggerDistance === 'number' &&
          Math.hypot(playerCx - hazCx, playerCy - hazCy) <= haz.def.triggerDistance
        ) {
          shouldTrigger = true;
        }
        if (shouldTrigger && !haz.dashTriggered) {
          haz.dashTriggered = true;
          haz.state = 'TELEGRAPHING';
          haz.timer = Math.min(0.16, haz.def.telegraphDuration ?? 0.14);
          state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.16);
          events.push('blade_chase');
        }
        haz.spinAngle =
          (haz.spinAngle ?? 0) + (haz.def.hiddenUntilTrigger ? 0 : 4.5 * dt);
      } else if (haz.state === 'TELEGRAPHING') {
        haz.isLethalNow = !haz.def.hiddenUntilTrigger;
        haz.timer -= dt;
        haz.spinAngle = (haz.spinAngle ?? 0) + 21 * dt;
        if (haz.timer <= 0) {
          haz.state = 'ACTIVE';
          haz.isLethalNow = true;
        }
      } else {
        haz.state = 'ACTIVE';
        haz.isLethalNow = true;
        if (mode === 'HOMING') {
          const dx = playerCx - hazCx;
          const dy = playerCy - hazCy;
          const dist = Math.hypot(dx, dy) || 1;
          const desiredVx = (dx / dist) * maxSpd;
          const desiredVy = (dy / dist) * maxSpd;
          const curVx = haz.vx ?? 0;
          const curVy = haz.vy ?? 0;
          const step = accel * dt;
          haz.vx =
            curVx + Math.max(-step, Math.min(step, desiredVx - curVx));
          haz.vy =
            curVy + Math.max(-step, Math.min(step, desiredVy - curVy));
          haz.currentX = Math.max(
            18,
            Math.min(622 - haz.def.w, haz.currentX + haz.vx * dt)
          );
          haz.currentY = Math.max(
            26,
            Math.min(346 - haz.def.h, haz.currentY + haz.vy * dt)
          );
          const dir = (haz.vx ?? 0) < -5 ? -1 : 1;
          haz.spinAngle =
            (haz.spinAngle ?? 0) +
            dir * (14 + Math.hypot(haz.vx ?? 0, haz.vy ?? 0) * 0.08) * dt;
        } else {
          // RAIL_X: relentlessly hunts player horizontally along its floor/ceiling rail,
          // and smoothly retreats to its resting post if player climbs to another deck.
          const defaultEnd = haz.def.dashTargetX ?? haz.def.x + 320;
          const minX =
            haz.def.chaseMinX ?? Math.min(haz.def.x, defaultEnd);
          const maxX =
            haz.def.chaseMaxX ?? Math.max(haz.def.x, defaultEnd);
          const goalX = inChaseBand
            ? Math.max(minX, Math.min(maxX, playerCx - haz.def.w / 2))
            : haz.def.x;
          const diffX = goalX - haz.currentX;
          const capSpeed = inChaseBand ? maxSpd : maxSpd * 0.58;
          const desiredVx =
            Math.abs(diffX) < 3 ? 0 : Math.sign(diffX) * capSpeed;
          const curVx = haz.vx ?? 0;
          const step = accel * dt;
          haz.vx =
            curVx + Math.max(-step, Math.min(step, desiredVx - curVx));
          haz.currentX = Math.max(
            minX,
            Math.min(maxX, haz.currentX + haz.vx * dt)
          );
          if (haz.currentX <= minX || haz.currentX >= maxX) {
            haz.vx = 0;
          }
          const dir = (haz.vx ?? 0) < -5 ? -1 : 1;
          haz.spinAngle =
            (haz.spinAngle ?? 0) +
            dir * (14 + Math.abs(haz.vx ?? 0) * 0.09) * dt;
        }
      }
    }

    if (haz.def.moveAxis && haz.def.moveRange && haz.def.moveSpeed) {
      const offset =
        Math.sin(state.elapsedTime * haz.def.moveSpeed) * haz.def.moveRange;
      if (haz.def.moveAxis === 'x') {
        haz.currentX = haz.def.x + offset;
      } else {
        haz.currentY = haz.def.y + offset;
      }
    }

    if (haz.def.type === 'SAW_GEAR') {
      const spinSpd = haz.dashTriggered ? 18 : 11.5;
      haz.spinAngle = (haz.spinAngle ?? 0) + spinSpd * dt;
      haz.state = 'ACTIVE';
      haz.isLethalNow = true;
    } else if (haz.def.type === 'POPUP_SPIKES') {
      const dist = Math.hypot(playerCx - hazCx, playerCy - hazCy);
      const trigDist = haz.def.triggerDistance ?? 52;

      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        if (
          dist <= trigDist &&
          state.player.y + state.player.h >= haz.currentY - 18 &&
          state.player.y <= haz.currentY + 24
        ) {
          haz.state = 'TELEGRAPHING';
          haz.timer = Math.min(0.14, haz.def.telegraphDuration ?? 0.11);
          events.push('trap_warning');
        }
      } else if (haz.state === 'TELEGRAPHING') {
        haz.isLethalNow = false;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.state = 'ACTIVE';
          haz.timer = haz.def.activeDuration ?? 1.4;
          haz.isLethalNow = true;
          events.push('trap_activate');
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = true;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.state = 'COOLDOWN';
          haz.timer = 0.9;
          haz.isLethalNow = false;
        }
      } else if (haz.state === 'COOLDOWN') {
        haz.isLethalNow = false;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.state = 'DORMANT';
        }
      }
    } else if (haz.def.type === 'FALLING_CEILING_SPIKE') {
      const horizDist = Math.abs(playerCx - hazCx);
      const trigDist = haz.def.triggerDistance ?? 44;
      const vertDistBelow = state.player.y - haz.currentY;

      if (haz.state === 'DORMANT') {
        haz.isLethalNow = true;
        if (horizDist <= trigDist && vertDistBelow > 0 && vertDistBelow <= 185) {
          haz.state = 'TELEGRAPHING';
          haz.timer = Math.min(0.13, haz.def.telegraphDuration ?? 0.10);
          events.push('trap_warning');
        }
      } else if (haz.state === 'TELEGRAPHING') {
        haz.isLethalNow = true;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.state = 'ACTIVE';
          haz.fallVy = haz.def.fallSpeed ?? 370;
          events.push('trap_activate');
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = true;
        haz.currentY += haz.fallVy * dt;
        haz.fallVy += 720 * dt;
        if (haz.currentY > 335) {
          haz.state = 'COOLDOWN';
          haz.timer = 1.1;
          haz.isLethalNow = false;
        }
      } else if (haz.state === 'COOLDOWN') {
        haz.isLethalNow = false;
        haz.timer -= dt;
        if (haz.timer <= 0) {
          haz.currentY = haz.def.y;
          haz.fallVy = 0;
          haz.state = 'DORMANT';
        }
      }
    } else if (haz.def.type === 'RETRACTING_SPIKES') {
      const cycle = state.elapsedTime % 2.1;
      if (cycle < 1.0) {
        haz.state = 'ACTIVE';
        haz.isLethalNow = true;
      } else if (cycle < 1.25) {
        haz.state = 'TELEGRAPHING';
        haz.isLethalNow = false;
      } else {
        haz.state = 'DORMANT';
        haz.isLethalNow = false;
      }
    } else if (haz.def.type === 'WALL_BLADE_EMERGE') {
      const targetX = haz.def.dashTargetX ?? 320;
      const trigX = haz.def.triggerX ?? 320;
      const spd = haz.def.dashSpeed ?? 185;
      const chasesLeft = targetX < haz.def.x;
      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.currentX = haz.def.x;
        haz.currentY = haz.def.y;
        if (
          (state.player.spawnGraceTimer ?? 0) <= 0 &&
          !haz.dashTriggered &&
          Math.abs(playerCy - hazCy) <= 84
        ) {
          const hit = chasesLeft
            ? state.player.x >= trigX
            : state.player.x <= trigX;
          if (hit) {
            haz.dashTriggered = true;
            haz.state = 'ACTIVE';
            haz.timer = 0;
            haz.isLethalNow = true;
            events.push('blade_chase');
          }
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = true;
        haz.spinAngle = (haz.spinAngle ?? 0) + 18 * dt;
        if (haz.timer <= 0) {
          const step = spd * dt;
          if (Math.abs(targetX - haz.currentX) <= step) {
            haz.currentX = targetX;
            haz.timer = 0.25;
          } else {
            haz.currentX += Math.sign(targetX - haz.currentX) * step;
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
        haz.spinAngle = (haz.spinAngle ?? 0) + 10 * dt;
        const step = spd * 0.85 * dt;
        if (Math.abs(haz.def.x - haz.currentX) <= step) {
          haz.currentX = haz.def.x;
          haz.state = 'DORMANT';
        } else {
          haz.currentX += Math.sign(haz.def.x - haz.currentX) * step;
        }
      }
    } else if (haz.def.type === 'WALL_TRIDENT') {
      const targetX = haz.def.dashTargetX ?? haz.def.x;
      const trigX = haz.def.triggerX ?? haz.def.x;
      const spd = haz.def.dashSpeed ?? 290;
      const emergesLeftward = targetX < haz.def.x;
      if (haz.state === 'DORMANT') {
        haz.isLethalNow = false;
        haz.currentX = haz.def.x;
        haz.currentY = haz.def.y;
        if (
          (state.player.spawnGraceTimer ?? 0) <= 0 &&
          !haz.dashTriggered &&
          Math.abs(playerCy - hazCy) <= 68
        ) {
          const hit = emergesLeftward
            ? state.player.x >= trigX
            : state.player.x <= trigX;
          if (hit) {
            haz.dashTriggered = true;
            haz.state = 'ACTIVE';
            haz.timer = 0;
            haz.isLethalNow = true;
            events.push('trap_activate');
          }
        }
      } else if (haz.state === 'ACTIVE') {
        haz.isLethalNow = true;
        if (haz.timer <= 0) {
          const step = spd * dt;
          if (Math.abs(targetX - haz.currentX) <= step) {
            haz.currentX = targetX;
            haz.timer = 0.65;
          } else {
            haz.currentX += Math.sign(targetX - haz.currentX) * step;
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
        const step = spd * 0.68 * dt;
        if (Math.abs(haz.def.x - haz.currentX) <= step) {
          haz.currentX = haz.def.x;
          haz.state = 'DORMANT';
        } else {
          haz.currentX += Math.sign(haz.def.x - haz.currentX) * step;
        }
      }
    } else if (haz.def.type !== 'CHASING_SAW_BLADE') {
      haz.state = 'ACTIVE';
      haz.isLethalNow = true;
    }

    // Precision hitbox check: circular blade hitboxes for blade traps, AABB for spikes/walls/tridents
    let playerHitByHazard = false;
    if ((state.player.spawnGraceTimer ?? 0) <= 0 && haz.isLethalNow) {
      if (
        haz.def.type === 'SAW_GEAR' ||
        haz.def.type === 'CHASING_SAW_BLADE' ||
        haz.def.type === 'WALL_BLADE_EMERGE'
      ) {
        const bcx = haz.currentX + haz.def.w / 2;
        const bcy = haz.currentY + haz.def.h / 2;
        const bladeRadius = Math.min(haz.def.w, haz.def.h) * 0.41;
        const pLeft = state.player.x + 4;
        const pRight = state.player.x + state.player.w - 4;
        const pTop = state.player.y + 3;
        const pBottom = state.player.y + state.player.h - 3;
        const nearestX = Math.max(pLeft, Math.min(bcx, pRight));
        const nearestY = Math.max(pTop, Math.min(bcy, pBottom));
        const dx = bcx - nearestX;
        const dy = bcy - nearestY;
        playerHitByHazard = dx * dx + dy * dy <= bladeRadius * bladeRadius;
      } else {
        playerHitByHazard = aabbIntersects(
          state.player.x + 4,
          state.player.y + 3,
          state.player.w - 8,
          state.player.h - 5,
          haz.currentX + 3,
          haz.currentY + 3,
          Math.max(4, haz.def.w - 6),
          Math.max(4, haz.def.h - 4)
        );
      }
    }

    if (playerHitByHazard) {
      state.player.isDead = true;
      state.player.deathTimer = 0.25;
      state.player.deathReason =
        haz.def.type === 'POPUP_SPIKES'
          ? 'AMBUSHED BY HIDDEN FLOOR SPIKES!'
          : haz.def.type === 'FALLING_CEILING_SPIKE' ||
            haz.def.type === 'CEILING_SPIKES'
          ? 'CRUSHED BY DROPPING CEILING SPIKES!'
          : haz.def.type === 'CHASING_SPIKE_WALL'
          ? 'CRUSHED BY ADVANCING SPIKE WALL!'
          : haz.def.type === 'CHASING_SAW_BLADE'
          ? 'SHREDDED BY CHASING CUTTING BLADE!'
          : haz.def.type === 'WALL_BLADE_EMERGE'
          ? 'SHREDDED BY SURPRISE BLADE!'
          : haz.def.type === 'WALL_TRIDENT'
          ? 'IMPALED BY WALL TRIDENT!'
          : haz.def.type === 'SAW_GEAR'
          ? 'SHREDDED BY CUTTING BLADE!'
          : 'IMPALED ON CRIMSON SPIKES!';
      state.player.animState = 'death';
      state.player.vx = 0;
      state.player.vy = -135 * state.player.gravityDir;
      state.player.hitFlashTimer = 0.25;
      state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.65);
      state.statusBanner = state.player.deathReason;
      state.statusBannerTimer = 1.3;
      events.push('player_death');
      return { events, levelCompletedNow: false, levelFailedNow: false };
    }
  }

  // 14. Evaluate World Fragment Collectible
  if (state.level.fragment && !state.fragmentCollected) {
    const fx = state.level.fragment.x;
    const fy = state.level.fragment.y;
    if (
      aabbIntersects(
        state.player.x,
        state.player.y,
        state.player.w,
        state.player.h,
        fx - 10,
        fy - 10,
        20,
        20
      )
    ) {
      state.fragmentCollected = true;
      state.statusBanner = 'FRAGMENT COLLECTED!';
      state.statusBannerTimer = 1.1;
      events.push('fragment');
    }
  }

  // 15. Evaluate Switches & Moving Keys
  for (const sw of state.switches) {
    if (sw.def.type === 'MOVING_KEY' && !sw.activated && sw.def.patrolRangeX) {
      const spd = sw.def.patrolSpeed ?? 2.4;
      sw.currentX =
        sw.def.x + Math.sin(state.elapsedTime * spd) * sw.def.patrolRangeX;
    }

    if (sw.def.type === 'TIMED' && sw.activated && sw.timerRemaining > 0) {
      sw.timerRemaining -= dt;
      if (sw.timerRemaining <= 0) {
        sw.activated = false;
        state.doorState = 'LOCKED';
        state.statusBanner = 'TIMED SWITCH EXPIRED!';
        state.statusBannerTimer = 1.1;
      }
    }

    const playerHits = aabbIntersects(
      state.player.x,
      state.player.y,
      state.player.w,
      state.player.h,
      sw.currentX - 4,
      sw.currentY - 6,
      sw.def.w + 8,
      sw.def.h + 10
    );
    const echoHits =
      state.echoGhost.active &&
      aabbIntersects(
        state.echoGhost.x,
        state.echoGhost.y,
        state.echoGhost.w,
        state.echoGhost.h,
        sw.currentX - 4,
        sw.currentY - 6,
        sw.def.w + 8,
        sw.def.h + 10
      );

    const isTouched = playerHits || echoHits;

    if (sw.def.type === 'RELOCATING' && isTouched && !sw.hasRelocated) {
      sw.hasRelocated = true;
      sw.currentX = sw.def.relocateToX ?? sw.currentX + 90;
      sw.currentY = sw.def.relocateToY ?? sw.currentY;
      state.statusBanner = 'THE SWITCH DODGED!';
      state.statusBannerTimer = 1.2;
      events.push('switch_relocate');
      continue;
    }

    if (sw.def.type === 'RULE_FLIP') {
      if (isTouched && !sw.activated) {
        sw.activated = true;
        state.activeRuleVariant = state.activeRuleVariant === 'A' ? 'B' : 'A';
        if (state.level.alternateRuleCardText) {
          state.currentRuleText =
            state.activeRuleVariant === 'B'
              ? state.level.alternateRuleCardText
              : state.level.ruleCardText;
        }
        state.statusBanner = 'ROOM RULE CHANGED!';
        state.statusBannerTimer = 1.2;
        events.push('switch');
      }
      continue;
    }

    if (sw.def.type === 'TIMED') {
      if (isTouched && !sw.activated) {
        sw.activated = true;
        sw.timerRemaining = sw.def.timerDuration ?? 8.5;
        const activeIds = state.switches
          .filter((s) => s.activated)
          .map((s) => s.def.id);
        state.activeCheckpoint = {
          x: Math.max(20, Math.min(600, sw.currentX)),
          y: sw.currentY - state.player.h - 2,
          activatedSwitchIds: activeIds,
          fragmentCollected: state.fragmentCollected,
          anchorActive: state.anchorActive,
        };
        state.statusBanner = 'TIMED SWITCH — SPRINT TO THE DOOR!';
        state.statusBannerTimer = 1.2;
        events.push('switch');
      }
      continue;
    }

    if (sw.def.type === 'HOLD') {
      if (isTouched && !sw.activated) {
        sw.activated = true;
        events.push('switch');
      } else if (!isTouched && sw.activated) {
        sw.activated = false;
      }
    } else {
      if (isTouched && !sw.activated) {
        sw.activated = true;
        if (sw.def.countsForDoor) {
          const activeIds = state.switches
            .filter((s) => s.activated)
            .map((s) => s.def.id);
          state.activeCheckpoint = {
            x: Math.max(20, Math.min(600, sw.currentX)),
            y: sw.currentY - state.player.h - 2,
            activatedSwitchIds: activeIds,
            fragmentCollected: state.fragmentCollected,
            anchorActive: state.anchorActive,
          };
        }
        events.push('switch');
      }
    }
  }

  // 16. Update Exit Door Symbol Count & Door Unlock Transition
  const activeSymbolCount = state.switches.filter(
    (s) => s.def.countsForDoor && s.activated
  ).length;
  state.activatedSymbols = activeSymbolCount;

  if (
    state.activatedSymbols >= state.requiredSymbols &&
    state.doorState === 'LOCKED'
  ) {
    state.doorState = 'UNLOCKING';
    state.doorUnlockAnimTimer = 0.16;
    state.hitstopTimer = 0.025;
    state.cameraTrauma = Math.min(1, state.cameraTrauma + 0.25);
    state.statusBanner = 'EXIT DOOR OPEN!';
    state.statusBannerTimer = 1.4;
    events.push('door_unlock');
  }

  // 17. Check Player Entry Into Exit Door (complete only with both keys; otherwise death & restart)
  const door = state.level.door;
  const isDoorOpen =
    state.doorState === 'OPEN' || state.doorState === 'UNLOCKING';
  if (
    aabbIntersects(
      state.player.x,
      state.player.y,
      state.player.w,
      state.player.h,
      state.doorX + 2,
      state.doorY + 2,
      door.w - 4,
      door.h - 2
    )
  ) {
    if (isDoorOpen) {
      state.doorState = 'COMPLETED';
      state.player.vx = 0;
      state.player.vy = 0;
      state.player.animState = 'celebrate';
      state.completedAtMs = Math.round(state.elapsedTime * 1000);
      events.push('level_complete');
      return { events, levelCompletedNow: true };
    }
    state.player.isDead = true;
    state.player.deathTimer = 0.25;
    state.player.deathReason = 'DOOR LOCKED — NEED 2 KEYS!';
    state.player.animState = 'death';
    state.cameraTrauma = 0.7;
    events.push('player_death');
    return { events, levelCompletedNow: false, levelFailedNow: false };
  }

  return { events, levelCompletedNow: false };
}

/**
 * Built-in Physics Calibration Test Room (Part 3 Requirement)
 */
export function createPhysicsTestRoomDefinition(): LevelDefinition {
  return {
    id: 'level_physics_test',
    number: 0,
    worldId: 'world_01',
    title: 'Physics Calibration Chamber',
    mainMechanic: 'Jump Arc, Ledge Snap, Moving Platform Carry & Spike Hitbox',
    twistDescription: 'Dedicated QA calibration room verifying short jumps, full held jumps, wide gaps, narrow landings, moving platform carry, and spike forgiveness.',
    purpose: 'Verify all 14 jump and collision requirements.',
    ruleCardText: 'PHYSICS TEST ROOM',
    spawn: { x: 40, y: 278 },
    door: { x: 576, y: 262, w: 28, h: 38, requiredSymbols: 0, startsOpen: true },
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
      { id: 'moving_plat', x: 430, y: 244, w: 64, h: 14, moveAxis: 'x', moveRange: 28, moveSpeed: 2.0 },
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
