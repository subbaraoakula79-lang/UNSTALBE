import React, { useState } from 'react';
import { CHARACTERS, LEVELS, WORLDS } from '../game/levelsData';
import {
  getWorldProgressCount,
  isWorldUnlocked,
  LEVELS_PER_WORLD,
  TOTAL_LEVELS,
} from '../game/saveSystem';
import {
  CharacterDefinition,
  CharacterId,
  GameSettings,
  LevelDefinition,
  SaveDataV1,
  WorldId,
} from '../game/types';

export type ActiveModalType =
  | 'NONE'
  | 'WORLD_LEVEL_SELECT'
  | 'WORLD_MAP'
  | 'CHARACTER_SELECT'
  | 'SETTINGS'
  | 'PROGRESS'
  | 'EXIT_CONFIRM';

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
      className={`shrink-0 border-[3px] transition-all ${
        selected
          ? 'border-[#180C06] bg-[#FACC15] shadow-[4px_4px_0_#180C06]'
          : 'border-[#180C06] bg-[#24140B] shadow-[3px_3px_0_#180C06]'
      }`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        fill={selected ? '#E5A952' : '#2E1A0E'}
      />
      {character.id === 'char_pip' ? (
        <>
          <rect x="11" y="2" width="2" height="3" fill="#E2E8F0" />
          <rect x="10" y="1" width="4" height="2" fill="#38BDF8" />
          <rect x="5" y="5" width="14" height="14" fill="#F8FAFC" />
          <rect x="6" y="15" width="12" height="5" fill="#94A3B8" />
          <rect x="6" y="7" width="12" height="6" fill="#0F172A" />
          <rect x="8" y="9" width="3" height="2" fill="#38BDF8" />
          <rect x="13" y="9" width="3" height="2" fill="#38BDF8" />
        </>
      ) : character.id === 'char_mira' ? (
        <>
          <rect x="5" y="4" width="14" height="9" fill="#DB2777" />
          <rect x="4" y="7" width="3" height="8" fill="#BE185D" />
          <rect x="7" y="7" width="10" height="7" fill="#FDE68A" />
          <rect x="9" y="9" width="2" height="3" fill="#09090B" />
          <rect x="14" y="9" width="2" height="3" fill="#09090B" />
          <rect x="6" y="14" width="12" height="6" fill="#4C1D95" />
          <rect x="5" y="13" width="14" height="2" fill="#F472B6" />
        </>
      ) : character.id === 'char_bolt' ? (
        <>
          <rect x="5" y="3" width="14" height="5" fill="#22C55E" />
          <rect x="5" y="6" width="15" height="3" fill="#F59E0B" />
          <rect x="7" y="7" width="4" height="2" fill="#FEF08A" />
          <rect x="13" y="7" width="4" height="2" fill="#FEF08A" />
          <rect x="6" y="9" width="12" height="6" fill="#FDE68A" />
          <rect x="9" y="10" width="2" height="3" fill="#09090B" />
          <rect x="14" y="10" width="2" height="3" fill="#09090B" />
          <rect x="6" y="15" width="12" height="5" fill="#EA580C" />
        </>
      ) : character.id === 'char_echo' ? (
        <>
          <rect x="6" y="4" width="12" height="14" fill="#F8FAFC" />
          <rect x="5" y="6" width="14" height="11" fill="#F8FAFC" />
          <rect x="5" y="17" width="3" height="3" fill="#BAE6FD" />
          <rect x="10" y="17" width="4" height="3" fill="#BAE6FD" />
          <rect x="16" y="17" width="3" height="3" fill="#BAE6FD" />
          <rect x="9" y="8" width="2" height="4" fill="#09090B" />
          <rect x="14" y="8" width="2" height="4" fill="#09090B" />
        </>
      ) : (
        <>
          <rect x="5" y="4" width="14" height="16" fill="#E2E8F0" />
          <rect x="6" y="5" width="12" height="14" fill="#140A05" />
          <rect x="9" y="9" width="2" height="4" fill="#FFFFFF" />
          <rect x="14" y="9" width="2" height="4" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
};

const BackArrowButton: React.FC<{ onClick: () => void; label?: string }> = ({
  onClick,
  label = 'Back',
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    className="flex h-10 w-11 items-center justify-center border-2 border-[#180C06] bg-[#24140B] text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
  >
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <path d="M19 12H5" />
      <path d="M12 19l-7-7 7-7" />
    </svg>
  </button>
);

const LEVEL_DEVIL_BG_STYLE: React.CSSProperties = {
  backgroundColor: '#D89A4B',
  backgroundImage:
    'linear-gradient(rgba(36,20,11,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(36,20,11,0.08) 1px, transparent 1px)',
  backgroundSize: '26px 26px',
};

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
  initialViewMode = 'CARDS',
  onSelectLevel,
  onOpenProgress,
  onClose,
}) => {
  const initialLevel =
    LEVELS.find((l) => l.id === currentLevelId) ?? LEVELS[0];
  const [selectedWorldId, setSelectedWorldId] = useState<WorldId>(
    initialLevel.worldId
  );
  const [viewMode, setViewMode] = useState<'CARDS' | 'MAP'>(initialViewMode);

  const activeWorld =
    WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];
  const worldLevels: LevelDefinition[] = activeWorld.levelIds
    .map((id) => LEVELS.find((l) => l.id === id))
    .filter((l): l is LevelDefinition => Boolean(l));

  const totalCompleted = save.completed_level_ids.length;
  const worldCompleted = getWorldProgressCount(save, activeWorld.id);
  const topRowLevels = worldLevels.slice(0, 5);
  const bottomRowLevels = worldLevels.slice(5, 10).reverse();

  const renderDoorNode = (lvl: LevelDefinition, stageInWorld: number) => {
    const isCompleted = save.completed_level_ids.includes(lvl.id);
    const isUnlocked = save.unlocked_level_ids.includes(lvl.id);
    const isCurrent = lvl.id === currentLevelId;
    const isNextTarget = isUnlocked && !isCompleted;
    const bestMs = save.best_times_ms[lvl.id];

    return (
      <button
        key={lvl.id}
        type="button"
        disabled={!isUnlocked}
        onClick={() => {
          if (isUnlocked) {
            onSelectLevel(lvl.id);
            onClose();
          }
        }}
        className={`group relative flex flex-col items-center justify-between border-[3px] border-[#180C06] px-1.5 py-2 transition-all ${
          !isUnlocked
            ? 'cursor-not-allowed bg-[#3B2618] text-[#8E735B] opacity-75'
            : isNextTarget || isCurrent
            ? 'bg-[#FACC15] text-[#180C06] shadow-[4px_4px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
            : isCompleted
            ? 'bg-[#24140B] text-[#FFF7E6] shadow-[4px_4px_0_#180C06] hover:bg-[#3A2112] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
            : 'bg-[#24140B] text-[#FFF7E6] shadow-[4px_4px_0_#180C06]'
        }`}
      >
        {/* Top Stage Stamp */}
        <div className="flex w-full items-center justify-between font-mono text-[10px] font-black leading-none">
          <span>
            {activeWorld.number}-{stageInWorld}
          </span>
          {isNextTarget && (
            <span className="bg-[#180C06] px-1 py-0.5 text-[8px] font-black text-[#FACC15]">
              NEXT
            </span>
          )}
          {isCompleted && !isNextTarget && (
            <span className="text-[#4ADE80]">✓</span>
          )}
        </div>

        {/* Iconic Level Devil Rectangular Pixel Door SVG */}
        <svg
          width="34"
          height="42"
          viewBox="0 0 18 22"
          shapeRendering="crispEdges"
          aria-hidden="true"
          className="my-1.5"
        >
          {/* Outer Door Frame */}
          <rect x="1" y="1" width="16" height="20" fill="#180C06" />
          {/* Inner Frame Accent */}
          <rect
            x="3"
            y="3"
            width="12"
            height="18"
            fill={
              !isUnlocked
                ? '#573F2F'
                : isCompleted
                ? '#22C55E'
                : isNextTarget || isCurrent
                ? '#FFF7E6'
                : '#FACC15'
            }
          />
          {/* Door Void / Panel */}
          <rect
            x="5"
            y="5"
            width="8"
            height="16"
            fill={!isUnlocked ? '#2A1A10' : '#24140B'}
          />
          {!isUnlocked ? (
            /* Pixel Padlock on Locked Door */
            <>
              <rect x="7" y="9" width="4" height="3" fill="#A8896C" />
              <rect x="6" y="12" width="6" height="5" fill="#A8896C" />
              <rect x="8" y="14" width="2" height="2" fill="#2A1A10" />
            </>
          ) : (
            /* Golden Doorknob */
            <rect
              x="10"
              y="12"
              width="2"
              height="2"
              fill={isCompleted ? '#4ADE80' : '#FACC15'}
            />
          )}
        </svg>

        {/* Bottom Status / Best Time or Stars */}
        <div className="flex items-center justify-center gap-0.5 font-mono text-[9px] font-black leading-none">
          {isCompleted ? (
            <span className="text-[#FACC15] tabular-nums">
              {typeof bestMs === 'number'
                ? `${(bestMs / 1000).toFixed(1)}s`
                : '★★★'}
            </span>
          ) : isUnlocked ? (
            <span className="truncate max-w-full">ENTER</span>
          ) : (
            <span>LOCKED</span>
          )}
        </div>
      </button>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto p-3 sm:p-5 select-none"
      style={LEVEL_DEVIL_BG_STYLE}
      role="dialog"
      aria-modal="true"
      aria-label="100-Level Door Road Map"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-[3px] border-[#180C06] bg-[#24140B] px-3 py-2 shadow-[4px_4px_0_#180C06]">
        <div className="flex items-center gap-2.5">
          <BackArrowButton onClick={onClose} label="Close Road Map" />
          <div>
            <h2 className="font-display text-base sm:text-xl font-black tracking-wider text-[#FFF7E6] leading-tight">
              {viewMode === 'MAP'
                ? '10 WORLDS OVERVIEW'
                : `WORLD ${activeWorld.number}: ${activeWorld.title.toUpperCase()}`}
            </h2>
            <p className="font-mono text-[10px] font-bold text-[#FACC15]">
              {totalCompleted} / {TOTAL_LEVELS} DOORS CLEARED · SEQUENTIAL UNLOCK
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === 'CARDS' ? 'MAP' : 'CARDS'))
            }
            className="border-2 border-[#180C06] bg-[#FACC15] px-3 py-1.5 font-display text-[11px] font-black tracking-wider text-[#180C06] shadow-[3px_3px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
          >
            {viewMode === 'MAP' ? 'DOOR ROAD' : 'ALL 10 WORLDS'}
          </button>

          <button
            type="button"
            onClick={onOpenProgress}
            className="border-2 border-[#180C06] bg-[#3A2112] px-3 py-1.5 font-mono text-[11px] font-extrabold text-[#FFE6B8] shadow-[3px_3px_0_#180C06] hover:bg-[#4F2D19] hover:text-[#FACC15]"
          >
            STATS
          </button>
        </div>
      </div>

      {/* 10-World Quick Selector Tabs */}
      {viewMode === 'CARDS' && (
        <div className="mt-2.5 grid grid-cols-5 sm:grid-cols-10 gap-1.5">
          {WORLDS.map((w) => {
            const wDone = getWorldProgressCount(save, w.id);
            const wOpen = isWorldUnlocked(save, w.id);
            const isSel = w.id === activeWorld.id;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelectedWorldId(w.id)}
                className={`flex flex-col items-center justify-center border-2 border-[#180C06] py-1 font-mono text-[10px] font-black transition-all ${
                  isSel
                    ? 'bg-[#FACC15] text-[#180C06] shadow-[3px_3px_0_#180C06]'
                    : wDone === LEVELS_PER_WORLD
                    ? 'bg-[#15803D] text-[#FFF7E6] shadow-[2px_2px_0_#180C06]'
                    : wOpen
                    ? 'bg-[#24140B] text-[#FFE6B8] shadow-[2px_2px_0_#180C06] hover:bg-[#3A2112]'
                    : 'bg-[#4A3222] text-[#A8896C]'
                }`}
              >
                <span>W{w.number}</span>
                <span className="text-[9px] tabular-nums">
                  {wDone}/{LEVELS_PER_WORLD}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Main Content Area */}
      <div className="my-3 flex-1 flex flex-col justify-center">
        {viewMode === 'MAP' ? (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {WORLDS.map((w) => {
              const wDone = getWorldProgressCount(save, w.id);
              const wOpen = isWorldUnlocked(save, w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setSelectedWorldId(w.id);
                    setViewMode('CARDS');
                  }}
                  className={`flex flex-col justify-between border-[3px] border-[#180C06] p-3 text-left transition-all ${
                    wDone === LEVELS_PER_WORLD
                      ? 'bg-[#15803D] text-[#FFF7E6] shadow-[4px_4px_0_#180C06]'
                      : wOpen
                      ? 'bg-[#24140B] text-[#FFF7E6] shadow-[4px_4px_0_#180C06] hover:bg-[#3A2112]'
                      : 'bg-[#3B2618] text-[#B89B7D] shadow-[3px_3px_0_#180C06]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-black text-[#FACC15]">
                    <span>WORLD {w.number}</span>
                    <span>
                      {wDone}/{LEVELS_PER_WORLD}
                    </span>
                  </div>
                  <div className="mt-1 font-display text-xs sm:text-sm font-black leading-tight">
                    {w.title}
                  </div>
                  <div className="mt-2 h-2 w-full border border-[#180C06] bg-[#140A05]">
                    <div
                      className="h-full bg-[#FACC15]"
                      style={{
                        width: `${(wDone / LEVELS_PER_WORLD) * 100}%`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mx-auto w-full max-w-4xl border-[3px] border-[#180C06] bg-[#C48336] p-3 sm:p-4 shadow-[6px_6px_0_#180C06]">
            {/* World Progress Banner */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-2 border-[#180C06] bg-[#24140B] px-3 py-1.5">
              <span className="font-mono text-[11px] font-bold text-[#FFE6B8]">
                {activeWorld.themeDesc}
              </span>
              <span className="font-mono text-xs font-black text-[#FACC15] tabular-nums">
                {worldCompleted} / {LEVELS_PER_WORLD} CLEARED
              </span>
            </div>

            {/* Serpentine 10-Door Level Devil Road (Row 1: 1->5, Row 2: 10<-6) */}
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {topRowLevels.map((lvl, idx) => renderDoorNode(lvl, idx + 1))}
              </div>

              {/* Stone Connector Bar */}
              <div className="flex items-center justify-between px-4 font-mono text-[10px] font-black text-[#24140B]">
                <span>◀ FINISH WORLD {activeWorld.number}</span>
                <span>NEXT ROW ▼</span>
              </div>

              <div className="grid grid-cols-5 gap-2 sm:gap-3">
                {bottomRowLevels.map((lvl, idx) =>
                  renderDoorNode(lvl, 10 - idx)
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Notice */}
      <div className="text-center font-mono text-[10px] font-extrabold text-[#24140B]">
        BEAT EACH ROOM TO UNLOCK THE NEXT DOOR · PROGRESS SAVES AUTOMATICALLY
      </div>
    </div>
  );
};

interface CharacterSelectModalProps {
  save: SaveDataV1;
  onSelectCharacter: (characterId: CharacterId) => void;
  onClose: () => void;
}

export const CharacterSelectModal: React.FC<CharacterSelectModalProps> = ({
  save,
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

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto p-4 sm:p-6 select-none"
      style={LEVEL_DEVIL_BG_STYLE}
      role="dialog"
      aria-modal="true"
      aria-label="Character Selection"
    >
      <div className="flex items-center justify-between border-[3px] border-[#180C06] bg-[#24140B] px-3 py-2 shadow-[4px_4px_0_#180C06]">
        <BackArrowButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl font-black tracking-widest text-[#FFF7E6]">
          CHARACTERS
        </h2>
        <div className="font-mono text-xs font-black text-[#FACC15]">
          {save.unlocked_character_ids.length}/{CHARACTERS.length}
        </div>
      </div>

      <div className="mx-auto my-auto flex w-full max-w-2xl flex-col items-center gap-4 py-4">
        {/* 5 Character Cards */}
        <div className="grid w-full grid-cols-5 gap-2 sm:gap-3">
          {CHARACTERS.map((char) => {
            const unlocked = save.unlocked_character_ids.includes(char.id);
            const selected = previewChar.id === char.id;
            const equipped = save.selected_character_id === char.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => setPreviewId(char.id)}
                className={`flex flex-col items-center gap-1.5 border-[3px] border-[#180C06] p-2 transition-all ${
                  selected
                    ? 'bg-[#FACC15] text-[#180C06] shadow-[4px_4px_0_#180C06]'
                    : unlocked
                    ? 'bg-[#24140B] text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112]'
                    : 'bg-[#3B2618] text-[#A8896C]'
                }`}
              >
                <div className={!unlocked ? 'opacity-50 grayscale' : ''}>
                  <CharacterPixelPortrait
                    character={char}
                    size={48}
                    selected={selected}
                  />
                </div>
                <span className="font-display text-[11px] font-black tracking-wide">
                  {char.name}
                </span>
                {equipped && (
                  <span className="bg-[#15803D] px-1.5 py-0.5 font-mono text-[8px] font-black text-white">
                    ACTIVE
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Selected Character Detail Card */}
        <div className="flex w-full flex-col sm:flex-row items-center justify-between gap-4 border-[3px] border-[#180C06] bg-[#24140B] p-4 shadow-[6px_6px_0_#180C06]">
          <div className="flex items-center gap-4">
            <CharacterPixelPortrait
              character={previewChar}
              size={72}
              selected={isUnlocked}
            />
            <div className="text-left">
              <div className="font-display text-lg font-black text-[#FACC15]">
                {previewChar.name}
              </div>
              <div className="font-mono text-xs font-bold text-[#FFE6B8]">
                {previewChar.role} · {previewChar.abilityName}
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#D8B48A]">
                {isUnlocked
                  ? previewChar.abilityDesc
                  : `Unlock: ${previewChar.unlockRequirementText}`}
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
            className={`w-full sm:w-40 shrink-0 border-[3px] border-[#180C06] py-2.5 font-display text-sm font-black tracking-wider transition-all ${
              !isUnlocked
                ? 'cursor-not-allowed bg-[#3B2618] text-[#8E735B]'
                : isEquipped
                ? 'bg-[#22C55E] text-[#180C06] shadow-[4px_4px_0_#180C06]'
                : 'bg-[#FACC15] text-[#180C06] shadow-[4px_4px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none'
            }`}
          >
            {!isUnlocked ? 'LOCKED' : isEquipped ? 'EQUIPPED' : 'SELECT'}
          </button>
        </div>
      </div>

      <div className="h-2" />
    </div>
  );
};

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (newSettings: GameSettings) => void;
  onResetProgress: () => void;
  onOpenProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onOpenProgress,
  onClose,
}) => {
  const [showControlsSubmenu, setShowControlsSubmenu] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const musicEnabled = settings.music_volume > 0.01;
  const sfxEnabled = settings.sfx_volume > 0.01;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto p-4 sm:p-6 select-none"
      style={LEVEL_DEVIL_BG_STYLE}
      role="dialog"
      aria-modal="true"
      aria-label="Settings"
    >
      <div className="flex items-center justify-between border-[3px] border-[#180C06] bg-[#24140B] px-3 py-2 shadow-[4px_4px_0_#180C06]">
        <BackArrowButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl font-black tracking-widest text-[#FFF7E6]">
          SETTINGS
        </h2>
        <button
          type="button"
          onClick={onOpenProgress}
          aria-label="Open Road Progress"
          className="border-2 border-[#180C06] bg-[#FACC15] px-2.5 py-1.5 font-mono text-xs font-black text-[#180C06] shadow-[2px_2px_0_#180C06] hover:bg-[#FEF08A]"
          title="View Road Progress"
        >
          STATS
        </button>
      </div>

      <div className="mx-auto my-4 w-full max-w-md border-[3px] border-[#180C06] bg-[#24140B] p-5 shadow-[6px_6px_0_#180C06] space-y-3.5">
        {/* Music Toggle */}
        <div className="flex items-center justify-between border-b border-[#3A2112] pb-2.5">
          <div className="flex items-center gap-2.5 text-[#FFF7E6] font-mono font-bold text-sm">
            <span className="text-[#FACC15]" aria-hidden="true">
              ♪
            </span>
            <span>MUSIC</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={musicEnabled}
            aria-label="Toggle Music"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                music_volume: musicEnabled ? 0 : 0.8,
              })
            }
            className={`w-16 border-2 border-[#180C06] py-1 font-mono text-xs font-black transition-colors ${
              musicEnabled
                ? 'bg-[#22C55E] text-[#180C06]'
                : 'bg-[#3B2618] text-[#A8896C]'
            }`}
          >
            {musicEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* SFX Toggle */}
        <div className="flex items-center justify-between border-b border-[#3A2112] pb-2.5">
          <div className="flex items-center gap-2.5 text-[#FFF7E6] font-mono font-bold text-sm">
            <span className="text-[#FACC15]" aria-hidden="true">
              ■
            </span>
            <span>SOUND FX</span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={sfxEnabled}
            aria-label="Toggle SFX"
            onClick={() =>
              onUpdateSettings({
                ...settings,
                sfx_volume: sfxEnabled ? 0 : 0.9,
              })
            }
            className={`w-16 border-2 border-[#180C06] py-1 font-mono text-xs font-black transition-colors ${
              sfxEnabled
                ? 'bg-[#22C55E] text-[#180C06]'
                : 'bg-[#3B2618] text-[#A8896C]'
            }`}
          >
            {sfxEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Vibration Toggle */}
        <div className="flex items-center justify-between border-b border-[#3A2112] pb-2.5">
          <div className="flex items-center gap-2.5 text-[#FFF7E6] font-mono font-bold text-sm">
            <span className="text-[#FACC15]" aria-hidden="true">
              ⚡
            </span>
            <span>VIBRATION</span>
          </div>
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
            className={`w-16 border-2 border-[#180C06] py-1 font-mono text-xs font-black transition-colors ${
              settings.vibration_enabled
                ? 'bg-[#22C55E] text-[#180C06]'
                : 'bg-[#3B2618] text-[#A8896C]'
            }`}
          >
            {settings.vibration_enabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Controls Position & Scale */}
        <div>
          <button
            type="button"
            onClick={() => setShowControlsSubmenu(!showControlsSubmenu)}
            className="flex w-full items-center justify-between border-2 border-[#180C06] bg-[#3A2112] px-3.5 py-2.5 font-mono text-xs font-black text-[#FFF7E6] hover:bg-[#4F2D19]"
          >
            <span>TOUCH CONTROLS LAYOUT</span>
            <span className="text-[#FACC15]">
              {settings.swap_controls ? 'SWAPPED ▾' : 'DEFAULT ▾'}
            </span>
          </button>

          {showControlsSubmenu && (
            <div className="mt-2 border-2 border-[#180C06] bg-[#180C06] p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[#FFE6B8]">
                  SWAP LEFT / RIGHT
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      swap_controls: !settings.swap_controls,
                    })
                  }
                  className="border border-[#FACC15] bg-[#24140B] px-2.5 py-1 font-mono text-[10px] font-black text-[#FACC15]"
                >
                  {settings.swap_controls ? 'SWAPPED' : 'STANDARD'}
                </button>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-bold text-[#FFE6B8]">
                  PAD SIZE
                </span>
                <div className="flex gap-1.5">
                  {(
                    [
                      { label: 'NORMAL', val: 1.0 },
                      { label: 'LARGE', val: 1.18 },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          ...settings,
                          control_scale: opt.val,
                        })
                      }
                      className={`border px-2 py-1 font-mono text-[10px] font-black ${
                        Math.abs(settings.control_scale - opt.val) < 0.05
                          ? 'border-[#180C06] bg-[#FACC15] text-[#180C06]'
                          : 'border-[#57351E] bg-[#24140B] text-[#FFE6B8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Reset All Levels (Exclusively Inside Settings) */}
        <div className="pt-2 border-t border-[#3A2112]">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full border-2 border-[#180C06] bg-[#7F1D1D] py-2.5 font-display text-xs font-black tracking-wider text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#DC2626] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none"
            >
              RESET ALL LEVELS
            </button>
          ) : (
            <div className="border-2 border-[#DC2626] bg-[#180C06] p-3 text-center space-y-2">
              <p className="font-mono text-[11px] font-bold text-[#FCA5A5]">
                Reset all 100 doors back to Room 1-1?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetProgress();
                    setConfirmReset(false);
                    onClose();
                  }}
                  className="border-2 border-[#180C06] bg-[#DC2626] py-1.5 font-display text-xs font-black text-white hover:bg-[#EF4444]"
                >
                  YES, RESET
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="border-2 border-[#180C06] bg-[#3A2112] py-1.5 font-display text-xs font-bold text-[#FFF7E6]"
                >
                  CANCEL
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="h-2" />
    </div>
  );
};

interface ProgressDashboardModalProps {
  save: SaveDataV1;
  onSelectLevel: (levelId: string) => void;
  onClose: () => void;
}

export const ProgressDashboardModal: React.FC<ProgressDashboardModalProps> = ({
  save,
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
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto p-4 sm:p-6 select-none"
      style={LEVEL_DEVIL_BG_STYLE}
      role="dialog"
      aria-modal="true"
      aria-label="Road Progress Stats"
    >
      <div className="flex items-center justify-between border-[3px] border-[#180C06] bg-[#24140B] px-3 py-2 shadow-[4px_4px_0_#180C06]">
        <BackArrowButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl font-black tracking-widest text-[#FFF7E6]">
          ROAD STATS
        </h2>
        <div className="w-11" />
      </div>

      <div className="mx-auto my-4 w-full max-w-2xl space-y-4">
        <div className="grid grid-cols-3 gap-2.5">
          <div className="border-[3px] border-[#180C06] bg-[#24140B] p-3 text-center shadow-[4px_4px_0_#180C06]">
            <div className="font-mono text-[10px] font-bold text-[#D8B48A]">
              DOORS CLEARED
            </div>
            <div className="mt-1 font-display text-2xl font-black text-[#FACC15] tabular-nums">
              {totalCompleted}/{TOTAL_LEVELS}
            </div>
          </div>
          <div className="border-[3px] border-[#180C06] bg-[#24140B] p-3 text-center shadow-[4px_4px_0_#180C06]">
            <div className="font-mono text-[10px] font-bold text-[#D8B48A]">
              FRAGMENTS
            </div>
            <div className="mt-1 font-display text-2xl font-black text-[#4ADE80] tabular-nums">
              ◆ {totalFragments}
            </div>
          </div>
          <div className="border-[3px] border-[#180C06] bg-[#24140B] p-3 text-center shadow-[4px_4px_0_#180C06]">
            <div className="font-mono text-[10px] font-bold text-[#D8B48A]">
              BEST TIMES
            </div>
            <div className="mt-1 font-display text-2xl font-black text-[#FFE6B8] tabular-nums">
              {timedCount}
            </div>
          </div>
        </div>

        <div className="border-[3px] border-[#180C06] bg-[#24140B] p-4 shadow-[5px_5px_0_#180C06]">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {WORLDS.map((w) => {
              const done = getWorldProgressCount(save, w.id);
              return (
                <div
                  key={w.id}
                  className="border-2 border-[#180C06] bg-[#3A2112] p-2 text-center"
                >
                  <div className="font-mono text-[10px] font-black text-[#FACC15]">
                    W{w.number}
                  </div>
                  <div className="font-mono text-xs font-black text-[#FFF7E6] tabular-nums">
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
          className="w-full border-[3px] border-[#180C06] bg-[#FACC15] py-3 font-display text-sm font-black tracking-wider text-[#180C06] shadow-[4px_4px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          CONTINUE DOOR {nextPlayableLevel.ruleCardText} ➔
        </button>
      </div>

      <div className="h-2" />
    </div>
  );
};
