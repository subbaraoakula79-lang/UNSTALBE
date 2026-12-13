import React from 'react';
import { CharacterDefinition } from '../game/types';
import { HAZARD_STRIPE_STYLE } from '../game/theme';

export const UnstableLogoSvg: React.FC = () => (
  <div className="flex w-full flex-col items-center select-none">
    <svg
      viewBox="0 0 360 116"
      className="w-full h-auto overflow-visible"
      aria-label="UNSTABLE"
    >
      {/* Leaping runner Niko above the hazard ledge */}
      <g transform="translate(226, 2)">
        {/* Crimson fluttering scarf */}
        <rect x="-12" y="13" width="12" height="4" fill="#E63946" />
        <rect x="-16" y="15" width="6" height="3" fill="#E63946" />
        {/* Runner head & torso */}
        <rect x="0" y="1" width="14" height="12" fill="#18120C" />
        <rect x="2" y="13" width="10" height="10" fill="#18120C" />
        {/* Cyan eyes */}
        <rect x="8" y="5" width="2.5" height="3" fill="#38BDF8" />
        <rect x="12" y="5" width="2" height="3" fill="#38BDF8" />
        {/* Striding legs */}
        <rect x="-3" y="21" width="6" height="5" fill="#18120C" />
        <rect x="10" y="20" width="6" height="5" fill="#18120C" />
        {/* Motion arc */}
        <path
          d="M -20 28 Q -11 17 0 17"
          fill="none"
          stroke="#18120C"
          strokeWidth="2.4"
          strokeDasharray="3 3"
        />
      </g>

      {/* Hazard striped ledge floating above UNSTABLE */}
      <g transform="translate(206, 31)">
        <rect x="0" y="0" width="68" height="8" fill="#18120C" />
        <polygon points="4,1 14,1 10,7 0,7" fill="#F5C724" />
        <polygon points="20,1 30,1 26,7 16,7" fill="#F5C724" />
        <polygon points="36,1 46,1 42,7 32,7" fill="#F5C724" />
        <polygon points="52,1 62,1 58,7 48,7" fill="#F5C724" />
      </g>

      {/* Bold UNSTABLE Typography spanning the full 360px column */}
      <text
        x="0"
        y="95"
        fontFamily="Bricolage Grotesque, system-ui, sans-serif"
        fontWeight="900"
        fontSize="74"
        letterSpacing="-3"
        fill="#18120C"
      >
        UNST
      </text>

      {/* Highlighted cracked hazard-yellow A */}
      <g transform="translate(178, 37)">
        <polygon
          points="26,4 50,58 37,58 32,45 19,45 14,58 0,58"
          fill="#F5C724"
          stroke="#18120C"
          strokeWidth="3.2"
          strokeLinejoin="miter"
        />
        <polygon points="25,18 20,35 30,35" fill="#D49A42" stroke="#18120C" strokeWidth="2.5" />
        {/* Architectural crack lines */}
        <path
          d="M 16 25 L 24 31 L 19 41 L 29 48"
          fill="none"
          stroke="#18120C"
          strokeWidth="2.5"
        />
      </g>

      <text
        x="228"
        y="95"
        fontFamily="Bricolage Grotesque, system-ui, sans-serif"
        fontWeight="900"
        fontSize="74"
        letterSpacing="-3"
        fill="#18120C"
      >
        BLE
      </text>

      {/* Cracked underline rule */}
      <rect x="2" y="103" width="174" height="6" fill="#18120C" />
      <rect x="230" y="103" width="128" height="6" fill="#18120C" />
    </svg>
    <p className="mt-1.5 w-full text-center font-mono text-xs sm:text-sm font-black tracking-[0.24em] text-[#18120C]">
      THINK · JUMP · SURVIVE
    </p>
  </div>
);

export const StagePreviewCard: React.FC<{
  worldNumber: number;
  stageNumber: number;
  worldTitle: string;
  character: CharacterDefinition;
  onStartPreview?: () => void;
}> = ({ worldNumber, stageNumber, worldTitle, character, onStartPreview }) => {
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
      ? '#F7F3E8'
      : '#18120C';

  return (
    <div className="w-full max-w-[460px] flex flex-col items-center">
      <button
        type="button"
        onClick={onStartPreview}
        aria-label={`Stage Preview: World ${worldNumber} Stage ${stageNumber}`}
        className="group w-full overflow-hidden rounded-xl border-[4px] border-[#18120C] bg-[#18120C] shadow-[0_8px_0_rgba(24,18,12,0.55)] text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-[#F5C724]"
      >
        {/* Top Framed Header */}
        <div className="flex items-center justify-between border-b-[3px] border-[#18120C] bg-[#18120C] px-4 py-2 [@media(max-height:540px)]:py-1">
          <span className="h-2 w-8 rounded-sm bg-[#352619]" />
          <span className="font-mono text-xs sm:text-sm font-black tracking-[0.18em] text-[#F7F3E8]">
            STAGE PREVIEW
          </span>
          <span className="h-2 w-8 rounded-sm bg-[#352619]" />
        </div>

        {/* Live Animated Chamber SVG (Clean, Calm, Trap-Free — ZERO Trap Hints!) */}
        <div className="relative bg-[#D49A42]">
          <svg
            viewBox="0 0 360 190"
            className="block w-full h-auto"
            shapeRendering="crispEdges"
          >
            {/* Architectural grid background */}
            <rect x="0" y="0" width="360" height="190" fill="#D49A42" />
            {[36, 72, 108, 144, 180, 216, 252, 288, 324].map((gx) => (
              <line
                key={`gx-${gx}`}
                x1={gx}
                y1="0"
                x2={gx}
                y2="190"
                stroke="#18120C"
                strokeOpacity="0.09"
                strokeWidth="1"
              />
            ))}
            {[36, 72, 108, 144].map((gy) => (
              <line
                key={`gy-${gy}`}
                x1="0"
                y1={gy}
                x2="360"
                y2={gy}
                stroke="#18120C"
                strokeOpacity="0.09"
                strokeWidth="1"
              />
            ))}

            {/* Solid Continuous Espresso Masonry Floor (Zero Spikes, Zero Cracks) */}
            <rect x="0" y="138" width="360" height="52" fill="#241A11" />
            <rect x="0" y="138" width="360" height="5" fill="#3D2B1D" />
            <line x1="0" y1="138" x2="360" y2="138" stroke="#18120C" strokeWidth="2.5" />
            <line x1="0" y1="164" x2="360" y2="164" stroke="#18120C" strokeWidth="1.5" />
            {[36, 72, 108, 144, 180, 216, 252, 288, 324].map((mx) => (
              <line
                key={`mx-${mx}`}
                x1={mx}
                y1="143"
                x2={mx}
                y2="164"
                stroke="#18120C"
                strokeWidth="1.5"
              />
            ))}
            {[18, 54, 90, 126, 162, 198, 234, 270, 306, 342].map((mx2) => (
              <line
                key={`mx2-${mx2}`}
                x1={mx2}
                y1="164"
                x2={mx2}
                y2="190"
                stroke="#18120C"
                strokeWidth="1.5"
              />
            ))}

            {/* Elevated Architectural Stone Step */}
            <rect x="134" y="108" width="88" height="16" fill="#241A11" stroke="#18120C" strokeWidth="2.5" />
            <rect x="136" y="110" width="84" height="3" fill="#3D2B1D" />
            <line x1="164" y1="110" x2="164" y2="124" stroke="#18120C" strokeWidth="1.5" />
            <line x1="194" y1="110" x2="194" y2="124" stroke="#18120C" strokeWidth="1.5" />

            {/* Glowing Golden Exit Door */}
            <g transform="translate(284, 72)">
              <rect x="-4" y="-4" width="44" height="70" rx="4" fill="#F5C724" fillOpacity="0.22" />
              <rect x="0" y="0" width="36" height="66" rx="2" fill="#F5C724" stroke="#18120C" strokeWidth="3" />
              <rect x="6" y="6" width="24" height="60" fill="#18120C" />
              <rect x="8" y="8" width="20" height="58" fill="#241A11" />
              <rect x="22" y="34" width="4" height="5" fill="#F5C724" />
            </g>

            {/* Idle/Breathing Runner Character standing calmly ready */}
            <g transform="translate(58, 98)">
              <g className="runner-breathe">
                {/* Fluttering Scarf */}
                <rect x="-14" y="14" width="14" height="5" fill={scarfColor} />
                <rect x="-18" y="17" width="7" height="3" fill={scarfColor} />
                {/* Head & Torso */}
                <rect x="2" y="0" width="18" height="14" fill={bodyColor} />
                <rect x="0" y="14" width="20" height="16" fill={bodyColor} />
                <rect x="2" y="12" width="18" height="3" fill={scarfColor} />
                {/* Eyes */}
                <rect x="11" y="5" width="3" height="4" fill="#38BDF8" />
                <rect x="16" y="5" width="2" height="4" fill="#38BDF8" />
                {/* Boots */}
                <rect x="2" y="30" width="5" height="10" fill={bodyColor} />
                <rect x="13" y="30" width="5" height="10" fill={bodyColor} />
              </g>
            </g>
          </svg>
        </div>

        {/* Bottom Accent Trim inside preview frame */}
        <div className="h-2 w-full border-t-[3px] border-[#18120C]" style={HAZARD_STRIPE_STYLE} />
      </button>

      {/* Cleanly Aligned Caption Beneath Card */}
      <div className="mt-3 [@media(max-height:540px)]:mt-1.5 text-center">
        <div className="font-mono text-xs sm:text-sm [@media(max-height:540px)]:text-[11px] font-black tracking-wide text-[#18120C]">
          WORLD {worldNumber} - STAGE {stageNumber} · {worldTitle.toUpperCase()}
        </div>
        <div className="font-mono text-[11px] [@media(max-height:540px)]:text-[10px] font-bold text-[#18120C]/80">
          RUNNER: {character.name.toUpperCase()}
        </div>
      </div>
    </div>
  );
};

export const BootLoadingContent: React.FC<{
  progress: number;
}> = ({ progress }) => {
  const totalSegments = 20;
  const filledSegments = Math.round((Math.min(100, progress) / 100) * totalSegments);

  return (
    <div className="relative z-10 flex w-full max-w-2xl flex-col items-center justify-center px-4 [@media(max-height:540px)]:scale-[0.8]">
      {/* Floating dust motes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="dust-mote absolute left-[18%] top-[22%] h-2 w-2 bg-[#18120C]/25" />
        <span className="dust-mote absolute right-[20%] top-[26%] h-2 w-2 bg-[#F5C724]/55" style={{ animationDelay: '0.8s' }} />
        <span className="dust-mote absolute left-[28%] bottom-[28%] h-1.5 w-1.5 bg-[#F7F3E8]/55" style={{ animationDelay: '1.5s' }} />
        <span className="dust-mote absolute right-[26%] bottom-[32%] h-2 w-2 bg-[#18120C]/20" style={{ animationDelay: '2.1s' }} />
      </div>

      {/* Leaping Pixel Niko with Crimson Scarf */}
      <svg
        width="84"
        height="72"
        viewBox="0 0 28 24"
        shapeRendering="crispEdges"
        className="mb-2"
        aria-hidden="true"
      >
        {/* Crimson Scarf */}
        <rect x="2" y="10" width="8" height="2" fill="#E63946" />
        <rect x="1" y="9" width="4" height="2" fill="#E63946" />
        <rect x="9" y="11" width="7" height="2" fill="#E63946" />
        {/* Head */}
        <rect x="10" y="3" width="9" height="8" fill="#18120C" />
        {/* Cyan Eyes */}
        <rect x="14" y="6" width="2" height="2" fill="#38BDF8" />
        <rect x="17" y="6" width="2" height="2" fill="#38BDF8" />
        {/* Body & Mid-Leap Limbs */}
        <rect x="10" y="12" width="7" height="6" fill="#18120C" />
        <rect x="17" y="12" width="4" height="2" fill="#18120C" />
        <rect x="7" y="14" width="3" height="2" fill="#18120C" />
        <rect x="7" y="18" width="4" height="3" fill="#18120C" />
        <rect x="15" y="18" width="4" height="4" fill="#18120C" />
      </svg>

      {/* Bold Geometric Pixel UNSTABLE + Cracked Hazard Block */}
      <h1
        className="font-display text-5xl sm:text-7xl font-black tracking-[0.14em] text-[#18120C] leading-none text-center"
        style={{ textShadow: '3px 3px 0 rgba(247, 243, 232, 0.25)' }}
      >
        UNSTABLE
      </h1>

      {/* Cracked Hazard-Yellow Collapsing Block Motif under the A */}
      <svg
        width="100"
        height="40"
        viewBox="0 0 50 20"
        shapeRendering="crispEdges"
        className="mt-1"
        aria-hidden="true"
      >
        <g transform="translate(4, 2) rotate(-8 10 6)">
          <rect x="0" y="0" width="18" height="10" fill="#F5C724" stroke="#18120C" strokeWidth="1.5" />
          <rect x="2" y="7" width="14" height="2" fill="#18120C" />
        </g>
        <g transform="translate(26, 4) rotate(11 10 6)">
          <rect x="0" y="0" width="18" height="10" fill="#F5C724" stroke="#18120C" strokeWidth="1.5" />
          <rect x="2" y="7" width="14" height="2" fill="#18120C" />
        </g>
        <rect x="22" y="15" width="3" height="3" fill="#18120C" />
        <rect x="28" y="17" width="2" height="2" fill="#F5C724" />
        <rect x="17" y="16" width="2" height="2" fill="#18120C" />
      </svg>

      <p className="mt-2 font-mono text-sm sm:text-base font-extrabold tracking-[0.26em] text-[#18120C] text-center">
        THINK · JUMP · SURVIVE
      </p>

      {/* Bottom Diorama Row: Twin Doors Flanking Segmented LOADING... Bar */}
      <div className="mt-7 flex w-full items-end justify-center gap-3 sm:gap-8">
        {/* Left Doorway */}
        <svg viewBox="0 0 24 26" shapeRendering="crispEdges" className="h-10 w-9 sm:h-13 sm:w-12 shrink-0" aria-hidden="true">
          <rect x="2" y="2" width="16" height="24" fill="#18120C" />
          <rect x="4" y="4" width="12" height="22" fill="#F5C724" />
          <rect x="14" y="5" width="8" height="21" fill="#241A11" stroke="#18120C" strokeWidth="1.5" />
          <rect x="15" y="14" width="2" height="2" fill="#F5C724" />
        </svg>

        {/* Segmented LOADING... Bar */}
        <div className="w-full max-w-[230px] sm:max-w-sm">
          <div className="mb-1.5 text-center font-mono text-xs sm:text-sm font-black tracking-[0.22em] text-[#18120C]">
            LOADING...
          </div>
          <div
            className="grid gap-0.5 sm:gap-1 rounded border-[3px] border-[#18120C] bg-[#18120C] p-1 shadow-[0_4px_0_rgba(24,18,12,0.45)]"
            style={{ gridTemplateColumns: `repeat(${totalSegments}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: totalSegments }).map((_, idx) => (
              <div
                key={idx}
                className="h-3.5 sm:h-4 transition-colors duration-75"
                style={{
                  backgroundColor: idx < filledSegments ? '#F5C724' : '#2C2016',
                }}
              />
            ))}
          </div>
        </div>

        {/* Right Doorway */}
        <svg viewBox="0 0 24 26" shapeRendering="crispEdges" className="h-10 w-9 sm:h-13 sm:w-12 shrink-0" aria-hidden="true">
          <rect x="6" y="2" width="16" height="24" fill="#18120C" />
          <rect x="8" y="4" width="12" height="22" fill="#F5C724" />
          <rect x="2" y="5" width="8" height="21" fill="#241A11" stroke="#18120C" strokeWidth="1.5" />
          <rect x="7" y="14" width="2" height="2" fill="#F5C724" />
        </svg>
      </div>
    </div>
  );
};
