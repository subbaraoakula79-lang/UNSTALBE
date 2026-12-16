import React from 'react';
import { GOLDEN_BLUEPRINT_STYLE } from '../game/theme';
import { CharacterDefinition } from '../game/types';

/**
 * Geometric rectangular portal symbol with one broken top-right corner,
 * rendered in Level Devil Deep Ink, Signal Amber, and Signal Crimson.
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
    <rect x="10" y="8" width="28" height="34" fill="#16141A" />
    <rect x="14" y="12" width="20" height="28" fill="#232029" />
    <rect x="18" y="16" width="12" height="22" fill="#F4B829" fillOpacity="0.25" />
    <rect x="21" y="20" width="6" height="16" fill="#F4B829" fillOpacity="0.55" />
    <rect x="6" y="6" width="4" height="36" fill="#16141A" />
    <rect x="6" y="40" width="36" height="4" fill="#16141A" />
    <rect x="6" y="6" width="23" height="4" fill="#16141A" />
    <rect x="38" y="19" width="4" height="25" fill="#16141A" />
    <rect x="8" y="8" width="2" height="32" fill="#F4B829" />
    <rect x="8" y="8" width="20" height="2" fill="#F4B829" />
    <g transform="translate(32, 4) rotate(14 4 4)">
      <rect x="0" y="0" width="7" height="4" fill="#DF4A3E" />
      <rect x="0" y="0" width="7" height="1.5" fill="#FBF8F0" />
    </g>
    <g transform="translate(38, 10) rotate(22 3 3)">
      <rect x="0" y="0" width="5" height="5" fill="#16141A" />
      <rect x="1" y="0" width="3" height="1.5" fill="#F4B829" />
    </g>
  </svg>
);

const CornerHatchSvg: React.FC<{ flip?: boolean; bottom?: boolean }> = ({
  flip = false,
  bottom = false,
}) => (
  <svg
    width="64"
    height="12"
    viewBox="0 0 64 12"
    className={`pointer-events-none shrink-0 ${flip ? '-scale-x-100' : ''} ${
      bottom ? '-scale-y-100' : ''
    }`}
    aria-hidden="true"
  >
    <path d="M0 0 H64 L52 12 H0 Z" fill="#16141A" />
    {[6, 16, 26, 36].map((x) => (
      <polygon
        key={x}
        points={`${x},2 ${x + 5},2 ${x + 1},10 ${x - 4},10`}
        fill="#F4B829"
      />
    ))}
  </svg>
);

/**
 * Unified Level Devil Flat-Tactile Frame used across all menu and modal screens
 * (Loading, Main Lobby, Levels, Characters, Settings, Progress).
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
    className={`fixed inset-0 z-20 flex flex-col justify-between overflow-hidden select-none text-[#16141A] ${className}`}
  >
    {/* Subtle Architectural Crosshair Axes */}
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-y-0 left-1/2 w-[1px] -translate-x-1/2 bg-[#16141A]/10" />
      <div className="absolute inset-x-0 top-1/2 h-[1px] -translate-y-1/2 bg-[#16141A]/10" />
    </div>

    {/* Top Deep Ink Chrome Rail with Crisp Corner Hatches */}
    <div className="relative z-10 w-full shrink-0" aria-hidden="true">
      <div className="h-3 sm:h-3.5 [@media(max-height:460px)]:h-2 w-full bg-[#16141A] border-b-2 border-[#16141A]" />
      <div className="flex w-full items-start justify-between">
        <CornerHatchSvg />
        <CornerHatchSvg flip />
      </div>
    </div>

    {/* Flexible Center Parchment Stage Content */}
    <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto px-3 sm:px-6 [@media(max-height:460px)]:px-3">
      {children}
    </div>

    {/* Bottom Deep Ink Status Rail */}
    <div className="relative z-10 w-full shrink-0">
      <div className="flex w-full items-end justify-between" aria-hidden="true">
        <CornerHatchSvg bottom />
        <CornerHatchSvg flip bottom />
      </div>
      <div className="w-full border-t-[3px] border-[#16141A] bg-[#16141A] px-3 sm:px-6 py-1.5 sm:py-2 [@media(max-height:460px)]:py-1">
        {bottomBar ?? (
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between font-mono text-[10px] sm:text-xs font-extrabold tracking-[0.16em] text-[#B4AC96]">
            <span>UNSTABLE · A ROOM THAT LIES</span>
            <span className="text-[#F4B829]">20 LEVELS</span>
          </div>
        )}
      </div>
    </div>
  </div>
);

/**
 * Discrete Segmented Signal Amber Progress Trough (Level Devil Style).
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
      className={`flex h-4 items-center gap-[3px] rounded-[4px] border-[3px] border-[#16141A] bg-[#232029] p-[2px] ${className}`}
      aria-hidden="true"
    >
      {Array.from({ length: safeTotal }).map((_, idx) => {
        const active = idx < safeFilled;
        return (
          <span
            key={idx}
            className={`h-full flex-1 rounded-[1px] transition-colors ${
              active ? 'bg-[#F4B829]' : 'bg-[#3A3442]'
            }`}
          />
        );
      })}
    </div>
  );
};

/**
 * Bold Fractured UNSTABLE Logo + Original Tagline "A ROOM THAT LIES"
 * Deep Ink UNST/BLE + Signal Crimson cracked 'A' + Signal Amber accent bar on Warm Parchment.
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
      viewBox="0 0 438 126"
      className="block w-full h-auto max-h-[110px] [@media(max-height:500px)]:max-h-[72px] [@media(max-height:420px)]:max-h-[60px]"
      aria-label="UNSTABLE"
      role="img"
    >
      {/* Pixel runner leaping over striped hazard bar above the crimson A */}
      <g transform="translate(248, 4)" shapeRendering="crispEdges">
        <rect x="20" y="2" width="10" height="10" fill="#16141A" />
        <rect x="17" y="12" width="12" height="11" fill="#16141A" />
        <rect x="25" y="5" width="3" height="3" fill="#38BDF8" />
        {/* Signature crimson scarf */}
        <rect x="9" y="12" width="10" height="4" fill="#DF4A3E" />
        {/* Leaping legs & arms */}
        <rect x="10" y="22" width="7" height="5" fill="#16141A" />
        <rect x="27" y="21" width="8" height="6" fill="#16141A" />
        <rect x="29" y="11" width="7" height="4" fill="#16141A" />
        {/* Motion trail arc */}
        <path
          d="M 4 24 Q 8 15 15 12"
          fill="none"
          stroke="#DF4A3E"
          strokeWidth="2.6"
          strokeLinecap="square"
        />
        {/* Striped hazard bar */}
        <rect x="4" y="30" width="46" height="9" fill="#16141A" />
        <polygon points="8,32 14,32 10,37 4,37" fill="#F4B829" />
        <polygon points="18,32 24,32 20,37 14,37" fill="#F4B829" />
        <polygon points="28,32 34,32 30,37 24,37" fill="#F4B829" />
        <polygon points="38,32 44,32 40,37 34,37" fill="#F4B829" />
      </g>

      {/* Bold Architectural UNSTABLE Wordmark */}
      <g fontFamily="'Silkscreen', 'Arial Black', Impact, sans-serif" fontWeight="700">
        {/* Hard flat ink drop shadow */}
        <text x="11" y="106" fontSize="66" letterSpacing="-3" fill="#B4AC96">
          UNST
        </text>
        <text x="206" y="108" fontSize="74" fill="#16141A">
          A
        </text>
        <text x="275" y="106" fontSize="66" letterSpacing="-3" fill="#B4AC96">
          BLE
        </text>

        {/* Left segment: UNST */}
        <text x="8" y="102" fontSize="66" letterSpacing="-3" fill="#16141A">
          UNST
        </text>
        {/* Fracture cracks slicing through S/T */}
        <polyline
          points="104,58 115,74 109,88 120,102"
          fill="none"
          stroke="#E6DEC8"
          strokeWidth="4"
          strokeLinejoin="miter"
        />

        {/* Center Highlighted Cracked Signal Crimson 'A' */}
        <text
          x="203"
          y="104"
          fontSize="74"
          fill="#DF4A3E"
          stroke="#16141A"
          strokeWidth="4"
          paintOrder="stroke fill"
        >
          A
        </text>
        <polyline
          points="222,66 234,77 227,91 240,102"
          fill="none"
          stroke="#16141A"
          strokeWidth="2.8"
        />

        {/* Right segment: BLE */}
        <text x="272" y="102" fontSize="66" letterSpacing="-3" fill="#16141A">
          BLE
        </text>
      </g>

      {/* Heavy Architectural Underline Bar */}
      <rect x="10" y="110" width="186" height="6" fill="#16141A" />
      <rect x="204" y="110" width="60" height="6" fill="#F4B829" />
      <rect x="272" y="110" width="146" height="6" fill="#16141A" />
    </svg>

    <p className="mt-1 [@media(max-height:460px)]:mt-0.5 font-display text-xs sm:text-sm [@media(max-height:460px)]:text-[10px] font-bold tracking-[0.22em] text-[#DF4A3E] whitespace-nowrap">
      A ROOM THAT LIES
    </p>
  </div>
);

/**
 * Level Devil Flat-Tactile "STAGE PREVIEW" Card.
 * Deep Ink 3px frame + hard shadow housing a flat Warm Parchment chamber with
 * solid ink ledges, crimson spikes, amber exit door, and the equipped runner
 * trailing live custom Dash FX particles!
 */
export const StagePreviewCard: React.FC<{
  levelNumber: number;
  levelTitle: string;
  character: CharacterDefinition;
  dashFxColor?: string;
  onStartPreview?: () => void;
}> = ({
  levelNumber,
  levelTitle,
  character,
  dashFxColor = '#F4B829',
  onStartPreview,
}) => {
  const scarfColor =
    character.id === 'char_mira'
      ? '#F4B829'
      : character.id === 'char_pip'
      ? '#38BDF8'
      : character.id === 'char_bolt'
      ? '#22C55E'
      : '#DF4A3E';

  const bodyColor =
    character.id === 'char_pip' || character.id === 'char_echo'
      ? '#FBF8F0'
      : '#16141A';

  const levelPadded = String(levelNumber).padStart(2, '0');

  return (
    <div className="flex w-full max-w-[460px] [@media(max-height:500px)]:max-w-[340px] [@media(max-height:420px)]:max-w-[300px] flex-col items-center">
      <button
        type="button"
        onClick={onStartPreview}
        aria-label={`Enter Level ${levelPadded}: ${levelTitle}`}
        className="group relative flex w-full flex-col items-center focus:outline-none focus-visible:ring-4 focus-visible:ring-[#DF4A3E] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
      >
        {/* Outer Flat-Tactile Deep Ink Frame with Hard Drop Shadow */}
        <div className="relative w-full rounded-lg border-[3px] border-[#16141A] bg-[#232029] p-[4px] shadow-[0_6px_0_#16141A]">
          {/* Header Strip */}
          <div className="relative flex w-full items-center justify-between border-b-[3px] border-[#16141A] bg-[#232029] px-3 py-1.5 [@media(max-height:460px)]:py-1">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-extrabold text-[#F4B829]">
              <span
                aria-hidden="true"
                className="inline-block h-2 w-2 rounded-[1px] bg-[#DF4A3E]"
              />
              ROOM {levelPadded}
            </span>
            <span className="font-display text-xs [@media(max-height:460px)]:text-[10px] font-bold tracking-[0.16em] text-[#FBF8F0]">
              STAGE PREVIEW
            </span>
            <span className="font-mono text-[10px] font-extrabold text-[#B4AC96]">
              TAP ▶
            </span>
          </div>

          {/* Flat Level Devil Warm Parchment Chamber Diorama */}
          <div className="relative w-full overflow-hidden border-2 border-[#16141A] bg-[#E6DEC8]">
            <svg
              viewBox="0 0 400 220"
              className="block w-full h-auto"
              shapeRendering="crispEdges"
            >
              {/* Warm Parchment Sky */}
              <rect x="0" y="0" width="400" height="220" fill="#E6DEC8" />

              {/* Crisp Architectural Grid */}
              <g stroke="#16141A" strokeOpacity="0.065" strokeWidth="1">
                {[40, 80, 120, 160, 200, 240, 280, 320, 360].map((x) => (
                  <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={220} />
                ))}
                {[40, 80, 120, 160].map((y) => (
                  <line key={`hy-${y}`} x1={0} y1={y} x2={400} y2={y} />
                ))}
              </g>

              {/* Flat Signal Amber Exit Door on Right Ledge */}
              <g transform="translate(318, 66)">
                <rect x="0" y="0" width="46" height="78" fill="#16141A" />
                <rect x="3" y="3" width="40" height="75" fill="#F4B829" />
                <rect x="7" y="7" width="32" height="71" fill="#16141A" />
                <rect x="11" y="11" width="24" height="67" fill="#232029" />
                <rect x="29" y="42" width="4" height="5" fill="#F4B829" />
              </g>

              {/* Custom Dash Trail FX Pixels behind Runner */}
              <g className="dust-mote">
                <rect x="52" y="132" width="7" height="7" fill={dashFxColor} fillOpacity="0.45" />
                <rect x="65" y="124" width="8" height="8" fill={dashFxColor} fillOpacity="0.7" />
                <rect x="78" y="130" width="9" height="9" fill={dashFxColor} fillOpacity="0.92" />
                <rect x="82" y="118" width="5" height="5" fill="#FBF8F0" fillOpacity="0.85" />
              </g>

              {/* Active Pixel Runner Striding on Left Ledge */}
              <g transform="translate(98, 94)">
                <rect x="4" y="47" width="26" height="3" fill="#16141A" fillOpacity="0.28" />
                <g className="runner-breathe">
                  {/* Flowing Scarf */}
                  <rect x="-14" y="18" width="16" height="5" fill={scarfColor} />
                  <rect x="-20" y="21" width="10" height="4" fill={scarfColor} />
                  {/* Head + Helmet */}
                  <rect x="4" y="0" width="22" height="17" fill={bodyColor} stroke="#16141A" strokeWidth="2" />
                  <rect x="11" y="5" width="13" height="10" fill="#F7D3B5" />
                  <rect x="15" y="7" width="3" height="4" fill="#16141A" />
                  <rect x="21" y="7" width="3" height="4" fill="#16141A" />
                  {/* Torso + Collar Scarf */}
                  <rect x="5" y="17" width="20" height="18" fill={bodyColor} stroke="#16141A" strokeWidth="2" />
                  <rect x="4" y="16" width="22" height="4" fill={scarfColor} />
                  {/* Striding Legs */}
                  <rect x="4" y="35" width="7" height="12" fill={bodyColor} stroke="#16141A" strokeWidth="1.5" />
                  <rect x="18" y="35" width="7" height="12" fill={bodyColor} stroke="#16141A" strokeWidth="1.5" />
                </g>
              </g>

              {/* Center Recessed Pit with Sharp Signal Crimson Spikes */}
              <g transform="translate(166, 178)">
                <rect x="0" y="0" width="96" height="42" fill="#16141A" />
                {[4, 19, 34, 49, 64, 79].map((sx) => (
                  <g key={sx} transform={`translate(${sx}, 18)`}>
                    <polygon points="0,0 7,-18 14,0" fill="#16141A" />
                    <polygon points="2,0 7,-14 12,0" fill="#DF4A3E" />
                    <polygon points="5,-8 7,-14 9,-8" fill="#FBF8F0" />
                  </g>
                ))}
              </g>

              {/* Solid Flat Deep Ink Ledges (Left, Pit Floor, Right) */}
              <rect x="0" y="144" width="168" height="76" fill="#16141A" />
              <rect x="0" y="144" width="168" height="4" fill="#2C2733" />
              <rect x="168" y="196" width="96" height="24" fill="#16141A" />
              <rect x="262" y="144" width="138" height="76" fill="#16141A" />
              <rect x="262" y="144" width="138" height="4" fill="#2C2733" />
            </svg>
          </div>
        </div>

        {/* Crisp Deep Ink & Crimson Caption Directly Below Frame */}
        <div className="mt-2.5 [@media(max-height:460px)]:mt-1.5 text-center leading-tight">
          <div className="font-display text-xs sm:text-sm [@media(max-height:460px)]:text-[11px] font-bold tracking-[0.08em] text-[#16141A] tabular-nums">
            LEVEL {levelPadded} · {levelTitle.toUpperCase()}
          </div>
          <div className="mt-0.5 font-mono text-[11px] sm:text-xs [@media(max-height:460px)]:text-[10px] font-extrabold tracking-[0.14em] text-[#232029]/80">
            RUNNER: {character.name.toUpperCase()}
          </div>
        </div>
      </button>
    </div>
  );
};

/**
 * 01_loading_level_devil — Flat-Tactile Boot Loading Screen:
 * Fractured UNSTABLE logo, 16-segment Signal Amber progress bar inside Ink/Charcoal trough,
 * and solid Deep Ink chamber floor with Signal Crimson spikes silhouette underneath.
 */
export const BootLoadingContent: React.FC<{
  progress: number;
}> = ({ progress }) => {
  const clamped = Math.max(4, Math.min(100, progress));
  const filledSegments = Math.max(1, Math.round((clamped / 100) * 16));

  return (
    <div className="relative z-10 flex w-full max-w-xl flex-col items-center justify-center px-4 [@media(max-height:480px)]:scale-[0.85]">
      <UnstableLogoSvg compact />

      {/* 16-Segment Signal Amber Progress Bar */}
      <div className="mt-5 w-full max-w-[340px]">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] sm:text-xs font-extrabold tracking-[0.16em] text-[#16141A]">
          <span>LOADING CHAMBERS</span>
          <span className="tabular-nums text-[#DF4A3E]">{Math.round(clamped)}%</span>
        </div>
        <SegmentedVaultProgress filled={filledSegments} total={16} className="h-5" />
      </div>

      {/* Minimal Flat Chamber Floor & Crimson Spikes Silhouette */}
      <div className="mt-6 w-full max-w-[360px] overflow-hidden rounded-lg border-[3px] border-[#16141A] bg-[#E6DEC8] shadow-[0_5px_0_#16141A]">
        <svg viewBox="0 0 360 66" className="block w-full h-auto" shapeRendering="crispEdges" aria-hidden="true">
          <rect x="0" y="0" width="360" height="66" fill="#E6DEC8" />
          {/* Runner Silhouette */}
          <g transform="translate(52, 16)" className="runner-hop">
            <rect x="-8" y="10" width="10" height="4" fill="#DF4A3E" />
            <rect x="0" y="0" width="14" height="14" fill="#16141A" />
            <rect x="8" y="3" width="3" height="3" fill="#38BDF8" />
            <rect x="1" y="14" width="12" height="10" fill="#16141A" />
            <rect x="2" y="24" width="4" height="6" fill="#16141A" />
            <rect x="8" y="24" width="4" height="6" fill="#16141A" />
          </g>
          {/* Spikes in Pit */}
          {[136, 152, 168, 184, 200].map((sx) => (
            <g key={sx} transform={`translate(${sx}, 56)`}>
              <polygon points="0,0 7,-16 14,0" fill="#16141A" />
              <polygon points="2,0 7,-12 12,0" fill="#DF4A3E" />
            </g>
          ))}
          {/* Amber Exit Door */}
          <rect x="292" y="10" width="28" height="36" fill="#16141A" />
          <rect x="295" y="13" width="22" height="33" fill="#F4B829" />
          <rect x="299" y="17" width="14" height="29" fill="#232029" />
          {/* Solid Ink Floor */}
          <rect x="0" y="46" width="128" height="20" fill="#16141A" />
          <rect x="128" y="56" width="96" height="10" fill="#16141A" />
          <rect x="224" y="46" width="136" height="20" fill="#16141A" />
        </svg>
      </div>
    </div>
  );
};
