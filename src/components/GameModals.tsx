import React, { useState } from 'react';
import { CHARACTERS, LEVELS } from '../game/levelsData';
import {
  getPresetNormalizedPositions,
  TOTAL_LEVELS,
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
          ? 'border-[#0B0D11] bg-[#F5C724] shadow-[0_3px_0_#0B0D11]'
          : 'border-[#465168] bg-[#1C222E]'
      }`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="22"
        height="22"
        fill={selected ? '#DEAA58' : '#1C222E'}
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

/**
 * Compact Square Back Button (Matches Godot UITheme.style_square_back_button).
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
    className="flex h-10 w-10 sm:h-11 sm:w-11 [@media(max-height:460px)]:h-9 [@media(max-height:460px)]:w-9 shrink-0 items-center justify-center rounded-lg border-2 border-[#465168] bg-[#1D2330] text-[#F7F5EE] shadow-[0_3px_0_#0B0D11] hover:border-[#F5C724] hover:bg-[#283042] hover:text-[#F5C724] active:translate-y-[1px] active:shadow-none transition-all"
  >
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d="M19 12H6" />
      <path d="M12 18l-6-6 6-6" />
    </svg>
  </button>
);

const VaultDoorEmblem: React.FC<{
  frameColor: string;
  innerColor: string;
  knobColor: string;
  size?: number;
}> = ({ frameColor, innerColor, knobColor, size = 18 }) => (
  <svg
    width={Math.round(size * 0.78)}
    height={size}
    viewBox="0 0 18 24"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect x="0" y="0" width="18" height="24" fill="#0B0D11" />
    <rect x="1" y="1" width="16" height="23" fill={frameColor} />
    <rect x="4" y="4" width="10" height="20" fill={innerColor} />
    <rect x="11" y="12" width="2.5" height="3" fill={knobColor} />
  </svg>
);

const PadlockIcon: React.FC = () => (
  <svg
    width="20"
    height="24"
    viewBox="0 0 24 28"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M7 11V8C7 5.23858 9.23858 3 12 3C14.7614 3 17 5.23858 17 8V11"
      stroke="#6B778D"
      strokeWidth="2.8"
      strokeLinecap="square"
    />
    <rect
      x="4"
      y="11"
      width="16"
      height="14"
      rx="2"
      fill="#6B778D"
      stroke="#0B0D11"
      strokeWidth="2"
    />
    <circle cx="12" cy="17" r="2" fill="#0B0D11" />
    <rect x="11" y="18" width="2" height="3.5" fill="#0B0D11" />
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
        className={`group relative flex min-h-[60px] sm:min-h-[64px] lg:min-h-[96px] [@media(max-height:460px)]:min-h-[52px] flex-col justify-between overflow-hidden rounded-lg border-2 text-left transition-all ${
          !isUnlocked
            ? 'cursor-not-allowed border-[#2D3546] bg-[#141821]/80 text-[#6B778D]'
            : isSelectedStage
            ? 'border-[#0B0D11] bg-[#F5C724] text-[#0B0D11] shadow-[0_4px_0_#0B0D11] hover:bg-[#FDE047] active:translate-y-[1px] active:shadow-none'
            : isCompleted
            ? 'border-[#22C55E] bg-[#1C222E] text-[#F7F5EE] shadow-[0_4px_0_#0B0D11] hover:bg-[#283042] active:translate-y-[1px] active:shadow-none'
            : 'border-[#465168] bg-[#1C222E] text-[#F7F5EE] shadow-[0_4px_0_#0B0D11] hover:border-[#F5C724] hover:bg-[#283042] active:translate-y-[1px] active:shadow-none'
        }`}
      >
        <div className="flex flex-1 flex-col justify-between p-2 lg:p-3 [@media(max-height:460px)]:p-1.5">
          {/* Top Row: Vault Door Emblem + Level Number + State */}
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1.5">
              {isUnlocked && (
                <VaultDoorEmblem
                  frameColor={
                    isSelectedStage
                      ? '#0B0D11'
                      : isCompleted
                      ? '#22C55E'
                      : '#F5C724'
                  }
                  innerColor={isSelectedStage ? '#1C222E' : '#0B0D11'}
                  knobColor={isSelectedStage ? '#F5C724' : isCompleted ? '#22C55E' : '#F5C724'}
                  size={16}
                />
              )}
              <span
                className={`font-display text-base sm:text-lg lg:text-2xl [@media(max-height:460px)]:text-sm font-black leading-none tabular-nums ${
                  isSelectedStage
                    ? 'text-[#0B0D11]'
                    : isUnlocked
                    ? 'text-[#F7F5EE]'
                    : 'text-[#6B778D]'
                }`}
              >
                {numStr}
              </span>
            </div>

            {isSelectedStage ? (
              <span className="rounded bg-[#0B0D11] px-1.5 py-0.5 font-mono text-[8px] sm:text-[9px] font-black tracking-wider text-[#F5C724]">
                NEXT
              </span>
            ) : isCompleted ? (
              <span className="font-mono text-[9px] sm:text-[10px] font-black text-[#22C55E] tabular-nums">
                {typeof bestMs === 'number' ? `✓ ${(bestMs / 1000).toFixed(1)}s` : '✓'}
              </span>
            ) : isUnlocked ? (
              <span className="font-mono text-[8px] sm:text-[9px] font-black tracking-wider text-[#F5C724]">
                OPEN
              </span>
            ) : (
              <span className="inline-flex scale-[0.72] origin-right opacity-80">
                <PadlockIcon />
              </span>
            )}
          </div>

          {/* Bottom: Authored Level Title */}
          <div
            className={`mt-1 line-clamp-1 sm:line-clamp-2 font-mono text-[9px] sm:text-[10px] lg:text-[11px] [@media(max-height:460px)]:text-[8px] font-extrabold leading-tight tracking-wide ${
              isSelectedStage
                ? 'text-[#0B0D11]'
                : isUnlocked
                ? 'text-[#A8B3C5]'
                : 'text-[#5A657A]'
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
            <span className="font-mono text-[10px] sm:text-xs font-black tracking-wider text-[#F7F5EE] tabular-nums whitespace-nowrap">
              SAVED: {String(totalCompleted).padStart(2, '0')} / {TOTAL_LEVELS}
            </span>
            <SegmentedVaultProgress
              filled={totalCompleted}
              total={TOTAL_LEVELS}
              className="flex-1"
            />
          </button>
          <span className="font-mono text-[10px] sm:text-xs font-black tracking-[0.16em] text-[#F5C724] whitespace-nowrap">
            20 LEVELS
          </span>
        </div>
      }
    >
      {/* Header Row with Compact Square Back Button */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 py-1 [@media(max-height:460px)]:py-0.5">
        <CompactSquareBackButton onClick={onClose} label="Back to Menu" />

        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-black tracking-[0.18em] text-[#F7F5EE]">
          LEVELS
        </h2>

        <button
          type="button"
          onClick={onOpenProgress}
          aria-label={`Completed ${totalCompleted} of ${TOTAL_LEVELS} levels`}
          className="flex h-10 sm:h-11 [@media(max-height:460px)]:h-9 items-center gap-1.5 rounded-lg border-2 border-[#465168] bg-[#1D2330] px-3 font-mono text-xs font-black text-[#F7F5EE] shadow-[0_3px_0_#0B0D11] hover:border-[#F5C724] transition-colors whitespace-nowrap"
        >
          <span className="text-[#F5C724]">★</span>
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
  worldNumber?: number;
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
  const isEquipped = save.selected_character_id === previewChar.id;

  return (
    <VaultScreenFrame
      className="z-50"
      role="dialog"
      ariaModal={true}
      ariaLabel="Character Selection"
      bottomBar={
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between font-mono text-[10px] sm:text-xs font-black tracking-[0.16em] text-[#F7F5EE]">
          <span>ACTIVE RUNNER: {previewChar.name.toUpperCase()}</span>
          <span className="text-[#F5C724]">5 / 5 UNLOCKED</span>
        </div>
      }
    >
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 py-1 [@media(max-height:460px)]:py-0.5">
        <CompactSquareBackButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-black tracking-[0.18em] text-[#F7F5EE]">
          CHARACTERS
        </h2>
        <div className="flex h-10 sm:h-11 [@media(max-height:460px)]:h-9 items-center rounded-lg border-2 border-[#465168] bg-[#1D2330] px-3 font-mono text-xs font-black text-[#F5C724] shadow-[0_3px_0_#0B0D11] tabular-nums whitespace-nowrap">
          {CHARACTERS.length} / {CHARACTERS.length} READY
        </div>
      </header>

      <div className="mx-auto my-auto flex w-full max-w-5xl flex-col items-center justify-center gap-3 [@media(max-height:460px)]:gap-2 py-1.5">
        {/* 5 Obsidian-Slate Console Pedestals — All 5 Original Characters Unlocked */}
        <div className="grid w-full grid-cols-2 sm:grid-cols-5 gap-2.5 sm:gap-3 [@media(max-height:460px)]:gap-2">
          {CHARACTERS.map((char: CharacterDefinition) => {
            const selected = previewChar.id === char.id;
            const equipped = save.selected_character_id === char.id;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => {
                  setPreviewId(char.id);
                  onSelectCharacter(char.id);
                }}
                className={`relative flex flex-col items-center justify-between gap-1.5 [@media(max-height:460px)]:gap-1 rounded-xl border-2 p-3 [@media(max-height:460px)]:p-2 text-center transition-all ${
                  equipped
                    ? 'border-[#F5C724] bg-[#1C222E] text-[#F7F5EE] shadow-[0_5px_0_#0B0D11] ring-1 ring-[#F5C724]'
                    : selected
                    ? 'border-[#465168] bg-[#283042] text-[#F7F5EE] shadow-[0_4px_0_#0B0D11]'
                    : 'border-[#2D3546] bg-[#141821] text-[#F7F5EE] shadow-[0_4px_0_#0B0D11] hover:border-[#465168] hover:bg-[#1C222E]'
                }`}
              >
                <div className="font-mono text-[9px] sm:text-[10px] font-black tracking-widest">
                  <span
                    className={
                      equipped ? 'text-[#F5C724]' : 'text-[#22C55E]'
                    }
                  >
                    {equipped ? '● EQUIPPED' : 'UNLOCKED'}
                  </span>
                </div>

                {/* Illuminated Pedestal */}
                <div className="relative flex w-full flex-col items-center justify-end py-1 [@media(max-height:460px)]:py-0.5">
                  <div className={`relative z-10 ${equipped ? 'runner-hop' : ''}`}>
                    <CharacterPixelPortrait
                      character={char}
                      size={72}
                      selected={equipped}
                    />
                  </div>
                  <div
                    className={`mt-1.5 h-[3px] w-4/5 rounded-full ${
                      equipped ? 'bg-[#F5C724]' : 'bg-[#465168]'
                    }`}
                  />
                </div>

                <div className="w-full space-y-0.5">
                  <div className="font-display text-sm sm:text-base [@media(max-height:460px)]:text-xs font-black uppercase tracking-wider">
                    {char.name}
                  </div>
                  <div
                    className={`truncate font-mono text-[9px] sm:text-[10px] font-bold ${
                      equipped ? 'text-[#F5C724]' : 'text-[#A8B3C5]'
                    }`}
                  >
                    {char.role}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Console Spotlight Action Bar */}
        <div className="flex w-full flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border-2 border-[#465168] bg-[#141821] p-3.5 [@media(max-height:460px)]:p-2.5 shadow-[0_5px_0_#0B0D11]">
          <div className="flex items-center gap-3">
            <CharacterPixelPortrait
              character={previewChar}
              size={54}
              selected={true}
            />
            <div className="text-left">
              <div className="font-display text-base sm:text-lg [@media(max-height:460px)]:text-sm font-black uppercase tracking-wide text-[#F5C724]">
                {previewChar.name}{' '}
                <span className="font-mono text-[11px] font-bold text-[#A8B3C5]">
                  · {previewChar.role.toUpperCase()}
                </span>
              </div>
              <p className="mt-0.5 font-mono text-[11px] sm:text-xs text-[#F7F5EE]">
                {previewChar.abilityDesc}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onSelectCharacter(previewChar.id);
              onClose();
            }}
            className={`w-full sm:w-44 shrink-0 rounded-lg border-2 border-[#0B0D11] py-2.5 [@media(max-height:460px)]:py-2 font-display text-xs sm:text-sm font-black tracking-wider transition-all ${
              isEquipped
                ? 'bg-[#22C55E] text-[#0B0D11] shadow-[0_3px_0_#0B0D11]'
                : 'bg-[#F5C724] text-[#0B0D11] shadow-[0_3px_0_#0B0D11] hover:bg-[#FDE047] active:translate-y-[1px]'
            }`}
          >
            {isEquipped ? '✓ ACTIVE' : 'EQUIP RUNNER'}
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
        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-black tracking-[0.18em] text-[#F7F5EE]">
          SETTINGS
        </h2>
        <button
          type="button"
          onClick={onOpenProgress}
          aria-label="Open Road Progress"
          className="h-10 sm:h-11 [@media(max-height:460px)]:h-9 rounded-lg border-2 border-[#465168] bg-[#1D2330] px-3.5 font-mono text-xs font-black text-[#F5C724] shadow-[0_3px_0_#0B0D11] hover:border-[#F5C724] transition-colors whitespace-nowrap"
        >
          STATS
        </button>
      </header>

      {/* Landscape-Native 2-Column Arcade Console Settings Grid */}
      <div className="mx-auto my-auto w-full max-w-4xl rounded-xl border-2 border-[#F5C724] bg-[#141821] p-3.5 sm:p-4 [@media(max-height:460px)]:p-3 shadow-[0_6px_0_#0B0D11]">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 [@media(max-height:460px)]:gap-3">
          {/* LEFT COLUMN: AUDIO + GAMEPLAY & COMFORT */}
          <div className="space-y-3 [@media(max-height:460px)]:space-y-2">
            {/* 1. AUDIO */}
            <section className="space-y-2">
              <h3 className="font-mono text-[11px] font-black tracking-[0.2em] text-[#F5C724]">
                AUDIO
              </h3>

              {[
                {
                  label: 'LOBBY MUSIC',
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
                  className="flex h-11 [@media(max-height:460px)]:h-10 items-center justify-between gap-2.5 rounded-lg border border-[#2D3546] bg-[#1C222E] px-3"
                >
                  <span className="w-24 shrink-0 font-mono text-[11px] sm:text-xs font-bold text-[#F7F5EE]">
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
                    className="flex-1 min-w-0 accent-[#F5C724]"
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={row.checked}
                    aria-label={row.aria}
                    onClick={row.onToggle}
                    className={`h-8 w-12 shrink-0 rounded-md border border-[#0B0D11] font-mono text-xs font-black transition-colors ${
                      row.checked
                        ? 'bg-[#22C55E] text-[#0B0D11]'
                        : 'bg-[#2D3546] text-[#A8B3C5]'
                    }`}
                  >
                    {row.checked ? 'ON' : 'OFF'}
                  </button>
                </div>
              ))}
            </section>

            {/* 2. GAMEPLAY & COMFORT */}
            <section className="space-y-2 border-t border-[#2D3546] pt-3 [@media(max-height:460px)]:pt-2">
              <h3 className="font-mono text-[11px] font-black tracking-[0.2em] text-[#F5C724]">
                GAMEPLAY &amp; COMFORT
              </h3>
              <div className="flex h-11 [@media(max-height:460px)]:h-10 items-center justify-between gap-3 rounded-lg border border-[#2D3546] bg-[#1C222E] px-3">
                <span className="font-mono text-xs font-bold text-[#F7F5EE]">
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
                  className={`h-8 w-12 shrink-0 rounded-md border border-[#0B0D11] font-mono text-xs font-black transition-colors ${
                    settings.vibration_enabled
                      ? 'bg-[#22C55E] text-[#0B0D11]'
                      : 'bg-[#2D3546] text-[#A8B3C5]'
                  }`}
                >
                  {settings.vibration_enabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex h-11 [@media(max-height:460px)]:h-10 items-center justify-between gap-3 rounded-lg border border-[#2D3546] bg-[#1C222E] px-3">
                <span className="font-mono text-xs font-bold text-[#F7F5EE]">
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
                  className={`h-8 w-12 shrink-0 rounded-md border border-[#0B0D11] font-mono text-xs font-black transition-colors ${
                    settings.reduced_motion
                      ? 'bg-[#22C55E] text-[#0B0D11]'
                      : 'bg-[#2D3546] text-[#A8B3C5]'
                  }`}
                >
                  {settings.reduced_motion ? 'ON' : 'OFF'}
                </button>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: TOUCH CONTROLS + APK/ZIP + DANGER ZONE */}
          <div className="space-y-3 [@media(max-height:460px)]:space-y-2 sm:border-l sm:border-[#2D3546] sm:pl-4">
            {/* 3. TOUCH CONTROLS */}
            <section className="space-y-2">
              <h3 className="font-mono text-[11px] font-black tracking-[0.2em] text-[#F5C724]">
                TOUCH CONTROLS
              </h3>

              <div className="flex h-11 [@media(max-height:460px)]:h-10 items-center justify-between gap-3 rounded-lg border border-[#2D3546] bg-[#1C222E] px-3">
                <span className="font-mono text-xs font-bold text-[#F7F5EE]">
                  ON-SCREEN CONTROLS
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
                  className={`h-8 w-12 shrink-0 rounded-md border border-[#0B0D11] font-mono text-xs font-black transition-colors ${
                    settings.touch_controls_visible
                      ? 'bg-[#22C55E] text-[#0B0D11]'
                      : 'bg-[#2D3546] text-[#A8B3C5]'
                  }`}
                >
                  {settings.touch_controls_visible ? 'ON' : 'OFF'}
                </button>
              </div>

              {onOpenTouchStudio && (
                <button
                  type="button"
                  data-testid="settings-edit-controls-btn"
                  onClick={onOpenTouchStudio}
                  className="h-11 [@media(max-height:460px)]:h-10 w-full rounded-lg border-2 border-[#0B0D11] bg-[#F5C724] font-display text-xs sm:text-sm font-black tracking-wider text-[#0B0D11] shadow-[0_3px_0_#0B0D11] hover:bg-[#FDE047] transition-colors"
                >
                  EDIT CONTROLS
                </button>
              )}

              <div className="grid grid-cols-3 gap-1.5">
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
                    className={`h-9 [@media(max-height:460px)]:h-8 rounded-lg border font-mono text-[10px] font-black transition-colors ${
                      settings.control_layout === preset.id
                        ? 'border-[#F5C724] bg-[#F5C724] text-[#0B0D11]'
                        : 'border-[#2D3546] bg-[#1C222E] text-[#A8B3C5] hover:border-[#F5C724] hover:text-[#F7F5EE]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Android APK & Godot Project Downloads */}
            {onDownloadApk && (
              <div className="grid grid-cols-2 gap-2 border-t border-[#2D3546] pt-2.5">
                <button
                  type="button"
                  onClick={onDownloadApk}
                  aria-label="Download UNSTABLE Android APK"
                  className="h-9 rounded-lg border border-[#465168] bg-[#1C222E] font-mono text-[10px] sm:text-xs font-black text-[#F5C724] hover:border-[#F5C724] hover:bg-[#283042] transition-colors"
                >
                  {apkStatus === 'downloading'
                    ? `↓ APK ${apkProgress}%`
                    : apkStatus === 'done'
                    ? '↓ SAVE APK'
                    : '↓ ANDROID APK'}
                </button>
                <a
                  href="/downloads/UNSTABLE_Godot_Project_FIXED.zip"
                  download="UNSTABLE_Godot_Project_FIXED.zip"
                  aria-label="Download Godot 4.3 Project ZIP"
                  className="flex h-9 items-center justify-center rounded-lg border border-[#465168] bg-[#1C222E] font-mono text-[10px] sm:text-xs font-black text-[#F7F5EE] hover:border-[#F5C724] hover:bg-[#283042] transition-colors"
                >
                  ↓ GODOT ZIP
                </a>
              </div>
            )}

            {/* Isolated Danger Zone: RESET PROGRESS */}
            <section className="space-y-1.5 border-t border-[#E63946]/35 pt-2.5">
              <h3 className="font-mono text-[10px] font-black tracking-[0.2em] text-[#E63946]">
                DANGER ZONE
              </h3>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="h-10 [@media(max-height:460px)]:h-9 w-full rounded-lg border border-[#9B1C26] bg-[#E63946] font-display text-xs font-black tracking-wider text-[#F7F5EE] hover:bg-[#DC2626] transition-colors"
                >
                  RESET PROGRESS
                </button>
              ) : (
                <div className="rounded-lg border border-[#E63946] bg-[#281218] p-2.5 text-center space-y-2">
                  <p className="font-mono text-[11px] font-bold text-[#FCA5A5]">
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
                      className="h-8 rounded-lg border border-[#0B0D11] bg-[#E63946] font-display text-xs font-black text-[#F7F5EE] hover:bg-[#DC2626]"
                    >
                      YES, RESET
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-8 rounded-lg border border-[#465168] bg-[#1C222E] font-display text-xs font-bold text-[#F7F5EE]"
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
            <span className="font-mono text-[10px] sm:text-xs font-black tracking-wider text-[#F7F5EE] tabular-nums whitespace-nowrap">
              SAVED: {String(totalCompleted).padStart(2, '0')} / {TOTAL_LEVELS}
            </span>
            <SegmentedVaultProgress
              filled={totalCompleted}
              total={TOTAL_LEVELS}
              className="flex-1"
            />
          </div>
          <span className="font-mono text-[10px] sm:text-xs font-black tracking-[0.16em] text-[#F5C724]">
            20 LEVELS
          </span>
        </div>
      }
    >
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between py-1 [@media(max-height:460px)]:py-0.5">
        <CompactSquareBackButton onClick={onClose} label="Back" />
        <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-black tracking-[0.18em] text-[#F7F5EE]">
          PROGRESS
        </h2>
        <div className="w-10" />
      </header>

      <div className="mx-auto my-auto w-full max-w-3xl space-y-3 py-2">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl border-2 border-[#465168] bg-[#141821] p-3.5 text-center shadow-[0_5px_0_#0B0D11]">
            <div className="font-mono text-[10px] font-bold text-[#A8B3C5]">
              LEVELS CLEARED
            </div>
            <div className="mt-1 font-display text-xl sm:text-2xl font-black text-[#F5C724] tabular-nums">
              {totalCompleted}/{TOTAL_LEVELS}
            </div>
          </div>
          <div className="rounded-xl border-2 border-[#465168] bg-[#141821] p-3.5 text-center shadow-[0_5px_0_#0B0D11]">
            <div className="font-mono text-[10px] font-bold text-[#A8B3C5]">
              CHARACTERS
            </div>
            <div className="mt-1 font-display text-xl sm:text-2xl font-black text-[#38BDF8] tabular-nums">
              {totalRunners} / {CHARACTERS.length}
            </div>
          </div>
          <div className="rounded-xl border-2 border-[#465168] bg-[#141821] p-3.5 text-center shadow-[0_5px_0_#0B0D11]">
            <div className="font-mono text-[10px] font-bold text-[#A8B3C5]">
              BEST TIMES
            </div>
            <div className="mt-1 font-display text-xl sm:text-2xl font-black text-[#F7F5EE] tabular-nums">
              {timedCount}
            </div>
          </div>
        </div>

        <div className="rounded-xl border-2 border-[#465168] bg-[#141821] p-3.5 shadow-[0_5px_0_#0B0D11] space-y-3">
          <SegmentedVaultProgress
            filled={totalCompleted}
            total={TOTAL_LEVELS}
            className="h-4"
          />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                  className="rounded-lg border border-[#2D3546] bg-[#1C222E] p-2 text-center"
                >
                  <div className="font-mono text-[10px] font-black text-[#F5C724]">
                    {blk.label}
                  </div>
                  <div className="mt-0.5 font-mono text-xs font-black text-[#F7F5EE] tabular-nums">
                    {done}/5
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
          className="w-full rounded-xl border-2 border-[#0B0D11] bg-[#F5C724] py-3 font-display text-sm font-black tracking-wider text-[#0B0D11] shadow-[0_4px_0_#0B0D11] hover:bg-[#FDE047] active:translate-y-[1px] active:shadow-none"
        >
          PLAY LEVEL {String(nextPlayableLevel.number).padStart(2, '0')} · {nextPlayableLevel.title.toUpperCase()} ▶
        </button>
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0D11]/85 p-4 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Download Android APK"
    >
      <div className="w-full max-w-md rounded-xl border-2 border-[#F5C724] bg-[#141821] p-5 shadow-[0_10px_0_#0B0D11]">
        <div className="flex items-center justify-between border-b border-[#2D3546] pb-3">
          <h2 className="font-display text-lg font-black tracking-wider text-[#F7F5EE]">
            ANDROID APK PACKAGE
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close APK Download Modal"
            className="rounded-lg border border-[#465168] bg-[#1C222E] px-2.5 py-1 font-mono text-xs font-black text-[#F7F5EE] hover:border-[#F5C724] hover:text-[#F5C724]"
          >
            ✕
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div className="rounded-lg border border-[#2D3546] bg-[#1C222E] p-3.5 text-[#F7F5EE]">
            <div className="flex items-center justify-between font-mono text-xs font-bold">
              <span className="text-[#F5C724]">
                {downloadState.filename || 'UNSTABLE_Android.apk'}
              </span>
              <span className="tabular-nums text-[#F7F5EE]">
                {mbDone} / {mbTotal} MB
              </span>
            </div>

            <div className="mt-2.5 h-3.5 w-full overflow-hidden rounded-full border border-[#2D3546] bg-[#0B0D11]">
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
              <span className="text-[#A8B3C5]">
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
            <div className="rounded-lg border border-[#E63946]/40 bg-[#9B1C26] p-2.5 font-mono text-xs font-bold text-[#F7F5EE]">
              {downloadState.message || 'Unable to download APK chunks.'}
            </div>
          )}

          {downloadState.status === 'done' && downloadState.blobUrl && (
            <div className="space-y-2">
              <a
                href={downloadState.blobUrl}
                download={downloadState.filename || 'UNSTABLE_Android.apk'}
                className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-[#0B0D11] bg-[#F5C724] py-3 font-display text-sm font-black tracking-wider text-[#0B0D11] shadow-[0_4px_0_#0B0D11] hover:bg-[#FDE047]"
              >
                ↓ SAVE {downloadState.filename || 'UNSTABLE_Android.apk'}
              </a>
              <p className="font-mono text-[11px] font-bold leading-snug text-[#A8B3C5]">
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
              className="flex w-full items-center justify-center rounded-lg border border-[#465168] bg-[#1C222E] py-2.5 font-mono text-xs font-extrabold text-[#F5C724] hover:border-[#F5C724]"
            >
              ↓ DIRECT SERVER APK LINK (ANDROID CHROME)
            </a>
          )}

          <div className="flex gap-2 pt-1">
            {(downloadState.status === 'error' || downloadState.status === 'idle') && (
              <button
                type="button"
                onClick={onRetry}
                className="flex-1 rounded-lg border border-[#0B0D11] bg-[#F5C724] py-2.5 font-mono text-xs font-black text-[#0B0D11] hover:bg-[#FDE047]"
              >
                RETRY DOWNLOAD
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyAppUrl}
              className="flex-1 rounded-lg border border-[#465168] bg-[#1C222E] py-2.5 font-mono text-xs font-bold text-[#F7F5EE] hover:border-[#F5C724]"
            >
              {copiedLink ? '✓ LINK COPIED' : 'COPY URL FOR BROWSER'}
            </button>
          </div>

          <p className="font-mono text-[10px] font-bold leading-snug text-[#A8B3C5]/80">
            Signed Godot 4.3 Android APK (v1/v2/v3) · 20 Levels · UNSTABLE — A ROOM THAT LIES.
          </p>
        </div>
      </div>
    </div>
  );
};
