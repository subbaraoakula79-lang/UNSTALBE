import { getCharacterById, getWorldById, LOGICAL_HEIGHT, LOGICAL_WIDTH } from './levelsData';
import { evaluateHazardVisibility } from './physicsEngine';
import { CharacterDefinition, CharacterId, RoomRuntimeState, WorldDefinition } from './types';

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

  public renderRoom(
    ctx: CanvasRenderingContext2D,
    state: RoomRuntimeState,
    characterId: CharacterId,
    reducedMotion: boolean
  ): void {
    const world = getWorldById(state.level.worldId);
    const character = getCharacterById(characterId);
    const isDistorted = state.realityState === 'DISTORTED';
    const pulseActive = state.player.abilityPulseTimer > 0;

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // 1. Decaying trauma*trauma camera shake (disabled if reducedMotion is enabled)
    if (!reducedMotion && state.cameraTrauma > 0.01) {
      const shakeMag = state.cameraTrauma * state.cameraTrauma * 5.0;
      const sx = Math.round((Math.random() * 2 - 1) * shakeMag);
      const sy = Math.round((Math.random() * 2 - 1) * shakeMag);
      ctx.translate(sx, sy);
    }

    // 2. Dynamic World & Per-Room Backdrop Gradient
    const bgTop = isDistorted ? world.palette.distortedBgTop : world.palette.bgTop;
    const bgBot = isDistorted ? world.palette.distortedBgBottom : world.palette.bgBottom;
    const grad = ctx.createLinearGradient(0, 16, 0, LOGICAL_HEIGHT - 36);
    grad.addColorStop(0, bgTop);
    grad.addColorStop(1, bgBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

    this.drawCavernBackdropDetails(ctx, world, state);

    // 3. Draw Gravity Reversal Zones
    for (const gz of state.level.gravityZones) {
      const isUp = gz.direction === -1;
      ctx.fillStyle = isUp
        ? 'rgba(56, 189, 248, 0.14)'
        : gz.reverseControls
        ? 'rgba(244, 63, 94, 0.14)'
        : 'rgba(168, 85, 247, 0.12)';
      ctx.fillRect(gz.x, gz.y, gz.w, gz.h);
    }

    // 4. Draw Teleport Pads with Animated Portal Beam & Rising Pixel Motes
    if (state.level.teleportPads) {
      for (const tp of state.level.teleportPads) {
        const pulse = Math.round(Math.sin(state.elapsedTime * 8) * 2);
        const baseColor = tp.isFakeTrap ? '#F43F5E' : '#22D3EE';
        const beamColor = tp.isFakeTrap
          ? 'rgba(244, 63, 94, 0.28)'
          : 'rgba(34, 211, 238, 0.28)';
        // Vertical energy beam
        ctx.fillStyle = beamColor;
        ctx.fillRect(tp.x + 2, tp.y - 14 + pulse, tp.w - 4, tp.h + 10);
        // Pedestal base
        ctx.fillStyle = '#0B0813';
        ctx.fillRect(tp.x - 2, tp.y + tp.h - 4, tp.w + 4, 4);
        ctx.fillStyle = baseColor;
        ctx.fillRect(tp.x, tp.y + tp.h - 5, tp.w, 3);
        // Rising portal motes
        const moteY = tp.y - 4 - Math.floor((state.elapsedTime * 28) % 16);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(tp.x + 4, moteY, 2, 2);
        ctx.fillRect(tp.x + tp.w - 6, moteY + 5, 2, 2);
      }
    }

    // 5. Draw Anchor Tile
    if (state.level.anchorTile) {
      const at = state.level.anchorTile;
      ctx.fillStyle = state.anchorActive ? world.palette.tileHighlight : world.palette.accent;
      ctx.fillRect(at.x, at.y, at.w, at.h);
      ctx.fillStyle = '#090710';
      ctx.fillRect(at.x + 4, at.y + 2, at.w - 8, 2);
    }

    // 6. Draw Trajectory Preview Rails
    const showRails = character.id === 'char_mira' || pulseActive;
    if (showRails) {
      for (const plat of state.platforms) {
        if (plat.def.moveAxis && plat.def.moveRange) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.38)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          if (plat.def.moveAxis === 'x') {
            ctx.moveTo(plat.def.x - plat.def.moveRange + plat.def.w / 2, plat.def.y + 8);
            ctx.lineTo(plat.def.x + plat.def.moveRange + plat.def.w / 2, plat.def.y + 8);
          } else {
            ctx.moveTo(plat.def.x + plat.def.w / 2, plat.def.y - plat.def.moveRange + 8);
            ctx.lineTo(plat.def.x + plat.def.w / 2, plat.def.y + plat.def.moveRange + 8);
          }
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }

    // 7. Draw Platforms & Solid Cavern Walls using World Palette & Surface Styling
    for (const plat of state.platforms) {
      const shakeX =
        plat.crumbleState === 'SHAKING' && !reducedMotion
          ? Math.round(Math.sin(state.elapsedTime * 55) * 2)
          : 0;
      const x = Math.round(plat.currentX) + shakeX;
      const y = Math.round(plat.currentY);
      const w = plat.def.w;
      const h = plat.def.h;
      const vis = plat.def.visibility ?? 'ALWAYS';

      if (plat.isSolid) {
        if (vis === 'INVISIBLE_CLUE' && !pulseActive) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.28)';
          ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
          continue;
        }

        let fillBody = world.palette.tilePrimary;
        let rimColor = world.palette.tileBorder;

        if (plat.crumbleState === 'SHAKING') {
          fillBody = '#2A1215';
          rimColor = '#F59E0B';
        } else if (plat.def.surfaceType === 'BOUNCE_PAD') {
          fillBody = '#1F1608';
          rimColor = '#FACC15';
        } else if (plat.def.surfaceType === 'ICE_SLIPPERY') {
          fillBody = '#0C2438';
          rimColor = '#38BDF8';
        } else if (typeof plat.def.crushProximityX === 'number') {
          fillBody = '#1C0D18';
          rimColor = '#FB7185';
        }

        // Solid dark cavern fill
        ctx.fillStyle = fillBody;
        ctx.fillRect(x, y, w, h);

        // Crisp 2px contour outline on exposed faces
        ctx.fillStyle = rimColor;
        if (y > 2) ctx.fillRect(x, y, w, 2);
        if (y + h < 350) ctx.fillRect(x, y + h - 2, w, 2);
        if (x > 2) ctx.fillRect(x, y, 2, h);
        if (x + w < 638) ctx.fillRect(x + w - 2, y, 2, h);

        // Special surface details: Bounce Pad coil spring
        if (plat.def.surfaceType === 'BOUNCE_PAD') {
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(x + 6, y - 2, w - 12, 2);
          ctx.fillStyle = '#F59E0B';
          for (let sx = x + 8; sx <= x + w - 10; sx += 8) {
            ctx.fillRect(sx, y + 2, 4, 3);
          }
        }

        // Special surface details: Ice Slippery sheen stripes
        if (plat.def.surfaceType === 'ICE_SLIPPERY') {
          ctx.fillStyle = '#E0F2FE';
          for (let sx = x + 8; sx <= x + w - 14; sx += 18) {
            ctx.fillRect(sx, y + 1, 8, 2);
          }
        }

        // Crumbling notch in center of top edge
        if (plat.def.crumbleAfterTouch || plat.def.fallOnTouch) {
          const midX = x + Math.floor(w / 2);
          ctx.fillStyle = '#361D59';
          ctx.fillRect(midX - 3, y, 6, 4);
          ctx.fillStyle = rimColor;
          ctx.fillRect(midX - 3, y + 3, 6, 2);
        }

        // Warning rivets on spike-sprouting platforms before spikes pop
        if (plat.def.becomesDangerousOnTouch && !plat.isDangerousNow) {
          ctx.fillStyle = plat.dangerTimer > 0 ? '#EF4444' : '#94A3B8';
          for (let rx = x + 8; rx <= x + w - 10; rx += 14) {
            ctx.fillRect(rx, y + 2, 3, 2);
          }
        }

        // If platform becomes dangerous on touch and is active, draw red spike tips on top
        if (plat.isDangerousNow) {
          this.drawCrimsonFloorSpikes(ctx, x + 4, y - 10, w - 8, 10);
        }
      } else {
        // Phased / Hollow / Un-materialized bridge outline
        ctx.strokeStyle =
          vis === 'APPEAR_ON_TRIGGER'
            ? world.palette.accent
            : world.palette.tileHighlight;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        ctx.setLineDash([]);
        ctx.lineWidth = 1;
      }
    }

    // 8. Draw Fake Exit Doors
    for (const fd of state.fakeDoors) {
      if (fd.triggered) {
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(fd.def.x, fd.def.y, fd.def.w, fd.def.h);
        ctx.setLineDash([]);
      } else {
        this.drawGoldenExitDoorBox(
          ctx,
          fd.def.x,
          fd.def.y,
          fd.def.w,
          fd.def.h,
          true,
          state.elapsedTime,
          true,
          0,
          0
        );
      }
    }

    // 9. Draw Traps & Hazards
    this.drawHazards(ctx, state, pulseActive, world);

    // 10. Draw World Fragment Collectible
    if (state.level.fragment && !state.fragmentCollected) {
      const fx = Math.round(state.level.fragment.x);
      const fy = Math.round(
        state.level.fragment.y + Math.sin(state.elapsedTime * 4) * 2
      );
      ctx.strokeStyle = world.palette.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(fx - 8, fy - 8, 16, 16);
      ctx.fillStyle = world.palette.tileHighlight;
      ctx.fillRect(fx - 3, fy - 3, 6, 6);
      ctx.lineWidth = 1;
    }

    // 11. Draw Switches / Pressure Relays / Moving Keys
    for (const sw of state.switches) {
      const sx = Math.round(sw.currentX);
      const sy = Math.round(sw.currentY);
      const swW = sw.def.w;
      const swH = sw.def.h;

      if (sw.def.type === 'MOVING_KEY') {
        if (!sw.activated) {
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(sx + 4, sy - 6, 10, 10);
          ctx.fillStyle = '#0B0813';
          ctx.fillRect(sx + 7, sy - 3, 4, 4);
          ctx.fillStyle = '#FEF08A';
          ctx.fillRect(sx + 8, sy + 4, 3, 5);
        }
        continue;
      }

      ctx.fillStyle = '#0B0813';
      ctx.fillRect(sx - 2, sy + swH - 3, swW + 4, 3);

      const activeColor = '#4ADE80';
      const pendingColor =
        sw.def.type === 'RULE_FLIP'
          ? '#F472B6'
          : sw.def.type === 'TIMED'
          ? '#38BDF8'
          : '#FACC15';
      ctx.fillStyle = sw.activated ? activeColor : pendingColor;
      const pressOffset = sw.activated ? 3 : 0;
      ctx.fillRect(sx + 2, sy + pressOffset, swW - 4, swH - 3 - pressOffset);
      // Small glowing beacon dot above unpressed switches, or Checkpoint Pennant Flag above activated switches!
      if (!sw.activated) {
        const bob = Math.round(Math.sin(state.elapsedTime * 6) * 1.5);
        ctx.fillStyle = pendingColor;
        ctx.fillRect(sx + Math.floor(swW / 2) - 2, sy - 7 + bob, 4, 4);
      } else if (sw.def.countsForDoor) {
        const poleX = sx + Math.floor(swW / 2) - 1;
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(poleX, sy - 14, 2, 16);
        ctx.fillStyle = '#4ADE80';
        ctx.fillRect(poleX + 2, sy - 14, 8, 6);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(poleX + 2, sy - 12, 4, 2);
      }
    }

    // 12. Draw Glowing Golden Rectangular EXIT DOOR with visual lock pips
    const d = state.level.door;
    const isDoorOpen =
      state.doorState === 'OPEN' ||
      state.doorState === 'UNLOCKING' ||
      state.doorState === 'COMPLETED';
    this.drawGoldenExitDoorBox(
      ctx,
      Math.round(state.doorX),
      Math.round(state.doorY),
      d.w,
      d.h,
      isDoorOpen,
      state.elapsedTime,
      false,
      state.activatedSymbols,
      state.requiredSymbols
    );

    // 13b. Draw Checkpoint Respawn Shield Halo (if spawnGraceTimer is active)
    if ((state.player.spawnGraceTimer ?? 0) > 0) {
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(
        Math.round(state.player.x - 3),
        Math.round(state.player.y - 3),
        state.player.w + 6,
        state.player.h + 6
      );
      ctx.lineWidth = 1;
    }

    // 14. Draw Reality Pulse Expanding Ring (if active)
    if (pulseActive) {
      const progress = 1 - state.player.abilityPulseTimer / 1.6;
      const radius = Math.round(16 + progress * 140);
      ctx.strokeStyle = `rgba(250, 204, 21, ${Math.max(0.1, 0.65 - progress * 0.55)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        Math.round(state.player.x + state.player.w / 2),
        Math.round(state.player.y + state.player.h / 2),
        radius,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.lineWidth = 1;
    }

    // 15. Draw Active Player Character Sprite
    this.drawCharacterSprite(
      ctx,
      Math.round(state.player.x),
      Math.round(state.player.y),
      state.player.w,
      state.player.h,
      state.player.facing,
      state.player.gravityDir,
      state.player.scaleX,
      state.player.scaleY,
      state.player.animState,
      state.player.distanceWalked,
      character,
      false
    );

    // 16. Draw Pooled Particles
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
  }

  private drawHazards(
    ctx: CanvasRenderingContext2D,
    state: RoomRuntimeState,
    pulseActive: boolean,
    world: WorldDefinition
  ): void {
    for (const haz of state.hazards) {
      const visible = evaluateHazardVisibility(haz.def, state.realityState);
      const hx = Math.round(haz.currentX);
      const hy = Math.round(haz.currentY);
      const hw = haz.def.w;
      const hh = haz.def.h;

      if (!visible) {
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)';
        ctx.setLineDash([2, 3]);
        ctx.strokeRect(hx + 0.5, hy + 0.5, hw - 1, hh - 1);
        ctx.setLineDash([]);
        continue;
      }

      if (haz.def.type === 'SAW_GEAR' || haz.def.type === 'CHASING_SAW_BLADE') {
        this.drawSawTrack(ctx, haz, world);
        if (
          haz.def.type === 'CHASING_SAW_BLADE' &&
          haz.def.hiddenUntilTrigger &&
          haz.state === 'DORMANT'
        ) {
          // Subtle recessed slot glow only when ability pulse is active
          if (pulseActive) {
            ctx.strokeStyle = '#EF4444';
            ctx.strokeRect(hx - 1, hy - 1, hw + 2, hh + 2);
          }
          continue;
        }
        this.drawLevelDevilCuttingBlade(ctx, haz, state.elapsedTime);
      } else if (haz.def.type === 'CHASING_SPIKE_WALL') {
        const isLeftward = (haz.def.dashTargetX ?? 450) < haz.def.x;
        ctx.fillStyle = world.palette.tilePrimary;
        if (!isLeftward) {
          ctx.fillRect(hx, hy, hw - 8, hh);
          ctx.fillStyle = world.palette.tileBorder;
          ctx.fillRect(hx + hw - 10, hy, 2, hh);
          for (let sy = hy + 6; sy <= hy + hh - 14; sy += 14) {
            ctx.fillStyle = '#B91C1C';
            ctx.fillRect(hx + hw - 8, sy, 3, 10);
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(hx + hw - 5, sy + 2, 3, 6);
            ctx.fillStyle = '#F87171';
            ctx.fillRect(hx + hw - 2, sy + 4, 2, 2);
          }
        } else {
          ctx.fillRect(hx + 8, hy, hw - 8, hh);
          ctx.fillStyle = world.palette.tileBorder;
          ctx.fillRect(hx + 8, hy, 2, hh);
          for (let sy = hy + 6; sy <= hy + hh - 14; sy += 14) {
            ctx.fillStyle = '#B91C1C';
            ctx.fillRect(hx + 5, sy, 3, 10);
            ctx.fillStyle = '#EF4444';
            ctx.fillRect(hx + 2, sy + 2, 3, 6);
            ctx.fillStyle = '#F87171';
            ctx.fillRect(hx, sy + 4, 2, 2);
          }
        }
      } else if (
        haz.def.type === 'CEILING_SPIKES' ||
        haz.def.type === 'FALLING_CEILING_SPIKE'
      ) {
        const shakeX =
          haz.state === 'TELEGRAPHING'
            ? Math.round(Math.sin(state.elapsedTime * 60) * 2)
            : 0;
        if (haz.state !== 'COOLDOWN') {
          this.drawCrimsonCeilingSpikes(ctx, hx + shakeX, hy, hw, hh);
        }
      } else if (haz.def.type === 'POPUP_SPIKES') {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(hx, hy + hh - 2, hw, 2);

        if (haz.state === 'DORMANT' && pulseActive) {
          ctx.strokeStyle = '#EF4444';
          ctx.strokeRect(hx - 1, hy - 1, hw + 2, hh + 2);
        } else if (haz.state === 'TELEGRAPHING') {
          ctx.fillStyle = '#EF4444';
          for (let sx = hx + 2; sx <= hx + hw - 10; sx += 12) {
            ctx.fillRect(sx + 2, hy + hh - 5, 6, 4);
          }
        } else if (haz.state === 'ACTIVE') {
          this.drawCrimsonFloorSpikes(ctx, hx, hy, hw, hh);
        }
      } else if (haz.def.type === 'RETRACTING_SPIKES') {
        if (haz.state === 'ACTIVE') {
          this.drawCrimsonFloorSpikes(ctx, hx, hy, hw, hh);
        } else if (haz.state === 'TELEGRAPHING') {
          ctx.fillStyle = '#EF4444';
          for (let sx = hx + 2; sx <= hx + hw - 10; sx += 12) {
            ctx.fillRect(sx + 2, hy + hh - 4, 6, 3);
          }
        }
      } else {
        this.drawCrimsonFloorSpikes(ctx, hx, hy, hw, hh);
      }
    }
  }

  private drawCrimsonFloorSpikes(
    ctx: CanvasRenderingContext2D,
    hx: number,
    hy: number,
    hw: number,
    hh: number
  ): void {
    const step = 12;
    for (let sx = hx + 1; sx <= hx + hw - 10; sx += step) {
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(sx, hy + hh - 3, 10, 3);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(sx + 1, hy + hh - 7, 8, 4);
      ctx.fillRect(sx + 2, hy + hh - 10, 6, 3);
      ctx.fillStyle = '#F87171';
      ctx.fillRect(sx + 3, hy + hh - 13, 4, 3);
      ctx.fillRect(sx + 4, hy + hh - 15, 2, 2);
    }
  }

  private drawCrimsonCeilingSpikes(
    ctx: CanvasRenderingContext2D,
    hx: number,
    hy: number,
    hw: number,
    hh: number
  ): void {
    const step = 12;
    for (let sx = hx + 1; sx <= hx + hw - 10; sx += step) {
      ctx.fillStyle = '#B91C1C';
      ctx.fillRect(sx, hy, 10, 3);
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(sx + 1, hy + 3, 8, 4);
      ctx.fillRect(sx + 2, hy + 7, 6, 3);
      ctx.fillStyle = '#F87171';
      ctx.fillRect(sx + 3, hy + 10, 4, 3);
      ctx.fillRect(sx + 4, hy + Math.min(hh - 2, 13), 2, 2);
    }
  }

  private drawSawTrack(
    ctx: CanvasRenderingContext2D,
    haz: RoomRuntimeState['hazards'][number],
    world: WorldDefinition
  ): void {
    const def = haz.def;
    const cx = Math.round(def.x + def.w / 2);
    const cy = Math.round(def.y + def.h / 2);

    if (def.type === 'CHASING_SAW_BLADE' && def.chaseMode !== 'HOMING') {
      const defaultEnd = def.dashTargetX ?? def.x + 320;
      const minX = Math.round((def.chaseMinX ?? Math.min(def.x, defaultEnd)) + def.w / 2);
      const maxX = Math.round((def.chaseMaxX ?? Math.max(def.x, defaultEnd)) + def.w / 2);
      const trackW = Math.max(8, maxX - minX);
      // Recessed steel cutting rail
      ctx.fillStyle = '#09070F';
      ctx.fillRect(minX, cy - 3, trackW, 6);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
      ctx.fillRect(minX, cy - 1, trackW, 2);
      // End-cap bolts
      ctx.fillStyle = world.palette.tileBorder;
      ctx.fillRect(minX - 2, cy - 4, 4, 8);
      ctx.fillRect(maxX - 2, cy - 4, 4, 8);
      ctx.fillStyle = '#09070F';
      ctx.fillRect(minX - 1, cy - 1, 2, 2);
      ctx.fillRect(maxX - 1, cy - 1, 2, 2);
      return;
    }

    if (def.moveAxis === 'x' && def.moveRange) {
      const x1 = Math.round(cx - def.moveRange);
      const x2 = Math.round(cx + def.moveRange);
      ctx.fillStyle = '#09070F';
      ctx.fillRect(x1, cy - 2, x2 - x1, 5);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(x1, cy - 1, x2 - x1, 1);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(x1 - 2, cy - 3, 4, 6);
      ctx.fillRect(x2 - 2, cy - 3, 4, 6);
    } else if (def.moveAxis === 'y' && def.moveRange) {
      const y1 = Math.round(cy - def.moveRange);
      const y2 = Math.round(cy + def.moveRange);
      ctx.fillStyle = '#09070F';
      ctx.fillRect(cx - 2, y1, 5, y2 - y1);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(cx - 1, y1, 1, y2 - y1);
      ctx.fillStyle = '#64748B';
      ctx.fillRect(cx - 3, y1 - 2, 6, 4);
      ctx.fillRect(cx - 3, y2 - 2, 6, 4);
    } else if (typeof def.dashTargetX === 'number') {
      const x1 = Math.round(Math.min(def.x, def.dashTargetX) + def.w / 2);
      const x2 = Math.round(Math.max(def.x, def.dashTargetX) + def.w / 2);
      ctx.fillStyle = '#09070F';
      ctx.fillRect(x1, cy - 2, x2 - x1, 5);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.fillRect(x1, cy - 1, x2 - x1, 2);
    }
  }

  private drawLevelDevilCuttingBlade(
    ctx: CanvasRenderingContext2D,
    haz: RoomRuntimeState['hazards'][number],
    elapsedTime: number
  ): void {
    const isChaser = haz.def.type === 'CHASING_SAW_BLADE';
    const isHoming = isChaser && haz.def.chaseMode === 'HOMING';
    const isTelegraphing = haz.state === 'TELEGRAPHING';
    const shakeX = isTelegraphing
      ? Math.round(Math.sin(elapsedTime * 75) * 1.6)
      : 0;
    const shakeY = isTelegraphing
      ? Math.round(Math.cos(elapsedTime * 75) * 1.2)
      : 0;

    const cx = haz.currentX + haz.def.w / 2 + shakeX;
    const cy = haz.currentY + haz.def.h / 2 + shakeY;
    const outerR = Math.min(haz.def.w, haz.def.h) * 0.52;
    const bodyR = outerR * 0.72;
    const teethCount = outerR >= 15 ? 12 : 10;
    const angle = haz.spinAngle ?? elapsedTime * 12;

    // Pop-out scale curve when a hidden chasing blade bursts out of its steel wall slot
    let popScale = 1;
    if (isChaser && haz.def.hiddenUntilTrigger && isTelegraphing) {
      const totalTel = Math.min(0.16, haz.def.telegraphDuration ?? 0.14);
      const t = Math.max(0, Math.min(1, 1 - haz.timer / Math.max(0.01, totalTel)));
      popScale = 0.45 + Math.sin(t * Math.PI * 0.65) * 0.72;
    }

    // Subtle motion afterimage trail behind high-speed chasing or dashing cutting blades
    const vx = haz.vx ?? 0;
    const vy = haz.vy ?? 0;
    const speedMag = Math.abs(vx) + Math.abs(vy);
    if (isChaser && haz.state === 'ACTIVE' && speedMag > 55) {
      const normX = vx / (Math.hypot(vx, vy) || 1);
      const normY = vy / (Math.hypot(vx, vy) || 1);
      for (let g = 1; g <= 2; g++) {
        ctx.save();
        ctx.globalAlpha = g === 1 ? 0.22 : 0.1;
        ctx.beginPath();
        ctx.arc(cx - normX * g * 7, cy - normY * g * 7, outerR * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = '#EF4444';
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.save();
    ctx.translate(cx, cy);
    if (popScale !== 1) {
      ctx.scale(popScale, popScale);
    }

    // Subtle crimson danger aura for actively chasing blades
    if (isChaser && (haz.state === 'ACTIVE' || isTelegraphing)) {
      ctx.beginPath();
      ctx.arc(0, 0, outerR + 3, 0, Math.PI * 2);
      ctx.fillStyle = isTelegraphing
        ? 'rgba(250, 204, 21, 0.32)'
        : 'rgba(239, 68, 68, 0.22)';
      ctx.fill();
    }

    ctx.rotate(angle);

    // 1. Curved serrated saw teeth (classic Level Devil circular cutting blade silhouette)
    ctx.beginPath();
    for (let i = 0; i < teethCount; i++) {
      const a0 = (i / teethCount) * Math.PI * 2;
      const aTip = ((i + 0.34) / teethCount) * Math.PI * 2;
      const aNext = ((i + 0.85) / teethCount) * Math.PI * 2;
      const x0 = Math.cos(a0) * bodyR;
      const y0 = Math.sin(a0) * bodyR;
      const xTip = Math.cos(aTip) * (outerR + 1.5);
      const yTip = Math.sin(aTip) * (outerR + 1.5);
      const xNext = Math.cos(aNext) * (bodyR * 0.94);
      const yNext = Math.sin(aNext) * (bodyR * 0.94);
      if (i === 0) ctx.moveTo(x0, y0);
      else ctx.lineTo(x0, y0);
      ctx.lineTo(xTip, yTip);
      ctx.lineTo(xNext, yNext);
    }
    ctx.closePath();
    ctx.fillStyle = isChaser ? '#F8FAFC' : '#E2E8F0';
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#09070F';
    ctx.stroke();

    // 2. Crimson-edged tooth tips (stained red razor bevel like Level Devil blades)
    ctx.beginPath();
    for (let i = 0; i < teethCount; i++) {
      const a0 = ((i + 0.14) / teethCount) * Math.PI * 2;
      const aTip = ((i + 0.34) / teethCount) * Math.PI * 2;
      const aBack = ((i + 0.56) / teethCount) * Math.PI * 2;
      ctx.moveTo(Math.cos(a0) * (bodyR * 1.02), Math.sin(a0) * (bodyR * 1.02));
      ctx.lineTo(Math.cos(aTip) * (outerR + 1.1), Math.sin(aTip) * (outerR + 1.1));
      ctx.lineTo(Math.cos(aBack) * (bodyR * 1.02), Math.sin(aBack) * (bodyR * 1.02));
      ctx.closePath();
    }
    ctx.fillStyle = isTelegraphing ? '#FACC15' : '#EF4444';
    ctx.fill();

    // 3. Machined steel circular plate + darker inner groove
    ctx.beginPath();
    ctx.arc(0, 0, bodyR * 0.94, 0, Math.PI * 2);
    ctx.fillStyle = isChaser ? '#CBD5E1' : '#94A3B8';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#1E293B';
    ctx.stroke();

    // 4. Four rotating vent cutouts so spin speed reads instantaneously
    ctx.fillStyle = '#0F172A';
    for (let k = 0; k < 4; k++) {
      const ka = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(
        Math.cos(ka) * (bodyR * 0.56),
        Math.sin(ka) * (bodyR * 0.56),
        Math.max(1.4, bodyR * 0.16),
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // 5. Center axle hub (glowing crimson eye on chasing blades, dark iron bolt on standard blades)
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(3, bodyR * 0.34), 0, Math.PI * 2);
    ctx.fillStyle = '#0B0813';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.8, bodyR * 0.18), 0, Math.PI * 2);
    ctx.fillStyle = isHoming
      ? '#FACC15'
      : isChaser
      ? '#EF4444'
      : '#F87171';
    ctx.fill();

    ctx.restore();

    // 6. Live sparks trailing behind moving or revving cutting blades
    if (isTelegraphing || speedMag > 20 || haz.def.moveAxis || haz.dashTriggered) {
      const dirX = vx !== 0 ? -Math.sign(vx) : -1;
      const sparkCount = isChaser ? 5 : 2;
      for (let s = 0; s < sparkCount; s++) {
        const phase = (elapsedTime * 16 + s * 2.3) % 1;
        const sx = Math.round(
          cx + dirX * (outerR * 0.4 + phase * 14) + Math.sin(s * 7.1 + elapsedTime * 24) * 3
        );
        const sy = Math.round(
          cy + outerR * 0.55 - phase * 9 + Math.cos(s * 5.3 + elapsedTime * 20) * 2
        );
        ctx.fillStyle = s % 2 === 0 ? '#FDE047' : '#FB923C';
        ctx.fillRect(sx, sy, 2, 2);
      }
    }
  }

  /**
   * Draws distinct per-room background silhouettes and architectural motifs so every single
   * room out of 100 has its own visual character!
   */
  private drawCavernBackdropDetails(
    ctx: CanvasRenderingContext2D,
    world: WorldDefinition,
    state: RoomRuntimeState
  ): void {
    const lvlNum = state.level.number;
    const motif = lvlNum % 6;
    const shiftX = ((lvlNum * 37) % 140) - 40;

    // Subtle background grid or architectural lines from world palette
    ctx.fillStyle = world.palette.gridLine;
    if (motif === 0) {
      // Motif 0: Dungeon Cavern Pillars, Lantern Chain & Window Grate
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(24 + shiftX, 130, 110, 170);
      ctx.fillRect(450 - shiftX, 140, 140, 160);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.fillRect(112 + shiftX, 24, 4, 44);
      ctx.fillRect(104 + shiftX, 68, 20, 12);
      ctx.fillRect(192 + shiftX, 86, 10, 10);
      ctx.fillRect(204 + shiftX, 86, 10, 10);
      ctx.fillRect(192 + shiftX, 98, 10, 10);
      ctx.fillRect(204 + shiftX, 98, 10, 10);
    } else if (motif === 1) {
      // Motif 1: Industrial Gear Foundry Beams & Riveted Columns
      ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
      for (let px = 80; px < 580; px += 160) {
        ctx.fillRect(px + (shiftX % 30), 24, 24, 310);
      }
      ctx.fillRect(16, 165, 608, 14);
      ctx.fillStyle = world.palette.gridLine;
      ctx.fillRect(260 + shiftX, 70, 56, 56);
    } else if (motif === 2) {
      // Motif 2: Jagged Cavern Stalactites & Subterranean Monoliths
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      for (let sx = 50; sx < 590; sx += 95) {
        const h = 38 + ((sx * lvlNum) % 55);
        ctx.fillRect(sx, 24, 18, h);
        ctx.fillRect(sx + 4, 24 + h, 10, 18);
      }
      ctx.fillRect(180 + shiftX, 190, 90, 130);
      ctx.fillRect(390 - shiftX, 175, 105, 145);
    } else if (motif === 3) {
      // Motif 3: Ancient Fortress Archways & Twin Towers
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(90, 80, 120, 240);
      ctx.fillRect(430, 80, 120, 240);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.fillRect(126, 130, 48, 80);
      ctx.fillRect(466, 130, 48, 80);
    } else if (motif === 4) {
      // Motif 4: Geometric Void Frames & Floating Sanctuary Cubes
      ctx.strokeStyle = world.palette.gridLine;
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const bx = 90 + i * 130 + (shiftX % 20);
        const by = 70 + ((i * 43 + lvlNum * 19) % 110);
        ctx.strokeRect(bx, by, 48, 48);
        ctx.strokeRect(bx + 12, by + 12, 24, 24);
      }
      ctx.lineWidth = 1;
    } else {
      // Motif 5: Catacomb Conduit Pipes & Vault Ribs
      ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
      for (let ry = 75; ry <= 255; ry += 60) {
        ctx.fillRect(16, ry, 608, 8);
      }
      ctx.fillRect(150 + shiftX, 24, 16, 300);
      ctx.fillRect(470 - shiftX, 24, 16, 300);
    }
  }

  /**
   * Draws the glowing golden rectangular Exit Door with dark interior, floating gold sparks,
   * and visual lock pips above the door frame when switches are required.
   */
  private drawGoldenExitDoorBox(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    isOpen: boolean,
    elapsedTime: number,
    _isDecoy: boolean,
    activatedSymbols: number,
    requiredSymbols: number
  ): void {
    ctx.fillStyle = isOpen
      ? 'rgba(250, 204, 21, 0.22)'
      : 'rgba(168, 85, 247, 0.16)';
    ctx.fillRect(x - 8, y - 8, w + 16, h + 8);
    ctx.fillStyle = isOpen
      ? 'rgba(250, 204, 21, 0.12)'
      : 'rgba(168, 85, 247, 0.08)';
    ctx.fillRect(x - 14, y - 14, w + 28, h + 14);

    ctx.fillStyle = isOpen ? '#FACC15' : '#9333EA';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = isOpen ? '#FEF08A' : '#C084FC';
    ctx.fillRect(x + 1, y + 1, w - 2, 2);

    ctx.fillStyle = '#161018';
    ctx.fillRect(x + 4, y + 4, w - 8, h - 4);

    // Draw visual switch/key pips above the door if requiredSymbols > 0
    if (requiredSymbols > 0 && !_isDecoy) {
      const pipSize = 5;
      const gap = 3;
      const totalW = requiredSymbols * pipSize + (requiredSymbols - 1) * gap;
      const startX = x + Math.floor((w - totalW) / 2);
      for (let i = 0; i < requiredSymbols; i++) {
        const px = startX + i * (pipSize + gap);
        const lit = i < activatedSymbols;
        ctx.fillStyle = '#0B0813';
        ctx.fillRect(px - 1, y - 10, pipSize + 2, pipSize + 2);
        ctx.fillStyle = lit ? '#4ADE80' : '#F43F5E';
        ctx.fillRect(px, y - 9, pipSize, pipSize);
      }
    }

    if (!isOpen) {
      const lx = x + Math.floor(w / 2);
      const ly = y + Math.floor(h / 2);
      ctx.fillStyle = '#C084FC';
      ctx.fillRect(lx - 4, ly - 1, 8, 7);
      ctx.fillRect(lx - 2, ly - 4, 4, 3);
    } else {
      const bob = Math.round(Math.sin(elapsedTime * 5) * 2);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(x - 3, y - 12 + bob, 3, 4);
      ctx.fillRect(x + Math.floor(w / 2) - 1, y - 18 - bob, 3, 5);
      ctx.fillRect(x + w + 1, y - 10 + bob, 3, 4);
    }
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
      animState === 'run'
        ? Math.round(Math.sin(distanceWalked * 0.25) * 1.2)
        : 0;
    const bx = -w / 2;
    const by = -h + bob;

    // Death animation state
    if (animState === 'death') {
      ctx.fillStyle = '#EF4444';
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
      ctx.fillStyle = '#DB2777';
      ctx.fillRect(bx, by, w, 10);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(bx + 4, by + 4, w - 5, 6);
      ctx.fillStyle = '#09090B';
      ctx.fillRect(bx + 6, by + 5, 2, 3);
      ctx.fillRect(bx + 11, by + 5, 2, 3);
      ctx.fillStyle = '#4C1D95';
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
      // NIKO: Pitch-black rounded pixel head/body with two bright white vertical pixel eyes
      // and small black legs/arms (Exact match to Reference Image 1!)
      ctx.fillStyle = '#09070E';
      // Rounded head top
      ctx.fillRect(bx + 1, by, w - 2, 2);
      // Main head & torso block
      ctx.fillRect(bx, by + 2, w, h - 6);
      // Small side arms
      ctx.fillRect(bx - 2, by + 11, 2, 4);
      ctx.fillRect(bx + w, by + 11, 2, 4);
      // Two bright white rectangular eyes
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(bx + 5, by + 5, 2, 4);
      ctx.fillRect(bx + 10, by + 5, 2, 4);
    }

    // Pixel Legs (matching Reference Image 1)
    const stepPhase =
      animState === 'run' ? Math.sin(distanceWalked * 0.3) : 0;
    const leftFootOffset = Math.round(stepPhase * 2);
    const rightFootOffset = Math.round(-stepPhase * 2);
    ctx.fillStyle = char.id === 'char_niko' ? '#09070E' : '#F8FAFC';
    ctx.fillRect(bx + 2 + leftFootOffset, -4, 3, 4);
    ctx.fillRect(bx + w - 5 + rightFootOffset, -4, 3, 4);

    ctx.restore();
  }
}
