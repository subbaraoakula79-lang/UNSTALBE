export type WorldId =
  | 'world_01'
  | 'world_02'
  | 'world_03'
  | 'world_04'
  | 'world_05'
  | 'world_06'
  | 'world_07'
  | 'world_08'
  | 'world_09'
  | 'world_10';

export type CharacterId = 'char_niko' | 'char_pip' | 'char_mira' | 'char_bolt' | 'char_echo';

export type RealityState = 'NORMAL' | 'DISTORTED';

export type DoorState = 'LOCKED' | 'UNLOCKING' | 'OPEN' | 'COMPLETED';

export type EchoMode = 'IDLE' | 'RECORDING' | 'REPLAYING';

export interface GameSettings {
  music_volume: number;
  sfx_volume: number;
  vibration_enabled: boolean;
  reduced_motion: boolean;
  control_scale: number;
  swap_controls: boolean;
}

export interface SaveDataV1 {
  save_version: number;
  completed_level_ids: string[];
  unlocked_level_ids: string[];
  selected_character_id: CharacterId;
  unlocked_character_ids: CharacterId[];
  world_fragments: number;
  collected_fragment_levels: string[];
  best_times_ms: Record<string, number>;
  settings: GameSettings;
}

export interface CharacterDefinition {
  id: CharacterId;
  name: string;
  role: string;
  personality: string;
  abilityName: string;
  abilityDesc: string;
  unlockRequirementText: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  outlineColor: string;
}

export interface WorldDefinition {
  id: WorldId;
  number: number;
  title: string;
  subtitle: string;
  themeDesc: string;
  coreMechanicFocus: string;
  levelIds: string[];
  palette: {
    bgTop: string;
    bgBottom: string;
    gridLine: string;
    tilePrimary: string;
    tileHighlight: string;
    tileBorder: string;
    accent: string;
    distortedBgTop: string;
    distortedBgBottom: string;
    distortedAccent: string;
  };
}

export type PlatformVisibility =
  | 'ALWAYS'
  | 'NORMAL_ONLY'
  | 'DISTORTED_ONLY'
  | 'BRIDGE_WHEN_ANCHORED'
  | 'RULE_A_SOLID'
  | 'RULE_B_SOLID'
  | 'CHAOS_SHIFTED'
  | 'DECOY_FAKE'
  | 'APPEAR_ON_TRIGGER'
  | 'INVISIBLE_CLUE';

export type SurfaceModifier = 'NORMAL' | 'ICE_SLIPPERY' | 'BOUNCE_PAD' | 'STICKY_SLOW' | 'SPEED_BOOST';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  visibility?: PlatformVisibility;
  /** Optional moving platform path */
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  /** If true, reverses movement direction when player approaches or chaos triggers */
  reverseOnChaos?: boolean;
  /** If true, switch polarity inverts movement or position */
  controlledBySwitchId?: string;
  /** If true, shifts position when a chaos event triggers OR when player crosses triggerX */
  chaosTargetX?: number;
  chaosTargetY?: number;
  /** Level Devil signature: individual X threshold where this specific floor section suddenly opens/shifts/drops! */
  triggerX?: number;
  /** If true, telegraphs and crumbles rapidly after player stands on it */
  crumbleAfterTouch?: boolean;
  /** Custom crumble delay in seconds (defaults to 0.24s for snappy Level Devil feel) */
  crumbleDelay?: number;
  /** If true, drops downward like a falling floor/bridge when player steps near or on it */
  fallOnTouch?: boolean;
  /** Level Devil signature: drops downward when player reaches proximity X even before stepping on it */
  fallProximityX?: number;
  /** Level Devil signature: heavy ceiling slab slams downward to crush the player when crossing crushProximityX */
  crushProximityX?: number;
  crushTargetY?: number;
  crushSpeed?: number;
  /** Surface physics twist: ice, bounce pad, sticky, speed boost */
  surfaceType?: SurfaceModifier;
  /** Bounce impulse multiplier if surfaceType === 'BOUNCE_PAD' */
  bounceMultiplier?: number;
  /** If true, platform sprouts lethal spikes after a short delay when landed on */
  becomesDangerousOnTouch?: boolean;
  /** Unpredictable twist: triggers platform shift/drop when player activates N switches */
  triggerOnSwitchCount?: number;
  /** Unpredictable twist: triggers platform shift/drop the moment the exit door unlocks */
  triggerOnDoorOpen?: boolean;
}

export interface SwitchDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'LATCH' | 'HOLD' | 'RELOCATING' | 'TIMED' | 'RULE_FLIP' | 'MOVING_KEY' | 'FAKE_COIN_TRAP';
  /** For RELOCATING switch: where it moves first time approached */
  relocateToX?: number;
  relocateToY?: number;
  /** For TIMED switch: duration in seconds it remains active */
  timerDuration?: number;
  /** For MOVING_KEY: horizontal patrol range */
  patrolRangeX?: number;
  patrolSpeed?: number;
  /** Whether this switch counts as one of the door unlock symbols */
  countsForDoor: boolean;
}

export interface GravityZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  direction: 1 | -1; // -1 = ceiling gravity, 1 = normal floor gravity
  gravityMultiplier?: number; // e.g. 0.55 for low gravity, 1.45 for high gravity
  reverseControls?: boolean; // if true, reverses left/right controls while inside zone
}

export interface TeleportPadDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  targetX: number;
  targetY: number;
  isFakeTrap?: boolean;
  fakeRelocateTargetX?: number;
  fakeRelocateTargetY?: number;
  color?: string;
}

export interface HazardDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type?:
    | 'STATIC_SPIKES'
    | 'CEILING_SPIKES'
    | 'POPUP_SPIKES'
    | 'FALLING_CEILING_SPIKE'
    | 'MOVING_SPIKES'
    | 'RETRACTING_SPIKES'
    | 'SAW_GEAR'
    | 'CHASING_SAW_BLADE'
    | 'WALL_BLADE_EMERGE'
    | 'WALL_TRIDENT'
    | 'LASER_PULSE'
    | 'CHASING_SPIKE_WALL';
  visibility?: 'ALWAYS' | 'NORMAL_ONLY' | 'DISTORTED_ONLY';
  triggerDistance?: number;
  /** Level Devil signature: X coordinate that triggers a dashing spike cluster, chasing wall, or chasing blade */
  triggerX?: number;
  /** Target X for a spike cluster or chasing blade rail */
  dashTargetX?: number;
  dashSpeed?: number;
  /** Chasing cutting blade mode: 'RAIL_X' hunts along a horizontal rail, 'HOMING' steers freely toward player */
  chaseMode?: 'RAIL_X' | 'HOMING';
  /** Optional rail clamp bounds for RAIL_X chasing blades */
  chaseMinX?: number;
  chaseMaxX?: number;
  /** Optional max speed for chasing cutting blades (px/sec) */
  chaseSpeed?: number;
  /** Optional acceleration for chasing cutting blades (px/sec^2) */
  chaseAccel?: number;
  /** If true, blade starts hidden inside a recessed slot until triggered */
  hiddenUntilTrigger?: boolean;
  telegraphDuration?: number;
  activeDuration?: number;
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  fallSpeed?: number;
  /** Unpredictable twist: trigger hazard dash/ambush once N switches are activated */
  triggerOnSwitchCount?: number;
  /** Unpredictable twist: trigger hazard dash/ambush the instant the exit door unlocks */
  triggerOnDoorOpen?: boolean;
}

export interface ChaosEventDef {
  id: string;
  triggerType: 'X_THRESHOLD' | 'IDLE_WAIT' | 'JUMP_COUNT' | 'DOOR_UNLOCKED' | 'MIDPOINT_RULE' | 'NEAR_DOOR';
  threshold: number;
  warningText: string;
  effectType:
    | 'SHIFT_PLATFORMS'
    | 'FLIP_RULE_CARD'
    | 'SPAWN_SAFETY_BRIDGE'
    | 'REVEAL_TRUE_EXIT'
    | 'REVERSE_CONTROLS_TEMPORARY'
    | 'LOW_GRAVITY_PULSE'
    | 'HIGH_GRAVITY_PULSE'
    | 'DROP_CEILING_HAZARD';
}

export interface FakeDoorDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vanishMessage?: string;
  /** If true, touching the fake door kills the player like a Level Devil troll door */
  lethalOnTouch?: boolean;
}

export interface LevelDefinition {
  id: string;
  number: number;
  worldId: WorldId;
  title: string;
  mainMechanic: string;
  twistDescription: string;
  purpose: string;
  ruleCardText: string;
  alternateRuleCardText?: string;
  spawn: { x: number; y: number };
  door: {
    x: number;
    y: number;
    w: number;
    h: number;
    requiredSymbols: number;
    startsOpen?: boolean;
    inverted?: boolean;
    dodgesOnceTo?: { x: number; y: number };
    dodgeTriggerDistance?: number;
    /** Level Devil twist: door slides rapidly instead of teleporting so player sees it run away! */
    dodgeSpeed?: number;
  };
  fakeDoors?: FakeDoorDef[];
  teleportPads?: TeleportPadDef[];
  fragment?: { x: number; y: number };
  anchorTile?: { x: number; y: number; w: number; h: number };
  realityFlipEnabled: boolean;
  echoEnabled: boolean;
  screenWrapEnabled?: boolean;
  flappyJumpMode?: boolean;
  platforms: PlatformDef[];
  switches: SwitchDef[];
  gravityZones: GravityZoneDef[];
  hazards: HazardDef[];
  chaosEvents: ChaosEventDef[];
}

export interface RuntimeSwitchState {
  def: SwitchDef;
  currentX: number;
  currentY: number;
  activated: boolean;
  hasRelocated: boolean;
  timerRemaining: number;
}

export interface RuntimePlatformState {
  def: PlatformDef;
  currentX: number;
  currentY: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  isSolid: boolean;
  crumbleState: 'STABLE' | 'SHAKING' | 'CRUMBLED';
  crumbleTimer: number;
  fallVelocityY: number;
  dangerTimer: number;
  dangerActiveTimer?: number;
  isDangerousNow: boolean;
  localTriggered: boolean;
  crushTriggered: boolean;
  crushPhase?: 'IDLE' | 'SLAMMING' | 'HOLDING' | 'RETRACTING' | 'COOLDOWN';
  crushTimer?: number;
}

export interface RuntimeHazardState {
  def: HazardDef;
  currentX: number;
  currentY: number;
  state: 'DORMANT' | 'TELEGRAPHING' | 'ACTIVE' | 'COOLDOWN';
  timer: number;
  isLethalNow: boolean;
  fallVy: number;
  dashTriggered: boolean;
  vx?: number;
  vy?: number;
  spinAngle?: number;
}

export interface RuntimeFakeDoorState {
  def: FakeDoorDef;
  triggered: boolean;
}

export interface EchoFrame {
  x: number;
  y: number;
  facing: 1 | -1;
  gravityDir: 1 | -1;
}

export interface RoomRuntimeState {
  level: LevelDefinition;
  player: {
    x: number;
    y: number;
    w: number;
    h: number;
    vx: number;
    vy: number;
    facing: 1 | -1;
    onGround: boolean;
    gravityDir: 1 | -1;
    gravityScale: number;
    controlsReversed: boolean;
    controlsReverseTimer: number;
    surfaceModifier: SurfaceModifier;
    coyoteTimer: number;
    jumpBufferTimer: number;
    jumpAirTimer: number;
    teleportCooldown: number;
    scaleX: number;
    scaleY: number;
    animState: 'idle' | 'run' | 'jump' | 'fall' | 'land' | 'death' | 'celebrate';
    distanceWalked: number;
    jumpCount: number;
    idleTimer: number;
    abilityPulseTimer: number;
    hitFlashTimer: number;
    isDead: boolean;
    deathTimer: number;
    deathReason: string | null;
    spawnGraceTimer?: number;
    bounceAirLockTimer?: number;
  };
  activeCheckpoint?: {
    x: number;
    y: number;
    activatedSwitchIds: string[];
    fragmentCollected: boolean;
    anchorActive: boolean;
  };
  realityState: RealityState;
  realityCooldown: number;
  activeRuleVariant: 'A' | 'B';
  currentRuleText: string;
  doorState: DoorState;
  doorX: number;
  doorY: number;
  targetDoorX: number;
  targetDoorY: number;
  doorHasDodged: boolean;
  doorUnlockAnimTimer: number;
  fakeDoors: RuntimeFakeDoorState[];
  activatedSymbols: number;
  requiredSymbols: number;
  platforms: RuntimePlatformState[];
  switches: RuntimeSwitchState[];
  hazards: RuntimeHazardState[];
  anchorActive: boolean;
  fragmentCollected: boolean;
  echoMode: EchoMode;
  echoFrames: EchoFrame[];
  echoPlaybackIdx: number;
  echoGhost: {
    active: boolean;
    x: number;
    y: number;
    w: number;
    h: number;
    facing: 1 | -1;
    gravityDir: 1 | -1;
  };
  triggeredChaosIds: string[];
  activeWarning: {
    eventId: string;
    text: string;
    timer: number;
    effectType: ChaosEventDef['effectType'];
  } | null;
  chaosShifted: boolean;
  elapsedTime: number;
  hitstopTimer: number;
  cameraTrauma: number;
  statusBanner: string | null;
  statusBannerTimer: number;
  completedAtMs: number | null;
  attemptCount: number;
}
