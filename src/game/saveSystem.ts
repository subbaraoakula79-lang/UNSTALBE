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

export interface TrailFxColorPreset {
  id: string;
  label: string;
  hex: string;
}

export const DEFAULT_DASH_FX_COLOR = '#F4B829';
export const DEFAULT_JUMP_FX_COLOR = '#DF4A3E';

export const TRAIL_FX_COLOR_PRESETS: readonly TrailFxColorPreset[] = [
  { id: 'amber', label: 'Amber', hex: '#F4B829' },
  { id: 'crimson', label: 'Crimson', hex: '#DF4A3E' },
  { id: 'cyan', label: 'Cyan', hex: '#38BDF8' },
  { id: 'mint', label: 'Mint', hex: '#22C55E' },
  { id: 'flare', label: 'Flare', hex: '#FB923C' },
  { id: 'cream', label: 'Cream', hex: '#FBF8F0' },
  { id: 'ink', label: 'Ink', hex: '#16141A' },
];

export function isZeroPurpleHex(hex: string): boolean {
  const m = /^#([0-9A-F]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const r = parseInt(m[1].slice(0, 2), 16) / 255;
  const g = parseInt(m[1].slice(2, 4), 16) / 255;
  const b = parseInt(m[1].slice(4, 6), 16) / 255;
  return !(r > 0.25 && b > 0.25 && g < Math.min(r, b) * 0.72);
}

export function sanitizeTrailFxColor(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback;
  let normalized = raw.trim().toUpperCase();
  if (/^[0-9A-F]{6}$/.test(normalized)) {
    normalized = `#${normalized}`;
  }
  if (!/^#[0-9A-F]{6}$/.test(normalized)) return fallback;
  if (!isZeroPurpleHex(normalized)) return fallback;
  return normalized;
}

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
        left: [0.828, 0.862],
        right: [0.928, 0.862],
        jump: [0.084, 0.855],
      };
    case 'right_handed':
      return {
        left: [0.070, 0.870],
        right: [0.168, 0.870],
        jump: [0.892, 0.825],
      };
    default:
      return {
        left: [0.072, 0.862],
        right: [0.172, 0.862],
        jump: [0.916, 0.855],
      };
  }
}

export interface TouchSafeInsets {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface ResolvedTouchPadRect {
  id: TouchButtonId;
  x: number;
  y: number;
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  shape: TouchButtonShape;
  opacity: number;
  borderRadius: string;
}

export interface ResolvedFloatingTouchLayout {
  left: ResolvedTouchPadRect;
  right: ResolvedTouchPadRect;
  jump: ResolvedTouchPadRect;
  safeRect: { x: number; y: number; width: number; height: number };
  pads: TouchSafeInsets;
  minGap: number;
}

const TOUCH_BUTTON_ORDER: readonly TouchButtonId[] = ['left', 'right', 'jump'];

export function getGameplaySafePads(
  vpW: number,
  vpH: number,
  extra?: Partial<TouchSafeInsets>
): TouchSafeInsets {
  const safeH = Math.max(240, vpH);
  const vRatio = safeH / 1080;
  return {
    left: Math.max(16, 34 * vRatio, extra?.left ?? 0),
    right: Math.max(16, 34 * vRatio, extra?.right ?? 0),
    top: Math.max(12, 22 * vRatio, extra?.top ?? 0),
    bottom: Math.max(16, 28 * vRatio, extra?.bottom ?? 0),
  };
}

export function getTopHudClearance(vpH: number): number {
  const safeH = Math.max(240, vpH);
  const vRatio = safeH / 1080;
  const hudH = Math.min(62, Math.max(42, 56 * vRatio));
  return hudH + Math.max(10, 14 * vRatio);
}

export function getTouchButtonPixelSize(
  id: TouchButtonId,
  scaleVal: number,
  shape: TouchButtonShape,
  vRatio: number
): { width: number; height: number } {
  const sc = Math.min(BUTTON_MAX_SCALE, Math.max(BUTTON_MIN_SCALE, scaleVal));
  const baseD = Math.max(46, (id === 'jump' ? 142 : 132) * vRatio) * sc;
  if (shape === 'pill') {
    return { width: baseD * 1.24, height: baseD * 0.84 };
  }
  return { width: baseD, height: baseD };
}

export function getTouchShapeBorderRadius(
  shape: TouchButtonShape,
  width: number,
  height: number
): string {
  if (shape === 'circle' || shape === 'pill') {
    return '9999px';
  }
  return `${Math.round(Math.min(width, height) * 0.24)}px`;
}

export function clampTouchButtonCenter(
  cx: number,
  cy: number,
  width: number,
  height: number,
  vpW: number,
  vpH: number,
  pads: TouchSafeInsets
): { x: number; y: number } {
  const hx = width * 0.5;
  const hy = height * 0.5;
  const topClear = getTopHudClearance(vpH);
  const minX = pads.left + hx;
  const maxX = Math.max(minX, vpW - pads.right - hx);
  const minY = pads.top + topClear + hy;
  const maxY = Math.max(minY, vpH - pads.bottom - hy);
  return {
    x: Math.min(maxX, Math.max(minX, cx)),
    y: Math.min(maxY, Math.max(minY, cy)),
  };
}

/**
 * Deterministic collision-free + safe-area floating touch layout solver.
 * Mirrors Godot SettingsManager.compute_touch_rects() 1:1 across 16:9, 19.5:9, 20:9, and 800x480.
 * Always honors each button's own normalized pos and separates overlapping buttons deterministically.
 */
export function resolveFloatingTouchLayout(
  controls: TouchControlsMap,
  vpW: number,
  vpH: number,
  extraInsets?: Partial<TouchSafeInsets>
): ResolvedFloatingTouchLayout {
  const safeW = Math.max(320, vpW);
  const safeH = Math.max(240, vpH);
  const pads = getGameplaySafePads(safeW, safeH, extraInsets);
  const vRatio = safeH / 1080;
  const topClear = getTopHudClearance(safeH);
  const usableW = Math.max(180, safeW - pads.left - pads.right);
  const usableH = Math.max(120, safeH - pads.top - topClear - pads.bottom);
  const minGap = Math.max(8, 14 * vRatio);

  const sizes: Record<TouchButtonId, { width: number; height: number }> = {
    left: { width: 56, height: 56 },
    right: { width: 56, height: 56 },
    jump: { width: 60, height: 60 },
  };
  const centers: Record<TouchButtonId, { x: number; y: number }> = {
    left: { x: 0, y: 0 },
    right: { x: 0, y: 0 },
    jump: { x: 0, y: 0 },
  };
  const shapes: Record<TouchButtonId, TouchButtonShape> = {
    left: 'circle',
    right: 'circle',
    jump: 'circle',
  };
  const opacities: Record<TouchButtonId, number> = {
    left: 0.8,
    right: 0.8,
    jump: 0.8,
  };

  for (const id of TOUCH_BUTTON_ORDER) {
    const cfg = controls[id];
    const shp: TouchButtonShape = (VALID_BUTTON_SHAPES as readonly string[]).includes(cfg.shape)
      ? cfg.shape
      : 'circle';
    shapes[id] = shp;
    opacities[id] = Math.min(BUTTON_MAX_OPACITY, Math.max(BUTTON_MIN_OPACITY, cfg.opacity));

    const rawSz = getTouchButtonPixelSize(id, cfg.scale, shp, vRatio);
    const maxW = usableW * 0.3;
    const maxH = usableH * 0.46;
    const fitS = Math.min(1, maxW / Math.max(1, rawSz.width), maxH / Math.max(1, rawSz.height));
    const sz = { width: rawSz.width * fitS, height: rawSz.height * fitS };
    sizes[id] = sz;

    centers[id] = clampTouchButtonCenter(
      cfg.pos[0] * safeW,
      cfg.pos[1] * safeH,
      sz.width,
      sz.height,
      safeW,
      safeH,
      pads
    );
  }

  const pairs: readonly [TouchButtonId, TouchButtonId][] = [
    ['left', 'right'],
    ['left', 'jump'],
    ['right', 'jump'],
  ];

  for (let iter = 0; iter < 10; iter++) {
    let hadOverlap = false;
    for (const [a, b] of pairs) {
      let ca = centers[a];
      let cb = centers[b];
      const sa = sizes[a];
      const sb = sizes[b];

      const dx = cb.x - ca.x;
      const dy = cb.y - ca.y;
      const reqX = (sa.width + sb.width) * 0.5 + minGap;
      const reqY = (sa.height + sb.height) * 0.5 + minGap;
      const ovX = reqX - Math.abs(dx);
      const ovY = reqY - Math.abs(dy);

      if (ovX > 0.01 && ovY > 0.01) {
        hadOverlap = true;
        if (ovX <= ovY) {
          const sx = dx >= -0.01 ? 1 : -1;
          const halfX = ovX * 0.5 + 0.5;
          let na = clampTouchButtonCenter(ca.x - sx * halfX, ca.y, sa.width, sa.height, safeW, safeH, pads);
          let nb = clampTouchButtonCenter(cb.x + sx * halfX, cb.y, sb.width, sb.height, safeW, safeH, pads);
          const remX = reqX - Math.abs(nb.x - na.x);
          if (remX > 0.01) {
            nb = clampTouchButtonCenter(nb.x + sx * (remX + 0.5), nb.y, sb.width, sb.height, safeW, safeH, pads);
            const remX2 = reqX - Math.abs(nb.x - na.x);
            if (remX2 > 0.01) {
              na = clampTouchButtonCenter(na.x - sx * (remX2 + 0.5), na.y, sa.width, sa.height, safeW, safeH, pads);
            }
          }
          ca = na;
          cb = nb;
        } else {
          const sy = Math.abs(dy) < 0.01 ? -1 : dy > 0 ? 1 : -1;
          const halfY = ovY * 0.5 + 0.5;
          let na = clampTouchButtonCenter(ca.x, ca.y - sy * halfY, sa.width, sa.height, safeW, safeH, pads);
          let nb = clampTouchButtonCenter(cb.x, cb.y + sy * halfY, sb.width, sb.height, safeW, safeH, pads);
          const remY = reqY - Math.abs(nb.y - na.y);
          if (remY > 0.01) {
            nb = clampTouchButtonCenter(nb.x, nb.y + sy * (remY + 0.5), sb.width, sb.height, safeW, safeH, pads);
            const remY2 = reqY - Math.abs(nb.y - na.y);
            if (remY2 > 0.01) {
              na = clampTouchButtonCenter(na.x, na.y - sy * (remY2 + 0.5), sa.width, sa.height, safeW, safeH, pads);
            }
          }
          ca = na;
          cb = nb;
        }

        const remAfterX = reqX - Math.abs(cb.x - ca.x);
        const remAfterY = reqY - Math.abs(cb.y - ca.y);
        if (remAfterX > 0.01 && remAfterY > 0.01) {
          const pushDirY = cb.y > pads.top + topClear + usableH * 0.5 ? -1 : 1;
          cb = clampTouchButtonCenter(
            cb.x,
            cb.y + pushDirY * (remAfterY + 1),
            sb.width,
            sb.height,
            safeW,
            safeH,
            pads
          );
        }

        centers[a] = ca;
        centers[b] = cb;
      }
    }
    if (!hadOverlap) break;
  }

  const safeRectX = Math.round(pads.left);
  const safeRectY = Math.round(pads.top + topClear);
  const safeRectW = Math.max(120, Math.round(safeW - pads.right) - safeRectX);
  const safeRectH = Math.max(100, Math.round(safeH - pads.bottom) - safeRectY);

  const mkRect = (id: TouchButtonId): ResolvedTouchPadRect => {
    const sz = sizes[id];
    const c = centers[id];
    const width = Math.round(sz.width);
    const height = Math.round(sz.height);
    const maxX = Math.max(safeRectX, safeRectX + safeRectW - width);
    const maxY = Math.max(safeRectY, safeRectY + safeRectH - height);
    const x = Math.min(maxX, Math.max(safeRectX, Math.round(c.x - width * 0.5)));
    const y = Math.min(maxY, Math.max(safeRectY, Math.round(c.y - height * 0.5)));
    return {
      id,
      x,
      y,
      width,
      height,
      centerX: x + width * 0.5,
      centerY: y + height * 0.5,
      shape: shapes[id],
      opacity: opacities[id],
      borderRadius: getTouchShapeBorderRadius(shapes[id], width, height),
    };
  };

  return {
    left: mkRect('left'),
    right: mkRect('right'),
    jump: mkRect('jump'),
    safeRect: {
      x: safeRectX,
      y: safeRectY,
      width: safeRectW,
      height: safeRectH,
    },
    pads,
    minGap,
  };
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
    dash_fx_color: DEFAULT_DASH_FX_COLOR,
    jump_fx_color: DEFAULT_JUMP_FX_COLOR,
  };
}

export function createDefaultSaveData(): SaveDataV1 {
  return {
    save_version: SAVE_VERSION,
    completed_level_ids: [],
    unlocked_level_ids: ['level_001'],
    selected_character_id: 'char_niko',
    unlocked_character_ids: [...VALID_CHARACTER_IDS],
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

  // Preserve existing valid unlocked levels + sequential unlocks from completed levels (no duplicates)
  const unlocked: string[] = ['level_001'];
  if (Array.isArray(obj.unlocked_level_ids)) {
    for (const item of obj.unlocked_level_ids) {
      if (
        typeof item === 'string' &&
        VALID_LEVEL_IDS.includes(item) &&
        !unlocked.includes(item)
      ) {
        unlocked.push(item);
      }
    }
  }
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

  // All 5 original characters are always unlocked from the beginning (no unlock progression or currency).
  // Any obsolete key-system properties (e.g. keys, collected_keys, has_key) are omitted during sanitization.
  const unlockedChars: CharacterId[] = [...VALID_CHARACTER_IDS];

  const rawSel = obj.selected_character_id;
  const selectedChar: CharacterId =
    typeof rawSel === 'string' &&
    (VALID_CHARACTER_IDS as readonly string[]).includes(rawSel)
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
    dash_fx_color: sanitizeTrailFxColor(
      rawSettings.dash_fx_color,
      DEFAULT_DASH_FX_COLOR
    ),
    jump_fx_color: sanitizeTrailFxColor(
      rawSettings.jump_fx_color,
      DEFAULT_JUMP_FX_COLOR
    ),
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
