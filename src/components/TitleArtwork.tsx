import React from 'react';
import { GOLDEN_BLUEPRINT_STYLE } from '../game/theme';
import { CharacterDefinition } from '../game/types';

/**
 * Geometric rectangular portal symbol with one broken top-right corner,
 * rendered in Neo-Retro Console gold, ivory, and obsidian-slate pixel geometry.
 */
export const BrokenCornerPortalGlyph: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 48, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    shapeRendering="crispEdges"
    className={className}
    aria-hidden="true"
  >
    <rect x="10" y="8" width="28" height="34" fill="#0B0D11" />
    <rect x="14" y="12" width="20" height="28" fill="#1C222E" />
    <rect x="18" y="16" width="12" height="22" fill="#F5C724" fillOpacity="0.18" />
    <rect x="21" y="20" width="6" height="16" fill="#F5C724" fillOpacity="0.34" />
    <rect x="6" y="6" width="4" height="36" fill="#F5C724" />
    <rect x="6" y="40" width="36" height="4" fill="#F5C724" />
    <rect x="6" y="6" width="23" height="4" fill="#F5C724" />
    <rect x="38" y="19" width="4" height="25" fill="#F5C724" />
    <rect x="10" y="10" width="2" height="30" fill="#F7F5EE" fillOpacity="0.45" />
    <rect x="10" y="10" width="18" height="2" fill="#F7F5EE" fillOpacity="0.45" />
    <g transform="translate(32, 4) rotate(14 4 4)">
      <rect x="0" y="0" width="7" height="4" fill="#F5C724" />
      <rect x="0" y="0" width="7" height="1.5" fill="#F7F5EE" />
    </g>
    <g transform="translate(38, 10) rotate(22 3 3)">
      <rect x="0" y="0" width="5" height="5" fill="#D4993B" />
      <rect x="1" y="0" width="3" height="1.5" fill="#F5C724" />
    </g>
    <rect x="30" y="11" width="3" height="3" fill="#F7F5EE" fillOpacity="0.85" />
  </svg>
);

const CornerHatchSvg: React.FC<{ flip?: boolean; bottom?: boolean }> = ({
  flip = false,
  bottom = false,
}) => (
  <svg
    width="68"
    height="14"
    viewBox="0 0 68 14"
    className={`pointer-events-none shrink-0 ${flip ? '-scale-x-100' : ''} ${
      bottom ? '-scale-y-100' : ''
    }`}
    aria-hidden="true"
  >
    <path d="M0 0 H68 L54 12 H0 Z" fill="#0B0D11" />
    <path
      d="M0 12 H54 L66 1 H68"
      fill="none"
      stroke="#F5C724"
      strokeOpacity="0.55"
      strokeWidth="1.5"
    />
    {[8, 17, 26, 35, 44].map((x) => (
      <polygon
        key={x}
        points={`${x},3 ${x + 5},3 ${x + 1},10 ${x - 4},10`}
        fill="#F5C724"
        fillOpacity="0.72"
      />
    ))}
  </svg>
);

/**
 * Unified Option C — Neo-Retro Arcade Console Frame used across all menu
 * and modal screens (Loading, Main Lobby, Levels, Characters, Settings, Progress).
 */
export const VaultScreenFrame: React.FC<{
  children: React.ReactNode;
  bottomBar?: React.ReactNode;
  className?: string;
  role?: React.AriaRole;
  ariaModal?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  tabIndex?: number;
}> = ({
  children,
  bottomBar,
  className = '',
  role,
  ariaModal,
  ariaLabel,
  onClick,
  onKeyDown,
  tabIndex,
}) => (
  <div
    role={role}
    aria-modal={ariaModal}
    aria-label={ariaLabel}
    onClick={onClick}
    onKeyDown={onKeyDown}
    tabIndex={tabIndex}
    style={GOLDEN_BLUEPRINT_STYLE}
    className={`fixed inset-0 z-20 flex flex-col justify-between overflow-hidden select-none ${className}`}
  >
    {/* Subtle Gold Blueprint Crosshair Axes */}
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 bg-[#F5C724]/10" />
      <div className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#F5C724]/10" />
    </div>

    {/* Top Obsidian Console Rail with Diagonal Gold Corner Hatches */}
    <div className="relative z-10 w-full shrink-0" aria-hidden="true">
      <div className="h-3 sm:h-3.5 [@media(max-height:460px)]:h-2 w-full bg-[#0B0D11] border-b border-[#F5C724]/35" />
      <div className="flex w-full items-start justify-between">
        <CornerHatchSvg />
        <CornerHatchSvg flip />
      </div>
    </div>

    {/* Flexible Center Canvas Content */}
    <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto px-3 sm:px-6 [@media(max-height:460px)]:px-3">
      {children}
    </div>

    {/* Bottom Obsidian Console Status Rail */}
    <div className="relative z-10 w-full shrink-0">
      <div className="flex w-full items-end justify-between" aria-hidden="true">
        <CornerHatchSvg bottom />
        <CornerHatchSvg flip bottom />
      </div>
      <div className="w-full border-t-2 border-[#F5C724]/70 bg-[#0B0D11] px-3 sm:px-6 py-1.5 sm:py-2 [@media(max-height:460px)]:py-1 shadow-[0_-2px_0_#000000]">
        {bottomBar ?? (
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between font-mono text-[10px] sm:text-xs font-black tracking-[0.18em] text-[#A8B3C5]">
            <span>UNSTABLE · A ROOM THAT LIES</span>
            <span className="text-[#F5C724]">20 LEVELS</span>
          </div>
        )}
      </div>
    </div>
  </div>
);

/**
 * 20-Segment Discrete Golden Console Progress Trough.
 */
export const SegmentedVaultProgress: React.FC<{
  filled: number;
  total?: number;
  className?: string;
}> = ({ filled, total = 20, className = '' }) => {
  const safeTotal = Math.max(1, total);
  const safeFilled = Math.max(0, Math.min(safeTotal, Math.round(filled)));

  return (
    <div
      className={`flex h-3.5 sm:h-4 items-center gap-[2px] rounded-[4px] border border-[#465168] bg-[#141821] p-[2px] ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: safeTotal }).map((_, idx) => {
        const active = idx < safeFilled;
        return (
          <span
            key={idx}
            className={`h-full flex-1 rounded-[1px] transition-colors ${
              active ? 'bg-[#F5C724] shadow-[0_0_6px_rgba(245,199,36,0.5)]' : 'bg-[#252D3D]'
            }`}
          />
        );
      })}
    </div>
  );
};

/**
 * Bold Fractured UNSTABLE Logo + Original Tagline "A ROOM THAT LIES"
 * High-contrast Ivory + Molten Gold typography rendered directly on the dark console canvas.
 */
export const UnstableLogoSvg: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => (
  <div
    className={`flex w-full flex-col items-center select-none ${
      compact ? 'max-w-[320px]' : 'max-w-[400px]'
    }`}
  >
    <svg
      viewBox="0 0 438 124"
      className="block w-full h-auto max-h-[108px] [@media(max-height:500px)]:max-h-[72px] [@media(max-height:420px)]:max-h-[60px]"
      aria-label="UNSTABLE"
      role="img"
    >
      {/* Tiny pixel runner leaping over striped hazard bar above the molten golden A */}
      <g transform="translate(248, 4)" shapeRendering="crispEdges">
        {/* Runner head & torso in crisp ivory with crimson scarf */}
        <rect x="20" y="2" width="10" height="10" fill="#F7F5EE" />
        <rect x="17" y="12" width="12" height="11" fill="#F7F5EE" />
        <rect x="25" y="5" width="3" height="3" fill="#38BDF8" />
        {/* Signature crimson scarf */}
        <rect x="9" y="12" width="10" height="4" fill="#E63946" />
        {/* Leaping legs & arms */}
        <rect x="10" y="22" width="7" height="5" fill="#F7F5EE" />
        <rect x="27" y="21" width="8" height="6" fill="#F7F5EE" />
        <rect x="29" y="11" width="7" height="4" fill="#F7F5EE" />
        {/* Motion arc */}
        <path
          d="M 4 24 Q 8 15 15 12"
          fill="none"
          stroke="#F5C724"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Striped hazard bar */}
        <rect x="4" y="30" width="46" height="9" fill="#0B0D11" stroke="#465168" strokeWidth="1" />
        <polygon points="8,32 14,32 10,37 4,37" fill="#F5C724" />
        <polygon points="18,32 24,32 20,37 14,37" fill="#F5C724" />
        <polygon points="28,32 34,32 30,37 24,37" fill="#F5C724" />
        <polygon points="38,32 44,32 40,37 34,37" fill="#F5C724" />
      </g>

      {/* Bold Architectural UNSTABLE Wordmark */}
      <g fontFamily="system-ui, -apple-system, 'Arial Black', Impact, sans-serif" fontWeight="900">
        {/* Left segment: UNST */}
        <text
          x="8"
          y="102"
          fontSize="72"
          letterSpacing="-2"
          fill="#F7F5EE"
          stroke="#0B0D11"
          strokeWidth="4"
          paintOrder="stroke fill"
        >
          UNST
        </text>
        {/* Fracture cracks slicing through S/T */}
        <polyline
          points="103,58 114,74 108,88 119,102"
          fill="none"
          stroke="#11141B"
          strokeWidth="3.8"
          strokeLinejoin="miter"
        />

        {/* Center Highlighted Cracked Molten Golden 'A' */}
        <text
          x="204"
          y="104"
          fontSize="80"
          fill="#F5C724"
          stroke="#0B0D11"
          strokeWidth="5"
          paintOrder="stroke fill"
        >
          A
        </text>
        {/* Cracks across the golden A */}
        <polyline
          points="222,66 234,77 227,91 240,102"
          fill="none"
          stroke="#0B0D11"
          strokeWidth="2.8"
        />
        <polyline
          points="240,58 235,73"
          fill="none"
          stroke="#0B0D11"
          strokeWidth="2.4"
        />

        {/* Right segment: BLE */}
        <text
          x="272"
          y="102"
          fontSize="72"
          letterSpacing="-2"
          fill="#F7F5EE"
          stroke="#0B0D11"
          strokeWidth="4"
          paintOrder="stroke fill"
        >
          BLE
        </text>
      </g>

      {/* Heavy Architectural Underline Bar */}
      <rect x="10" y="109" width="186" height="6" fill="#F5C724" />
      <rect x="272" y="109" width="146" height="4" fill="#465168" />
    </svg>

    <p className="mt-1 [@media(max-height:460px)]:mt-0.5 font-display text-xs sm:text-sm [@media(max-height:460px)]:text-[10px] font-black tracking-[0.28em] text-[#F5C724] whitespace-nowrap">
      A ROOM THAT LIES
    </p>
  </div>
);

/**
 * Neo-Retro Arcade Console Monitor "STAGE PREVIEW" Window.
 * Deep obsidian chassis with gold corner brackets & live emerald LED dot,
 * framing the sunlit sandstone gameplay chamber with obsidian masonry ledges.
 */
export const StagePreviewCard: React.FC<{
  levelNumber: number;
  levelTitle: string;
  character: CharacterDefinition;
  onStartPreview?: () => void;
}> = ({ levelNumber, levelTitle, character, onStartPreview }) => {
  const scarfColor =
    character.id === 'char_mira'
      ? '#F5C724'
      : character.id === 'char_pip'
      ? '#38BDF8'
      : character.id === 'char_bolt'
      ? '#22C55E'
      : '#E63946';

  const bodyColor =
    character.id === 'char_pip' || character.id === 'char_echo'
      ? '#F7F5EE'
      : '#1A1E26';

  const levelPadded = String(levelNumber).padStart(2, '0');

  return (
    <div className="flex w-full max-w-[460px] [@media(max-height:500px)]:max-w-[340px] [@media(max-height:420px)]:max-w-[300px] flex-col items-center">
      <button
        type="button"
        onClick={onStartPreview}
        aria-label={`Enter Level ${levelPadded}: ${levelTitle}`}
        className="group relative flex w-full flex-col items-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F5C724] transition-transform hover:scale-[1.01] active:scale-[0.99]"
      >
        {/* Outer Neo-Retro Arcade Monitor Chassis */}
        <div className="relative w-full rounded-lg border-2 border-[#465168] bg-[#0E1118] p-[4px] shadow-[0_8px_24px_rgba(0,0,0,0.55)]">
          {/* Crisp Gold Corner Brackets */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 -left-1.5 h-3.5 w-3.5 border-t-[3px] border-l-[3px] border-[#F5C724]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 -right-1.5 h-3.5 w-3.5 border-t-[3px] border-r-[3px] border-[#F5C724]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-3.5 w-3.5 border-b-[3px] border-l-[3px] border-[#F5C724]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 border-b-[3px] border-r-[3px] border-[#F5C724]"
          />

          {/* Console Monitor Header Strip with Live Emerald Status Dot */}
          <div className="relative flex w-full items-center justify-center border-b border-[#2D3546] bg-[#141821] px-3 py-1.5 [@media(max-height:460px)]:py-1">
            <span
              aria-hidden="true"
              className="absolute left-3 h-2 w-2 rounded-full bg-[#22C55E] shadow-[0_0_8px_#22C55E]"
            />
            <span className="font-display text-xs sm:text-sm [@media(max-height:460px)]:text-[11px] font-black tracking-[0.22em] text-[#F7F5EE]">
              STAGE PREVIEW
            </span>
          </div>

          {/* Sunlit Sandstone Chamber Diorama */}
          <div className="relative w-full overflow-hidden border border-[#0B0D11]">
            <svg
              viewBox="0 0 400 220"
              className="block w-full h-auto"
              shapeRendering="crispEdges"
            >
              <defs>
                <linearGradient id="stageSunBg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#E5B558" />
                  <stop offset="100%" stopColor="#D4993B" />
                </linearGradient>
                <radialGradient id="exitDoorGlow" cx="84%" cy="52%" r="24%">
                  <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.65" />
                  <stop offset="55%" stopColor="#F5C724" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#E5B558" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Matte sandstone chamber sky */}
              <rect x="0" y="0" width="400" height="220" fill="url(#stageSunBg)" />

              {/* Subtle architectural blueprint lines inside preview */}
              <g stroke="#11141B" strokeOpacity="0.08" strokeWidth="1">
                {[36, 72, 108, 144, 180, 216, 252, 288, 324, 360].map((x) => (
                  <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={220} />
                ))}
                {[36, 72, 108, 144, 180].map((y) => (
                  <line key={`hy-${y}`} x1={0} y1={y} x2={400} y2={y} />
                ))}
              </g>

              {/* Warm glow behind exit door */}
              <rect x="0" y="0" width="400" height="220" fill="url(#exitDoorGlow)" />

              {/* Glowing Golden Exit Vault Door on Right Ledge */}
              <g transform="translate(318, 66)">
                <rect x="-4" y="-4" width="54" height="82" fill="#F5C724" fillOpacity="0.32" className="animate-pulse" />
                <rect x="0" y="0" width="46" height="78" fill="#0B0D11" />
                <rect x="2" y="2" width="42" height="76" fill="#F5C724" />
                <rect x="5" y="5" width="36" height="73" fill="#FFF3B0" fillOpacity="0.5" />
                <rect x="7" y="7" width="32" height="71" fill="#141821" />
                <rect x="11" y="11" width="24" height="67" fill="#1C222E" />
                <rect x="30" y="42" width="4" height="5" fill="#F5C724" />
              </g>

              {/* Active Pixel Runner Striding on Left Ledge */}
              <g transform="translate(96, 94)">
                <rect x="4" y="47" width="26" height="3" fill="#0B0D11" fillOpacity="0.45" />
                <g className="runner-breathe">
                  {/* Flowing Scarf */}
                  <rect x="-14" y="18" width="16" height="5" fill={scarfColor} />
                  <rect x="-20" y="21" width="10" height="4" fill={scarfColor} />
                  {/* Head + Helmet */}
                  <rect x="4" y="0" width="22" height="17" fill={bodyColor} stroke="#0B0D11" strokeWidth="1.5" />
                  <rect x="11" y="5" width="13" height="10" fill="#F7D3B5" />
                  <rect x="15" y="7" width="3" height="4" fill="#0B0D11" />
                  <rect x="21" y="7" width="3" height="4" fill="#0B0D11" />
                  {/* Torso + Collar Scarf */}
                  <rect x="5" y="17" width="20" height="18" fill={bodyColor} stroke="#0B0D11" strokeWidth="1.5" />
                  <rect x="4" y="16" width="22" height="4" fill={scarfColor} />
                  {/* Striding Legs */}
                  <rect x="4" y="35" width="7" height="12" fill={bodyColor} stroke="#0B0D11" strokeWidth="1" />
                  <rect x="18" y="35" width="7" height="12" fill={bodyColor} stroke="#0B0D11" strokeWidth="1" />
                </g>
              </g>

              {/* Center Recessed Pit with Sharp Crimson & Ivory Hazard Spikes */}
              <g transform="translate(166, 178)">
                <rect x="0" y="0" width="96" height="42" fill="#0D1017" />
                {[4, 19, 34, 49, 64, 79].map((sx) => (
                  <g key={sx} transform={`translate(${sx}, 18)`}>
                    <polygon points="0,0 7,-18 14,0" fill="#0B0D11" />
                    <polygon points="2,0 7,-14 12,0" fill="#E63946" />
                    <polygon points="5,-8 7,-14 9,-8" fill="#F7F5EE" />
                  </g>
                ))}
              </g>

              {/* Obsidian-Charcoal Masonry Blocks — Left Ledge */}
              <g>
                <rect x="0" y="144" width="168" height="76" fill="#0B0D11" />
                {[0, 42, 84, 126].map((bx) => (
                  <g key={`lb-${bx}`}>
                    <rect x={bx + 2} y="146" width="38" height="26" fill="#1E2430" stroke="#0B0D11" strokeWidth="2" />
                    <rect x={bx + 4} y="148" width="34" height="3" fill="#3B4559" />
                    <rect x={bx + 6} y="153" width="3" height="3" fill="#141821" />
                    <rect x={bx + 31} y="164" width="3" height="3" fill="#141821" />
                  </g>
                ))}
                <rect x="136" y="174" width="30" height="22" fill="#1A1E26" stroke="#0B0D11" strokeWidth="2" />
                <rect x="136" y="196" width="30" height="24" fill="#141821" stroke="#0B0D11" strokeWidth="2" />
              </g>

              {/* Pit Floor Masonry Blocks */}
              <g>
                {[168, 200, 232].map((bx) => (
                  <rect
                    key={`pf-${bx}`}
                    x={bx}
                    y="196"
                    width="32"
                    height="24"
                    fill="#1A1E26"
                    stroke="#0B0D11"
                    strokeWidth="2"
                  />
                ))}
              </g>

              {/* Obsidian-Charcoal Masonry Blocks — Right Ledge */}
              <g>
                <rect x="262" y="144" width="138" height="76" fill="#0B0D11" />
                {[264, 306, 348].map((bx) => (
                  <g key={`rb-${bx}`}>
                    <rect x={bx} y="146" width="40" height="26" fill="#1E2430" stroke="#0B0D11" strokeWidth="2" />
                    <rect x={bx + 2} y="148" width="36" height="3" fill="#3B4559" />
                    <rect x={bx + 6} y="154" width="3" height="3" fill="#141821" />
                    <rect x={bx + 32} y="164" width="3" height="3" fill="#141821" />
                  </g>
                ))}
                <rect x="264" y="174" width="30" height="22" fill="#1A1E26" stroke="#0B0D11" strokeWidth="2" />
                <rect x="264" y="196" width="30" height="24" fill="#141821" stroke="#0B0D11" strokeWidth="2" />
              </g>
            </svg>
          </div>
        </div>

        {/* Crisp Ivory & Slate Caption Directly Below Monitor */}
        <div className="mt-2.5 [@media(max-height:460px)]:mt-1.5 text-center leading-tight">
          <div className="font-display text-sm sm:text-base [@media(max-height:460px)]:text-xs font-black tracking-[0.12em] text-[#F7F5EE] tabular-nums">
            LEVEL {levelPadded} · {levelTitle.toUpperCase()}
          </div>
          <div className="mt-0.5 font-mono text-[11px] sm:text-xs [@media(max-height:460px)]:text-[10px] font-extrabold tracking-[0.16em] text-[#A8B3C5]">
            RUNNER: {character.name.toUpperCase()}
          </div>
        </div>
      </button>
    </div>
  );
};

export const BootLoadingContent: React.FC<{
  progress: number;
}> = ({ progress }) => {
  const clamped = Math.max(4, Math.min(100, progress));
  const doorSlide = Math.round((clamped / 100) * 44);
  const filledSegments = Math.max(1, Math.round((clamped / 100) * 20));

  return (
    <div className="relative z-10 flex w-full max-w-xl flex-col items-center justify-center px-4 [@media(max-height:480px)]:scale-[0.82]">
      {/* Framed Parting Obsidian Console Vault Doors Revealing the Broken-Corner Portal */}
      <div className="relative mb-4 flex items-center justify-center overflow-hidden rounded-lg border-2 border-[#465168] bg-[#0B0D11] p-1 shadow-[0_8px_24px_rgba(0,0,0,0.55)]">
        <svg
          width="192"
          height="116"
          viewBox="0 0 192 128"
          shapeRendering="crispEdges"
          className="block"
          aria-hidden="true"
        >
          <rect x="0" y="0" width="192" height="128" fill="#0B0D11" />
          <rect x="52" y="12" width="88" height="104" fill="#F5C724" fillOpacity="0.14" />

          <g transform="translate(68, 16)">
            <rect x="6" y="6" width="44" height="86" fill="#0B0D11" />
            <rect x="12" y="14" width="32" height="76" fill="#F5C724" fillOpacity="0.18" />
            <rect x="19" y="22" width="18" height="66" fill="#F5C724" fillOpacity="0.38" />
            <rect x="0" y="0" width="6" height="94" fill="#F5C724" />
            <rect x="0" y="90" width="56" height="6" fill="#F5C724" />
            <rect x="0" y="0" width="36" height="6" fill="#F5C724" />
            <rect x="50" y="20" width="6" height="76" fill="#F5C724" />
            <rect x="42" y="-2" width="10" height="5" fill="#F5C724" />
            <rect x="50" y="8" width="7" height="6" fill="#D4993B" />
            <rect x="40" y="9" width="3" height="3" fill="#F7F5EE" />
          </g>

          <g transform={`translate(${-doorSlide}, 0)`}>
            <rect x="0" y="0" width="96" height="128" fill="#1C222E" />
            <rect x="0" y="0" width="94" height="128" fill="#141821" />
            <rect x="92" y="0" width="4" height="128" fill="#465168" />
            <rect x="10" y="14" width="74" height="44" fill="#1C222E" stroke="#2D3546" strokeWidth="2" />
            <rect x="10" y="70" width="74" height="44" fill="#1C222E" stroke="#2D3546" strokeWidth="2" />
            <rect x="82" y="54" width="10" height="6" fill="#F5C724" />
            <rect x="82" y="68" width="10" height="6" fill="#F5C724" />
          </g>

          <g transform={`translate(${doorSlide}, 0)`}>
            <rect x="96" y="0" width="96" height="128" fill="#1C222E" />
            <rect x="98" y="0" width="94" height="128" fill="#141821" />
            <rect x="96" y="0" width="4" height="128" fill="#465168" />
            <rect x="108" y="14" width="74" height="44" fill="#1C222E" stroke="#2D3546" strokeWidth="2" />
            <rect x="108" y="70" width="74" height="44" fill="#1C222E" stroke="#2D3546" strokeWidth="2" />
            <rect x="100" y="54" width="10" height="6" fill="#F5C724" />
            <rect x="100" y="68" width="10" height="6" fill="#F5C724" />
          </g>

          <rect x="0" y="0" width="192" height="3" fill="#F5C724" fillOpacity="0.65" />
          <rect x="0" y="125" width="192" height="3" fill="#F5C724" fillOpacity="0.65" />
        </svg>
      </div>

      {/* Fractured UNSTABLE Logo Directly on Obsidian Console Canvas */}
      <UnstableLogoSvg compact />

      {/* 20-Segment Golden Console Progress Bar */}
      <div className="mt-4 w-full max-w-[300px]">
        <SegmentedVaultProgress filled={filledSegments} total={20} className="h-4" />
      </div>
    </div>
  );
};
