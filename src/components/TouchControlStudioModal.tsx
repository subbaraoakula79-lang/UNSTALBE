import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BUTTON_MAX_OPACITY,
  BUTTON_MAX_SCALE,
  BUTTON_MIN_OPACITY,
  BUTTON_MIN_SCALE,
  clampTouchButtonCenter,
  createDefaultControlsMap,
  getPresetNormalizedPositions,
  getTouchButtonPixelSize,
  getTouchShapeBorderRadius,
  POS_MAX_X,
  POS_MAX_Y,
  POS_MIN_X,
  POS_MIN_Y,
  resolveFloatingTouchLayout,
  scaleToSize,
  sizeToScale,
  validateAndSanitizeSaveData,
} from '../game/saveSystem';
import { getAmberBlueprintStyle } from '../game/theme';
import {
  AIR_ACCEL,
  FALL_GRAVITY_MULT,
  GRAVITY_ACCEL,
  GROUND_ACCEL,
  GROUND_DECEL,
  JUMP_HOLD_BOOST,
  JUMP_SPEED,
  MAX_FALL_SPEED,
  MIN_JUMP_THRUST_TIME,
  MOVE_SPEED,
  VARIABLE_JUMP_CUT,
} from '../game/physicsEngine';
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

const MAX_UNDO_STEPS = 30;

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
    const w = Math.round((id === 'jump' ? baseSize * 1.32 : baseSize * 1.24) * s);
    const h = Math.round((id === 'jump' ? baseSize * 0.9 : baseSize * 0.84) * s);
    return {
      width: w,
      height: h,
      borderRadius: getTouchShapeBorderRadius('pill', w, h),
    };
  }
  const side = Math.round((id === 'jump' ? baseSize * 1.07 : baseSize) * s);
  return {
    width: side,
    height: side,
    borderRadius: getTouchShapeBorderRadius(cfg.shape, side, side),
  };
}

export const TouchButtonGlyph: React.FC<{ id: TouchButtonId; size?: number }> = ({
  id,
  size = 26,
}) => {
  if (id === 'left') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <polygon points="3,12 13,4 13,9 21,9 21,15 13,15 13,20" />
      </svg>
    );
  }
  if (id === 'right') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <polygon points="21,12 11,4 11,9 3,9 3,15 11,15 11,20" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <polygon points="12,3 21,13 15.5,13 15.5,17.5 8.5,17.5 8.5,13 3,13" />
      <rect x="6" y="19.5" width="12" height="2.6" rx="1" />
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
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const preTestCollapsedRef = useRef(false);
  const [testMode, setTestMode] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageDims, setStageDims] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  // Live Test Mode runner state inside 1:1 full-screen gameplay chamber preview
  const [testRunner, setTestRunner] = useState({
    px: 26,
    py: 0,
    vx: 0,
    vy: 0,
    onGround: true,
    jumpAirTimer: 0,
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
  const prevTestJumpRef = useRef(false);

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
    const updateDims = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageDims({ width: rect.width, height: rect.height });
      }
    };
    updateDims();
    const ro = new ResizeObserver(updateDims);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Exact 1:1 layout resolver shared identically with live Gameplay in App.tsx
  const resolvedLayout = useMemo(
    () => resolveFloatingTouchLayout(draft.controls, stageDims.width, stageDims.height),
    [draft.controls, stageDims.width, stageDims.height]
  );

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

  const toggleTestMode = useCallback(() => {
    setTestMode((wasTest) => {
      const nextTest = !wasTest;
      if (nextTest) {
        preTestCollapsedRef.current = panelCollapsed;
        setPanelCollapsed(true);
      } else {
        setPanelCollapsed(preTestCollapsedRef.current);
      }
      return nextTest;
    });
  }, [panelCollapsed]);

  // Live Test Mode physics loop (exact physicsEngine constants + elevated ledge)
  useEffect(() => {
    if (!testMode) {
      testPointerMapRef.current.clear();
      prevTestJumpRef.current = false;
      setTestHeld({ left: false, right: false, jump: false });
      setTestRunner({ px: 26, py: 0, vx: 0, vy: 0, onGround: true, jumpAirTimer: 0, facing: 1 });
      return;
    }

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const held = testHeldRef.current;
      const jumpJustPressed = held.jump && !prevTestJumpRef.current;
      const jumpJustReleased = !held.jump && prevTestJumpRef.current;
      prevTestJumpRef.current = held.jump;

      setTestRunner((prev) => {
        const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0);
        const facing: 1 | -1 = dir !== 0 ? (dir > 0 ? 1 : -1) : prev.facing;
        const targetVx = dir * MOVE_SPEED;
        const isReversing =
          dir !== 0 && Math.abs(prev.vx) > 1 && Math.sign(dir) !== Math.sign(prev.vx);
        const accel = prev.onGround
          ? dir === 0 || isReversing
            ? GROUND_DECEL
            : GROUND_ACCEL
          : AIR_ACCEL;
        let vx = prev.vx;
        const maxDv = accel * dt;
        if (Math.abs(targetVx - vx) <= maxDv) vx = targetVx;
        else vx += Math.sign(targetVx - vx) * maxDv;

        const px = clamp(prev.px + (vx / 640) * 100 * dt, 6, 94);

        let vy = prev.vy;
        let py = prev.py;
        let onGround = prev.onGround;
        let jumpAirTimer = prev.jumpAirTimer;
        let jumpedNow = false;

        if (jumpJustPressed && onGround) {
          vy = -JUMP_SPEED;
          onGround = false;
          jumpAirTimer = 0;
          jumpedNow = true;
        }
        if (!onGround) {
          jumpAirTimer += dt;
          if (held.jump && jumpAirTimer < 0.15) {
            vy -= JUMP_HOLD_BOOST * dt;
          }
          if (jumpJustReleased && !jumpedNow && jumpAirTimer >= MIN_JUMP_THRUST_TIME && vy < 0) {
            vy *= VARIABLE_JUMP_CUT;
          }
          const grav = GRAVITY_ACCEL * (vy > 0 || !held.jump ? FALL_GRAVITY_MULT : 1);
          vy = Math.min(vy + grav * dt, MAX_FALL_SPEED);
        }

        const prevPy = py;
        py += vy * dt;

        const stageH = stageRef.current?.getBoundingClientRect().height ?? 360;
        const ledgeOffsetPx = -Math.round(stageH * 0.1) - 18;
        const onLedgeSpan = px >= 40 && px <= 62;

        if (vy >= 0 && onLedgeSpan && prevPy <= ledgeOffsetPx + 2 && py >= ledgeOffsetPx) {
          py = ledgeOffsetPx;
          vy = 0;
          onGround = true;
          jumpAirTimer = 0;
        } else if (py >= 0) {
          py = 0;
          vy = 0;
          onGround = true;
          jumpAirTimer = 0;
        } else if (onGround && py < -1 && (!onLedgeSpan || Math.abs(py - ledgeOffsetPx) > 2)) {
          onGround = false;
        }

        return { px, py, vx, vy, onGround, jumpAirTimer, facing };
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
    if (testMode) {
      const tracked = testPointerMapRef.current.get(e.pointerId);
      if (tracked === 'left' || tracked === 'right') {
        const lr = resolvedLayout.left;
        const rr = resolvedLayout.right;
        const stage = stageRef.current;
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const lx = rect.left + lr.centerX;
        const ly = rect.top + lr.centerY;
        const rx = rect.left + rr.centerX;
        const ry = rect.top + rr.centerY;
        const distL = Math.hypot(e.clientX - lx, e.clientY - ly);
        const distR = Math.hypot(e.clientX - rx, e.clientY - ry);
        const maxReach = Math.max(lr.width, rr.width) * 1.25;
        if (Math.min(distL, distR) <= maxReach) {
          const nextAction: TouchButtonId = distL <= distR ? 'left' : 'right';
          if (nextAction !== tracked) {
            testPointerMapRef.current.set(e.pointerId, nextAction);
            syncTestHeldFromMap();
          }
        }
      }
      return;
    }

    const ds = dragStateRef.current;
    const stage = stageRef.current;
    if (!ds || !stage || ds.pointerId !== e.pointerId) return;

    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    if (ds.mode === 'drag') {
      const cfg = draft.controls[ds.id];
      const sz = getTouchButtonPixelSize(ds.id, cfg.scale, cfg.shape, rect.height / 1080);
      const clamped = clampTouchButtonCenter(
        e.clientX - ds.offsetX - rect.left,
        e.clientY - ds.offsetY - rect.top,
        sz.width,
        sz.height,
        rect.width,
        rect.height,
        resolvedLayout.pads
      );
      const nx = clamp(clamped.x / rect.width, POS_MIN_X, POS_MAX_X);
      const ny = clamp(clamped.y / rect.height, POS_MIN_Y, POS_MAX_Y);
      setDraft((prev) => ({
        ...prev,
        control_layout: 'custom',
        swap_controls: false,
        controls: {
          ...prev.controls,
          [ds.id]: {
            ...prev.controls[ds.id],
            pos: [Number(nx.toFixed(4)), Number(ny.toFixed(4))],
          },
        },
      }));
    } else {
      const resolvedBtn = resolvedLayout[ds.id];
      const cx = rect.left + resolvedBtn.centerX;
      const cy = rect.top + resolvedBtn.centerY;
      const curDist = Math.max(14, Math.hypot(e.clientX - cx, e.clientY - cy));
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

  const handleStagePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (testMode && testPointerMapRef.current.has(e.pointerId)) {
      testPointerMapRef.current.delete(e.pointerId);
      syncTestHeldFromMap();
      return;
    }
    const ds = dragStateRef.current;
    if (ds?.pointerId === e.pointerId) {
      if (ds.mode === 'drag' && stageDims.width > 0 && stageDims.height > 0) {
        // Persist collision-free resolved centers cleanly into draft
        setDraft((prev) => {
          const solved = resolveFloatingTouchLayout(
            prev.controls,
            stageDims.width,
            stageDims.height
          );
          return {
            ...prev,
            controls: {
              left: {
                ...prev.controls.left,
                pos: [
                  Number(clamp(solved.left.centerX / stageDims.width, POS_MIN_X, POS_MAX_X).toFixed(4)),
                  Number(clamp(solved.left.centerY / stageDims.height, POS_MIN_Y, POS_MAX_Y).toFixed(4)),
                ],
              },
              right: {
                ...prev.controls.right,
                pos: [
                  Number(clamp(solved.right.centerX / stageDims.width, POS_MIN_X, POS_MAX_X).toFixed(4)),
                  Number(clamp(solved.right.centerY / stageDims.height, POS_MIN_Y, POS_MAX_Y).toFixed(4)),
                ],
              },
              jump: {
                ...prev.controls.jump,
                pos: [
                  Number(clamp(solved.jump.centerX / stageDims.width, POS_MIN_X, POS_MAX_X).toFixed(4)),
                  Number(clamp(solved.jump.centerY / stageDims.height, POS_MIN_Y, POS_MAX_Y).toFixed(4)),
                ],
              },
            },
          };
        });
      }
      dragStateRef.current = null;
    }
  };

  return (
    <div
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerEnd}
      onPointerCancel={handleStagePointerEnd}
      onLostPointerCapture={handleStagePointerEnd}
      className="fixed inset-0 z-50 overflow-hidden select-none touch-none"
      style={getAmberBlueprintStyle(1)}
      role="dialog"
      aria-modal="true"
      aria-label="Touch Control Studio"
      data-testid="touch-control-studio"
    >
      {/* ====================================================================
          1. FULL-SCREEN 1:1 GAMEPLAY CHAMBER PREVIEW (Level Devil Parchment + Ink)
          ==================================================================== */}
      <div className="pointer-events-none absolute inset-0">
        {/* Solid Flush Deep Ink Floor */}
        <div
          className="absolute inset-x-0 bottom-0 border-t-[3px] border-[#16141A] bg-[#16141A]"
          style={{ height: '24%' }}
        >
          <div className="h-[3px] w-full bg-[#2C2733]" />
        </div>

        {/* Clean Elevated Ledge */}
        <div
          className="absolute border-2 border-[#16141A] bg-[#16141A]"
          style={{
            left: '40%',
            bottom: '34%',
            width: '22%',
            height: '18px',
          }}
        >
          <div className="h-[3px] w-full bg-[#2C2733]" />
        </div>

        {/* Signal Amber Exit Door */}
        <div
          className="absolute"
          style={{ right: '11%', bottom: '24%' }}
          aria-hidden="true"
        >
          <svg width="42" height="58" viewBox="0 0 28 38" shapeRendering="crispEdges">
            <rect x="0" y="0" width="28" height="38" fill="#16141A" />
            <rect x="2" y="2" width="24" height="36" fill="#F4B829" />
            <rect x="5" y="5" width="18" height="33" fill="#16141A" />
            <rect x="7" y="7" width="14" height="31" fill="#232029" />
            <rect x="17" y="20" width="3" height="3" fill="#F4B829" />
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
            <rect x="0" y="9" width="5" height="2" fill="#DF4A3E" />
            <rect x="4" y="2" width="9" height="8" fill="#16141A" />
            <rect x="4" y="10" width="9" height="7" fill="#16141A" />
            <rect x="3" y="9" width="10" height="2" fill="#DF4A3E" />
            <rect x="8" y="4" width="2" height="2" fill="#38BDF8" />
            <rect x="11" y="4" width="2" height="2" fill="#38BDF8" />
            <rect x="4" y="17" width="3" height="5" fill="#16141A" />
            <rect x="10" y="17" width="3" height="5" fill="#16141A" />
          </svg>
        </div>

        {/* Exact Live Minimal HUD Reference (Top-Left LEVEL 01 & Top-Right PAUSE) */}
        <div
          className="absolute rounded-lg border-[3px] border-[#16141A] bg-[#16141A] px-3 py-1 font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-[#F4B829] shadow-[0_4px_0_rgba(22,20,26,0.45)]"
          style={{
            left: `${Math.round(resolvedLayout.pads.left)}px`,
            top: `${Math.round(resolvedLayout.pads.top)}px`,
          }}
        >
          LEVEL 01
        </div>
        <div
          className="absolute flex h-10 w-10 items-center justify-center rounded-lg border-[3px] border-[#16141A] bg-[#FBF8F0] text-[#16141A] shadow-[0_4px_0_#16141A]"
          style={{
            right: `${Math.round(resolvedLayout.pads.right)}px`,
            top: `${Math.round(resolvedLayout.pads.top)}px`,
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <rect x="6" y="4" width="4" height="16" rx="1" />
            <rect x="14" y="4" width="4" height="16" rx="1" />
          </svg>
        </div>

        {/* Safe-Area Usable Touch Boundary Guide */}
        <div
          className={`absolute rounded-xl border-2 border-dashed ${
            testMode ? 'border-[#22C55E]/70' : 'border-[#16141A]/35'
          }`}
          style={{
            left: `${resolvedLayout.safeRect.x}px`,
            top: `${resolvedLayout.safeRect.y}px`,
            width: `${resolvedLayout.safeRect.width}px`,
            height: `${resolvedLayout.safeRect.height}px`,
          }}
        />
      </div>

      {/* ====================================================================
          2. COLLAPSIBLE FLOATING INSPECTOR PANEL (Level Devil Dark Charcoal Toolbar)
          ==================================================================== */}
      <div
        className="pointer-events-auto absolute left-1/2 z-30 -translate-x-1/2 w-[min(94vw,680px)] [@media(max-height:460px)]:w-[min(70vw,610px)] max-h-[64vh] flex flex-col rounded-xl border-[3px] border-[#16141A] bg-[#232029] text-[#FBF8F0] shadow-[0_6px_0_#16141A]"
        style={{ top: `${Math.max(8, Math.round(resolvedLayout.pads.top))}px` }}
        onPointerDown={(e) => e.stopPropagation()}
        data-testid="studio-floating-panel"
        data-collapsed={panelCollapsed ? 'true' : 'false'}
      >
        {/* Always-Visible Thumb-Friendly Floating Action Strip */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 [@media(max-height:460px)]:px-3 [@media(max-height:460px)]:py-1.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              data-testid="studio-collapse-toggle"
              onClick={() => setPanelCollapsed((c) => !c)}
              className="h-10 [@media(max-height:460px)]:h-8 shrink-0 rounded-lg border-2 border-[#16141A] bg-[#FBF8F0] px-3 font-mono text-[11px] font-black text-[#16141A] hover:bg-[#F4B829]"
            >
              {panelCollapsed ? '▾ EDIT' : '▴ HIDE'}
            </button>
            <span
              className={`truncate font-mono text-[11px] sm:text-xs font-black tracking-wider ${
                testMode ? 'text-[#22C55E]' : 'text-[#F4B829]'
              }`}
            >
              {testMode ? '● LIVE TEST' : `EDIT: ${BUTTON_LABELS[selectedId]}`}
            </span>
          </div>

          <div className="flex items-center gap-2 [@media(max-height:460px)]:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={toggleTestMode}
              aria-pressed={testMode}
              className={`h-10 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#16141A] px-3 font-mono text-[11px] font-black transition-colors ${
                testMode
                  ? 'bg-[#22C55E] text-[#16141A]'
                  : 'bg-[#2C2733] text-[#F4B829] hover:bg-[#3A3442]'
              }`}
            >
              {testMode ? '● TEST' : 'TEST'}
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="h-10 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#16141A] bg-[#2C2733] px-3 font-mono text-[11px] font-black text-[#FBF8F0] hover:bg-[#3A3442] disabled:opacity-35 disabled:cursor-not-allowed"
            >
              UNDO
            </button>
            <button
              type="button"
              onClick={onClose}
              className="h-10 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#16141A] bg-[#2C2733] px-3 font-mono text-[11px] font-black text-[#B4AC96] hover:text-[#FBF8F0]"
            >
              CANCEL
            </button>
            <button
              type="button"
              onClick={() => onSave(cloneSettings(draft))}
              className="h-10 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#16141A] bg-[#DF4A3E] px-4 font-display text-[11px] sm:text-xs font-bold tracking-wider text-[#FBF8F0] hover:bg-[#EC5B4F]"
            >
              SAVE
            </button>
          </div>
        </div>

        {/* Collapsible Inspector Controls */}
        {!panelCollapsed && (
          <div className="overflow-y-auto border-t-2 border-[#16141A] px-3.5 py-2.5 space-y-2.5 [@media(max-height:460px)]:px-3 [@media(max-height:460px)]:py-1.5 [@media(max-height:460px)]:space-y-1.5">
            {/* Row 1: Button Target & Shape */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="font-mono text-[10px] font-black tracking-widest text-[#B4AC96]">
                  BUTTON
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {BUTTON_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setSelectedId(id)}
                      className={`h-10 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#16141A] font-mono text-[11px] [@media(max-height:460px)]:text-[10px] font-black transition-colors ${
                        selectedId === id
                          ? 'bg-[#F4B829] text-[#16141A]'
                          : 'bg-[#2C2733] text-[#FBF8F0] hover:bg-[#3A3442]'
                      }`}
                    >
                      {BUTTON_LABELS[id]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="font-mono text-[10px] font-black tracking-widest text-[#B4AC96]">
                  SHAPE
                </div>
                <div className="grid grid-cols-3 gap-1.5">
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
                      className={`h-10 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#16141A] font-mono text-[11px] [@media(max-height:460px)]:text-[10px] font-black transition-colors ${
                        selectedCfg.shape === sh.id
                          ? 'bg-[#F4B829] text-[#16141A]'
                          : 'bg-[#2C2733] text-[#FBF8F0] hover:bg-[#3A3442]'
                      }`}
                    >
                      {sh.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Independent Size & Opacity */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] font-black tracking-widest">
                  <span className="text-[#B4AC96]">SIZE</span>
                  <span className="text-[#F4B829] tabular-nums">
                    {Math.round(selectedCfg.scale * 100)}%
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {(['small', 'medium', 'large'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => handleSizePresetClick(sz)}
                      className={`h-9 w-9 [@media(max-height:460px)]:h-7 [@media(max-height:460px)]:w-7 shrink-0 rounded-md border-2 border-[#16141A] font-mono text-[11px] font-black uppercase ${
                        selectedCfg.size_preset === sz
                          ? 'bg-[#F4B829] text-[#16141A]'
                          : 'bg-[#2C2733] text-[#FBF8F0] hover:bg-[#3A3442]'
                      }`}
                    >
                      {sz[0]}
                    </button>
                  ))}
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
                    className="w-full h-6 cursor-pointer accent-[#F4B829]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between font-mono text-[10px] font-black tracking-widest">
                  <span className="text-[#B4AC96]">OPACITY</span>
                  <span className="text-[#F4B829] tabular-nums">
                    {Math.round(selectedCfg.opacity * 100)}%
                  </span>
                </div>
                <div className="flex h-9 [@media(max-height:460px)]:h-7 items-center">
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
                    className="w-full h-6 cursor-pointer accent-[#F4B829]"
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Handedness Presets + Reset */}
            <div className="flex items-center gap-2 border-t-2 border-[#16141A] pt-2">
              {(
                [
                  { id: 'standard', label: 'STANDARD' },
                  { id: 'left_handed', label: 'LEFT-HAND' },
                  { id: 'right_handed', label: 'RIGHT-HAND' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`h-10 [@media(max-height:460px)]:h-8 flex-1 rounded-lg border-2 border-[#16141A] font-mono text-[11px] [@media(max-height:460px)]:text-[10px] font-black transition-colors ${
                    draft.control_layout === p.id
                      ? 'bg-[#F4B829] text-[#16141A]'
                      : 'bg-[#2C2733] text-[#B4AC96] hover:text-[#FBF8F0]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={resetAllDefaults}
                className="h-10 [@media(max-height:460px)]:h-8 shrink-0 rounded-lg border-2 border-[#16141A] bg-[#2C2733] px-3.5 font-mono text-[11px] [@media(max-height:460px)]:text-[10px] font-black text-[#B4AC96] hover:text-[#FBF8F0]"
              >
                RESET
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ====================================================================
          3. 1:1 FLOATING TOUCH PADS (Warm Cream Left/Right, Signal Crimson Jump)
          ==================================================================== */}
      {BUTTON_IDS.map((id) => {
        const cfg = draft.controls[id];
        const rect = resolvedLayout[id];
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
                if (id === 'jump') {
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                } else {
                  stageRef.current?.setPointerCapture?.(e.pointerId);
                }
                testPointerMapRef.current.set(e.pointerId, id);
                syncTestHeldFromMap();
                return;
              }
              setSelectedId(id);
              const stage = stageRef.current;
              if (!stage) return;
              pushUndoSnapshot(draft);
              const sRect = stage.getBoundingClientRect();
              const cx = sRect.left + rect.centerX;
              const cy = sRect.top + rect.centerY;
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
            onLostPointerCapture={(e) => {
              if (!testMode) return;
              testPointerMapRef.current.delete(e.pointerId);
              syncTestHeldFromMap();
            }}
            data-testid={`studio-pad-${id}`}
            data-shape={rect.shape}
            style={{
              left: `${rect.x}px`,
              top: `${rect.y}px`,
              width: `${rect.width}px`,
              height: `${rect.height}px`,
              borderRadius: rect.borderRadius,
              opacity: isActiveTest ? 1 : rect.opacity,
              transform: isActiveTest ? 'scale(0.94)' : 'scale(1)',
              boxShadow: isActiveTest ? 'none' : '0 4px 0 #16141A',
            }}
            className={`absolute z-20 flex items-center justify-center border-[3px] border-[#16141A] transition-colors ${
              testMode ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
            } ${
              isActiveTest
                ? 'bg-[#F4B829] text-[#16141A]'
                : isSelected
                ? id === 'jump'
                  ? 'bg-[#DF4A3E] text-[#FBF8F0] ring-2 ring-[#F4B829] ring-offset-2 ring-offset-transparent'
                  : 'bg-[#FBF8F0] text-[#16141A] ring-2 ring-[#F4B829] ring-offset-2 ring-offset-transparent'
                : id === 'jump'
                ? 'bg-[#DF4A3E] text-[#FBF8F0]'
                : 'bg-[#FBF8F0] text-[#16141A]'
            }`}
          >
            <TouchButtonGlyph
              id={id}
              size={Math.round(Math.min(rect.width, rect.height) * (id === 'jump' ? 0.46 : 0.44))}
            />

            {/* Floating Label Badge */}
            {!testMode && (
              <span
                className={`pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border-2 border-[#16141A] px-1.5 py-0.5 font-mono text-[9px] font-black ${
                  isSelected
                    ? 'bg-[#F4B829] text-[#16141A]'
                    : 'bg-[#232029] text-[#FBF8F0]'
                }`}
              >
                {BUTTON_LABELS[id]}
              </span>
            )}

            {/* Selection Indicator Dashed Frame */}
            {isSelected && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-2 rounded-lg border-2 border-dashed border-[#DF4A3E]"
              />
            )}

            {/* Enlarged Independent Corner Resize Handle (>= 48x48px hit area) */}
            {isSelected && (
              <button
                type="button"
                aria-label={`Resize ${BUTTON_LABELS[id]} button`}
                data-testid={`studio-resize-${id}`}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const stage = stageRef.current;
                  if (!stage) return;
                  pushUndoSnapshot(draft);
                  const sRect = stage.getBoundingClientRect();
                  const cx = sRect.left + rect.centerX;
                  const cy = sRect.top + rect.centerY;
                  const startDist = Math.max(14, Math.hypot(e.clientX - cx, e.clientY - cy));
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
                className="absolute -bottom-6 -right-6 flex h-14 w-14 cursor-nwse-resize items-center justify-center bg-transparent"
              >
                <span className="flex h-8 w-8 [@media(max-height:460px)]:h-6 [@media(max-height:460px)]:w-6 items-center justify-center rounded-lg border-2 border-[#16141A] bg-[#F4B829] text-xs [@media(max-height:460px)]:text-[10px] font-black text-[#16141A] shadow-[0_3px_0_#16141A]">
                  ◢
                </span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
