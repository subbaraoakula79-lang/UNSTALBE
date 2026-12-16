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
  gravity: number;
}

const MAX_PARTICLES = 180;

// Level Devil flat-tactile palette constants matching Godot DoorVisual / BladeBehaviorSystem / GameRoomController
const COL_DANGER = '#DF4A3E';
const COL_DANGER_DARK = '#A82F25';
const COL_DANGER_TIP = '#F4B829';
const COL_DANGER_HIGHLIGHT = '#EC5B4F';
const COL_STEEL = '#B4AC96';
const COL_STEEL_BRIGHT = '#FBF8F0';
const COL_HUB = '#16141A';
const COL_FRAME_GOLD = '#F4B829';
const COL_FRAME_LIGHT = '#FBF8F0';
const COL_FRAME_DARK = '#B88412';
const COL_WOOD_OUTER = '#2C2733';
const COL_WOOD_INNER = '#232029';
const COL_WOOD_SEAM = '#16141A';
const COL_INTERIOR_DARK = '#16141A';
const COL_INTERIOR_GLOW = '#3A3442';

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
        gravity: 180,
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
      p.gravity = 180;
    }
  }

  public spawnTrailParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    color: string,
    size = 3.2,
    life = 0.26,
    gravity = 24
  ): void {
    const p = this.particles[this.ringCursor];
    this.ringCursor = (this.ringCursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.maxLife = life;
    p.life = life;
    p.size = size;
    p.color = color;
    p.gravity = gravity;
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
      p.vy += p.gravity * dt;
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

    // No boss construct in any level (Level 20 is an 8-chamber vault finale)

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
        ctx.fillStyle = '#16141A';
        ctx.fillRect(x, y, w, h);

        // Flush Deep Ink terrain edges matching Godot GameRoomController.gd
        const canSkipEdges =
          plat.crumbleState === 'STABLE' &&
          !plat.def.moveAxis &&
          !plat.localTriggered;
        const joinTop = canSkipEdges && this.hasNormalNeighbor(state, plat, 'top');
        const joinBot = canSkipEdges && this.hasNormalNeighbor(state, plat, 'bottom');
        const joinL = canSkipEdges && this.hasNormalNeighbor(state, plat, 'left');
        const joinR = canSkipEdges && this.hasNormalNeighbor(state, plat, 'right');

        if (!joinTop && y > 18) {
          ctx.fillStyle = '#2C2733';
          ctx.fillRect(x, y, w, 2);
        }
        ctx.fillStyle = '#0D0B10';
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

    // (World Fragment collectible removed per PDF spec)

    // 7. Identical Lethal Fake Doors + Real Exit Door (100% indistinguishable visuals; zero keys)
    for (const fd of state.fakeDoors) {
      if (!fd.visible) continue;
      this.drawIdenticalDoor(
        ctx,
        Math.round(fd.currentX),
        Math.round(fd.currentY),
        fd.def.w,
        fd.def.h,
        state.elapsedTime,
        0,
        1
      );
    }
    const activeDoor = state.doorSequence[state.doorSequenceIndex];
    const doorVisible =
      activeDoor &&
      (activeDoor.state === 'APPEARING' ||
        activeDoor.state === 'VISIBLE' ||
        activeDoor.state === 'VANISHING' ||
        activeDoor.state === 'ENTERING');
    if (doorVisible && activeDoor) {
      const popT = Math.max(0, Math.min(1, (state.doorPopTimer ?? 0) / 0.08));
      this.drawIdenticalDoor(
        ctx,
        Math.round(activeDoor.currentX),
        Math.round(activeDoor.currentY),
        activeDoor.def.w,
        activeDoor.def.h,
        state.elapsedTime,
        state.doorOpenAmount,
        state.doorAnimAlpha,
        popT
      );
    }

    // 7b. Level 13 Trap Shadow trailing echo silhouette (0.34s behind player inside Trap Shadow Hall)
    if (
      state.level.id === 'level_013' &&
      state.shadowTrail &&
      state.shadowTrail.length > 0 &&
      !state.player.isDead &&
      state.doorEntryPhase === ''
    ) {
      const targetSt = state.elapsedTime - 0.34;
      let bestSample: { t: number; x: number; y: number; facing: 1 | -1 } | null = null;
      for (const sample of state.shadowTrail) {
        if (sample.t <= targetSt) bestSample = sample;
      }
      if (bestSample) {
        const sx = Math.round(bestSample.x);
        const sy = Math.round(bestSample.y);
        if (Math.abs(sx - state.player.x) > 3 || Math.abs(sy - state.player.y) > 3) {
          const pw = state.player.w;
          const ph = state.player.h;
          ctx.fillStyle = 'rgba(13, 8, 5, 0.56)';
          ctx.fillRect(sx + 2, sy, pw - 4, 9);
          ctx.fillStyle = 'rgba(13, 8, 5, 0.48)';
          ctx.fillRect(sx + 3, sy + 9, pw - 6, 9);
          ctx.fillStyle = 'rgba(13, 8, 5, 0.42)';
          ctx.fillRect(sx + 3, sy + 18, 3, 4);
          ctx.fillRect(sx + pw - 6, sy + 18, 3, 4);
          const eyeX = bestSample.facing > 0 ? sx + pw - 6 : sx + 4;
          ctx.fillStyle = 'rgba(229, 57, 53, 0.85)';
          ctx.fillRect(eyeX, sy + 3, 2, 2);
          ctx.strokeStyle = 'rgba(229, 57, 53, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx + 1, sy, pw - 2, ph);
        }
      }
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

      if (
        haz.state === 'ACTIVE' &&
        haz.def.id.includes('shadow')
      ) {
        const shadowPulse = 0.3 + 0.14 * Math.sin(state.elapsedTime * 8);
        ctx.fillStyle = `rgba(13, 8, 5, ${shadowPulse.toFixed(3)})`;
        ctx.fillRect(hx - 2, hy + hh - 3, hw + 4, 4);
      }

      if (htype === 'SAW_GEAR' || htype === 'WALL_BLADE_EMERGE') {
        if (!isBladeVisibleInRoom(haz, state.roomWidth, state.roomHeight)) continue;
        const needsClip =
          haz.currentX - 2 < 16 ||
          haz.currentX + hw + 2 > state.roomWidth - 16 ||
          haz.currentY - 2 < 20 ||
          haz.currentY + hh + 2 > state.roomHeight - 8;
        if (needsClip) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(16, 20, Math.max(1, state.roomWidth - 32), Math.max(1, state.roomHeight - 28));
          ctx.clip();
          this.drawSunBakedBlade(ctx, haz, state.elapsedTime);
          ctx.restore();
        } else {
          this.drawSunBakedBlade(ctx, haz, state.elapsedTime);
        }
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

  private drawTaperedProng(
    ctx: CanvasRenderingContext2D,
    ax: number,
    ay: number,
    bx: number,
    by: number,
    tx: number,
    ty: number,
    colOuter: string,
    colInner: string
  ): void {
    ctx.fillStyle = colOuter;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx, by);
    ctx.closePath();
    ctx.fill();

    const midBaseX = (ax + bx) * 0.5;
    const midBaseY = (ay + by) * 0.5;
    const m1x = ax + (bx - ax) * 0.28 + (tx - (ax + (bx - ax) * 0.28)) * 0.3;
    const m1y = ay + (by - ay) * 0.28 + (ty - (ay + (by - ay) * 0.28)) * 0.3;
    const m2x = ax + (bx - ax) * 0.72 + (tx - (ax + (bx - ax) * 0.72)) * 0.3;
    const m2y = ay + (by - ay) * 0.72 + (ty - (ay + (by - ay) * 0.72)) * 0.3;
    const tipInX = tx + (midBaseX - tx) * 0.12;
    const tipInY = ty + (midBaseY - ty) * 0.12;

    ctx.fillStyle = colInner;
    ctx.beginPath();
    ctx.moveTo(m1x, m1y);
    ctx.lineTo(tipInX, tipInY);
    ctx.lineTo(m2x, m2y);
    ctx.closePath();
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
      const minY = pointingDown && typeof haz.def.slotCoord === 'number' ? haz.def.slotCoord : 24;
      const maxY =
        !pointingDown && typeof haz.def.slotCoord === 'number'
          ? haz.def.slotCoord
          : roomHeight - 12;
      const visTop = Math.max(minY, hy);
      const visBot = Math.min(maxY, hy + hh);
      if (visBot <= visTop + 2) return;

      ctx.save();
      ctx.beginPath();
      ctx.rect(hx - 2, visTop, hw + 4, visBot - visTop);
      ctx.clip();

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
        const crownY = hy + hh - headLen;
        ctx.fillStyle = COL_HUB;
        ctx.fillRect(hx + 1, crownY, hw - 2, 4);
        ctx.fillStyle = COL_DANGER_DARK;
        ctx.fillRect(hx + 2, crownY + 1, hw - 4, 2);
        const prongY = crownY + 4;
        if (visBot > prongY) {
          this.drawTaperedProng(ctx, hx, prongY, hx + 4.5, prongY, hx + 1.5, prongY + 11.5, COL_DANGER, COL_DANGER_TIP);
          this.drawTaperedProng(ctx, hx + hw - 4.5, prongY, hx + hw, prongY, hx + hw - 1.5, prongY + 11.5, COL_DANGER, COL_DANGER_TIP);
          this.drawTaperedProng(ctx, shaftX - 1, prongY, shaftX + shaftW + 1, prongY, hx + hw * 0.5, hy + hh, COL_DANGER_DARK, COL_DANGER_TIP);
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
        const crownY = hy + headLen - 4;
        ctx.fillStyle = COL_HUB;
        ctx.fillRect(hx + 1, crownY, hw - 2, 4);
        ctx.fillStyle = COL_DANGER_DARK;
        ctx.fillRect(hx + 2, crownY + 1, hw - 4, 2);
        if (visTop < crownY) {
          this.drawTaperedProng(ctx, hx, crownY, hx + 4.5, crownY, hx + 1.5, crownY - 11.5, COL_DANGER, COL_DANGER_TIP);
          this.drawTaperedProng(ctx, hx + hw - 4.5, crownY, hx + hw, crownY, hx + hw - 1.5, crownY - 11.5, COL_DANGER, COL_DANGER_TIP);
          this.drawTaperedProng(ctx, shaftX - 1, crownY, shaftX + shaftW + 1, crownY, hx + hw * 0.5, hy, COL_DANGER_DARK, COL_DANGER_TIP);
        }
      }
      ctx.restore();
      return;
    }

    // Horizontal trident clamped strictly within wall slot boundaries
    const targetX = haz.def.dashTargetX ?? hx;
    const ox = haz.def.x;
    const pointingLeft = targetX < ox;
    const minX = !pointingLeft && typeof haz.def.slotCoord === 'number' ? haz.def.slotCoord : 16;
    const maxX =
      pointingLeft && typeof haz.def.slotCoord === 'number'
        ? haz.def.slotCoord
        : roomWidth - 16;
    const visLeft = Math.max(minX, hx);
    const visRight = Math.min(maxX, hx + hw);
    if (visRight <= visLeft + 2) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(visLeft, hy - 2, visRight - visLeft, hh + 4);
    ctx.clip();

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
      const crownX = hx + headLen - 4;
      ctx.fillStyle = COL_HUB;
      ctx.fillRect(crownX, hy + 1, 4, hh - 2);
      ctx.fillStyle = COL_DANGER_DARK;
      ctx.fillRect(crownX + 1, hy + 2, 2, hh - 4);
      if (visLeft < crownX) {
        this.drawTaperedProng(ctx, crownX, hy, crownX, hy + 4.5, crownX - 11.5, hy + 1.5, COL_DANGER, COL_DANGER_TIP);
        this.drawTaperedProng(ctx, crownX, hy + hh - 4.5, crownX, hy + hh, crownX - 11.5, hy + hh - 1.5, COL_DANGER, COL_DANGER_TIP);
        this.drawTaperedProng(ctx, crownX, shaftY - 1, crownX, shaftY + shaftH + 1, hx, hy + hh * 0.5, COL_DANGER_DARK, COL_DANGER_TIP);
      }
    } else {
      const headLen = 16;
      const shaftEnd = Math.min(visRight, hx + hw - headLen);
      if (shaftEnd > visLeft) {
        ctx.fillStyle = COL_STEEL;
        ctx.fillRect(visLeft, shaftY, shaftEnd - visLeft, shaftH);
        ctx.fillStyle = COL_STEEL_BRIGHT;
        ctx.fillRect(visLeft, shaftY + 1, shaftEnd - visLeft, 2);
      }
      const crownX = hx + hw - headLen;
      ctx.fillStyle = COL_HUB;
      ctx.fillRect(crownX, hy + 1, 4, hh - 2);
      ctx.fillStyle = COL_DANGER_DARK;
      ctx.fillRect(crownX + 1, hy + 2, 2, hh - 4);
      const prongStart = crownX + 4;
      if (visRight > prongStart) {
        this.drawTaperedProng(ctx, prongStart, hy, prongStart, hy + 4.5, prongStart + 11.5, hy + 1.5, COL_DANGER, COL_DANGER_TIP);
        this.drawTaperedProng(ctx, prongStart, hy + hh - 4.5, prongStart, hy + hh, prongStart + 11.5, hy + hh - 1.5, COL_DANGER, COL_DANGER_TIP);
        this.drawTaperedProng(ctx, prongStart, shaftY - 1, prongStart, shaftY + shaftH + 1, hx + hw, hy + hh * 0.5, COL_DANGER_DARK, COL_DANGER_TIP);
      }
    }
    ctx.restore();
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
      // High-contrast espresso outline matching native Android renderer
      ctx.fillStyle = '#180D07';
      ctx.beginPath();
      ctx.moveTo(x0 - 0.5, floorY + 0.5);
      ctx.lineTo(xm, visTop - 1);
      ctx.lineTo(x1 + 0.5, floorY + 0.5);
      ctx.closePath();
      ctx.fill();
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
      ctx.fillStyle = '#180D07';
      ctx.beginPath();
      ctx.moveTo(x0 - 0.5, hy - 0.5);
      ctx.lineTo(xm, tipY + 1);
      ctx.lineTo(x1 + 0.5, hy - 0.5);
      ctx.closePath();
      ctx.fill();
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
    _world: WorldDefinition,
    state: RoomRuntimeState,
    camX: number,
    _camY: number
  ): void {
    const lvlNum = state.level.number;
    const parallaxOffsetX = Math.round(camX * 0.2);

    // Subtle distant vault stone silhouettes (zero blueprint grid clutter)
    ctx.fillStyle = 'rgba(24, 18, 12, 0.04)';
    for (let bx = -120; bx < LOGICAL_WIDTH + 180; bx += 180) {
      const rx = bx - (parallaxOffsetX % 180);
      ctx.fillRect(rx, 24, 24, LOGICAL_HEIGHT - 24);
      ctx.fillRect(rx - 4, 24, 32, 10);
    }

    if (lvlNum % 2 === 0) {
      ctx.fillStyle = 'rgba(24, 18, 12, 0.032)';
      for (let bx = 56; bx < LOGICAL_WIDTH + 112; bx += 224) {
        const rx = bx - (parallaxOffsetX % 224);
        ctx.fillRect(rx, 88, 48, 86);
      }
    }
  }

  private drawIdenticalDoor(
    ctx: CanvasRenderingContext2D,
    dxRaw: number,
    dyRaw: number,
    dwRaw: number,
    dhRaw: number,
    _elapsedTime: number,
    openAmount: number,
    alpha: number,
    popT = 0
  ): void {
    if (alpha <= 0.01) return;
    const a = Math.max(0, Math.min(1, alpha));
    const op = Math.max(0, Math.min(1, openAmount));
    const popX = 1 + 0.14 * popT;
    const popY = 1 - 0.12 * popT;
    const dw = Math.round(dwRaw * popX);
    const dh = Math.round(dhRaw * popY);
    const dx = Math.round(dxRaw + (dwRaw - dw) * 0.5);
    const dy = Math.round(dyRaw + (dhRaw - dh));

    ctx.save();
    ctx.globalAlpha = a;

    // Crisp 1px exterior outline + golden pixel frame (identical on genuine & decoy doors)
    ctx.fillStyle = '#0D0906';
    ctx.fillRect(dx - 1, dy - 1, dw + 2, dh + 1);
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
