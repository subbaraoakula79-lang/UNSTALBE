import { CharacterId, GameSettings, SaveDataV1, WorldId } from './types';

export const SAVE_VERSION = 3;
export const PRIMARY_STORAGE_KEY = 'unstable_save_v3';
export const BACKUP_STORAGE_KEY = 'unstable_save_v3_backup';
export const TEMP_STORAGE_KEY = 'unstable_save_v3_tmp';

export const TOTAL_LEVELS = 100;
export const LEVELS_PER_WORLD = 10;
export const TOTAL_WORLDS = 10;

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
  'world_05',
  'world_06',
  'world_07',
  'world_08',
  'world_09',
  'world_10',
];

export const WORLD_LEVEL_MAP: Record<WorldId, readonly string[]> = {
  world_01: VALID_LEVEL_IDS.slice(0, 10),
  world_02: VALID_LEVEL_IDS.slice(10, 20),
  world_03: VALID_LEVEL_IDS.slice(20, 30),
  world_04: VALID_LEVEL_IDS.slice(30, 40),
  world_05: VALID_LEVEL_IDS.slice(40, 50),
  world_06: VALID_LEVEL_IDS.slice(50, 60),
  world_07: VALID_LEVEL_IDS.slice(60, 70),
  world_08: VALID_LEVEL_IDS.slice(70, 80),
  world_09: VALID_LEVEL_IDS.slice(80, 90),
  world_10: VALID_LEVEL_IDS.slice(90, 100),
};

export function createDefaultSettings(): GameSettings {
  return {
    music_volume: 0.8,
    sfx_volume: 0.9,
    vibration_enabled: true,
    reduced_motion: false,
    control_scale: 1.0,
    swap_controls: false,
  };
}

export function createDefaultSaveData(): SaveDataV1 {
  return {
    save_version: SAVE_VERSION,
    completed_level_ids: [],
    // Mandatory sequential progression: only Level 1 is unlocked initially; completing each level unlocks the next!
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

/**
 * Validates, sanitizes, and migrates untrusted or potentially malformed save data.
 * Ensures all 100 levels are accessible in unlocked_level_ids so the player is never
 * locked out or stuck on a single level.
 */
export function validateAndSanitizeSaveData(raw: unknown): SaveDataV1 {
  const fallback = createDefaultSaveData();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return fallback;
  }

  const obj = raw as Record<string, unknown>;

  // 1. Validate completed_level_ids (unique, valid IDs only among the 100 levels)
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

  // 2. Mandatory sequential unlocking: level_001 is always unlocked, and completing level N unlocks level N+1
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

  // 3. Validate collected_fragment_levels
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

  // 4. Validate and evaluate character unlocks across 100 levels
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

  // Milestone character unlocks across the 100-level road:
  // Pip: Complete World 1 (Level 10 or 10 levels completed)
  if (
    (completed.includes('level_010') || completed.length >= 10) &&
    !unlockedChars.includes('char_pip')
  ) {
    unlockedChars.push('char_pip');
  }
  // Mira: Complete World 3 (Level 30 or 25+ levels completed)
  if (
    (completed.includes('level_030') || completed.length >= 25) &&
    !unlockedChars.includes('char_mira')
  ) {
    unlockedChars.push('char_mira');
  }
  // Bolt: Collect 20 fragments OR complete 50 levels
  if (
    (worldFragments >= 20 || completed.length >= 50) &&
    !unlockedChars.includes('char_bolt')
  ) {
    unlockedChars.push('char_bolt');
  }
  // Phantom (char_echo): Complete Level 100 (or all 100 levels)
  if (
    (completed.includes('level_100') || completed.length >= 100) &&
    !unlockedChars.includes('char_echo')
  ) {
    unlockedChars.push('char_echo');
  }

  // 5. Validate selected character
  const rawSel = obj.selected_character_id;
  const selectedChar: CharacterId =
    typeof rawSel === 'string' && unlockedChars.includes(rawSel as CharacterId)
      ? (rawSel as CharacterId)
      : 'char_niko';

  // 6. Validate best_times_ms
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

  // 7. Validate settings
  const defSettings = createDefaultSettings();
  const rawSettings =
    obj.settings &&
    typeof obj.settings === 'object' &&
    !Array.isArray(obj.settings)
      ? (obj.settings as Record<string, unknown>)
      : {};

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
    control_scale: clampNumber(
      rawSettings.control_scale,
      0.75,
      1.35,
      defSettings.control_scale
    ),
    swap_controls:
      typeof rawSettings.swap_controls === 'boolean'
        ? rawSettings.swap_controls
        : defSettings.swap_controls,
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

/**
 * Pure progression helper: records completion of a level and returns the new SaveDataV1.
 * Replaying an already completed level never increments the completion count twice.
 */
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

/**
 * Atomic localStorage save & backup recovery wrapper.
 */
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
