import React, { useRef, useState } from 'react';
import { CHARACTERS, LEVELS, WORLDS } from '../game/levelsData';
import {
  getPresetNormalizedPositions,
  getWorldProgressCount,
  isWorldUnlocked,
  LEVELS_PER_WORLD,
  TOTAL_LEVELS,
} from '../game/saveSystem';
import {
  DARK_BLUEPRINT_STYLE,
  getAmberBlueprintStyle,
  HAZARD_STRIPE_STYLE,
} from '../game/theme';
import {
  CharacterDefinition,
  CharacterId,
  GameSettings,
  LevelDefinition,
  SaveDataV1,
  TouchControlLayout,
  WorldId,
} from '../game/types';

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
  size = 64,
  selected = false,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`mx-auto block shrink-0 rounded-lg border-[3px] transition-all ${
        selected
          ? 'border-[#18120C] bg-[#F5C724] shadow-[0_3px_0_#18120C]'
          : 'border-[#4D3B29] bg-[#1D150E]'
      }`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        fill={selected ? '#DEAA58' : '#241A11'}
      />
      {character.id === 'char_pip' ? (
        <>
          <rect x="11" y="2" width="2" height="3" fill="#E2E8F0" />
          <rect x="10" y="1" width="4" height="2" fill="#38BDF8" />
          <rect x="5" y="5" width="14" height="14" fill="#F8FAFC" />
          <rect x="6" y="15" width="12" height="5" fill="#94A3B8" />
          <rect x="6" y="7" width="12" height="6" fill="#18120C" />
          <rect x="8" y="9" width="3" height="2" fill="#38BDF8" />
          <rect x="13" y="9" width="3" height="2" fill="#38BDF8" />
        </>
      ) : character.id === 'char_mira' ? (
        <>
          <rect x="5" y="4" width="14" height="9" fill="#E63946" />
          <rect x="4" y="7" width="3" height="8" fill="#9B1C26" />
          <rect x="7" y="7" width="10" height="7" fill="#F7F3E8" />
          <rect x="9" y="9" width="2" height="3" fill="#18120C" />
          <rect x="14" y="9" width="2" height="3" fill="#18120C" />
          <rect x="6" y="14" width="12" height="6" fill="#7A2018" />
          <rect x="5" y="13" width="14" height="2" fill="#F5C724" />
        </>
      ) : character.id === 'char_bolt' ? (
        <>
          <rect x="5" y="3" width="14" height="5" fill="#22C55E" />
          <rect x="5" y="6" width="15" height="3" fill="#F5C724" />
          <rect x="7" y="7" width="4" height="2" fill="#FEF08A" />
          <rect x="13" y="7" width="4" height="2" fill="#FEF08A" />
          <rect x="6" y="9" width="12" height="6" fill="#FDE68A" />
          <rect x="9" y="10" width="2" height="3" fill="#18120C" />
          <rect x="14" y="10" width="2" height="3" fill="#18120C" />
          <rect x="6" y="15" width="12" height="5" fill="#EA580C" />
        </>
      ) : character.id === 'char_echo' ? (
        <>
          <rect x="6" y="4" width="12" height="14" fill="#F7F3E8" />
          <rect x="5" y="6" width="14" height="11" fill="#F7F3E8" />
          <rect x="5" y="17" width="3" height="3" fill="#BAE6FD" />
          <rect x="10" y="17" width="4" height="3" fill="#BAE6FD" />
          <rect x="16" y="17" width="3" height="3" fill="#BAE6FD" />
          <rect x="9" y="8" width="2" height="4" fill="#18120C" />
          <rect x="14" y="8" width="2" height="4" fill="#18120C" />
        </>
      ) : (
        <>
          {/* Niko with signature crimson scarf */}
          <rect x="2" y="12" width="5" height="2" fill="#E63946" />
          <rect x="1" y="13" width="3" height="2" fill="#E63946" />
          <rect x="7" y="4" width="10" height="10" fill="#18120C" />
          <rect x="8" y="14" width="8" height="6" fill="#18120C" />
          <rect x="6" y="12" width="12" height="2" fill="#E63946" />
          <rect x="10" y="7" width="2" height="3" fill="#38BDF8" />
          <rect x="14" y="7" width="2" height="3" fill="#38BDF8" />
        </>
      )}
    </svg>
  );
};

const BackPillButton: React.FC<{ onClick: () => void; label?: string }> = ({
  onClick,
  label = 'Back',
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="flex h-10 shrink-0 items-center gap-2 rounded-lg border-2 border-[#4D3B29] bg-[#241A11] px-3.5 font-mono text-xs font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_3px_0_#0D0906] hover:border-[#F5C724] hover:text-[#F5C724] active:translate-y-[1px] active:shadow-none transition-all whitespace-nowrap"
  >
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
    <span>BACK</span>
  </button>
);

const PadlockIcon: React.FC = () => (
  <svg
    width="26"
    height="30"
    viewBox="0 0 24 28"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M7 11V8C7 5.23858 9.23858 3 12 3C14.7614 3 17 5.23858 17 8V11"
      stroke="#F5C724"
      strokeWidth="2.8"
      strokeLinecap="square"
    />
    <rect
      x="4"
      y="11"
      width="16"
      height="14"
      rx="2"
      fill="#F5C724"
      stroke="#18120C"
      strokeWidth="2"
    />
    <circle cx="12" cy="17" r="2" fill="#18120C" />
    <rect x="11" y="18" width="2" height="3.5" fill="#18120C" />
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
  const initialLevel =
    LEVELS.find((l) => l.id === currentLevelId) ?? LEVELS[0];
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>(
    initialLevel.worldId
  );
  const swipeStartXRef = useRef<number | null>(null);
  const pillsRef = useRef<HTMLDivElement | null>(null);

  const activeWorldIdx = Math.max(
    0,
    WORLDS.findIndex((w) => w.id === selectedWorldId)
  );
  const activeWorld = WORLDS[activeWorldIdx] ?? WORLDS[0];
  const worldLevels: LevelDefinition[] = activeWorld.levelIds
    .map((id) => LEVELS.find((l) => l.id === id))
    .filter((l): l is LevelDefinition => Boolean(l));

  const worldCompleted = getWorldProgressCount(save, activeWorld.id);
  const totalCompleted = save.completed_level_ids.length;

  const selectWorldByDelta = (delta: -1 | 1) => {
    const nextIdx = Math.max(0, Math.min(WORLDS.length - 1, activeWorldIdx + delta));
    const nextWorld = WORLDS[nextIdx];
    if (nextWorld) {
      setSelectedWorldId(nextWorld.id);
    }
  };

  const handleSwipeStart = (e: React.TouchEvent<HTMLDivElement>) => {
    swipeStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleSwipeEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (swipeStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
    const dx = endX - swipeStartXRef.current;
    swipeStartXRef.current = null;
    if (Math.abs(dx) >= 44) {
      selectWorldByDelta(dx < 0 ? 1 : -1);
    }
  };

  const scrollWorldTabs = (delta: -1 | 1) => {
    selectWorldByDelta(delta);
    if (pillsRef.current) {
      pillsRef.current.scrollBy({ left: delta * 140, behavior: 'smooth' });
    }
  };

  const renderStageCard = (lvl: LevelDefinition, stageInWorld: number) => {
    const isCompleted = save.completed_level_ids.includes(lvl.id);
    const isUnlocked = save.unlocked_level_ids.includes(lvl.id);
    const isCurrent = lvl.id === currentLevelId;
    const isSelectedStage = isUnlocked && isCurrent && !isCompleted;
    const bestMs = save.best_times_ms[lvl.id];
    const stageStr = String(stageInWorld).padStart(2, '0');

    return (
      <button
        key={lvl.id}
        type="button"
        disabled={!isUnlocked}
        aria-label={`World ${activeWorld.number} Stage ${stageInWorld}${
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
        className={`group relative flex min-h-[168px] sm:min-h-[208px] flex-col justify-between overflow-hidden rounded-xl border-[3px] text-left transition-all ${
          !isUnlocked
            ? 'cursor-not-allowed border-[#52402E] bg-[#1F1710]/95 text-[#A89680]'
            : isSelectedStage
            ? 'border-[#18120C] bg-[#F5C724] text-[#18120C] shadow-[0_6px_0_#0D0906] hover:bg-[#FDE047] active:translate-y-[2px] active:shadow-none'
            : isCompleted
            ? 'border-[#22C55E] bg-[#241A11] text-[#F7F3E8] shadow-[0_5px_0_#0D0906] hover:bg-[#2F2216] active:translate-y-[2px] active:shadow-none'
            : 'border-[#F5C724] bg-[#241A11] text-[#F7F3E8] shadow-[0_5px_0_#0D0906] hover:bg-[#2F2216] active:translate-y-[2px] active:shadow-none'
        }`}
      >
        {/* Hazard-stripe header on currently selected stage */}
        {isSelectedStage && (
          <div className="h-2.5 w-full shrink-0 border-b-2 border-[#18120C]" style={HAZARD_STRIPE_STYLE} />
        )}

        <div className="flex flex-1 flex-col justify-between p-3 sm:p-3.5">
          {/* Card Top Row: Stage Number + 4-State Badge */}
          <div className="flex items-center justify-between gap-1">
            <span
              className={`font-display text-xl sm:text-2xl font-black leading-none tabular-nums ${
                isSelectedStage
                  ? 'text-[#18120C]'
                  : isUnlocked
                  ? 'text-[#F7F3E8]'
                  : 'text-[#8E7A64]'
              }`}
            >
              {stageStr}
            </span>
            {isSelectedStage ? (
              <span className="rounded bg-[#18120C] px-1.5 py-0.5 font-mono text-[9px] font-black tracking-wider text-[#F5C724]">
                CURRENT
              </span>
            ) : isCompleted ? (
              <span className="rounded bg-[#22C55E] px-1.5 py-0.5 font-mono text-[10px] font-black text-[#18120C]">
                ✓
              </span>
            ) : isUnlocked ? (
              <span className="font-mono text-[10px] font-black tracking-wider text-[#F5C724]">
                OPEN
              </span>
            ) : (
              <span className="font-mono text-[10px] font-bold text-[#8E7A64]">
                LVL {String(lvl.number).padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Card Center Visual (Clean, Trap-Free Architectural Diorama — ZERO Spikes!) */}
          <div className="my-2 flex items-center justify-center">
            {!isUnlocked ? (
              <PadlockIcon />
            ) : (
              <div
                className={`relative flex h-16 sm:h-20 w-full items-end justify-between overflow-hidden rounded-lg border-2 px-2.5 pb-2 ${
                  isSelectedStage
                    ? 'border-[#18120C] bg-[#D49A42]'
                    : isCompleted
                    ? 'border-[#352619] bg-[#18120C]'
                    : 'border-[#4D3B29] bg-[#D49A42]/90'
                }`}
              >
                {/* Solid architectural floor bar */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2 bg-[#18120C]" />
                {/* Subtle floating stone step (no traps!) */}
                <div className="pointer-events-none absolute left-[38%] bottom-6 h-1.5 w-[24%] bg-[#18120C]" />

                {/* Mini runner silhouette */}
                <svg width="20" height="24" viewBox="0 0 12 16" shapeRendering="crispEdges" className="relative z-10" aria-hidden="true">
                  <rect x="1" y="8" width="4" height="2" fill="#E63946" />
                  <rect x="4" y="2" width="6" height="6" fill={isCompleted ? '#F7F3E8' : '#18120C'} />
                  <rect x="4" y="8" width="6" height="5" fill={isCompleted ? '#F7F3E8' : '#18120C'} />
                  <rect x="4" y="13" width="2" height="3" fill={isCompleted ? '#F7F3E8' : '#18120C'} />
                  <rect x="8" y="13" width="2" height="3" fill={isCompleted ? '#F7F3E8' : '#18120C'} />
                  <rect x="7" y="4" width="2" height="2" fill="#38BDF8" />
                </svg>

                {/* Mini exit door */}
                <svg width="16" height="22" viewBox="0 0 14 20" shapeRendering="crispEdges" className="relative z-10" aria-hidden="true">
                  <rect x="0" y="0" width="14" height="20" fill="#18120C" />
                  <rect x="2" y="2" width="10" height="18" fill="#F5C724" />
                  <rect x="4" y="4" width="6" height="16" fill="#241A11" />
                  <rect x="8" y="10" width="2" height="2" fill="#F5C724" />
                </svg>
              </div>
            )}
          </div>

          {/* Card Footer Action / Status */}
          <div className="flex items-center justify-between font-mono text-[10px] sm:text-xs font-black tracking-wider">
            {isSelectedStage ? (
              <span className="inline-flex w-full items-center justify-center gap-1 rounded-md bg-[#18120C] py-1.5 text-[#F5C724]">
                ▶ PLAY
              </span>
            ) : isCompleted ? (
              <span className="inline-flex w-full flex-col items-center justify-center leading-tight">
                <span className="text-[#22C55E]">COMPLETED</span>
                <span className="text-[#F5C724] tabular-nums">
                  {typeof bestMs === 'number' ? `BEST ${(bestMs / 1000).toFixed(1)}s` : `LVL ${String(lvl.number).padStart(2, '0')}`}
                </span>
              </span>
            ) : isUnlocked ? (
              <span className="inline-flex w-full items-center justify-center gap-1 rounded-md bg-[#F5C724] py-1.5 text-[#18120C]">
                ▶ PLAY
              </span>
            ) : (
              <span className="w-full text-center text-[#9A856D]">LOCKED</span>
            )}
          </div>
        </div>
      </button>
    );
  };

  return (
    <div
      className="safe-area-shell fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto select-none"
      style={DARK_BLUEPRINT_STYLE}
      role="dialog"
      aria-modal="true"
      aria-label="Level Map"
      onTouchStart={handleSwipeStart}
      onTouchEnd={handleSwipeEnd}
    >
      {/* Top Bar: BACK left | < WORLD N: TITLE > center | Star Counter right */}
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3">
        <BackPillButton onClick={onClose} label="Back to Menu" />

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            disabled={activeWorldIdx <= 0}
            onClick={() => selectWorldByDelta(-1)}
            aria-label="Previous World"
            className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#4D3B29] bg-[#241A11] font-mono text-base font-black text-[#F5C724] disabled:opacity-35 hover:border-[#F5C724] transition-colors"
          >
            ◀
          </button>

          <h2 className="font-display text-base sm:text-2xl font-black tracking-wide text-[#F7F3E8] text-center whitespace-nowrap">
            WORLD {activeWorld.number}:{' '}
            <span className="text-[#F5C724]">{activeWorld.title.toUpperCase()}</span>
          </h2>

          <button
            type="button"
            disabled={activeWorldIdx >= WORLDS.length - 1}
            onClick={() => selectWorldByDelta(1)}
            aria-label="Next World"
            className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#4D3B29] bg-[#241A11] font-mono text-base font-black text-[#F5C724] disabled:opacity-35 hover:border-[#F5C724] transition-colors"
          >
            ▶
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenProgress}
            aria-label={`Stars earned ${worldCompleted} of ${LEVELS_PER_WORLD}, total ${totalCompleted} of ${TOTAL_LEVELS}`}
            className="flex h-10 items-center gap-1.5 rounded-lg border-2 border-[#4D3B29] bg-[#241A11] px-3.5 font-mono text-xs font-extrabold text-[#F7F3E8] hover:border-[#F5C724] transition-colors whitespace-nowrap"
          >
            <span className="text-[#F5C724]">★</span>
            <span className="tabular-nums">
              {worldCompleted} / {LEVELS_PER_WORLD}
            </span>
          </button>
        </div>
      </header>

      {/* Center 5-Stage Row (5 evenly spaced stage cards per world) */}
      <div className="mx-auto my-4 w-full max-w-5xl flex-1 flex flex-col justify-center">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          {worldLevels.map((lvl, idx) => renderStageCard(lvl, idx + 1))}
        </div>
      </div>

      {/* Bottom Thumb-Friendly World Pill Selector (W01 - W04) */}
      <footer className="mx-auto flex w-full max-w-6xl items-center justify-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => scrollWorldTabs(-1)}
          disabled={activeWorldIdx <= 0}
          aria-label="Scroll Worlds Left"
          className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#4D3B29] bg-[#241A11] font-mono text-sm font-black text-[#F7F3E8] disabled:opacity-35 hover:border-[#F5C724]"
        >
          ‹
        </button>

        <div
          ref={pillsRef}
          className="flex items-center gap-2 overflow-x-auto py-1 px-1 no-scrollbar"
        >
          {WORLDS.map((w) => {
            const wDone = getWorldProgressCount(save, w.id);
            const wOpen = isWorldUnlocked(save, w.id);
            const isSel = w.id === activeWorld.id;
            const label = `W${String(w.number).padStart(2, '0')}`;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWorldId(w.id)}
                className={`flex h-11 min-w-[60px] shrink-0 items-center justify-center gap-1 rounded-xl border-2 px-3.5 font-mono text-xs sm:text-sm font-black transition-all whitespace-nowrap ${
                  isSel
                    ? 'border-[#F5C724] bg-[#F5C724] text-[#18120C] shadow-[0_3px_0_#0D0906]'
                    : wDone === LEVELS_PER_WORLD
                    ? 'border-[#22C55E]/70 bg-[#1B3322] text-[#F7F3E8]'
                    : wOpen
                    ? 'border-[#4D3B29] bg-[#241A11] text-[#F7F3E8] hover:border-[#F5C724]'
                    : 'border-[#3A2C1F] bg-[#1C150E] text-[#8E7A64]'
                }`}
              >
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollWorldTabs(1)}
          disabled={activeWorldIdx >= WORLDS.length - 1}
          aria-label="Scroll Worlds Right"
          className="flex h-11 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#4D3B29] bg-[#241A11] font-mono text-sm font-black text-[#F7F3E8] disabled:opacity-35 hover:border-[#F5C724]"
        >
          ›
        </button>
      </footer>
    </div>
  );
};

interface CharacterSelectModalProps {
  save: SaveDataV1;
  worldNumber?: number;
  onSelectCharacter: (characterId: CharacterId) => void;
  onClose: () => void;
}

export const CharacterSelectModal: React.FC<CharacterSelectModalProps> = ({
  save,
  worldNumber = 1,
  onSelectCharacter,
  onClose,
}) => {
  const [previewId, setPreviewId] = useState<CharacterId>(
    save.selected_character_id
  );
  const previewChar =
    CHARACTERS.find((c) => c.id === previewId) ?? CHARACTERS[0];
  const isUnlocked = save.unlocked_character_ids.includes(previewChar.id);
  const isEquipped = save.selected_character_id === previewChar.id;

  const conciseTag = (char: CharacterDefinition, unlocked: boolean): string => {
    if (!unlocked) {
      if (char.id === 'char_pip') return 'Unlock: Clear World 1';
      if (char.id === 'char_mira') return 'Unlock: Clear World 2';
      if (char.id === 'char_bolt') return 'Unlock: Clear World 3';
      if (char.id === 'char_echo') return 'Unlock: Beat Level 20';
      return char.unlockRequirementText;
    }
    return char.role;
  };

  return (
    <div
      className="safe-area-shell fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto select-none"
      style={getAmberBlueprintStyle(worldNumber)}
      role="dialog"
      aria-modal="true"
      aria-label="Character Selection"
    >
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 rounded-xl border-[3px] border-[#18120C] bg-[#18120C] px-4 py-2.5 shadow-[0_5px_0_#0D0906]">
        <BackPillButton onClick={onClose} label="Back" />
        <h2 className="font-display text-lg sm:text-2xl font-black tracking-wider text-[#F7F3E8]">
          CHARACTERS
        </h2>
        <div className="rounded-lg border border-[#4D3B29] bg-[#241A11] px-3 py-1.5 font-mono text-xs font-black text-[#F5C724] tabular-nums">
          {save.unlocked_character_ids.length} / {CHARACTERS.length}
        </div>
      </header>

      <div className="mx-auto my-4 flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-4">
        {/* 5 Character Cards with Larger Centered Original Pixel Sprites */}
        <div className="grid w-full grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
          {CHARACTERS.map((char) => {
            const unlocked = save.unlocked_character_ids.includes(char.id);
            const selected = previewChar.id === char.id;
            const equipped = save.selected_character_id === char.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setPreviewId(char.id)}
                className={`flex flex-col items-center justify-between gap-2.5 rounded-xl border-[3px] p-3.5 text-center transition-all ${
                  selected
                    ? 'border-[#18120C] bg-[#F5C724] text-[#18120C] shadow-[0_6px_0_#18120C]'
                    : equipped
                    ? 'border-[#22C55E] bg-[#18120C] text-[#F7F3E8] shadow-[0_4px_0_#0D0906] hover:bg-[#241A11]'
                    : unlocked
                    ? 'border-[#4D3B29] bg-[#18120C] text-[#F7F3E8] shadow-[0_4px_0_#0D0906] hover:border-[#F5C724] hover:bg-[#241A11]'
                    : 'border-[#3A2C1F] bg-[#1F1710]/90 text-[#B4A088] shadow-[0_3px_0_#0D0906]'
                }`}
              >
                <div className="flex w-full items-center justify-center font-mono text-[10px] font-black tracking-widest">
                  <span
                    className={
                      selected
                        ? 'text-[#18120C]'
                        : equipped
                        ? 'text-[#22C55E]'
                        : unlocked
                        ? 'text-[#F5C724]'
                        : 'text-[#8E7A64]'
                    }
                  >
                    {equipped ? 'EQUIPPED' : unlocked ? 'READY' : 'LOCKED'}
                  </span>
                </div>

                <div
                  className={`my-1 flex items-center justify-center ${
                    !unlocked ? 'opacity-50 grayscale' : ''
                  }`}
                >
                  <CharacterPixelPortrait
                    character={char}
                    size={86}
                    selected={selected}
                  />
                </div>

                <div className="w-full space-y-0.5">
                  <div className="font-display text-base sm:text-lg font-black uppercase tracking-wider">
                    {char.name}
                  </div>
                  <div
                    className={`truncate font-mono text-[10px] sm:text-[11px] font-bold ${
                      selected ? 'text-[#18120C]/85' : 'text-[#D6C8B0]'
                    }`}
                  >
                    {conciseTag(char, unlocked)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Character Action Bar */}
        <div className="flex w-full flex-col sm:flex-row items-center justify-between gap-4 rounded-xl border-[3px] border-[#18120C] bg-[#18120C] p-4 shadow-[0_6px_0_#0D0906]">
          <div className="flex items-center gap-4">
            <CharacterPixelPortrait
              character={previewChar}
              size={72}
              selected={isUnlocked}
            />
            <div className="text-left">
              <div className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-[#F5C724]">
                {previewChar.name}{' '}
                <span className="font-mono text-xs font-bold text-[#D6C8B0]">
                  · {previewChar.role}
                </span>
              </div>
              <p className="mt-1 font-mono text-xs sm:text-sm text-[#F7F3E8]">
                {isUnlocked
                  ? previewChar.abilityDesc
                  : `Unlock Requirement: ${previewChar.unlockRequirementText}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={!isUnlocked}
            onClick={() => {
              if (isUnlocked) {
                onSelectCharacter(previewChar.id);
                onClose();
              }
            }}
            className={`w-full sm:w-48 shrink-0 rounded-xl border-2 border-[#18120C] py-3.5 font-display text-sm font-black tracking-wider transition-all ${
              !isUnlocked
                ? 'cursor-not-allowed bg-[#2C2016] text-[#8E7A64]'
                : isEquipped
                ? 'bg-[#22C55E] text-[#18120C]'
                : 'bg-[#F5C724] text-[#18120C] shadow-[0_3px_0_#0D0906] hover:bg-[#FDE047] active:translate-y-[1px]'
            }`}
          >
            {!isUnlocked ? 'LOCKED' : isEquipped ? '✓ EQUIPPED' : 'EQUIP RUNNER'}
          </button>
        </div>
      </div>

      <div className="h-2" />
    </div>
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
  worldNumber = 1,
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
    <div
      className="safe-area-shell fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto select-none"
      style={getAmberBlueprintStyle(worldNumber)}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3 rounded-xl border-[3px] border-[#18120C] bg-[#18120C] px-4 py-2.5 shadow-[0_5px_0_#0D0906]">
        <BackPillButton onClick={onClose} label="Back" />
        <h2 className="font-display text-lg sm:text-2xl font-black tracking-wider text-[#F7F3E8]">
          SETTINGS
        </h2>
        <button
          type="button"
          onClick={onOpenProgress}
          aria-label="Open Road Progress"
          className="h-10 rounded-lg border-2 border-[#4D3B29] bg-[#F5C724] px-3.5 font-mono text-xs font-black text-[#18120C] hover:bg-[#FDE047] transition-colors whitespace-nowrap"
        >
          STATS
        </button>
      </header>

      <div className="mx-auto my-4 w-full max-w-xl rounded-xl border-[3px] border-[#18120C] bg-[#18120C] p-5 shadow-[0_8px_0_#0D0906] space-y-4">
        {/* 1. AUDIO */}
        <section className="space-y-2.5">
          <h3 className="font-mono text-[11px] font-black tracking-[0.2em] text-[#F5C724]">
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
              label: 'SOUND FX',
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
              className="flex h-12 items-center justify-between gap-3 rounded-lg border-2 border-[#352619] bg-[#241A11] px-3.5"
            >
              <span className="w-24 shrink-0 font-mono text-xs sm:text-sm font-bold text-[#F7F3E8]">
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
                className="flex-1 accent-[#F5C724]"
              />
              <button
                type="button"
                role="switch"
                aria-checked={row.checked}
                aria-label={row.aria}
                onClick={row.onToggle}
                className={`h-8 w-16 shrink-0 rounded-md border-2 border-[#18120C] font-mono text-xs font-black transition-colors ${
                  row.checked
                    ? 'bg-[#22C55E] text-[#18120C]'
                    : 'bg-[#352619] text-[#B4A088]'
                }`}
              >
                {row.checked ? 'ON' : 'OFF'}
              </button>
            </div>
          ))}
        </section>

        {/* 2. GAMEPLAY */}
        <section className="space-y-2.5 border-t-2 border-[#352619] pt-3.5">
          <h3 className="font-mono text-[11px] font-black tracking-[0.2em] text-[#F5C724]">
            GAMEPLAY
          </h3>
          <div className="flex h-12 items-center justify-between gap-3 rounded-lg border-2 border-[#352619] bg-[#241A11] px-3.5">
            <span className="font-mono text-xs sm:text-sm font-bold text-[#F7F3E8]">
              VIBRATION
            </span>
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
              className={`h-8 w-16 shrink-0 rounded-md border-2 border-[#18120C] font-mono text-xs font-black transition-colors ${
                settings.vibration_enabled
                  ? 'bg-[#22C55E] text-[#18120C]'
                  : 'bg-[#352619] text-[#B4A088]'
              }`}
            >
              {settings.vibration_enabled ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* 3. TOUCH CONTROLS */}
        <section className="space-y-2.5 border-t-2 border-[#352619] pt-3.5">
          <h3 className="font-mono text-[11px] font-black tracking-[0.2em] text-[#F5C724]">
            TOUCH CONTROLS
          </h3>

          <div className="flex h-12 items-center justify-between gap-3 rounded-lg border-2 border-[#352619] bg-[#241A11] px-3.5">
            <span className="font-mono text-xs sm:text-sm font-bold text-[#F7F3E8]">
              ON-SCREEN TOUCH CONTROLS
            </span>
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
              className={`h-8 w-16 shrink-0 rounded-md border-2 border-[#18120C] font-mono text-xs font-black transition-colors ${
                settings.touch_controls_visible
                  ? 'bg-[#22C55E] text-[#18120C]'
                  : 'bg-[#352619] text-[#B4A088]'
              }`}
            >
              {settings.touch_controls_visible ? 'ON' : 'OFF'}
            </button>
          </div>

          {onOpenTouchStudio && (
            <button
              type="button"
              onClick={onOpenTouchStudio}
              className="h-12 w-full rounded-lg border-2 border-[#0D0906] bg-[#F5C724] font-display text-xs sm:text-sm font-black tracking-wider text-[#18120C] shadow-[0_3px_0_#0D0906] hover:bg-[#FDE047] transition-colors"
            >
              CUSTOMIZE TOUCH CONTROLS
            </button>
          )}

          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'standard', label: 'STANDARD' },
                { id: 'left_handed', label: 'LEFT-HAND' },
                { id: 'right_handed', label: 'RIGHT-HAND' },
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
                className={`h-10 rounded-lg border-2 font-mono text-[10px] sm:text-xs font-black transition-colors ${
                  settings.control_layout === preset.id
                    ? 'border-[#F5C724] bg-[#F5C724] text-[#18120C]'
                    : 'border-[#352619] bg-[#241A11] text-[#D6C8B0] hover:border-[#F5C724]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </section>

        {/* 4. ACCESSIBILITY */}
        <section className="space-y-2.5 border-t-2 border-[#352619] pt-3.5">
          <h3 className="font-mono text-[11px] font-black tracking-[0.2em] text-[#F5C724]">
            ACCESSIBILITY
          </h3>
          <div className="flex h-12 items-center justify-between gap-3 rounded-lg border-2 border-[#352619] bg-[#241A11] px-3.5">
            <span className="font-mono text-xs sm:text-sm font-bold text-[#F7F3E8]">
              REDUCED MOTION
            </span>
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
              className={`h-8 w-16 shrink-0 rounded-md border-2 border-[#18120C] font-mono text-xs font-black transition-colors ${
                settings.reduced_motion
                  ? 'bg-[#22C55E] text-[#18120C]'
                  : 'bg-[#352619] text-[#B4A088]'
              }`}
            >
              {settings.reduced_motion ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* Android APK & Godot Project Downloads */}
        {onDownloadApk && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t-2 border-[#352619] pt-3.5">
            <button
              type="button"
              onClick={onDownloadApk}
              aria-label="Download UNSTABLE Android APK (47 MB)"
              className="h-11 rounded-lg border-2 border-[#4D3B29] bg-[#241A11] font-mono text-xs font-black text-[#F5C724] hover:border-[#F5C724] transition-colors"
            >
              {apkStatus === 'downloading'
                ? `↓ APK ${apkProgress}%`
                : apkStatus === 'done'
                ? '↓ SAVE ANDROID APK'
                : '↓ ANDROID APK (47 MB)'}
            </button>
            <a
              href="/downloads/UNSTABLE_Godot_Project_FIXED.zip"
              download="UNSTABLE_Godot_Project_FIXED.zip"
              aria-label="Download Godot 4.3 Project ZIP"
              className="flex h-11 items-center justify-center rounded-lg border-2 border-[#4D3B29] bg-[#241A11] font-mono text-xs font-black text-[#F7F3E8] hover:border-[#F5C724] transition-colors"
            >
              ↓ GODOT 4.3 ZIP
            </a>
          </div>
        )}

        {/* Isolated Danger Zone: RESET PROGRESS */}
        <section className="space-y-2 border-t-2 border-[#E63946]/35 pt-3.5">
          <h3 className="font-mono text-[10px] font-black tracking-[0.2em] text-[#E63946]">
            DANGER ZONE
          </h3>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="h-11 w-full rounded-lg border-2 border-[#9B1C26] bg-[#E63946] font-display text-xs sm:text-sm font-black tracking-wider text-[#F7F3E8] hover:bg-[#DC2626] transition-colors"
            >
              RESET PROGRESS
            </button>
          ) : (
            <div className="rounded-lg border-2 border-[#E63946] bg-[#2A1214] p-3.5 text-center space-y-2.5">
              <p className="font-mono text-xs font-bold text-[#FCA5A5]">
                Reset all 20 levels back to World 1 - Stage 1?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="h-10 rounded-md border border-[#18120C] bg-[#E63946] font-display text-xs font-black text-[#F7F3E8] hover:bg-[#DC2626]"
                >
                  YES, RESET
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="h-10 rounded-md border border-[#4D3B29] bg-[#241A11] font-display text-xs font-bold text-[#F7F3E8]"
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="h-2" />
    </div>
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
  worldNumber = 1,
  onSelectLevel,
  onClose,
}) => {
  const totalCompleted = save.completed_level_ids.length;
  const totalFragments = save.world_fragments;
  const timedCount = Object.keys(save.best_times_ms).length;

  const nextPlayableLevel =
    LEVELS.find(
      (l) =>
        save.unlocked_level_ids.includes(l.id) &&
        !save.completed_level_ids.includes(l.id)
    ) ?? LEVELS[0];

  return (
    <div
      className="safe-area-shell fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto select-none"
      style={getAmberBlueprintStyle(worldNumber)}
      role="dialog"
      aria-modal="true"
      aria-label="Road Progress Stats"
    >
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between rounded-xl border-[3px] border-[#18120C] bg-[#18120C] px-4 py-2.5 shadow-[0_5px_0_#0D0906]">
        <BackPillButton onClick={onClose} label="Back" />
        <h2 className="font-display text-lg sm:text-2xl font-black tracking-wider text-[#F7F3E8]">
          PROGRESS
        </h2>
        <div className="w-16" />
      </header>

      <div className="mx-auto my-4 w-full max-w-3xl space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border-[3px] border-[#18120C] bg-[#18120C] p-4 text-center shadow-[0_5px_0_#0D0906]">
            <div className="font-mono text-[10px] font-bold text-[#D6C8B0]">
              STAGES CLEARED
            </div>
            <div className="mt-1 font-display text-2xl font-black text-[#F5C724] tabular-nums">
              {totalCompleted}/{TOTAL_LEVELS}
            </div>
          </div>
          <div className="rounded-xl border-[3px] border-[#18120C] bg-[#18120C] p-4 text-center shadow-[0_5px_0_#0D0906]">
            <div className="font-mono text-[10px] font-bold text-[#D6C8B0]">
              FRAGMENTS
            </div>
            <div className="mt-1 font-display text-2xl font-black text-[#22C55E] tabular-nums">
              ◆ {totalFragments}
            </div>
          </div>
          <div className="rounded-xl border-[3px] border-[#18120C] bg-[#18120C] p-4 text-center shadow-[0_5px_0_#0D0906]">
            <div className="font-mono text-[10px] font-bold text-[#D6C8B0]">
              BEST TIMES
            </div>
            <div className="mt-1 font-display text-2xl font-black text-[#F7F3E8] tabular-nums">
              {timedCount}
            </div>
          </div>
        </div>

        <div className="rounded-xl border-[3px] border-[#18120C] bg-[#18120C] p-4 shadow-[0_5px_0_#0D0906]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {WORLDS.map((w) => {
              const done = getWorldProgressCount(save, w.id);
              return (
                <div
                  key={w.id}
                  className="rounded-lg border border-[#352619] bg-[#241A11] p-2.5 text-center"
                >
                  <div className="font-mono text-[11px] font-black text-[#F5C724]">
                    W{String(w.number).padStart(2, '0')}
                  </div>
                  <div className="font-mono text-xs font-black text-[#F7F3E8] tabular-nums">
                    {done}/{LEVELS_PER_WORLD}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onSelectLevel(nextPlayableLevel.id);
            onClose();
          }}
          className="w-full rounded-xl border-[3px] border-[#18120C] bg-[#F5C724] py-3.5 font-display text-sm font-black tracking-wider text-[#18120C] shadow-[0_5px_0_#18120C] hover:bg-[#FDE047] active:translate-y-[1px] active:shadow-none"
        >
          CONTINUE {nextPlayableLevel.ruleCardText} ▶
        </button>
      </div>

      <div className="h-2" />
    </div>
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
      : '46.6';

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18120C]/85 p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Download Android APK"
    >
      <div className="w-full max-w-md rounded-xl border-[3px] border-[#18120C] bg-[#D49A42] p-5 shadow-[0_8px_0_#0D0906]">
        <div className="flex items-center justify-between border-b-[3px] border-[#18120C] pb-2.5">
          <h2 className="font-display text-lg font-black tracking-wider text-[#18120C]">
            ANDROID APK PACKAGE
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close APK Download Modal"
            className="rounded-lg border-2 border-[#18120C] bg-[#18120C] px-2.5 py-1 font-mono text-xs font-black text-[#F7F3E8] hover:text-[#F5C724]"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-lg border-[3px] border-[#18120C] bg-[#18120C] p-3.5 text-[#F7F3E8]">
            <div className="flex items-center justify-between font-mono text-xs font-bold">
              <span className="text-[#F5C724]">
                {downloadState.filename || 'UNSTABLE_Android.apk'}
              </span>
              <span className="tabular-nums text-[#F7F3E8]">
                {mbDone} / {mbTotal} MB
              </span>
            </div>

            <div className="mt-2.5 h-4 w-full overflow-hidden rounded border-2 border-[#352619] bg-[#241A11]">
              <div
                className={`h-full transition-all duration-150 ${
                  downloadState.status === 'error'
                    ? 'bg-[#E63946]'
                    : downloadState.status === 'done'
                      ? 'bg-[#22C55E]'
                      : 'bg-[#F5C724]'
                }`}
                style={{ width: `${Math.max(4, downloadState.progress)}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between font-mono text-[11px] font-bold">
              <span>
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
              <span className="tabular-nums text-[#F5C724]">
                {downloadState.progress}%
              </span>
            </div>
          </div>

          {downloadState.status === 'error' && (
            <div className="rounded-lg border-2 border-[#18120C] bg-[#9B1C26] p-2.5 font-mono text-xs font-bold text-[#F7F3E8]">
              {downloadState.message || 'Unable to download APK chunks.'}
            </div>
          )}

          {downloadState.status === 'done' && downloadState.blobUrl && (
            <div className="space-y-2">
              <a
                href={downloadState.blobUrl}
                download={downloadState.filename || 'UNSTABLE_Android.apk'}
                className="flex w-full items-center justify-center gap-2 rounded-lg border-[3px] border-[#18120C] bg-[#F5C724] py-3 font-display text-sm font-black tracking-wider text-[#18120C] hover:bg-[#FDE047]"
              >
                ↓ SAVE {downloadState.filename || 'UNSTABLE_Android.apk'}
              </a>
              <p className="font-mono text-[11px] font-bold leading-snug text-[#18120C]">
                If auto-save did not start, tap the yellow Save button above.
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
              className="flex w-full items-center justify-center rounded-lg border-2 border-[#18120C] bg-[#18120C] py-2.5 font-mono text-xs font-extrabold text-[#F5C724] hover:bg-[#241A11]"
            >
              ↓ DIRECT SERVER APK LINK (ANDROID CHROME)
            </a>
          )}

          <div className="flex gap-2 pt-1">
            {(downloadState.status === 'error' || downloadState.status === 'idle') && (
              <button
                type="button"
                onClick={onRetry}
                className="flex-1 rounded-lg border-2 border-[#18120C] bg-[#F5C724] py-2 font-mono text-xs font-black text-[#18120C] hover:bg-[#FDE047]"
              >
                RETRY DOWNLOAD
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyAppUrl}
              className="flex-1 rounded-lg border-2 border-[#18120C] bg-[#18120C] py-2 font-mono text-xs font-bold text-[#F7F3E8] hover:bg-[#241A11]"
            >
              {copiedLink ? '✓ LINK COPIED' : 'COPY URL FOR BROWSER'}
            </button>
          </div>

          <p className="font-mono text-[10px] font-bold leading-snug text-[#18120C]/85">
            Signed Godot 4.3 Android APK (v1/v2/v3) · 4 Worlds · 20 Levels · Includes Advanced Sudden Following Spikes.
          </p>
        </div>
      </div>
    </div>
  );
};
