/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActiveModalType,
  ApkDownloadModal,
  ApkDownloadModalState,
  CharacterSelectModal,
  ProgressDashboardModal,
  SettingsModal,
  WorldLevelSelectModal,
} from './components/GameModals';
import {
  BootLoadingContent,
  SegmentedVaultProgress,
  StagePreviewCard,
  UnstableLogoSvg,
  VaultScreenFrame,
} from './components/TitleArtwork';
import {
  TouchButtonGlyph,
  TouchControlStudioModal,
} from './components/TouchControlStudioModal';
import {
  getCharacterById,
  getLevelById,
  getWorldById,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
} from './game/levelsData';
import { HAZARD_STRIPE_STYLE } from './game/theme';
import {
  createRoomRuntimeState,
  respawnFromDeathKeepingKeys,
  StepInputState,
  stepRoomSimulation,
} from './game/physicsEngine';
import { PixelRoomRenderer } from './game/pixelRenderer';
import {
  commitSaveToStorage,
  createDefaultSaveData,
  getCurrentRecommendedLevelId,
  getWorldProgressCount,
  LEVELS_PER_WORLD,
  loadSaveFromStorage,
  recordLevelCompletionPure,
  resolveFloatingTouchLayout,
  TOTAL_LEVELS,
  VALID_LEVEL_IDS,
} from './game/saveSystem';
import {
  resolveAudioScreenContext,
  soundEngine,
  SUPPLIED_LOBBY_MUSIC_URL,
} from './game/soundEngine';
import {
  CharacterId,
  DoorState,
  EchoMode,
  GameSettings,
  RealityState,
  RoomRuntimeState,
  SaveDataV1,
  TouchButtonId,
} from './game/types';
import {
  computeDownloadProgress,
  validateApkManifest,
} from './utils/apkDownload';

type ShellState = 'title' | 'playing' | 'paused' | 'gameover';

interface HudSnapshot {
  levelId: string;
  levelNumber: number;
  levelTitle: string;
  worldTitle: string;
  worldNumber: number;
  worldStageIndex: number;
  ruleText: string;
  realityState: RealityState;
  realityFlipEnabled: boolean;
  echoEnabled: boolean;
  echoMode: EchoMode;
  doorState: DoorState;
  doorSequenceIndex: number;
  doorStepTotal: number;
  isEnteringDoor: boolean;
  statusBanner: string | null;
  elapsedSeconds: number;
  fragmentCollected: boolean;
  attemptCount: number;
  hasCheckpoint: boolean;
  bossActive: boolean;
  bossName: string;
  bossPhase: number;
  bossMaxPhases: number;
  bossLabel: string;
  bossCoreColor: string;
}

export default function App() {
  const [saveData, setSaveData] = useState<SaveDataV1>(() =>
    loadSaveFromStorage()
  );
  const [currentLevelId, setCurrentLevelId] = useState<string>(() => {
    const initialSave = loadSaveFromStorage();
    return getCurrentRecommendedLevelId(initialSave);
  });

  const [shellState, setShellState] = useState<ShellState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return 'playing';
      }
    }
    return 'title';
  });

  const [activeModal, setActiveModal] = useState<ActiveModalType>('NONE');
  const [touchStudioReturnTo, setTouchStudioReturnTo] = useState<'SETTINGS' | 'PAUSE'>('SETTINGS');
  const [confirmingPauseExit, setConfirmingPauseExit] = useState(false);
  const [outcomeMode, setOutcomeMode] = useState<'VICTORY' | 'DEFEAT'>(
    'VICTORY'
  );
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>(() =>
    typeof window !== 'undefined'
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: 1280, height: 720 }
  );
  const [pressedTouchBtns, setPressedTouchBtns] = useState<{
    left: boolean;
    right: boolean;
    jump: boolean;
  }>({ left: false, right: false, jump: false });
  const [apkDownloadState, setApkDownloadState] = useState<ApkDownloadModalState>({
    status: 'idle',
    progress: 0,
    completedChunks: 0,
    totalChunks: 12,
    receivedBytes: 0,
    totalBytes: 0,
    filename: 'UNSTABLE_Android.apk',
    sha256: '',
    blobUrl: null,
    directAvailable: false,
  });
  const apkBlobUrlRef = useRef<string | null>(null);
  const [levelTransition, setLevelTransition] = useState<{
    phase: 'closing' | 'opening';
    stageLabel: string;
    accentColor: string;
    bgColor: string;
  } | null>(null);
  const transitionTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      if (apkBlobUrlRef.current) {
        URL.revokeObjectURL(apkBlobUrlRef.current);
        apkBlobUrlRef.current = null;
      }
    };
  }, []);

  const triggerBrowserSave = useCallback((url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, []);

  const handleDownloadApk = useCallback(async () => {
    setActiveModal('APK_DOWNLOAD');

    if (apkDownloadState.status === 'downloading' || apkDownloadState.status === 'verifying') {
      return;
    }
    if (apkDownloadState.status === 'done' && apkDownloadState.blobUrl) {
      triggerBrowserSave(apkDownloadState.blobUrl, apkDownloadState.filename);
      return;
    }

    try {
      setApkDownloadState((prev) => ({
        ...prev,
        status: 'downloading',
        progress: 0,
        completedChunks: 0,
        receivedBytes: 0,
        message: undefined,
      }));

      const directProbePromise = fetch('/downloads/UNSTABLE_Android.apk', {
        method: 'HEAD',
        cache: 'no-store',
      })
        .then((res) => {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          return res.ok && !ct.includes('text/html');
        })
        .catch(() => false);

      const manifestRes = await fetch('/downloads/apk-manifest.json', { cache: 'no-store' });
      if (!manifestRes.ok) {
        throw new Error(`Manifest HTTP ${manifestRes.status}`);
      }
      const manifestContentType = manifestRes.headers.get('content-type') || '';
      if (manifestContentType.includes('text/html')) {
        throw new Error('Manifest returned HTML instead of JSON');
      }
      const manifest = validateApkManifest(await manifestRes.json());
      const directAvailable = await directProbePromise;

      setApkDownloadState((prev) => ({
        ...prev,
        filename: manifest.filename,
        totalChunks: manifest.totalChunks,
        totalBytes: manifest.size,
        sha256: manifest.sha256,
        directAvailable,
      }));

      const combined = new Uint8Array(manifest.size);
      let receivedBytes = 0;
      let completedChunks = 0;

      const fetchChunkWithRetry = async (chunkIndex: number): Promise<Uint8Array> => {
        let lastErr: Error | null = null;
        for (let attempt = 0; attempt < 3; attempt += 1) {
          try {
            const res = await fetch(`/downloads/apk-chunk/${chunkIndex}`, { cache: 'no-store' });
            if (!res.ok) {
              throw new Error(`Chunk ${chunkIndex + 1}/${manifest.totalChunks} failed (HTTP ${res.status})`);
            }
            const chunkType = res.headers.get('content-type') || '';
            if (chunkType.includes('text/html')) {
              throw new Error(`Chunk ${chunkIndex + 1}/${manifest.totalChunks} returned HTML fallback`);
            }
            const bytes = new Uint8Array(await res.arrayBuffer());
            if (bytes.byteLength === 0) {
              throw new Error(`Chunk ${chunkIndex + 1}/${manifest.totalChunks} was empty`);
            }
            if (
              chunkIndex === 0 &&
              (bytes.byteLength < 4 ||
                bytes[0] !== 0x50 ||
                bytes[1] !== 0x4b ||
                bytes[2] !== 0x03 ||
                bytes[3] !== 0x04)
            ) {
              throw new Error('APK header signature invalid (proxy returned non-APK data)');
            }
            return bytes;
          } catch (chunkErr) {
            lastErr = chunkErr instanceof Error ? chunkErr : new Error('Chunk fetch failed');
            if (attempt < 2) {
              await new Promise((resolve) => window.setTimeout(resolve, 350 * (attempt + 1)));
            }
          }
        }
        throw lastErr ?? new Error(`Chunk ${chunkIndex + 1}/${manifest.totalChunks} failed`);
      };

      const concurrency = 3;
      let nextChunkIndex = 0;
      const runWorker = async () => {
        while (nextChunkIndex < manifest.totalChunks) {
          const idx = nextChunkIndex;
          nextChunkIndex += 1;
          const chunkBytes = await fetchChunkWithRetry(idx);
          const offset = idx * manifest.chunkSize;
          if (offset + chunkBytes.byteLength > manifest.size) {
            throw new Error(`Chunk ${idx + 1} overflowed expected APK size`);
          }
          combined.set(chunkBytes, offset);
          receivedBytes += chunkBytes.byteLength;
          completedChunks += 1;
          setApkDownloadState((prev) => ({
            ...prev,
            status: 'downloading',
            completedChunks,
            receivedBytes,
            progress: computeDownloadProgress(receivedBytes, manifest.size),
          }));
        }
      };

      await Promise.all(
        Array.from({ length: Math.min(concurrency, manifest.totalChunks) }, () => runWorker())
      );

      setApkDownloadState((prev) => ({
        ...prev,
        status: 'verifying',
        progress: 99,
      }));

      if (receivedBytes !== manifest.size) {
        throw new Error(`Size mismatch: got ${receivedBytes}, expected ${manifest.size}`);
      }

      if (window.crypto && window.crypto.subtle) {
        const digestBuf = await window.crypto.subtle.digest('SHA-256', combined);
        const actualHash = Array.from(new Uint8Array(digestBuf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (actualHash !== manifest.sha256) {
          throw new Error('SHA-256 verification failed');
        }
      }

      if (apkBlobUrlRef.current) {
        URL.revokeObjectURL(apkBlobUrlRef.current);
      }
      const apkBlob = new Blob([combined], { type: 'application/vnd.android.package-archive' });
      const blobUrl = URL.createObjectURL(apkBlob);
      apkBlobUrlRef.current = blobUrl;

      setApkDownloadState({
        status: 'done',
        progress: 100,
        completedChunks: manifest.totalChunks,
        totalChunks: manifest.totalChunks,
        receivedBytes,
        totalBytes: manifest.size,
        filename: manifest.filename || 'UNSTABLE_Android.apk',
        sha256: manifest.sha256,
        blobUrl,
        directAvailable,
      });

      triggerBrowserSave(blobUrl, manifest.filename || 'UNSTABLE_Android.apk');
    } catch (err) {
      const directAvailable = await fetch('/downloads/UNSTABLE_Android.apk', {
        method: 'HEAD',
        cache: 'no-store',
      })
        .then((res) => {
          const ct = (res.headers.get('content-type') || '').toLowerCase();
          return res.ok && !ct.includes('text/html');
        })
        .catch(() => false);
      setApkDownloadState((prev) => ({
        ...prev,
        status: 'error',
        progress: 0,
        directAvailable,
        message: err instanceof Error ? err.message : 'Download failed',
      }));
    }
  }, [
    apkDownloadState.blobUrl,
    apkDownloadState.filename,
    apkDownloadState.status,
    triggerBrowserSave,
  ]);

  // Interactive Pixel-Art Game Loading Screen state (skips automatically if ?autostart=1)
  const [isBootLoading, setIsBootLoading] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        return false;
      }
    }
    return true;
  });
  const [bootProgress, setBootProgress] = useState<number>(15);

  const [lastClearSummary, setLastClearSummary] = useState<{
    levelId: string;
    levelNumber: number;
    levelTitle: string;
    worldNumber: number;
    worldTitle: string;
    clearTimeMs: number;
    worldCompleted: number;
    totalCompleted: number;
    nextLevelId: string | null;
    allWorldsCleared: boolean;
    attemptCount: number;
    deathReason?: string | null;
    activatedSymbols?: number;
    requiredSymbols?: number;
  } | null>(null);

  // References for decoupled 60Hz simulation loop
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<PixelRoomRenderer>(new PixelRoomRenderer());
  const roomStateRef = useRef<RoomRuntimeState>(
    createRoomRuntimeState(getLevelById(currentLevelId), 1)
  );
  const shellStateRef = useRef<ShellState>(shellState);
  const saveDataRef = useRef<SaveDataV1>(saveData);
  const dashTrailTimerRef = useRef<number>(0);
  const prevPlayerVxRef = useRef<number>(0);

  // Unified input hub: separates continuous held keys/touches from single-frame edge triggers
  const keysHeldRef = useRef<Set<string>>(new Set());
  const touchHeldRef = useRef<{ left: boolean; right: boolean; jump: boolean }>(
    {
      left: false,
      right: false,
      jump: false,
    }
  );
  const touchPointerMapRef = useRef<Map<number, TouchButtonId>>(new Map());
  const edgeQueueRef = useRef<{
    jumpPressed: boolean;
    jumpReleased: boolean;
    realityFlipPressed: boolean;
    echoPressed: boolean;
    abilityPulsePressed: boolean;
  }>({
    jumpPressed: false,
    jumpReleased: false,
    realityFlipPressed: false,
    echoPressed: false,
    abilityPulsePressed: false,
  });

  const recomputeTouchHeld = useCallback(() => {
    let left = false;
    let right = false;
    let jump = false;
    for (const btnId of touchPointerMapRef.current.values()) {
      if (btnId === 'left') left = true;
      else if (btnId === 'right') right = true;
      else if (btnId === 'jump') jump = true;
    }
    const prev = touchHeldRef.current;
    touchHeldRef.current = { left, right, jump };
    if (prev.left !== left || prev.right !== right || prev.jump !== jump) {
      setPressedTouchBtns({ left, right, jump });
    }
  }, []);

  useEffect(() => {
    const onResize = () =>
      setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const createHudSnapshot = (st: RoomRuntimeState): HudSnapshot => {
    const world = getWorldById(st.level.worldId);
    const stageIdx = ((st.level.number - 1) % LEVELS_PER_WORLD) + 1;
    return {
      levelId: st.level.id,
      levelNumber: st.level.number,
      levelTitle: st.level.title,
      worldTitle: world.title,
      worldNumber: world.number,
      worldStageIndex: stageIdx,
      ruleText: st.currentRuleText,
      realityState: st.realityState,
      realityFlipEnabled: st.level.realityFlipEnabled,
      echoEnabled: st.level.echoEnabled,
      echoMode: st.echoMode,
      doorState: st.doorState,
      doorSequenceIndex: st.doorSequenceIndex,
      doorStepTotal: st.doorSequence.length,
      isEnteringDoor: st.doorEntryPhase !== '',
      statusBanner: st.statusBanner,
      elapsedSeconds: Math.floor(st.elapsedTime),
      fragmentCollected: st.fragmentCollected,
      attemptCount: st.attemptCount,
      hasCheckpoint: Boolean(st.activeCheckpoint),
      bossActive: Boolean(st.bossState?.active && !st.bossState.defeated),
      bossName: st.bossState?.name ?? '',
      bossPhase: st.bossState?.phase ?? 1,
      bossMaxPhases: st.bossState?.maxPhases ?? 5,
      bossLabel: st.bossState?.label ?? '',
      bossCoreColor: st.bossState?.coreColor ?? '#E63946',
    };
  };

  const [hud, setHud] = useState<HudSnapshot>(() =>
    createHudSnapshot(roomStateRef.current)
  );

  // Sync document.body.dataset.state with shellState and reset Pause exit confirmation when leaving Pause
  useEffect(() => {
    shellStateRef.current = shellState;
    if (typeof document !== 'undefined') {
      document.body.dataset.state = shellState;
    }
    if (shellState !== 'paused' || activeModal !== 'NONE') {
      setConfirmingPauseExit(false);
    }
  }, [shellState, activeModal]);

  // Sync audio volumes with settings
  useEffect(() => {
    saveDataRef.current = saveData;
    soundEngine.configure(
      saveData.settings.music_volume,
      saveData.settings.sfx_volume,
      saveData.settings.vibration_enabled
    );
  }, [saveData]);

  // Sync strict Lobby-only BGM screen context across every screen & modal transition
  useEffect(() => {
    const audioCtx = resolveAudioScreenContext(
      isBootLoading,
      shellState,
      activeModal
    );
    soundEngine.setScreenContext(audioCtx, isBootLoading);
  }, [isBootLoading, shellState, activeModal]);

  // Register the user's supplied Lobby music asset (Lobby-only BGM) & handle focus/gesture unlock
  useEffect(() => {
    soundEngine.registerSuppliedLobbyMusic(SUPPLIED_LOBBY_MUSIC_URL);
    soundEngine.prefetchSfxAssets();
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const onVisibilityChange = () => {
      soundEngine.setAppPaused(document.hidden);
    };
    const onBlur = () => soundEngine.setAppPaused(true);
    const onFocus = () => soundEngine.setAppPaused(document.hidden);
    const onGesture = () => soundEngine.notifyUserGesture();
    const onUiButtonTap = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest('button, a[download]') as HTMLElement | null;
      if (!btn) return;
      if (btn instanceof HTMLButtonElement && btn.disabled) return;
      const testId = btn.getAttribute('data-testid') || '';
      if (
        testId.startsWith('touch-btn-') ||
        testId.startsWith('studio-pad-') ||
        testId.startsWith('studio-resize-')
      ) {
        return;
      }
      soundEngine.notifyUserGesture();
      soundEngine.playEvent(testId === 'compact-back-btn' ? 'ui_back' : 'ui_click');
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('click', onUiButtonTap, { capture: true, passive: true });
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('click', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('click', onUiButtonTap, { capture: true });
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('click', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
  }, []);

  const bootDismissedRef = useRef(false);
  const completeBootLoading = useCallback(() => {
    if (bootDismissedRef.current) return;
    bootDismissedRef.current = true;
    setIsBootLoading(false);
    if (!saveDataRef.current.settings.reduced_motion) {
      setLevelTransition({
        phase: 'opening',
        stageLabel: 'READY',
        accentColor: '#F5C724',
        bgColor: '#18120C',
      });
      const t = window.setTimeout(() => {
        setLevelTransition(null);
      }, 240);
      transitionTimersRef.current.push(t);
    }
  }, []);

  // Animated Boot Loading Screen progression (~0.85s smooth fill matching Godot)
  useEffect(() => {
    if (!isBootLoading) return;
    const interval = window.setInterval(() => {
      setBootProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          completeBootLoading();
          return 100;
        }
        return Math.min(100, prev + 10);
      });
    }, 75);
    return () => window.clearInterval(interval);
  }, [completeBootLoading, isBootLoading]);

  const clearAllHeldInputs = useCallback(() => {
    keysHeldRef.current.clear();
    touchPointerMapRef.current.clear();
    touchHeldRef.current = { left: false, right: false, jump: false };
    setPressedTouchBtns({ left: false, right: false, jump: false });
    edgeQueueRef.current = {
      jumpPressed: false,
      jumpReleased: false,
      realityFlipPressed: false,
      echoPressed: false,
      abilityPulsePressed: false,
    };
  }, []);

  const clearTransitionTimers = useCallback(() => {
    for (const id of transitionTimersRef.current) {
      window.clearTimeout(id);
    }
    transitionTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTransitionTimers();
  }, [clearTransitionTimers]);

  const commitLevelLoadImmediate = useCallback(
    (levelId: string, targetShell: ShellState, nextAttempt: number) => {
      const level = getLevelById(levelId);
      const freshRoom = createRoomRuntimeState(level, nextAttempt);
      roomStateRef.current = freshRoom;
      rendererRef.current.clearParticles();
      setCurrentLevelId(level.id);
      setHud(createHudSnapshot(freshRoom));
      clearAllHeldInputs();
      setActiveModal('NONE');
      setShellState(targetShell);
      if (typeof document !== 'undefined') {
        document.body.dataset.state = targetShell;
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      }
      if (targetShell === 'playing' && nextAttempt > 1) {
        soundEngine.playEvent('respawn');
      }
    },
    [clearAllHeldInputs]
  );

  const loadAndStartLevel = useCallback(
    (
      requestedLevelId: string,
      targetShell: ShellState = 'playing',
      nextAttempt = 1,
      skipTransition = false
    ) => {
      // Enforce mandatory sequential progression: never allow entering a locked level
      const allowedId =
        targetShell === 'playing' &&
        !saveDataRef.current.unlocked_level_ids.includes(requestedLevelId)
          ? getCurrentRecommendedLevelId(saveDataRef.current)
          : requestedLevelId;

      const level = getLevelById(allowedId);
      const world = getWorldById(level.worldId);
      const levelBadge = `LVL ${String(level.number).padStart(2, '0')}`;

      const shouldAnimate =
        !skipTransition &&
        targetShell === 'playing' &&
        !saveDataRef.current.settings.reduced_motion;

      clearTransitionTimers();

      if (!shouldAnimate) {
        setLevelTransition(null);
        commitLevelLoadImmediate(allowedId, targetShell, nextAttempt);
        return;
      }

      clearAllHeldInputs();
      setActiveModal('NONE');
      setLevelTransition({
        phase: 'closing',
        stageLabel: levelBadge,
        accentColor: world.palette.tileBorder,
        bgColor: world.palette.bgTop,
      });

      const tMid = window.setTimeout(() => {
        commitLevelLoadImmediate(allowedId, targetShell, nextAttempt);
        setLevelTransition({
          phase: 'opening',
          stageLabel: levelBadge,
          accentColor: world.palette.tileBorder,
          bgColor: world.palette.bgTop,
        });
      }, 185);

      const tDone = window.setTimeout(() => {
        setLevelTransition(null);
      }, 415);

      transitionTimersRef.current = [tMid, tDone];
    },
    [clearAllHeldInputs, clearTransitionTimers, commitLevelLoadImmediate]
  );

  const handleStartFromTitle = useCallback(() => {
    const recId = getCurrentRecommendedLevelId(saveDataRef.current);
    loadAndStartLevel(recId, 'playing', 1);
  }, [loadAndStartLevel]);

  const handleRestartRoom = useCallback(() => {
    const curr = roomStateRef.current;
    loadAndStartLevel(curr.level.id, 'playing', curr.attemptCount + 1, true);
  }, [loadAndStartLevel]);

  const handleTogglePause = useCallback(() => {
    const currRoom = roomStateRef.current;
    if (currRoom.doorState === 'COMPLETED' || currRoom.doorEntryPhase !== '') {
      return;
    }
    const curr = shellStateRef.current;
    if (curr === 'playing') {
      clearAllHeldInputs();
      setShellState('paused');
    } else if (curr === 'paused') {
      clearAllHeldInputs();
      setShellState('playing');
    }
  }, [clearAllHeldInputs]);

  // Keyboard, Android Back Navigation & Focus-Loss Input Listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const code = e.code;

      // Android Back Navigation (Escape / BrowserBack / Backspace)
      if (code === 'Escape' || code === 'BrowserBack') {
        e.preventDefault();
        if (activeModal !== 'NONE') {
          if (activeModal === 'TOUCH_STUDIO' && touchStudioReturnTo === 'SETTINGS') {
            setActiveModal('SETTINGS');
          } else {
            setActiveModal('NONE');
          }
          return;
        }
        if (shellStateRef.current === 'playing') {
          handleTogglePause();
          return;
        }
        if (shellStateRef.current === 'paused') {
          handleTogglePause();
          return;
        }
        if (shellStateRef.current === 'gameover') {
          setShellState('title');
          return;
        }
      }

      // Title screen quick start on Enter or Space (when no sub-modal is open)
      if (shellStateRef.current === 'title' && activeModal === 'NONE') {
        if (code === 'Enter' || code === 'Space') {
          e.preventDefault();
          handleStartFromTitle();
          return;
        }
      }

      // Game Over / Level Complete quick action on Enter, Space, or KeyR
      if (shellStateRef.current === 'gameover' && activeModal === 'NONE') {
        if (code === 'Enter' || code === 'Space' || code === 'KeyR') {
          e.preventDefault();
          if (outcomeMode === 'DEFEAT') {
            handleRestartRoom();
          } else if (lastClearSummary?.nextLevelId) {
            loadAndStartLevel(lastClearSummary.nextLevelId, 'playing', 1);
          } else {
            handleRestartRoom();
          }
          return;
        }
      }

      // Pause toggle on KeyP
      if (
        code === 'KeyP' &&
        activeModal === 'NONE' &&
        (shellStateRef.current === 'playing' ||
          shellStateRef.current === 'paused')
      ) {
        e.preventDefault();
        handleTogglePause();
        return;
      }

      // Reset level on KeyR while playing or paused
      if (
        code === 'KeyR' &&
        (shellStateRef.current === 'playing' ||
          shellStateRef.current === 'paused') &&
        activeModal === 'NONE'
      ) {
        e.preventDefault();
        handleRestartRoom();
        return;
      }

      if (shellStateRef.current !== 'playing' || activeModal !== 'NONE') {
        return;
      }

      const wasHeld = keysHeldRef.current.has(code);
      keysHeldRef.current.add(code);

      if (!wasHeld) {
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          e.preventDefault();
          edgeQueueRef.current.jumpPressed = true;
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      keysHeldRef.current.delete(code);
      if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
        edgeQueueRef.current.jumpReleased = true;
      }
    };

    const onBlurOrVisibility = () => {
      clearAllHeldInputs();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlurOrVisibility);
    document.addEventListener('visibilitychange', onBlurOrVisibility);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlurOrVisibility);
      document.removeEventListener('visibilitychange', onBlurOrVisibility);
    };
  }, [
    activeModal,
    clearAllHeldInputs,
    handleRestartRoom,
    handleStartFromTitle,
    handleTogglePause,
    lastClearSummary,
    loadAndStartLevel,
    outcomeMode,
    touchStudioReturnTo,
  ]);

  // Isolated 60 FPS Simulation & Canvas2D Render Loop
  useEffect(() => {
    let rafId = 0;
    let timerId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const currentShell = shellStateRef.current;
      const room = roomStateRef.current;
      const renderer = rendererRef.current;

      if (currentShell === 'playing') {
        if (room.doorState === 'COMPLETED') {
          renderer.updateParticles(dt);
        } else {
        const leftHeld =
          keysHeldRef.current.has('ArrowLeft') ||
          keysHeldRef.current.has('KeyA') ||
          touchHeldRef.current.left;
        const rightHeld =
          keysHeldRef.current.has('ArrowRight') ||
          keysHeldRef.current.has('KeyD') ||
          touchHeldRef.current.right;
        const jumpHeld =
          keysHeldRef.current.has('Space') ||
          keysHeldRef.current.has('KeyW') ||
          keysHeldRef.current.has('ArrowUp') ||
          touchHeldRef.current.jump;

        const stepInput: StepInputState = {
          leftHeld,
          rightHeld,
          jumpHeld,
          jumpJustPressed: edgeQueueRef.current.jumpPressed,
          jumpJustReleased: edgeQueueRef.current.jumpReleased,
          realityFlipJustPressed: edgeQueueRef.current.realityFlipPressed,
          echoJustPressed: edgeQueueRef.current.echoPressed,
          abilityPulseJustPressed: edgeQueueRef.current.abilityPulsePressed,
        };

        edgeQueueRef.current.jumpPressed = false;
        edgeQueueRef.current.jumpReleased = false;
        edgeQueueRef.current.realityFlipPressed = false;
        edgeQueueRef.current.echoPressed = false;
        edgeQueueRef.current.abilityPulsePressed = false;

        const prevDoorState = room.doorState;
        const prevReality = room.realityState;
        const prevEcho = room.echoMode;
        const prevDoorSeqIdx = room.doorSequenceIndex;
        const prevEnteringDoor = room.doorEntryPhase !== '';
        const prevBanner = room.statusBanner;
        const prevSec = Math.floor(room.elapsedTime);
        const prevCheckpoint = Boolean(room.activeCheckpoint);
        const prevBossPhase = room.bossState?.phase ?? 0;
        const prevBossActive = Boolean(room.bossState?.active && !room.bossState.defeated);

        const reducedMotion = saveDataRef.current.settings.reduced_motion;
        const dashFxColor = saveDataRef.current.settings.dash_fx_color || '#F4B829';
        const jumpFxColor = saveDataRef.current.settings.jump_fx_color || '#DF4A3E';

        const result = stepRoomSimulation(
          room,
          dt,
          stepInput,
          reducedMotion
        );
        renderer.updateParticles(dt);

        // Live custom Dash / Run FX particle trail while sprinting or reversing
        if (!reducedMotion && !room.player.isDead && room.doorEntryPhase === '') {
          const vx = room.player.vx;
          const prevVx = prevPlayerVxRef.current;
          const footY = room.player.y + room.player.h;
          const centerX = room.player.x + room.player.w * 0.5;
          if (
            Math.abs(prevVx) > 85 &&
            Math.sign(vx) !== 0 &&
            Math.sign(vx) !== Math.sign(prevVx)
          ) {
            renderer.spawnBurst(centerX, footY - 3, 4, dashFxColor, 58, 3);
          }
          if (Math.abs(vx) > 85) {
            dashTrailTimerRef.current -= dt;
            if (dashTrailTimerRef.current <= 0) {
              dashTrailTimerRef.current = 0.042;
              const trailDir = vx > 0 ? -1 : 1;
              const emitX = room.player.x + (vx > 0 ? 1 : room.player.w - 3);
              const emitY = room.player.y + room.player.h * 0.55 + (Math.random() - 0.5) * 8;
              renderer.spawnTrailParticle(
                emitX,
                emitY,
                trailDir * (18 + Math.random() * 26),
                (Math.random() - 0.5) * 16,
                dashFxColor,
                Math.random() > 0.45 ? 3.5 : 2.5,
                0.28,
                16
              );
              if (Math.random() > 0.55) {
                renderer.spawnTrailParticle(
                  emitX + trailDir * 2,
                  emitY - 2,
                  trailDir * 12,
                  -8,
                  '#FBF8F0',
                  2,
                  0.16,
                  10
                );
              }
            }
          } else {
            dashTrailTimerRef.current = 0;
          }
          prevPlayerVxRef.current = vx;
        } else {
          prevPlayerVxRef.current = 0;
        }

        // Trigger synchronized audio + pooled particle bursts
        for (const ev of result.events) {
          soundEngine.playEvent(ev);
          const px = room.player.x + room.player.w / 2;
          const py = room.player.y + room.player.h / 2;
          if (ev === 'jump') {
            if (!reducedMotion) {
              renderer.spawnBurst(
                px,
                room.player.y + room.player.h,
                6,
                jumpFxColor,
                64,
                3
              );
              renderer.spawnBurst(
                px,
                room.player.y + room.player.h,
                2,
                '#FBF8F0',
                48,
                2
              );
            }
          } else if (ev === 'land') {
            if (!reducedMotion) {
              renderer.spawnBurst(
                px,
                room.player.y + room.player.h,
                5,
                jumpFxColor,
                58,
                3
              );
              renderer.spawnBurst(
                px,
                room.player.y + room.player.h,
                2,
                '#FBF8F0',
                44,
                2
              );
            }
          } else if (ev === 'spike_spark') {
            for (const h of room.hazards) {
              if (
                h.state === 'ACTIVE' &&
                ((h.def.type === 'FOLLOWING_SPIKES' && (h.followDir ?? 0) !== 0) ||
                  (h.def.type === 'MOVING_SPIKES' && h.dashTriggered))
              ) {
                renderer.spawnBurst(
                  h.currentX + h.def.w * 0.5,
                  h.currentY + h.def.h - 1,
                  2,
                  '#F5C724',
                  42,
                  2
                );
              }
            }
          } else if (ev === 'crumble') {
            renderer.spawnBurst(
              px,
              room.player.y + room.player.h + 2,
              10,
              '#16100B',
              85,
              3
            );
            renderer.spawnBurst(
              px,
              room.player.y + room.player.h + 2,
              7,
              '#F5C724',
              70,
              2
            );
          } else if (ev === 'bounce' || ev === 'teleport') {
            renderer.spawnBurst(px, py, 10, '#FACC15', 95, 3);
          } else if (ev === 'door_appear' || ev === 'door_open') {
            renderer.spawnBurst(
              room.doorX + room.level.door.w / 2,
              room.doorY + room.level.door.h / 2,
              14,
              '#FACC15',
              110,
              3
            );
          } else if (ev === 'door_vanish') {
            renderer.spawnBurst(
              room.doorX + room.level.door.w / 2,
              room.doorY + room.level.door.h / 2,
              16,
              '#FFF4D9',
              120,
              3
            );
          } else if (ev === 'trap_activate' || ev === 'spike_emerge' || ev === 'crush_slam' || ev === 'trident_thrust') {
            renderer.spawnBurst(px, py + 8, 10, '#E53935', 90, 3);
          } else if (ev === 'blade_chase') {
            for (const h of room.hazards) {
              if (
                (h.def.type === 'CHASING_SAW_BLADE' || h.def.type === 'SAW_GEAR' || h.def.type === 'WALL_BLADE_EMERGE') &&
                (h.state === 'TELEGRAPHING' || h.state === 'ACTIVE' || h.dashTriggered)
              ) {
                const bx = h.currentX + h.def.w / 2;
                const by = h.currentY + h.def.h / 2;
                renderer.spawnBurst(bx, by, 14, '#FACC15', 135, 2);
                renderer.spawnBurst(bx, by, 8, '#E53935', 110, 3);
              }
            }
          } else if (ev === 'checkpoint') {
            renderer.spawnBurst(px, py, 16, '#F5C724', 120, 3);
            renderer.spawnBurst(px, py, 8, '#F7F3E8', 90, 2);
          } else if (ev === 'room_rotate' || ev === 'boss_phase') {
            renderer.spawnBurst(px, py, 16, '#E63946', 130, 3);
            renderer.spawnBurst(px, py, 10, '#F5C724', 110, 3);
          } else if (ev === 'player_death') {
            clearAllHeldInputs();
            renderer.spawnBurst(px, py, 18, '#E53935', 155, 3);
            renderer.spawnBurst(px, py, 14, '#23150C', 130, 4);
            renderer.spawnBurst(px, py, 8, '#FFF4D9', 120, 2);
          } else if (ev === 'level_complete') {
            renderer.spawnBurst(
              room.doorX + room.level.door.w / 2,
              room.doorY + room.level.door.h / 2,
              24,
              '#FACC15',
              150,
              4
            );
          }
        }

        const enteringDoorNow = room.doorEntryPhase !== '';
        if (enteringDoorNow && !prevEnteringDoor) {
          clearAllHeldInputs();
        }

        if (
          room.doorState !== prevDoorState ||
          room.realityState !== prevReality ||
          room.echoMode !== prevEcho ||
          room.doorSequenceIndex !== prevDoorSeqIdx ||
          enteringDoorNow !== prevEnteringDoor ||
          room.statusBanner !== prevBanner ||
          Boolean(room.activeCheckpoint) !== prevCheckpoint ||
          (room.bossState?.phase ?? 0) !== prevBossPhase ||
          Boolean(room.bossState?.active && !room.bossState.defeated) !== prevBossActive ||
          Math.floor(room.elapsedTime) !== prevSec
        ) {
          setHud(createHudSnapshot(room));
        }

        // Handle Trap Failure / Death Transition -> Crisp Auto-Restart at Checkpoint or Spawn
        if (result.levelFailedNow || (room.player.isDead && room.player.deathTimer <= 0)) {
          clearAllHeldInputs();
          const freshRoom = respawnFromDeathKeepingKeys(room);
          freshRoom.player.spawnGraceTimer = 0.25;
          roomStateRef.current = freshRoom;
          setHud(createHudSnapshot(freshRoom));
        }

        // Handle Level Completion: Levels 01-19 auto-advance like Godot GameRoomController; Level 20 opens Victory Finale
        if (result.levelCompletedNow) {
          const updatedSave = recordLevelCompletionPure(
            saveDataRef.current,
            room.level.id,
            room.completedAtMs ?? Math.round(room.elapsedTime * 1000),
            room.fragmentCollected
          );
          commitSaveToStorage(updatedSave);
          saveDataRef.current = updatedSave;
          setSaveData(updatedSave);

          const lvlIdx = VALID_LEVEL_IDS.indexOf(room.level.id);
          const nextId =
            lvlIdx >= 0 && lvlIdx + 1 < VALID_LEVEL_IDS.length
              ? VALID_LEVEL_IDS[lvlIdx + 1]
              : null;

          clearAllHeldInputs();

          if (nextId !== null) {
            clearTransitionTimers();
            const tAdvance = window.setTimeout(() => {
              loadAndStartLevel(nextId, 'playing', 1);
            }, 260);
            transitionTimersRef.current = [tAdvance];
          } else {
            const worldObj = getWorldById(room.level.worldId);
            setOutcomeMode('VICTORY');
            setLastClearSummary({
              levelId: room.level.id,
              levelNumber: room.level.number,
              levelTitle: room.level.title,
              worldNumber: worldObj.number,
              worldTitle: worldObj.title,
              clearTimeMs:
                room.completedAtMs ?? Math.round(room.elapsedTime * 1000),
              worldCompleted: getWorldProgressCount(
                updatedSave,
                room.level.worldId
              ),
              totalCompleted: updatedSave.completed_level_ids.length,
              nextLevelId: null,
              allWorldsCleared:
                updatedSave.completed_level_ids.length >= TOTAL_LEVELS,
              attemptCount: room.attemptCount,
            });
            setShellState('gameover');
          }
        }
        }
      } else if (currentShell === 'title') {
        room.elapsedTime += dt * 0.6;
        for (const plat of room.platforms) {
          if (plat.def.moveAxis && plat.def.moveRange && plat.def.moveSpeed) {
            const offset =
              Math.sin(room.elapsedTime * plat.def.moveSpeed) *
              plat.def.moveRange;
            if (plat.def.moveAxis === 'x') plat.currentX = plat.def.x + offset;
            else plat.currentY = plat.def.y + offset;
          }
        }
        renderer.updateParticles(dt);
      }

      const canvas = canvasRef.current;
      if (canvas && (currentShell === 'playing' || room.elapsedTime < 0.05)) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderer.renderRoom(
            ctx,
            room,
            saveDataRef.current.selected_character_id,
            saveDataRef.current.settings.reduced_motion
          );
        }
      }

      timerId = window.setTimeout(() => {
        rafId = requestAnimationFrame(loop);
      }, 24);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [clearAllHeldInputs, loadAndStartLevel]);

  const handleSelectCharacter = (charId: CharacterId) => {
    const updated = commitSaveToStorage({
      ...saveData,
      selected_character_id: charId,
    });
    setSaveData(updated);
  };

  const handleUpdateSettings = (newSettings: GameSettings) => {
    const updated = commitSaveToStorage({
      ...saveData,
      settings: newSettings,
    });
    saveDataRef.current = updated;
    setSaveData(updated);
  };

  const handleResetProgress = () => {
    const fresh = commitSaveToStorage(createDefaultSaveData());
    saveDataRef.current = fresh;
    setSaveData(fresh);
    setActiveModal('NONE');
    loadAndStartLevel(
      'level_001',
      shellState === 'playing' ? 'playing' : 'title',
      1,
      true
    );
  };

  const totalCompletedCount = saveData.completed_level_ids.length;
  const savedPadded = String(totalCompletedCount).padStart(2, '0');
  const touchControlsMap = saveData.settings.controls;
  const touchControlsVisible = saveData.settings.touch_controls_visible;
  const selectedCharacter = getCharacterById(saveData.selected_character_id);
  const previewLevel = getLevelById(currentLevelId);
  const hudLevelPadded = String(hud.levelNumber).padStart(2, '0');

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#16141A] select-none">
      {/* ====================================================================
          FULL-VIEWPORT 16:9 LANDSCAPE PIXEL-ART CANVAS
          ==================================================================== */}
      <div className="absolute inset-0 flex items-center justify-center bg-[#16141A]">
        <canvas
          ref={canvasRef}
          width={LOGICAL_WIDTH}
          height={LOGICAL_HEIGHT}
          data-testid="game-canvas"
          className="pixel-canvas h-full w-full max-w-[177.78vh] max-h-[56.25vw] object-contain border-x-[3px] border-[#16141A]"
        />
      </div>

      {/* ====================================================================
          BOOT / LOADING SCREEN (01_loading_level_devil)
          ==================================================================== */}
      {isBootLoading && (
        <VaultScreenFrame
          className="z-50 cursor-pointer"
          role="button"
          tabIndex={0}
          ariaLabel="Game Loading Screen — Tap to Start"
          onClick={completeBootLoading}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') completeBootLoading();
          }}
          bottomBar={
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between font-mono text-[10px] sm:text-xs font-extrabold tracking-[0.16em] text-[#FBF8F0]">
              <span>CALIBRATING VAULT ROOMS...</span>
              <span className="text-[#F4B829]">20 LEVELS</span>
            </div>
          }
        >
          <div className="flex flex-1 items-center justify-center">
            <BootLoadingContent progress={bootProgress} />
          </div>
        </VaultScreenFrame>
      )}

      {/* ====================================================================
          MAIN LOBBY — Level Devil Flat-Tactile Parchment + Crimson/Cream Buttons
          ==================================================================== */}
      {shellState === 'title' && (
        <VaultScreenFrame
          className="z-20"
          bottomBar={
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setActiveModal('PROGRESS')}
                aria-label={`Saved Progress ${totalCompletedCount} of ${TOTAL_LEVELS}`}
                className="flex flex-1 max-w-[420px] items-center gap-3 text-left hover:opacity-90 transition-opacity"
              >
                <span className="font-mono text-[11px] sm:text-xs font-extrabold tracking-wider text-[#FBF8F0] tabular-nums whitespace-nowrap">
                  SAVED: {savedPadded} / {TOTAL_LEVELS}
                </span>
                <SegmentedVaultProgress
                  filled={totalCompletedCount}
                  total={TOTAL_LEVELS}
                  className="flex-1"
                />
              </button>

              <span className="font-mono text-[11px] sm:text-xs font-extrabold tracking-[0.16em] text-[#F4B829] whitespace-nowrap">
                20 LEVELS
              </span>
            </div>
          }
        >
          {/* Balanced Two-Column Landscape Hero */}
          <div className="mx-auto my-auto flex w-full max-w-6xl flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 lg:gap-14 py-1">
            {/* Left Column: Fractured UNSTABLE Logo + Big PLAY Block + 3 Chunky Tiles (NO Exit button on Lobby) */}
            <div className="flex w-full max-w-[390px] sm:max-w-[370px] lg:max-w-[430px] [@media(max-height:460px)]:max-w-[340px] flex-col items-center">
              <UnstableLogoSvg />

              <nav
                aria-label="Main Menu"
                data-testid="lobby-vertical-nav"
                className="mt-4 [@media(max-height:500px)]:mt-2.5 [@media(max-height:420px)]:mt-2 flex w-full max-w-[370px] lg:max-w-[410px] [@media(max-height:460px)]:max-w-[330px] flex-col gap-3 [@media(max-height:500px)]:gap-2"
              >
                <button
                  type="button"
                  data-start="true"
                  onClick={handleStartFromTitle}
                  className="flex h-[60px] sm:h-[66px] lg:h-[74px] [@media(max-height:500px)]:h-[54px] [@media(max-height:420px)]:h-[48px] w-full items-center justify-center gap-3 rounded-xl border-[3px] border-[#16141A] bg-[#DF4A3E] font-display text-lg sm:text-xl lg:text-2xl [@media(max-height:460px)]:text-base font-bold tracking-[0.14em] text-[#FBF8F0] shadow-[0_6px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[3px] active:shadow-none transition-all whitespace-nowrap"
                >
                  <svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true">
                    <polygon points="2,1 15,9 2,17" />
                  </svg>
                  <span>PLAY</span>
                </button>

                <div
                  data-testid="lobby-secondary-tiles"
                  className="grid w-full grid-cols-3 gap-2.5 [@media(max-height:460px)]:gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
                    className="flex min-h-[72px] sm:min-h-[82px] lg:min-h-[88px] [@media(max-height:500px)]:min-h-[64px] [@media(max-height:420px)]:min-h-[58px] flex-col items-center justify-center gap-1.5 rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] px-2 py-2 font-display text-[11px] sm:text-xs lg:text-[13px] [@media(max-height:460px)]:text-[10px] font-bold tracking-[0.08em] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
                  >
                    <svg width="22" height="20" viewBox="0 0 16 14" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                      <rect x="1" y="1" width="14" height="12" rx="1" />
                      <path d="M5 1v12M11 1v12M1 7h14" />
                    </svg>
                    <span>LEVELS</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Runners and Characters"
                    onClick={() => setActiveModal('CHARACTER_SELECT')}
                    className="flex min-h-[72px] sm:min-h-[82px] lg:min-h-[88px] [@media(max-height:500px)]:min-h-[64px] [@media(max-height:420px)]:min-h-[58px] flex-col items-center justify-center gap-1.5 rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] px-2 py-2 font-display text-[11px] sm:text-xs lg:text-[13px] [@media(max-height:460px)]:text-[10px] font-bold tracking-[0.08em] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
                  >
                    <svg width="20" height="22" viewBox="0 0 14 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
                      <rect x="4" y="1" width="6" height="5" />
                      <rect x="2" y="7" width="10" height="5" />
                      <rect x="3" y="12" width="3" height="3" />
                      <rect x="8" y="12" width="3" height="3" />
                    </svg>
                    <span>RUNNERS</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModal('SETTINGS')}
                    className="flex min-h-[72px] sm:min-h-[82px] lg:min-h-[88px] [@media(max-height:500px)]:min-h-[64px] [@media(max-height:420px)]:min-h-[58px] flex-col items-center justify-center gap-1.5 rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] px-2 py-2 font-display text-[11px] sm:text-xs lg:text-[13px] [@media(max-height:460px)]:text-[10px] font-bold tracking-[0.08em] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
                  >
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.02 7.02 0 0 0-1.63-.94l-.36-2.54a.49.49 0 0 0-.49-.42h-3.84a.49.49 0 0 0-.49.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.4 1.05.71 1.63.94l.36 2.54c.04.24.25.42.49.42h3.84c.24 0 .45-.18.49-.42l.36-2.54c.58-.23 1.13-.54 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
                    </svg>
                    <span>SETTINGS</span>
                  </button>
                </div>
              </nav>
            </div>

            {/* Right Column: Level Devil Flat STAGE PREVIEW with Live Dash FX Trail */}
            <div className="flex w-full sm:w-auto flex-1 justify-center">
              <StagePreviewCard
                levelNumber={previewLevel.number}
                levelTitle={previewLevel.title}
                character={selectedCharacter}
                dashFxColor={saveData.settings.dash_fx_color}
                onStartPreview={handleStartFromTitle}
              />
            </div>
          </div>
        </VaultScreenFrame>
      )}

      {/* ====================================================================
          GAMEPLAY SCREEN — Minimal Level Devil HUD (ONLY Level & Pause; NO HUD Restart)
          ==================================================================== */}
      {shellState === 'playing' && (
        <div className="safe-area-hud pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
          {/* Top HUD: Deep Ink/Amber LEVEL XX Badge Left | Compact Warm Cream Square Pause Button Right */}
          <div className="relative flex items-center justify-between gap-3">
            <div className="pointer-events-auto flex items-center">
              <div
                data-testid="hud-level-number"
                className="rounded-lg border-[3px] border-[#16141A] bg-[#16141A] px-3 py-1 font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-[#F4B829] shadow-[0_4px_0_rgba(22,20,26,0.45)] tabular-nums whitespace-nowrap"
                aria-label={`Level ${hudLevelPadded}`}
              >
                LEVEL {hudLevelPadded}
              </div>
            </div>

            <div className="pointer-events-auto flex items-center">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Pause Game"
                title="Pause (P)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleTogglePause();
                }}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg border-[3px] border-[#16141A] bg-[#FBF8F0] text-[#16141A] shadow-[0_4px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              </button>
            </div>
          </div>

          {/* 1:1 Floating Gameplay Touch Controls HUD (Warm Cream Left/Right, Signal Crimson Jump, Signal Amber Active) */}
          {touchControlsVisible && !hud.isEnteringDoor && (() => {
            const resolvedTouch = resolveFloatingTouchLayout(
              touchControlsMap,
              viewportSize.width,
              viewportSize.height
            );
            const releasePointer = (pointerId: number) => {
              const prev = touchPointerMapRef.current.get(pointerId);
              if (prev === undefined) return;
              touchPointerMapRef.current.delete(pointerId);
              recomputeTouchHeld();
              if (prev === 'jump' && !touchHeldRef.current.jump) {
                edgeQueueRef.current.jumpReleased = true;
              }
            };

            return (
              <div
                data-testid="floating-touch-hud"
                className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
                onPointerMove={(e) => {
                  const tracked = touchPointerMapRef.current.get(e.pointerId);
                  if (tracked !== 'left' && tracked !== 'right') return;
                  const lr = resolvedTouch.left;
                  const rr = resolvedTouch.right;
                  const distL = Math.hypot(e.clientX - lr.centerX, e.clientY - lr.centerY);
                  const distR = Math.hypot(e.clientX - rr.centerX, e.clientY - rr.centerY);
                  const maxReach = Math.max(lr.width, rr.width) * 1.15;
                  if (Math.min(distL, distR) <= maxReach) {
                    const nextAction: TouchButtonId = distL <= distR ? 'left' : 'right';
                    if (nextAction !== tracked) {
                      touchPointerMapRef.current.set(e.pointerId, nextAction);
                      recomputeTouchHeld();
                    }
                  }
                }}
                onPointerUp={(e) => releasePointer(e.pointerId)}
                onPointerCancel={(e) => releasePointer(e.pointerId)}
                onLostPointerCapture={(e) => releasePointer(e.pointerId)}
              >
                {(['left', 'right', 'jump'] as const).map((btnId) => {
                  const cfg = touchControlsMap[btnId];
                  const rect = resolvedTouch[btnId];
                  const isPressed = pressedTouchBtns[btnId];
                  const label =
                    btnId === 'left'
                      ? 'Move Left'
                      : btnId === 'right'
                      ? 'Move Right'
                      : 'Jump';
                  const glyphSize = Math.max(
                    18,
                    Math.round(Math.min(rect.width, rect.height) * (btnId === 'jump' ? 0.46 : 0.44))
                  );

                  return (
                    <button
                      key={btnId}
                      type="button"
                      tabIndex={-1}
                      data-testid={`touch-btn-${btnId}`}
                      data-shape={cfg.shape}
                      data-pressed={isPressed ? 'true' : 'false'}
                      aria-label={label}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        try {
                          e.currentTarget.setPointerCapture?.(e.pointerId);
                        } catch {
                          // Ignore synthetic/unsupported pointer capture errors
                        }
                        touchPointerMapRef.current.set(e.pointerId, btnId);
                        recomputeTouchHeld();
                        if (btnId === 'jump') {
                          edgeQueueRef.current.jumpPressed = true;
                        }
                      }}
                      onPointerMove={(e) => {
                        const tracked = touchPointerMapRef.current.get(e.pointerId);
                        if (tracked !== 'left' && tracked !== 'right') return;
                        const lr = resolvedTouch.left;
                        const rr = resolvedTouch.right;
                        const distL = Math.hypot(e.clientX - lr.centerX, e.clientY - lr.centerY);
                        const distR = Math.hypot(e.clientX - rr.centerX, e.clientY - rr.centerY);
                        const maxReach = Math.max(lr.width, rr.width) * 1.15;
                        if (Math.min(distL, distR) <= maxReach) {
                          const nextAction: TouchButtonId = distL <= distR ? 'left' : 'right';
                          if (nextAction !== tracked) {
                            touchPointerMapRef.current.set(e.pointerId, nextAction);
                            recomputeTouchHeld();
                          }
                        }
                      }}
                      onPointerUp={(e) => {
                        try {
                          if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                            e.currentTarget.releasePointerCapture(e.pointerId);
                          }
                        } catch {
                          // Ignore
                        }
                        releasePointer(e.pointerId);
                      }}
                      onPointerCancel={(e) => releasePointer(e.pointerId)}
                      onLostPointerCapture={(e) => releasePointer(e.pointerId)}
                      style={{
                        position: 'absolute',
                        left: `${rect.x}px`,
                        top: `${rect.y}px`,
                        width: `${rect.width}px`,
                        height: `${rect.height}px`,
                        borderRadius: rect.borderRadius,
                        opacity: isPressed ? Math.min(0.98, Math.max(0.92, cfg.opacity + 0.14)) : cfg.opacity,
                        transform: isPressed ? 'scale(0.94)' : 'scale(1)',
                        touchAction: 'none',
                        boxShadow: isPressed
                          ? '0 2px 0 #16141A'
                          : '0 4px 0 #16141A',
                      }}
                      className={`pointer-events-auto flex items-center justify-center border-[3px] border-[#16141A] transition-transform duration-75 ${
                        isPressed
                          ? 'bg-[#F4B829] text-[#16141A]'
                          : btnId === 'jump'
                          ? 'bg-[#DF4A3E] text-[#FBF8F0]'
                          : 'bg-[#FBF8F0] text-[#16141A]'
                      }`}
                    >
                      <TouchButtonGlyph id={btnId} size={glyphSize} />
                    </button>
                  );
                })}
              </div>
            );
          })()}
        </div>
      )}

      {/* ====================================================================
          PAUSE MODAL — Wide RESUME + 2x2 Chunky Tiles + Safe 2-Tap EXIT GAME
          ==================================================================== */}
      {shellState === 'paused' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#16141A]/80 p-3 sm:p-4 select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Paused"
        >
          <div className="w-full max-w-[460px] [@media(max-height:460px)]:max-w-[430px] max-h-[94vh] overflow-y-auto rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-4 sm:p-5 [@media(max-height:460px)]:p-3 text-center shadow-[0_8px_0_#16141A]">
            <div className="rounded-lg border-2 border-[#16141A] bg-[#16141A] py-2 [@media(max-height:460px)]:py-1.5 px-3">
              <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-base font-bold tracking-[0.14em] text-[#FBF8F0]">
                PAUSED
              </h2>
              <p className="mt-0.5 font-mono text-[10px] sm:text-[11px] font-extrabold tracking-[0.14em] text-[#F4B829]">
                LEVEL {hudLevelPadded} · {hud.levelTitle.toUpperCase()}
              </p>
            </div>

            <div className="mt-3.5 [@media(max-height:460px)]:mt-2 flex flex-col gap-2.5 [@media(max-height:460px)]:gap-2">
              {/* Wide Chunky Hero RESUME */}
              <button
                type="button"
                onClick={handleTogglePause}
                className="flex h-[54px] sm:h-[58px] [@media(max-height:460px)]:h-[44px] w-full items-center justify-center gap-2.5 rounded-xl border-[3px] border-[#16141A] bg-[#DF4A3E] font-display text-sm sm:text-base font-bold tracking-[0.14em] text-[#FBF8F0] shadow-[0_5px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[2px] active:shadow-none transition-all"
              >
                <svg width="14" height="16" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true">
                  <polygon points="2,1 15,9 2,17" />
                </svg>
                <span>RESUME</span>
              </button>

              {/* 2x2 Grid of Chunky Icon-Above-Label Action Tiles */}
              <div
                data-testid="pause-action-grid"
                className="grid grid-cols-2 gap-2.5 [@media(max-height:460px)]:gap-2"
              >
                <button
                  type="button"
                  onClick={handleRestartRoom}
                  className="flex min-h-[66px] sm:min-h-[72px] [@media(max-height:460px)]:min-h-[50px] flex-col items-center justify-center gap-1.5 [@media(max-height:460px)]:gap-1 rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] px-2 py-2 font-display text-[11px] sm:text-xs font-bold tracking-[0.08em] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" aria-hidden="true">
                    <path d="M4 12a8 8 0 1 0 2.3-5.6" />
                    <path d="M4 4v5h5" />
                  </svg>
                  <span>RESTART</span>
                </button>

                <button
                  type="button"
                  data-testid="pause-edit-controls-btn"
                  onClick={() => {
                    clearAllHeldInputs();
                    setConfirmingPauseExit(false);
                    setTouchStudioReturnTo('PAUSE');
                    setActiveModal('TOUCH_STUDIO');
                  }}
                  className="flex min-h-[66px] sm:min-h-[72px] [@media(max-height:460px)]:min-h-[50px] flex-col items-center justify-center gap-1.5 [@media(max-height:460px)]:gap-1 rounded-xl border-[3px] border-[#16141A] bg-[#F4B829] px-2 py-2 font-display text-[11px] sm:text-xs font-bold tracking-[0.08em] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F9C94E] active:translate-y-[2px] active:shadow-none transition-all"
                >
                  <svg width="22" height="18" viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" aria-hidden="true">
                    <rect x="2" y="4" width="20" height="12" rx="3" />
                    <path d="M7 10h4M9 8v4" />
                    <circle cx="16.5" cy="10" r="1.5" fill="currentColor" />
                  </svg>
                  <span>EDIT CONTROLS</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setConfirmingPauseExit(false);
                    setActiveModal('SETTINGS');
                  }}
                  className="flex min-h-[66px] sm:min-h-[72px] [@media(max-height:460px)]:min-h-[50px] flex-col items-center justify-center gap-1.5 [@media(max-height:460px)]:gap-1 rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] px-2 py-2 font-display text-[11px] sm:text-xs font-bold tracking-[0.08em] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.02 7.02 0 0 0-1.63-.94l-.36-2.54a.49.49 0 0 0-.49-.42h-3.84a.49.49 0 0 0-.49.42l-.36 2.54c-.58.23-1.12.54-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.84a.5.5 0 0 0 .12.64l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32a.5.5 0 0 0 .6.22l2.39-.96c.5.4 1.05.71 1.63.94l.36 2.54c.04.24.25.42.49.42h3.84c.24 0 .45-.18.49-.42l.36-2.54c.58-.23 1.13-.54 1.63-.94l2.39.96a.5.5 0 0 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z" />
                  </svg>
                  <span>SETTINGS</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearAllHeldInputs();
                    setConfirmingPauseExit(false);
                    setShellState('title');
                  }}
                  className="flex min-h-[66px] sm:min-h-[72px] [@media(max-height:460px)]:min-h-[50px] flex-col items-center justify-center gap-1.5 [@media(max-height:460px)]:gap-1 rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] px-2 py-2 font-display text-[11px] sm:text-xs font-bold tracking-[0.08em] text-[#16141A] shadow-[0_5px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square" aria-hidden="true">
                    <path d="M3 11L12 3l9 8" />
                    <path d="M6 10v10h12V10" />
                  </svg>
                  <span>MAIN MENU</span>
                </button>
              </div>

              {/* Isolated Safe 2-Tap EXIT GAME Footer */}
              <div className="border-t-2 border-[#16141A] pt-2.5 [@media(max-height:460px)]:pt-2">
                {!confirmingPauseExit ? (
                  <button
                    type="button"
                    data-testid="pause-exit-btn"
                    onClick={() => setConfirmingPauseExit(true)}
                    className="flex h-[48px] [@media(max-height:460px)]:h-[40px] w-full items-center justify-center gap-2 rounded-xl border-[3px] border-[#16141A] bg-[#A82F25] font-display text-xs sm:text-sm font-bold tracking-[0.12em] text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#DF4A3E] active:translate-y-[2px] active:shadow-none transition-all"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" aria-hidden="true">
                      <path d="M10 4H4v16h6" />
                      <path d="M14 8l5 4-5 4" />
                      <path d="M9 12h10" />
                    </svg>
                    <span>EXIT GAME</span>
                  </button>
                ) : (
                  <div
                    data-testid="pause-confirm-exit-row"
                    className="grid grid-cols-2 gap-2.5 [@media(max-height:460px)]:gap-2"
                  >
                    <button
                      type="button"
                      data-testid="pause-confirm-exit-btn"
                      onClick={() => {
                        clearAllHeldInputs();
                        setConfirmingPauseExit(false);
                        setActiveModal('NONE');
                        setShellState('title');
                      }}
                      className="flex h-[48px] [@media(max-height:460px)]:h-[40px] items-center justify-center rounded-xl border-[3px] border-[#16141A] bg-[#DF4A3E] font-display text-xs sm:text-sm font-bold tracking-[0.08em] text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[2px] active:shadow-none transition-all"
                    >
                      CONFIRM EXIT
                    </button>
                    <button
                      type="button"
                      data-testid="pause-cancel-exit-btn"
                      onClick={() => setConfirmingPauseExit(false)}
                      className="flex h-[48px] [@media(max-height:460px)]:h-[40px] items-center justify-center rounded-xl border-[3px] border-[#16141A] bg-[#FBF8F0] font-display text-xs sm:text-sm font-bold tracking-[0.08em] text-[#16141A] shadow-[0_4px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[2px] active:shadow-none transition-all"
                    >
                      CANCEL
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          LEVEL CLEARED / GAME OVER MODAL (10_level_complete_level_devil)
          ==================================================================== */}
      {shellState === 'gameover' && lastClearSummary && (
        <div
          className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#16141A]/82 p-3 sm:p-4 select-none"
          role="dialog"
          aria-modal="true"
          aria-label={
            outcomeMode === 'DEFEAT' ? 'Trap Triggered' : 'Level Complete'
          }
        >
          {outcomeMode === 'DEFEAT' ? (
            <div className="flex w-full max-w-xs max-h-[92vh] overflow-y-auto flex-col items-center rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-5 [@media(max-height:460px)]:p-3.5 text-center shadow-[0_8px_0_#16141A]">
              <div className="w-full rounded-lg border-2 border-[#16141A] bg-[#DF4A3E] py-2">
                <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wider text-[#FBF8F0]">
                  TRAP TRIGGERED
                </h2>
              </div>
              <p className="mt-2.5 font-mono text-xs font-bold text-[#B4AC96]">
                {lastClearSummary.deathReason}
              </p>

              <div className="mt-5 [@media(max-height:460px)]:mt-3 flex w-full flex-col gap-2.5 [@media(max-height:460px)]:gap-1.5">
                <button
                  type="button"
                  data-start="true"
                  onClick={handleRestartRoom}
                  className="w-full rounded-lg border-[3px] border-[#16141A] bg-[#DF4A3E] py-3 [@media(max-height:460px)]:py-2 font-display text-sm font-bold tracking-wider text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#EC5B4F]"
                >
                  TRY AGAIN
                </button>

                <button
                  type="button"
                  onClick={() => setShellState('title')}
                  className="w-full rounded-lg border-[3px] border-[#16141A] bg-[#FBF8F0] py-3 [@media(max-height:460px)]:py-2 font-display text-xs sm:text-sm font-bold tracking-wider text-[#16141A] shadow-[0_4px_0_#16141A] hover:bg-[#F4B829]"
                >
                  MAIN MENU
                </button>
              </div>
            </div>
          ) : (
            <div className="flex w-full max-w-sm max-h-[92vh] overflow-y-auto flex-col items-center rounded-xl border-[3px] border-[#16141A] bg-[#232029] p-5 [@media(max-height:460px)]:p-3.5 text-center shadow-[0_8px_0_#16141A]">
              <div className="w-full rounded-lg border-2 border-[#16141A] bg-[#16141A] py-2 [@media(max-height:460px)]:py-1.5 px-3">
                <h2 className="font-display text-xl sm:text-2xl [@media(max-height:460px)]:text-lg font-bold tracking-wider text-[#F4B829]">
                  {lastClearSummary.nextLevelId
                    ? `LEVEL ${String(lastClearSummary.levelNumber).padStart(2, '0')} CLEARED`
                    : 'ALL 20 ROOMS CLEARED'}
                </h2>
                <p className="mt-0.5 font-mono text-[11px] font-extrabold tracking-[0.14em] text-[#B4AC96]">
                  {lastClearSummary.levelTitle.toUpperCase()} · {(lastClearSummary.clearTimeMs / 1000).toFixed(1)}S
                </p>
              </div>

              <div className="my-3.5 [@media(max-height:460px)]:my-2 flex items-center justify-center gap-3 text-[#F4B829]">
                {[0, 1, 2].map((i) => (
                  <svg
                    key={i}
                    width={i === 1 ? 34 : 26}
                    height={i === 1 ? 34 : 26}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    stroke="#16141A"
                    strokeWidth="2.4"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>

              <div className="flex w-full flex-col gap-2.5 [@media(max-height:460px)]:gap-1.5">
                {lastClearSummary.nextLevelId ? (
                  <button
                    type="button"
                    data-start="true"
                    onClick={() =>
                      loadAndStartLevel(
                        lastClearSummary.nextLevelId!,
                        'playing',
                        1
                      )
                    }
                    className="h-11 w-full rounded-lg border-[3px] border-[#16141A] bg-[#DF4A3E] font-display text-sm sm:text-base font-bold tracking-wider text-[#FBF8F0] shadow-[0_4px_0_#16141A] hover:bg-[#EC5B4F] active:translate-y-[2px] active:shadow-none transition-all"
                  >
                    NEXT ROOM ▶
                  </button>
                ) : (
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
                    className="h-11 w-full rounded-lg border-[3px] border-[#16141A] bg-[#F4B829] font-display text-sm font-bold tracking-wider text-[#16141A] shadow-[0_4px_0_#16141A] hover:bg-[#F9C94E]"
                  >
                    {lastClearSummary.levelNumber === 20
                      ? 'FINAL LIE CLEARED · ALL 20 COMPLETE!'
                      : 'ALL 20 LEVELS CONQUERED!'}
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      loadAndStartLevel(lastClearSummary.levelId, 'playing', 1)
                    }
                    className="h-10 rounded-lg border-[3px] border-[#16141A] bg-[#FBF8F0] font-display text-xs sm:text-sm font-bold tracking-wider text-[#16141A] shadow-[0_3px_0_#16141A] hover:bg-[#F4B829] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    REPLAY
                  </button>

                  <button
                    type="button"
                    onClick={() => setShellState('title')}
                    className="h-10 rounded-lg border-2 border-[#16141A] bg-[#2C2733] font-display text-xs sm:text-sm font-bold tracking-wider text-[#FBF8F0] shadow-[0_3px_0_#16141A] hover:bg-[#3A3442] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    MAIN MENU
                  </button>
                </div>
              </div>

              <div className="mt-3.5 [@media(max-height:460px)]:mt-2 flex w-full items-center gap-2.5 rounded-lg border-2 border-[#16141A] bg-[#16141A] px-3 py-1.5">
                <span className="font-mono text-[10px] font-black text-[#FBF8F0] tabular-nums whitespace-nowrap">
                  SAVED {String(lastClearSummary.totalCompleted).padStart(2, '0')} / {TOTAL_LEVELS}
                </span>
                <SegmentedVaultProgress
                  filled={lastClearSummary.totalCompleted}
                  total={TOTAL_LEVELS}
                  className="flex-1"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          SUB-MODALS (Level Map, Characters + Particle FX, Settings, Touch Studio, Progress, APK)
          ==================================================================== */}
      {(activeModal === 'WORLD_LEVEL_SELECT' || activeModal === 'WORLD_MAP') && (
        <WorldLevelSelectModal
          save={saveData}
          currentLevelId={currentLevelId}
          initialViewMode={activeModal === 'WORLD_MAP' ? 'MAP' : 'CARDS'}
          onSelectLevel={(lvlId) => loadAndStartLevel(lvlId, 'playing', 1)}
          onOpenProgress={() => setActiveModal('PROGRESS')}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {activeModal === 'CHARACTER_SELECT' && (
        <CharacterSelectModal
          save={saveData}
          settings={saveData.settings}
          worldNumber={hud.worldNumber}
          onSelectCharacter={handleSelectCharacter}
          onUpdateSettings={handleUpdateSettings}
          onPlay={() => {
            setActiveModal('NONE');
            handleStartFromTitle();
          }}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {activeModal === 'SETTINGS' && (
        <SettingsModal
          settings={saveData.settings}
          worldNumber={hud.worldNumber}
          apkStatus={apkDownloadState.status}
          apkProgress={apkDownloadState.progress}
          onUpdateSettings={handleUpdateSettings}
          onOpenTouchStudio={() => {
            setTouchStudioReturnTo('SETTINGS');
            setActiveModal('TOUCH_STUDIO');
          }}
          onDownloadApk={handleDownloadApk}
          onResetProgress={handleResetProgress}
          onOpenProgress={() => setActiveModal('PROGRESS')}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {activeModal === 'TOUCH_STUDIO' && (
        <TouchControlStudioModal
          settings={saveData.settings}
          onSave={(updated) => {
            handleUpdateSettings(updated);
            setActiveModal(touchStudioReturnTo === 'PAUSE' ? 'NONE' : 'SETTINGS');
          }}
          onClose={() =>
            setActiveModal(touchStudioReturnTo === 'PAUSE' ? 'NONE' : 'SETTINGS')
          }
        />
      )}

      {activeModal === 'PROGRESS' && (
        <ProgressDashboardModal
          save={saveData}
          worldNumber={hud.worldNumber}
          onSelectLevel={(lvlId) => loadAndStartLevel(lvlId, 'playing', 1)}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {activeModal === 'APK_DOWNLOAD' && (
        <ApkDownloadModal
          downloadState={apkDownloadState}
          onRetry={handleDownloadApk}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {/* ====================================================================
          SNAPPY SHUTTER WIPE TRANSITION (Level Devil Ink + Amber Badge)
          ==================================================================== */}
      {levelTransition && (
        <div
          data-testid="level-transition-overlay"
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
          <div className="grid h-full w-full grid-cols-6">
            {[0, 1, 2, 3, 4, 5].map((col) => {
              const fromTop = col % 2 === 0;
              const animClass =
                levelTransition.phase === 'closing'
                  ? fromTop
                    ? 'level-shutter-close-top'
                    : 'level-shutter-close-bottom'
                  : fromTop
                  ? 'level-shutter-open-top'
                  : 'level-shutter-open-bottom';
              return (
                <div
                  key={col}
                  className={`flex flex-col h-full w-full border-r-2 border-[#16141A] ${animClass}`}
                  style={{
                    backgroundColor: '#232029',
                    animationDelay: `${col * 14}ms`,
                  }}
                >
                  <div
                    className={`h-3 w-full ${fromTop ? 'mt-auto' : 'mb-auto'}`}
                    style={HAZARD_STRIPE_STYLE}
                  />
                </div>
              );
            })}
          </div>

          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className={`flex items-center gap-3 rounded-xl border-[3px] border-[#16141A] bg-[#F4B829] px-6 py-3 shadow-[0_6px_0_#16141A] ${
                levelTransition.phase === 'closing'
                  ? 'level-badge-in'
                  : 'level-badge-out'
              }`}
            >
              <svg
                width="20"
                height="24"
                viewBox="0 0 12 14"
                shapeRendering="crispEdges"
              >
                <rect x="0" y="0" width="12" height="14" fill="#16141A" />
                <rect x="2" y="2" width="8" height="12" fill="#F4B829" />
                <rect x="3" y="3" width="6" height="11" fill="#16141A" />
                <rect x="7" y="8" width="1.5" height="1.5" fill="#F4B829" />
              </svg>
              <span className="font-display text-2xl sm:text-3xl font-bold tracking-widest text-[#16141A] tabular-nums">
                {levelTransition.stageLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
