import {
  CharacterDefinition,
  CharacterId,
  DoorSequenceStepDef,
  LevelDefinition,
  WorldDefinition,
  WorldId,
} from './types';
import { RAW_LEVELS_DATA } from './levels20Data';

export const LOGICAL_WIDTH = 640;
export const LOGICAL_HEIGHT = 360;

export const CHARACTERS: readonly CharacterDefinition[] = [
  {
    id: 'char_niko',
    name: 'Niko',
    role: 'The Runner',
    personality: 'Quick, fearless, and always ready for a sudden floor trap',
    abilityName: 'Trap Sense',
    abilityDesc: 'Standard balanced surprise runner with crisp jump response.',
    unlockRequirementText: 'Unlocked from the start',
    primaryColor: '#18100A',
    secondaryColor: '#E63946',
    accentColor: '#38BDF8',
    outlineColor: '#E63946',
  },
  {
    id: 'char_pip',
    name: 'Pip',
    role: 'The Scout Bot',
    personality: 'Compact, analytical, and built to survive falling ceilings',
    abilityName: 'Hazard Scanner',
    abilityDesc: 'Robotic frame built for sudden wall blades and false paths.',
    unlockRequirementText: 'Unlocked from the start',
    primaryColor: '#F8FAFC',
    secondaryColor: '#94A3B8',
    accentColor: '#38BDF8',
    outlineColor: '#0F172A',
  },
  {
    id: 'char_mira',
    name: 'Mira',
    role: 'The Pathfinder',
    personality: 'Calm and observant inside rotating machine vaults',
    abilityName: 'Road Mapper',
    abilityDesc: 'Cloaked explorer who reads moving platforms and inverted rooms.',
    unlockRequirementText: 'Unlocked from the start',
    primaryColor: '#E53935',
    secondaryColor: '#7A2018',
    accentColor: '#FFF4D9',
    outlineColor: '#FACC15',
  },
  {
    id: 'char_bolt',
    name: 'Bolt',
    role: 'The Daredevil',
    personality: 'Energetic mechanic who sprints past advancing spike walls',
    abilityName: 'Gear Runner',
    abilityDesc: 'Built for high-speed escapes from following spikes and tridents.',
    unlockRequirementText: 'Unlocked from the start',
    primaryColor: '#22C55E',
    secondaryColor: '#EA580C',
    accentColor: '#F59E0B',
    outlineColor: '#FEF08A',
  },
  {
    id: 'char_echo',
    name: 'Phantom',
    role: 'Vault Conqueror',
    personality: 'Legend who survived the eight-chamber Final Lie in Level 20',
    abilityName: 'Vault Sovereign',
    abilityDesc: 'Radiant spectral runner built for precision escapes.',
    unlockRequirementText: 'Unlocked from the start',
    primaryColor: '#E0F2FE',
    secondaryColor: '#38BDF8',
    accentColor: '#FACC15',
    outlineColor: '#7DD3FC',
  },
];

interface RawDataShape {
  worlds: Array<{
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
      tilePrimary: string;
      tileBorder: string;
      accent: string;
      capTop?: string;
    };
  }>;
  levels: Array<Record<string, unknown>>;
}

const rawData = RAW_LEVELS_DATA as unknown as RawDataShape;

export const WORLDS: readonly WorldDefinition[] = rawData.worlds.map((w) => ({
  id: w.id,
  number: w.number,
  title: w.title,
  subtitle: w.subtitle,
  themeDesc: w.themeDesc,
  coreMechanicFocus: w.coreMechanicFocus,
  levelIds: [...w.levelIds],
  palette: {
    bgTop: w.palette.bgTop,
    bgBottom: w.palette.bgBottom,
    gridLine: 'rgba(35, 21, 12, 0.08)',
    tilePrimary: w.palette.tilePrimary,
    tileHighlight: w.palette.capTop ?? '#352013',
    tileBorder: w.palette.tileBorder,
    accent: w.palette.accent,
    capTop: w.palette.capTop ?? '#352013',
    distortedBgTop: w.palette.bgTop,
    distortedBgBottom: w.palette.bgBottom,
    distortedAccent: '#E53935',
  },
}));

function buildNormalizedDoorSequence(rawLevel: Record<string, unknown>): DoorSequenceStepDef[] {
  const rawDoor = (rawLevel.door as Record<string, unknown>) ?? {};
  const fallbackX = typeof rawDoor.x === 'number' ? rawDoor.x : 560;
  const fallbackY = typeof rawDoor.y === 'number' ? rawDoor.y : 160;
  const fallbackW = typeof rawDoor.w === 'number' ? rawDoor.w : 28;
  const fallbackH = typeof rawDoor.h === 'number' ? rawDoor.h : 38;

  const rawSeq = Array.isArray(rawLevel.doorSequence)
    ? (rawLevel.doorSequence as Array<Record<string, unknown>>)
    : [];

  if (rawSeq.length === 0) {
    return [
      {
        id: 'door_main',
        x: fallbackX,
        y: fallbackY,
        w: fallbackW,
        h: fallbackH,
        isGenuine: true,
        appearTrigger: 'IMMEDIATE',
        fakeBehavior: 'VANISH_ADVANCE',
        triggerRadius: 26,
        dodgesOnceTo: rawDoor.dodgesOnceTo as { x: number; y: number } | undefined,
        dodgeTriggerDistance: rawDoor.dodgeTriggerDistance as number | undefined,
        dodgeSpeed: rawDoor.dodgeSpeed as number | undefined,
      },
    ];
  }

  return rawSeq.map((step, idx) => {
    const isLast = idx === rawSeq.length - 1;
    const triggerRaw = typeof step.appearTrigger === 'string' ? step.appearTrigger : 'IMMEDIATE';
    const validTrigger: DoorSequenceStepDef['appearTrigger'] =
      triggerRaw === 'X_THRESHOLD' ||
      triggerRaw === 'ENTER_REGION' ||
      triggerRaw === 'LAND_PLATFORM' ||
      triggerRaw === 'AFTER_TRAP' ||
      triggerRaw === 'TIME_ELAPSED'
        ? triggerRaw
        : 'IMMEDIATE';

    const cloned: DoorSequenceStepDef = {
      id: typeof step.id === 'string' ? step.id : `door_step_${idx}`,
      x: typeof step.x === 'number' ? step.x : fallbackX,
      y: typeof step.y === 'number' ? step.y : fallbackY,
      w: typeof step.w === 'number' ? step.w : fallbackW,
      h: typeof step.h === 'number' ? step.h : fallbackH,
      // Strict sequential door invariant: only the final door in the sequence is genuine
      isGenuine: isLast,
      appearTrigger: validTrigger,
      appearX: typeof step.appearX === 'number' ? step.appearX : undefined,
      appearRect: step.appearRect as DoorSequenceStepDef['appearRect'],
      appearOnLandPlatformId:
        typeof step.appearOnLandPlatformId === 'string' ? step.appearOnLandPlatformId : undefined,
      appearAfterTrapId:
        typeof step.appearAfterTrapId === 'string' ? step.appearAfterTrapId : undefined,
      appearAtTime: typeof step.appearAtTime === 'number' ? step.appearAtTime : undefined,
      fakeBehavior:
        step.fakeBehavior === 'TRAP_ADVANCE'
          ? 'TRAP_ADVANCE'
          : step.fakeBehavior === 'VANISH_ADVANCE'
          ? 'VANISH_ADVANCE'
          : ('LETHAL' as DoorSequenceStepDef['fakeBehavior']),
      triggerRadius: typeof step.triggerRadius === 'number' ? step.triggerRadius : 26,
      linkedTrapId: typeof step.linkedTrapId === 'string' ? step.linkedTrapId : undefined,
      dodgesOnceTo: step.dodgesOnceTo as { x: number; y: number } | undefined,
      dodgeTriggerDistance:
        typeof step.dodgeTriggerDistance === 'number' ? step.dodgeTriggerDistance : undefined,
      dodgeSpeed: typeof step.dodgeSpeed === 'number' ? step.dodgeSpeed : undefined,
    };
    return cloned;
  });
}

export const LEVELS: readonly LevelDefinition[] = rawData.levels.map((raw) => {
  const doorSequence = buildNormalizedDoorSequence(raw);
  const finalDoor = doorSequence[doorSequence.length - 1];
  const rawDoor = (raw.door as Record<string, unknown>) ?? {};
  const rawFakeDoors = Array.isArray(raw.fakeDoors)
    ? (raw.fakeDoors as LevelDefinition['fakeDoors'])
    : [];

  return {
    ...(raw as unknown as Omit<
      LevelDefinition,
      'door' | 'doorSequence' | 'switches' | 'fakeDoors' | 'roomWidth' | 'roomHeight' | 'bossConfig'
    >),
    roomWidth: typeof raw.roomWidth === 'number' ? Math.max(LOGICAL_WIDTH, raw.roomWidth) : LOGICAL_WIDTH,
    roomHeight: typeof raw.roomHeight === 'number' ? raw.roomHeight : LOGICAL_HEIGHT,
    door: {
      x: typeof rawDoor.x === 'number' ? rawDoor.x : finalDoor.x,
      y: typeof rawDoor.y === 'number' ? rawDoor.y : finalDoor.y,
      w: typeof rawDoor.w === 'number' ? rawDoor.w : finalDoor.w,
      h: typeof rawDoor.h === 'number' ? rawDoor.h : finalDoor.h,
      requiredSymbols: 0,
      startsOpen: true,
      dodgesOnceTo: (rawDoor.dodgesOnceTo ?? finalDoor.dodgesOnceTo) as
        | { x: number; y: number }
        | undefined,
      dodgeTriggerDistance:
        (rawDoor.dodgeTriggerDistance as number | undefined) ?? finalDoor.dodgeTriggerDistance,
      dodgeSpeed: (rawDoor.dodgeSpeed as number | undefined) ?? finalDoor.dodgeSpeed,
    },
    doorSequence,
    switches: [],
    fakeDoors: rawFakeDoors,
    bossConfig: undefined,
  };
});

export function getWorldById(id: WorldId): WorldDefinition {
  return WORLDS.find((w) => w.id === id) ?? WORLDS[0];
}

export function getLevelById(id: string): LevelDefinition {
  return LEVELS.find((l) => l.id === id) ?? LEVELS[0];
}

export function getCharacterById(id: CharacterId): CharacterDefinition {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}
