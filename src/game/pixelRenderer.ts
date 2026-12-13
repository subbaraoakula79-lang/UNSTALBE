import { getCharacterById, getWorldById, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './levelsData';
import { getWorldBlueprintTheme } from './theme';
import {
  evaluateHazardVisibility,
  isBladeVisibleInRoom,
  isVerticalTrident,
} from './physicsEngine';
import {
  CharacterDefinition,
  CharacterId,
  RoomRuntimeState,
  RuntimePlatformState,
  WorldDefinition,
} from './types';

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const MAX_PARTICLES = 160;

// Sun-Baked Vault palette constants matching Godot DoorVisual / BladeBehaviorSystem / SurpriseTrapHelper
const COL_DANGER = '#E53935';
const COL_DANGER_DARK = '#A31F1D';
const COL_DANGER_TIP = '#FACC15';
const COL_DANGER_HIGHLIGHT = '#FF6B5A';
const COL_STEEL = '#C9B491';
const COL_STEEL_BRIGHT = '#FFF4D9';
const COL_HUB = '#23150C';
const COL_FRAME_GOLD = '#FACC15';
const COL_FRAME_LIGHT = '#FFF4D9';
const COL_FRAME_DARK = '#B88B14';
const COL_WOOD_OUTER = '#4A2F1D';
const COL_WOOD_INNER = '#23150C';
const COL_WOOD_SEAM = '#362013';
const COL_INTERIOR_DARK = '#120905';
const COL_INTERIOR_GLOW = '#422814';

export class PixelRoomRenderer {
  private particles: PooledParticle[] = [];
  private ringCursor = 0;

  constructor() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 2,
        color: '#ffffff',
      });
    }
  }

  public spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    speed = 90,
    size = 3
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.ringCursor];
      this.ringCursor = (this.ringCursor + 1) % MAX_PARTICLES;
      const angle = (Math.PI * 2 * i) / count + (Math.random() * 0.5 - 0.25);
      const spd = speed * (0.45 + Math.random() * 0.75);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * spd;
      p.vy = Math.sin(angle) * spd - 20;
      p.maxLife = 0.25 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.size = size;
      p.color = color;
    }
  }

  public updateParticles(dt: number): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
    }
  }

  public clearParticles(): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles[i].active = false;
    }
  }

  public renderRoom(
    ctx: CanvasRenderingContext2D,
    state: RoomRuntimeState,
    characterId: CharacterId,
    reducedMotion: boolean
  ): void {
    const world = getWorldById(state.level.worldId);
    const character = getCharacterById(characterId);
    const camX = Math.round(state.cameraX);
    const camY = Math.round(state.cameraY ?? 0);

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // 1. Camera trauma shake
    if (!reducedMotion && state.cameraTrauma > 0.01) {
      const shakeMag = state.cameraTrauma * state.cameraTrauma * 5.0;
      const sx = Math.round((Math.random() * 2 - 1) * shakeMag);
      const sy = Math.round((Math.random() * 2 - 1) * shakeMag);
      ctx.translate(sx, sy);
    }

    // 2. Warm Sun-Baked Blueprint Backdrop (subtle tint shift per World 1-4)
    const blueprint = getWorldBlueprintTheme(world.number);
    const grad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
    grad.addColorStop(0, blueprint.bgCanvasTop);
    grad.addColorStop(1, blueprint.bgCanvasBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(-16, -16, LOGICAL_WIDTH + 32, LOGICAL_HEIGHT + 32);

    // Subtle parallax Sun-Baked blueprint grid + architectural columns
    this.drawCavernBackdropDetails(ctx, world, state, camX, camY);

    // Rotate canvas smoothly around center during rotating-room events (0/90/180/270 deg)
    const rotDeg = state.visualRotationDeg ?? 0;
    const isRotated = Math.abs(rotDeg) > 0.05;
    if (isRotated) {
      ctx.save();
      ctx.translate(LOGICAL_WIDTH * 0.5, LOGICAL_HEIGHT * 0.5);
      ctx.rotate((rotDeg * Math.PI) / 180);
      ctx.translate(-LOGICAL_WIDTH * 0.5, -LOGICAL_HEIGHT * 0.5);
    }

    // Translate into world space for horizontal & vertical multi-section chambers
    ctx.save();
    ctx.translate(-camX, -camY);

    const cullMargin = isRotated ? 220 : 64;

    // 3. Teleport Pads
    if (state.level.teleportPads) {
      for (const tp of state.level.teleportPads) {
        if (
          tp.x + tp.w < camX - cullMargin ||
          tp.x > camX + LOGICAL_WIDTH + cullMargin ||
          tp.y + tp.h < camY - cullMargin ||
          tp.y > camY + LOGICAL_HEIGHT + cullMargin
        ) {
          continue;
        }
        const pulse = Math.round(Math.sin(state.elapsedTime * 8) * 2);
        const baseColor = tp.isFakeTrap ? COL_DANGER : COL_FRAME_GOLD;
        const beamColor = tp.isFakeTrap
          ? 'rgba(229, 57, 53, 0.25)'
          : 'rgba(250, 204, 21, 0.24)';
        ctx.fillStyle = beamColor;
        ctx.fillRect(tp.x + 2, tp.y - 14 + pulse, tp.w - 4, tp.h + 10);
        ctx.fillStyle = COL_HUB;
        ctx.fillRect(tp.x - 2, tp.y + tp.h - 4, tp.w + 4, 4);
        ctx.fillStyle = baseColor;
        ctx.fillRect(tp.x, tp.y + tp.h - 5, tp.w, 3);
        const moteY = tp.y - 4 - Math.floor((state.elapsedTime * 28) % 16);
        ctx.fillStyle = COL_STEEL_BRIGHT;
        ctx.fillRect(tp.x + 4, moteY, 2, 2);
        ctx.fillRect(tp.x + tp.w - 6, moteY + 5, 2, 2);
      }
    }

    // 3b. Checkpoints (Clean architectural flag beacons)
    if (state.level.checkpoints) {
      for (const cp of state.level.checkpoints) {
        const cw = cp.w ?? 20;
        const ch = cp.h ?? 30;
        if (
          cp.x + cw < camX - cullMargin ||
          cp.x > camX + LOGICAL_WIDTH + cullMargin ||
          cp.y + ch < camY - cullMargin ||
          cp.y > camY + LOGICAL_HEIGHT + cullMargin
        ) {
          continue;
        }
        const active = state.activatedCheckpointIds.includes(cp.id);
        const cx = Math.round(cp.x + cw * 0.5);
        const baseY = Math.round(cp.y + ch);
        // Pedestal & mast
        ctx.fillStyle = COL_HUB;
        ctx.fillRect(cx - 7, baseY - 4, 14, 4);
        ctx.fillRect(cx - 1, baseY - 28, 3, 24);
        // Flag pennant
        const flutter = active ? Math.round(Math.sin(state.elapsedTime * 7) * 1.2) : 0;
        ctx.fillStyle = active ? COL_FRAME_GOLD : '#5B4634';
        ctx.fillRect(cx + 2, baseY - 27 + flutter, 11, 8);
        ctx.fillStyle = active ? COL_DANGER : '#3B2B1E';
        ctx.fillRect(cx + 2, baseY - 24 + flutter, 8, 2);
        if (active) {
          ctx.fillStyle = COL_FRAME_LIGHT;
          ctx.fillRect(cx - 2, baseY - 30, 5, 3);
        }
      }
    }

    // 3c. Level 20 Boss Construct: THE CORE WARDEN
    if (state.bossState && state.bossState.active && !state.bossState.defeated) {
      this.drawCoreWardenBoss(ctx, state);
    }

    // 4. Seamless Solid Cavern Platforms & Special Surfaces
    // Note: FAKE_WALL & DISAPPEARING_CEILING render 100% identically to normal tiles until triggered
    for (const plat of state.platforms) {
      if (!plat.isSolid || plat.crumbleState === 'CRUMBLED') continue;
      if (
        plat.currentX + plat.def.w < camX - cullMargin ||
        plat.currentX > camX + LOGICAL_WIDTH + cullMargin ||
        plat.currentY + plat.def.h < camY - cullMargin ||
        plat.currentY > camY + LOGICAL_HEIGHT + cullMargin
      ) {
        continue;
      }

      const shakeX =
        plat.crumbleState === 'SHAKING' && !reducedMotion
          ? Math.round(Math.sin(state.elapsedTime * 55) * 2)
          : 0;
      const x = Math.round(plat.currentX) + shakeX;
      const y = Math.round(plat.currentY);
      const w = plat.def.w;
      const h = plat.def.h;

      if (plat.def.surfaceType === 'BOUNCE_PAD') {
        ctx.fillStyle = '#1F1608';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = COL_FRAME_GOLD;
        ctx.fillRect(x, y, w, 2);
        ctx.fillRect(x, y + h - 2, w, 2);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(x + 6, y - 2, w - 12, 2);
        ctx.fillStyle = '#F59E0B';
        for (let sx = x + 8; sx <= x + w - 10; sx += 8) {
          ctx.fillRect(sx, y + 3, 4, 3);
        }
      } else if (plat.def.surfaceType === 'ICE_SLIPPERY') {
        ctx.fillStyle = '#0C2438';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#38BDF8';
        ctx.fillRect(x, y, w, 2);
        ctx.fillStyle = '#E0F2FE';
        for (let sx = x + 8; sx <= x + w - 14; sx += 18) {
          ctx.fillRect(sx, y + 1, 8, 2);
        }
      } else {
        ctx.fillStyle = world.palette.tilePrimary;
        ctx.fillRect(x, y, w, h);

        // Seamless edge borders matching _has_normal_neighbor
        ctx.fillStyle = world.palette.tileBorder;
        const canSkipEdges =
          plat.crumbleState === 'STABLE' &&
          !plat.def.moveAxis &&
          !plat.localTriggered;
        const joinTop = canSkipEdges && this.hasNormalNeighbor(state, plat, 'top');
        const joinBot = canSkipEdges && this.hasNormalNeighbor(state, plat, 'bottom');
        const joinL = canSkipEdges && this.hasNormalNeighbor(state, plat, 'left');
        const joinR = canSkipEdges && this.hasNormalNeighbor(state, plat, 'right');

        if (!joinTop && y > 2) ctx.fillRect(x, y, w, 2);
        if (!joinBot && y + h < state.roomHeight - 10) ctx.fillRect(x, y + h - 2, w, 2);
        if (!joinL && x > 2) ctx.fillRect(x, y, 2, h);
        if (!joinR && x + w < state.roomWidth - 2) ctx.fillRect(x + w - 2, y, 2, h);
      }

      if (plat.isDangerousNow) {
        this.drawCrimsonFloorSpikes(ctx, x + 4, y - 10, w - 8, 10);
      }
    }

    // 5. Hazards (dormant & delayed traps strictly hidden — zero warning markers!)
    this.drawHazards(ctx, state, world, camX, camY, cullMargin);

    // 6. Optional World Fragment Collectible
    if (state.level.fragment && !state.fragmentCollected) {
      const fx = Math.round(state.level.fragment.x);
      const fyBase = Math.round(state.level.fragment.y);
      if (
        fx >= camX - cullMargin &&
        fx <= camX + LOGICAL_WIDTH + cullMargin &&
        fyBase >= camY - cullMargin &&
        fyBase <= camY + LOGICAL_HEIGHT + cullMargin
      ) {
        const fy = Math.round(fyBase + Math.sin(state.elapsedTime * 4) * 2);
        ctx.strokeStyle = COL_FRAME_GOLD;
        ctx.lineWidth = 2;
        ctx.strokeRect(fx - 7, fy - 7, 14, 14);
        ctx.fillStyle = COL_FRAME_LIGHT;
        ctx.fillRect(fx - 3, fy - 3, 6, 6);
        ctx.lineWidth = 1;
      }
    }

    // 7. Sequential Exit Door (STRICTLY <= 1 visible door; zero keys; identical decoy/genuine art)
    const activeDoor = state.doorSequence[state.doorSequenceIndex];
    const doorVisible =
      activeDoor &&
      (activeDoor.state === 'APPEARING' ||
        activeDoor.state === 'VISIBLE' ||
        activeDoor.state === 'VANISHING' ||
        activeDoor.state === 'ENTERING');
    if (doorVisible && activeDoor) {
      this.drawIdenticalDoor(
        ctx,
        Math.round(activeDoor.currentX),
        Math.round(activeDoor.currentY),
        activeDoor.def.w,
        activeDoor.def.h,
        state.elapsedTime,
        state.doorOpenAmount,
        state.doorAnimAlpha
      );
    }

    // 8. Active Player Character Sprite (with brief spawn drop-in + 4-phase door entry)
    if (state.playerVisualAlpha > 0.01) {
      const dropT =
        !reducedMotion && state.elapsedTime < 0.16 && !state.player.isDead && state.doorEntryPhase === ''
          ? 1 - state.elapsedTime / 0.16
          : 0;
      const spawnDropOffsetY = Math.round(dropT * dropT * -18);
      const pxDraw = Math.round(state.player.x);
      const pyDraw = Math.round(state.player.y) + spawnDropOffsetY;
      ctx.save();
      ctx.globalAlpha = state.playerVisualAlpha;
      if (isRotated) {
        const pcx = pxDraw + state.player.w * 0.5;
        const pcy = pyDraw + state.player.h * 0.5;
        ctx.translate(pcx, pcy);
        ctx.rotate((-rotDeg * Math.PI) / 180);
        ctx.translate(-pcx, -pcy);
      }
      this.drawCharacterSprite(
        ctx,
        pxDraw,
        pyDraw,
        state.player.w,
        state.player.h,
        state.player.facing,
        state.player.gravityDir,
        state.player.scaleX * state.playerVisualScale,
        state.player.scaleY * state.playerVisualScale,
        state.player.animState,
        state.player.distanceWalked,
        character,
        false
      );
      ctx.restore();
    }

    // 9. Door Frame & Closing Leaf Foreground Overlay during player door entry
    if (doorVisible && activeDoor && state.doorEntryPhase !== '') {
      this.drawDoorFrameOverlay(
        ctx,
        Math.round(activeDoor.currentX),
        Math.round(activeDoor.currentY),
        activeDoor.def.w,
        activeDoor.def.h,
        state.doorOpenAmount,
        state.doorAnimAlpha
      );
    }

    // 10. Pooled Particles
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      ctx.restore();
    }

    ctx.restore();
    if (isRotated) {
      ctx.restore();
    }
    ctx.restore();
  }

  private drawCoreWardenBoss(ctx: CanvasRenderingContext2D, state: RoomRuntimeState): void {
    const bs = state.bossState;
    if (!bs) return;
    const bx = Math.round(bs.x);
    const by = Math.round(bs.y);
    const t = state.elapsedTime;
    const phaseScale = 1 + (bs.phase - 1) * 0.08;
    const r = Math.round(22 * phaseScale);

    ctx.save();
    ctx.translate(bx, by);

    // Orbiting geometric armor shards
    const shardCount = 4 + bs.phase;
    for (let i = 0; i < shardCount; i++) {
      const ang = t * (1.8 + bs.phase * 0.45) + (i * Math.PI * 2) / shardCount;
      const ox = Math.round(Math.cos(ang) * (r + 12));
      const oy = Math.round(Math.sin(ang) * (r + 12));
      ctx.fillStyle = COL_HUB;
      ctx.fillRect(ox - 5, oy - 5, 10, 10);
      ctx.fillStyle = COL_FRAME_GOLD;
      ctx.fillRect(ox - 3, oy - 3, 6, 6);
    }

    // Outer espresso octagon chassis
    ctx.fillStyle = COL_HUB;
    ctx.fillRect(-r, -r + 4, r * 2, r * 2 - 8);
    ctx.fillRect(-r + 4, -r, r * 2 - 8, r * 2);

    // Inner hazard frame
    ctx.fillStyle = COL_FRAME_GOLD;
    ctx.fillRect(-r + 4, -r + 4, r * 2 - 8, 2);
    ctx.fillRect(-r + 4, r - 6, r * 2 - 8, 2);

    // Pulsing crimson reactor eye
    const pulse = 0.5 + 0.5 * Math.sin(t * (5 + bs.phase * 1.4));
    const eyeR = Math.round(r * (0.45 + pulse * 0.14));
    ctx.fillStyle = bs.coreColor || COL_DANGER;
    ctx.fillRect(-eyeR, -eyeR, eyeR * 2, eyeR * 2);
    ctx.fillStyle = COL_FRAME_LIGHT;
    ctx.fillRect(-3, -3, 6, 6);

    ctx.restore();
  }

  private hasNormalNeighbor(
    state: RoomRuntimeState,
    plat: RuntimePlatformState,
    side: 'left' | 'right' | 'top' | 'bottom'
  ): boolean {
    const ax = plat.currentX;
    const ay = plat.currentY;
    const aw = plat.def.w;
    const ah = plat.def.h;
    for (const other of state.platforms) {
      if (other === plat || !other.isSolid || other.crumbleState !== 'STABLE') {
        continue;
      }
      if (
        other.def.surfaceType === 'BOUNCE_PAD' ||
        other.def.surfaceType === 'ICE_SLIPPERY'
      ) {
        continue;
      }
      const bx = other.currentX;
      const by = other.currentY;
      const bw = other.def.w;
      const bh = other.def.h;
      if (side === 'left') {
        if (Math.abs(bx + bw - ax) <= 1.5 && Math.min(ay + ah, by + bh) - Math.max(ay, by) >= 4) {
          return true;
        }
      } else if (side === 'right') {
        if (Math.abs(bx - (ax + aw)) <= 1.5 && Math.min(ay + ah, by + bh) - Math.max(ay, by) >= 4) {
          return true;
        }
      } else if (side === 'top') {
        if (Math.abs(by + bh - ay) <= 1.5 && Math.min(ax + aw, bx + bw) - Math.max(ax, bx) >= 4) {
          return true;
        }
      } else if (side === 'bottom') {
        if (Math.abs(by - (ay + ah)) <= 1.5 && Math.min(ax + aw, bx + bw) - Math.max(ax, bx) >= 4) {
          return true;
        }
      }
    }
    return false;
  }

  private drawHazards(
    ctx: CanvasRenderingContext2D,
    state: RoomRuntimeState,
    world: WorldDefinition,
    camX: number,
    camY: number,
    cullMargin: number
  ): void {
    for (const haz of state.hazards) {
      if (!evaluateHazardVisibility(haz.def, state.realityState)) continue;
      if (
        haz.currentX + haz.def.w < camX - cullMargin - 24 ||
        haz.currentX > camX + LOGICAL_WIDTH + cullMargin + 24 ||
        haz.currentY + haz.def.h < camY - cullMargin - 24 ||
        haz.currentY > camY + LOGICAL_HEIGHT + cullMargin + 24
      ) {
        continue;
      }

      const htype = haz.def.type ?? 'STATIC_SPIKES';
      const hx = Math.round(haz.currentX);
      const hy = Math.round(haz.currentY);
      const hw = haz.def.w;
      const hh = haz.def.h;

      // STRICT ZERO-HINT RULE: Any trap that is dormant or waiting out its delay renders 0 pixels!
      if (
        (haz.state === 'DORMANT' || haz.state === 'DELAY') &&
        (htype === 'POPUP_SPIKES' ||
          htype === 'FOLLOWING_SPIKES' ||
          htype === 'FALLING_CEILING_SPIKE' ||
          htype === 'WALL_BLADE_EMERGE' ||
          htype === 'WALL_TRIDENT' ||
          htype === 'CHASING_SAW_BLADE' ||
          haz.def.hiddenUntilTrigger)
      ) {
        continue;
      }

      if (htype === 'SAW_GEAR' || htype === 'WALL_BLADE_EMERGE') {
        if (!isBladeVisibleInRoom(haz, state.roomWidth, state.roomHeight)) continue;
        this.drawSunBakedBlade(ctx, haz, state.elapsedTime);
      } else if (htype === 'CHASING_SAW_BLADE') {
        if (haz.state === 'DORMANT' || haz.state === 'DELAY') continue;
        this.drawSunBakedBlade(ctx, haz, state.elapsedTime);
      } else if (htype === 'WALL_TRIDENT') {
        if (haz.state === 'DORMANT' || haz.state === 'DELAY') continue;
        this.drawWallTrident(ctx, haz, state.roomWidth, state.roomHeight);
      } else if (htype === 'CHASING_SPIKE_WALL') {
        const isLeftward = (haz.def.dashTargetX ?? 450) < haz.def.x;
        ctx.fillStyle = world.palette.tilePrimary;
        if (!isLeftward) {
          ctx.fillRect(hx, hy, hw - 8, hh);
          ctx.fillStyle = world.palette.tileBorder;
          ctx.fillRect(hx + hw - 10, hy, 2, hh);
          for (let sy = hy + 6; sy <= hy + hh - 14; sy += 14) {
            ctx.fillStyle = COL_DANGER_DARK;
            ctx.fillRect(hx + hw - 8, sy, 3, 10);
            ctx.fillStyle = COL_DANGER;
            ctx.fillRect(hx + hw - 5, sy + 2, 3, 6);
            ctx.fillStyle = COL_DANGER_TIP;
            ctx.fillRect(hx + hw - 2, sy + 4, 2, 2);
          }
        } else {
          ctx.fillRect(hx + 8, hy, hw - 8, hh);
          ctx.fillStyle = world.palette.tileBorder;
          ctx.fillRect(hx + 8, hy, 2, hh);
          for (let sy = hy + 6; sy <= hy + hh - 14; sy += 14) {
            ctx.fillStyle = COL_DANGER_DARK;
            ctx.fillRect(hx + 5, sy, 3, 10);
            ctx.fillStyle = COL_DANGER;
            ctx.fillRect(hx + 2, sy + 2, 3, 6);
            ctx.fillStyle = COL_DANGER_TIP;
            ctx.fillRect(hx, sy + 4, 2, 2);
          }
        }
      } else if (
        htype === 'CEILING_SPIKES' ||
        htype === 'FALLING_CEILING_SPIKE'
      ) {
        if (haz.state === 'ACTIVE') {
          this.drawCrimsonCeilingSpikes(ctx, hx, hy, hw, hh);
        }
      } else if (
        htype === 'POPUP_SPIKES' ||
        htype === 'FOLLOWING_SPIKES' ||
        htype === 'MOVING_SPIKES' ||
        htype === 'RETRACTING_SPIKES'
      ) {
        if (haz.state === 'ACTIVE') {
          this.drawCrimsonFloorSpikes(ctx, hx, hy, hw, hh, haz.emergeProgress ?? 1);
        }
      } else {
        this.drawCrimsonFloorSpikes(ctx, hx, hy, hw, hh, haz.emergeProgress ?? 1);
      }
    }
  }

  private drawSunBakedBlade(
    ctx: CanvasRenderingContext2D,
    haz: RoomRuntimeState['hazards'][number],
    elapsedTime: number
  ): void {
    const hx = Math.round(haz.currentX);
    const hy = Math.round(haz.currentY);
    const hw = haz.def.w;
    const hh = haz.def.h;
    const cx = hx + hw * 0.5;
    const cy = hy + hh * 0.5;
    const rad = Math.min(hw, hh) * 0.5;
    const spin = haz.spinAngle ?? elapsedTime * 11;

    // 10 Sun-Baked Vault serrated crimson teeth
    for (let t = 0; t < 10; t++) {
      const a = spin + ((Math.PI * 2) / 10) * t;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a - 0.22) * (rad * 0.7), cy + Math.sin(a - 0.22) * (rad * 0.7));
      ctx.lineTo(cx + Math.cos(a) * (rad * 1.14), cy + Math.sin(a) * (rad * 1.14));
      ctx.lineTo(cx + Math.cos(a + 0.22) * (rad * 0.7), cy + Math.sin(a + 0.22) * (rad * 0.7));
      ctx.closePath();
      ctx.fillStyle = t % 2 === 0 ? COL_DANGER : COL_DANGER_HIGHLIGHT;
      ctx.fill();
    }

    // Warm cream disc + espresso mechanical hub + golden axle pin
    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.76, 0, Math.PI * 2);
    ctx.fillStyle = COL_STEEL_BRIGHT;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = COL_STEEL;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, rad * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = COL_HUB;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(1.8, rad * 0.14), 0, Math.PI * 2);
    ctx.fillStyle = COL_DANGER_TIP;
    ctx.fill();
  }

  private drawWallTrident(
    ctx: CanvasRenderingContext2D,
    haz: RoomRuntimeState['hazards'][number],
    roomWidth: number,
    roomHeight: number
  ): void {
    const hx = Math.round(haz.currentX);
    const hy = Math.round(haz.currentY);
    const hw = haz.def.w;
    const hh = haz.def.h;

    if (isVerticalTrident(haz.def)) {
      const targetY = haz.def.dashTargetY ?? hy + 100;
      const oy = haz.def.y;
      const pointingDown = targetY > oy;
      const visTop = Math.max(24, hy);
      const visBot = Math.min(roomHeight - 12, hy + hh);
      if (visBot <= visTop + 2) return;
      const shaftW = 4;
      const shaftX = hx + (hw - shaftW) * 0.5;
      if (pointingDown) {
        const headLen = 16;
        const shaftEnd = Math.min(visBot, hy + hh - headLen);
        if (shaftEnd > visTop) {
          ctx.fillStyle = COL_STEEL;
          ctx.fillRect(shaftX, visTop, shaftW, shaftEnd - visTop);
          ctx.fillStyle = COL_STEEL_BRIGHT;
          ctx.fillRect(shaftX + 1, visTop, 2, shaftEnd - visTop);
        }
        const crownY = Math.min(visBot - 4, hy + hh - headLen);
        ctx.fillStyle = COL_HUB;
        ctx.fillRect(hx + 1, crownY, hw - 2, 4);
        ctx.fillStyle = COL_DANGER_DARK;
        ctx.fillRect(hx + 2, crownY + 1, hw - 4, 2);
        const prongY = crownY + 4;
        const prongH = Math.max(0, Math.min(12, visBot - prongY));
        if (prongH > 0) {
          ctx.fillStyle = COL_DANGER;
          ctx.fillRect(hx, prongY, 4, prongH);
          ctx.fillRect(hx + hw - 4, prongY, 4, prongH);
          ctx.fillStyle = COL_DANGER_TIP;
          ctx.fillRect(shaftX, prongY, shaftW, Math.min(15, Math.max(0, visBot - prongY)));
        }
      } else {
        const headLen = 16;
        const shaftStart = Math.max(visTop, hy + headLen);
        if (visBot > shaftStart) {
          ctx.fillStyle = COL_STEEL;
          ctx.fillRect(shaftX, shaftStart, shaftW, visBot - shaftStart);
          ctx.fillStyle = COL_STEEL_BRIGHT;
          ctx.fillRect(shaftX + 1, shaftStart, 2, visBot - shaftStart);
        }
        const crownY = Math.max(visTop, hy + headLen - 4);
        ctx.fillStyle = COL_HUB;
        ctx.fillRect(hx + 1, crownY, hw - 2, 4);
        ctx.fillStyle = COL_DANGER_DARK;
        ctx.fillRect(hx + 2, crownY + 1, hw - 4, 2);
        const prongH = Math.max(0, Math.min(12, crownY - visTop));
        if (prongH > 0) {
          ctx.fillStyle = COL_DANGER;
          ctx.fillRect(hx, Math.max(visTop, hy + 2), 4, prongH);
          ctx.fillRect(hx + hw - 4, Math.max(visTop, hy + 2), 4, prongH);
          ctx.fillStyle = COL_DANGER_TIP;
          ctx.fillRect(shaftX, Math.max(visTop, hy), shaftW, Math.min(15, crownY - visTop));
        }
      }
      return;
    }

    // Horizontal trident clamped strictly within [16 .. roomWidth - 16]
    const targetX = haz.def.dashTargetX ?? hx;
    const ox = haz.def.x;
    const pointingLeft = targetX < ox;
    const visLeft = Math.max(16, hx);
    const visRight = Math.min(roomWidth - 16, hx + hw);
    if (visRight <= visLeft + 2) return;
    const shaftH = 4;
    const shaftY = hy + (hh - shaftH) * 0.5;

    if (pointingLeft) {
      const headLen = 16;
      const shaftStart = Math.max(visLeft, hx + headLen);
      if (visRight > shaftStart) {
        ctx.fillStyle = COL_STEEL;
        ctx.fillRect(shaftStart, shaftY, visRight - shaftStart, shaftH);
        ctx.fillStyle = COL_STEEL_BRIGHT;
        ctx.fillRect(shaftStart, shaftY + 1, visRight - shaftStart, 2);
      }
      const crownX = Math.max(visLeft, hx + headLen - 4);
      ctx.fillStyle = COL_HUB;
      ctx.fillRect(crownX, hy + 1, 4, hh - 2);
      ctx.fillStyle = COL_DANGER_DARK;
      ctx.fillRect(crownX + 1, hy + 2, 2, hh - 4);
      const prongW = Math.max(0, Math.min(12, crownX - visLeft));
      ctx.fillStyle = COL_DANGER;
      ctx.fillRect(Math.max(visLeft, hx + 2), hy, prongW, 4);
      ctx.fillRect(Math.max(visLeft, hx + 2), hy + hh - 4, prongW, 4);
      ctx.fillStyle = COL_DANGER_TIP;
      ctx.fillRect(Math.max(visLeft, hx), shaftY, Math.min(15, Math.max(0, crownX - visLeft)), shaftH);
    } else {
      const headLen = 16;
      const shaftEnd = Math.min(visRight, hx + hw - headLen);
      if (shaftEnd > visLeft) {
        ctx.fillStyle = COL_STEEL;
        ctx.fillRect(visLeft, shaftY, shaftEnd - visLeft, shaftH);
        ctx.fillStyle = COL_STEEL_BRIGHT;
        ctx.fillRect(visLeft, shaftY + 1, shaftEnd - visLeft, 2);
      }
      const crownX = Math.min(visRight - 4, hx + hw - headLen);
      ctx.fillStyle = COL_HUB;
      ctx.fillRect(crownX, hy + 1, 4, hh - 2);
      ctx.fillStyle = COL_DANGER_DARK;
      ctx.fillRect(crownX + 1, hy + 2, 2, hh - 4);
      const prongStart = crownX + 4;
      const prongW = Math.max(0, Math.min(12, visRight - prongStart));
      if (prongW > 0) {
        ctx.fillStyle = COL_DANGER;
        ctx.fillRect(prongStart, hy, prongW, 4);
        ctx.fillRect(prongStart, hy + hh - 4, prongW, 4);
        ctx.fillStyle = COL_DANGER_TIP;
        ctx.fillRect(prongStart, shaftY, Math.min(15, Math.max(0, visRight - prongStart)), shaftH);
      }
    }
  }

  private drawCrimsonFloorSpikes(
    ctx: CanvasRenderingContext2D,
    hx: number,
    hy: number,
    hw: number,
    hh: number,
    emergeProgress = 1
  ): void {
    const clampedEmerge = Math.max(0, Math.min(1, emergeProgress));
    if (clampedEmerge <= 0.01) return;
    const visH = Math.max(2, hh * clampedEmerge);
    const floorY = hy + hh;
    const visTop = floorY - visH;
    const step = 12;
    const count = Math.max(1, Math.floor(hw / step));
    const toothW = hw / count;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const x0 = hx + i * toothW + 0.5;
      const x1 = hx + (i + 1) * toothW - 0.5;
      const xm = (x0 + x1) * 0.5;
      // Dark base shadow
      ctx.fillStyle = COL_DANGER_DARK;
      ctx.fillRect(x0, floorY - Math.min(2, visH), Math.max(1, x1 - x0), Math.min(2, visH));
      // Crimson blade triangle
      ctx.fillStyle = COL_DANGER;
      ctx.beginPath();
      ctx.moveTo(x0, floorY);
      ctx.lineTo(xm, visTop);
      ctx.lineTo(x1, floorY);
      ctx.closePath();
      ctx.fill();
      // Inner crimson highlight edge
      ctx.fillStyle = COL_DANGER_HIGHLIGHT;
      ctx.beginPath();
      ctx.moveTo(xm - Math.max(1, toothW * 0.14), floorY - 1);
      ctx.lineTo(xm, visTop);
      ctx.lineTo(xm + Math.max(1, toothW * 0.14), floorY - 1);
      ctx.closePath();
      ctx.fill();
      // Sharp bright tip
      ctx.fillStyle = COL_DANGER_TIP;
      ctx.fillRect(Math.round(xm) - 1, Math.round(visTop), 2, Math.min(2, visH));
    }
    ctx.restore();
  }

  private drawCrimsonCeilingSpikes(
    ctx: CanvasRenderingContext2D,
    hx: number,
    hy: number,
    hw: number,
    hh: number
  ): void {
    const step = 12;
    const count = Math.max(1, Math.floor(hw / step));
    const toothW = hw / count;
    const tipY = hy + hh;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const x0 = hx + i * toothW + 0.5;
      const x1 = hx + (i + 1) * toothW - 0.5;
      const xm = (x0 + x1) * 0.5;
      ctx.fillStyle = COL_DANGER_DARK;
      ctx.fillRect(x0, hy, Math.max(1, x1 - x0), Math.min(2, hh));
      ctx.fillStyle = COL_DANGER;
      ctx.beginPath();
      ctx.moveTo(x0, hy);
      ctx.lineTo(xm, tipY);
      ctx.lineTo(x1, hy);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = COL_DANGER_HIGHLIGHT;
      ctx.beginPath();
      ctx.moveTo(xm - Math.max(1, toothW * 0.14), hy + 1);
      ctx.lineTo(xm, tipY);
      ctx.lineTo(xm + Math.max(1, toothW * 0.14), hy + 1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = COL_DANGER_TIP;
      ctx.fillRect(Math.round(xm) - 1, Math.round(tipY) - 2, 2, Math.min(2, hh));
    }
    ctx.restore();
  }

  private drawCavernBackdropDetails(
    ctx: CanvasRenderingContext2D,
    world: WorldDefinition,
    state: RoomRuntimeState,
    camX: number,
    camY: number
  ): void {
    const lvlNum = state.level.number;
    const blueprint = getWorldBlueprintTheme(world.number);
    const gridOffsetX = Math.round(camX * 0.5);
    const gridOffsetY = Math.round(camY * 0.5);
    const parallaxOffsetX = Math.round(camX * 0.25);

    // Architectural blueprint grid lines (32px)
    ctx.fillStyle = blueprint.gridLine;
    for (let gx = -(gridOffsetX % 32); gx < LOGICAL_WIDTH; gx += 32) {
      ctx.fillRect(gx, 0, 1, LOGICAL_HEIGHT);
    }
    for (let gy = -(gridOffsetY % 32); gy < LOGICAL_HEIGHT; gy += 32) {
      ctx.fillRect(0, gy, LOGICAL_WIDTH, 1);
    }

    // Hairline crosshair (+) markers at 128px architectural intersections
    ctx.fillStyle = blueprint.crosshair;
    for (let gx = -(gridOffsetX % 128) + 64; gx < LOGICAL_WIDTH; gx += 128) {
      for (let gy = -(gridOffsetY % 128) + 64; gy < LOGICAL_HEIGHT; gy += 128) {
        ctx.fillRect(gx - 3, gy, 7, 1);
        ctx.fillRect(gx, gy - 3, 1, 7);
      }
    }

    // Subtle stone columns for cavern depth
    ctx.fillStyle = 'rgba(24, 18, 12, 0.06)';
    for (let bx = -120; bx < LOGICAL_WIDTH + 180; bx += 160) {
      const rx = bx - (parallaxOffsetX % 160);
      ctx.fillRect(rx, 24, 22, LOGICAL_HEIGHT - 24);
      ctx.fillRect(rx - 5, 24, 32, 10);
    }

    const motif = lvlNum % 4;
    if (motif === 0 || motif === 2) {
      for (let bx = 48; bx < LOGICAL_WIDTH + 96; bx += 192) {
        const rx = bx - (parallaxOffsetX % 192);
        ctx.fillStyle = 'rgba(24, 18, 12, 0.05)';
        ctx.fillRect(rx, 84, 52, 92);
        ctx.fillStyle = 'rgba(245, 199, 36, 0.05)';
        ctx.fillRect(rx + 8, 92, 36, 76);
      }
    }
  }

  private drawIdenticalDoor(
    ctx: CanvasRenderingContext2D,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
    elapsedTime: number,
    openAmount: number,
    alpha: number
  ): void {
    if (alpha <= 0.01) return;
    const a = Math.max(0, Math.min(1, alpha));
    const op = Math.max(0, Math.min(1, openAmount));
    const breath = 0.5 + 0.5 * Math.sin(elapsedTime * 3.0);

    ctx.save();
    ctx.globalAlpha = a;

    // Subtle warm doorway aura
    ctx.fillStyle = `rgba(255, 210, 28, ${(0.08 + 0.04 * breath).toFixed(3)})`;
    ctx.fillRect(dx - 3, dy - 3, dw + 6, dh + 3);

    // Outer golden pixel frame
    ctx.fillStyle = COL_FRAME_GOLD;
    ctx.fillRect(dx, dy, dw, dh);
    ctx.fillStyle = COL_FRAME_LIGHT;
    ctx.fillRect(dx + 1, dy + 1, dw - 2, 2);

    // Recessed doorway interior
    const innerX = dx + 4;
    const innerY = dy + 4;
    const innerW = dw - 8;
    const innerH = dh - 4;
    ctx.fillStyle = COL_INTERIOR_DARK;
    ctx.fillRect(innerX, innerY, innerW, innerH);

    if (op > 0.02) {
      ctx.fillStyle = `rgba(66, 40, 20, ${(0.55 * op).toFixed(3)})`;
      ctx.fillRect(innerX + 2, innerY + 2, innerW - 4, innerH - 3);
    }

    // Sliding door leaf (0.0 closed -> 1.0 fully open)
    const leafW = Math.round(innerW * (1 - op));
    if (leafW >= 1.5) {
      ctx.fillStyle = COL_WOOD_OUTER;
      ctx.fillRect(innerX, innerY, leafW, innerH);
      if (leafW > 4) {
        ctx.fillStyle = COL_WOOD_INNER;
        ctx.fillRect(innerX + 1.5, innerY + 1.5, leafW - 3, innerH - 2);
      }
      if (leafW > 8) {
        ctx.fillStyle = COL_WOOD_SEAM;
        ctx.fillRect(innerX + Math.floor(leafW * 0.5), innerY + 2, 1, innerH - 3);
      }
      if (leafW > 5) {
        const knobX = innerX + Math.max(2, leafW - 5);
        ctx.fillStyle = COL_FRAME_GOLD;
        ctx.fillRect(knobX, dy + Math.floor(dh * 0.52), 2.5, 3.5);
      }
    }

    ctx.restore();
  }

  private drawDoorFrameOverlay(
    ctx: CanvasRenderingContext2D,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
    openAmount: number,
    alpha: number
  ): void {
    if (alpha <= 0.01) return;
    const a = Math.max(0, Math.min(1, alpha));
    const op = Math.max(0, Math.min(1, openAmount));

    ctx.save();
    ctx.globalAlpha = a;

    // Foreground lintel & jamb pillars
    ctx.fillStyle = COL_FRAME_GOLD;
    ctx.fillRect(dx, dy, dw, 4);
    ctx.fillRect(dx, dy, 4, dh);
    ctx.fillRect(dx + dw - 4, dy, 4, dh);

    ctx.fillStyle = COL_FRAME_LIGHT;
    ctx.fillRect(dx + 1, dy + 1, dw - 2, 2);

    ctx.fillStyle = COL_FRAME_DARK;
    ctx.fillRect(dx + 3, dy + 4, 1, dh - 4);
    ctx.fillRect(dx + dw - 4, dy + 4, 1, dh - 4);

    if (op < 0.96) {
      const innerX = dx + 4;
      const innerY = dy + 4;
      const innerW = dw - 8;
      const innerH = dh - 4;
      const leafW = Math.round(innerW * (1 - op));
      if (leafW >= 1.5) {
        ctx.fillStyle = COL_WOOD_OUTER;
        ctx.fillRect(innerX, innerY, leafW, innerH);
        if (leafW > 4) {
          ctx.fillStyle = COL_WOOD_INNER;
          ctx.fillRect(innerX + 1.5, innerY + 1.5, leafW - 3, innerH - 2);
        }
      }
    }

    ctx.restore();
  }

  private drawCharacterSprite(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    facing: 1 | -1,
    gravityDir: 1 | -1,
    scaleX: number,
    scaleY: number,
    animState: string,
    distanceWalked: number,
    char: CharacterDefinition,
    isGhost: boolean
  ): void {
    ctx.save();
    const cx = x + w / 2;
    const cy = gravityDir === 1 ? y + h : y;
    ctx.translate(cx, cy);
    ctx.scale(facing * scaleX, gravityDir * scaleY);

    const bob =
      animState === 'run' ? Math.round(Math.sin(distanceWalked * 0.25) * 1.2) : 0;
    const bx = -w / 2;
    const by = -h + bob;

    if (animState === 'death') {
      ctx.fillStyle = COL_DANGER;
      ctx.fillRect(bx - 1, by - 1, w + 2, h + 1);
      ctx.fillStyle = '#FCA5A5';
      ctx.fillRect(bx + 1, by + 2, w - 2, h - 6);
      ctx.restore();
      return;
    }

    if (char.id === 'char_pip') {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx + 6, by - 4, 4, 2);
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(bx, by, w, h - 4);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(bx + 3, by + 3, w - 5, 6);
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx + 5, by + 5, 2, 2);
      ctx.fillRect(bx + 10, by + 5, 2, 2);
    } else if (char.id === 'char_mira') {
      ctx.fillStyle = '#E53935';
      ctx.fillRect(bx, by, w, 10);
      ctx.fillStyle = '#FFF4D9';
      ctx.fillRect(bx + 4, by + 4, w - 5, 6);
      ctx.fillStyle = '#180D07';
      ctx.fillRect(bx + 6, by + 5, 2, 3);
      ctx.fillRect(bx + 11, by + 5, 2, 3);
      ctx.fillStyle = '#7A2018';
      ctx.fillRect(bx + 1, by + 10, w - 2, h - 14);
    } else if (char.id === 'char_bolt') {
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(bx, by, w, 5);
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(bx + 1, by + 3, w - 2, 3);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(bx + 3, by + 6, w - 4, 5);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(bx + 6, by + 7, 2, 3);
      ctx.fillRect(bx + 11, by + 7, 2, 3);
      ctx.fillStyle = '#EA580C';
      ctx.fillRect(bx + 1, by + 11, w - 2, h - 15);
    } else if (char.id === 'char_echo' || isGhost) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(bx, by, w, h - 3);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(bx + 5, by + 5, 2, 4);
      ctx.fillRect(bx + 10, by + 5, 2, 4);
    } else {
      // Niko: Espresso silhouette with crimson scarf (#E63946) & cyan/cream eyes
      const scarfFlutter = animState === 'run' || animState === 'jump' || animState === 'fall' ? -2 : 0;
      // Fluttering crimson scarf tail behind runner
      ctx.fillStyle = '#E63946';
      ctx.fillRect(bx - 6, by + 7 + scarfFlutter, 7, 3);
      ctx.fillRect(bx - 8, by + 8 + scarfFlutter, 3, 2);

      // Espresso silhouette body & head
      ctx.fillStyle = '#18120C';
      ctx.fillRect(bx + 2, by, w - 4, 3);
      ctx.fillRect(bx + 1, by + 2, w - 2, 8);
      ctx.fillRect(bx + 2, by + 10, w - 4, h - 14);
      // Dynamic arms
      ctx.fillRect(bx - 1, by + 11, 3, 4);
      ctx.fillRect(bx + w - 2, by + 10, 3, 4);

      // Crimson collar wrap
      ctx.fillStyle = '#E63946';
      ctx.fillRect(bx + 2, by + 9, w - 4, 2);

      // High-contrast cyan-cream pixel eyes
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(bx + 6, by + 4, 2, 3);
      ctx.fillRect(bx + 11, by + 4, 2, 3);
    }

    const stepPhase =
      animState === 'run' ? Math.sin(distanceWalked * 0.3) : 0;
    const leftFootOffset = Math.round(stepPhase * 2);
    const rightFootOffset = Math.round(-stepPhase * 2);
    ctx.fillStyle = char.id === 'char_niko' ? '#18120C' : '#F8FAFC';
    ctx.fillRect(bx + 2 + leftFootOffset, -4, 3, 4);
    ctx.fillRect(bx + w - 5 + rightFootOffset, -4, 3, 4);

    ctx.restore();
  }
}
