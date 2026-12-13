import {
  CharacterId,
  GameSettings,
  SaveDataV1,
  TouchButtonConfig,
  TouchButtonId,
  TouchButtonShape,
  TouchButtonSizePreset,
  TouchControlLayout,
  TouchControlsMap,
  WorldId,
} from './types';

export const SAVE_VERSION = 3;
export const PRIMARY_STORAGE_KEY = 'unstable_save_v3';
export const BACKUP_STORAGE_KEY = 'unstable_save_v3_backup';
export const TEMP_STORAGE_KEY = 'unstable_save_v3_tmp';

export const TOTAL_LEVELS = 20;
export const LEVELS_PER_WORLD = 5;
export const TOTAL_WORLDS = 4;

export const VALID_BUTTON_SHAPES: readonly TouchButtonShape[] = [
  'circle',
  'rounded_square',
  'pill',
];

export const VALID_BUTTON_SIZES: readonly TouchButtonSizePreset[] = [
  'small',
  'medium',
  'large',
  'custom',
];

export const VALID_CONTROL_LAYOUTS: readonly TouchControlLayout[] = [
  'standard',
  'left_handed',
  'right_handed',
  'custom',
];

export const BUTTON_MIN_SCALE = 0.72;
export const BUTTON_MAX_SCALE = 1.45;
export const BUTTON_MIN_OPACITY = 0.3;
export const BUTTON_MAX_OPACITY = 1.0;
export const POS_MIN_X = 0.04;
export const POS_MAX_X = 0.96;
export const POS_MIN_Y = 0.16;
export const POS_MAX_Y = 0.95;

export const VALID_LEVEL_IDS: readonly string[] = Array.from(
  { length: TOTAL_LEVELS },
  (_, i) => `level_${String(i + 1).padStart(3, '0')}`
);

export const VALID_CHARACTER_IDS: readonly CharacterId[] = [
  'char_niko',
  'char_pip',
  'char_mira',
  'char_bolt',
  'char_echo',
];

export const VALID_WORLD_IDS: readonly WorldId[] = [
  'world_01',
  'world_02',
  'world_03',
  'world_04',
];

export const WORLD_LEVEL_MAP: Record<WorldId, readonly string[]> = {
  world_01: VALID_LEVEL_IDS.slice(0, 5),
  world_02: VALID_LEVEL_IDS.slice(5, 10),
  world_03: VALID_LEVEL_IDS.slice(10, 15),
  world_04: VALID_LEVEL_IDS.slice(15, 20),
};

export function sizeToScale(sizeName: string): number {
  switch (sizeName) {
    case 'small':
      return 0.84;
    case 'large':
      return 1.22;
    default:
      return 1.0;
  }
}

export function scaleToSize(scale: number): TouchButtonSizePreset {
  if (Math.abs(scale - 0.84) < 0.04) return 'small';
  if (Math.abs(scale - 1.0) < 0.04) return 'medium';
  if (Math.abs(scale - 1.22) < 0.04) return 'large';
  return 'custom';
}

export function getPresetNormalizedPositions(
  layoutName: TouchControlLayout | string
): Record<TouchButtonId, [number, number]> {
  switch (layoutName) {
    case 'left_handed':
      return {
        left: [0.808, 0.855],
        right: [0.915, 0.855],
        jump: [0.095, 0.85],
      };
    case 'right_handed':
      return {
        left: [0.082, 0.865],
        right: [0.188, 0.865],
        jump: [0.875, 0.815],
      };
    default:
      return {
        left: [0.085, 0.855],
        right: [0.192, 0.855],
        jump: [0.905, 0.85],
      };
  }
}

export function createDefaultControlsMap(
  layoutName: TouchControlLayout = 'standard',
  baseScale = 1.0,
  baseOpacity = 0.8
): TouchControlsMap {
  const positions = getPresetNormalizedPositions(layoutName);
  const clampedScale = clampNumber(baseScale, BUTTON_MIN_SCALE, BUTTON_MAX_SCALE, 1.0);
  const clampedOpacity = clampNumber(baseOpacity, BUTTON_MIN_OPACITY, BUTTON_MAX_OPACITY, 0.8);
  const sizePreset = scaleToSize(clampedScale);

  const mk = (id: TouchButtonId): TouchButtonConfig => ({
    pos: [...positions[id]] as [number, number],
    size_preset: sizePreset,
    scale: clampedScale,
    shape: 'circle',
    opacity: clampedOpacity,
  });

  return {
    left: mk('left'),
    right: mk('right'),
    jump: mk('jump'),
  };
}

export function createDefaultSettings(): GameSettings {
  return {
    music_volume: 0.8,
    sfx_volume: 0.9,
    vibration_enabled: true,
    reduced_motion: false,
    touch_controls_visible: true,
    control_layout: 'standard',
    button_size: 'medium',
    control_scale: 1.0,
    button_opacity: 0.8,
    swap_controls: false,
    controls: createDefaultControlsMap('standard', 1.0, 0.8),
  };
}

export function createDefaultSaveData(): SaveDataV1 {
  return {
    save_version: SAVE_VERSION,
    completed_level_ids: [],
    unlocked_level_ids: ['level_001'],
    selected_character_id: 'char_niko',
    unlocked_character_ids: ['char_niko'],
    world_fragments: 0,
    collected_fragment_levels: [],
    best_times_ms: {},
    settings: createDefaultSettings(),
  };
}

function clampNumber(
  val: unknown,
  min: number,
  max: number,
  fallback: number
): number {
  if (typeof val !== 'number' || Number.isNaN(val) || !Number.isFinite(val)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, val));
}

function sanitizeTouchControls(
  rawControls: unknown,
  layout: TouchControlLayout,
  defaultScale: number,
  defaultOpacity: number
): TouchControlsMap {
  const defaults = createDefaultControlsMap(
    layout === 'custom' ? 'standard' : layout,
    defaultScale,
    defaultOpacity
  );
  if (!rawControls || typeof rawControls !== 'object' || Array.isArray(rawControls)) {
    return defaults;
  }
  const obj = rawControls as Record<string, unknown>;
  const ids: TouchButtonId[] = ['left', 'right', 'jump'];
  const result = { ...defaults };

  for (const id of ids) {
    const rawBtn = obj[id];
    const defBtn = defaults[id];
    if (!rawBtn || typeof rawBtn !== 'object' || Array.isArray(rawBtn)) {
      result[id] = defBtn;
      continue;
    }
    const b = rawBtn as Record<string, unknown>;
    let px = defBtn.pos[0];
    let py = defBtn.pos[1];
    if (Array.isArray(b.pos) && b.pos.length >= 2) {
      px = clampNumber(b.pos[0], POS_MIN_X, POS_MAX_X, defBtn.pos[0]);
      py = clampNumber(b.pos[1], POS_MIN_Y, POS_MAX_Y, defBtn.pos[1]);
    }
    let scale = clampNumber(b.scale, BUTTON_MIN_SCALE, BUTTON_MAX_SCALE, defBtn.scale);
    let sizePreset: TouchButtonSizePreset =
      typeof b.size_preset === 'string' &&
      (VALID_BUTTON_SIZES as readonly string[]).includes(b.size_preset)
        ? (b.size_preset as TouchButtonSizePreset)
        : scaleToSize(scale);
    if (b.scale === undefined && sizePreset !== 'custom') {
      scale = sizeToScale(sizePreset);
    }
    if (sizePreset !== 'custom' && Math.abs(scale - sizeToScale(sizePreset)) > 0.05) {
      sizePreset = scaleToSize(scale);
    }
    const shape: TouchButtonShape =
      typeof b.shape === 'string' &&
      (VALID_BUTTON_SHAPES as readonly string[]).includes(b.shape)
        ? (b.shape as TouchButtonShape)
        : defBtn.shape;
    const opacity = clampNumber(
      b.opacity,
      BUTTON_MIN_OPACITY,
      BUTTON_MAX_OPACITY,
      defBtn.opacity
    );
    result[id] = {
      pos: [px, py],
      size_preset: sizePreset,
      scale,
      shape,
      opacity,
    };
  }

  return result;
}

/**
 * Validates, sanitizes, and migrates untrusted or legacy save data to v3.
 */
export function validateAndSanitizeSaveData(raw: unknown): SaveDataV1 {
  const fallback = createDefaultSaveData();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return fallback;
  }

  const obj = raw as Record<string, unknown>;

  const completed: string[] = [];
  if (Array.isArray(obj.completed_level_ids)) {
    for (const item of obj.completed_level_ids) {
      if (
        typeof item === 'string' &&
        VALID_LEVEL_IDS.includes(item) &&
        !completed.includes(item)
      ) {
        completed.push(item);
      }
    }
  }

  const unlocked: string[] = ['level_001'];
  for (let i = 0; i < VALID_LEVEL_IDS.length; i++) {
    const id = VALID_LEVEL_IDS[i];
    if (completed.includes(id)) {
      if (!unlocked.includes(id)) unlocked.push(id);
      const nextId = VALID_LEVEL_IDS[i + 1];
      if (nextId && !unlocked.includes(nextId)) {
        unlocked.push(nextId);
      }
    }
  }

  const fragmentLevels: string[] = [];
  if (Array.isArray(obj.collected_fragment_levels)) {
    for (const item of obj.collected_fragment_levels) {
      if (
        typeof item === 'string' &&
        VALID_LEVEL_IDS.includes(item) &&
        !fragmentLevels.includes(item)
      ) {
        fragmentLevels.push(item);
      }
    }
  }
  const explicitFragments = clampNumber(
    obj.world_fragments,
    0,
    TOTAL_LEVELS,
    fragmentLevels.length
  );
  const worldFragments = Math.max(
    fragmentLevels.length,
    Math.floor(explicitFragments)
  );

  const unlockedChars: CharacterId[] = ['char_niko'];
  if (Array.isArray(obj.unlocked_character_ids)) {
    for (const item of obj.unlocked_character_ids) {
      if (
        typeof item === 'string' &&
        (VALID_CHARACTER_IDS as readonly string[]).includes(item) &&
        !unlockedChars.includes(item as CharacterId)
      ) {
        unlockedChars.push(item as CharacterId);
      }
    }
  }

  if (
    (completed.includes('level_005') || completed.length >= 5) &&
    !unlockedChars.includes('char_pip')
  ) {
    unlockedChars.push('char_pip');
  }
  if (
    (completed.includes('level_010') || completed.length >= 10) &&
    !unlockedChars.includes('char_mira')
  ) {
    unlockedChars.push('char_mira');
  }
  if (
    (completed.includes('level_015') || worldFragments >= 6 || completed.length >= 15) &&
    !unlockedChars.includes('char_bolt')
  ) {
    unlockedChars.push('char_bolt');
  }
  if (
    (completed.includes('level_020') || completed.length >= 20) &&
    !unlockedChars.includes('char_echo')
  ) {
    unlockedChars.push('char_echo');
  }

  const rawSel = obj.selected_character_id;
  const selectedChar: CharacterId =
    typeof rawSel === 'string' && unlockedChars.includes(rawSel as CharacterId)
      ? (rawSel as CharacterId)
      : 'char_niko';

  const bestTimes: Record<string, number> = {};
  if (
    obj.best_times_ms &&
    typeof obj.best_times_ms === 'object' &&
    !Array.isArray(obj.best_times_ms)
  ) {
    const rawTimes = obj.best_times_ms as Record<string, unknown>;
    for (const key of Object.keys(rawTimes)) {
      if (VALID_LEVEL_IDS.includes(key)) {
        const t = clampNumber(rawTimes[key], 100, 3600000, 0);
        if (t > 0) {
          bestTimes[key] = Math.round(t);
        }
      }
    }
  }

  const defSettings = createDefaultSettings();
  const rawSettings =
    obj.settings &&
    typeof obj.settings === 'object' &&
    !Array.isArray(obj.settings)
      ? (obj.settings as Record<string, unknown>)
      : {};

  const swapControls =
    typeof rawSettings.swap_controls === 'boolean'
      ? rawSettings.swap_controls
      : defSettings.swap_controls;

  let controlLayout: TouchControlLayout = defSettings.control_layout;
  if (
    typeof rawSettings.control_layout === 'string' &&
    (VALID_CONTROL_LAYOUTS as readonly string[]).includes(rawSettings.control_layout)
  ) {
    controlLayout = rawSettings.control_layout as TouchControlLayout;
  } else if (swapControls) {
    controlLayout = 'left_handed';
  }

  const controlScale = clampNumber(
    rawSettings.control_scale,
    BUTTON_MIN_SCALE,
    BUTTON_MAX_SCALE,
    defSettings.control_scale
  );

  const buttonSize: TouchButtonSizePreset =
    typeof rawSettings.button_size === 'string' &&
    (VALID_BUTTON_SIZES as readonly string[]).includes(rawSettings.button_size)
      ? (rawSettings.button_size as TouchButtonSizePreset)
      : scaleToSize(controlScale);

  const buttonOpacity = clampNumber(
    rawSettings.button_opacity,
    BUTTON_MIN_OPACITY,
    BUTTON_MAX_OPACITY,
    defSettings.button_opacity
  );

  const controls = sanitizeTouchControls(
    rawSettings.controls,
    controlLayout,
    controlScale,
    buttonOpacity
  );

  const settings: GameSettings = {
    music_volume: clampNumber(
      rawSettings.music_volume,
      0.0,
      1.0,
      defSettings.music_volume
    ),
    sfx_volume: clampNumber(
      rawSettings.sfx_volume,
      0.0,
      1.0,
      defSettings.sfx_volume
    ),
    vibration_enabled:
      typeof rawSettings.vibration_enabled === 'boolean'
        ? rawSettings.vibration_enabled
        : defSettings.vibration_enabled,
    reduced_motion:
      typeof rawSettings.reduced_motion === 'boolean'
        ? rawSettings.reduced_motion
        : defSettings.reduced_motion,
    touch_controls_visible:
      typeof rawSettings.touch_controls_visible === 'boolean'
        ? rawSettings.touch_controls_visible
        : defSettings.touch_controls_visible,
    control_layout: controlLayout,
    button_size: buttonSize,
    control_scale: controlScale,
    button_opacity: buttonOpacity,
    swap_controls: controlLayout === 'left_handed' ? true : swapControls,
    controls,
  };

  return {
    save_version: SAVE_VERSION,
    completed_level_ids: completed,
    unlocked_level_ids: unlocked,
    selected_character_id: selectedChar,
    unlocked_character_ids: unlockedChars,
    world_fragments: Math.min(TOTAL_LEVELS, worldFragments),
    collected_fragment_levels: fragmentLevels,
    best_times_ms: bestTimes,
    settings,
  };
}

export function recordLevelCompletionPure(
  currentSave: SaveDataV1,
  levelId: string,
  clearTimeMs?: number,
  collectedFragment?: boolean
): SaveDataV1 {
  const sanitized = validateAndSanitizeSaveData(currentSave);
  if (!VALID_LEVEL_IDS.includes(levelId)) {
    return sanitized;
  }

  const completed = [...sanitized.completed_level_ids];
  if (!completed.includes(levelId)) {
    completed.push(levelId);
  }

  const fragmentLevels = [...sanitized.collected_fragment_levels];
  if (collectedFragment && !fragmentLevels.includes(levelId)) {
    fragmentLevels.push(levelId);
  }

  const bestTimes = { ...sanitized.best_times_ms };
  if (typeof clearTimeMs === 'number' && clearTimeMs > 0) {
    const prevBest = bestTimes[levelId];
    if (!prevBest || clearTimeMs < prevBest) {
      bestTimes[levelId] = Math.round(clearTimeMs);
    }
  }

  return validateAndSanitizeSaveData({
    ...sanitized,
    completed_level_ids: completed,
    collected_fragment_levels: fragmentLevels,
    world_fragments: Math.max(sanitized.world_fragments, fragmentLevels.length),
    best_times_ms: bestTimes,
  });
}

export function getWorldProgressCount(
  save: SaveDataV1,
  worldId: WorldId
): number {
  const levels = WORLD_LEVEL_MAP[worldId] || [];
  return levels.filter((id) => save.completed_level_ids.includes(id)).length;
}

export function isWorldUnlocked(save: SaveDataV1, worldId: WorldId): boolean {
  if (worldId === 'world_01') return true;
  const levels = WORLD_LEVEL_MAP[worldId] || [];
  return levels.some((id) => save.unlocked_level_ids.includes(id));
}

export function getCurrentRecommendedLevelId(save: SaveDataV1): string {
  for (const id of VALID_LEVEL_IDS) {
    if (
      save.unlocked_level_ids.includes(id) &&
      !save.completed_level_ids.includes(id)
    ) {
      return id;
    }
  }
  return 'level_001';
}

export function getWorldForLevelId(levelId: string): WorldId {
  const idx = VALID_LEVEL_IDS.indexOf(levelId);
  if (idx < 0) return 'world_01';
  const worldIdx = Math.min(
    TOTAL_WORLDS - 1,
    Math.floor(idx / LEVELS_PER_WORLD)
  );
  return VALID_WORLD_IDS[worldIdx];
}

export function loadSaveFromStorage(
  storage?: Pick<Storage, 'getItem' | 'setItem'>
): SaveDataV1 {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) {
    return createDefaultSaveData();
  }

  try {
    const primaryRaw = store.getItem(PRIMARY_STORAGE_KEY);
    if (primaryRaw) {
      const parsed = JSON.parse(primaryRaw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return validateAndSanitizeSaveData(parsed);
      }
    }
  } catch {
    // Primary save corrupted; fall through to backup recovery
  }

  try {
    const backupRaw = store.getItem(BACKUP_STORAGE_KEY);
    if (backupRaw) {
      const parsedBackup = JSON.parse(backupRaw);
      if (
        parsedBackup &&
        typeof parsedBackup === 'object' &&
        !Array.isArray(parsedBackup)
      ) {
        const recovered = validateAndSanitizeSaveData(parsedBackup);
        commitSaveToStorage(recovered, store);
        return recovered;
      }
    }
  } catch {
    // Both corrupted; reset to clean default
  }

  const fresh = createDefaultSaveData();
  commitSaveToStorage(fresh, store);
  return fresh;
}

export function commitSaveToStorage(
  data: SaveDataV1,
  storage?: Pick<Storage, 'getItem' | 'setItem'>
): SaveDataV1 {
  const clean = validateAndSanitizeSaveData(data);
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) {
    return clean;
  }

  try {
    const serialized = JSON.stringify(clean);
    store.setItem(TEMP_STORAGE_KEY, serialized);
    const existingPrimary = store.getItem(PRIMARY_STORAGE_KEY);
    if (existingPrimary) {
      try {
        JSON.parse(existingPrimary);
        store.setItem(BACKUP_STORAGE_KEY, existingPrimary);
      } catch {
        // Do not overwrite good backup with corrupted primary
      }
    }
    store.setItem(PRIMARY_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors in restricted environments
  }

  return clean;
}
