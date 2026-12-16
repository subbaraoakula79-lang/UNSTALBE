import React, { useEffect, useRef, useState } from 'react';
import { CHARACTERS, LEVELS } from '../game/levelsData';
import {
  DEFAULT_DASH_FX_COLOR,
  DEFAULT_JUMP_FX_COLOR,
  getPresetNormalizedPositions,
  TOTAL_LEVELS,
  TRAIL_FX_COLOR_PRESETS,
} from '../game/saveSystem';
import {
  CharacterDefinition,
  CharacterId,
  GameSettings,
  LevelDefinition,
  SaveDataV1,
  TouchControlLayout,
} from '../game/types';
import { SegmentedVaultProgress, VaultScreenFrame } from './TitleArtwork';

export type ActiveModalType =
  | 'NONE'
  | 'WORLD_LEVEL_SELECT'
  | 'WORLD_MAP'
  | 'CHARACTER_SELECT'
  | 'SETTINGS'
  | 'TOUCH_STUDIO'
  | 'PROGRESS'
  | 'APK_DOWNLOAD';

interface PixelPortraitProps {
  character: CharacterDefinition;
  size?: number;
  selected?: boolean;
}

export const CharacterPixelPortrait: React.FC<PixelPortraitProps> = ({
  character,
  size = 56,
  selected = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`mx-auto block shrink-0 rounded-md border-[3px] border-[#16141A] transition-all ${
        selected
          ? 'bg-[#E6DEC8] shadow-[0_3px_0_#16141A]'
          : 'bg-[#E6DEC8]'
      }`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="22" height="22" fill="#E6DEC8" />
      {character.id === 'char_pip' ? (
        <>
          <rect x="11" y="2" width="2" height="3" fill="#B4AC96" />
          <rect x="10" y="1" width="4" height="2" fill="#38BDF8" />
          <rect x="5" y="5" width="14" height="14" fill="#FBF8F0" />
          <rect x="5" y="5" width="14" height="1" fill="#16141A" />
          <rect x="6" y="15" width="12" height="5" fill="#94A3B8" />
          <rect x="6" y="7" width="12" height="6" fill="#16141A" />
          <rect x="8" y="9" width="3" height="2" fill="#38BDF8" />
          <rect x="13" y="9" width="3" height="2" fill="#38BDF8" />
        </>
      ) : character.id === 'char_mira' ? (
        <>
          <rect x="5" y="4" width="14" height="9" fill="#DF4A3E" />
          <rect x="4" y="7" width="3" height="8" fill="#A82F25" />
          <rect x="7" y="7" width="10" height="7" fill="#FBF8F0" />
          <rect x="9" y="9" width="2" height="3" fill="#16141A" />
          <rect x="14" y="9" width="2" height="3" fill="#16141A" />
          <rect x="6" y="14" width="12" height="6" fill="#7A2018" />
          <rect x="5" y="13" width="14" height="2" fill="#F4B829" />
        </>
      ) : character.id === 'char_bolt' ? (
        <>
          <rect x="5" y="3" width="14" height="5" fill="#22C55E" />
          <rect x="5" y="6" width="15" height="3" fill="#F4B829" />
          <rect x="7" y="7" width="4" height="2" fill="#FEF08A" />
          <rect x="13" y="7" width="4" height="2" fill="#FEF08A" />
          <rect x="6" y="9" width="12" height="6" fill="#FDE68A" />
          <rect x="9" y="10" width="2" height="3" fill="#16141A" />
          <rect x="14" y="10" width="2" height="3" fill="#16141A" />
          <rect x="6" y="15" width="12" height="5" fill="#FB923C" />
        </>
      ) : character.id === 'char_echo' ? (
        <>
          <rect x="6" y="4" width="12" height="14" fill="#FBF8F0" />
          <rect x="5" y="6" width="14" height="11" fill="#FBF8F0" />
          <rect x="5" y="17" width="3" height="3" fill="#38BDF8" />
          <rect x="10" y="17" width="4" height="3" fill="#38BDF8" />
          <rect x="16" y="17" width="3" height="3" fill="#38BDF8" />
          <rect x="9" y="8" width="2" height="4" fill="#16141A" />
          <rect x="14" y="8" width="2" height="4" fill="#16141A" />
        </>
      ) : (
        <>
          <rect x="2" y="12" width="5" height="2" fill="#DF4A3E" />
          <rect x="1" y="13" width="3" height="2" fill="#DF4A3E" />
          <rect x="7" y="4" width="10" height="10" fill="#16141A" />
          <rect x="8" y="14" width="8" height="6" fill="#16141A" />
          <rect x="6" y="12" width="12" height="2" fill="#DF4A3E" />
          <rect x="10" y="7" width="2" height="3" fill="#38BDF8" />
          <rect x="14" y="7" width="2" height="3" fill="#38BDF8" />
        </>
      )}
    </svg>
  );
};

/**
 * Live Animated Runner + Particle Trail FX Preview Canvas
 * Shows the selected runner sprinting & hopping inside a mini Level Devil chamber
 * while emitting live custom Dash FX and Jump FX colored pixels!
 */
const TrailFxPreviewCanvas: React.FC<{
  character: CharacterDefinition;
  dashColor: string;
  jumpColor: string;
  reducedMotion: boolean;
}> = ({ character, dashColor, jumpColor, reducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ character, dashColor, jumpColor, reducedMotion });
  propsRef.current = { character, dashColor, jumpColor, reducedMotion };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    interface PreviewParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      life: number;
      maxLife: number;
      gravity: number;
    }

    const W = 280;
    const H = 96;
    const floorY = 74;
    let x = 56;
    let y = floorY - 22;
    let dir = 1;
    let vy = 0;
    let onGround = true;
    let hopCooldown = 0.65;
    let trailAccum = 0;
    let walkDist = 0;
    const particles: PreviewParticle[] = [];

    const spawnBurst = (bx: number, by: number, color: string, count: number) => {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI + (Math.PI * (i + 0.5)) / count + (Math.random() - 0.5) * 0.35;
        const spd = 28 + Math.random() * 52;
        particles.push({
          x: bx + (Math.random() - 0.5) * 6,
          y: by,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 14,
          size: i % 3 === 0 ? 4 : 3,
          color: i === 0 ? '#FBF8F0' : color,
          life: 0.34 + Math.random() * 0.16,
          maxLife: 0.5,
          gravity: 165,
        });
      }
    };

    // Seed initial visible preview particles so the very first frame shows both colors clearly
    const seedInitial = () => {
      const { dashColor: dc, jumpColor: jc } = propsRef.current;
      particles.length = 0;
      for (let i = 0; i < 4; i++) {
        particles.push({
          x: x - dir * (10 + i * 9),
          y: floorY - 8 - (i % 2) * 5,
          vx: -dir * 18,
          vy: -6,
          size: 4 - (i === 3 ? 1 : 0),
          color: dc,
          life: 0.38 - i * 0.06,
          maxLife: 0.4,
          gravity: 12,
        });
      }
      spawnBurst(x + 8, floorY - 2, jc, 5);
    };
    seedInitial();

    let raf = 0;
    let last = performance.now();

    const drawRunner = (rx: number, ry: number, facing: number, charId: CharacterId) => {
      ctx.save();
      const cx = Math.round(rx + 8);
      const cy = Math.round(ry + 22);
      ctx.translate(cx, cy);
      ctx.scale(facing, 1);
      const bob = onGround ? Math.round(Math.sin(walkDist * 0.25) * 1.2) : 0;
      const bx = -8;
      const by = -22 + bob;

      if (charId === 'char_pip') {
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(bx + 6, by - 4, 4, 2);
        ctx.fillStyle = '#FBF8F0';
        ctx.fillRect(bx, by, 16, 18);
        ctx.fillStyle = '#16141A';
        ctx.fillRect(bx + 3, by + 3, 11, 6);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(bx + 5, by + 5, 2, 2);
        ctx.fillRect(bx + 10, by + 5, 2, 2);
      } else if (charId === 'char_mira') {
        ctx.fillStyle = '#DF4A3E';
        ctx.fillRect(bx, by, 16, 10);
        ctx.fillStyle = '#FBF8F0';
        ctx.fillRect(bx + 4, by + 4, 11, 6);
        ctx.fillStyle = '#16141A';
        ctx.fillRect(bx + 6, by + 5, 2, 3);
        ctx.fillRect(bx + 11, by + 5, 2, 3);
        ctx.fillStyle = '#7A2018';
        ctx.fillRect(bx + 1, by + 10, 14, 8);
      } else if (charId === 'char_bolt') {
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(bx, by, 16, 5);
        ctx.fillStyle = '#F4B829';
        ctx.fillRect(bx + 1, by + 3, 14, 3);
        ctx.fillStyle = '#FDE68A';
        ctx.fillRect(bx + 3, by + 6, 12, 5);
        ctx.fillStyle = '#16141A';
        ctx.fillRect(bx + 6, by + 7, 2, 3);
        ctx.fillRect(bx + 11, by + 7, 2, 3);
        ctx.fillStyle = '#FB923C';
        ctx.fillRect(bx + 1, by + 11, 14, 7);
      } else if (charId === 'char_echo') {
        ctx.fillStyle = '#FBF8F0';
        ctx.fillRect(bx, by, 16, 19);
        ctx.fillStyle = '#16141A';
        ctx.fillRect(bx + 5, by + 5, 2, 4);
        ctx.fillRect(bx + 10, by + 5, 2, 4);
      } else {
        ctx.fillStyle = '#DF4A3E';
        ctx.fillRect(bx - 6, by + 7, 7, 3);
        ctx.fillStyle = '#16141A';
        ctx.fillRect(bx + 1, by + 1, 14, 17);
        ctx.fillStyle = '#DF4A3E';
        ctx.fillRect(bx + 2, by + 9, 12, 2);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(bx + 6, by + 4, 2, 3);
        ctx.fillRect(bx + 11, by + 4, 2, 3);
      }
      const step = onGround ? Math.round(Math.sin(walkDist * 0.32) * 2) : 0;
      ctx.fillStyle = charId === 'char_niko' ? '#16141A' : '#16141A';
      ctx.fillRect(bx + 2 + step, -4, 3, 4);
      ctx.fillRect(bx + 11 - step, -4, 3, 4);
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - last) / 1000));
      last = now;
      const { character: ch, dashColor: dc, jumpColor: jc, reducedMotion: rm } = propsRef.current;

      if (!rm) {
        const speed = 104;
        x += dir * speed * dt;
        walkDist += speed * dt;
        if (x > W - 54) {
          x = W - 54;
          dir = -1;
          spawnBurst(x + 8, floorY - 6, dc, 4);
        } else if (x < 34) {
          x = 34;
          dir = 1;
          spawnBurst(x + 8, floorY - 6, dc, 4);
        }

        hopCooldown -= dt;
        if (onGround && hopCooldown <= 0) {
          vy = -195;
          onGround = false;
          hopCooldown = 1.15;
          spawnBurst(x + 8, floorY, jc, 7);
        }

        if (!onGround) {
          vy += 560 * dt;
          y += vy * dt;
          if (y >= floorY - 22) {
            y = floorY - 22;
            vy = 0;
            onGround = true;
            spawnBurst(x + 8, floorY, jc, 5);
          }
        }

        trailAccum += dt;
        if (trailAccum >= 0.055) {
          trailAccum = 0;
          particles.push({
            x: x + (dir > 0 ? 1 : 14),
            y: y + 11 + (Math.random() - 0.5) * 8,
            vx: -dir * (18 + Math.random() * 22),
            vy: (Math.random() - 0.5) * 14,
            size: Math.random() > 0.4 ? 4 : 3,
            color: dc,
            life: 0.34,
            maxLife: 0.34,
            gravity: 16,
          });
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += p.gravity * dt;
        }
      }

      // Draw Warm Parchment Mini Chamber
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#E6DEC8';
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural grid
      ctx.fillStyle = 'rgba(22, 20, 26, 0.06)';
      for (let gx = 28; gx < W; gx += 28) ctx.fillRect(gx, 0, 1, floorY);
      for (let gy = 24; gy < floorY; gy += 24) ctx.fillRect(0, gy, W, 1);

      // Exit Door Silhouette on far right
      ctx.fillStyle = '#16141A';
      ctx.fillRect(W - 30, floorY - 32, 20, 32);
      ctx.fillStyle = '#F4B829';
      ctx.fillRect(W - 28, floorY - 30, 16, 30);
      ctx.fillStyle = '#232029';
      ctx.fillRect(W - 25, floorY - 27, 10, 27);

      // Solid Deep Ink Floor
      ctx.fillStyle = '#16141A';
      ctx.fillRect(0, floorY, W, H - floorY);
      ctx.fillStyle = '#2C2733';
      ctx.fillRect(0, floorY, W, 3);

      // Render Particles (in reduced motion, display static showcase bursts)
      if (rm) {
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = dc;
          ctx.globalAlpha = 0.9 - i * 0.18;
          ctx.fillRect(88 - i * 11, floorY - 12 - (i % 2) * 5, 5, 5);
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i === 0 ? '#FBF8F0' : jc;
          ctx.fillRect(104 + (i - 2) * 8, floorY - 6 - Math.abs(i - 2) * 4, 4, 4);
        }
        drawRunner(104, floorY - 22, 1, ch.id);
      } else {
        for (const p of particles) {
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
          ctx.fillStyle = p.color;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
        }
        ctx.globalAlpha = 1;
        drawRunner(x, y, dir, ch.id);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-lg border-[3px] border-[#16141A] bg-[#E6DEC8]">
      <canvas
        ref={canvasRef}
        width={280}
        height={96}
        data-testid="trail-fx-preview-canvas"
        className="pixel-canvas block h-[82px] sm:h-[92px] [@media(max-height:460px)]:h-[52px] w-full object-cover"
      />
      <div className="pointer-events-none absolute top-1 left-2 flex items-center gap-1.5 rounded border border-[#16141A] bg-[#232029]/90 px-1.5 py-0.5 font-mono text-[9px] font-extrabold tracking-wider text-[#FBF8F0]">
        <span className="inline-block h-2 w-2 rounded-[1px]" style={{ backgroundColor: dashColor }} />
        <span>DASH</span>
        <span className="text-[#B4AC96]">/</span>
        <span className="inline-block h-2 w-2 rounded-[1px]" style={{ backgroundColor: jumpColor }} />
        <span>JUMP LIVE FX</span>
      </div>
    </div>
  );
};

/**
 * Compact Square Back Button (Level Devil Warm Cream Tactile Keycap).
 */
const CompactSquareBackButton: React.FC<{ onClick: () => void; label?: string }> = ({
  onClick,
  label = 'Back',
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    data-testid="compact-back-btn"
    className="flex h-11 w-11 sm:h-12 sm:w-12 [@media(max-height:460px)]:h-10 [@media(max-height:460px)]:w-10 shrink-0 items-center justify-center rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all"
  >
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.2"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M19 12H6" />
      <path d="M12 18l-6-6 6-6" />
    </svg>
  </button>
);

const PadlockIcon: React.FC = () => (
  <svg
    width="18"
    height="20"
    viewBox="0 0 24 28"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M7 11V8C7 5.23858 9.23858 3 12 3C14.7614 3 17 5.23858 17 8V11"
      stroke="#16141A"
      strokeOpacity="0.65"
      strokeWidth="3"
      strokeLinecap="square"
    />
    <rect
      x="4"
      y="11"
      width="16"
      height="14"
      rx="2"
      fill="#16141A"
      fillOpacity="0.65"
      stroke="#16141A"
      strokeWidth="2"
    />
    <circle cx="12" cy="17" r="2" fill="#B4AC96" />
    <rect x="11" y="18" width="2" height="3.5" fill="#B4AC96" />
  </svg>
);

interface WorldLevelSelectModalProps {
  save: SaveDataV1;
  currentLevelId: string;
  initialViewMode?: 'CARDS' | 'MAP';
  onSelectLevel: (levelId: string) => void;
  onOpenProgress: () => void;
  onClose: () => void;
}

export const WorldLevelSelectModal: React.FC<WorldLevelSelectModalProps> = ({
  save,
  currentLevelId,
  onSelectLevel,
  onOpenProgress,
  onClose,
}) => {
  const totalCompleted = save.completed_level_ids.length;

  const renderLevelCard = (lvl: LevelDefinition) => {
    const isCompleted = save.completed_level_ids.includes(lvl.id);
    const isUnlocked = save.unlocked_level_ids.includes(lvl.id);
    const isCurrent = lvl.id === currentLevelId;
    const isSelectedStage = isUnlocked && isCurrent && !isCompleted;
    const bestMs = save.best_times_ms[lvl.id];
    const numStr = String(lvl.number).padStart(2, '0');

    return (
      <button
        key={lvl.id}
        type="button"
        disabled={!isUnlocked}
        data-testid={`level-card-${numStr}`}
        aria-label={`Level ${numStr} ${lvl.title}${
          isSelectedStage
            ? ' Currently Selected'
            : isCompleted
            ? ' Completed'
            : isUnlocked
            ? ' Unlocked'
            : ' Locked'
        }`}
        onClick={() => {
          if (isUnlocked) {
            onSelectLevel(lvl.id);
            onClose();
          }
        }}
        className={`group relative flex min-h-[60px] sm:min-h-[66px] lg:min-h-[96px] [@media(max-height:460px)]:min-h-[52px] flex-col justify-between overflow-hidden rounded-lg border-[3px] border-[#16141A] text-left transition-all ${
          !isUnlocked
            ? 'cursor-not-allowed bg-[#B4AC96] text-[#16141A]/65 shadow-[0_3px_0_#16141A]'
            : isSelectedStage
            ? 'bg-[#DF4A3E] text-[#FBF8F0] shadow-[0_5px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[2px] active:shadow-none'
            : isCompleted
            ? 'bg-[#F4B829] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F9C94E] active:translate-y-[2px] active:shadow-none'
            : 'bg-[#FBF8F0] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#FFFFFF] active:translate-y-[2px] active:shadow-none'
        }`}
      >
        <div className="flex flex-1 flex-col justify-between p-2 lg:p-3 [@media(max-height:460px)]:p-1.5">
          {/* Top Row: Level Number + Status Tag */}
          <div className="flex items-center justify-between gap-1">
            <span
              className={`font-display text-base sm:text-lg lg:text-2xl [@media(max-height:460px)]:text-sm font-bold leading-none tabular-nums ${
                isSelectedStage
                  ? 'text-[#FBF8F0]'
                  : isUnlocked
                  ? 'text-[#16141A]'
                  : 'text-[#16141A]/55'
              }`}
            >
              {numStr}
            </span>

            {isSelectedStage ? (
              <span className="rounded-[4px] border-2 border-[#16141A] bg-[#F4B829] px-1.5 py-0.5 font-mono text-[8px] sm:text-[9px] font-black tracking-wider text-[#16141A]">
                PLAY ▶
              </span>
            ) : isCompleted ? (
              <span className="rounded-[4px] bg-[#16141A] px-1.5 py-0.5 font-mono text-[9px] font-black text-[#F4B829] tabular-nums">
                {typeof bestMs === 'number' ? `✓ ${(bestMs / 1000).toFixed(1)}s` : '✓'}
              </span>
            ) : isUnlocked ? (
              <span className="font-mono text-[8px] sm:text-[9px] font-black tracking-wider text-[#DF4A3E]">
                OPEN
              </span>
            ) : (
              <span className="inline-flex scale-[0.82] origin-right">
                <PadlockIcon />
              </span>
            )}
          </div>

          {/* Bottom: Authored Level Title */}
          <div
            className={`mt-1 line-clamp-1 sm:line-clamp-2 font-mono text-[9px] sm:text-[10px] lg:text-[11px] [@media(max-height:460px)]:text-[8px] font-extrabold leading-tight tracking-wide ${
              isSelectedStage
                ? 'text-[#FBF8F0]'
                : isUnlocked
                ? 'text-[#16141A]/85'
                : 'text-[#16141A]/50'
            }`}
          >
            {lvl.title.toUpperCase()}
          </div>
        </div>
      </button>
    );
  };

  return (
    <VaultScreenFrame
      className="z-50"
      role="dialog"
      ariaModal={true}
      ariaLabel="Level Selection"
      bottomBar={
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenProgress}
            className="flex flex-1 max-w-[380px] items-center gap-3 text-left hover:opacity-90"
          >
            <span className="font-mono text-[10px] sm:text-xs font-extrabold tracking-wider text-[#FBF8F0] tabular-nums whitespace-nowrap">
              CLEARED: {String(totalCompleted).padStart(2, '0')} / {TOTAL_LEVELS}
            </span>
            <SegmentedVaultProgress
              filled={totalCompleted}
              total={TOTAL_LEVELS}
              className="flex-1"
            />
          </button>
          <span className="font-mono text-[10px] sm:text-xs font-extrabold tracking-[0.16em] text-[#F4B829] whitespace-nowrap">
            20 LEVELS
          </span>
        </div>
      }
    >
      {/* Header Row with Compact Square Back Button */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 py-1 [@media(max-height:460px)]:py-0.5">
        <CompactSquareBackButton onClick={onClose} label="Back to Menu" />

        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-bold tracking-[0.14em] text-[#16141A]">
          LEVELS
        </h2>

        <button
          type="button"
          onClick={onOpenProgress}
          aria-label={`Completed ${totalCompleted} of ${TOTAL_LEVELS} levels`}
          className="flex h-10 sm:h-11 [@media(max-height:460px)]:h-9 items-center gap-1.5 rounded-lg border-[3px] border-[#16141A] bg-[#232029] px-3 font-mono text-xs font-extrabold text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#2C2733] transition-colors whitespace-nowrap"
        >
          <span className="text-[#F4B829]">★</span>
          <span className="tabular-nums">
            {String(totalCompleted).padStart(2, '0')} / {TOTAL_LEVELS}
          </span>
        </button>
      </header>

      {/* Strictly 20 Levels in a 5x4 Landscape Grid (Zero Worlds) */}
      <div className="mx-auto my-auto w-full max-w-6xl py-1.5 [@media(max-height:460px)]:py-1">
        <div
          data-testid="level-grid-5x4"
          className="grid grid-cols-2 sm:grid-cols-5 gap-2 sm:gap-2.5 lg:gap-3 [@media(max-height:460px)]:gap-1.5"
        >
          {LEVELS.map((lvl) => renderLevelCard(lvl))}
        </div>
      </div>
    </VaultScreenFrame>
  );
};

interface CharacterSelectModalProps {
  save: SaveDataV1;
  settings: GameSettings;
  worldNumber?: number;
  onSelectCharacter: (characterId: CharacterId) => void;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onPlay?: () => void;
  onClose: () => void;
}

/**
 * 04_runners_level_devil + Custom Particle Trail FX Customizer:
 * Left: 2-column grid of all 5 unlocked runners (NIKO, PIP, MIRA, BOLT, PHANTOM).
 * Right: #232029 Inspector with live animated runner + particle preview,
 * DASH / RUN FX 7-swatch picker, JUMP FX 7-swatch picker, and crimson PLAY AS CTA.
 */
export const CharacterSelectModal: React.FC<CharacterSelectModalProps> = ({
  save,
  settings,
  onSelectCharacter,
  onUpdateSettings,
  onPlay,
  onClose,
}) => {
  const [previewId, setPreviewId] = useState<CharacterId>(
    save.selected_character_id
  );
  const previewChar =
    CHARACTERS.find((c) => c.id === previewId) ?? CHARACTERS[0];

  const activeDashColor = (settings.dash_fx_color || DEFAULT_DASH_FX_COLOR).toUpperCase();
  const activeJumpColor = (settings.jump_fx_color || DEFAULT_JUMP_FX_COLOR).toUpperCase();

  const dashPresetLabel =
    TRAIL_FX_COLOR_PRESETS.find((p) => p.hex === activeDashColor)?.label ?? 'CUSTOM';
  const jumpPresetLabel =
    TRAIL_FX_COLOR_PRESETS.find((p) => p.hex === activeJumpColor)?.label ?? 'CUSTOM';

  return (
    <VaultScreenFrame
      className="z-50"
      role="dialog"
      ariaModal={true}
      ariaLabel="Character Selection"
      bottomBar={
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between font-mono text-[10px] sm:text-xs font-extrabold tracking-[0.14em] text-[#FBF8F0]">
          <span>
            RUNNER: <span className="text-[#F4B829]">{previewChar.name.toUpperCase()}</span> · DASH:{' '}
            <span className="text-[#F4B829]">{dashPresetLabel}</span> · JUMP:{' '}
            <span className="text-[#F4B829]">{jumpPresetLabel}</span>
          </span>
          <span className="text-[#F4B829]">05 / 05 UNLOCKED</span>
        </div>
      }
    >
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 py-1 [@media(max-height:460px)]:py-0.5">
        <CompactSquareBackButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-bold tracking-[0.14em] text-[#16141A]">
          RUNNERS &amp; FX
        </h2>
        <div className="flex h-10 sm:h-11 [@media(max-height:460px)]:h-9 items-center rounded-lg border-[3px] border-[#16141A] bg-[#232029] px-3 font-mono text-xs font-extrabold text-[#F4B829] shadow-[0_4px_0_#16141A] tabular-nums whitespace-nowrap">
          05 / 05 READY
        </div>
      </header>

      <div className="mx-auto my-auto grid w-full max-w-6xl grid-cols-1 md:grid-cols-[1.05fr_1fr] items-stretch gap-3 sm:gap-4 [@media(max-height:460px)]:gap-2.5 py-1.5">
        {/* LEFT COLUMN: All 5 Original Runners Immediately Unlocked */}
        <div
          data-testid="runner-roster-grid"
          className="grid grid-cols-2 gap-2.5 [@media(max-height:460px)]:gap-1.5 content-center"
        >
          {CHARACTERS.map((char: CharacterDefinition, index: number) => {
            const equipped = save.selected_character_id === char.id;
            const isLastOdd = index === CHARACTERS.length - 1;
            return (
              <button
                key={char.id}
                type="button"
                data-testid={`runner-card-${char.id}`}
                onClick={() => {
                  setPreviewId(char.id);
                  onSelectCharacter(char.id);
                }}
                className={`relative flex min-h-[76px] sm:min-h-[84px] [@media(max-height:460px)]:min-h-[60px] items-center gap-3 rounded-xl border-[3px] border-[#16141A] p-3 sm:p-3.5 [@media(max-height:460px)]:p-2 text-left transition-all ${
                  isLastOdd ? 'col-span-2' : ''
                } ${
                  equipped
                    ? 'bg-[#F4B829] text-[#16141A] shadow-[0_5px_0_#16141A]'
                    : 'bg-[#FBF8F0] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#FFFFFF] active:translate-y-[2px] active:shadow-none'
                }`}
              >
                <div className={equipped ? 'runner-hop' : ''}>
                  <CharacterPixelPortrait
                    character={char}
                    size={58}
                    selected={equipped}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-display text-sm sm:text-base [@media(max-height:460px)]:text-xs font-bold uppercase tracking-wider text-[#16141A]">
                      {char.name}
                    </span>
                    <span
                      className={`rounded-[4px] px-1.5 py-0.5 font-mono text-[8px] sm:text-[9px] font-black tracking-wider ${
                        equipped
                          ? 'bg-[#16141A] text-[#F4B829]'
                          : 'bg-[#E6DEC8] text-[#16141A]/75'
                      }`}
                    >
                      {equipped ? 'EQUIPPED' : 'UNLOCKED'}
                    </span>
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[10px] font-extrabold text-[#16141A]/75">
                    {char.role.toUpperCase()}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* RIGHT COLUMN: Dark Charcoal Inspector + Live FX Preview + Dash & Jump Color Swatches */}
        <div className="flex flex-col justify-between gap-2.5 [@media(max-height:460px)]:gap-1 rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-3.5 sm:p-4 [@media(max-height:460px)]:p-2 text-[#FBF8F0] shadow-[0_6px_0_#16141A]">
          {/* Runner Title & Ability */}
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-display text-base sm:text-lg [@media(max-height:460px)]:text-xs font-bold uppercase tracking-wide text-[#F4B829]">
                {previewChar.name}
              </div>
              <p className="mt-0.5 truncate text-xs [@media(max-height:460px)]:text-[10px] font-medium text-[#B4AC96]">
                {previewChar.abilityDesc}
              </p>
            </div>
            <span className="shrink-0 rounded-[4px] border-2 border-[#16141A] bg-[#16141A] px-2 py-0.5 font-mono text-[10px] [@media(max-height:460px)]:text-[9px] font-extrabold text-[#FBF8F0]">
              {previewChar.role.toUpperCase()}
            </span>
          </div>

          {/* Live Animated Runner + Particle Trail Preview */}
          <TrailFxPreviewCanvas
            character={previewChar}
            dashColor={activeDashColor}
            jumpColor={activeJumpColor}
            reducedMotion={settings.reduced_motion}
          />

          {/* Particle Trail Customization Pickers (Chunky Square Swatches) */}
          <div className="space-y-2.5 [@media(max-height:460px)]:space-y-1.5 rounded-lg border-2 border-[#16141A] bg-[#16141A]/55 p-3 [@media(max-height:460px)]:p-1.5">
            {/* Row 1: Dash / Run Trail FX Color */}
            <div className="space-y-1.5 [@media(max-height:460px)]:space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] [@media(max-height:460px)]:text-[9px] font-extrabold tracking-widest">
                <span className="text-[#FBF8F0]">DASH / RUN FX</span>
                <span className="text-[#F4B829]">{dashPresetLabel}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 [@media(max-height:460px)]:gap-1.5">
                {TRAIL_FX_COLOR_PRESETS.map((preset) => {
                  const isActive = activeDashColor === preset.hex;
                  const isLight = preset.id === 'cream' || preset.id === 'amber';
                  const isDark = preset.id === 'ink';
                  return (
                    <button
                      key={`dash-${preset.id}`}
                      type="button"
                      data-testid={`dash-fx-swatch-${preset.id}`}
                      aria-label={`Dash FX Color ${preset.label}`}
                      aria-pressed={isActive}
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          dash_fx_color: preset.hex,
                        })
                      }
                      style={{ backgroundColor: preset.hex }}
                      className={`flex h-10 w-10 sm:h-11 sm:w-11 [@media(max-height:460px)]:h-7 [@media(max-height:460px)]:w-7 shrink-0 items-center justify-center rounded-lg border-[3px] font-mono text-sm [@media(max-height:460px)]:text-xs font-black transition-transform active:scale-95 ${
                        isActive
                          ? 'border-[#FBF8F0] ring-2 ring-[#F4B829] scale-[1.06]'
                          : isDark
                          ? 'border-[#5A5463] hover:border-[#B4AC96]'
                          : 'border-[#16141A] hover:border-[#B4AC96]'
                      } ${isLight ? 'text-[#16141A]' : 'text-[#FBF8F0]'}`}
                    >
                      {isActive ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Row 2: Jump / Land Burst FX Color */}
            <div className="space-y-1.5 [@media(max-height:460px)]:space-y-1">
              <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] [@media(max-height:460px)]:text-[9px] font-extrabold tracking-widest">
                <span className="text-[#FBF8F0]">JUMP FX</span>
                <span className="text-[#F4B829]">{jumpPresetLabel}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 [@media(max-height:460px)]:gap-1.5">
                {TRAIL_FX_COLOR_PRESETS.map((preset) => {
                  const isActive = activeJumpColor === preset.hex;
                  const isLight = preset.id === 'cream' || preset.id === 'amber';
                  const isDark = preset.id === 'ink';
                  return (
                    <button
                      key={`jump-${preset.id}`}
                      type="button"
                      data-testid={`jump-fx-swatch-${preset.id}`}
                      aria-label={`Jump FX Color ${preset.label}`}
                      aria-pressed={isActive}
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          jump_fx_color: preset.hex,
                        })
                      }
                      style={{ backgroundColor: preset.hex }}
                      className={`flex h-10 w-10 sm:h-11 sm:w-11 [@media(max-height:460px)]:h-7 [@media(max-height:460px)]:w-7 shrink-0 items-center justify-center rounded-lg border-[3px] font-mono text-sm [@media(max-height:460px)]:text-xs font-black transition-transform active:scale-95 ${
                        isActive
                          ? 'border-[#FBF8F0] ring-2 ring-[#F4B829] scale-[1.06]'
                          : isDark
                          ? 'border-[#5A5463] hover:border-[#B4AC96]'
                          : 'border-[#16141A] hover:border-[#B4AC96]'
                      } ${isLight ? 'text-[#16141A]' : 'text-[#FBF8F0]'}`}
                    >
                      {isActive ? '✓' : ''}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Signal Crimson Chunky CTA */}
          <button
            type="button"
            onClick={() => {
              onSelectCharacter(previewChar.id);
              if (onPlay) {
                onPlay();
              } else {
                onClose();
              }
            }}
            className="flex h-[50px] sm:h-[54px] [@media(max-height:460px)]:h-[40px] w-full items-center justify-center rounded-xl border-[3px] border-[#16141A] bg-[#DF4A3E] font-display text-sm sm:text-base [@media(max-height:460px)]:text-xs font-bold tracking-wider text-[#FBF8F0] shadow-[0_5px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[2px] active:shadow-none transition-all"
          >
            PLAY AS {previewChar.name.toUpperCase()} ▶
          </button>
        </div>
      </div>
    </VaultScreenFrame>
  );
};

interface SettingsModalProps {
  settings: GameSettings;
  worldNumber?: number;
  apkStatus?: 'idle' | 'downloading' | 'verifying' | 'done' | 'error';
  apkProgress?: number;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onOpenTouchStudio?: () => void;
  onDownloadApk?: () => void;
  onResetProgress: () => void;
  onOpenProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  apkStatus = 'idle',
  apkProgress = 0,
  onUpdateSettings,
  onOpenTouchStudio,
  onDownloadApk,
  onResetProgress,
  onOpenProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const musicEnabled = settings.music_volume > 0.01;
  const sfxEnabled = settings.sfx_volume > 0.01;

  return (
    <VaultScreenFrame
      className="z-50"
      role="dialog"
      ariaModal={true}
      ariaLabel="Settings"
    >
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 py-1 [@media(max-height:460px)]:py-0.5">
        <CompactSquareBackButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-bold tracking-[0.14em] text-[#16141A]">
          SETTINGS
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenProgress}
            aria-label="Open Road Progress"
            className="h-11 sm:h-12 [@media(max-height:460px)]:h-10 rounded-xl border-[3px] border-[#16141A] bg-[#232029] px-3.5 font-mono text-xs sm:text-sm font-extrabold text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#2C2733] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
          >
            STATS
          </button>
          <button
            type="button"
            data-testid="settings-done-btn"
            onClick={onClose}
            aria-label="Done"
            className="h-11 sm:h-12 [@media(max-height:460px)]:h-10 rounded-xl border-[3px] border-[#16141A] bg-[#F4B829] px-4 font-display text-xs sm:text-sm font-black tracking-wider text-[#16141A] shadow-[0_4px_0_#16141A] hover:bg-[#F9CA52] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
          >
            DONE
          </button>
        </div>
      </header>

      {/* Compact Centered 2-Column Chunky Tile Settings Panel */}
      <div className="mx-auto my-auto w-full max-w-4xl rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-4 sm:p-5 [@media(max-height:460px)]:p-2.5 text-[#FBF8F0] shadow-[0_6px_0_#16141A]">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 [@media(max-height:460px)]:gap-2.5">
          {/* LEFT COLUMN: AUDIO SLIDERS + 2 CHUNKY COMFORT TILES */}
          <div className="flex flex-col gap-3 [@media(max-height:460px)]:gap-1.5">
            <section className="space-y-2 [@media(max-height:460px)]:space-y-1">
              <h3 className="font-mono text-xs [@media(max-height:460px)]:text-[10px] font-black tracking-[0.2em] text-[#F4B829]">
                AUDIO
              </h3>

              {[
                {
                  label: 'MUSIC',
                  volume: settings.music_volume,
                  checked: musicEnabled,
                  aria: 'Toggle Music',
                  sliderAria: 'Music Volume',
                  onVolume: (v: number) =>
                    onUpdateSettings({ ...settings, music_volume: v }),
                  onToggle: () =>
                    onUpdateSettings({
                      ...settings,
                      music_volume: musicEnabled ? 0 : 0.65,
                    }),
                },
                {
                  label: 'SFX',
                  volume: settings.sfx_volume,
                  checked: sfxEnabled,
                  aria: 'Toggle SFX',
                  sliderAria: 'Sound FX Volume',
                  onVolume: (v: number) =>
                    onUpdateSettings({ ...settings, sfx_volume: v }),
                  onToggle: () =>
                    onUpdateSettings({
                      ...settings,
                      sfx_volume: sfxEnabled ? 0 : 0.9,
                    }),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex min-h-[58px] [@media(max-height:460px)]:min-h-[42px] items-center gap-3 rounded-lg border-[3px] border-[#16141A] bg-[#2E2A36] px-3 py-1.5 shadow-[0_3px_0_#16141A]"
                >
                  <span className="w-16 shrink-0 font-mono text-xs [@media(max-height:460px)]:text-[11px] font-black tracking-wider text-[#FBF8F0]">
                    {row.label}
                  </span>
                  <input
                    type="range"
                    aria-label={row.sliderAria}
                    min={0}
                    max={1}
                    step={0.05}
                    value={row.volume}
                    onChange={(e) => row.onVolume(Number(e.target.value))}
                    className="h-3.5 flex-1 min-w-0 cursor-pointer accent-[#F4B829]"
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={row.checked}
                    aria-label={row.aria}
                    onClick={row.onToggle}
                    className={`flex h-11 w-12 [@media(max-height:460px)]:h-8 [@media(max-height:460px)]:w-10 shrink-0 items-center justify-center rounded-lg border-2 border-[#16141A] shadow-[0_2px_0_#16141A] active:translate-y-[1px] active:shadow-none transition-colors ${
                      row.checked
                        ? 'bg-[#F4B829] text-[#16141A]'
                        : 'bg-[#16141A] text-[#B4AC96]'
                    }`}
                  >
                    {row.checked ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true">
                        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none" />
                        <path d="M16 9a4.5 4.5 0 0 1 0 6" />
                        <path d="M18.8 6.5a8 8 0 0 1 0 11" />
                      </svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true">
                        <path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor" stroke="none" />
                        <path d="M16 9l5 6M21 9l-5 6" />
                      </svg>
                    )}
                  </button>
                </div>
              ))}
            </section>

            {/* 2. GAMEPLAY & COMFORT: 2 CHUNKY TAP-ANYWHERE TILES */}
            <section className="space-y-2 [@media(max-height:460px)]:space-y-1 border-t-2 border-[#16141A] pt-3 [@media(max-height:460px)]:pt-1.5">
              <h3 className="font-mono text-xs [@media(max-height:460px)]:text-[10px] font-black tracking-[0.2em] text-[#F4B829]">
                GAMEPLAY &amp; COMFORT
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.vibration_enabled}
                  aria-label="Toggle Vibration"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      vibration_enabled: !settings.vibration_enabled,
                    })
                  }
                  className={`flex min-h-[78px] [@media(max-height:460px)]:min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border-[3px] px-2 py-2 font-mono transition-all active:translate-y-[2px] active:shadow-none ${
                    settings.vibration_enabled
                      ? 'border-[#16141A] bg-[#F4B829] text-[#16141A] shadow-[0_4px_0_#16141A]'
                      : 'border-[#3E3947] bg-[#16141A] text-[#B4AC96] shadow-[0_3px_0_#0D0B10] hover:text-[#FBF8F0]'
                  }`}
                >
                  <span className="text-xs [@media(max-height:460px)]:text-[11px] font-black tracking-wider">
                    VIBRATION
                  </span>
                  <span className="text-[11px] font-extrabold opacity-90">
                    {settings.vibration_enabled ? '● ON' : '○ OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.reduced_motion}
                  aria-label="Toggle Reduced Motion"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      reduced_motion: !settings.reduced_motion,
                    })
                  }
                  className={`flex min-h-[78px] [@media(max-height:460px)]:min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border-[3px] px-2 py-2 font-mono transition-all active:translate-y-[2px] active:shadow-none ${
                    settings.reduced_motion
                      ? 'border-[#16141A] bg-[#F4B829] text-[#16141A] shadow-[0_4px_0_#16141A]'
                      : 'border-[#3E3947] bg-[#16141A] text-[#B4AC96] shadow-[0_3px_0_#0D0B10] hover:text-[#FBF8F0]'
                  }`}
                >
                  <span className="text-xs [@media(max-height:460px)]:text-[11px] font-black tracking-wider leading-tight text-center">
                    REDUCED MOTION
                  </span>
                  <span className="text-[11px] font-extrabold opacity-90">
                    {settings.reduced_motion ? '● ON' : '○ OFF'}
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: TOUCH CONTROLS (2 TILES) + 3 PRESET TILES + COMPACT ACTIONS */}
          <div className="flex flex-col gap-3 [@media(max-height:460px)]:gap-1.5 sm:border-l-2 sm:border-[#16141A] sm:pl-5">
            <section className="space-y-2 [@media(max-height:460px)]:space-y-1">
              <h3 className="font-mono text-xs [@media(max-height:460px)]:text-[10px] font-black tracking-[0.2em] text-[#F4B829]">
                TOUCH CONTROLS
              </h3>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.touch_controls_visible}
                  aria-label="Toggle Touch Controls"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      touch_controls_visible: !settings.touch_controls_visible,
                    })
                  }
                  className={`flex min-h-[82px] [@media(max-height:460px)]:min-h-[56px] flex-col items-center justify-center gap-1 rounded-xl border-[3px] px-2 py-2 font-mono transition-all active:translate-y-[2px] active:shadow-none ${
                    settings.touch_controls_visible
                      ? 'border-[#16141A] bg-[#F4B829] text-[#16141A] shadow-[0_4px_0_#16141A]'
                      : 'border-[#3E3947] bg-[#16141A] text-[#B4AC96] shadow-[0_3px_0_#0D0B10] hover:text-[#FBF8F0]'
                  }`}
                >
                  <span className="text-xs [@media(max-height:460px)]:text-[11px] font-black tracking-wider">
                    ON-SCREEN
                  </span>
                  <span className="text-[11px] font-extrabold opacity-90">
                    {settings.touch_controls_visible ? '● ON' : '○ OFF'}
                  </span>
                </button>

                {onOpenTouchStudio && (
                  <button
                    type="button"
                    data-testid="settings-edit-controls-btn"
                    onClick={onOpenTouchStudio}
                    className="flex min-h-[82px] [@media(max-height:460px)]:min-h-[56px] flex-col items-center justify-center gap-1.5 rounded-xl border-[3px] border-[#16141A] bg-[#DF4A3E] px-2 py-2 font-display text-xs sm:text-sm [@media(max-height:460px)]:text-[11px] font-black tracking-wider text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[2px] active:shadow-none transition-all"
                  >
                    <svg width="24" height="18" viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true">
                      <rect x="2" y="3" width="20" height="14" rx="3" />
                      <path d="M7 10h4M9 8v4" />
                      <circle cx="16.5" cy="10" r="1.5" fill="currentColor" />
                    </svg>
                    <span>EDIT CONTROLS</span>
                  </button>
                )}
              </div>
            </section>

            {/* 3 CHUNKY LAYOUT PRESET TILES */}
            <section className="space-y-2 [@media(max-height:460px)]:space-y-1 border-t-2 border-[#16141A] pt-2.5 [@media(max-height:460px)]:pt-1.5">
              <h3 className="font-mono text-xs [@media(max-height:460px)]:text-[10px] font-black tracking-[0.2em] text-[#F4B829]">
                LAYOUT PRESET
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'standard', glyph: '◄ ►   ▲', label: 'STANDARD' },
                    { id: 'left_handed', glyph: '▲   ◄ ►', label: 'LEFT-HAND' },
                    { id: 'right_handed', glyph: '◄ ► ▲', label: 'RIGHT-HAND' },
                  ] as const
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      const layout = preset.id as TouchControlLayout;
                      const pos = getPresetNormalizedPositions(layout);
                      onUpdateSettings({
                        ...settings,
                        control_layout: layout,
                        swap_controls: layout === 'left_handed',
                        controls: {
                          left: { ...settings.controls.left, pos: [...pos.left] as [number, number] },
                          right: { ...settings.controls.right, pos: [...pos.right] as [number, number] },
                          jump: { ...settings.controls.jump, pos: [...pos.jump] as [number, number] },
                        },
                      });
                    }}
                    className={`flex min-h-[68px] [@media(max-height:460px)]:min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border-[3px] px-1.5 py-1.5 font-mono transition-all active:translate-y-[2px] active:shadow-none ${
                      settings.control_layout === preset.id
                        ? 'border-[#16141A] bg-[#F4B829] text-[#16141A] shadow-[0_4px_0_#16141A]'
                        : 'border-[#3E3947] bg-[#16141A] text-[#B4AC96] shadow-[0_3px_0_#0D0B10] hover:text-[#FBF8F0]'
                    }`}
                  >
                    <span className="text-[11px] font-black tracking-tight opacity-85">
                      {preset.glyph}
                    </span>
                    <span className="text-[11px] [@media(max-height:460px)]:text-[10px] font-black">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            {/* Compact Downloads + Danger Zone Footer */}
            <section className="space-y-2 [@media(max-height:460px)]:space-y-1 border-t-2 border-[#16141A] pt-2.5 [@media(max-height:460px)]:pt-1.5">
              {!confirmReset ? (
                <div className={`grid gap-2 ${onDownloadApk ? 'grid-cols-3' : 'grid-cols-1'}`}>
                  {onDownloadApk && (
                    <>
                      <button
                        type="button"
                        onClick={onDownloadApk}
                        aria-label="Download UNSTABLE Android APK"
                        className="h-11 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#16141A] bg-[#FBF8F0] px-2 font-mono text-[11px] font-black text-[#16141A] shadow-[0_3px_0_#16141A] hover:bg-[#F4B829] transition-colors"
                      >
                        {apkStatus === 'downloading'
                          ? `↓ ${apkProgress}%`
                          : apkStatus === 'done'
                          ? '↓ SAVE APK'
                          : '↓ APK'}
                      </button>
                      <a
                        href="/downloads/UNSTABLE_Godot_Project_FIXED.zip"
                        download="UNSTABLE_Godot_Project_FIXED.zip"
                        aria-label="Download Godot 4.3 Project ZIP"
                        className="flex h-11 [@media(max-height:460px)]:h-8 items-center justify-center rounded-lg border-2 border-[#16141A] bg-[#2E2A36] px-2 font-mono text-[11px] font-black text-[#FBF8F0] shadow-[0_3px_0_#16141A] hover:bg-[#3A3442] transition-colors"
                      >
                        ↓ GODOT
                      </a>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="h-11 [@media(max-height:460px)]:h-8 rounded-lg border-2 border-[#DF4A3E] bg-[#361C1E] px-2 font-display text-[11px] font-black tracking-wider text-[#FCA5A5] shadow-[0_3px_0_#16141A] hover:bg-[#DF4A3E] hover:text-[#FBF8F0] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    RESET SAVE
                  </button>
                </div>
              ) : (
                <div className="rounded-lg border-2 border-[#DF4A3E] bg-[#16141A] p-2 text-center space-y-1.5">
                  <p className="font-mono text-[11px] font-bold text-[#FBF8F0]">
                    Reset all 20 levels back to Level 01?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                        onClose();
                      }}
                      className="h-10 [@media(max-height:460px)]:h-7 rounded-lg border-2 border-[#16141A] bg-[#DF4A3E] font-display text-xs font-bold text-[#FBF8F0] hover:bg-[#EC5B4F]"
                    >
                      YES, RESET
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-10 [@media(max-height:460px)]:h-7 rounded-lg border-2 border-[#16141A] bg-[#FBF8F0] font-display text-xs font-bold text-[#16141A]"
                    >
                      CANCEL
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </VaultScreenFrame>
  );
};

interface ProgressDashboardModalProps {
  save: SaveDataV1;
  worldNumber?: number;
  onSelectLevel: (levelId: string) => void;
  onClose: () => void;
}

export const ProgressDashboardModal: React.FC<ProgressDashboardModalProps> = ({
  save,
  onSelectLevel,
  onClose,
}) => {
  const totalCompleted = save.completed_level_ids.length;
  const totalRunners = save.unlocked_character_ids.length;
  const timedCount = Object.keys(save.best_times_ms).length;

  const nextPlayableLevel =
    LEVELS.find(
      (l) =>
        save.unlocked_level_ids.includes(l.id) &&
        !save.completed_level_ids.includes(l.id)
    ) ?? LEVELS[0];

  const blocks = [
    { label: 'LEVELS 01–05', start: 1, end: 5 },
    { label: 'LEVELS 06–10', start: 6, end: 10 },
    { label: 'LEVELS 11–15', start: 11, end: 15 },
    { label: 'LEVELS 16–20', start: 16, end: 20 },
  ];

  return (
    <VaultScreenFrame
      className="z-50"
      role="dialog"
      ariaModal={true}
      ariaLabel="Progress Stats"
      bottomBar={
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3">
          <div className="flex flex-1 max-w-[340px] items-center gap-3">
            <span className="font-mono text-[10px] sm:text-xs font-extrabold tracking-wider text-[#FBF8F0] tabular-nums whitespace-nowrap">
              SAVED: {String(totalCompleted).padStart(2, '0')} / {TOTAL_LEVELS}
            </span>
            <SegmentedVaultProgress
              filled={totalCompleted}
              total={TOTAL_LEVELS}
              className="flex-1"
            />
          </div>
          <span className="font-mono text-[10px] sm:text-xs font-extrabold tracking-[0.16em] text-[#F4B829]">
            20 LEVELS
          </span>
        </div>
      }
    >
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between py-1 [@media(max-height:460px)]:py-0.5">
        <CompactSquareBackButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-bold tracking-[0.14em] text-[#16141A]">
          PROGRESS
        </h2>
        <div className="w-12" />
      </header>

      <div className="mx-auto my-auto w-full max-w-4xl space-y-3.5 [@media(max-height:460px)]:space-y-2 py-2">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-4 [@media(max-height:460px)]:p-2.5 text-center shadow-[0_5px_0_#16141A]">
            <div className="font-mono text-[10px] sm:text-xs font-bold text-[#B4AC96]">
              LEVELS CLEARED
            </div>
            <div className="mt-1 font-display text-2xl sm:text-3xl [@media(max-height:460px)]:text-xl font-bold text-[#F4B829] tabular-nums">
              {totalCompleted}/{TOTAL_LEVELS}
            </div>
          </div>
          <div className="rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-4 [@media(max-height:460px)]:p-2.5 text-center shadow-[0_5px_0_#16141A]">
            <div className="font-mono text-[10px] sm:text-xs font-bold text-[#B4AC96]">
              RUNNERS
            </div>
            <div className="mt-1 font-display text-2xl sm:text-3xl [@media(max-height:460px)]:text-xl font-bold text-[#38BDF8] tabular-nums">
              {totalRunners} / {CHARACTERS.length}
            </div>
          </div>
          <div className="rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-4 [@media(max-height:460px)]:p-2.5 text-center shadow-[0_5px_0_#16141A]">
            <div className="font-mono text-[10px] sm:text-xs font-bold text-[#B4AC96]">
              BEST TIMES
            </div>
            <div className="mt-1 font-display text-2xl sm:text-3xl [@media(max-height:460px)]:text-xl font-bold text-[#FBF8F0] tabular-nums">
              {timedCount}
            </div>
          </div>
        </div>

        <div className="rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-4 [@media(max-height:460px)]:p-2.5 shadow-[0_5px_0_#16141A] space-y-3">
          <SegmentedVaultProgress
            filled={totalCompleted}
            total={TOTAL_LEVELS}
            className="h-4"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {blocks.map((blk) => {
              const done = LEVELS.filter(
                (l) =>
                  l.number >= blk.start &&
                  l.number <= blk.end &&
                  save.completed_level_ids.includes(l.id)
              ).length;
              return (
                <div
                  key={blk.label}
                  className="rounded-lg border-2 border-[#16141A] bg-[#16141A]/60 p-2.5 [@media(max-height:460px)]:p-1.5 text-center"
                >
                  <div className="font-mono text-[10px] sm:text-[11px] font-black text-[#F4B829]">
                    {blk.label}
                  </div>
                  <div className="mt-0.5 font-mono text-xs sm:text-sm font-black text-[#FBF8F0] tabular-nums">
                    {done}/5
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => {
              onSelectLevel(nextPlayableLevel.id);
              onClose();
            }}
            className="flex h-[54px] sm:h-[58px] [@media(max-height:460px)]:h-[44px] w-full max-w-md items-center justify-center rounded-xl border-[3px] border-[#16141A] bg-[#DF4A3E] px-5 font-display text-sm sm:text-base [@media(max-height:460px)]:text-xs font-bold tracking-wider text-[#FBF8F0] shadow-[0_6px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[2px] active:shadow-none transition-all"
          >
            CONTINUE LEVEL {String(nextPlayableLevel.number).padStart(2, '0')} · {nextPlayableLevel.title.toUpperCase()} ▶
          </button>
        </div>
      </div>
    </VaultScreenFrame>
  );
};

export interface ApkDownloadModalState {
  status: 'idle' | 'downloading' | 'verifying' | 'done' | 'error';
  progress: number;
  completedChunks: number;
  totalChunks: number;
  receivedBytes: number;
  totalBytes: number;
  filename: string;
  sha256: string;
  blobUrl: string | null;
  directAvailable: boolean;
  message?: string;
}

interface ApkDownloadModalProps {
  downloadState: ApkDownloadModalState;
  onRetry: () => void;
  onClose: () => void;
}

export const ApkDownloadModal: React.FC<ApkDownloadModalProps> = ({
  downloadState,
  onRetry,
  onClose,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);

  const mbDone = (downloadState.receivedBytes / (1024 * 1024)).toFixed(1);
  const mbTotal =
    downloadState.totalBytes > 0
      ? (downloadState.totalBytes / (1024 * 1024)).toFixed(1)
      : '--';

  const handleCopyAppUrl = () => {
    if (typeof window === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(window.location.origin)
      .then(() => {
        setCopiedLink(true);
        window.setTimeout(() => setCopiedLink(false), 2500);
      })
      .catch(() => {});
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16141A]/85 p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Download Android APK"
    >
      <div className="w-full max-w-md rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-5 text-[#FBF8F0] shadow-[0_8px_0_#16141A]">
        <div className="flex items-center justify-between border-b-2 border-[#16141A] pb-3">
          <h2 className="font-display text-lg font-bold tracking-wider text-[#F4B829]">
            ANDROID APK PACKAGE
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close APK Download Modal"
            className="rounded-lg border-2 border-[#16141A] bg-[#FBF8F0] px-2.5 py-1 font-mono text-xs font-black text-[#16141A] hover:bg-[#F4B829]"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-lg border-2 border-[#16141A] bg-[#16141A]/60 p-3.5 text-[#FBF8F0]">
            <div className="flex items-center justify-between font-mono text-xs font-bold">
              <span className="text-[#F4B829]">
                {downloadState.filename || 'UNSTABLE_Android.apk'}
              </span>
              <span className="tabular-nums text-[#FBF8F0]">
                {mbDone} / {mbTotal} MB
              </span>
            </div>

            <div className="mt-2.5 h-4 w-full overflow-hidden rounded border-2 border-[#16141A] bg-[#232029]">
              <div
                className={`h-full transition-all duration-150 ${
                  downloadState.status === 'error'
                    ? 'bg-[#DF4A3E]'
                    : downloadState.status === 'done'
                      ? 'bg-[#22C55E]'
                      : 'bg-[#F4B829]'
                }`}
                style={{ width: `${Math.max(4, downloadState.progress)}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between font-mono text-[11px] font-bold">
              <span className="text-[#B4AC96]">
                {downloadState.status === 'downloading'
                  ? `Downloading chunk ${downloadState.completedChunks}/${downloadState.totalChunks || 12}...`
                  : downloadState.status === 'verifying'
                    ? 'Verifying SHA-256 signature...'
                    : downloadState.status === 'done'
                      ? '✓ Verified & ready to save'
                      : downloadState.status === 'error'
                        ? 'Download interrupted'
                        : 'Preparing download...'}
              </span>
              <span className="tabular-nums text-[#F4B829]">
                {downloadState.progress}%
              </span>
            </div>
          </div>

          {downloadState.status === 'error' && (
            <div className="rounded-lg border-2 border-[#16141A] bg-[#DF4A3E] p-2.5 font-mono text-xs font-bold text-[#FBF8F0]">
              {downloadState.message || 'Unable to download APK chunks.'}
            </div>
          )}

          {downloadState.status === 'done' && downloadState.blobUrl && (
            <div className="space-y-2">
              <a
                href={downloadState.blobUrl}
                download={downloadState.filename || 'UNSTABLE_Android.apk'}
                className="flex w-full items-center justify-center gap-2 rounded-lg border-[3px] border-[#16141A] bg-[#DF4A3E] py-3 font-display text-sm font-bold tracking-wider text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#EC5B4F]"
              >
                ↓ SAVE {downloadState.filename || 'UNSTABLE_Android.apk'}
              </a>
              <p className="font-mono text-[11px] font-bold leading-snug text-[#B4AC96]">
                If auto-save did not start, tap the button above.
                {downloadState.sha256
                  ? ` SHA-256: ${downloadState.sha256.slice(0, 12)}...${downloadState.sha256.slice(-8)}`
                  : ''}
              </p>
            </div>
          )}

          {downloadState.directAvailable && (
            <a
              href="/downloads/UNSTABLE_Android.apk"
              download={downloadState.filename || 'UNSTABLE_Android.apk'}
              className="flex w-full items-center justify-center rounded-lg border-2 border-[#16141A] bg-[#FBF8F0] py-2.5 font-mono text-xs font-extrabold text-[#16141A] hover:bg-[#F4B829]"
            >
              ↓ DIRECT SERVER APK LINK (ANDROID CHROME)
            </a>
          )}

          <div className="flex gap-2 pt-1">
            {(downloadState.status === 'error' || downloadState.status === 'idle') && (
              <button
                type="button"
                onClick={onRetry}
                className="flex-1 rounded-lg border-2 border-[#16141A] bg-[#DF4A3E] py-2.5 font-mono text-xs font-black text-[#FBF8F0] hover:bg-[#EC5B4F]"
              >
                RETRY DOWNLOAD
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyAppUrl}
              className="flex-1 rounded-lg border-2 border-[#16141A] bg-[#FBF8F0] py-2.5 font-mono text-xs font-black text-[#16141A] hover:bg-[#F4B829]"
            >
              {copiedLink ? '✓ LINK COPIED' : 'COPY URL FOR BROWSER'}
            </button>
          </div>

          <p className="font-mono text-[10px] font-bold leading-snug text-[#B4AC96]/85">
            Signed Godot 4.3 Android APK (v1/v2/v3) · 20 Levels · UNSTABLE — A ROOM THAT LIES.
          </p>
        </div>
      </div>
    </div>
  );
};
