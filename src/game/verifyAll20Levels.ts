import { LEVELS } from './levelsData';
import {
  createRoomRuntimeState,
  respawnFromCheckpoint,
  StepInputState,
  stepRoomSimulation,
} from './physicsEngine';
import { LevelDefinition, RoomRuntimeState } from './types';

export interface LevelSolveReport {
  levelId: string;
  number: number;
  title: string;
  solved: boolean;
  stepsUsed: number;
  bestDoorStep: number;
  totalDoorSteps: number;
  furthestPos: { x: number; y: number };
  failureHint?: string;
}

const IDLE_INPUT: StepInputState = {
  leftHeld: false,
  rightHeld: false,
  jumpHeld: false,
  jumpJustPressed: false,
  jumpJustReleased: false,
  realityFlipJustPressed: false,
  echoJustPressed: false,
};

function cloneRoomState(s: RoomRuntimeState): RoomRuntimeState {
  return structuredClone(s);
}

interface MacroAction {
  name: string;
  frames: number;
  inputAt: (f: number) => StepInputState;
}

const MACRO_ACTIONS: readonly MacroAction[] = [
  {
    name: 'RIGHT_RUN',
    frames: 8,
    inputAt: () => ({ ...IDLE_INPUT, rightHeld: true }),
  },
  {
    name: 'RIGHT_JUMP_HIGH',
    frames: 12,
    inputAt: (f) => ({
      ...IDLE_INPUT,
      rightHeld: true,
      jumpHeld: f < 10,
      jumpJustPressed: f === 0,
      jumpJustReleased: f === 10,
    }),
  },
  {
    name: 'RIGHT_JUMP_LOW',
    frames: 8,
    inputAt: (f) => ({
      ...IDLE_INPUT,
      rightHeld: true,
      jumpHeld: f < 4,
      jumpJustPressed: f === 0,
      jumpJustReleased: f === 4,
    }),
  },
  {
    name: 'LEFT_RUN',
    frames: 8,
    inputAt: () => ({ ...IDLE_INPUT, leftHeld: true }),
  },
  {
    name: 'LEFT_JUMP_HIGH',
    frames: 12,
    inputAt: (f) => ({
      ...IDLE_INPUT,
      leftHeld: true,
      jumpHeld: f < 10,
      jumpJustPressed: f === 0,
      jumpJustReleased: f === 10,
    }),
  },
  {
    name: 'JUMP_WAIT',
    frames: 10,
    inputAt: (f) => ({
      ...IDLE_INPUT,
      jumpHeld: f < 8,
      jumpJustPressed: f === 0,
      jumpJustReleased: f === 8,
    }),
  },
  {
    name: 'WAIT',
    frames: 8,
    inputAt: () => IDLE_INPUT,
  },
];

function getGoalWaypoint(state: RoomRuntimeState): { x: number; y: number } {
  const curDoor = state.doorSequence[state.doorSequenceIndex];
  const doorTarget = curDoor
    ? { x: curDoor.currentX + curDoor.def.w * 0.5, y: curDoor.currentY + curDoor.def.h * 0.5 }
    : { x: state.level.door.x + 14, y: state.level.door.y + 18 };

  // When room is rotated 180 deg, guide toward the un-triggered targetDeg=0 restore trigger
  if (state.roomRotationDeg === 180 && state.level.rotationEvents) {
    const restoreEv = state.level.rotationEvents.find(
      (r) => r.targetDeg === 0 && !state.triggeredRotationIds.includes(r.id)
    );
    if (restoreEv?.triggerRect) {
      return {
        x: restoreEv.triggerRect.x + restoreEv.triggerRect.w * 0.5,
        y: restoreEv.triggerRect.y + restoreEv.triggerRect.h * 0.5,
      };
    }
  } else if (state.roomRotationDeg === 0 && state.level.rotationEvents) {
    const flipEv = state.level.rotationEvents.find(
      (r) => r.targetDeg === 180 && !state.triggeredRotationIds.includes(r.id)
    );
    if (flipEv?.triggerRect) {
      return {
        x: flipEv.triggerRect.x + flipEv.triggerRect.w * 0.5,
        y: flipEv.triggerRect.y + flipEv.triggerRect.h * 0.5,
      };
    }
  }

  // Special snake-shaft guidance for tall vertical chambers (level_014)
  if (state.roomHeight > 500) {
    const py = state.player.y;
    if (py < 215) return { x: 840, y: 205 };
    if (py < 455) return { x: 110, y: 440 };
    if (py < 695) return { x: 840, y: 680 };
    if (py < 935) return { x: 110, y: 920 };
    if (py < 1195) return { x: 840, y: 1180 };
    return doorTarget;
  }

  return doorTarget;
}

function getDeckIndex(state: RoomRuntimeState): number {
  if (state.roomHeight <= 500) return 0;
  const py = state.player.y;
  if (py < 215) return 0;
  if (py < 455) return 1;
  if (py < 695) return 2;
  if (py < 935) return 3;
  if (py < 1195) return 4;
  return 5;
}

function scoreState(state: RoomRuntimeState, depth: number): number {
  const goal = getGoalWaypoint(state);
  const dx = state.player.x + state.player.w * 0.5 - goal.x;
  const dy = state.player.y + state.player.h * 0.5 - goal.y;
  const dist = Math.hypot(dx, dy);

  const curDoor = state.doorSequence[state.doorSequenceIndex];
  const doorRevealedBonus = curDoor && curDoor.state !== 'HIDDEN' ? 1400 : 0;
  const rotBonus = state.triggeredRotationIds.length * 10000;
  const doorAnimBonus =
    state.doorEntryPhase !== '' ? 50000 : state.doorHasDodged ? 800 : 0;
  const deckBonus = getDeckIndex(state) * 3200;

  return (
    doorAnimBonus +
    state.doorSequenceIndex * 25000 +
    doorRevealedBonus +
    state.activatedCheckpointIds.length * 1200 +
    rotBonus +
    deckBonus -
    dist * 2.2 -
    depth * 2.2
  );
}

function bucketKey(state: RoomRuntimeState): string {
  const qx = Math.round(state.player.x / 16);
  const qy = Math.round(state.player.y / 16);
  const qvx = Math.sign(Math.round(state.player.vx / 40));
  const qvy = Math.sign(Math.round(state.player.vy / 80));
  const qt = Math.floor(state.elapsedTime / 0.5);
  return `${qx},${qy},${state.player.onGround ? 1 : 0},${qvx},${qvy},${state.doorSequenceIndex},${state.doorHasDodged ? 1 : 0},${state.roomRotationDeg},${state.triggeredRotationIds.length},${state.activatedCheckpointIds.length},${qt % 4}`;
}

export function solveLevelWithRealPhysics(
  level: LevelDefinition,
  maxSteps = 180000
): LevelSolveReport {
  const initial = createRoomRuntimeState(level, 1);
  initial.player.spawnGraceTimer = 0;

  interface Node {
    state: RoomRuntimeState;
    score: number;
    depth: number;
    simSteps: number;
  }

  const frontier: Node[] = [
    {
      state: initial,
      score: scoreState(initial, 0),
      depth: 0,
      simSteps: 0,
    },
  ];
  const visited = new Set<string>([bucketKey(initial)]);
  let bestDoorStep = 0;
  let furthestPos = { x: Math.round(initial.player.x), y: Math.round(initial.player.y) };
  let totalSimSteps = 0;
  let lastDeathReason = '';

  const totalDoorSteps = initial.doorSequence.length;

  while (frontier.length > 0 && totalSimSteps < maxSteps) {
    // Pop highest score node
    let bestIdx = 0;
    for (let i = 1; i < frontier.length; i++) {
      if (frontier[i].score > frontier[bestIdx].score) bestIdx = i;
    }
    const cur = frontier[bestIdx];
    frontier[bestIdx] = frontier[frontier.length - 1];
    frontier.pop();

    // Update metrics
    if (cur.state.doorSequenceIndex > bestDoorStep) {
      bestDoorStep = cur.state.doorSequenceIndex;
    }
    if (level.roomHeight && level.roomHeight > 500) {
      if (cur.state.player.y > furthestPos.y) {
        furthestPos = { x: Math.round(cur.state.player.x), y: Math.round(cur.state.player.y) };
      }
    } else if (cur.state.player.x > furthestPos.x) {
      furthestPos = { x: Math.round(cur.state.player.x), y: Math.round(cur.state.player.y) };
    }

    for (const action of MACRO_ACTIONS) {
      if (totalSimSteps >= maxSteps) break;
      const next = cloneRoomState(cur.state);
      let died = false;
      let won = false;

      for (let f = 0; f < action.frames; f++) {
        totalSimSteps++;
        const res = stepRoomSimulation(next, 1 / 60, action.inputAt(f), true);
        if (next.doorEntryPhase === 'OPENING' || next.doorEntryPhase === 'ENTERING' || res.levelCompletedNow) {
          won = true;
          break;
        }
        if (next.player.isDead) {
          lastDeathReason = next.player.deathReason ?? 'DEAD';
          died = true;
          break;
        }
      }

      if (won) {
        // Finish door entry animation to verify full clean completion
        for (let ef = 0; ef < 95; ef++) {
          const finRes = stepRoomSimulation(next, 1 / 60, IDLE_INPUT, true);
          if (finRes.levelCompletedNow) {
            return {
              levelId: level.id,
              number: level.number,
              title: level.title,
              solved: true,
              stepsUsed: totalSimSteps,
              bestDoorStep: totalDoorSteps,
              totalDoorSteps,
              furthestPos: { x: Math.round(next.player.x), y: Math.round(next.player.y) },
            };
          }
        }
      }

      if (died) {
        // If player died AFTER activating a checkpoint, also allow checkpoint respawn branch (authentic player flow!)
        if (next.activeCheckpoint) {
          const cpRoom = respawnFromCheckpoint(next);
          cpRoom.player.spawnGraceTimer = 0;
          const cpKey = bucketKey(cpRoom);
          if (!visited.has(cpKey)) {
            visited.add(cpKey);
            frontier.push({
              state: cpRoom,
              score: scoreState(cpRoom, cur.depth + 2),
              depth: cur.depth + 2,
              simSteps: cur.simSteps + action.frames,
            });
          }
        }
        continue;
      }

      const key = bucketKey(next);
      if (visited.has(key)) continue;
      visited.add(key);

      frontier.push({
        state: next,
        score: scoreState(next, cur.depth + 1),
        depth: cur.depth + 1,
        simSteps: cur.simSteps + action.frames,
      });

      // Keep frontier bounded for speed & low memory
      if (frontier.length > 900) {
        frontier.sort((a, b) => b.score - a.score);
        frontier.length = 600;
      }
    }
  }

  return {
    levelId: level.id,
    number: level.number,
    title: level.title,
    solved: false,
    stepsUsed: totalSimSteps,
    bestDoorStep,
    totalDoorSteps,
    furthestPos,
    failureHint: lastDeathReason || 'MAX_STEPS_REACHED',
  };
}

export function verifyAll20Levels(): LevelSolveReport[] {
  return LEVELS.map((lvl) => solveLevelWithRealPhysics(lvl, 180000));
}

if (typeof process !== 'undefined' && process.argv[1]?.includes('verifyAll20Levels')) {
  const reports = verifyAll20Levels();
  let pass = 0;
  for (const r of reports) {
    if (r.solved) pass++;
    console.log(
      `[${r.solved ? 'PASS' : 'FAIL'}] #${String(r.number).padStart(2, '0')} ${r.levelId} "${r.title}" steps=${r.stepsUsed} door=${r.bestDoorStep}/${r.totalDoorSteps} furthest=(${r.furthestPos.x},${r.furthestPos.y})${r.failureHint && !r.solved ? ' reason=' + r.failureHint : ''}`
    );
  }
  console.log(`\nSummary: ${pass} / ${reports.length} levels solved with real 60Hz physics.`);
  if (pass !== reports.length) {
    process.exit(1);
  }
}
