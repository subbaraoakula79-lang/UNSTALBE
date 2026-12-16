export type WorldId =
  | 'world_01'
  | 'world_02'
  | 'world_03'
  | 'world_04';

export type CharacterId = 'char_niko' | 'char_pip' | 'char_mira' | 'char_bolt' | 'char_echo';

export type RealityState = 'NORMAL' | 'DISTORTED';

export type DoorState = 'LOCKED' | 'UNLOCKING' | 'OPEN' | 'COMPLETED';

export type EchoMode = 'IDLE' | 'RECORDING' | 'REPLAYING';

export type TouchButtonShape = 'circle' | 'rounded_square' | 'pill';

export type TouchButtonSizePreset = 'small' | 'medium' | 'large' | 'custom';

export type TouchControlLayout = 'standard' | 'left_handed' | 'right_handed' | 'custom';

export type TouchButtonId = 'left' | 'right' | 'jump';

export interface TouchButtonConfig {
  pos: [number, number];
  size_preset: TouchButtonSizePreset;
  scale: number;
  shape: TouchButtonShape;
  opacity: number;
}

export type TouchControlsMap = Record<TouchButtonId, TouchButtonConfig>;

export interface GameSettings {
  music_volume: number;
  sfx_volume: number;
  vibration_enabled: boolean;
  reduced_motion: boolean;
  touch_controls_visible: boolean;
  control_layout: TouchControlLayout;
  button_size: TouchButtonSizePreset;
  control_scale: number;
  button_opacity: number;
  swap_controls: boolean;
  controls: TouchControlsMap;
  dash_fx_color: string;
  jump_fx_color: string;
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

export type SaveDataV3 = SaveDataV1;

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
    capTop?: string;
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
  | 'INVISIBLE_CLUE'
  | 'FAKE_WALL'
  | 'DISAPPEARING_CEILING';

export type SurfaceModifier = 'NORMAL' | 'ICE_SLIPPERY' | 'BOUNCE_PAD' | 'STICKY_SLOW' | 'SPEED_BOOST';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  visibility?: PlatformVisibility;
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  reverseOnChaos?: boolean;
  controlledBySwitchId?: string;
  chaosTargetX?: number;
  chaosTargetY?: number;
  triggerX?: number;
  triggerDistance?: number;
  triggerRect?: { x: number; y: number; w: number; h: number };
  triggerOnLandPlatformId?: string;
  chainAfterTrapId?: string;
  crumbleAfterTouch?: boolean;
  crumbleDelay?: number;
  fallOnTouch?: boolean;
  fallProximityX?: number;
  crushProximityX?: number;
  crushTargetY?: number;
  crushSpeed?: number;
  surfaceType?: SurfaceModifier;
  bounceMultiplier?: number;
  becomesDangerousOnTouch?: boolean;
  triggerOnSwitchCount?: number;
  triggerOnDoorOpen?: boolean;
  appearOnChaosOnly?: boolean;
}

export interface SwitchDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  type: 'LATCH' | 'HOLD' | 'RELOCATING' | 'TIMED' | 'RULE_FLIP' | 'MOVING_KEY' | 'FAKE_COIN_TRAP';
  relocateToX?: number;
  relocateToY?: number;
  timerDuration?: number;
  patrolRangeX?: number;
  patrolSpeed?: number;
  countsForDoor: boolean;
}

export interface GravityZoneDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  direction: 1 | -1;
  gravityMultiplier?: number;
  reverseControls?: boolean;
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

export type BladeBehaviorMode =
  | 'WALL_EMERGE'
  | 'VERTICAL_WALL_EMERGE'
  | 'TRIGGER_ACTIVATE'
  | 'TIMED_SURGE'
  | 'PATROL_HORIZONTAL'
  | 'PATROL_VERTICAL'
  | 'STATIONARY_SPIN';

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
    | 'FOLLOWING_SPIKES'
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
  triggerX?: number;
  triggerBandX?: [number, number];
  triggerBandY?: [number, number];
  triggerRect?: { x: number; y: number; w: number; h: number };
  triggerOnLandPlatformId?: string;
  triggerAtTime?: number;
  activationDelay?: number;
  chainAfterTrapId?: string;
  triggerBehind?: boolean;
  dashTargetX?: number;
  dashTargetY?: number;
  dashSpeed?: number;
  holdDuration?: number;
  retractSpeed?: number;
  retractMultiplier?: number;
  returnSpeed?: number;
  retractAfterHold?: boolean;
  tridentAxis?: 'HORIZONTAL' | 'VERTICAL';
  bladeMode?: BladeBehaviorMode;
  spinDir?: 1 | -1;
  spinSpeed?: number;
  chaseMode?: 'RAIL_X' | 'HOMING';
  chaseMinX?: number;
  chaseMaxX?: number;
  chaseSpeed?: number;
  chaseAccel?: number;
  followSpeed?: number;
  followMinX?: number;
  followMaxX?: number;
  followMaxDistance?: number;
  followPattern?: FollowingSpikePattern;
  patternPool?: ResolvedFollowingSpikePattern[];
  patternSeed?: number;
  sweepSpeed?: number;
  retractAfterSweep?: boolean;
  predictiveFollow?: boolean;
  predictiveLead?: number;
  spawnAheadOfPlayer?: boolean;
  aheadGapPx?: number;
  aheadMinX?: number;
  aheadMaxX?: number;
  isFakeDecoy?: boolean;
  hiddenUntilTrigger?: boolean;
  telegraphDuration?: number;
  activeDuration?: number;
  moveAxis?: 'x' | 'y';
  moveRange?: number;
  moveSpeed?: number;
  movePhase?: number;
  phaseOffset?: number;
  endpointPause?: number;
  cycleWait?: number;
  cyclePhase?: number;
  initialDelay?: number;
  fallSpeed?: number;
  slotWall?: 'LEFT' | 'RIGHT' | 'TOP' | 'BOTTOM' | 'TOP_OR_BOTTOM';
  slotCoord?: number;
  direction?: 'R' | 'L' | 'B' | 'T';
  triggerOnSwitchCount?: number;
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
  lethalOnTouch?: boolean;
  startsVisible?: boolean;
  appearX?: number;
  appearAtDeceptionTime?: number;
  moveSpeed?: number;
}

export interface DoorDeceptionTimedMoveDef {
  atTime: number;
  targetX?: number;
  targetY?: number;
  speed?: number;
  swapWithFakeId?: string;
  leaveFakeAtOldPos?: boolean;
}

export interface DoorDeceptionApproachMoveDef {
  triggerRect?: { x: number; y: number; w: number; h: number };
  triggerX?: number;
  triggerDistance?: number;
  targetX: number;
  targetY: number;
  speed?: number;
  leaveFakeAtOldPos?: boolean;
}

export interface DoorDeceptionDef {
  zoneRect?: { x: number; y: number; w: number; h: number };
  durationSec?: number;
  timedMoves?: DoorDeceptionTimedMoveDef[];
  approachMoves?: DoorDeceptionApproachMoveDef[];
}

export interface DoorSequenceStepDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  isGenuine: boolean;
  appearTrigger: 'IMMEDIATE' | 'X_THRESHOLD' | 'ENTER_REGION' | 'LAND_PLATFORM' | 'AFTER_TRAP' | 'TIME_ELAPSED';
  appearX?: number;
  appearRect?: { x: number; y: number; w: number; h: number };
  appearOnLandPlatformId?: string;
  appearAfterTrapId?: string;
  appearAtTime?: number;
  fakeBehavior?: 'VANISH_ADVANCE' | 'TRAP_ADVANCE' | 'LETHAL';
  triggerRadius?: number;
  linkedTrapId?: string;
  dodgesOnceTo?: { x: number; y: number };
  dodgeTriggerDistance?: number;
  dodgeSpeed?: number;
}

export interface CheckpointDef {
  id: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  spawnX: number;
  spawnY: number;
  bossPhase?: number;
  label?: string;
}

export interface RotationEventDef {
  id: string;
  triggerType: 'X_THRESHOLD' | 'ENTER_REGION' | 'TIME_ELAPSED' | 'LAND_PLATFORM';
  threshold?: number;
  triggerRect?: { x: number; y: number; w: number; h: number };
  platformId?: string;
  targetDeg: 0 | 90 | 180 | 270;
  speedDeg?: number;
  bannerText?: string;
}

export interface BossConfigDef {
  name: string;
  startX: number;
  endX: number;
  phases: Array<{
    phase: number;
    minX: number;
    maxX: number;
    label: string;
    coreColor?: string;
  }>;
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
  roomWidth?: number;
  roomHeight?: number;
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
    dodgeSpeed?: number;
  };
  doorSequence?: DoorSequenceStepDef[];
  doorDeception?: DoorDeceptionDef;
  fakeDoors?: FakeDoorDef[];
  teleportPads?: TeleportPadDef[];
  checkpoints?: CheckpointDef[];
  rotationEvents?: RotationEventDef[];
  bossConfig?: BossConfigDef;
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
  baseX: number;
  baseY: number;
  state: 'DORMANT' | 'TELEGRAPHING' | 'ACTIVE' | 'COOLDOWN' | 'DELAY';
  timer: number;
  isLethalNow: boolean;
  fallVy: number;
  dashTriggered: boolean;
  vx?: number;
  vy?: number;
  spinAngle?: number;
  // Wall trident + multi-mode blade runtime state
  tridentState: 'DORMANT' | 'DELAY' | 'THRUSTING' | 'HOLDING' | 'RETRACTING' | 'DONE';
  tridentTimer: number;
  tridentAxis: 'HORIZONTAL' | 'VERTICAL';
  tridentDirection: 1 | -1;
  tridentTotalSpan: number;
  bladeMode: BladeBehaviorMode;
  bladeState: 'DORMANT' | 'DELAY' | 'EMERGE' | 'HOLD' | 'RETRACT' | 'ACTIVE' | 'DONE';
  bladeTimer: number;
  bladePauseTimer: number;
  bladePhase: number;
  bladeSpinDir: 1 | -1;
  bladeSpinSpeed: number;
  bladePatrolDir: 1 | -1;
  bladeActivatedOnce: boolean;
  bladeAnchorX: number;
  bladeAnchorY: number;
  bladeTargetX: number;
  bladeTargetY: number;
  bladeRetractProgress: number;
  followActive?: boolean;
  followDir?: -1 | 0 | 1;
  followPattern?: ResolvedFollowingSpikePattern;
  followPhase?: 'DORMANT' | 'EMERGING' | 'ACTIVE' | 'RETRACTING' | 'DONE';
  emergeProgress?: number;
  activeAge?: number;
  sweepCompleted?: boolean;
  isFakeDecoy?: boolean;
  landedFloor?: boolean;
}

export type ResolvedFollowingSpikePattern =
  | 'BEHIND_PLAYER'
  | 'SWEEP_RTL'
  | 'SWEEP_LTR';

export type FollowingSpikePattern =
  | ResolvedFollowingSpikePattern
  | 'SEEDED_MIX';

export interface RuntimeFakeDoorState {
  def: FakeDoorDef;
  currentX: number;
  currentY: number;
  targetX: number;
  targetY: number;
  visible: boolean;
  moveSpeed: number;
  triggered: boolean;
}

export type DoorSequenceRuntimeState =
  | 'HIDDEN'
  | 'APPEARING'
  | 'VISIBLE'
  | 'VANISHING'
  | 'ENTERING'
  | 'DONE';

export interface RuntimeDoorSequenceStepState {
  def: DoorSequenceStepDef;
  state: DoorSequenceRuntimeState;
  animAlpha: number;
  openAmount: number;
  stateTimer: number;
  currentX: number;
  currentY: number;
  targetX: number;
  targetY: number;
  moveSpeed?: number;
  hasDodged: boolean;
}

export type DoorEntryPhase = '' | 'OPENING' | 'ENTERING' | 'CLOSING' | 'COMPLETE';

export interface EchoFrame {
  x: number;
  y: number;
  facing: 1 | -1;
  gravityDir: 1 | -1;
}

export interface RoomRuntimeState {
  level: LevelDefinition;
  roomWidth: number;
  roomHeight: number;
  cameraX: number;
  cameraY: number;
  roomRotationDeg: 0 | 90 | 180 | 270;
  visualRotationDeg: number;
  triggeredRotationIds: string[];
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
    id: string;
    x: number;
    y: number;
    spawnX: number;
    spawnY: number;
    bossPhase?: number;
    activatedSwitchIds: string[];
    fragmentCollected: boolean;
    anchorActive: boolean;
  };
  activatedCheckpointIds: string[];
  bossState?: {
    active: boolean;
    defeated: boolean;
    name: string;
    phase: number;
    maxPhases: number;
    x: number;
    y: number;
    pulseTimer: number;
    label: string;
    coreColor: string;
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
  doorSequence: RuntimeDoorSequenceStepState[];
  doorSequenceIndex: number;
  doorAnimAlpha: number;
  doorOpenAmount: number;
  doorEntryPhase: DoorEntryPhase;
  doorEntryTimer: number;
  doorEntryStartPos: { x: number; y: number };
  doorEntryTargetPos: { x: number; y: number };
  playerVisualScale: number;
  playerVisualAlpha: number;
  fakeDoors: RuntimeFakeDoorState[];
  doorDeceptionStarted?: boolean;
  doorDeceptionTimer?: number;
  doorTimedMovesDone?: number[];
  doorApproachMovesDone?: number[];
  doorMoveSpeed?: number;
  activatedSymbols: number;
  requiredSymbols: number;
  landedPlatformIds: string[];
  completedTrapIds: string[];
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
  doorPopTimer?: number;
  spikeSparkTimer?: number;
  preLandSvy?: number;
  statusBanner: string | null;
  statusBannerTimer: number;
  completedAtMs: number | null;
  attemptCount: number;
  shadowTrail?: Array<{ t: number; x: number; y: number; facing: 1 | -1 }>;
}
