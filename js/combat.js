import { CONFIG, AURAS } from "./config.js";
import { SaveManager } from "./save.js";
import { Sound } from "./audio.js";
import { SpriteEngine } from "./sprites.js";
import { ENEMIES } from "./world.js";

export const FightingEngine = {
  active: false, showHitboxes: false, enemyDef: null, timer: 99,
  phase: "intro", phaseTimer: 0, hitstop: 0, shake: 0, cutInTimer: 0, cutInLabel: "",
  p1: null, p2: null, sparks: [], popups: [], projectiles: [], barrageFists: [], menacing: [],
  resultText: "", resultSub: "", resultWon: false, finishTimer: null, _app: null,

  init(app) { this._app = app; },

  abort() {
    clearTimeout(this.finishTimer);
    this.finishTimer = null;
    this.active = false;
  },

  start(enemyId, mods = {}) {
    clearTimeout(this.finishTimer);
    const s = this._app.getState(), st = SaveManager.computeStats(s);
    this.enemyDef = ENEMIES[enemyId] || ENEMIES.training_dummy;
    this.active = true; this.phase = "intro"; this.phaseTimer = 1.0; this.timer = 99;
    this.hitstop = 0; this.shake = 0; this.cutInTimer = 0;
    this.sparks = []; this.popups = []; this.projectiles = []; this.barrageFists = []; this.menacing = [];

    this.p1 = this.createFighter({
      isPlayer: true, name: s.name, standKey: "star_platinum", x: 165, facing: 1,
      hp: Math.max(Math.round(st.maxHp * 0.6), Math.min(st.maxHp, s.hp)),
      maxHp: st.maxHp, maxEnergy: st.maxEnergy, energy: mods.bonusEnergy || 25,
      stats: st, bonusDmgMult: mods.bonusDmgMult || 1.0
    });
    this.p2 = this.createFighter({
      isPlayer: false, name: this.enemyDef.name, actor: this.enemyDef.actor,
      standKey: this.enemyDef.stand || "star_platinum", isBoss: this.enemyDef.isBoss,
      x: 475, facing: -1, hp: this.enemyDef.hp, maxHp: this.enemyDef.hp, maxEnergy: 100, energy: 20,
      aiTimer: 0.35, aiAction: "approach"
    });

    Sound.playMusic(this.enemyDef.isBoss ? "boss" : "battle");
    Sound.playSFX("stand");
    this._app.setControlsHint("combat");
  },

  createFighter(cfg) {
    return {
      ...cfg, y: CONFIG.GROUND_Y, vx: 0, vy: 0, trailHp: cfg.hp, guardMeter: 100, maxGuard: 100,
      state: "idle", stateTimer: 0, invulnTimer: 0, parryWindow: 0, hitFlash: 0,
      standActive: false, standOffsetX: -30 * cfg.facing, standPunchTimer: 0,
      comboHits: 0, comboResetTimer: 0, comboStep: 0, move: null, moveElapsed: 0, moveHitDone: false,
      cds: { barrage: 0, breaker: 0, dodge: 0 }, phase2: false
    };
  },

  getHurtbox(f) {
    if (f.state === "knockdown" || f.state === "ko") return null;
    const h = f.state === "crouch" ? 60 : 88;
    return { x: f.x - 22, y: f.y - h, w: 44, h };
  },

  startMove(f, spec) {
    f.state = "attack"; f.move = { ...spec }; f.moveElapsed = 0; f.moveHitDone = false; f.multiHitTick = 0;
    if (spec.isStand) { f.standActive = true; f.standPunchTimer = spec.startup + spec.active; }
  },

  triggerPlayerAttack(type) {
    const f = this.p1;
    if (this.phase !== "fight") return;
    const canCancel = f.state === "attack" && f.move?.canCancel && f.moveElapsed > f.move.startup + f.move.active * 0.4;
    if (!["idle", "walk", "jump", "crouch"].includes(f.state) && !canCancel) return;

    const st = f.stats, spd = st.recoveryMult, dmgScale = (f.standActive ? 1.25 * st.standMult : 1.0) * f.bonusDmgMult;

    if (type === "light") {
      const next = canCancel ? ((f.comboStep % 3) + 1) : 1;
      f.comboStep = next;
      this.startMove(f, {
        name: "light" + next, startup: 0.07 * spd, active: 0.11, recovery: (next === 3 ? 0.24 : 0.15) * spd,
        damage: Math.round(st.lightDmg * (next === 3 ? 1.3 : 1) * dmgScale), guardDmg: 10,
        kbX: next === 3 ? 190 : 75, kbY: next === 3 ? -120 : 0, hitstun: 0.28,
        range: f.standActive ? 82 : 62, height: 52, yOff: -72, canCancel: next < 3,
        isHeavy: next === 3, isStand: f.standActive, pose: next === 3 ? "heavy" : "light"
      });
      if (f.y < CONFIG.GROUND_Y) f.vx = f.facing * 90;
    } else if (type === "heavy") {
      f.comboStep = 0;
      this.startMove(f, {
        name: "heavy", startup: 0.15 * spd, active: 0.14, recovery: 0.30 * spd,
        damage: Math.round(st.heavyDmg * dmgScale), guardDmg: 32, kbX: 240, kbY: -165, hitstun: 0.42,
        range: f.standActive ? 90 : 70, height: 56, yOff: -76, isHeavy: true, breaksGuard: true,
        isStand: f.standActive, pose: "heavy"
      });
      f.vx = f.facing * 140;
    } else if (type === "barrage") {
      if (f.cds.barrage > 0) return this.addPopup(f.x, f.y - 102, "КД ШКВАЛА", "#ba9a76");
      f.cds.barrage = 4.5 * st.cooldownMult; f.standActive = true; Sound.playSFX("stand");
      this.addPopup(f.x, f.y - 110, "ORA-ORA-ORA!", "#f5b942");
      this.startMove(f, {
        name: "barrage", startup: 0.09, active: 0.56, recovery: 0.26 * spd,
        damage: Math.round(7.5 * st.standMult * st.specMult * f.bonusDmgMult), guardDmg: 8,
        kbX: 35, kbY: 0, hitstun: 0.25, range: 98, height: 64, yOff: -78, multiInterval: 0.11,
        isSpecial: true, isStand: true, pose: "light"
      });
    } else if (type === "breaker") {
      if (f.cds.breaker > 0) return this.addPopup(f.x, f.y - 102, "КД ПРОЛОМА", "#ba9a76");
      if (f.energy < 25) return this.addPopup(f.x, f.y - 102, "МАЛО ЭНЕРГИИ", "#cf3d2e");
      f.energy -= 25; f.cds.breaker = 5.8 * st.cooldownMult; f.standActive = true; Sound.playSFX("stand");
      this.addPopup(f.x, f.y - 110, "STAR BREAKER!", "#e87a24");
      f.vx = f.facing * 260;
      this.startMove(f, {
        name: "breaker", startup: 0.16, active: 0.18, recovery: 0.30 * spd,
        damage: Math.round(30 * st.standMult * st.specMult * f.bonusDmgMult), guardDmg: 65,
        kbX: 320, kbY: -190, hitstun: 0.50, range: 100, height: 62, yOff: -78,
        isHeavy: true, breaksGuard: true, isSpecial: true, isStand: true, pose: "heavy"
      });
    } else if (type === "ultimate") {
      if (f.energy < f.maxEnergy * 0.99) return this.addPopup(f.x, f.y - 102, "НУЖНО 100% ЭНЕРГИИ", "#ba9a76");
      f.energy = 0; f.standActive = true; f.invulnTimer = 0.95;
      this.cutInTimer = 0.55; this.cutInLabel = "ЭХО СУДЬБЫ: ORA OVERDRIVE!"; Sound.playSFX("ult");
      f.vx = f.facing * 290;
      this.startMove(f, {
        name: "ultimate", startup: 0.16, active: 0.72, recovery: 0.30,
        damage: Math.round(11 * st.standMult * st.specMult * f.bonusDmgMult), guardDmg: 15,
        kbX: 48, kbY: -20, hitstun: 0.35, range: 118, height: 70, yOff: -82, multiInterval: 0.10,
        isHeavy: true, breaksGuard: true, isSpecial: true, isStand: true, pose: "heavy"
      });
    }
  },

  handleKeyDown(code, isHeld) {
    if (!this.active || this.phase !== "fight" || this._app.hasModalOpen()) return;
    const f = this.p1, s = this._app.getState();

    if (code === "KeyH") { this.showHitboxes = !this.showHitboxes; this._app.toast("Хитбоксы: " + (this.showHitboxes ? "ВКЛ" : "ВЫКЛ")); return; }
    if (code === "Digit1") {
      if ((s.inventory.tea || 0) > 0 && f.hp < f.maxHp) {
        s.inventory.tea--; const heal = Math.round(f.maxHp * 0.35);
        f.hp = Math.min(f.maxHp, f.hp + heal); Sound.playSFX("skill");
        this.addPopup(f.x, f.y - 98, `+${heal} HP (ЧАЙ)`, "#78b849"); SaveManager.save(s);
      } else this.addPopup(f.x, f.y - 98, "НЕТ ЧАЯ / HP ПОЛНОЕ", "#ba9a76");
      return;
    }
    if (["KeyJ", "KeyZ"].includes(code)) this.triggerPlayerAttack("light");
    else if (["KeyK", "KeyX"].includes(code)) this.triggerPlayerAttack("heavy");
    else if (["KeyI", "KeyE"].includes(code)) this.triggerPlayerAttack("barrage");
    else if (["KeyO", "KeyR"].includes(code)) this.triggerPlayerAttack("breaker");
    else if (["KeyP", "KeyF"].includes(code)) this.triggerPlayerAttack("ultimate");
    else if (["KeyU", "KeyQ"].includes(code) && ["idle", "walk", "jump", "crouch"].includes(f.state)) {
      f.standActive = !f.standActive; Sound.playSFX("stand");
      this.addPopup(f.x, f.y - 102, f.standActive ? "STAND ON!" : "STAND OFF", "#f5b942");
    } else if (["Space", "ShiftLeft", "ShiftRight"].includes(code) && f.cds.dodge <= 0 && ["idle", "walk", "block", "crouch"].includes(f.state)) {
      const dir = isHeld("KeyA", "ArrowLeft") ? -1 : (isHeld("KeyD", "ArrowRight") ? 1 : f.facing);
      f.state = "dodge"; f.stateTimer = 0.24; f.invulnTimer = f.stats.dodgeIFrames;
      f.cds.dodge = f.stats.dodgeCooldown; f.vx = dir * 340 * f.stats.moveSpeedMult; Sound.playSFX("dodge");
    } else if (["KeyW", "ArrowUp"].includes(code) && f.y >= CONFIG.GROUND_Y - 1 && ["idle", "walk", "block"].includes(f.state)) {
      f.vy = -385; f.state = "jump";
    } else if (["KeyL", "KeyC"].includes(code) && ["idle", "walk", "crouch"].includes(f.state)) {
      f.parryWindow = 0.16;
    }
  },

  update(dt, isHeld) {
    if (!this.active || this._app.hasModalOpen()) return;
    this.sparks = this.sparks.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; return s.life > 0; });
    this.popups = this.popups.filter(p => { p.y -= 26 * dt; p.life -= dt; return p.life > 0; });
    this.barrageFists = this.barrageFists.filter(b => { b.x += b.vx * dt; b.life -= dt; return b.life > 0; });
    this.menacing = this.menacing.filter(m => { m.y -= m.vy * dt; m.life -= dt; return m.life > 0; });

    if (this.shake > 0) this.shake = Math.max(0, this.shake - 30 * dt);
    if (this.cutInTimer > 0) { this.cutInTimer -= dt; return; }

    if (this.phase === "intro") {
      if ((this.phaseTimer -= dt) <= 0) { this.phase = "fight"; this.addPopup(CONFIG.W / 2, 160, "FIGHT!", "#f5b942"); }
      return;
    }
    if (this.phase === "finish") { this.phaseTimer -= dt; return; }
    if (this.hitstop > 0) { this.hitstop -= dt; return; }

    if ((this.timer = Math.max(0, this.timer - dt)) <= 0) { this.endFight(this.p1.hp >= this.p2.hp); return; }

    // Spawn ORA phantom fists & JoJo kanji
    if (this.p1.state === "attack" && ["barrage", "ultimate"].includes(this.p1.move?.name) && Math.random() < 0.65) {
      this.barrageFists.push({ x: this.p1.x + this.p1.facing * 26, y: this.p1.y - 36 - Math.random() * 44, vx: this.p1.facing * 360, dir: this.p1.facing, life: 0.14 });
    }
    if ((this.p1.standActive || this.p2.standActive) && Math.random() < 0.08) {
      const src = this.p1.standActive ? this.p1 : this.p2;
      this.menacing.push({ x: src.x + (Math.random() - 0.5) * 60, y: src.y - 70 - Math.random() * 30, vy: 18, ch: Math.random() > 0.5 ? "ゴ" : "ド", life: 0.9 });
    }

    this.updateFighterInput(this.p1, isHeld);
    this.updateEnemyAI(this.p2, dt);
    this.stepFighterPhysics(this.p1, this.p2, dt);
    this.stepFighterPhysics(this.p2, this.p1, dt);
    this.updateProjectiles(dt);
    this.checkAttackHit(this.p1, this.p2);
    this.checkAttackHit(this.p2, this.p1);

    if (this.p2.hp <= 0) this.endFight(true);
    else if (this.p1.hp <= 0) this.endFight(false);
  },

  updateProjectiles(dt) {
    this.projectiles = this.projectiles.filter(pr => {
      pr.x += pr.vx * dt; pr.life -= dt;
      if (pr.life <= 0 || pr.x < 0 || pr.x > CONFIG.W) return false;
      const def = pr.ownerIsPlayer ? this.p2 : this.p1;
      const hurt = this.getHurtbox(def);
      const hb = { x: pr.x - 10, y: pr.y - 10, w: 20, h: 20 };
      if (hurt && this.rectsOverlap(hb, hurt)) {
        if (def.invulnTimer > 0) { this.addPopup(def.x, def.y - 96, "УКЛОН!", "#f7e6c4"); return false; }
        if (def.parryWindow > 0) {
          Sound.playSFX("parry"); pr.vx *= -1.3; pr.ownerIsPlayer = !pr.ownerIsPlayer;
          this.spawnSparks(pr.x, pr.y, "#f5b942", 10);
          this.addPopup(def.x, def.y - 104, "ОТРАЖЕНИЕ!", "#f5b942");
          return true;
        }
        const blocked = def.state === "block";
        let dmg = pr.damage * (def.isPlayer ? def.stats.dmgTakenMult * def.stats.specTakenMult : 1);
        if (blocked) dmg *= (1 - (def.isPlayer ? def.stats.blockAbsorb : 0.72));
        dmg = Math.max(1, Math.round(dmg));
        def.hp = Math.max(0, def.hp - dmg);
        def.hitFlash = 0.12;
        if (!blocked) { def.state = "hitstun"; def.stateTimer = 0.24; def.vx = (pr.vx > 0 ? 1 : -1) * 90; Sound.playSFX("hit_light"); }
        else Sound.playSFX("block");
        this.spawnSparks(pr.x, pr.y, pr.kind === "fire" ? "#e87a24" : "#6ecc64", 10);
        this.addPopup(def.x, def.y - 90, blocked ? `БЛОК -${dmg}` : `-${dmg}`, "#f5b942");
        return false;
      }
      return true;
    });
  },

  updateFighterInput(f, isHeld) {
    if (["hitstun", "knockdown", "dodge", "attack", "ko"].includes(f.state)) return;
    const left = isHeld("KeyA", "ArrowLeft"), right = isHeld("KeyD", "ArrowRight");
    if (f.y < CONFIG.GROUND_Y || f.vy < 0) {
      f.state = "jump";
      const spd = 190 * f.stats.moveSpeedMult;
      f.vx = left ? -spd : (right ? spd : f.vx * 0.96);
      return;
    }
    if (isHeld("KeyL", "KeyC")) { f.state = "block"; f.vx = 0; }
    else if (isHeld("KeyS", "ArrowDown")) { f.state = "crouch"; f.vx = 0; }
    else if (left || right) { f.state = "walk"; f.vx = (left ? -1 : 1) * (f.standActive ? 165 : 195) * f.stats.moveSpeedMult; }
    else { f.state = "idle"; f.vx = 0; }
  },

  updateEnemyAI(ai, dt) {
    if (["hitstun", "knockdown", "dodge", "attack", "ko"].includes(ai.state)) return;
    const pl = this.p1, dist = Math.abs(ai.x - pl.x), aggro = this.enemyDef.aiAggro;

    if (this.enemyDef.isBoss && !ai.phase2 && ai.hp <= ai.maxHp * 0.48) {
      ai.phase2 = true; ai.standActive = true; Sound.playSFX("stand");
      this.addPopup(ai.x, ai.y - 110, "HIEROPHANT UNLEASHED!", "#6ecc64");
    }

    if ((ai.aiTimer -= dt) <= 0) {
      ai.aiTimer = 0.20 + Math.random() * 0.24;
      const r = Math.random();
      if (dist > 140 && this.enemyDef.projectile && ai.cds.breaker <= 0 && r < 0.45) ai.aiAction = "projectile";
      else if (dist > 95) ai.aiAction = "approach";
      else if (pl.state === "attack" && r < aggro * 0.65) ai.aiAction = "block";
      else if (r < aggro * 0.55) ai.aiAction = "light";
      else if (r < aggro * 0.85) ai.aiAction = "heavy";
      else if (ai.cds.dodge <= 0 && r > 0.88) ai.aiAction = "retreat";
      else ai.aiAction = "wait";
    }

    if (ai.aiAction === "approach") { ai.state = "walk"; ai.vx = ai.facing * (ai.isBoss ? 160 : 145); }
    else if (ai.aiAction === "block") { ai.state = "block"; ai.vx = 0; }
    else if (ai.aiAction === "retreat") {
      ai.state = "dodge"; ai.stateTimer = 0.22; ai.invulnTimer = 0.18; ai.cds.dodge = 1.6;
      ai.vx = -ai.facing * 270; ai.aiAction = "wait";
    } else if (ai.aiAction === "projectile") {
      ai.aiAction = "wait"; ai.cds.breaker = ai.phase2 ? 2.4 : 3.4; ai.standActive = true; ai.standPunchTimer = 0.35;
      const kind = this.enemyDef.projectile;
      Sound.playSFX("stand");
      this.addPopup(ai.x, ai.y - 108, kind === "fire" ? "CROSSFIRE ANKH!" : "EMERALD SPLASH!", kind === "fire" ? "#e87a24" : "#6ecc64");
      const count = (ai.phase2 || kind === "emerald") ? 2 : 1;
      for (let i = 0; i < count; i++) {
        this.projectiles.push({ x: ai.x + ai.facing * 36 - i * ai.facing * 28, y: ai.y - 54 - i * 16, vx: ai.facing * 265, ownerIsPlayer: false, kind, damage: 14, life: 2.4 });
      }
    } else if (ai.aiAction === "light") {
      ai.aiAction = "wait";
      this.startMove(ai, { name: "ai_light", startup: 0.13, active: 0.12, recovery: 0.28, damage: this.enemyDef.atkDmg * (ai.phase2 ? 1.15 : 1), guardDmg: 12, kbX: 85, kbY: 0, hitstun: 0.24, range: 68, height: 52, yOff: -72, isStand: ai.standActive, pose: "light" });
    } else if (ai.aiAction === "heavy") {
      ai.aiAction = "wait"; this.addPopup(ai.x, ai.y - 98, "!", "#cf3d2e");
      this.startMove(ai, { name: "ai_heavy", startup: 0.28, active: 0.14, recovery: 0.42, damage: this.enemyDef.heavyDmg * (ai.phase2 ? 1.2 : 1), guardDmg: 28, kbX: 210, kbY: -135, hitstun: 0.35, range: 80, height: 56, yOff: -76, isHeavy: true, breaksGuard: ai.isBoss, isStand: true, pose: "heavy" });
    } else { ai.state = "idle"; ai.vx = 0; }
  },

  stepFighterPhysics(f, opp, dt) {
    for (const k of Object.keys(f.cds)) if (f.cds[k] > 0) f.cds[k] = Math.max(0, f.cds[k] - dt);
    if (f.invulnTimer > 0) f.invulnTimer = Math.max(0, f.invulnTimer - dt);
    if (f.parryWindow > 0) f.parryWindow = Math.max(0, f.parryWindow - dt);
    if (f.standPunchTimer > 0) f.standPunchTimer = Math.max(0, f.standPunchTimer - dt);
    if (f.hitFlash > 0) f.hitFlash = Math.max(0, f.hitFlash - dt);

    f.trailHp = f.trailHp > f.hp ? Math.max(f.hp, f.trailHp - 42 * dt) : f.hp;
    if (f.state !== "block") f.guardMeter = Math.min(f.maxGuard, f.guardMeter + 12 * dt);
    f.energy = Math.min(f.maxEnergy, f.energy + (f.isPlayer ? 5.5 * f.stats.energyGainMult : 4) * dt);

    if (f.comboResetTimer > 0 && (f.comboResetTimer -= dt) <= 0) f.comboHits = 0;
    if (["idle", "walk", "crouch", "block"].includes(f.state) && Math.abs(opp.x - f.x) > 10) f.facing = opp.x >= f.x ? 1 : -1;

    if (f.state === "attack" && f.move) {
      f.moveElapsed += dt;
      if (f.y >= CONFIG.GROUND_Y) f.vx *= 0.85;
      if (f.moveElapsed >= f.move.startup + f.move.active + f.move.recovery) { f.state = f.y < CONFIG.GROUND_Y ? "jump" : "idle"; f.move = null; }
    } else if (["dodge", "hitstun", "knockdown"].includes(f.state)) {
      f.vx *= 0.90;
      if ((f.stateTimer -= dt) <= 0) { if (f.state === "knockdown") f.invulnTimer = 0.45; f.state = "idle"; }
    }

    f.x += f.vx * dt; f.y += f.vy * dt;
    if (f.y < CONFIG.GROUND_Y) f.vy += 1050 * dt;
    else { f.y = CONFIG.GROUND_Y; f.vy = 0; if (f.state === "jump") f.state = "idle"; }
    f.x = Math.max(CONFIG.STAGE_LEFT, Math.min(CONFIG.STAGE_RIGHT, f.x));

    const dx = f.x - opp.x;
    if (Math.abs(dx) < 32 && Math.abs(f.y - opp.y) < 55 && f.state !== "dodge" && opp.state !== "dodge") {
      f.x = Math.max(CONFIG.STAGE_LEFT, Math.min(CONFIG.STAGE_RIGHT, f.x + (32 - Math.abs(dx)) * 0.5 * (dx >= 0 ? 1 : -1)));
    }
    f.standOffsetX += ((f.x - f.facing * (f.standPunchTimer > 0 ? -16 : 30)) - f.standOffsetX) * 0.25;
  },

  getActiveHitbox(f) {
    if (f.state !== "attack" || !f.move) return null;
    const m = f.move;
    if (f.moveElapsed < m.startup || f.moveElapsed > m.startup + m.active) return null;
    return { x: f.facing === 1 ? f.x + 10 : f.x - 10 - m.range, y: f.y + m.yOff, w: m.range, h: m.height };
  },

  rectsOverlap(a, b) {
    return a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  },

  checkAttackHit(atk, def) {
    const hb = this.getActiveHitbox(atk), hurt = this.getHurtbox(def);
    if (!hb || !hurt) return;
    const m = atk.move;

    if (m.multiInterval) {
      const tick = Math.floor((atk.moveElapsed - m.startup) / m.multiInterval);
      if (tick <= atk.multiHitTick - 1 || !this.rectsOverlap(hb, hurt)) return;
      atk.multiHitTick = tick + 1;
    } else {
      if (atk.moveHitDone || !this.rectsOverlap(hb, hurt)) return;
      atk.moveHitDone = true;
    }

    if (def.invulnTimer > 0) return this.addPopup(def.x, def.y - 96, "УКЛОН!", "#f7e6c4");
    if (def.parryWindow > 0) {
      Sound.playSFX("parry"); this.hitstop = 0.14; this.shake = 6;
      def.energy = Math.min(def.maxEnergy, def.energy + 22);
      atk.state = "hitstun"; atk.move = null; atk.stateTimer = 0.58; atk.vx = -atk.facing * 120;
      this.spawnSparks(def.x, def.y - 56, "#f5b942", 14);
      this.addPopup(def.x, def.y - 104, "КОНТРАТАКА!", "#f5b942"); return;
    }

    if (def.state === "block" && !m.breaksGuard) {
      def.guardMeter -= m.guardDmg;
      if (def.guardMeter <= 0) {
        def.guardMeter = 40; def.state = "hitstun"; def.stateTimer = 0.75;
        Sound.playSFX("hit_heavy"); this.shake = 9;
        this.spawnSparks(def.x, def.y - 56, "#cf3d2e", 14);
        this.addPopup(def.x, def.y - 106, "ПРОБИТИЕ БЛОКА!", "#cf3d2e");
      } else {
        const chip = Math.max(1, Math.round(m.damage * (1 - (def.isPlayer ? def.stats.blockAbsorb : 0.75))));
        def.hp = Math.max(0, def.hp - chip); def.vx = atk.facing * m.kbX * 0.45;
        Sound.playSFX("block"); this.hitstop = 0.04;
        this.spawnSparks(def.x, def.y - 56, "#f7e6c4", 6);
        this.addPopup(def.x, def.y - 90, `БЛОК -${chip}`, "#ba9a76"); return;
      }
    }

    def.comboHits++; def.comboResetTimer = 1.15; def.hitFlash = 0.10;
    const scale = Math.max(atk.isPlayer ? atk.stats.comboFloor : 0.5, 1 - (def.comboHits - 1) * 0.08);
    let dmg = m.damage * scale;
    if (def.isPlayer) { dmg *= def.stats.dmgTakenMult; if (m.isSpecial) dmg *= def.stats.specTakenMult; }
    dmg = Math.max(1, Math.round(dmg));
    def.hp = Math.max(0, def.hp - dmg);

    const s = this._app.getState();
    if (atk.isPlayer) {
      s.stats.maxCombo = Math.max(s.stats.maxCombo || 0, def.comboHits);
      atk.energy = Math.min(atk.maxEnergy, atk.energy + 8 * atk.stats.energyGainMult);
    } else atk.energy = Math.min(atk.maxEnergy, atk.energy + 6);
    def.energy = Math.min(def.maxEnergy, def.energy + 5);

    if (def.comboHits >= 8 || (m.isHeavy && m.kbY < -140)) {
      def.state = "knockdown"; def.stateTimer = 0.65; def.vy = -170; def.vx = atk.facing * Math.max(180, m.kbX);
    } else {
      def.state = "hitstun"; def.stateTimer = m.hitstun; def.vx = atk.facing * m.kbX; if (m.kbY < 0) def.vy = m.kbY;
    }
    def.move = null;
    Sound.playSFX(m.isHeavy ? "hit_heavy" : "hit_light");
    this.hitstop = m.isHeavy ? 0.08 : 0.035; this.shake = m.isHeavy ? 8 : 3;
    this.spawnSparks(def.x, def.y - 56, m.isHeavy ? "#f5b942" : "#e87a24", m.isHeavy ? 12 : 7);
    this.addPopup(def.x, def.y - 96, `-${dmg}`, m.isHeavy ? "#f5b942" : "#f7e6c4");
  },

  spawnSparks(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2, sp = 70 + Math.random() * 190;
      this.sparks.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, life: 0.16 + Math.random() * 0.15 });
    }
  },
  addPopup(x, y, text, color) { this.popups.push({ x, y, text, color, life: 0.85 }); },

  endFight(playerWon) {
    this.phase = "finish"; this.phaseTimer = 1.6; this.resultWon = playerWon;
    const s = this._app.getState();
    if (playerWon) {
      this.p2.state = "ko"; Sound.playSFX("win"); s.stats.wins++;
      s.hp = Math.max(Math.round(this.p1.maxHp * 0.45), this.p1.hp);
      this._app.grantRewards(this.enemyDef.xp, this.enemyDef.sp, this.enemyDef.mastery, this.enemyDef.id);
      this.resultText = "ПОБЕДА!";
      this.resultSub = `+${this.enemyDef.xp} Опыта • +${this.enemyDef.mastery} Мастерства` + (this.enemyDef.sp > 0 ? ` • +${this.enemyDef.sp} Очко навыков` : "");
    } else {
      this.p1.state = "ko"; Sound.playSFX("lose"); s.stats.losses++; s.hp = this.p1.maxHp;
      this.resultText = "ПОРАЖЕНИЕ";
      this.resultSub = "Возвращение к контрольной точке с полным здоровьем.";
    }
    SaveManager.save(s);
    this.finishTimer = setTimeout(() => { if (this.active) this._app.onFightExit(playerWon); }, 1850);
  },

  render(ctx) {
    const s = this._app.getState();
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    // Arena Sky & Architecture
    const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.H);
    if (this.enemyDef.arena === "dojo") { grad.addColorStop(0, "#3b1c0e"); grad.addColorStop(0.7, "#753b19"); grad.addColorStop(1, "#241108"); }
    else if (this.enemyDef.arena === "cell") { grad.addColorStop(0, "#1c1310"); grad.addColorStop(0.6, "#3b2820"); grad.addColorStop(1, "#140c09"); }
    else { grad.addColorStop(0, "#752618"); grad.addColorStop(0.5, "#d66820"); grad.addColorStop(0.82, "#f5b942"); grad.addColorStop(1, "#29140b"); }
    ctx.fillStyle = grad; ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);

    if (this.enemyDef.arena === "cell") {
      ctx.fillStyle = "#2b1e18"; ctx.fillRect(0, 80, CONFIG.W, 224);
      for (let x = 28; x < CONFIG.W; x += 26) { ctx.fillStyle = "#4d4039"; ctx.fillRect(x, 84, 5, 220); }
      ctx.fillStyle = "#5c3119"; ctx.fillRect(0, 74, CONFIG.W, 12);
    } else if (this.enemyDef.arena === "dojo") {
      ctx.fillStyle = "#f2d8b3"; ctx.fillRect(40, 88, CONFIG.W - 80, 190);
      ctx.fillStyle = "#592f16"; for (let x = 40; x <= CONFIG.W - 40; x += 90) ctx.fillRect(x, 80, 12, CONFIG.GROUND_Y - 80);
    } else {
      ctx.fillStyle = "rgba(247,230,196,0.38)"; ctx.beginPath(); ctx.arc(320, 192, 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2b140b";
      [0, 70, 155, 240, 355, 450, 540].forEach((bx, i) => { const bh = 72 + (i % 3) * 34; ctx.fillRect(bx, CONFIG.GROUND_Y - bh, 72, bh); });
    }

    ctx.fillStyle = "#4a2614"; ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.W, CONFIG.H - CONFIG.GROUND_Y);
    ctx.fillStyle = "#b8561a"; ctx.fillRect(0, CONFIG.GROUND_Y, CONFIG.W, 4);

    // Menacing Kanji behind fighters
    ctx.font = "bold 18px serif"; ctx.textAlign = "center";
    this.menacing.forEach(m => {
      ctx.fillStyle = `rgba(245, 185, 66, ${m.life * 0.7})`;
      ctx.fillText(m.ch, m.x, m.y);
    });

    this.drawFighter(ctx, this.p1, s);
    this.drawFighter(ctx, this.p2, s);

    // ORA Phantom Barrage Fists
    this.barrageFists.forEach(b => {
      ctx.fillStyle = "rgba(95, 148, 204, 0.78)";
      ctx.fillRect(Math.round(b.x), Math.round(b.y), 18, 9);
      ctx.fillStyle = "#f5b942";
      ctx.fillRect(Math.round(b.dir > 0 ? b.x + 14 : b.x), Math.round(b.y + 1), 5, 7);
    });

    // Projectiles
    this.projectiles.forEach(pr => {
      ctx.fillStyle = pr.kind === "fire" ? "#e87a24" : "#2d8546";
      ctx.beginPath(); ctx.arc(Math.round(pr.x), Math.round(pr.y), 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pr.kind === "fire" ? "#f5b942" : "#a8f590";
      ctx.fillRect(Math.round(pr.x - 4), Math.round(pr.y - 4), 8, 8);
    });

    this.sparks.forEach(sp => { ctx.fillStyle = sp.color; ctx.fillRect(Math.round(sp.x - 2), Math.round(sp.y - 2), 4, 4); });
    ctx.font = "bold 13px monospace"; ctx.textAlign = "center";
    this.popups.forEach(p => {
      ctx.fillStyle = "#0a0503"; ctx.fillText(p.text, Math.round(p.x) + 1, Math.round(p.y) + 1);
      ctx.fillStyle = p.color; ctx.fillText(p.text, Math.round(p.x), Math.round(p.y));
    });

    if (this.showHitboxes) {
      [this.p1, this.p2].forEach(f => {
        const hb = this.getHurtbox(f); if (hb) { ctx.strokeStyle = "#78b849"; ctx.lineWidth = 2; ctx.strokeRect(hb.x, hb.y, hb.w, hb.h); }
        const ah = this.getActiveHitbox(f); if (ah) { ctx.strokeStyle = "#cf3d2e"; ctx.fillStyle = "rgba(207,61,46,0.28)"; ctx.fillRect(ah.x, ah.y, ah.w, ah.h); ctx.strokeRect(ah.x, ah.y, ah.w, ah.h); }
      });
    }

    this.drawArcadeHUD(ctx, s);

    if (this.cutInTimer > 0) {
      ctx.fillStyle = "rgba(12,6,4,0.74)"; ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
      ctx.fillStyle = "#b8561a"; ctx.fillRect(0, 124, CONFIG.W, 102);
      ctx.fillStyle = "#f5b942"; ctx.fillRect(0, 124, CONFIG.W, 4); ctx.fillRect(0, 222, CONFIG.W, 4);
      const pSpr = SpriteEngine.costumes[s.costume]?.ft.heavy;
      if (pSpr) ctx.drawImage(pSpr, 42, 128, 88, 108);
      ctx.font = "bold 20px monospace"; ctx.fillStyle = "#0a0503"; ctx.fillText(this.cutInLabel, 366, 182);
      ctx.fillStyle = "#f7e6c4"; ctx.fillText(this.cutInLabel, 364, 180);
    }

    if (this.phase === "intro") {
      ctx.fillStyle = "rgba(12,6,4,0.68)"; ctx.fillRect(0, 145, CONFIG.W, 66);
      ctx.font = "bold 24px monospace"; ctx.fillStyle = "#f5b942"; ctx.fillText("STAND UP! ДУЭЛЬ!", CONFIG.W / 2, 185);
    } else if (this.phase === "finish") {
      ctx.fillStyle = "rgba(12,6,4,0.80)"; ctx.fillRect(0, 125, CONFIG.W, 102);
      ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 3; ctx.strokeRect(104, 125, 432, 102);
      ctx.font = "bold 28px monospace"; ctx.fillStyle = this.resultWon ? "#f5b942" : "#cf3d2e"; ctx.fillText(this.resultText, CONFIG.W / 2, 168);
      ctx.font = "bold 12px monospace"; ctx.fillStyle = "#f7e6c4"; ctx.fillText(this.resultSub, CONFIG.W / 2, 200);
    }
    ctx.restore();
  },

  drawFighter(ctx, f, s) {
    ctx.fillStyle = "rgba(10,5,3,0.48)"; ctx.beginPath(); ctx.ellipse(f.x, CONFIG.GROUND_Y + 3, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
    if (f.standActive || f.phase2) {
      const aura = f.isPlayer ? (AURAS.find(a => a.id === s.aura) || AURAS[0]) : { color1: f.standKey === "hierophant_green" ? "#2d8546" : "#cf3d2e" };
      const pulse = 4 + Math.sin(performance.now() * 0.012) * 4;
      ctx.fillStyle = aura.color1 + "44"; ctx.beginPath(); ctx.ellipse(f.x, f.y - 52, 34 + pulse, 54 + pulse, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (f.standActive && f.state !== "ko") {
      const stSet = SpriteEngine.stands[f.standKey] || SpriteEngine.stands.star_platinum;
      const stSpr = f.facing === 1 ? (f.standPunchTimer > 0 ? stSet.punchR : stSet.idleR) : (f.standPunchTimer > 0 ? stSet.punchL : stSet.idleL);
      ctx.save(); ctx.globalAlpha = 0.90;
      ctx.drawImage(stSpr, Math.round(f.standOffsetX - 46), Math.round(f.y - 118 + Math.sin(performance.now() * 0.008) * 3), 92, 112);
      ctx.restore();
    }
    const set = f.isPlayer ? SpriteEngine.costumes[s.costume]?.ft : SpriteEngine.actors[f.actor]?.ft;
    if (!set) return;
    const t = Math.floor(performance.now() / 220) % 2;
    let key = f.state === "ko" || f.state === "knockdown" ? "ko"
      : f.state === "hitstun" ? "hit"
      : f.state === "block" ? "block"
      : f.state === "crouch" ? "crouch"
      : f.state === "walk" ? (t === 0 ? "walk1" : "walk2")
      : (f.state === "attack" && f.move ? f.move.pose : (t === 0 ? "idle" : "idle2"));
    if (f.facing === -1) key += "L";
    const spr = set[key] || set.idle;

    ctx.save();
    if (f.invulnTimer > 0 && Math.floor(performance.now() / 55) % 2 === 0) ctx.globalAlpha = 0.55;
    if (f.hitFlash > 0) ctx.filter = "brightness(2.2)";
    ctx.drawImage(spr, Math.round(f.x - 44), Math.round(f.y - 108), 88, 108);
    if (f.state === "block") {
      ctx.strokeStyle = f.parryWindow > 0 ? "#f5b942" : "#f7e6c4"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(f.x + f.facing * 18, f.y - 54, 28, -Math.PI * 0.45, Math.PI * 0.45, f.facing === -1); ctx.stroke();
    }
    ctx.restore();
  },

  drawArcadeHUD(ctx, s) {
    const drawBar = (x, y, w, f, right) => {
      const pSpr = f.isPlayer ? SpriteEngine.costumes[s.costume]?.td.down[0] : SpriteEngine.actors[f.actor]?.td;
      const px = right ? x + w + 6 : x - 34;
      ctx.fillStyle = "#1c0e08"; ctx.fillRect(px, 14, 28, 28);
      ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 1.5; ctx.strokeRect(px, 14, 28, 28);
      if (pSpr) ctx.drawImage(pSpr, 2, 2, 24, 22, px + 2, 16, 24, 24);

      ctx.fillStyle = "#0e0604"; ctx.fillRect(x - 2, y - 2, w + 4, 18);
      ctx.fillStyle = "#2b160c"; ctx.fillRect(x, y, w, 14);
      const tw = Math.max(0, (f.trailHp / f.maxHp) * w), hw = Math.max(0, (f.hp / f.maxHp) * w);
      ctx.fillStyle = "#f5b942"; ctx.fillRect(right ? x + (w - tw) : x, y, tw, 14);
      ctx.fillStyle = f.isPlayer ? "#e87a24" : "#cf3d2e"; ctx.fillRect(right ? x + (w - hw) : x, y, hw, 14);
      ctx.font = "bold 11px monospace"; ctx.textAlign = right ? "right" : "left"; ctx.fillStyle = "#f7e6c4";
      ctx.fillText(`${f.name} (${Math.ceil(f.hp)}/${f.maxHp})`, right ? x + w : x, y - 6);
      const ew = 160, ex = right ? x + w - ew : x;
      ctx.fillStyle = "#0e0604"; ctx.fillRect(ex - 1, y + 18, ew + 2, 8);
      ctx.fillStyle = f.energy >= f.maxEnergy * 0.99 ? "#f5b942" : "#365f91";
      ctx.fillRect(ex, y + 19, (f.energy / f.maxEnergy) * ew, 6);
    };
    drawBar(44, 24, 226, this.p1, false);
    drawBar(CONFIG.W - 270, 24, 226, this.p2, true);

    ctx.fillStyle = "#1c0e08"; ctx.fillRect(CONFIG.W / 2 - 22, 14, 44, 30);
    ctx.strokeStyle = "#f5b942"; ctx.lineWidth = 2; ctx.strokeRect(CONFIG.W / 2 - 22, 14, 44, 30);
    ctx.font = "bold 18px monospace"; ctx.textAlign = "center"; ctx.fillStyle = "#f5b942";
    ctx.fillText(String(Math.ceil(this.timer)).padStart(2, "0"), CONFIG.W / 2, 35);

    ctx.font = "bold 10px monospace"; ctx.textAlign = "left"; ctx.fillStyle = "#f7e6c4";
    const cd1 = this.p1.cds.barrage > 0 ? this.p1.cds.barrage.toFixed(1) + "с" : "ГОТОВ";
    const cd2 = this.p1.cds.breaker > 0 ? this.p1.cds.breaker.toFixed(1) + "с" : "ГОТОВ";
    const ult = this.p1.energy >= this.p1.maxEnergy * 0.99 ? "ГОТОВ!" : `${Math.floor(this.p1.energy / this.p1.maxEnergy * 100)}%`;
    ctx.fillText(`[U]Стенд:${this.p1.standActive ? "ВКЛ" : "ВЫКЛ"}  [I]Шквал:${cd1}  [O]Пролом:${cd2}  [P]Ульт:${ult}  [1]Чай:${s.inventory.tea || 0}`, 22, 66);

    if (this.p2.comboHits >= 2) { ctx.font = "bold 18px monospace"; ctx.fillStyle = "#f5b942"; ctx.fillText(`${this.p2.comboHits} COMBO!`, 24, 96); }
    if (this.p1.comboHits >= 2) { ctx.font = "bold 16px monospace"; ctx.textAlign = "right"; ctx.fillStyle = "#cf3d2e"; ctx.fillText(`${this.p1.comboHits} HITS!`, CONFIG.W - 24, 96); }
  }
};