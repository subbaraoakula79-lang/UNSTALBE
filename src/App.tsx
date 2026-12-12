/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActiveModalType,
  CharacterSelectModal,
  ProgressDashboardModal,
  SettingsModal,
  WorldLevelSelectModal,
} from './components/GameModals';
import {
  getLevelById,
  getWorldById,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  WORLDS,
} from './game/levelsData';
import {
  createRoomRuntimeState,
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
  activatedSymbols: number;
  requiredSymbols: number;
  statusBanner: string | null;
  elapsedSeconds: number;
  fragmentCollected: boolean;
  attemptCount: number;
  hasCheckpoint: boolean;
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
  const [exitNotice, setExitNotice] = useState<boolean>(false);
  const [apkDownloadState, setApkDownloadState] = useState<{
    status: 'idle' | 'downloading' | 'verifying' | 'done' | 'error';
    progress: number;
    message?: string;
  }>({ status: 'idle', progress: 0 });
  const [levelTransition, setLevelTransition] = useState<{
    phase: 'closing' | 'opening';
    stageLabel: string;
    accentColor: string;
    bgColor: string;
  } | null>(null);
  const transitionTimersRef = useRef<number[]>([]);

  const handleDownloadApk = useCallback(async () => {
    if (apkDownloadState.status === 'downloading' || apkDownloadState.status === 'verifying') {
      return;
    }
    try {
      setApkDownloadState({ status: 'downloading', progress: 0 });
      const manifestRes = await fetch('/downloads/apk-manifest.json', { cache: 'no-store' });
      if (!manifestRes.ok) {
        throw new Error(`Manifest HTTP ${manifestRes.status}`);
      }
      const manifestContentType = manifestRes.headers.get('content-type') || '';
      if (manifestContentType.includes('text/html')) {
        throw new Error('Manifest returned HTML instead of JSON');
      }
      const manifest = validateApkManifest(await manifestRes.json());
      const parts: ArrayBuffer[] = [];
      let receivedBytes = 0;

      const fetchChunkWithRetry = async (chunkIndex: number): Promise<ArrayBuffer> => {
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
            return await res.arrayBuffer();
          } catch (chunkErr) {
            lastErr = chunkErr instanceof Error ? chunkErr : new Error('Chunk fetch failed');
            if (attempt < 2) {
              await new Promise((resolve) => window.setTimeout(resolve, 350 * (attempt + 1)));
            }
          }
        }
        throw lastErr ?? new Error(`Chunk ${chunkIndex + 1}/${manifest.totalChunks} failed`);
      };

      for (let i = 0; i < manifest.totalChunks; i += 1) {
        const buf = await fetchChunkWithRetry(i);
        parts.push(buf);
        receivedBytes += buf.byteLength;
        setApkDownloadState({
          status: 'downloading',
          progress: computeDownloadProgress(receivedBytes, manifest.size),
        });
      }
      setApkDownloadState({ status: 'verifying', progress: 99 });
      if (receivedBytes !== manifest.size) {
        throw new Error(`Size mismatch: got ${receivedBytes}, expected ${manifest.size}`);
      }
      const apkBlob = new Blob(parts, { type: 'application/vnd.android.package-archive' });
      if (window.crypto && window.crypto.subtle) {
        const fullBuf = await apkBlob.arrayBuffer();
        const digestBuf = await window.crypto.subtle.digest('SHA-256', fullBuf);
        const actualHash = Array.from(new Uint8Array(digestBuf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (actualHash !== manifest.sha256) {
          throw new Error('SHA-256 verification failed');
        }
      }
      const blobUrl = URL.createObjectURL(apkBlob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = manifest.filename || 'UNSTABLE_Android.apk';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      setApkDownloadState({ status: 'done', progress: 100 });
      window.setTimeout(() => {
        setApkDownloadState((prev) => (prev.status === 'done' ? { status: 'idle', progress: 0 } : prev));
      }, 4000);
    } catch (err) {
      setApkDownloadState({
        status: 'error',
        progress: 0,
        message: err instanceof Error ? err.message : 'Download failed',
      });
    }
  }, [apkDownloadState.status]);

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
      activatedSymbols: st.activatedSymbols,
      requiredSymbols: st.requiredSymbols,
      statusBanner: st.statusBanner,
      elapsedSeconds: Math.floor(st.elapsedTime),
      fragmentCollected: st.fragmentCollected,
      attemptCount: st.attemptCount,
      hasCheckpoint: Boolean(st.activeCheckpoint),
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

  // Animated 10-Stage Boot Loading Screen progression
  useEffect(() => {
    if (!isBootLoading) return;
    const interval = window.setInterval(() => {
      setBootProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          setIsBootLoading(false);
          return 100;
        }
        return Math.min(100, prev + 18);
      });
    }, 140);
    return () => window.clearInterval(interval);
  }, [isBootLoading]);

  const clearAllHeldInputs = useCallback(() => {
    keysHeldRef.current.clear();
    touchHeldRef.current = { left: false, right: false, jump: false };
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
      }, 215);

      const tDone = window.setTimeout(() => {
        setLevelTransition(null);
      }, 475);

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
        if (shellStateRef.current === 'title') {
          setActiveModal('EXIT_CONFIRM');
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
        const prevSymbols = room.activatedSymbols;
        const prevBanner = room.statusBanner;
        const prevSec = Math.floor(room.elapsedTime);

        const result = stepRoomSimulation(room, dt, stepInput);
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
          } else if (ev === 'switch' || ev === 'switch_relocate') {
            renderer.spawnBurst(px, py, 12, '#C084FC', 95, 3);
          } else if (ev === 'reality_flip') {
            renderer.spawnBurst(px, py, 16, '#A855F7', 120, 3);
          } else if (ev === 'trap_activate') {
            renderer.spawnBurst(px, py + 10, 10, '#F43F5E', 85, 3);
          } else if (ev === 'blade_chase') {
            for (const h of room.hazards) {
              if (
                (h.def.type === 'CHASING_SAW_BLADE' || h.def.type === 'SAW_GEAR') &&
                (h.state === 'TELEGRAPHING' || h.dashTriggered)
              ) {
                const bx = h.currentX + h.def.w / 2;
                const by = h.currentY + h.def.h / 2;
                renderer.spawnBurst(bx, by, 14, '#FDE047', 135, 2);
                renderer.spawnBurst(bx, by, 8, '#FB923C', 110, 3);
              }
            }
          } else if (ev === 'player_death') {
            renderer.spawnBurst(px, py, 18, '#F43F5E', 155, 3);
            renderer.spawnBurst(px, py, 14, '#09090B', 130, 4);
            renderer.spawnBurst(px, py, 8, '#FDE047', 120, 2);
          } else if (ev === 'door_unlock') {
            renderer.spawnBurst(
              room.doorX + room.level.door.w / 2,
              room.doorY + room.level.door.h / 2,
              22,
              '#C084FC',
              130,
              3
            );
          } else if (ev === 'fragment') {
            renderer.spawnBurst(px, py, 14, '#E9D5FF', 110, 3);
          } else if (ev === 'level_complete') {
            renderer.spawnBurst(
              room.doorX + room.level.door.w / 2,
              room.doorY + room.level.door.h / 2,
              28,
              '#A855F7',
              150,
              4
            );
          }
        }

        if (
          room.doorState !== prevDoorState ||
          room.realityState !== prevReality ||
          room.echoMode !== prevEcho ||
          room.activatedSymbols !== prevSymbols ||
          room.statusBanner !== prevBanner ||
          Math.floor(room.elapsedTime) !== prevSec
        ) {
          setHud(createHudSnapshot(room));
        }

        // Handle Trap Failure / Death Transition -> Full Room Restart (resets keys to 0/2, traps, platforms & doors)
        if (result.levelFailedNow) {
          const nextAttempt = room.attemptCount + 1;
          const freshRoom = createRoomRuntimeState(room.level, nextAttempt);
          freshRoom.player.spawnGraceTimer = 0.25;
          edgeQueueRef.current.jumpPressed = false;
          edgeQueueRef.current.jumpReleased = false;
          roomStateRef.current = freshRoom;
          setHud(createHudSnapshot(freshRoom));
        }

        // Handle Level Completion Transition -> Screen 6 (LEVEL COMPLETE!)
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
            activatedSymbols: room.activatedSymbols,
            requiredSymbols: room.requiredSymbols,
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
  const controlScale = saveData.settings.control_scale;
  const swapControls = saveData.settings.swap_controls;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#0A0812] select-none">
      {/* ====================================================================
          FULL-VIEWPORT 16:9 LANDSCAPE PIXEL-ART CANVAS (Screen 4)
          ==================================================================== */}
      <div className="absolute inset-0 flex items-center justify-center bg-[#0A0812]">
        <canvas
          ref={canvasRef}
          width={LOGICAL_WIDTH}
          height={LOGICAL_HEIGHT}
          data-testid="game-canvas"
          className="pixel-canvas h-full w-full max-w-[177.78vh] max-h-[56.25vw] object-contain"
        />
      </div>

      {/* ====================================================================
          ANIMATED PIXEL-ART GAME LOADING SCREEN (Interactive Boot Diorama)
          ==================================================================== */}
      {isBootLoading && (
        <div
          onClick={() => setIsBootLoading(false)}
          role="button"
          tabIndex={0}
          aria-label="Game Loading Screen — Tap to Start"
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setIsBootLoading(false);
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden p-5 sm:p-8 cursor-pointer select-none"
          style={{
            backgroundColor: '#D89A4B',
            backgroundImage:
              'linear-gradient(rgba(36,20,11,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(36,20,11,0.08) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        >
          {/* Authentic Level Devil Solid Espresso Ceiling & Floor Framing */}
          <div className="pointer-events-none fixed inset-x-0 top-0 h-5 bg-[#24140B] border-b-[3px] border-[#140A05]" />
          <div className="pointer-events-none fixed inset-x-0 bottom-0 h-6 bg-[#24140B] border-t-[3px] border-[#140A05]" />

          <div className="relative z-10 mt-2 border-2 border-[#180C06] bg-[#24140B] px-3 py-1 font-mono text-[10px] sm:text-xs font-extrabold tracking-widest text-[#FFE6B8] shadow-[3px_3px_0_#180C06]">
            10 WORLDS · 100 DOORS · TRUST NOTHING
          </div>

          {/* Center Level Devil Chamber Diorama */}
          <div className="relative z-10 flex flex-col items-center gap-3 sm:gap-4">
            <h1
              className="font-display text-4xl sm:text-6xl font-black tracking-[0.14em] text-[#FFF7E6]"
              style={{
                textShadow: '4px 4px 0 #180C06, -2px -2px 0 #24140B',
              }}
            >
              UNSTABLE
            </h1>

            <div className="relative border-[3px] border-[#180C06] bg-[#24140B] p-3 sm:p-4 shadow-[6px_6px_0_#180C06]">
              <svg
                width="290"
                height="96"
                viewBox="0 0 145 48"
                shapeRendering="crispEdges"
                aria-hidden="true"
                className="block border-2 border-[#140A05]"
              >
                {/* Warm Level Devil Ochre Wall */}
                <rect x="0" y="0" width="145" height="48" fill="#D89A4B" />
                {/* Dark Espresso Ceiling & Trap Spikes */}
                <rect x="0" y="0" width="145" height="5" fill="#24140B" />
                <polygon points="54,5 57,11 60,5" fill="#DC2626" />
                <polygon points="61,5 64,11 67,5" fill="#DC2626" />

                {/* Left Start Ledge */}
                <rect x="0" y="34" width="32" height="14" fill="#24140B" />
                {/* Dropping Middle Floor Trap */}
                <rect
                  x="35"
                  y={bootProgress > 42 ? 41 : 34}
                  width="20"
                  height="14"
                  fill="#3B1D0E"
                  stroke="#180C06"
                  strokeWidth="1"
                />
                {/* Center Ledge + Switch */}
                <rect x="58" y="32" width="26" height="16" fill="#24140B" />
                <rect x="67" y="29" width="8" height="3" fill="#22C55E" />

                {/* Right Exit Floor + Peeking Crimson Saw Blade + Golden Level Devil Door */}
                <rect x="88" y="30" width="57" height="18" fill="#24140B" />
                {/* Spinning Cutting Blade Motif */}
                <circle cx="101" cy="30" r="5" fill="#CBD5E1" stroke="#180C06" strokeWidth="1" />
                <circle cx="101" cy="30" r="2" fill="#DC2626" />

                {/* Iconic Level Devil Golden Doorway */}
                <rect x="118" y="13" width="15" height="17" fill="#180C06" />
                <rect x="120" y="15" width="11" height="15" fill="#FACC15" />
                <rect x="122" y="17" width="7" height="13" fill="#24140B" />
                <rect x="127" y="22" width="1.5" height="2" fill="#FACC15" />

                {/* Dark Silhouette Runner Sprinting & Jumping */}
                <g
                  transform={`translate(${Math.min(
                    98,
                    Math.round((bootProgress / 100) * 90)
                  )}, ${bootProgress > 32 && bootProgress < 64 ? -8 : 0})`}
                >
                  <rect x="12" y="22" width="8" height="12" fill="#140A05" />
                  <rect x="14" y="24" width="2" height="2" fill="#FFF7E6" />
                  <rect x="17" y="24" width="2" height="2" fill="#FFF7E6" />
                </g>
              </svg>

              {/* Segmented 10-World Pixel Progress Bar */}
              <div className="mt-3 flex flex-col gap-1.5">
                <div className="grid grid-cols-10 gap-1">
                  {WORLDS.map((w, idx) => {
                    const active = bootProgress >= (idx + 1) * 10;
                    return (
                      <div
                        key={w.id}
                        className="h-2.5 border border-[#140A05] transition-all duration-100"
                        style={{
                          backgroundColor: active ? '#FACC15' : '#3B2314',
                        }}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between font-mono text-[10px] font-extrabold">
                  <span className="text-[#FFE6B8]">
                    ARMING TRAPS & CUTTING BLADES...
                  </span>
                  <span className="text-[#FACC15] tabular-nums">
                    {bootProgress}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 mb-3 border-2 border-[#180C06] bg-[#FACC15] px-5 py-1.5 font-display text-xs font-black tracking-wider text-[#180C06] shadow-[4px_4px_0_#180C06] animate-pulse">
            TAP ANYWHERE TO ENTER ➔
          </div>
        </div>
      )}

      {/* ====================================================================
          SCREEN 1 — MAIN MENU (Authentic Level Devil Warm Ochre & Espresso Chamber)
          ==================================================================== */}
      {shellState === 'title' && (
        <div
          className="fixed inset-0 z-20 flex flex-col items-center justify-between overflow-hidden p-4 sm:p-6 select-none"
          style={{
            backgroundColor: '#D89A4B',
            backgroundImage:
              'linear-gradient(rgba(36,20,11,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(36,20,11,0.08) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        >
          {/* Authentic Level Devil Stepped Espresso Room Framing (Ceiling, Floor, Side Pillars) */}
          <div className="pointer-events-none fixed inset-x-0 top-0 h-4 bg-[#24140B] border-b-[3px] border-[#140A05]" />
          <div className="pointer-events-none fixed inset-x-0 bottom-0 h-5 bg-[#24140B] border-t-[3px] border-[#140A05]" />
          <div className="pointer-events-none fixed inset-y-0 left-0 w-3 sm:w-5 bg-[#24140B] border-r-[3px] border-[#140A05]" />
          <div className="pointer-events-none fixed inset-y-0 right-0 w-3 sm:w-5 bg-[#24140B] border-l-[3px] border-[#140A05]" />

          {/* Decorative Stepped Espresso Floor Silhouette on Left & Right */}
          <div className="pointer-events-none fixed bottom-5 left-3 sm:left-5 h-10 w-16 sm:w-28 bg-[#24140B] border-t-[3px] border-r-[3px] border-[#140A05]" />
          <div className="pointer-events-none fixed bottom-5 right-3 sm:right-5 h-14 w-16 sm:w-28 bg-[#24140B] border-t-[3px] border-l-[3px] border-[#140A05]" />

          {/* Top Bar: Direct Android APK & Godot Project Downloads + Top-Right Exit Game Button */}
          <div className="relative z-10 flex w-full items-center justify-between gap-2 px-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadApk}
                disabled={apkDownloadState.status === 'downloading' || apkDownloadState.status === 'verifying'}
                aria-label="Download UNSTABLE Android APK (47 MB)"
                title={apkDownloadState.message || 'Download verified 47 MB signed UNSTABLE_Android.apk'}
                className="flex h-9 items-center gap-1.5 rounded-md border border-[#35D6E8] bg-[#35D6E8] px-3 font-mono text-xs font-extrabold text-[#101820] hover:bg-[#5BE0EF] active:opacity-90 disabled:opacity-90 transition-all"
              >
                <span>
                  {apkDownloadState.status === 'downloading'
                    ? `↓ DOWNLOADING ${apkDownloadState.progress}%`
                    : apkDownloadState.status === 'verifying'
                      ? '↓ VERIFYING SHA-256...'
                      : apkDownloadState.status === 'done'
                        ? '✓ SAVED APK (47 MB)'
                        : apkDownloadState.status === 'error'
                          ? 'RETRY APK DOWNLOAD'
                          : '↓ DOWNLOAD APK (47 MB)'}
                </span>
              </button>
              <a
                href="/downloads/UNSTABLE_Godot_Project_FIXED.zip"
                download="UNSTABLE_Godot_Project_FIXED.zip"
                aria-label="Download Godot 4.3 Project ZIP"
                className="hidden sm:flex h-9 items-center gap-1.5 border-2 border-[#180C06] bg-[#24140B] px-3 font-mono text-xs font-extrabold text-[#FACC15] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                <span>↓ GODOT ZIP</span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => setActiveModal('EXIT_CONFIRM')}
              aria-label="Exit Game"
              title="Exit Game"
              className="flex h-9 items-center gap-1.5 border-2 border-[#180C06] bg-[#24140B] px-3 font-mono text-xs font-extrabold text-[#FFE6B8] shadow-[3px_3px_0_#180C06] hover:bg-[#DC2626] hover:text-white active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                shapeRendering="crispEdges"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="7" height="2" />
                <rect x="2" y="4" width="2" height="8" />
                <rect x="2" y="12" width="7" height="2" />
                <rect x="7" y="7" width="6" height="2" />
                <rect x="11" y="5" width="2" height="2" />
                <rect x="11" y="9" width="2" height="2" />
              </svg>
              <span>EXIT</span>
            </button>
          </div>

          {/* Center Level Devil Title Showcase + Iconic Doorway Silhouette + Crisp Menu Buttons */}
          <div className="relative z-10 flex w-full max-w-2xl flex-col sm:flex-row items-center justify-center gap-4 sm:gap-10 px-4">
            {/* Left Column: Bold UNSTABLE Logo + Authentic Level Devil Doorway & Saw Vignette */}
            <div className="flex flex-col items-center">
              <h1
                className="font-display text-4xl sm:text-6xl font-black tracking-[0.12em] text-[#FFF7E6] leading-none"
                style={{
                  textShadow: '5px 5px 0 #180C06, -2px -2px 0 #24140B',
                }}
              >
                UNSTABLE
              </h1>
              <div className="mt-1.5 border-2 border-[#180C06] bg-[#24140B] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tracking-[0.18em] text-[#FACC15] shadow-[3px_3px_0_#180C06]">
                100 TRAP ROOMS · 10 WORLDS
              </div>

              {/* Authentic Level Devil Pixel Chamber Vignette (Doorway + Runner + Spikes + Saw) */}
              <div className="mt-3 border-[3px] border-[#180C06] bg-[#C48336] p-1.5 shadow-[5px_5px_0_#180C06]">
                <svg
                  width="184"
                  height="88"
                  viewBox="0 0 92 44"
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                  className="block"
                >
                  {/* Warm Ochre Inner Room */}
                  <rect x="0" y="0" width="92" height="44" fill="#E5A952" />
                  {/* Subtle brick lines */}
                  <rect x="0" y="12" width="92" height="1" fill="#D2923E" />
                  <rect x="0" y="24" width="92" height="1" fill="#D2923E" />
                  <rect x="24" y="0" width="1" height="12" fill="#D2923E" />
                  <rect x="64" y="12" width="1" height="12" fill="#D2923E" />

                  {/* Solid Espresso Stepped Floor */}
                  <rect x="0" y="34" width="38" height="10" fill="#24140B" />
                  <rect x="52" y="34" width="40" height="10" fill="#24140B" />
                  {/* Pit Warning Spikes */}
                  <polygon points="40,44 43,37 46,44" fill="#DC2626" />
                  <polygon points="46,44 49,37 52,44" fill="#DC2626" />

                  {/* Iconic Spinning Level Devil Saw Blade Peeking from Floor Slot */}
                  <circle cx="59" cy="34" r="5" fill="#E2E8F0" stroke="#180C06" strokeWidth="1" />
                  <circle cx="59" cy="34" r="2" fill="#DC2626" />

                  {/* Iconic Level Devil Golden Rectangular Doorway */}
                  <rect x="68" y="12" width="16" height="22" fill="#180C06" />
                  <rect x="70" y="14" width="12" height="20" fill="#FACC15" />
                  <rect x="72" y="16" width="8" height="18" fill="#24140B" />
                  <rect x="77" y="24" width="2" height="2" fill="#FACC15" />

                  {/* Dark Silhouette Runner Hero */}
                  <rect x="16" y="20" width="10" height="14" fill="#140A05" />
                  <rect x="19" y="23" width="2" height="3" fill="#FFF7E6" />
                  <rect x="23" y="23" width="2" height="3" fill="#FFF7E6" />
                </svg>
              </div>
            </div>

            {/* Right Column: 4 Crisp Flat Geometric Level Devil Menu Buttons */}
            <nav
              aria-label="Main Menu"
              className="flex w-56 sm:w-64 flex-col gap-2.5"
            >
              <button
                type="button"
                data-start="true"
                onClick={handleStartFromTitle}
                className="w-full border-[3px] border-[#180C06] bg-[#FACC15] py-2.5 sm:py-3 font-display text-base sm:text-lg font-black tracking-wider text-[#180C06] shadow-[4px_4px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                PLAY ({hud.worldNumber}-{hud.worldStageIndex})
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
                className="w-full border-[3px] border-[#180C06] bg-[#24140B] py-2.5 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#FFF7E6] shadow-[4px_4px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                ROAD MAP (100 DOORS)
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('CHARACTER_SELECT')}
                className="w-full border-[3px] border-[#180C06] bg-[#24140B] py-2.5 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#FFF7E6] shadow-[4px_4px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                CHARACTERS
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('SETTINGS')}
                className="w-full border-[3px] border-[#180C06] bg-[#24140B] py-2.5 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#FFF7E6] shadow-[4px_4px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                SETTINGS
              </button>
            </nav>
          </div>

          {/* Bottom Centered 10-World Door Progress Strip (Reset lives in Settings) */}
          <div className="relative z-10 mb-2 flex w-full items-center justify-center">
            <button
              type="button"
              onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
              aria-label={`Road Progress ${totalCompletedCount} of ${TOTAL_LEVELS}`}
              className="flex items-center gap-2.5 border-2 border-[#180C06] bg-[#24140B] px-3.5 py-1.5 font-mono text-xs sm:text-sm font-extrabold text-[#FFF7E6] shadow-[4px_4px_0_#180C06] hover:bg-[#3A2112] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
            >
              <span className="text-[#FACC15] tabular-nums">
                ★ {totalCompletedCount} / {TOTAL_LEVELS}
              </span>
              {/* Mini 10-World Rectangular Level Devil Door Nodes */}
              <span className="hidden sm:flex items-center">
                {WORLDS.map((w, idx) => {
                  const wNum = w.number;
                  const wId = w.id;
                  const wDone = getWorldProgressCount(saveData, wId);
                  const isActiveWorld = hud.worldNumber === wNum;
                  return (
                    <React.Fragment key={wId}>
                      {idx > 0 && (
                        <span
                          className={`inline-block h-0.5 w-1.5 ${
                            wDone > 0 ? 'bg-[#FACC15]' : 'bg-[#57351E]'
                          }`}
                        />
                      )}
                      <span
                        className={`inline-flex h-5 w-4 items-center justify-center border text-[9px] font-black ${
                          isActiveWorld
                            ? 'border-[#180C06] bg-[#FACC15] text-[#180C06]'
                            : wDone === LEVELS_PER_WORLD
                            ? 'border-[#22C55E] bg-[#14532D] text-[#86EFAC]'
                            : 'border-[#57351E] bg-[#3A2112] text-[#D8B48A]'
                        }`}
                      >
                        {wNum}
                      </span>
                    </React.Fragment>
                  );
                })}
              </span>
              <span className="text-[11px] text-[#FACC15]">DOORS ➔</span>
            </button>
          </div>
        </div>
      )}

      {/* ====================================================================
          SCREEN 4 — GAMEPLAY SCREEN (Ultra-Clean Level Devil HUD: No Top Level Bar)
          ==================================================================== */}
      {shellState === 'playing' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between px-3 py-2 sm:px-5 sm:py-2.5">
          {/* Ultra-Clean Top HUD: Compact Stage Tag Left + Pause & Exit Top-Right */}
          <div className="relative flex items-center justify-between gap-2">
            {/* Top-Left: Flat Geometric Level Devil Door Stamp + Compact Switch Counter */}
            <div className="pointer-events-auto flex items-center gap-2">
              <div
                className="flex items-center gap-1.5 border-2 border-[#180C06] bg-[#24140B]/92 px-2 py-0.5 font-mono text-xs sm:text-sm font-black text-[#FFF7E6] shadow-[3px_3px_0_#180C06]"
                aria-label={`Stage ${hud.worldNumber}-${hud.worldStageIndex}`}
              >
                <svg
                  width="11"
                  height="13"
                  viewBox="0 0 11 13"
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  <rect x="0" y="0" width="11" height="13" fill="#FACC15" />
                  <rect x="2" y="2" width="7" height="11" fill="#24140B" />
                  <rect x="6" y="6" width="2" height="2" fill="#FACC15" />
                </svg>
                <span className="tracking-tight tabular-nums whitespace-nowrap">
                  {hud.worldNumber}-{hud.worldStageIndex}
                </span>
              </div>

              <div
                aria-label={`Keys collected ${hud.activatedSymbols} of ${hud.requiredSymbols}`}
                className={`flex items-center gap-1.5 border-2 border-[#180C06] px-2 py-0.5 font-mono text-[11px] sm:text-xs font-black tabular-nums shadow-[3px_3px_0_#180C06] ${
                  hud.activatedSymbols >= hud.requiredSymbols
                    ? 'bg-[#15803D] text-[#FFF7E6]'
                    : 'bg-[#24140B]/92 text-[#FACC15]'
                }`}
              >
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 11 11"
                  shapeRendering="crispEdges"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <rect x="1" y="1" width="5" height="5" />
                  <rect x="2" y="2" width="3" height="3" fill="#180C06" />
                  <rect x="6" y="3" width="4" height="2" />
                  <rect x="8" y="5" width="2" height="2" />
                </svg>
                <span>
                  {hud.activatedSymbols}/{hud.requiredSymbols}
                </span>
              </div>
            </div>

            {/* Top-Right Corner: Flat Level Devil Pause (||) + Game Exit Button */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                tabIndex={-1}
                aria-label="Pause Game"
                title="Pause"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleTogglePause();
                }}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center border-2 border-[#180C06] bg-[#24140B]/92 text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                  fill="currentColor"
                >
                  <rect x="3" y="3" width="3" height="10" />
                  <rect x="10" y="3" width="3" height="10" />
                </svg>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Exit Game"
                title="Exit Game"
                onClick={(e) => {
                  e.currentTarget.blur();
                  clearAllHeldInputs();
                  setActiveModal('EXIT_CONFIRM');
                }}
                className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center border-2 border-[#180C06] bg-[#7F1D1D]/95 text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#DC2626] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                  fill="currentColor"
                >
                  <rect x="2" y="2" width="7" height="2" />
                  <rect x="2" y="4" width="2" height="8" />
                  <rect x="2" y="12" width="7" height="2" />
                  <rect x="7" y="7" width="6" height="2" />
                  <rect x="11" y="5" width="2" height="2" />
                  <rect x="11" y="9" width="2" height="2" />
                </svg>
              </button>
            </div>
          </div>

          {/* Bottom Android Landscape Level Devil Minimalist Geometric Touch Pads */}
          <div
            className={`flex items-end justify-between gap-4 pb-0.5 ${
              swapControls ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Bottom-Left: Crisp Flat Level Devil Left (<) & Right (>) Pads */}
            <div
              className="pointer-events-auto flex items-center gap-2.5 sm:gap-3.5"
              style={{
                transform: `scale(${controlScale})`,
                transformOrigin: swapControls ? 'bottom right' : 'bottom left',
              }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label="Move Left"
                onPointerDown={(e) => {
                  e.preventDefault();
                  touchHeldRef.current.left = true;
                }}
                onPointerUp={() => {
                  touchHeldRef.current.left = false;
                }}
                onPointerLeave={() => {
                  touchHeldRef.current.left = false;
                }}
                onPointerCancel={() => {
                  touchHeldRef.current.left = false;
                }}
                className="flex h-12 w-16 sm:h-14 sm:w-20 items-center justify-center border-2 border-[#180C06] bg-[#24140B]/78 text-[#FFE6B8] shadow-[3px_3px_0_rgba(24,12,6,0.9)] active:bg-[#FACC15] active:text-[#180C06] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-colors"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                  fill="currentColor"
                >
                  <rect x="8" y="3" width="2" height="2" />
                  <rect x="6" y="5" width="2" height="2" />
                  <rect x="4" y="7" width="3" height="2" />
                  <rect x="6" y="9" width="2" height="2" />
                  <rect x="8" y="11" width="2" height="2" />
                </svg>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Move Right"
                onPointerDown={(e) => {
                  e.preventDefault();
                  touchHeldRef.current.right = true;
                }}
                onPointerUp={() => {
                  touchHeldRef.current.right = false;
                }}
                onPointerLeave={() => {
                  touchHeldRef.current.right = false;
                }}
                onPointerCancel={() => {
                  touchHeldRef.current.right = false;
                }}
                className="flex h-12 w-16 sm:h-14 sm:w-20 items-center justify-center border-2 border-[#180C06] bg-[#24140B]/78 text-[#FFE6B8] shadow-[3px_3px_0_rgba(24,12,6,0.9)] active:bg-[#FACC15] active:text-[#180C06] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-colors"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                  fill="currentColor"
                >
                  <rect x="6" y="3" width="2" height="2" />
                  <rect x="8" y="5" width="2" height="2" />
                  <rect x="9" y="7" width="3" height="2" />
                  <rect x="8" y="9" width="2" height="2" />
                  <rect x="6" y="11" width="2" height="2" />
                </svg>
              </button>
            </div>

            {/* Bottom-Right: Crisp Flat Level Devil Jump (▲) & Quick Restart (↻) */}
            <div
              className="pointer-events-auto flex items-center gap-2.5 sm:gap-3"
              style={{
                transform: `scale(${controlScale})`,
                transformOrigin: swapControls ? 'bottom left' : 'bottom right',
              }}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-label="Jump"
                onPointerDown={(e) => {
                  e.preventDefault();
                  touchHeldRef.current.jump = true;
                  edgeQueueRef.current.jumpPressed = true;
                }}
                onPointerUp={() => {
                  touchHeldRef.current.jump = false;
                  edgeQueueRef.current.jumpReleased = true;
                }}
                onPointerLeave={() => {
                  if (touchHeldRef.current.jump) {
                    touchHeldRef.current.jump = false;
                    edgeQueueRef.current.jumpReleased = true;
                  }
                }}
                onPointerCancel={() => {
                  touchHeldRef.current.jump = false;
                  edgeQueueRef.current.jumpReleased = true;
                }}
                className="flex h-12 w-18 sm:h-14 sm:w-22 items-center justify-center border-2 border-[#180C06] bg-[#24140B]/78 text-[#FACC15] shadow-[3px_3px_0_rgba(24,12,6,0.9)] active:bg-[#FACC15] active:text-[#180C06] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-colors"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                  fill="currentColor"
                >
                  <rect x="7" y="3" width="2" height="2" />
                  <rect x="5" y="5" width="6" height="2" />
                  <rect x="3" y="7" width="10" height="2" />
                  <rect x="6" y="9" width="4" height="4" />
                </svg>
              </button>

              <button
                type="button"
                tabIndex={-1}
                aria-label="Reset Level"
                title="Reset Level (R)"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleRestartRoom();
                }}
                className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center border-2 border-[#180C06] bg-[#24140B]/78 text-[#FFE6B8] shadow-[3px_3px_0_rgba(24,12,6,0.9)] hover:text-[#FACC15] active:bg-[#FACC15] active:text-[#180C06] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-colors"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 16 16"
                  shapeRendering="crispEdges"
                  fill="currentColor"
                >
                  <rect x="4" y="4" width="6" height="2" />
                  <rect x="8" y="2" width="2" height="2" />
                  <rect x="10" y="4" width="2" height="2" />
                  <rect x="6" y="10" width="6" height="2" />
                  <rect x="6" y="12" width="2" height="2" />
                  <rect x="4" y="10" width="2" height="2" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SCREEN 5 — PAUSE MENU (Authentic Level Devil Flat Ochre & Espresso Panel)
          ==================================================================== */}
      {shellState === 'paused' && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center p-4 select-none"
          style={{ backgroundColor: 'rgba(20, 10, 5, 0.80)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Paused"
        >
          <div className="w-full max-w-xs border-[3px] border-[#180C06] bg-[#D89A4B] p-5 text-center shadow-[6px_6px_0_#180C06]">
            <div className="border-2 border-[#180C06] bg-[#24140B] py-2">
              <h2 className="font-display text-2xl font-black tracking-widest text-[#FFF7E6]">
                PAUSED
              </h2>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleTogglePause}
                className="w-full border-[3px] border-[#180C06] bg-[#FACC15] py-2.5 font-display text-sm font-black tracking-wider text-[#180C06] shadow-[4px_4px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                RESUME
              </button>

              <button
                type="button"
                onClick={handleRestartRoom}
                className="w-full border-2 border-[#180C06] bg-[#24140B] py-2.5 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                RESET LEVEL
              </button>

              <button
                type="button"
                onClick={() => {
                  clearAllHeldInputs();
                  setShellState('title');
                }}
                className="w-full border-2 border-[#180C06] bg-[#24140B] py-2.5 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                MAIN MENU
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('EXIT_CONFIRM')}
                className="w-full border-2 border-[#180C06] bg-[#7F1D1D] py-2.5 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#DC2626] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
              >
                EXIT GAME
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          SCREEN 6 — LEVEL COMPLETED / TRAP TRIGGERED (Level Devil Aesthetic)
          ==================================================================== */}
      {shellState === 'gameover' && lastClearSummary && (
        <div
          className="fixed inset-0 z-30 flex flex-col items-center justify-center p-4 select-none"
          style={{ backgroundColor: 'rgba(20, 10, 5, 0.88)' }}
          role="dialog"
          aria-modal="true"
          aria-label={
            outcomeMode === 'DEFEAT' ? 'Trap Triggered' : 'Level Complete'
          }
        >
          {outcomeMode === 'DEFEAT' ? (
            <div className="flex w-full max-w-xs flex-col items-center border-[3px] border-[#180C06] bg-[#D89A4B] p-5 text-center shadow-[6px_6px_0_#180C06]">
              <div className="w-full border-2 border-[#180C06] bg-[#7F1D1D] py-2">
                <h2 className="font-display text-xl sm:text-2xl font-black tracking-wider text-[#FFF7E6]">
                  TRAP TRIGGERED!
                </h2>
              </div>
              <p className="mt-2 font-mono text-xs font-extrabold text-[#24140B]">
                {lastClearSummary.deathReason}
              </p>

              <div className="mt-5 flex w-full flex-col gap-2.5">
                <button
                  type="button"
                  data-start="true"
                  onClick={handleRestartRoom}
                  className="w-full border-[3px] border-[#180C06] bg-[#FACC15] py-2.5 font-display text-sm font-black tracking-wider text-[#180C06] shadow-[4px_4px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
                >
                  TRY AGAIN
                </button>

                <button
                  type="button"
                  onClick={() => setShellState('title')}
                  className="w-full border-2 border-[#180C06] bg-[#24140B] py-2.5 font-display text-xs sm:text-sm font-extrabold tracking-wider text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112]"
                >
                  MAIN MENU
                </button>
              </div>
            </div>
          ) : (
            <div className="flex w-full max-w-sm flex-col items-center border-[3px] border-[#180C06] bg-[#D89A4B] p-5 text-center shadow-[6px_6px_0_#180C06]">
              <div className="w-full border-2 border-[#180C06] bg-[#24140B] py-2">
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-wider text-[#FACC15]">
                  DOOR CLEARED!
                </h2>
              </div>

              {/* 3 Sharp Pixel Stars */}
              <div className="my-3.5 flex items-center justify-center gap-3 text-[#FACC15]">
                {[0, 1, 2].map((i) => (
                  <svg
                    key={i}
                    width={i === 1 ? 42 : 36}
                    height={i === 1 ? 42 : 36}
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    stroke="#180C06"
                    strokeWidth="2"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                ))}
              </div>

              <div className="flex w-full flex-col gap-2.5">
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
                    className="w-full border-[3px] border-[#180C06] bg-[#FACC15] py-2.5 font-display text-sm font-black tracking-wider text-[#180C06] shadow-[4px_4px_0_#180C06] hover:bg-[#FEF08A] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition-all"
                  >
                    NEXT ROOM ➔
                  </button>
                ) : (
                  <button
                    type="button"
                    data-start="true"
                    onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
                    className="w-full border-[3px] border-[#180C06] bg-[#22C55E] py-2.5 font-display text-sm font-black tracking-wider text-[#180C06] shadow-[4px_4px_0_#180C06]"
                  >
                    ALL 100 DOORS CLEARED!
                  </button>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      loadAndStartLevel(lastClearSummary.levelId, 'playing', 1)
                    }
                    className="border-2 border-[#180C06] bg-[#24140B] py-2 font-display text-xs font-extrabold tracking-wider text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112] hover:text-[#FACC15]"
                  >
                    REPLAY
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModal('WORLD_LEVEL_SELECT')}
                    className="border-2 border-[#180C06] bg-[#24140B] py-2 font-display text-xs font-extrabold tracking-wider text-[#FACC15] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112]"
                  >
                    ROAD MAP
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShellState('title')}
                  className="w-full border-2 border-[#180C06] bg-[#24140B] py-2 font-display text-xs font-extrabold tracking-wider text-[#FFE6B8] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112]"
                >
                  MAIN MENU
                </button>
              </div>

              <div className="mt-3 border border-[#180C06] bg-[#24140B] px-3 py-1 font-mono text-[11px] font-extrabold text-[#FFE6B8] tabular-nums">
                PROGRESS: {lastClearSummary.totalCompleted} / {TOTAL_LEVELS} DOORS
              </div>
            </div>
          )}
        </div>
      )}

      {/* ====================================================================
          SUB-MODALS (Road Map, Characters, Settings, Progress & Exit Confirm)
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
          onSelectCharacter={handleSelectCharacter}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {activeModal === 'SETTINGS' && (
        <SettingsModal
          settings={saveData.settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onOpenProgress={() => setActiveModal('PROGRESS')}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {activeModal === 'PROGRESS' && (
        <ProgressDashboardModal
          save={saveData}
          onSelectLevel={(lvlId) => loadAndStartLevel(lvlId, 'playing', 1)}
          onClose={() => setActiveModal('NONE')}
        />
      )}

      {activeModal === 'EXIT_CONFIRM' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none"
          style={{ backgroundColor: 'rgba(20, 10, 5, 0.88)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Exit Game Confirmation"
        >
          <div className="w-full max-w-xs border-[3px] border-[#180C06] bg-[#D89A4B] p-5 text-center shadow-[6px_6px_0_#180C06]">
            <div className="border-2 border-[#180C06] bg-[#24140B] py-1.5">
              <h2 className="font-display text-lg font-black tracking-wider text-[#FFF7E6]">
                EXIT GAME?
              </h2>
            </div>
            <p className="mt-2.5 font-mono text-xs font-bold text-[#24140B]">
              Progress ({totalCompletedCount} / {TOTAL_LEVELS} doors) is auto-saved.
            </p>
            {exitNotice && (
              <p className="mt-2 border-2 border-[#180C06] bg-[#24140B] p-1.5 text-[11px] font-mono font-bold text-[#FACC15]">
                Saved! Returning to Main Menu...
              </p>
            )}
            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  commitSaveToStorage(saveDataRef.current);
                  setExitNotice(true);
                  setTimeout(() => {
                    setExitNotice(false);
                    setActiveModal('NONE');
                    setShellState('title');
                  }, 700);
                }}
                className="w-full border-[3px] border-[#180C06] bg-[#DC2626] py-2.5 font-display text-xs font-black tracking-wider text-white shadow-[4px_4px_0_#180C06] hover:bg-[#EF4444] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
              >
                CONFIRM EXIT
              </button>
              <button
                type="button"
                onClick={() => {
                  setExitNotice(false);
                  setActiveModal('NONE');
                }}
                className="w-full border-2 border-[#180C06] bg-[#24140B] py-2.5 font-display text-xs font-extrabold tracking-wider text-[#FFF7E6] shadow-[3px_3px_0_#180C06] hover:bg-[#3A2112]"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          CUSTOM LEVEL TRANSITION EFFECT (Level Devil Staggered Iron Shutters)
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
                  className={`flex flex-col h-full w-full border-r-2 border-[#140A05] ${animClass}`}
                  style={{
                    backgroundColor: '#24140B',
                    animationDelay: `${col * 16}ms`,
                  }}
                >
                  <div
                    className={`h-3 w-full ${fromTop ? 'mt-auto' : 'mb-auto'}`}
                    style={{ backgroundColor: '#D89A4B' }}
                  />
                </div>
              );
            })}
          </div>

          {/* Center Level Devil Golden Door Stamp */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className={`flex items-center gap-3 border-[3px] border-[#180C06] bg-[#D89A4B] px-6 py-3 shadow-[6px_6px_0_#180C06] ${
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
                <rect x="0" y="0" width="12" height="14" fill="#180C06" />
                <rect x="2" y="2" width="8" height="12" fill="#FACC15" />
                <rect x="3" y="3" width="6" height="11" fill="#24140B" />
                <rect x="7" y="8" width="1.5" height="1.5" fill="#FACC15" />
              </svg>
              <span
                className="font-display text-2xl sm:text-3xl font-black tracking-widest text-[#FFF7E6] tabular-nums"
                style={{ textShadow: '3px 3px 0 #180C06' }}
              >
                {levelTransition.stageLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
