import { LEVELS } from './levelsData';
import {
  createRoomRuntimeState,
  StepInputState,
  stepRoomSimulation,
} from './physicsEngine';
import { LevelDefinition, RoomRuntimeState } from './types';

const DT = 1 / 60;

interface ActionDef {
  name: string;
  frames: number;
  getInput: (frame: number) => StepInputState;
}

function makeInput(
  leftHeld: boolean,
  rightHeld: boolean,
  jumpHeld: boolean,
  jumpJustPressed: boolean,
  jumpJustReleased: boolean
): StepInputState {
  return {
    leftHeld,
    rightHeld,
    jumpHeld,
    jumpJustPressed,
    jumpJustReleased,
    realityFlipJustPressed: false,
    echoJustPressed: false,
  };
}

const GROUND_ACTIONS: ActionDef[] = [
  {
    name: 'R6',
    frames: 6,
    getInput: () => makeInput(false, true, false, false, false),
  },
  {
    name: 'L6',
    frames: 6,
    getInput: () => makeInput(true, false, false, false, false),
  },
  {
    name: 'WAIT10',
    frames: 10,
    getInput: () => makeInput(false, false, false, false, false),
  },
  {
    name: 'JR_FULL',
    frames: 12,
    getInput: (f) => makeInput(false, true, f < 10, f === 0, f === 10),
  },
  {
    name: 'JL_FULL',
    frames: 12,
    getInput: (f) => makeInput(true, false, f < 10, f === 0, f === 10),
  },
  {
    name: 'JR_SHORT',
    frames: 10,
    getInput: (f) => makeInput(false, true, f < 5, f === 0, f === 5),
  },
  {
    name: 'JL_SHORT',
    frames: 10,
    getInput: (f) => makeInput(true, false, f < 5, f === 0, f === 5),
  },
  {
    name: 'J_UP',
    frames: 12,
    getInput: (f) => makeInput(false, false, f < 10, f === 0, f === 10),
  },
];

const AIR_ACTIONS: ActionDef[] = [
  {
    name: 'AIR_R6',
    frames: 6,
    getInput: () => makeInput(false, true, true, false, false),
  },
  {
    name: 'AIR_L6',
    frames: 6,
    getInput: () => makeInput(true, false, true, false, false),
  },
  {
    name: 'AIR_N6',
    frames: 6,
    getInput: () => makeInput(false, false, false, false, false),
  },
];

function cloneRoomState(state: RoomRuntimeState): RoomRuntimeState {
  return {
    ...state,
    player: { ...state.player },
    platforms: state.platforms.map((p) => ({ ...p })),
    switches: state.switches.map((s) => ({ ...s })),
    hazards: state.hazards.map((h) => ({ ...h })),
    fakeDoors: state.fakeDoors.map((f) => ({ ...f })),
    echoGhost: { ...state.echoGhost },
    triggeredChaosIds: [...state.triggeredChaosIds],
    activeWarning: state.activeWarning ? { ...state.activeWarning } : null,
    activeCheckpoint: state.activeCheckpoint
      ? {
          ...state.activeCheckpoint,
          activatedSwitchIds: [...state.activeCheckpoint.activatedSwitchIds],
        }
      : undefined,
  };
}

function getSwitchMask(state: RoomRuntimeState): number {
  let mask = 0;
  for (let i = 0; i < state.switches.length; i++) {
    const sw = state.switches[i];
    if (sw.activated) mask |= 1 << (i * 2);
    if (sw.hasRelocated) mask |= 1 << (i * 2 + 1);
  }
  return mask;
}

function deckDistance(
  state: RoomRuntimeState,
  px: number,
  py: number,
  tx: number,
  ty: number
): number {
  const direct = Math.hypot(px - tx, (py - ty) * 1.5);
  // Target is on the same deck (or slightly below us so we can drop directly)
  const sameDeck = py <= ty + 28 && py >= ty - 72;
  if (sameDeck) return direct;

  let bestViaPortal = Infinity;

  // Two-leg distance via valid teleport pads on the current deck
  for (const tp of state.level.teleportPads ?? []) {
    if (tp.isFakeTrap) continue;
    if (Math.abs(py - tp.y) < 95 && Math.abs(tp.targetY - ty) < 85) {
      const leg1 = Math.hypot(px - tp.x, py - tp.y);
      const leg2 = Math.hypot(tp.targetX - tx, (tp.targetY - ty) * 1.5);
      const d = leg1 + leg2 + 15;
      if (d < bestViaPortal) bestViaPortal = d;
    }
  }

  // Two-leg distance via bounce pads when target is above us and we are on the lower deck
  if (ty < py - 28 && (state.player.onGround || state.player.vy >= -80)) {
    for (const p of state.platforms) {
      if (p.def.surfaceType === 'BOUNCE_PAD' && p.isSolid) {
        const bx = p.currentX + p.def.w / 2;
        const by = p.currentY;
        if (Math.abs(py - by) < 58) {
          const leg1 = Math.hypot(px - bx, py - by);
          const leg2 = Math.hypot(bx - tx, (by - ty) * 1.5);
          const d = leg1 + leg2 + 15;
          if (d < bestViaPortal) bestViaPortal = d;
        }
      }
    }
  }

  // While actively ascending off a bounce pad, guide directly toward the upper target
  if (!state.player.onGround && state.player.vy < -80 && ty < py) {
    return direct;
  }

  if (bestViaPortal < Infinity) {
    return bestViaPortal;
  }

  return direct + (state.player.onGround ? 140 : 20);
}

function computeHeuristic(state: RoomRuntimeState): number {
  const px = state.player.x + state.player.w / 2;
  const py = state.player.y + state.player.h / 2;

  const remainingSwitches = state.switches.filter(
    (s) => s.def.countsForDoor && !s.activated
  );

  let dist = 0;
  if (remainingSwitches.length > 0) {
    dist += remainingSwitches.length * 520;
    let bestSwDist = Infinity;
    for (const sw of remainingSwitches) {
      const sx = sw.currentX + sw.def.w / 2;
      const sy = sw.currentY + sw.def.h / 2;
      const d = deckDistance(state, px, py, sx, sy);
      if (d < bestSwDist) bestSwDist = d;
    }
    dist += bestSwDist;
  } else {
    const dx = state.doorX + state.level.door.w / 2;
    const dy = state.doorY + state.level.door.h / 2;
    dist += deckDistance(state, px, py, dx, dy);
  }

  return dist;
}

class MinHeap<T> {
  private items: Array<{ score: number; value: T }> = [];
  get size(): number {
    return this.items.length;
  }
  push(score: number, value: T): void {
    this.items.push({ score, value });
    let i = this.items.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.items[p].score <= this.items[i].score) break;
      [this.items[p], this.items[i]] = [this.items[i], this.items[p]];
      i = p;
    }
  }
  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0].value;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      const n = this.items.length;
      while (true) {
        let l = (i << 1) + 1;
        let r = l + 1;
        let smallest = i;
        if (l < n && this.items[l].score < this.items[smallest].score) smallest = l;
        if (r < n && this.items[r].score < this.items[smallest].score) smallest = r;
        if (smallest === i) break;
        [this.items[i], this.items[smallest]] = [this.items[smallest], this.items[i]];
        i = smallest;
      }
    }
    return top;
  }
}

export interface SolveReport {
  levelId: string;
  levelNumber: number;
  solved: boolean;
  stepsExpanded: number;
  clearTimeSec: number;
  bestSwitchesHit: number;
  requiredSwitches: number;
  deathCauses: Record<string, number>;
  furthestPos: { x: number; y: number };
}

export function solveLevelWithRealPhysics(
  level: LevelDefinition,
  maxExpansions = 7500
): SolveReport {
  const initial = createRoomRuntimeState(level, 1);
  const heap = new MinHeap<{ state: RoomRuntimeState; g: number }>();
  const visited = new Set<string>();

  heap.push(computeHeuristic(initial), { state: initial, g: 0 });

  let expansions = 0;
  let bestSwitchesHit = 0;
  let furthestPos = { x: initial.player.x, y: initial.player.y };
  let bestHeuristic = computeHeuristic(initial);
  const deathCauses: Record<string, number> = {};

  while (heap.size > 0 && expansions < maxExpansions) {
    const node = heap.pop()!;
    const { state, g } = node;
    expansions++;

    if (state.activatedSymbols > bestSwitchesHit) {
      bestSwitchesHit = state.activatedSymbols;
    }
    const curH = computeHeuristic(state);
    if (curH < bestHeuristic) {
      bestHeuristic = curH;
      furthestPos = {
        x: Math.round(state.player.x),
        y: Math.round(state.player.y),
      };
    }

    const actions = state.player.onGround ? GROUND_ACTIONS : AIR_ACTIONS;

    for (const act of actions) {
      const next = cloneRoomState(state);
      let completed = false;
      let died = false;

      for (let f = 0; f < act.frames; f++) {
        const res = stepRoomSimulation(next, DT, act.getInput(f));
        if (res.levelCompletedNow || next.doorState === 'COMPLETED') {
          completed = true;
          break;
        }
        if (next.player.isDead || res.levelFailedNow) {
          died = true;
          const reason = next.player.deathReason ?? 'UNKNOWN';
          deathCauses[reason] = (deathCauses[reason] ?? 0) + 1;
          break;
        }
      }

      if (completed) {
        return {
          levelId: level.id,
          levelNumber: level.number,
          solved: true,
          stepsExpanded: expansions,
          clearTimeSec: Number(next.elapsedTime.toFixed(2)),
          bestSwitchesHit: next.activatedSymbols,
          requiredSwitches: level.door.requiredSymbols,
          deathCauses,
          furthestPos: {
            x: Math.round(next.player.x),
            y: Math.round(next.player.y),
          },
        };
      }

      if (died || next.elapsedTime > 42) continue;

      const swMask = getSwitchMask(next);
      const gx = Math.round(next.player.x / 10);
      const gy = Math.round(next.player.y / 10);
      const vxBucket = next.player.vx > 50 ? 1 : next.player.vx < -50 ? -1 : 0;
      const vyBucket = next.player.vy < -150 ? -1 : next.player.vy > 150 ? 1 : 0;
      const gnd = next.player.onGround ? 1 : 0;
      const dodged = next.doorHasDodged ? 1 : 0;
      const chaos = next.chaosShifted ? 1 : 0;
      const tBucket = Math.floor(next.elapsedTime / 0.8);
      const key = `${gx},${gy},${vxBucket},${vyBucket},${gnd},${swMask},${dodged},${chaos},${tBucket}`;

      if (visited.has(key)) continue;
      visited.add(key);

      const nextG = g + act.frames;
      const h = computeHeuristic(next);
      heap.push(nextG * 0.35 + h, { state: next, g: nextG });
    }
  }

  return {
    levelId: level.id,
    levelNumber: level.number,
    solved: false,
    stepsExpanded: expansions,
    clearTimeSec: 0,
    bestSwitchesHit,
    requiredSwitches: level.door.requiredSymbols,
    deathCauses,
    furthestPos,
  };
}

// CLI Runner
const isMain =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].includes('verifyAll100Levels');

if (isMain) {
  const start = Date.now();
  let passed = 0;
  const failures: SolveReport[] = [];

  for (const lvl of LEVELS) {
    const rep = solveLevelWithRealPhysics(lvl, 7500);
    if (rep.solved) {
      passed++;
    } else {
      failures.push(rep);
      console.log(
        `FAIL ${rep.levelId} (#${rep.levelNumber}, ${lvl.title}): switches=${rep.bestSwitchesHit}/${rep.requiredSwitches}, pos=(${rep.furthestPos.x},${rep.furthestPos.y}), deaths=${JSON.stringify(rep.deathCauses)}`
      );
    }
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  console.log(`\n=== PHYSICS PLAYTEST SUMMARY ===`);
  console.log(`Passed: ${passed} / ${LEVELS.length} in ${elapsed}s`);
  if (failures.length > 0) {
    console.log(`Failed levels (${failures.length}): ${failures.map((f) => f.levelNumber).join(', ')}`);
    process.exitCode = 1;
  }
}
