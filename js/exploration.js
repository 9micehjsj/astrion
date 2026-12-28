import { CONFIG } from "./config.js";
import { SaveManager } from "./save.js";
import { Sound } from "./audio.js";
import { SpriteEngine } from "./sprites.js";
import { WorldData } from "./world.js";
import { Dialogue } from "./dialogue.js";

export const ExplorationEngine = {
  currentMapId: "lobby",
  player: { x: 416, y: 368, dir: "down", walkFrame: 0, walkTimer: 0, poseTimer: 0, sleepTimer: 0, preSleep: null },
  cam: { x: 0, y: 0 },
  transition: { alpha: 0, dir: 0, onMid: null },
  dust: [], nearestInteractable: null, _app: null,

  init(app) { this._app = app; },

  loadMap(mapId, sx, sy) {
    const map = WorldData.maps?.[mapId];
    if (!map || !this._app) {
      console.warn("Unknown map or uninitialized exploration engine:", mapId);
      return false;
    }
    this.currentMapId = mapId;
    const s = this._app.getState();
    this.player.x = Number.isFinite(sx) ? sx : 64;
    this.player.y = Number.isFinite(sy) ? sy : 64;
    this.player.dir = "down";
    s.currentMap = mapId; s.spawnX = this.player.x; s.spawnY = this.player.y;
    this.cam.x = 0; this.cam.y = 0;
    this.nearestInteractable = null;
    SaveManager.save(s); Sound.playMusic(map.music); this._app.refreshHUD();
    return true;
  },

  transitionToMap(mapId, tx, ty) {
    if (this.transition.dir !== 0 || !WorldData.maps?.[mapId]) return;
    Sound.playSFX("door");
    this.transition = { alpha: 0, dir: 1, onMid: () => this.loadMap(mapId, tx, ty) };
  },

  isBlocked(x, y, map) {
    if (!map) return true;
    const hw = 10, hh = 6, mw = map.cols * CONFIG.TILE, mh = map.rows * CONFIG.TILE;
    if (x - hw < CONFIG.TILE || x + hw > mw - CONFIG.TILE) return true;
    if (y - hh < CONFIG.TILE * 1.6 || y + hh > mh - CONFIG.TILE * 0.7) return true;
    for (const p of (map.props || [])) {
      if (p.solid && x + hw > p.x && x - hw < p.x + p.w && y + hh > p.y + 8 && y - hh < p.y + p.h) return true;
    }
    for (const d of (map.doors || [])) {
      if (x + hw > d.x && x - hw < d.x + d.w && y + hh > d.y && y - hh < d.y + d.h) return true;
    }
    return false;
  },

  update(dt, isHeld) {
    if (!this._app) return;
    if (this.transition.dir !== 0) {
      this.transition.alpha += this.transition.dir * dt * 3.2;
      if (this.transition.dir === 1 && this.transition.alpha >= 1) {
        this.transition.alpha = 1; this.transition.onMid?.(); this.transition.dir = -1;
      } else if (this.transition.dir === -1 && this.transition.alpha <= 0) {
        this.transition.alpha = 0; this.transition.dir = 0;
      }
      return;
    }
    if (this.player.sleepTimer > 0) {
      this.player.sleepTimer -= dt;
      if (this.player.sleepTimer <= 0) {
        if (this.player.preSleep) {
          this.player.x = this.player.preSleep.x; this.player.y = this.player.preSleep.y; this.player.preSleep = null;
        }
        this._app.openSkills();
      }
      return;
    }
    if (Dialogue.active || this._app.hasModalOpen()) return;

    const map = WorldData.maps?.[this.currentMapId];
    if (!map) return;
    const st = SaveManager.computeStats(this._app.getState());
    let dx = 0, dy = 0;
    if (isHeld("KeyW", "ArrowUp")) dy -= 1;
    if (isHeld("KeyS", "ArrowDown")) dy += 1;
    if (isHeld("KeyA", "ArrowLeft")) dx -= 1;
    if (isHeld("KeyD", "ArrowRight")) dx += 1;
    if (this.player.poseTimer > 0) this.player.poseTimer = Math.max(0, this.player.poseTimer - dt);

    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      const spd = 148 * st.moveSpeedMult;
      const nx = this.player.x + dx * spd * dt;
      if (!this.isBlocked(nx, this.player.y, map)) this.player.x = nx;
      const ny = this.player.y + dy * spd * dt;
      if (!this.isBlocked(this.player.x, ny, map)) this.player.y = ny;
      this.player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
      this.player.walkTimer += dt;
      if (this.player.walkTimer > 0.16) {
        this.player.walkTimer = 0; this.player.walkFrame = (this.player.walkFrame + 1) % 3;
        this.dust.push({ x: this.player.x, y: this.player.y + 4, life: 0.28 });
      }
    } else { this.player.walkFrame = 0; this.player.walkTimer = 0; }

    this.dust = this.dust.filter(d => { d.life -= dt; return d.life > 0; });
    const mw = map.cols * CONFIG.TILE, mh = map.rows * CONFIG.TILE;
    const targetX = Math.max(0, Math.min(Math.max(0, mw - CONFIG.W), this.player.x - CONFIG.W / 2));
    const targetY = Math.max(0, Math.min(Math.max(0, mh - CONFIG.H), this.player.y - CONFIG.H / 2));
    const smoothing = 1 - Math.exp(-10.9 * dt);
    this.cam.x += (targetX - this.cam.x) * smoothing;
    this.cam.y += (targetY - this.cam.y) * smoothing;
    this.nearestInteractable = this.findNearest(map);
  },

  findNearest(map) {
    let best = null, bestDist = 52;
    const px = this.player.x, py = this.player.y;
    for (const d of (map.doors || [])) {
      const cx = d.x + d.w / 2, cy = d.y + d.h / 2, dist = Math.hypot(px - cx, py - cy);
      if (dist < bestDist) { bestDist = dist; best = { kind: "door", obj: d, x: cx, y: d.y, label: `[E] ${d.label}` }; }
    }
    for (const n of (map.npcs || [])) {
      const dist = Math.hypot(px - n.x, py - n.y);
      if (dist < bestDist) { bestDist = dist; best = { kind: "npc", obj: n, x: n.x, y: n.y - 36, label: `[E] ${n.name}` }; }
    }
    for (const p of (map.props || [])) {
      if (!p.interact) continue;
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2, dist = Math.hypot(px - cx, py - cy);
      if (dist < bestDist + 10) { bestDist = dist; best = { kind: "prop", obj: p, x: cx, y: p.y - 8, label: `[E] ${p.label}` }; }
    }
    return best;
  },

  interact() {
    if (!this._app || this.player.sleepTimer > 0 || !this.nearestInteractable) return;
    const it = this.nearestInteractable, s = this._app.getState();
    if (it.kind === "door") {
      if (it.obj.reqFlag && !s.story?.[it.obj.reqFlag]) {
        this._app.toast("Путь закрыт! Сначала победите стража переулка."); Sound.playSFX("click"); return;
      }
      this.transitionToMap(it.obj.target, it.obj.tx, it.obj.ty);
    } else if (it.kind === "npc") {
      Dialogue.open(it.obj.dlg);
    } else if (it.kind === "prop") {
      const act = it.obj.interact;
      if (act === "bed") {
        s.hp = SaveManager.computeStats(s).maxHp; SaveManager.save(s); this._app.refreshHUD();
        this.player.preSleep = { x: this.player.x, y: this.player.y };
        this.player.x = it.obj.x + it.obj.w / 2; this.player.y = it.obj.y + 42;
        this.player.sleepTimer = 0.95; Sound.playSFX("sleep"); this._app.toast("Сладкий сон... Пробуждение потенциала!");
      } else if (act === "wardrobe") { Sound.playSFX("click"); this._app.openWardrobe(); }
      else if (act === "journal") { Sound.playSFX("click"); this._app.openJournal(); }
      else if (act === "heal_save") {
        s.hp = SaveManager.computeStats(s).maxHp; SaveManager.save(s); this._app.refreshHUD();
        Sound.playSFX("skill"); this._app.toast("Здоровье восстановлено • Прогресс сохранён!");
      } else if (act === "secret_chest") {
        if (s.story.secretChest) return this._app.toast("Тайник уже пуст.");
        if (["kind", "bold"].includes(s.story.informantChoice)) {
          s.story.secretChest = true; s.skillPoints += 1; s.inventory.tea = (s.inventory.tea || 0) + 1;
          SaveManager.save(s); this._app.refreshHUD(); Sound.playSFX("win");
          this._app.toast("Тайник открыт: +1 Очко навыков и Травяной чай!");
        } else this._app.toast("Сундук заперт. Поговорите с Информатором.");
      } else if (act === "alley_chest") {
        if (s.story.alleyChest) return this._app.toast("Сундук уже пуст.");
        s.story.alleyChest = true; s.inventory.tea = (s.inventory.tea || 0) + 1; s.xp += 35;
        SaveManager.save(s); this._app.refreshHUD(); Sound.playSFX("skill");
        this._app.toast("Найдено: Травяной чай и +35 Опыта!");
      }
    }
  },

  render(ctx) {
    const map = WorldData.maps?.[this.currentMapId];
    if (!map || !this._app) return;
    const s = this._app.getState();
    ctx.fillStyle = "#0e0604"; ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
    ctx.save(); ctx.translate(-Math.round(this.cam.x), -Math.round(this.cam.y));
    const fl = SpriteEngine.tiles?.[map.floor], wl = SpriteEngine.tiles?.wall;
    if (fl && wl) {
      for (let r = 0; r < map.rows; r++) for (let c = 0; c < map.cols; c++) {
        ctx.drawImage(r <= 1 || r === map.rows - 1 || c === 0 || c === map.cols - 1 ? wl : fl, c * CONFIG.TILE, r * CONFIG.TILE, CONFIG.TILE, CONFIG.TILE);
      }
    }
    (map.rugs || []).forEach(rg => {
      ctx.fillStyle = rg.c1; ctx.fillRect(rg.x, rg.y, rg.w, rg.h);
      ctx.strokeStyle = rg.c2; ctx.lineWidth = 3; ctx.strokeRect(rg.x + 5, rg.y + 5, rg.w - 10, rg.h - 10);
    });
    (map.doors || []).forEach(d => {
      ctx.fillStyle = "#1c0d07"; ctx.fillRect(d.x, d.y, d.w, d.h);
      ctx.fillStyle = d.reqFlag && !s.story[d.reqFlag] ? "#592218" : "#c76b1e";
      ctx.fillRect(d.x + 4, d.y + 4, d.w - 8, d.h - 4);
      ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 2; ctx.strokeRect(d.x + 2, d.y + 2, d.w - 4, d.h - 2);
      ctx.fillStyle = "#f5b942"; ctx.fillRect(d.x + d.w - 12, d.y + d.h / 2, 4, 4);
    });
    this.dust.forEach(d => { ctx.fillStyle = `rgba(247,230,196,${d.life * 1.4})`; ctx.fillRect(d.x - 2, d.y - 2, 4, 4); });
    const drawList = [];
    (map.props || []).forEach(p => drawList.push({ y: p.depthY ?? p.y + p.h, draw: () => this.drawProp(ctx, p, s) }));
    (map.npcs || []).forEach(n => drawList.push({ y: n.depthY ?? n.y + 4, draw: () => this.drawNPC(ctx, n, s) }));
    drawList.push({ y: this.player.y + 4, draw: () => this.drawPlayer(ctx, s) });
    drawList.sort((a, b) => a.y - b.y).forEach(item => item.draw());
    (map.lights || []).forEach(l => {
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r);
      g.addColorStop(0, l.color); g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2); ctx.fill();
    });
    if (this.nearestInteractable && !Dialogue.active && this.player.sleepTimer <= 0) {
      const it = this.nearestInteractable;
      ctx.font = "bold 11px monospace";
      const tw = ctx.measureText(it.label).width + 14, bx = Math.round(it.x - tw / 2), by = Math.round(it.y - 26);
      ctx.fillStyle = "rgba(18,9,6,0.92)"; ctx.fillRect(bx, by, tw, 18);
      ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, tw, 18);
      ctx.fillStyle = "#f5b942"; ctx.textAlign = "center"; ctx.fillText(it.label, it.x, by + 13);
    }
    ctx.restore();
    if (this.transition.alpha > 0) {
      ctx.fillStyle = `rgba(14,7,4,${this.transition.alpha})`; ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
    }
  },

  drawProp(ctx, p, s) {
    const t = performance.now() * 0.004;
    if (p.type === "fountain") {
      ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.beginPath(); ctx.ellipse(p.x + p.w / 2, p.y + p.h - 4, 52, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#69381d"; ctx.fillRect(p.x, p.y + 18, p.w, p.h - 18);
      ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y + 18, p.w, p.h - 18);
      ctx.fillStyle = "#3f7ca6"; ctx.fillRect(p.x + 6, p.y + 24, p.w - 12, p.h - 32);
      ctx.fillStyle = "#c76b1e"; ctx.fillRect(p.x + p.w / 2 - 8, p.y + 4, 16, 36);
      ctx.fillStyle = "#f5b942"; ctx.fillRect(p.x + p.w / 2 - 14, p.y + 12, 28, 6);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = "#f7e6c4"; ctx.fillRect(p.x + p.w / 2 - 16 + i * 10, p.y + 12 + ((t * 14 + i * 7) % 24), 3, 4); }
    } else if (p.type === "sofa") {
      ctx.fillStyle = "#8f2a1d"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.fillStyle = "#b83b28"; ctx.fillRect(p.x + 4, p.y + 8, p.w - 8, p.h - 14);
      ctx.strokeStyle = "#0e0604"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h); ctx.fillStyle = "#f5b942"; ctx.fillRect(p.x + 6, p.y + 2, p.w - 12, 4);
    } else if (p.type === "table") {
      ctx.fillStyle = "#69381d"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.strokeStyle = "#0e0604"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#f5b942"; ctx.fillRect(p.x + 8, p.y + 6, 8, 6); ctx.fillStyle = "#f7e6c4"; ctx.fillRect(p.x + 22, p.y + 8, 6, 6);
    } else if (p.type === "plant") {
      ctx.fillStyle = "#8a421b"; ctx.fillRect(p.x + 6, p.y + 14, 16, 14); ctx.fillStyle = "#528c32"; ctx.fillRect(p.x + 2, p.y + 4, 24, 14);
      ctx.fillStyle = "#78b849"; ctx.fillRect(p.x + 6, p.y, 16, 10);
    } else if (p.type === "bed") {
      ctx.fillStyle = "#3a1e11"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#f7e6c4"; ctx.fillRect(p.x + 8, p.y + 8, p.w - 16, 18);
      ctx.fillStyle = "#e87a24"; ctx.fillRect(p.x + 6, p.y + 30, p.w - 12, p.h - 36); ctx.fillStyle = "#cf3d2e"; ctx.fillRect(p.x + 6, p.y + 30, p.w - 12, 8);
    } else if (p.type === "wardrobe") {
      ctx.fillStyle = "#4a2413"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.strokeStyle = "#0e0604"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#6b381e"; ctx.fillRect(p.x + 4, p.y + 4, 26, p.h - 8); ctx.fillRect(p.x + 34, p.y + 4, 26, p.h - 8);
      ctx.fillStyle = "#f5b942"; ctx.fillRect(p.x + 25, p.y + 24, 3, 6); ctx.fillRect(p.x + 36, p.y + 24, 3, 6);
    } else if (p.type === "desk") {
      ctx.fillStyle = "#5c3119"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = "#f7e6c4"; ctx.fillRect(p.x + 22, p.y + 10, 20, 14); ctx.fillStyle = "#cf3d2e"; ctx.fillRect(p.x + 24, p.y + 12, 6, 10);
    } else if (p.type === "brazier") {
      ctx.fillStyle = "#3a1e11"; ctx.fillRect(p.x + 4, p.y + 12, 24, 20);
      ctx.fillStyle = "#e87a24"; ctx.fillRect(p.x + 8, p.y + 4 + Math.sin(t * 3) * 2, 16, 12); ctx.fillStyle = "#f5b942"; ctx.fillRect(p.x + 11, p.y + 6, 10, 8);
    } else if (p.type === "chest") {
      const opened = (p.id === "secret_chest" && s.story.secretChest) || (p.id === "alley_chest" && s.story.alleyChest);
      ctx.fillStyle = opened ? "#3a1e11" : "#9c4414"; ctx.fillRect(p.x, p.y + 6, p.w, p.h - 6);
      ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 2; ctx.strokeRect(p.x, p.y + 6, p.w, p.h - 6);
      ctx.fillStyle = "#f5b942"; ctx.fillRect(p.x + p.w / 2 - 3, p.y + 14, 6, 6);
    }
  },

  drawNPC(ctx, n, s) {
    ctx.fillStyle = "rgba(0,0,0,0.38)"; ctx.beginPath(); ctx.ellipse(n.x, n.y + 2, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    const defeated =
      (n.enemyId === "avdol_test" && s.story.avdolPassed) ||
      (n.enemyId === "kakyoin_boss" && s.story.kakyoinCleared) ||
      (n.enemyId === "syndicate_brawler" && s.story.alleyCleared) ||
      (n.enemyId === "boss_wayne" && s.story.bossDefeated);
    const spr = SpriteEngine.actors?.[n.actor]?.td;
    if (spr) ctx.drawImage(spr, Math.round(n.x - 16), Math.round(n.y - 36 + (defeated ? 4 : Math.sin(performance.now() * 0.004 + n.x) * 1.2)), 32, defeated ? 32 : 38);
    ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.fillStyle = n.enemyId && !defeated ? "#cf3d2e" : "#f7e6c4";
    ctx.fillText(n.name, n.x, n.y - 42);
  },

  drawPlayer(ctx, s) {
    const p = this.player;
    ctx.fillStyle = "rgba(0,0,0,0.42)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    const set = SpriteEngine.costumes?.[s.costume]?.td; if (!set) return;
    let spr = set.down[0];
    if (p.poseTimer > 0) spr = set.pose;
    else if (p.dir === "down") spr = set.down[p.walkFrame % set.down.length];
    else if (p.dir === "up") spr = set.up[p.walkFrame % set.up.length];
    else if (p.dir === "right") spr = set.right[0];
    else if (p.dir === "left") spr = set.left[0];
    if (p.sleepTimer > 0) {
      ctx.save(); ctx.translate(p.x, p.y - 16); ctx.rotate(-Math.PI / 2); ctx.drawImage(set.down[0], -16, -18, 32, 36); ctx.restore();
      ctx.font = "bold 12px monospace"; ctx.fillStyle = "#f5b942"; ctx.fillText("Zzz...", p.x + 14, p.y - 32 - (1 - p.sleepTimer) * 14);
    } else if (spr) ctx.drawImage(spr, Math.round(p.x - 16), Math.round(p.y - 36), 32, 38);
    ctx.font = "bold 9px monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#f5b942"; ctx.fillText(s.name, p.x, p.y - 42);
  }
};
