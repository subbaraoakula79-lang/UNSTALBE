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
  StagePreviewCard,
  UnstableLogoSvg,
} from './components/TitleArtwork';
import {
  getShapeGeometry,
  TouchButtonGlyph,
  TouchControlStudioModal,
} from './components/TouchControlStudioModal';
import {
  getCharacterById,
  getLevelById,
  getWorldById,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  WORLDS,
} from './game/levelsData';
import { getAmberBlueprintStyle, HAZARD_STRIPE_STYLE } from './game/theme';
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
  TOTAL_LEVELS,
  VALID_LEVEL_IDS,
} from './game/saveSystem';
import { soundEngine } from './game/soundEngine';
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
  const [outcomeMode, setOutcomeMode] = useState<'VICTORY' | 'DEFEAT'>(
    'VICTORY'
  );
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1024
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
    const onResize = () => setViewportWidth(window.innerWidth);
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

  // Sync document.body.dataset.state with shellState
  useEffect(() => {
    shellStateRef.current = shellState;
    if (typeof document !== 'undefined') {
      document.body.dataset.state = shellState;
    }
  }, [shellState]);

  // Sync audio volumes with settings
  useEffect(() => {
    saveDataRef.current = saveData;
    soundEngine.configure(
      saveData.settings.music_volume,
      saveData.settings.sfx_volume,
      saveData.settings.vibration_enabled
    );
  }, [saveData]);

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

  // Animated Boot Loading Screen progression (~1.5s smooth fill, then shutter wipe into Main Menu)
  useEffect(() => {
    if (!isBootLoading) return;
    const interval = window.setInterval(() => {
      setBootProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          completeBootLoading();
          return 100;
        }
        return Math.min(100, prev + 8);
      });
    }, 125);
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
      if (targetShell === 'playing') {
        soundEngine.playWorldChord(level.worldId);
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
      const stageIdx = ((level.number - 1) % LEVELS_PER_WORLD) + 1;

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
        stageLabel: `${world.number}-${stageIdx}`,
        accentColor: world.palette.tileBorder,
        bgColor: world.palette.bgTop,
      });

      const tMid = window.setTimeout(() => {
        commitLevelLoadImmediate(allowedId, targetShell, nextAttempt);
        setLevelTransition({
          phase: 'opening',
          stageLabel: `${world.number}-${stageIdx}`,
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
          setActiveModal('NONE');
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
        } else if (
          code === 'KeyQ' ||
          code === 'ShiftLeft' ||
          code === 'ShiftRight'
        ) {
          e.preventDefault();
          edgeQueueRef.current.realityFlipPressed = true;
        } else if (code === 'KeyE') {
          e.preventDefault();
          edgeQueueRef.current.echoPressed = true;
        } else if (code === 'KeyF') {
          e.preventDefault();
          edgeQueueRef.current.abilityPulsePressed = true;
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

        const result = stepRoomSimulation(
          room,
          dt,
          stepInput,
          saveDataRef.current.settings.reduced_motion
        );
        renderer.updateParticles(dt);

        // Trigger synchronized audio + pooled particle bursts
        for (const ev of result.events) {
          soundEngine.playEvent(ev);
          const px = room.player.x + room.player.w / 2;
          const py = room.player.y + room.player.h / 2;
          if (ev === 'jump') {
            renderer.spawnBurst(
              px,
              room.player.y + room.player.h,
              5,
              '#E2E8F0',
              55,
              2
            );
          } else if (ev === 'land') {
            renderer.spawnBurst(
              px,
              room.player.y + room.player.h,
              6,
              '#94A3B8',
              65,
              2
            );
          } else if (ev === 'crumble') {
            renderer.spawnBurst(
              px,
              room.player.y + room.player.h + 2,
              10,
              '#18120C',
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
            renderer.spawnBurst(px, py, 18, '#E53935', 155, 3);
            renderer.spawnBurst(px, py, 14, '#23150C', 130, 4);
            renderer.spawnBurst(px, py, 8, '#FFF4D9', 120, 2);
          } else if (ev === 'level_complete') {
            renderer.spawnBurst(
              room.doorX + room.level.door.w / 2,
              room.doorY + room.level.door.h / 2,
              28,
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
          const freshRoom = respawnFromDeathKeepingKeys(room);
          freshRoom.player.spawnGraceTimer = 0.25;
          edgeQueueRef.current.jumpPressed = false;
          edgeQueueRef.current.jumpReleased = false;
          roomStateRef.current = freshRoom;
          setHud(createHudSnapshot(freshRoom));
        }

        // Handle Level Completion Transition -> Screen 6 (DOOR CLEARED!)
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
            nextLevelId: nextId,
            allWorldsCleared:
              updatedSave.completed_level_ids.length >= TOTAL_LEVELS,
            attemptCount: room.attemptCount,
          });
          clearAllHeldInputs();
          setShellState('gameover');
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
  }, [clearAllHeldInputs]);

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
  const previewWorld = getWorldById(previewLevel.worldId);
  const previewStageIdx = ((previewLevel.number - 1) % LEVELS_PER_WORLD) + 1;
  const deathsCount = Math.max(0, hud.attemptCount - 1);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#18120C] select-none">
      {/* ====================================================================
          FULL-VIEWPORT 16:9 LANDSCAPE PIXEL-ART CANVAS
          ==================================================================== */}
      <div className="absolute inset-0 flex items-center justify-center bg-[#18120C]">
        <canvas
          ref={canvasRef}
          width={LOGICAL_WIDTH}
          height={LOGICAL_HEIGHT}
          data-testid="game-canvas"
          className="pixel-canvas h-full w-full max-w-[177.78vh] max-h-[56.25vw] object-contain"
        />
      </div>

      {/* ====================================================================
          BOOT / LOADING SCREEN (Warm Amber Blueprint Grid + Niko + Cracked Block)
          ==================================================================== */}
      {isBootLoading && (
        <div
          onClick={completeBootLoading}
          role="button"
          tabIndex={0}
          aria-label="Game Loading Screen — Tap to Start"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') completeBootLoading();
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden cursor-pointer select-none"
          style={getAmberBlueprintStyle(hud.worldNumber)}
        >
          {/* Top Espresso Architectural Trim */}
          <div className="flex h-10 w-full shrink-0 items-center justify-between border-b-[3px] border-[#0D0906] bg-[#18120C] px-4 sm:px-6 font-mono text-[11px] font-bold tracking-widest text-[#D49A42]">
            <span>LOADING PROTOCOL</span>
            <span>BUILD v1.0.4</span>
          </div>

          <BootLoadingContent progress={bootProgress} />

          {/* Bottom Espresso Architectural Trim */}
          <div className="flex h-10 w-full shrink-0 items-center justify-between border-t-[3px] border-[#0D0906] bg-[#18120C] px-4 sm:px-6 font-mono text-[11px] font-bold tracking-widest text-[#D49A42]">
            <span className="tabular-nums">
              SAVED: {savedPadded} / {TOTAL_LEVELS}
            </span>
            <span>4 WORLDS · {TOTAL_LEVELS} LEVELS</span>
          </div>
        </div>
      )}

      {/* ====================================================================
          MAIN MENU — Clean 2-Column Balanced Blueprint Architecture
          ==================================================================== */}
      {shellState === 'title' && (
        <div
          className="fixed inset-0 z-20 flex flex-col justify-between overflow-y-auto select-none"
          style={getAmberBlueprintStyle(hud.worldNumber)}
        >
          {/* Top Architectural Espresso & Hazard-Stripe Trim Bar */}
          <div className="relative flex h-8 [@media(max-height:540px)]:h-6 w-full shrink-0 items-center justify-end border-b-[3px] border-[#0D0906] bg-[#18120C] px-10 sm:px-14">
            <div
              className="pointer-events-none absolute left-0 top-0 h-full w-8 sm:w-12 border-r-2 border-[#0D0906]"
              style={HAZARD_STRIPE_STYLE}
            />
            <div
              className="pointer-events-none absolute right-0 top-0 h-full w-8 sm:w-12 border-l-2 border-[#0D0906]"
              style={HAZARD_STRIPE_STYLE}
            />
            <button
              type="button"
              onClick={handleDownloadApk}
              aria-label="Download UNSTABLE Android APK (47 MB)"
              className="font-mono text-[10px] font-black tracking-wider text-[#F5C724] hover:text-[#F7F3E8] transition-colors whitespace-nowrap"
            >
              {apkDownloadState.status === 'downloading'
                ? `↓ APK ${apkDownloadState.progress}%`
                : apkDownloadState.status === 'done'
                ? '↓ SAVE APK'
                : '↓ ANDROID APK'}
            </button>
          </div>

          {/* Balanced Two-Column Hero Content */}
          <div className="safe-area-shell mx-auto flex w-full max-w-5xl flex-1 flex-col md:flex-row items-center justify-center gap-8 [@media(max-height:540px)]:gap-5 lg:gap-12 py-4 [@media(max-height:540px)]:py-2">
            {/* Left Column: Logo + 4 Uniform 16px-Spaced Buttons */}
            <div className="flex w-full max-w-[360px] [@media(max-height:540px)]:max-w-[270px] flex-col items-start">
              <UnstableLogoSvg />

              <nav
                aria-label="Main Menu"
                className="mt-6 [@media(max-height:540px)]:mt-2.5 flex w-full flex-col gap-4 [@media(max-height:540px)]:gap-2"
              >
                <button
                  type="button"
                  data-start="true"
                  onClick={handleStartFromTitle}
                  className="flex h-14 [@media(max-height:540px)]:h-10 w-full items-center justify-center gap-3 rounded-xl border-[3px] border-[#18120C] bg-[#F5C724] font-display text-lg [@media(max-height:540px)]:text-sm font-black tracking-wider text-[#18120C] shadow-[0_5px_0_#18120C] [@media(max-height:540px)]:shadow-[0_3px_0_#18120C] hover:bg-[#FDE047] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
                >
                  <svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true">
                    <polygon points="2,1 15,9 2,17" />
                  </svg>
                  <span>PLAY</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
                  className="flex h-14 [@media(max-height:540px)]:h-10 w-full items-center justify-center gap-3 rounded-xl border-[3px] border-[#18120C] bg-[#18120C] font-display text-base [@media(max-height:540px)]:text-xs font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_5px_0_rgba(24,18,12,0.5)] [@media(max-height:540px)]:shadow-[0_3px_0_rgba(24,18,12,0.5)] hover:bg-[#241A11] hover:text-[#F5C724] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M9 4v16M15 4v16M3 10h18" />
                  </svg>
                  <span>LEVEL MAP</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal('CHARACTER_SELECT')}
                  className="flex h-14 [@media(max-height:540px)]:h-10 w-full items-center justify-center gap-3 rounded-xl border-[3px] border-[#18120C] bg-[#18120C] font-display text-base [@media(max-height:540px)]:text-xs font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_5px_0_rgba(24,18,12,0.5)] [@media(max-height:540px)]:shadow-[0_3px_0_rgba(24,18,12,0.5)] hover:bg-[#241A11] hover:text-[#F5C724] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <rect x="8" y="3" width="8" height="7" rx="1" />
                    <rect x="6" y="11" width="12" height="7" rx="1" />
                    <rect x="7" y="18" width="3.5" height="4" />
                    <rect x="13.5" y="18" width="3.5" height="4" />
                  </svg>
                  <span>CHARACTERS</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal('SETTINGS')}
                  className="flex h-14 [@media(max-height:540px)]:h-10 w-full items-center justify-center gap-3 rounded-xl border-[3px] border-[#18120C] bg-[#18120C] font-display text-base [@media(max-height:540px)]:text-xs font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_5px_0_rgba(24,18,12,0.5)] [@media(max-height:540px)]:shadow-[0_3px_0_rgba(24,18,12,0.5)] hover:bg-[#241A11] hover:text-[#F5C724] active:translate-y-[2px] active:shadow-none transition-all whitespace-nowrap"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                  </svg>
                  <span>SETTINGS</span>
                </button>
              </nav>
            </div>

            {/* Right Column: Framed Live Stage Preview Card */}
            <div className="flex w-full max-w-[460px] [@media(max-height:540px)]:max-w-[330px] justify-center">
              <StagePreviewCard
                worldNumber={previewWorld.number}
                stageNumber={previewStageIdx}
                worldTitle={previewWorld.title}
                character={selectedCharacter}
                onStartPreview={handleStartFromTitle}
              />
            </div>
          </div>

          {/* Bottom Progress Bar Strip (Symmetrically Centered) */}
          <footer className="relative flex min-h-[46px] [@media(max-height:540px)]:min-h-[34px] w-full shrink-0 items-center justify-between gap-4 border-t-[3px] border-[#0D0906] bg-[#18120C] px-10 sm:px-14 py-2 [@media(max-height:540px)]:py-1">
            <div
              className="pointer-events-none absolute left-0 top-0 h-full w-8 sm:w-12 border-r-2 border-[#0D0906]"
              style={HAZARD_STRIPE_STYLE}
            />
            <div
              className="pointer-events-none absolute right-0 top-0 h-full w-8 sm:w-12 border-l-2 border-[#0D0906]"
              style={HAZARD_STRIPE_STYLE}
            />

            <button
              type="button"
              onClick={() => setActiveModal('PROGRESS')}
              aria-label={`Saved Progress ${totalCompletedCount} of ${TOTAL_LEVELS}`}
              className="flex flex-1 items-center justify-between gap-3 sm:gap-5 text-left min-w-0"
            >
              <span className="font-mono text-[11px] sm:text-xs font-black tracking-wider text-[#F7F3E8] tabular-nums whitespace-nowrap">
                SAVED: {savedPadded} / {TOTAL_LEVELS}
              </span>
              <div
                className="mx-auto grid flex-1 max-w-[140px] sm:max-w-md gap-px sm:gap-0.5 rounded border border-[#4D3B29] bg-[#241A11] p-1"
                style={{ gridTemplateColumns: 'repeat(20, minmax(0, 1fr))' }}
              >
                {Array.from({ length: 20 }).map((_, seg) => {
                  const filled = totalCompletedCount >= seg + 1;
                  return (
                    <div
                      key={seg}
                      className="h-2 sm:h-2.5"
                      style={{
                        backgroundColor: filled ? '#F5C724' : '#352619',
                      }}
                    />
                  );
                })}
              </div>
              <span className="font-mono text-[10px] sm:text-xs font-bold tracking-wider text-[#D49A42] whitespace-nowrap">
                4 WORLDS · {TOTAL_LEVELS} STAGES
              </span>
            </button>
          </footer>
        </div>
      )}

      {/* ====================================================================
          GAMEPLAY SCREEN — Minimalist HUD + Ergonomic Tactile Touch Controls
          ==================================================================== */}
      {shellState === 'playing' && (
        <div className="safe-area-hud pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
          {/* Top HUD: Compact W1 - LVL 1 + Deaths Pill Left | Two Circular Controls Right */}
          <div className="relative flex items-center justify-between gap-3">
            <div className="pointer-events-auto flex items-center">
              <div
                data-testid="hud-world-level"
                className="flex h-10 sm:h-11 items-center gap-3 rounded-xl border-2 border-[#4D3B29] bg-[#18120C]/92 px-3.5 font-mono text-xs sm:text-sm font-black text-[#F7F3E8] shadow-[0_3px_0_rgba(13,9,6,0.75)]"
                aria-label={`World ${hud.worldNumber} Level ${hud.worldStageIndex}`}
              >
                <span className="tracking-tight text-[#F5C724] tabular-nums whitespace-nowrap">
                  W{hud.worldNumber} - LVL {hud.worldStageIndex}
                </span>
                {hud.hasCheckpoint && (
                  <>
                    <span className="h-3.5 w-px bg-[#4D3B29]" aria-hidden="true" />
                    <span
                      data-testid="hud-checkpoint-badge"
                      className="font-mono text-[10px] font-black text-[#22C55E]"
                    >
                      CP
                    </span>
                  </>
                )}
                <span className="h-3.5 w-px bg-[#4D3B29]" aria-hidden="true" />
                <span
                  data-testid="hud-death-counter"
                  className="flex items-center gap-1.5 text-[#F7F3E8] tabular-nums whitespace-nowrap"
                  aria-label={`Deaths ${deathsCount}`}
                >
                  <svg width="13" height="13" viewBox="0 0 16 16" fill="#E63946" aria-hidden="true">
                    <path d="M8 1.5C4.5 1.5 2 4 2 7.2c0 1.9.9 3.5 2.3 4.5V14h2.2v-1.5h1V14h1v-1.5h1V14h2.2v-2.3c1.4-1 2.3-2.6 2.3-4.5C14 4 11.5 1.5 8 1.5zM5.6 8.6a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6zm4.8 0a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6z" />
                  </svg>
                  <span>{deathsCount}</span>
                </span>
              </div>

              {hud.bossActive && (
                <div
                  data-testid="hud-boss-bar"
                  className="ml-3 hidden sm:flex items-center gap-2 rounded-xl border-2 border-[#E63946] bg-[#18120C]/92 px-3 py-1 font-mono text-[11px] font-black text-[#F7F3E8]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#E63946]" />
                  <span className="text-[#F5C724]">{hud.bossLabel || hud.bossName}</span>
                  <span className="text-[#D6C8B0] tabular-nums">
                    {hud.bossPhase}/{hud.bossMaxPhases}
                  </span>
                </div>
              )}
            </div>

            {/* Two Well-Spaced Circular Controls: QUICK RESTART & PAUSE */}
            <div className="pointer-events-auto flex items-center gap-3">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Reset Level"
                title="Quick Restart (R)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleRestartRoom();
                }}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 border-[#4D3B29] bg-[#18120C]/92 text-[#F7F3E8] shadow-[0_3px_0_rgba(13,9,6,0.75)] hover:border-[#F5C724] hover:text-[#F5C724] active:scale-95 transition-all"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Pause Game"
                title="Pause (P)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleTogglePause();
                }}
                className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full border-2 border-[#4D3B29] bg-[#18120C]/92 text-[#F7F3E8] shadow-[0_3px_0_rgba(13,9,6,0.75)] hover:border-[#F5C724] hover:text-[#F5C724] active:scale-95 transition-all"
              >
                <svg
                  width="17"
                  height="17"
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

          {/* Ergonomic Multitouch Pads (safe-area clamped & instant press glow/scale) */}
          {touchControlsVisible && !hud.isEnteringDoor && (
            <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
              {(['left', 'right', 'jump'] as const).map((btnId) => {
                const cfg = touchControlsMap[btnId];
                const geom = getShapeGeometry(btnId, cfg, 60);
                const isPressed = pressedTouchBtns[btnId];
                const label =
                  btnId === 'left'
                    ? 'Move Left'
                    : btnId === 'right'
                    ? 'Move Right'
                    : 'Jump';

                // Ensure safe-area margin and non-overlapping thumb gap even on narrow 390px viewports
                const minMarginPx = Math.round(geom.width * 0.5 + 16);
                let centerX = cfg.pos[0] * viewportWidth;
                if (btnId === 'left') {
                  centerX = Math.max(minMarginPx, centerX);
                } else if (btnId === 'right') {
                  const leftCenter = Math.max(
                    minMarginPx,
                    touchControlsMap.left.pos[0] * viewportWidth
                  );
                  if (touchControlsMap.left.pos[0] < touchControlsMap.right.pos[0]) {
                    centerX = Math.max(centerX, leftCenter + geom.width + 16);
                  }
                } else if (btnId === 'jump' && touchControlsMap.jump.pos[0] > 0.5) {
                  centerX = Math.min(viewportWidth - minMarginPx, centerX);
                }
                const leftPct = (centerX / Math.max(1, viewportWidth)) * 100;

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
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      touchPointerMapRef.current.set(e.pointerId, btnId);
                      recomputeTouchHeld();
                      if (btnId === 'jump') {
                        edgeQueueRef.current.jumpPressed = true;
                      }
                    }}
                    onPointerUp={(e) => {
                      const prev = touchPointerMapRef.current.get(e.pointerId);
                      touchPointerMapRef.current.delete(e.pointerId);
                      recomputeTouchHeld();
                      if (prev === 'jump' && !touchHeldRef.current.jump) {
                        edgeQueueRef.current.jumpReleased = true;
                      }
                    }}
                    onPointerCancel={(e) => {
                      const prev = touchPointerMapRef.current.get(e.pointerId);
                      touchPointerMapRef.current.delete(e.pointerId);
                      recomputeTouchHeld();
                      if (prev === 'jump' && !touchHeldRef.current.jump) {
                        edgeQueueRef.current.jumpReleased = true;
                      }
                    }}
                    style={{
                      position: 'absolute',
                      left: `${leftPct}%`,
                      top: `${cfg.pos[1] * 100}%`,
                      width: `${geom.width}px`,
                      height: `${geom.height}px`,
                      borderRadius: geom.borderRadius,
                      opacity: isPressed ? 1 : cfg.opacity,
                      transform: isPressed
                        ? 'translate(-50%, -50%) scale(0.92)'
                        : 'translate(-50%, -50%) scale(1)',
                      touchAction: 'none',
                    }}
                    className={`pointer-events-auto flex items-center justify-center border-[3px] transition-all duration-75 ${
                      isPressed
                        ? 'border-[#18120C] bg-[#F5C724] text-[#18120C] ring-4 ring-[#F5C724]/45 shadow-none'
                        : btnId === 'jump'
                        ? 'border-[#F5C724]/85 bg-[#18120C]/88 text-[#F5C724] shadow-[0_4px_0_rgba(13,9,6,0.85)]'
                        : 'border-[#4D3B29] bg-[#18120C]/88 text-[#F7F3E8] shadow-[0_4px_0_rgba(13,9,6,0.85)]'
                    }`}
                  >
                    <TouchButtonGlyph
                      id={btnId}
                      size={Math.round((btnId === 'jump' ? 26 : 22) * cfg.scale)}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          PAUSE MODAL (Clean, Uncluttered Mobile Dialog)
          ==================================================================== */}
      {shellState === 'paused' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#18120C]/80 p-4 select-none"
          role="dialog"
          aria-modal="true"
          aria-label="Paused"
        >
          <div className="w-full max-w-xs rounded-2xl border-[3px] border-[#18120C] bg-[#D49A42] p-5 text-center shadow-[0_10px_0_#0D0906]">
            <div className="rounded-lg border-2 border-[#18120C] bg-[#18120C] py-2">
              <h2 className="font-display text-2xl font-black tracking-widest text-[#F7F3E8]">
                PAUSED
              </h2>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleTogglePause}
                className="w-full rounded-xl border-[3px] border-[#18120C] bg-[#F5C724] py-3 font-display text-sm font-black tracking-wider text-[#18120C] shadow-[0_4px_0_#18120C] hover:bg-[#FDE047] active:translate-y-[2px] active:shadow-none transition-all"
              >
                RESUME
              </button>

              <button
                type="button"
                onClick={handleRestartRoom}
                className="w-full rounded-xl border-2 border-[#18120C] bg-[#18120C] py-3 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_3px_0_rgba(13,9,6,0.5)] hover:text-[#F5C724] active:translate-y-[1px] active:shadow-none transition-all"
              >
                RESTART STAGE
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('SETTINGS')}
                className="w-full rounded-xl border-2 border-[#18120C] bg-[#18120C] py-3 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#F5C724] shadow-[0_3px_0_rgba(13,9,6,0.5)] hover:bg-[#241A11] active:translate-y-[1px] active:shadow-none transition-all"
              >
                SETTINGS
              </button>

              <button
                type="button"
                onClick={() => {
                  clearAllHeldInputs();
                  setShellState('title');
                }}
                className="w-full rounded-xl border-2 border-[#18120C] bg-[#241A11] py-3 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_3px_0_rgba(13,9,6,0.5)] hover:text-[#F5C724] active:translate-y-[1px] active:shadow-none transition-all"
              >
                MAIN MENU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          STAGE CLEARED MODAL
          ==================================================================== */}
      {shellState === 'gameover' && lastClearSummary && (
        <div
          className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[#18120C]/85 p-4 select-none"
          role="dialog"
          aria-modal="true"
          aria-label={
            outcomeMode === 'DEFEAT' ? 'Trap Triggered' : 'Level Complete'
          }
        >
          {outcomeMode === 'DEFEAT' ? (
            <div className="flex w-full max-w-xs flex-col items-center rounded-2xl border-[3px] border-[#18120C] bg-[#D49A42] p-5 text-center shadow-[0_10px_0_#0D0906]">
              <div className="w-full rounded-lg border-2 border-[#18120C] bg-[#9B1C26] py-2">
                <h2 className="font-display text-xl sm:text-2xl font-black tracking-wider text-[#F7F3E8]">
                  TRAP TRIGGERED!
                </h2>
              </div>
              <p className="mt-2 font-mono text-xs font-extrabold text-[#18120C]">
                {lastClearSummary.deathReason}
              </p>

              <div className="mt-5 flex w-full flex-col gap-3">
                <button
                  type="button"
                  data-start="true"
                  onClick={handleRestartRoom}
                  className="w-full rounded-xl border-[3px] border-[#18120C] bg-[#F5C724] py-3 font-display text-sm font-black tracking-wider text-[#18120C] shadow-[0_4px_0_#18120C] hover:bg-[#FDE047]"
                >
                  TRY AGAIN
                </button>

                <button
                  type="button"
                  onClick={() => setShellState('title')}
                  className="w-full rounded-xl border-2 border-[#18120C] bg-[#18120C] py-3 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#F7F3E8]"
                >
                  MAIN MENU
                </button>
              </div>
            </div>
          ) : (
            <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border-[3px] border-[#18120C] bg-[#D49A42] p-6 text-center shadow-[0_10px_0_#0D0906]">
              <div className="w-full rounded-xl border-2 border-[#18120C] bg-[#18120C] py-2.5">
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wider text-[#F5C724]">
                  STAGE CLEARED!
                </h2>
              </div>

              <div className="my-4 flex items-center justify-center gap-3 text-[#F5C724]">
                {[0, 1, 2].map((i) => (
                  <svg
                    key={i}
                    width={i === 1 ? 42 : 34}
                    height={i === 1 ? 42 : 34}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    stroke="#18120C"
                    strokeWidth="2"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>

              <div className="flex w-full flex-col gap-3">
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
                    className="h-14 w-full rounded-xl border-[3px] border-[#18120C] bg-[#F5C724] font-display text-base font-black tracking-wider text-[#18120C] shadow-[0_4px_0_#18120C] hover:bg-[#FDE047] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    NEXT STAGE ▶
                  </button>
                ) : (
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
                    className="h-14 w-full rounded-xl border-[3px] border-[#18120C] bg-[#22C55E] font-display text-sm font-black tracking-wider text-[#18120C] shadow-[0_4px_0_#18120C]"
                  >
                    {lastClearSummary.levelNumber === 20
                      ? 'CORE WARDEN DEFEATED · VICTORY!'
                      : 'ALL 20 LEVELS CONQUERED!'}
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      loadAndStartLevel(lastClearSummary.levelId, 'playing', 1)
                    }
                    className="h-11 rounded-xl border-2 border-[#18120C] bg-[#18120C] font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_3px_0_rgba(13,9,6,0.5)] hover:text-[#F5C724] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    REPLAY
                  </button>

                  <button
                    type="button"
                    onClick={() => setShellState('title')}
                    className="h-11 rounded-xl border-2 border-[#18120C] bg-[#241A11] font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#F7F3E8] shadow-[0_3px_0_rgba(13,9,6,0.5)] hover:text-[#F5C724] active:translate-y-[1px] active:shadow-none transition-all"
                  >
                    MAIN MENU
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-[#18120C] bg-[#18120C] px-3.5 py-1 font-mono text-[11px] font-extrabold text-[#F7F3E8] tabular-nums">
                SAVED: {String(lastClearSummary.totalCompleted).padStart(2, '0')} / {TOTAL_LEVELS}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          SUB-MODALS (Level Map, Characters, Settings, Touch Studio, Progress, APK)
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
          worldNumber={hud.worldNumber}
          onSelectCharacter={handleSelectCharacter}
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
          onOpenTouchStudio={() => setActiveModal('TOUCH_STUDIO')}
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
            setActiveModal('SETTINGS');
          }}
          onClose={() => setActiveModal('SETTINGS')}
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
          SNAPPY SHUTTER WIPE TRANSITION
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
                  className={`flex flex-col h-full w-full border-r-2 border-[#0D0906] ${animClass}`}
                  style={{
                    backgroundColor: '#18120C',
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
              className={`flex items-center gap-3 rounded-xl border-[3px] border-[#18120C] bg-[#F5C724] px-6 py-3 shadow-[0_6px_0_#0D0906] ${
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
                <rect x="0" y="0" width="12" height="14" fill="#18120C" />
                <rect x="2" y="2" width="8" height="12" fill="#F5C724" />
                <rect x="3" y="3" width="6" height="11" fill="#18120C" />
                <rect x="7" y="8" width="1.5" height="1.5" fill="#F5C724" />
              </svg>
              <span className="font-display text-2xl sm:text-3xl font-black tracking-widest text-[#18120C] tabular-nums">
                {levelTransition.stageLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
