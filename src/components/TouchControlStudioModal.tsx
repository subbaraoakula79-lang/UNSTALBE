import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BUTTON_MAX_OPACITY,
  BUTTON_MAX_SCALE,
  BUTTON_MIN_OPACITY,
  BUTTON_MIN_SCALE,
  createDefaultControlsMap,
  getPresetNormalizedPositions,
  POS_MAX_X,
  POS_MAX_Y,
  POS_MIN_X,
  POS_MIN_Y,
  scaleToSize,
  sizeToScale,
  validateAndSanitizeSaveData,
} from '../game/saveSystem';
import { getAmberBlueprintStyle } from '../game/theme';
import {
  GameSettings,
  TouchButtonConfig,
  TouchButtonId,
  TouchButtonShape,
  TouchButtonSizePreset,
  TouchControlLayout,
} from '../game/types';

interface TouchControlStudioModalProps {
  settings: GameSettings;
  onSave: (updated: GameSettings) => void;
  onClose: () => void;
}

const BUTTON_IDS: readonly TouchButtonId[] = ['left', 'right', 'jump'];

const BUTTON_LABELS: Record<TouchButtonId, string> = {
  left: 'LEFT',
  right: 'RIGHT',
  jump: 'JUMP',
};

const MAX_UNDO_STEPS = 25;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function cloneSettings(s: GameSettings): GameSettings {
  return validateAndSanitizeSaveData({ settings: s }).settings;
}

export function getShapeGeometry(
  id: TouchButtonId,
  cfg: TouchButtonConfig,
  baseSize = 62
): { width: number; height: number; borderRadius: string } {
  const s = cfg.scale;
  if (cfg.shape === 'pill') {
    return {
      width: Math.round((id === 'jump' ? baseSize * 1.5 : baseSize * 1.36) * s),
      height: Math.round((id === 'jump' ? baseSize * 0.86 : baseSize * 0.78) * s),
      borderRadius: '9999px',
    };
  }
  if (cfg.shape === 'rounded_square') {
    const side = Math.round((id === 'jump' ? baseSize * 1.14 : baseSize) * s);
    return {
      width: side,
      height: side,
      borderRadius: '16px',
    };
  }
  const diam = Math.round((id === 'jump' ? baseSize * 1.15 : baseSize) * s);
  return {
    width: diam,
    height: diam,
    borderRadius: '9999px',
  };
}

export const TouchButtonGlyph: React.FC<{ id: TouchButtonId; size?: number }> = ({
  id,
  size = 24,
}) => {
  if (id === 'left') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="8" y="3" width="2" height="2" />
        <rect x="6" y="5" width="2" height="2" />
        <rect x="4" y="7" width="3" height="2" />
        <rect x="6" y="9" width="2" height="2" />
        <rect x="8" y="11" width="2" height="2" />
      </svg>
    );
  }
  if (id === 'right') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        fill="currentColor"
        aria-hidden="true"
      >
        <rect x="6" y="3" width="2" height="2" />
        <rect x="8" y="5" width="2" height="2" />
        <rect x="9" y="7" width="3" height="2" />
        <rect x="8" y="9" width="2" height="2" />
        <rect x="6" y="11" width="2" height="2" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="7" y="3" width="2" height="2" />
      <rect x="5" y="5" width="6" height="2" />
      <rect x="3" y="7" width="10" height="2" />
      <rect x="6" y="9" width="4" height="4" />
    </svg>
  );
};

export const TouchControlStudioModal: React.FC<TouchControlStudioModalProps> = ({
  settings,
  onSave,
  onClose,
}) => {
  const [draft, setDraft] = useState<GameSettings>(() => cloneSettings(settings));
  const [undoStack, setUndoStack] = useState<GameSettings[]>([]);
  const [selectedId, setSelectedId] = useState<TouchButtonId>('left');
  const [testMode, setTestMode] = useState(false);

  // Live Test Mode runner state inside the trap-free preview chamber
  const [testRunner, setTestRunner] = useState({
    px: 26,
    py: 0,
    vy: 0,
    onGround: true,
    facing: 1 as 1 | -1,
  });
  const [testHeld, setTestHeld] = useState<{ left: boolean; right: boolean; jump: boolean }>({
    left: false,
    right: false,
    jump: false,
  });
  const testPointerMapRef = useRef<Map<number, TouchButtonId>>(new Map());
  const testHeldRef = useRef(testHeld);
  testHeldRef.current = testHeld;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageBaseSize, setStageBaseSize] = useState(60);
  const dragStateRef = useRef<{
    mode: 'drag' | 'resize';
    id: TouchButtonId;
    pointerId: number;
    offsetX: number;
    offsetY: number;
    startDist: number;
    startScale: number;
  } | null>(null);
  const sliderSnapshotPushedRef = useRef(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const next = Math.round(
          Math.max(40, Math.min(62, Math.min(rect.width * 0.082, rect.height * 0.145)))
        );
        setStageBaseSize(next);
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const selectedCfg = draft.controls[selectedId];

  const pushUndoSnapshot = useCallback((snapshot: GameSettings) => {
    setUndoStack((prev) => {
      const next = [...prev, cloneSettings(snapshot)];
      return next.length > MAX_UNDO_STEPS ? next.slice(next.length - MAX_UNDO_STEPS) : next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setDraft(cloneSettings(last));
      return prev.slice(0, -1);
    });
  }, []);

  // Live Test Mode physics loop
  useEffect(() => {
    if (!testMode) {
      testPointerMapRef.current.clear();
      setTestHeld({ left: false, right: false, jump: false });
      setTestRunner({ px: 26, py: 0, vy: 0, onGround: true, facing: 1 });
      return;
    }

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const held = testHeldRef.current;

      setTestRunner((prev) => {
        const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
        let px = prev.px + dir * 42 * dt;
        px = clamp(px, 10, 88);
        const facing: 1 | -1 = dir !== 0 ? (dir > 0 ? 1 : -1) : prev.facing;

        let vy = prev.vy;
        let py = prev.py;
        let onGround = prev.onGround;

        if (held.jump && onGround) {
          vy = -215;
          onGround = false;
        }
        if (!onGround) {
          vy += 640 * dt;
          py += vy * dt;
          if (py >= 0) {
            py = 0;
            vy = 0;
            onGround = true;
          }
        }
        return { px, py, vy, onGround, facing };
      });

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [testMode]);

  const applyPreset = (layout: TouchControlLayout) => {
    pushUndoSnapshot(draft);
    if (layout === 'custom') {
      setDraft((prev) => ({
        ...prev,
        control_layout: 'custom',
        swap_controls: false,
      }));
      return;
    }
    const positions = getPresetNormalizedPositions(layout);
    setDraft((prev) => ({
      ...prev,
      control_layout: layout,
      swap_controls: layout === 'left_handed',
      controls: {
        left: { ...prev.controls.left, pos: [...positions.left] as [number, number] },
        right: { ...prev.controls.right, pos: [...positions.right] as [number, number] },
        jump: { ...prev.controls.jump, pos: [...positions.jump] as [number, number] },
      },
    }));
  };

  const resetAllDefaults = () => {
    pushUndoSnapshot(draft);
    setDraft((prev) => ({
      ...prev,
      touch_controls_visible: true,
      control_layout: 'standard',
      button_size: 'medium',
      control_scale: 1.0,
      button_opacity: 0.8,
      swap_controls: false,
      controls: createDefaultControlsMap('standard', 1.0, 0.8),
    }));
  };

  const updateSelectedButton = (
    patch: Partial<TouchButtonConfig>,
    recordUndo = true
  ) => {
    if (recordUndo) {
      pushUndoSnapshot(draft);
    }
    setDraft((prev) => {
      const nextBtn: TouchButtonConfig = {
        ...prev.controls[selectedId],
        ...patch,
      };
      return {
        ...prev,
        control_scale: nextBtn.scale,
        button_size: nextBtn.size_preset,
        button_opacity: nextBtn.opacity,
        controls: {
          ...prev.controls,
          [selectedId]: nextBtn,
        },
      };
    });
  };

  const handleSizePresetClick = (preset: TouchButtonSizePreset) => {
    if (preset === 'custom') return;
    const scale = sizeToScale(preset);
    updateSelectedButton({ size_preset: preset, scale }, true);
  };

  const syncTestHeldFromMap = useCallback(() => {
    let left = false;
    let right = false;
    let jump = false;
    for (const act of testPointerMapRef.current.values()) {
      if (act === 'left') left = true;
      else if (act === 'right') right = true;
      else if (act === 'jump') jump = true;
    }
    setTestHeld({ left, right, jump });
  }, []);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (testMode) return;
    const ds = dragStateRef.current;
    const stage = stageRef.current;
    if (!ds || !stage || ds.pointerId !== e.pointerId) return;

    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (ds.mode === 'drag') {
      const nx = clamp(
        (e.clientX - ds.offsetX - rect.left) / rect.width,
        POS_MIN_X,
        POS_MAX_X
      );
      const ny = clamp(
        (e.clientY - ds.offsetY - rect.top) / rect.height,
        POS_MIN_Y,
        POS_MAX_Y
      );
      setDraft((prev) => ({
        ...prev,
        control_layout: 'custom',
        controls: {
          ...prev.controls,
          [ds.id]: {
            ...prev.controls[ds.id],
            pos: [Number(nx.toFixed(4)), Number(ny.toFixed(4))],
          },
        },
      }));
    } else {
      const btn = draft.controls[ds.id];
      const cx = rect.left + btn.pos[0] * rect.width;
      const cy = rect.top + btn.pos[1] * rect.height;
      const curDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
      const newScale = clamp(
        Number((ds.startScale * (curDist / ds.startDist)).toFixed(2)),
        BUTTON_MIN_SCALE,
        BUTTON_MAX_SCALE
      );
      const preset = scaleToSize(newScale);
      setDraft((prev) => ({
        ...prev,
        control_scale: newScale,
        button_size: preset,
        controls: {
          ...prev.controls,
          [ds.id]: {
            ...prev.controls[ds.id],
            scale: newScale,
            size_preset: preset,
          },
        },
      }));
    }
  };

  const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex bg-[#18120C] select-none overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Touch Control Studio"
    >
      {/* ====================================================================
          1. LEFT SETTINGS PANEL (Presets, Button, Shape, Size, Opacity, Actions)
          ==================================================================== */}
      <aside className="flex w-[224px] sm:w-[272px] [@media(max-height:480px)]:w-[216px] shrink-0 flex-col border-r-[3px] border-[#0D0906] bg-[#18120C] text-[#F7F3E8] overflow-hidden">
        <div className="border-b-2 border-[#352619] px-3.5 py-2.5 sm:py-3 [@media(max-height:480px)]:py-1.5 [@media(max-height:480px)]:px-2.5">
          <h2 className="font-display text-sm sm:text-base [@media(max-height:480px)]:text-xs font-black tracking-wider text-[#F5C724]">
            TOUCH STUDIO
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto px-3.5 py-2.5 space-y-3 [@media(max-height:480px)]:px-2.5 [@media(max-height:480px)]:py-1.5 [@media(max-height:480px)]:space-y-1.5">
          {/* PRESETS */}
          <div className="space-y-1.5 [@media(max-height:480px)]:space-y-0.5">
            <div className="font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black tracking-widest text-[#D6C8B0]">
              PRESETS
            </div>
            <div className="grid grid-cols-3 gap-1.5 [@media(max-height:480px)]:gap-1">
              {(
                [
                  { id: 'standard', label: 'STD' },
                  { id: 'left_handed', label: 'LEFT' },
                  { id: 'right_handed', label: 'RIGHT' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`h-8 [@media(max-height:480px)]:h-6 rounded-lg [@media(max-height:480px)]:rounded-md border-2 font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black transition-colors ${
                    draft.control_layout === p.id
                      ? 'border-[#F5C724] bg-[#F5C724] text-[#18120C]'
                      : 'border-[#4D3B29] bg-[#241A11] text-[#F7F3E8] hover:border-[#F5C724]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* BUTTON SELECTION */}
          <div className="space-y-1.5 border-t border-[#352619] pt-2.5 [@media(max-height:480px)]:space-y-0.5 [@media(max-height:480px)]:pt-1.5">
            <div className="font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black tracking-widest text-[#D6C8B0]">
              BUTTON
            </div>
            <div className="grid grid-cols-3 gap-1.5 [@media(max-height:480px)]:gap-1">
              {BUTTON_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedId(id)}
                  className={`h-8 [@media(max-height:480px)]:h-6 rounded-lg [@media(max-height:480px)]:rounded-md border-2 font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black transition-colors ${
                    selectedId === id
                      ? 'border-[#F5C724] bg-[#F5C724] text-[#18120C]'
                      : 'border-[#4D3B29] bg-[#241A11] text-[#D6C8B0] hover:border-[#F5C724]'
                  }`}
                >
                  {BUTTON_LABELS[id]}
                </button>
              ))}
            </div>
          </div>

          {/* SHAPE SELECTION */}
          <div className="space-y-1.5 border-t border-[#352619] pt-2.5 [@media(max-height:480px)]:space-y-0.5 [@media(max-height:480px)]:pt-1.5">
            <div className="font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black tracking-widest text-[#D6C8B0]">
              SHAPE
            </div>
            <div className="grid grid-cols-3 gap-1.5 [@media(max-height:480px)]:gap-1">
              {(
                [
                  { id: 'circle', label: 'CIRCLE' },
                  { id: 'rounded_square', label: 'SQUARE' },
                  { id: 'pill', label: 'PILL' },
                ] as const
              ).map((sh) => (
                <button
                  key={sh.id}
                  type="button"
                  onClick={() =>
                    updateSelectedButton({ shape: sh.id as TouchButtonShape }, true)
                  }
                  className={`h-8 [@media(max-height:480px)]:h-6 rounded-lg [@media(max-height:480px)]:rounded-md border-2 font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black transition-colors ${
                    selectedCfg.shape === sh.id
                      ? 'border-[#F5C724] bg-[#F5C724] text-[#18120C]'
                      : 'border-[#4D3B29] bg-[#241A11] text-[#D6C8B0] hover:border-[#F5C724]'
                  }`}
                >
                  {sh.label}
                </button>
              ))}
            </div>
          </div>

          {/* INDEPENDENT SIZE */}
          <div className="space-y-1.5 border-t border-[#352619] pt-2.5 [@media(max-height:480px)]:space-y-0.5 [@media(max-height:480px)]:pt-1.5">
            <div className="flex items-center justify-between font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black tracking-widest">
              <span className="text-[#D6C8B0]">SIZE</span>
              <span className="text-[#F5C724] tabular-nums">
                {Math.round(selectedCfg.scale * 100)}%
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 [@media(max-height:480px)]:gap-1">
              {(['small', 'medium', 'large'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleSizePresetClick(sz)}
                  className={`h-7 [@media(max-height:480px)]:h-5 rounded-md border-2 font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black uppercase ${
                    selectedCfg.size_preset === sz
                      ? 'border-[#F5C724] bg-[#F5C724] text-[#18120C]'
                      : 'border-[#4D3B29] bg-[#241A11] text-[#D6C8B0] hover:border-[#F5C724]'
                  }`}
                >
                  {sz[0]}
                </button>
              ))}
            </div>
            <input
              type="range"
              aria-label="Button Scale"
              min={BUTTON_MIN_SCALE}
              max={BUTTON_MAX_SCALE}
              step={0.02}
              value={selectedCfg.scale}
              onPointerDown={() => {
                if (!sliderSnapshotPushedRef.current) {
                  pushUndoSnapshot(draft);
                  sliderSnapshotPushedRef.current = true;
                }
              }}
              onPointerUp={() => {
                sliderSnapshotPushedRef.current = false;
              }}
              onChange={(e) => {
                const scale = Number(e.target.value);
                updateSelectedButton(
                  { scale, size_preset: scaleToSize(scale) },
                  false
                );
              }}
              className="w-full h-4 accent-[#F5C724]"
            />
          </div>

          {/* INDEPENDENT OPACITY */}
          <div className="space-y-1.5 border-t border-[#352619] pt-2.5 [@media(max-height:480px)]:space-y-0.5 [@media(max-height:480px)]:pt-1.5">
            <div className="flex items-center justify-between font-mono text-[10px] [@media(max-height:480px)]:text-[9px] font-black tracking-widest">
              <span className="text-[#D6C8B0]">OPACITY</span>
              <span className="text-[#F5C724] tabular-nums">
                {Math.round(selectedCfg.opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              aria-label="Button Opacity"
              min={BUTTON_MIN_OPACITY}
              max={BUTTON_MAX_OPACITY}
              step={0.02}
              value={selectedCfg.opacity}
              onPointerDown={() => {
                if (!sliderSnapshotPushedRef.current) {
                  pushUndoSnapshot(draft);
                  sliderSnapshotPushedRef.current = true;
                }
              }}
              onPointerUp={() => {
                sliderSnapshotPushedRef.current = false;
              }}
              onChange={(e) =>
                updateSelectedButton({ opacity: Number(e.target.value) }, false)
              }
              className="w-full h-4 accent-[#F5C724]"
            />
          </div>
        </div>

        {/* Left Panel Footer Actions: RESET / CANCEL / SAVE */}
        <div className="border-t-2 border-[#352619] p-3 space-y-2 [@media(max-height:480px)]:p-2 [@media(max-height:480px)]:space-y-1 bg-[#140E09]">
          <div className="grid grid-cols-2 gap-1.5 [@media(max-height:480px)]:gap-1">
            <button
              type="button"
              onClick={resetAllDefaults}
              className="h-9 [@media(max-height:480px)]:h-7 rounded-lg [@media(max-height:480px)]:rounded-md border-2 border-[#4D3B29] bg-[#241A11] font-mono text-[11px] [@media(max-height:480px)]:text-[10px] font-black text-[#D6C8B0] hover:border-[#F5C724] hover:text-[#F7F3E8]"
            >
              RESET
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-9 [@media(max-height:480px)]:h-7 rounded-lg [@media(max-height:480px)]:rounded-md border-2 border-[#4D3B29] bg-[#241A11] font-mono text-[11px] [@media(max-height:480px)]:text-[10px] font-black text-[#F7F3E8] hover:border-[#E63946] hover:text-[#FCA5A5]"
            >
              CANCEL
            </button>
          </div>
          <button
            type="button"
            onClick={() => onSave(cloneSettings(draft))}
            className="h-10 [@media(max-height:480px)]:h-7 w-full rounded-lg [@media(max-height:480px)]:rounded-md border-2 border-[#0D0906] bg-[#F5C724] font-display text-xs [@media(max-height:480px)]:text-[11px] font-black tracking-wider text-[#18120C] shadow-[0_3px_0_#0D0906] [@media(max-height:480px)]:shadow-[0_2px_0_#0D0906] hover:bg-[#FDE047] active:translate-y-[1px] active:shadow-none"
          >
            SAVE
          </button>
        </div>
      </aside>

      {/* ====================================================================
          2. RIGHT SIDE: MAIN EDITING AREA + BOTTOM ACTION BAR
          ==================================================================== */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Main Full-Screen Gameplay Chamber Preview (Clean & Trap-Free) */}
        <div
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={handleStagePointerUp}
          className="relative flex-1 overflow-hidden touch-none"
          style={getAmberBlueprintStyle(1)}
        >
          {/* Trap-Free Gameplay Chamber Architecture (Floor, Floating Step, Golden Exit Door, Live Runner) */}
          <div className="pointer-events-none absolute inset-0">
            {/* Solid Espresso Floor Masonry */}
            <div
              className="absolute inset-x-0 bottom-0 border-t-[4px] border-[#18120C] bg-[#241A11]"
              style={{ height: '24%' }}
            >
              <div className="h-1.5 w-full bg-[#3D2B1D]" />
            </div>

            {/* Clean Elevated Stone Ledge */}
            <div
              className="absolute rounded-sm border-[3px] border-[#18120C] bg-[#241A11]"
              style={{
                left: '40%',
                bottom: '34%',
                width: '22%',
                height: '18px',
              }}
            >
              <div className="h-1 w-full bg-[#3D2B1D]" />
            </div>

            {/* Glowing Golden Exit Door */}
            <div
              className="absolute"
              style={{ right: '11%', bottom: '24%' }}
              aria-hidden="true"
            >
              <svg width="42" height="58" viewBox="0 0 28 38" shapeRendering="crispEdges">
                <rect x="0" y="0" width="28" height="38" fill="#18120C" />
                <rect x="2" y="2" width="24" height="36" fill="#F5C724" />
                <rect x="5" y="5" width="18" height="33" fill="#18120C" />
                <rect x="7" y="7" width="14" height="31" fill="#241A11" />
                <rect x="17" y="20" width="3" height="3" fill="#F5C724" />
              </svg>
            </div>

            {/* Live Preview Runner (responds to multitouch during LIVE TEST) */}
            <div
              className="absolute"
              style={{
                left: `${testRunner.px}%`,
                bottom: '24%',
                transform: `translate(-50%, ${testRunner.py}px) scaleX(${testRunner.facing})`,
              }}
              aria-hidden="true"
            >
              <svg width="34" height="44" viewBox="0 0 16 22" shapeRendering="crispEdges">
                <rect x="0" y="9" width="5" height="2" fill="#E63946" />
                <rect x="4" y="2" width="9" height="8" fill="#18120C" />
                <rect x="4" y="10" width="9" height="7" fill="#18120C" />
                <rect x="3" y="9" width="10" height="2" fill="#E63946" />
                <rect x="8" y="4" width="2" height="2" fill="#38BDF8" />
                <rect x="11" y="4" width="2" height="2" fill="#38BDF8" />
                <rect x="4" y="17" width="3" height="5" fill="#18120C" />
                <rect x="10" y="17" width="3" height="5" fill="#18120C" />
              </svg>
            </div>
          </div>

          {/* Safe-Area Boundary Guide */}
          <div
            className="pointer-events-none absolute rounded-xl border-2 border-dashed border-[#18120C]/35"
            style={{
              left: '4%',
              right: '4%',
              top: '12%',
              bottom: '5%',
            }}
          />

          {/* Top Status Pill */}
          <div className="pointer-events-none relative z-10 mt-2.5 flex justify-center px-3">
            <div
              className={`rounded-lg border-2 px-3.5 py-1 font-mono text-[10px] sm:text-xs font-black tracking-wide shadow-[0_3px_0_rgba(13,9,6,0.45)] ${
                testMode
                  ? 'border-[#22C55E] bg-[#18120C]/95 text-[#22C55E]'
                  : 'border-[#18120C] bg-[#18120C]/92 text-[#F7F3E8]'
              }`}
            >
              {testMode ? (
                <span>
                  LIVE TEST ACTIVE · Hold LEFT/RIGHT + JUMP simultaneously (buttons locked)
                </span>
              ) : (
                <span>
                  EDITING{' '}
                  <span className="text-[#F5C724]">{BUTTON_LABELS[selectedId]}</span>{' '}
                  · Drag pad to move · Pull corner handle to resize
                </span>
              )}
            </div>
          </div>

          {/* Positioned Touch Buttons (LEFT, RIGHT, JUMP) */}
          {BUTTON_IDS.map((id) => {
            const cfg = draft.controls[id];
            const geo = getShapeGeometry(id, cfg, stageBaseSize);
            const isSelected = !testMode && selectedId === id;
            const isActiveTest =
              testMode &&
              ((id === 'left' && testHeld.left) ||
                (id === 'right' && testHeld.right) ||
                (id === 'jump' && testHeld.jump));

            return (
              <div
                key={id}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (testMode) {
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                    testPointerMapRef.current.set(e.pointerId, id);
                    syncTestHeldFromMap();
                    return;
                  }
                  setSelectedId(id);
                  const stage = stageRef.current;
                  if (!stage) return;
                  pushUndoSnapshot(draft);
                  const rect = stage.getBoundingClientRect();
                  const cx = rect.left + cfg.pos[0] * rect.width;
                  const cy = rect.top + cfg.pos[1] * rect.height;
                  stage.setPointerCapture?.(e.pointerId);
                  dragStateRef.current = {
                    mode: 'drag',
                    id,
                    pointerId: e.pointerId,
                    offsetX: e.clientX - cx,
                    offsetY: e.clientY - cy,
                    startDist: 1,
                    startScale: cfg.scale,
                  };
                }}
                onPointerUp={(e) => {
                  if (!testMode) return;
                  testPointerMapRef.current.delete(e.pointerId);
                  syncTestHeldFromMap();
                }}
                onPointerCancel={(e) => {
                  if (!testMode) return;
                  testPointerMapRef.current.delete(e.pointerId);
                  syncTestHeldFromMap();
                }}
                data-testid={`studio-pad-${id}`}
                style={{
                  left: `${cfg.pos[0] * 100}%`,
                  top: `${cfg.pos[1] * 100}%`,
                  width: `${geo.width}px`,
                  height: `${geo.height}px`,
                  borderRadius: geo.borderRadius,
                  opacity: isActiveTest ? 1 : cfg.opacity,
                  transform: isActiveTest
                    ? 'translate(-50%, -50%) scale(0.93)'
                    : 'translate(-50%, -50%)',
                }}
                className={`absolute z-10 flex items-center justify-center border-[3px] shadow-[0_4px_0_rgba(24,18,12,0.85)] transition-colors ${
                  testMode ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
                } ${
                  isActiveTest
                    ? 'border-[#18120C] bg-[#F5C724] text-[#18120C]'
                    : isSelected
                    ? 'border-[#F5C724] bg-[#18120C] text-[#F5C724] ring-2 ring-[#F7F3E8]'
                    : 'border-[#18120C] bg-[#18120C]/90 text-[#F7F3E8]'
                }`}
              >
                <TouchButtonGlyph id={id} size={Math.round(24 * cfg.scale)} />

                {!testMode && (
                  <span className="pointer-events-none absolute -top-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[#18120C] bg-[#18120C] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#F5C724]">
                    {BUTTON_LABELS[id]}
                  </span>
                )}

                {/* Independent Corner Resize Handle */}
                {isSelected && (
                  <button
                    type="button"
                    aria-label={`Resize ${BUTTON_LABELS[id]} button`}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const stage = stageRef.current;
                      if (!stage) return;
                      pushUndoSnapshot(draft);
                      const rect = stage.getBoundingClientRect();
                      const cx = rect.left + cfg.pos[0] * rect.width;
                      const cy = rect.top + cfg.pos[1] * rect.height;
                      const startDist = Math.max(
                        12,
                        Math.hypot(e.clientX - cx, e.clientY - cy)
                      );
                      stage.setPointerCapture?.(e.pointerId);
                      dragStateRef.current = {
                        mode: 'resize',
                        id,
                        pointerId: e.pointerId,
                        offsetX: 0,
                        offsetY: 0,
                        startDist,
                        startScale: cfg.scale,
                      };
                    }}
                    className="absolute -bottom-2 -right-2 flex h-5 w-5 cursor-nwse-resize items-center justify-center rounded border-2 border-[#18120C] bg-[#F5C724] text-[10px] font-black text-[#18120C]"
                  >
                    ◢
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* 3. BOTTOM ACTION BAR: LIVE TEST | UNDO | RESET LAYOUT | SAVE LAYOUT */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t-[3px] border-[#0D0906] bg-[#18120C] px-3 py-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTestMode((t) => !t)}
              aria-pressed={testMode}
              className={`h-9 rounded-lg border-2 px-3 sm:px-4 font-mono text-[11px] font-black transition-colors whitespace-nowrap ${
                testMode
                  ? 'border-[#22C55E] bg-[#22C55E] text-[#18120C]'
                  : 'border-[#4D3B29] bg-[#241A11] text-[#F7F3E8] hover:border-[#F5C724]'
              }`}
            >
              {testMode ? '● TEST ON' : 'LIVE TEST'}
            </button>

            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="h-9 rounded-lg border-2 border-[#4D3B29] bg-[#241A11] px-3 font-mono text-[11px] font-black text-[#F7F3E8] hover:border-[#F5C724] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              UNDO
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetAllDefaults}
              className="h-9 rounded-lg border-2 border-[#4D3B29] bg-[#241A11] px-3 font-mono text-[11px] font-black text-[#D6C8B0] hover:border-[#F5C724] hover:text-[#F7F3E8] whitespace-nowrap"
            >
              RESET LAYOUT
            </button>

            <button
              type="button"
              onClick={() => onSave(cloneSettings(draft))}
              className="h-9 rounded-lg border-2 border-[#0D0906] bg-[#F5C724] px-4 font-display text-xs font-black tracking-wider text-[#18120C] hover:bg-[#FDE047] whitespace-nowrap"
            >
              SAVE LAYOUT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
