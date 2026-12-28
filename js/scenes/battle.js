(function () {
  "use strict";

  window.BW = window.BW || {};
  const C = window.BW.Config;

  const EXTRA_FIGHTERS = {
    tower_boss: { id: "tower_boss", name: "Tower of Gray", shortName: "Tower", defaultStand: "tower_of_gray", stats: { hp: 120, speed: 158, power: 11, range: 44 } },
    dark_moon: { id: "dark_moon", name: "Лже-капитан Теннил", shortName: "Dark Moon", defaultStand: "dark_blue_moon", stats: { hp: 138, speed: 136, power: 12, range: 48 } },
    strength_ape: { id: "strength_ape", name: "Форевер · Strength", shortName: "Strength", defaultStand: "strength_ship", stats: { hp: 152, speed: 112, power: 15, range: 52 } },
    ebony_devil: { id: "ebony_devil", name: "Дево · Ebony Devil", shortName: "Ebony Devil", defaultStand: "ebony_devil", stats: { hp: 148, speed: 148, power: 13, range: 46 } },
    yellow_temp: { id: "yellow_temp", name: "Раббер Соул", shortName: "Y. Temp", defaultStand: "yellow_temperance", stats: { hp: 162, speed: 126, power: 14, range: 46 } },
  };

  function createBattleSystem(charSprites, audio, standSpritesInput) {
    const standSprites =
      standSpritesInput ||
      (window.BW.CharacterSprites && window.BW.CharacterSprites.getStands
        ? window.BW.CharacterSprites.getStands()
        : {});

    const STAGE = { w: 480, h: 270, groundY: 238, left: 42, right: 438 };
    const keys = new Set();
    const justPressed = new Set();
    const arenaCache = {};

    let active = false;
    let onFinish = null;
    let cfg = null;
    let p1 = null;
    let p2 = null;
    let projectiles = [];
    let effects = []; // кулаки ОРА/МУДА, Star Finger, Fire Wall, лозы, каток Road Roller, traps, hit-bursts!
    let particles = [];
    let floating = [];
    let timer = 99;
    let hitstop = 0;
    let shake = 0;
    let endTimer = 0;
    let outcome = null;
    let flashBanner = "";
    let flashTimer = 0;
    let cutIn = null;
    let timeStopTimer = 0;
    let timeStopOwner = null;
    let roundNum = 1;
    let roundsToWin = 1;
    let winsP1 = 0;
    let winsP2 = 0;
    let totalDmgP1 = 0;
    let lastHitDmgP1 = 0;
    let roundResetting = false;
    let playerSkills = {};

    function isTypingInChat() {
      const el = document.activeElement;
      return el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
    }

    function onKeyDown(e) {
      if (!active || isTypingInChat()) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
      if (!e.repeat) justPressed.add(e.code);
      keys.add(e.code);
    }
    function onKeyUp(e) { keys.delete(e.code); }
    function onBlur() { keys.clear(); justPressed.clear(); }

    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    function getFighterMeta(id) {
      return C.CHARACTER_META[id] || EXTRA_FIGHTERS[id] || C.CHARACTER_META.jotaro;
    }

    function getStandMeta(standId, charMeta) {
      return (C.STAND_META && C.STAND_META[standId]) ||
        (C.STAND_META && charMeta && C.STAND_META[charMeta.defaultStand]) ||
        C.STAND_META.star_platinum;
    }

    function makeFighter(id, standId, x, facing, maxHp, bonusDmg, bonusSpeed, meterMult, startMeter, isAi) {
      const meta = getFighterMeta(id);
      const standMeta = getStandMeta(standId || meta.defaultStand, meta);
      const hp = Math.max(40, Math.round(maxHp || meta.stats.hp));
      return {
        id, standId: standMeta.id, name: meta.shortName, standName: standMeta.name,
        meta, standMeta, x, y: STAGE.groundY, vx: 0, vy: 0, facing,
        hp, hpTrail: hp, maxHp: hp, standGauge: 100,
        meter: Math.min(200, Math.max(0, startMeter || 28)),
        meterMult: meterMult || 1,
        standOn: true, armorOff: false, guard: false,
        attack: null, stun: 0, combo: 0, comboTimer: 0, secondWindDone: false,
        power: meta.stats.power + (standMeta.bonusPower || 0) + (bonusDmg || 0),
        speed: meta.stats.speed + (standMeta.bonusSpeed || 0) + (bonusSpeed || 0),
        range: meta.stats.range + (standMeta.bonusRange || 0),
        isAi, aiTimer: 0.35, aiMove: 0, anim: 0,
      };
    }

    function setupRound(keepMeter) {
      const pm = getFighterMeta(cfg.playerId);
      const em = getFighterMeta(cfg.enemyId);
      const surgeLvl = playerSkills.stand_surge || 0;
      const baseM = (cfg.startMeter || 32) + surgeLvl * 10;
      const m1 = keepMeter && p1 ? Math.min(200, Math.max(baseM, p1.meter * 0.65)) : baseM;
      const m2 = keepMeter && p2 ? Math.min(200, Math.max(24, p2.meter * 0.6)) : 24;
      p1 = makeFighter(cfg.playerId, cfg.standId || pm.defaultStand, 128, 1, pm.stats.hp + (cfg.bonusHp || 0), cfg.bonusDamage || 0, cfg.bonusSpeed || 0, cfg.meterGainMult || 1, m1, false);
      p2 = makeFighter(cfg.enemyId, cfg.enemyStandId || em.defaultStand, 352, -1, cfg.enemyHp || em.stats.hp, 0, 0, 1, m2, true);
      projectiles = []; effects = []; particles = []; floating = [];
      timer = 99; hitstop = 0; shake = 0; cutIn = null;
      timeStopTimer = 0; timeStopOwner = null;
      outcome = null; roundResetting = false; totalDmgP1 = 0; lastHitDmgP1 = 0;
      flashBanner = roundsToWin > 1 ? "РАУНД " + roundNum + " — В БОЙ!" : cfg.banner || "FIGHT!";
      flashTimer = 1.25;
      if (audio) audio.playSfx(roundNum === 1 ? "stand_on" : "round");
    }

    function start(options, finishCb) {
      active = true; cfg = options || {}; onFinish = finishCb;
      keys.clear(); justPressed.clear();
      roundsToWin = cfg.roundsToWin || 1;
      roundNum = 1; winsP1 = 0; winsP2 = 0;
      playerSkills = cfg.skills || {};
      setupRound(false);
      if (audio) audio.setMusicMode("battle");
    }

    function stop() { active = false; keys.clear(); justPressed.clear(); }

    function addText(x, y, text, color) {
      if (floating.length >= 12) floating.shift();
      floating.push({ x, y, text, color, life: 0.68 });
    }

    function spawnBurst(x, y, color, count) {
      if (effects.length < 34) {
        effects.push({ kind: "hitburst", x, y, color, life: 0.16, maxLife: 0.16, size: 18 });
      }
      for (let i = 0; i < count; i++) {
        if (particles.length >= 56) break;
        particles.push({
          x, y, vx: (Math.random() - 0.5) * 195, vy: -50 - Math.random() * 145,
          life: 0.22 + Math.random() * 0.18, maxLife: 0.4, size: 2 + (i % 2), color,
        });
      }
    }

    function addEffect(obj) {
      if (effects.length >= 34) effects.shift();
      effects.push(obj);
    }

    function addProj(obj) {
      if (projectiles.length >= 18) projectiles.shift();
      projectiles.push(obj);
    }

    function applyHit(a, d, dmg, knock, isHeavy, extra) {
      let real = dmg;
      if (d.guard && d.stun <= 0) {
        const gLvl = !d.isAi ? playerSkills.iron_guard || 0 : 0;
        const mult = Math.max(0.08, 0.22 - gLvl * 0.025);
        real = Math.max(1, Math.round(dmg * mult));
        d.meter = Math.min(200, d.meter + (8 + gLvl * 2) * d.meterMult);
        d.standGauge = Math.max(0, d.standGauge - (isHeavy ? 14 : 6));
        d.vx = a.facing * (knock * 0.4);
        addText(d.x, d.y - 90, "БЛОК!", "#9be2ff");
        spawnBurst((a.x + d.x) / 2, d.y - 54, "#8be8ff", 5);
        if (audio) audio.playSfx("block");
      } else {
        d.stun = isHeavy ? 0.28 : 0.15;
        if (extra && extra.pull) {
          d.vx = -a.facing * 180;
          d.x = a.x + a.facing * Math.max(46, Math.abs(d.x - a.x) - 52);
          d.x = Math.max(STAGE.left, Math.min(STAGE.right, d.x));
        } else {
          d.vx = a.facing * knock;
        }
        d.vy = extra && extra.launch ? -220 : isHeavy ? -95 : -24;
        a.combo++; a.comboTimer = 1.75;
        a.meter = Math.min(200, a.meter + (isHeavy ? 15 : 9) * a.meterMult);
        d.meter = Math.min(200, d.meter + 8 * d.meterMult);
        if (a === p1) {
          lastHitDmgP1 = real; totalDmgP1 += real;
          const swLvl = playerSkills.second_wind || 0;
          if (swLvl > 0 && a.combo >= 3 && !a.secondWindDone) {
            a.secondWindDone = true;
            const heal = 5 + swLvl * 2;
            a.hp = Math.min(a.maxHp, a.hp + heal);
            addText(a.x, a.y - 108, "+" + heal + " HP", "#6eff9c");
          }
        }
        hitstop = isHeavy ? 0.06 : 0.025;
        shake = isHeavy ? 6.5 : 2.8;
        spawnBurst(d.x, d.y - 54, isHeavy ? "#ffbe59" : "#fff1c7", isHeavy ? 10 : 6);
        addText(d.x, d.y - 96, "-" + real, isHeavy ? "#ff6b4a" : "#fff1c7");
        if (audio) audio.playSfx(isHeavy ? "hit_heavy" : "hit_light");
      }
      d.hp = Math.max(0, d.hp - real);
    }

    // ============ НАСТОЯЩИЕ СКИЛЛЫ HFTF (БЕЗ КУБОВ!) ============
    function triggerSpecial1(f) {
      if (f.meter < 16) return;
      f.meter -= 16;
      const rushMult = !f.isAi && playerSkills.ora_rush ? 1 + playerSkills.ora_rush * 0.12 : 1;
      const dmg = Math.round(f.power * 0.95 * rushMult);
      const inAir = f.y < STAGE.groundY - 12;
      const st = f.standId;
      f.attack = { kind: "special", pose: 2, timer: 0.36, duration: 0.36, reach: f.range + 22, dmg: Math.round(dmg * 0.7), hit: false, knock: 85 };

      if (st === "star_platinum") {
        // Ora Ora / Air Ora Ora!
        addText(f.x + f.facing * 26, f.y - 96, inAir ? "AIR ORA ORA!" : "ORA ORA ORA!", "#ffe680");
        if (audio) audio.playSfx("barrage");
        for (let i = 0; i < 6; i++) {
          addProj({ owner: f, kind: "fist", x: f.x + f.facing * (28 + i * 8), y: f.y - 36 - (i % 3) * 18, vx: f.facing * (225 + i * 16), dmg: Math.round(dmg * 0.34), color: "#9c6bff", accent: "#70ffd6", size: 16, life: 0.44 });
        }
      } else if (st === "the_world") {
        addText(f.x + f.facing * 26, f.y - 96, inAir ? "AIR MUDA!" : "MUDA MUDA!", "#ffd64a");
        if (audio) audio.playSfx("barrage");
        for (let i = 0; i < 6; i++) {
          addProj({ owner: f, kind: "fist", x: f.x + f.facing * (28 + i * 8), y: f.y - 36 - (i % 3) * 18, vx: f.facing * (230 + i * 16), dmg: Math.round(dmg * 0.36), color: "#ffd13b", accent: "#42d95c", size: 16, life: 0.44 });
        }
      } else if (st === "magicians_red") {
        if (inAir) {
          addText(f.x + f.facing * 20, f.y - 96, "FIRE EAGLE!", "#ffaa42");
          if (audio) audio.playSfx("projectile");
          addProj({ owner: f, kind: "fire_eagle", x: f.x + f.facing * 28, y: f.y - 54, vx: f.facing * 235, vy: 55, dmg, color: "#ff6622", size: 22, life: 1.3 });
        } else {
          addText(f.x + f.facing * 20, f.y - 96, "CROSSFIRE HURRICANE!", "#ffba4d");
          if (audio) audio.playSfx("projectile");
          addProj({ owner: f, kind: "ankh", x: f.x + f.facing * 32, y: f.y - 54, vx: f.facing * 215, dmg, color: "#ff6622", size: 22, life: 1.5 });
        }
      } else if (st === "hierophant_green") {
        addText(f.x + f.facing * 20, f.y - 96, inAir ? "INDY'S ARM!" : "EMERALD SPLASH!", "#7affb5");
        if (audio) audio.playSfx("projectile");
        const count = inAir ? 3 : 5;
        for (let i = 0; i < count; i++) {
          const vy = (i - (count - 1) / 2) * 34;
          addProj({ owner: f, kind: "emerald", x: f.x + f.facing * 30, y: f.y - 56, vx: f.facing * 265, vy, dmg: Math.round(dmg * 0.45), color: "#36e381", size: 12, life: 1.2 });
        }
      } else if (st === "silver_chariot") {
        addText(f.x + f.facing * 24, f.y - 96, inAir ? "NEEDLE PIERCE!" : "MILLION PRICKS!", "#d8eaff");
        if (audio) audio.playSfx("barrage");
        for (let i = 0; i < 6; i++) {
          addProj({ owner: f, kind: "rapier", x: f.x + f.facing * (28 + i * 10), y: f.y - 42 - (i % 3) * 14, vx: f.facing * (295 + i * 12), dmg: Math.round(dmg * 0.34), color: "#e8f2ff", size: 18, life: 0.34 });
        }
      } else if (st === "hermit_purple") {
        addText(f.x + f.facing * 22, f.y - 96, "WEB STRIKE!", "#e08cff");
        if (audio) audio.playSfx("projectile");
        addEffect({ kind: "vine_whip", x: f.x + f.facing * 24, y: f.y - 52, dir: f.facing, len: 145, color: "#c952eb", life: 0.28, maxLife: 0.28 });
        const target = f === p1 ? p2 : p1;
        if (Math.sign(target.x - f.x) === f.facing && Math.abs(target.x - f.x) <= 165) {
          applyHit(f, target, dmg, 72, false, { pull: true });
        }
      } else if (st === "the_fool") {
        if (inAir) {
          addText(f.x, f.y - 86, "SAND BOMBS!", "#ffd980");
          f.vy = -80;
          addProj({ owner: f, kind: "sand_bomb", x: f.x + f.facing * 12, y: f.y - 24, vx: f.facing * 90, vy: 110, dmg, color: "#e0b05e", size: 14, life: 1.2 });
        } else {
          addText(f.x + f.facing * 20, f.y - 90, "SAND CRUSH!", "#ffd980");
          if (audio) audio.playSfx("projectile");
          addProj({ owner: f, kind: "sand_wave", x: f.x + f.facing * 32, y: STAGE.groundY - 22, vx: f.facing * 210, dmg, color: "#e8be6b", size: 28, life: 1.15 });
        }
      } else if (st === "dark_blue_moon") {
        addText(f.x + f.facing * 18, f.y - 92, "ЧЕШУЯ-ЛЕЗВИЯ!", "#7ce8ff");
        if (audio) audio.playSfx("projectile");
        for (let i = 0; i < 3; i++) addProj({ owner: f, kind: "scale", x: f.x + f.facing * 28, y: f.y - 44 - i * 16, vx: f.facing * 250, dmg: Math.round(dmg * 0.52), color: "#52d1ff", size: 12, life: 1.1 });
      } else {
        addText(f.x + f.facing * 18, f.y - 92, f.standMeta.specialName.toUpperCase(), "#ffe484");
        if (audio) audio.playSfx("projectile");
        addProj({ owner: f, kind: "rapier", x: f.x + f.facing * 30, y: f.y - 52, vx: f.facing * 245, dmg, color: f.standMeta.color, size: 18, life: 1.1 });
      }
    }

    function triggerSpecial2(f) {
      if (f.meter < 22) return;
      f.meter -= 22;
      const rushMult = !f.isAi && playerSkills.ora_rush ? 1 + playerSkills.ora_rush * 0.12 : 1;
      const dmg = Math.round(f.power * 1.15 * rushMult);
      const st = f.standId;
      const target = f === p1 ? p2 : p1;
      f.attack = { kind: "special", pose: 2, timer: 0.4, duration: 0.4, reach: 50, dmg: 0, hit: true, knock: 40 };

      if (st === "star_platinum") {
        addText(f.x + f.facing * 26, f.y - 102, "STAR FINGER!", "#7affea");
        if (audio) audio.playSfx("super");
        addEffect({ kind: "star_finger", x: f.x + f.facing * 30, y: f.y - 60, dir: f.facing, len: 185, life: 0.34, maxLife: 0.34 });
        if (Math.sign(target.x - f.x) === f.facing && Math.abs(target.x - f.x) <= 200) applyHit(f, target, dmg, 40, true, { pull: true });
      } else if (st === "the_world") {
        addText(f.x + f.facing * 26, f.y - 102, "CHECKMATE!", "#e6f2ff");
        if (audio) audio.playSfx("barrage");
        for (let i = 0; i < 4; i++) addProj({ owner: f, kind: "knife", x: f.x + f.facing * 26, y: f.y - 42 - i * 11, vx: f.facing * (285 + i * 10), dmg: Math.round(dmg * 0.42), color: "#f0f5ff", size: 14, life: 1.25 });
        addEffect({ kind: "stingy_eyes", x: f.x + f.facing * 18, y: f.y - 84, dir: f.facing, len: 135, life: 0.22, maxLife: 0.22 });
      } else if (st === "magicians_red") {
        addText(f.x + f.facing * 24, f.y - 102, "FIRE WALL!", "#ffae38");
        if (audio) audio.playSfx("super");
        addProj({ owner: f, kind: "fire_wall", x: f.x + f.facing * 38, y: STAGE.groundY - 46, vx: f.facing * 145, dmg, color: "#ff7722", size: 32, life: 1.1 });
      } else if (st === "hierophant_green") {
        addText(f.x + f.facing * 22, f.y - 102, "MYSTIC TRAP!", "#69ffaa");
        if (audio) audio.playSfx("projectile");
        addProj({ owner: f, kind: "trap", x: f.x + f.facing * 115, y: STAGE.groundY - 8, vx: 0, dmg, color: "#36e381", size: 22, life: 5.5 });
      } else if (st === "silver_chariot") {
        addText(f.x + f.facing * 24, f.y - 102, "SHOOTING STAR!", "#e0ecff");
        if (audio) audio.playSfx("barrage");
        f.vx = f.facing * 260;
        addProj({ owner: f, kind: "rapier", x: f.x + f.facing * 34, y: f.y - 54, vx: f.facing * 340, dmg, color: "#ffffff", size: 24, life: 0.85 });
      } else if (st === "hermit_purple") {
        addText(f.x + f.facing * 22, f.y - 102, "HERMIT WEB!", "#e699ff");
        if (audio) audio.playSfx("projectile");
        addEffect({ kind: "vine_whip", x: f.x + f.facing * 24, y: f.y - 54, dir: f.facing, len: 190, color: "#ffe066", life: 0.34, maxLife: 0.34 });
        if (Math.sign(target.x - f.x) === f.facing && Math.abs(target.x - f.x) <= 205) applyHit(f, target, dmg, 40, true, { pull: true });
      } else if (st === "the_fool") {
        addText(f.x + f.facing * 22, f.y - 102, "SAND FOUNTAIN!", "#ffd980");
        if (audio) audio.playSfx("super");
        const gx = Math.max(STAGE.left + 20, Math.min(STAGE.right - 20, target.x));
        addEffect({ kind: "sand_fountain", x: gx, y: STAGE.groundY, life: 0.45, maxLife: 0.45 });
        if (Math.abs(target.x - gx) < 42) applyHit(f, target, dmg, 25, true, { launch: true });
      } else {
        triggerSpecial1(f);
      }
    }

    function triggerSuper(f) {
      if (f.meter < 50) return;
      f.meter -= 50;
      const rushMult = !f.isAi && playerSkills.ora_rush ? 1 + playerSkills.ora_rush * 0.12 : 1;
      const dmg = Math.round(f.power * 2.1 * rushMult);
      const st = f.standId;
      const target = f === p1 ? p2 : p1;
      f.attack = { kind: "super", pose: 2, timer: 0.52, duration: 0.52, reach: 96, dmg: Math.round(dmg * 0.6), hit: false, knock: 165 };

      cutIn = { id: f.id, name: f.name, move: f.standMeta.superName.toUpperCase(), color: f.standMeta.color || "#ffd13b", timer: 0.65, side: f === p1 ? -1 : 1 };
      hitstop = 0.22; shake = 8;
      if (audio) audio.playSfx(st === "the_world" ? "roller" : "super");

      if (st === "the_world") {
        // НАСТОЯЩИЙ ДОРОЖНЫЙ КАТОК DIO С НЕБА!
        addEffect({ kind: "road_roller", x: target.x, y: -40, targetY: STAGE.groundY - 40, owner: f, dmg, hit: false, life: 1.0, maxLife: 1.0 });
      } else if (st === "star_platinum") {
        for (let i = 0; i < 10; i++) addProj({ owner: f, kind: "fist", x: f.x + f.facing * (28 + i * 10), y: f.y - 30 - (i % 4) * 16, vx: f.facing * (290 + i * 14), dmg: Math.round(dmg * 0.3), color: "#b380ff", accent: "#fff099", size: 20, life: 0.6 });
      } else if (st === "magicians_red") {
        for (let i = -1; i <= 1; i++) addProj({ owner: f, kind: "ankh", x: f.x + f.facing * 32, y: f.y - 54 + i * 24, vx: f.facing * 240, dmg: Math.round(dmg * 0.52), color: "#ff7722", size: 28, life: 1.5 });
      } else if (st === "hierophant_green") {
        for (let i = 0; i < 11; i++) addProj({ owner: f, kind: "emerald", x: f.x + f.facing * (22 + (i % 3) * 12), y: 40 + (i % 5) * 32, vx: f.facing * (275 + (i % 3) * 28), vy: 32, dmg: Math.round(dmg * 0.28), color: "#36e381", size: 14, life: 1.25 });
      } else if (st === "silver_chariot") {
        addProj({ owner: f, kind: "rapier", x: f.x + f.facing * 34, y: f.y - 56, vx: f.facing * 365, dmg, color: "#fff6a8", size: 30, life: 1.1 });
      } else if (st === "hermit_purple") {
        addProj({ owner: f, kind: "hamon_wave", x: f.x + f.facing * 36, y: f.y - 52, vx: f.facing * 270, dmg, color: "#ffe054", size: 32, life: 1.3 });
      } else if (st === "the_fool") {
        addProj({ owner: f, kind: "sand_wave", x: f.x + f.facing * 34, y: STAGE.groundY - 34, vx: f.facing * 245, dmg, color: "#ffd970", size: 42, life: 1.4 });
      } else {
        addProj({ owner: f, kind: "ankh", x: f.x + f.facing * 34, y: f.y - 54, vx: f.facing * 255, dmg, color: f.standMeta.color, size: 26, life: 1.2 });
      }
    }

    function triggerUlt(f) {
      const tsLvl = !f.isAi ? playerSkills.time_stop || 0 : 0;
      const cost = (f.standId === "star_platinum" || f.standId === "the_world") && tsLvl > 0 ? 50 : 75;
      if (f.meter < cost) {
        if (!f.isAi) addText(f.x, f.y - 96, "НУЖНО " + cost + " ШКАЛЫ!", "#ff8d7a");
        return;
      }
      f.meter -= cost;
      const st = f.standId;
      const target = f === p1 ? p2 : p1;
      cutIn = { id: f.id, name: f.name, move: (f.standMeta.ultName || f.standMeta.superName).toUpperCase(), color: f.standMeta.color || "#ffd13b", timer: 0.72, side: f === p1 ? -1 : 1 };
      hitstop = 0.24; shake = 9;

      if (st === "star_platinum" || st === "the_world") {
        timeStopOwner = f;
        timeStopTimer = 2.0 + tsLvl * 0.4;
        if (audio) audio.playSfx("timestop");
        if (st === "the_world") {
          for (let i = 0; i < 4; i++) addProj({ owner: f, kind: "knife", x: target.x + (i < 2 ? -55 : 55), y: target.y - 36 - (i % 2) * 28, vx: i < 2 ? 260 : -260, dmg: Math.round(f.power * 0.65), color: "#ffffff", size: 14, life: 3.2 });
        }
      } else if (st === "silver_chariot") {
        f.armorOff = true;
        f.speed += 36;
        addText(f.x, f.y - 102, "ARMOR OFF! +СКОРОСТЬ", "#ffe880");
        if (audio) audio.playSfx("super");
        for (let i = 0; i < 8; i++) addProj({ owner: f, kind: "rapier", x: f.x + f.facing * (28 + i * 9), y: f.y - 32 - (i % 4) * 18, vx: f.facing * 355, dmg: Math.round(f.power * 0.45), color: "#ffe89e", size: 22, life: 0.7 });
      } else if (st === "the_fool") {
        addEffect({ kind: "sandstorm", x: target.x, y: STAGE.groundY, owner: f, dmg: Math.round(f.power * 2.2), hit: false, life: 0.9, maxLife: 0.9 });
        if (audio) audio.playSfx("super");
      } else {
        addProj({ owner: f, kind: st === "magicians_red" ? "ankh" : "hamon_wave", x: f.x + f.facing * 38, y: f.y - 54, vx: f.facing * 290, dmg: Math.round(f.power * 2.4), color: f.standMeta.color, size: 38, life: 1.5 });
        if (audio) audio.playSfx("super");
      }
    }

    function updateAi(ai, target, dt) {
      ai.aiTimer -= dt;
      const dist = Math.abs(target.x - ai.x);
      ai.guard = false;
      if (ai.aiTimer <= 0) {
        ai.aiTimer = 0.24 + Math.random() * 0.28;
        const r = Math.random();
        if (dist > 105) {
          ai.aiMove = r < 0.7 ? (target.x > ai.x ? 1 : -1) : 0;
          if (r > 0.72 && ai.meter >= 22) (Math.random() > 0.5 ? triggerSpecial1 : triggerSpecial2)(ai);
        } else {
          if (target.attack && r < 0.35) ai.guard = true;
          else if (ai.meter >= 52 && r < 0.16) triggerSuper(ai);
          else if (r < 0.44) { ai.attack = { kind: "light", pose: 2, timer: 0.2, duration: 0.2, reach: ai.range + 14, dmg: Math.round(ai.power * 0.72), hit: false, knock: 58 }; if (audio) audio.playSfx("select"); }
          else if (r < 0.72) { ai.attack = { kind: "heavy", pose: 3, timer: 0.32, duration: 0.32, reach: ai.range + 22, dmg: Math.round(ai.power * 1.25), hit: false, knock: 120 }; if (audio) audio.playSfx("hit_light"); }
          else if (r < 0.85) ai.aiMove = -(target.x > ai.x ? 1 : -1);
          else if (ai.y >= STAGE.groundY) ai.vy = -275;
        }
      }
      if (!ai.guard && !ai.attack && ai.stun <= 0) ai.vx = ai.aiMove * ai.speed * 0.74;
    }

    function updateFighter(f, other, dt, frozen) {
      if (frozen) return;
      f.anim += dt;
      f.facing = other.x >= f.x ? 1 : -1;
      if (f.comboTimer > 0) {
        f.comboTimer -= dt;
        if (f.comboTimer <= 0) { f.combo = 0; f.secondWindDone = false; if (f === p1) totalDmgP1 = 0; }
      }
      if (f.stun > 0) f.stun = Math.max(0, f.stun - dt);
      f.meter = Math.min(200, f.meter + dt * 5.2 * f.meterMult);
      f.standGauge = Math.min(100, f.standGauge + dt * (f.standOn ? 3.5 : 12));
      if (f.standGauge <= 0 && f.standOn) f.standOn = false;

      if (!f.isAi && !outcome) {
        const left = keys.has("KeyA") || keys.has("ArrowLeft");
        const right = keys.has("KeyD") || keys.has("ArrowRight");
        const down = keys.has("KeyS") || keys.has("ArrowDown");
        const up = justPressed.has("KeyW") || justPressed.has("ArrowUp");
        f.guard = down && !f.attack && f.stun <= 0;
        if (f.stun <= 0 && !f.guard) {
          const dir = (right ? 1 : 0) - (left ? 1 : 0);
          f.vx = dir * f.speed * (f.attack ? 0.28 : 1);
          if (up && f.y >= STAGE.groundY) f.vy = -305;
        }
        // Advancing guard (отталкивание врага в блоке!)
        if (f.guard && (justPressed.has("KeyJ") || justPressed.has("KeyK")) && Math.abs(other.x - f.x) < 95) {
          other.vx = f.facing * 230;
          addText(f.x + f.facing * 20, f.y - 84, "PUSH BLOCK!", "#9be8ff");
          spawnBurst(f.x + f.facing * 28, f.y - 54, "#8be8ff", 5);
        }
        if (justPressed.has("KeyV") || justPressed.has("KeyO")) {
          if (f.standGauge > 10 || f.standOn) {
            f.standOn = !f.standOn;
            if (audio) audio.playSfx("stand_on");
            addText(f.x, f.y - 102, f.standOn ? "СТЕНД ВКЛ" : "СТЕНД ВЫКЛ", "#ffe49e");
          }
        }
        if (!f.attack && f.stun <= 0) {
          if (justPressed.has("KeyJ") || justPressed.has("KeyZ")) { f.attack = { kind: "light", pose: 2, timer: 0.19, duration: 0.19, reach: f.range + (f.standOn ? 18 : 8), dmg: Math.round(f.power * 0.75), hit: false, knock: 62 }; if (audio) audio.playSfx("select"); }
          else if (justPressed.has("KeyK") || justPressed.has("KeyX")) { f.attack = { kind: "heavy", pose: 3, timer: 0.32, duration: 0.32, reach: f.range + (f.standOn ? 24 : 12), dmg: Math.round(f.power * 1.28), hit: false, knock: 126 }; if (audio) audio.playSfx("hit_light"); }
          else if (justPressed.has("KeyQ") || (down && (justPressed.has("KeyL") || justPressed.has("KeyC")))) triggerSpecial2(f);
          else if (justPressed.has("KeyL") || justPressed.has("KeyC")) triggerSpecial1(f);
          else if (justPressed.has("KeyU") || justPressed.has("KeyB")) triggerSuper(f);
          else if (justPressed.has("KeyT") || justPressed.has("KeyI")) triggerUlt(f);
        }
      } else if (f.isAi && !outcome) {
        updateAi(f, other, dt);
      } else {
        f.vx *= 0.85;
      }

      f.vy += 720 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.y > STAGE.groundY) { f.y = STAGE.groundY; f.vy = 0; }
      f.x = Math.max(STAGE.left, Math.min(STAGE.right, f.x));
      if (f.stun > 0) f.vx *= 0.88;

      if (f.attack) {
        f.attack.timer -= dt;
        if (!f.attack.hit && f.attack.timer <= f.attack.duration * 0.65) {
          const dist = Math.abs(other.x - f.x);
          const dy = Math.abs(other.y - f.y);
          if (dist <= f.attack.reach && dy <= 58) {
            f.attack.hit = true;
            applyHit(f, other, f.attack.dmg, f.attack.knock, f.attack.kind === "heavy" || f.attack.kind === "super");
          }
        }
        if (f.attack.timer <= 0) f.attack = null;
      }
    }

    function update(dt) {
      if (!active) return;
      if (justPressed.has("Escape")) { justPressed.clear(); active = false; if (onFinish) onFinish("quit"); return; }

      if (p1 && p1.hpTrail > p1.hp) p1.hpTrail = Math.max(p1.hp, p1.hpTrail - dt * 52);
      if (p2 && p2.hpTrail > p2.hp) p2.hpTrail = Math.max(p2.hp, p2.hpTrail - dt * 52);
      if (flashTimer > 0) flashTimer = Math.max(0, flashTimer - dt);
      if (shake > 0) shake = Math.max(0, shake - dt * 24);
      if (cutIn) { cutIn.timer -= dt; if (cutIn.timer <= 0) cutIn = null; }
      if (hitstop > 0) { hitstop = Math.max(0, hitstop - dt); justPressed.clear(); return; }
      if (timeStopTimer > 0) {
        timeStopTimer = Math.max(0, timeStopTimer - dt);
        if (timeStopTimer <= 0) { timeStopOwner = null; addText(240, 120, "ВРЕМЯ ВНОВЬ ПОШЛО!", "#ffe89e"); }
      }

      if (!outcome) {
        if (timeStopTimer <= 0) timer = Math.max(0, timer - dt);
        updateFighter(p1, p2, dt, timeStopTimer > 0 && timeStopOwner === p2);
        updateFighter(p2, p1, dt, timeStopTimer > 0 && timeStopOwner === p1);

        for (let i = projectiles.length - 1; i >= 0; i--) {
          const pr = projectiles[i];
          if (timeStopTimer > 0 && pr.owner !== timeStopOwner) continue;
          pr.x += (pr.vx || 0) * dt;
          pr.y += (pr.vy || 0) * dt;
          if (pr.kind === "sand_bomb" && pr.y >= STAGE.groundY - 6) {
            spawnBurst(pr.x, STAGE.groundY - 12, "#ebc06e", 8);
            const tgt = pr.owner === p1 ? p2 : p1;
            if (Math.abs(tgt.x - pr.x) < 42) applyHit(pr.owner, tgt, pr.dmg, 70, true);
            projectiles.splice(i, 1); continue;
          }
          pr.life -= dt;
          const target = pr.owner === p1 ? p2 : p1;
          if (Math.abs(pr.x - target.x) < 28 && Math.abs(pr.y - (target.y - 52)) < 46) {
            applyHit(pr.owner, target, pr.dmg, 88, pr.size >= 22);
            projectiles.splice(i, 1); continue;
          }
          if (pr.life <= 0 || pr.x < -30 || pr.x > STAGE.w + 30) projectiles.splice(i, 1);
        }

        for (let i = effects.length - 1; i >= 0; i--) {
          const ef = effects[i];
          ef.life -= dt;
          if (ef.kind === "road_roller") {
            ef.y = Math.min(ef.targetY, ef.y + 420 * dt);
            if (!ef.hit && ef.y >= ef.targetY - 6) {
              ef.hit = true;
              shake = 12;
              const tgt = ef.owner === p1 ? p2 : p1;
              spawnBurst(ef.x, STAGE.groundY - 22, "#ffae2b", 18);
              addText(ef.x, STAGE.groundY - 108, "RODA ROLLA DA!", "#ffe64a");
              if (Math.abs(tgt.x - ef.x) < 76) applyHit(ef.owner, tgt, ef.dmg, 110, true);
            }
          } else if (ef.kind === "sandstorm" && !ef.hit && ef.life < ef.maxLife * 0.5) {
            ef.hit = true;
            const tgt = ef.owner === p1 ? p2 : p1;
            if (Math.abs(tgt.x - ef.x) < 88) applyHit(ef.owner, tgt, ef.dmg, 120, true, { launch: true });
          }
          if (ef.life <= 0) effects.splice(i, 1);
        }

        if (p2.hp <= 0 || p1.hp <= 0 || timer <= 0) {
          const rw = p1.hp >= p2.hp ? "p1" : "p2";
          if (rw === "p1") winsP1++; else winsP2++;
          if (winsP1 >= roundsToWin || winsP2 >= roundsToWin) {
            outcome = winsP1 >= roundsToWin ? "win" : "lose";
            roundResetting = false; endTimer = 1.6;
            flashBanner = outcome === "win" ? "K.O.! ПОБЕДА!" : "K.O.! ПОРАЖЕНИЕ";
          } else {
            outcome = rw === "p1" ? "round_win" : "round_lose";
            roundResetting = true; endTimer = 1.3;
            flashBanner = rw === "p1" ? "K.O.! РАУНД ЗА ТОБОЙ!" : "K.O.! РАУНД ПРОИГРАН";
          }
          flashTimer = endTimer; shake = 9;
          if (audio) audio.playSfx(rw === "p1" ? "victory" : "ko");
        }
      } else {
        endTimer -= dt;
        if (endTimer <= 0) {
          if (roundResetting) { roundNum++; setupRound(true); }
          else { active = false; const res = outcome; if (onFinish) onFinish(res); return; }
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i]; pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 420 * dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }
      for (let i = floating.length - 1; i >= 0; i--) {
        const fl = floating[i]; fl.life -= dt; fl.y -= 26 * dt;
        if (fl.life <= 0) floating.splice(i, 1);
      }
      justPressed.clear();
    }

    function getArenaCanvas(arena) {
      const key = arena || "cairo_night";
      if (arenaCache[key]) return arenaCache[key];
      const off = document.createElement("canvas");
      off.width = STAGE.w; off.height = STAGE.h;
      const g = off.getContext("2d"); g.imageSmoothingEnabled = false;

      if (key === "mansion") {
        const bg = g.createLinearGradient(0, 0, 0, STAGE.groundY);
        bg.addColorStop(0, "#1d1030"); bg.addColorStop(1, "#45244d");
        g.fillStyle = bg; g.fillRect(0, 0, STAGE.w, STAGE.groundY);
        g.fillStyle = "#591626"; g.fillRect(0, 0, 74, STAGE.groundY); g.fillRect(STAGE.w - 74, 0, 74, STAGE.groundY);
        g.fillStyle = "#483f54"; g.fillRect(184, 158, 112, 52);
        for (const cx of [148, 332]) {
          const glow = g.createRadialGradient(cx, 138, 4, cx, 138, 56);
          glow.addColorStop(0, "rgba(255, 200, 96, 0.72)"); glow.addColorStop(1, "rgba(255, 130, 32, 0)");
          g.fillStyle = glow; g.fillRect(cx - 56, 82, 112, 112);
          g.fillStyle = "#b8842a"; g.fillRect(cx - 2, 146, 4, 62); g.fillRect(cx - 10, 146, 20, 4);
          g.fillStyle = "#fff1a8"; g.fillRect(cx - 2, 136, 4, 10);
        }
        g.fillStyle = "#263b5e"; g.fillRect(0, STAGE.groundY - 22, STAGE.w, 60);
        g.fillStyle = "#8a1c1e"; g.beginPath(); g.moveTo(86, STAGE.groundY - 20); g.lineTo(394, STAGE.groundY - 20); g.lineTo(448, STAGE.h); g.lineTo(32, STAGE.h); g.closePath(); g.fill();
        g.fillStyle = "#f2c144"; g.fillRect(86, STAGE.groundY - 20, 308, 3);
      } else if (key === "cairo_night" || key === "lobby_pvp") {
        const sky = g.createLinearGradient(0, 0, 0, STAGE.groundY);
        sky.addColorStop(0, "#1c0e38"); sky.addColorStop(0.6, "#4d236b"); sky.addColorStop(1, "#9c3e91");
        g.fillStyle = sky; g.fillRect(0, 0, STAGE.w, STAGE.groundY);
        g.fillStyle = "#281b47";
        g.fillRect(42, 128, 34, 110); g.fillRect(92, 104, 48, 134); g.fillRect(298, 118, 44, 120); g.fillRect(366, 94, 38, 144); g.fillRect(430, 56, 22, 182);
        g.fillStyle = "#162d54"; g.fillRect(0, STAGE.groundY - 12, STAGE.w, 46);
        g.strokeStyle = "#62d8ff"; g.lineWidth = 1.5;
        for (let x = -40; x < STAGE.w + 40; x += 48) { g.beginPath(); g.moveTo(x, STAGE.groundY - 10); g.lineTo(x + (x - 240) * 0.4, STAGE.h); g.stroke(); }
        g.beginPath(); g.moveTo(0, STAGE.groundY + 6); g.lineTo(STAGE.w, STAGE.groundY + 6); g.stroke();
      } else {
        const themes = {
          jail: ["#161524", "#2c3147", "#232533"],
          fire_cell: ["#240c10", "#7d2418", "#3b1714"],
          courtyard: ["#8c3d2e", "#e8943c", "#6e4e35"],
          plane: ["#14152b", "#312b54", "#292638"],
          terrace: ["#7a1e24", "#e6732c", "#4d2b22"],
          ship: ["#102c4d", "#2c7ab3", "#634229"],
          hotel: ["#3b1b29", "#78354e", "#4d2a24"],
          cablecar: ["#171b3b", "#3c4382", "#343245"],
        };
        const pal = themes[key] || themes.courtyard;
        const gr = g.createLinearGradient(0, 0, 0, STAGE.groundY);
        gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]);
        g.fillStyle = gr; g.fillRect(0, 0, STAGE.w, STAGE.groundY);
        g.fillStyle = "rgba(255,224,148,0.22)"; g.beginPath(); g.arc(240, 102, 46, 0, Math.PI * 2); g.fill();
        if (key === "jail" || key === "fire_cell") { g.fillStyle = "#11121a"; for (let x = 28; x < STAGE.w; x += 36) g.fillRect(x, 0, 6, STAGE.groundY); }
        g.fillStyle = pal[2]; g.fillRect(0, STAGE.groundY, STAGE.w, STAGE.h - STAGE.groundY);
        g.fillStyle = "#f5c74c"; g.fillRect(0, STAGE.groundY, STAGE.w, 3);
      }
      arenaCache[key] = off;
      return off;
    }

    // ============ ОТРИСОВКА НАСТОЯЩИХ ПИКСЕЛЬНЫХ АТАК (БЕЗ КУБОВ!) ============
    function drawProjectile(ctx, pr) {
      const x = Math.round(pr.x), y = Math.round(pr.y);
      const dir = pr.vx >= 0 ? 1 : -1;
      ctx.save();
      ctx.translate(x, y);
      if (dir < 0) ctx.scale(-1, 1);

      if (pr.kind === "fist") {
        // Пиксельный кулак ОРА/МУДА со шлейфом скорости!
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.fillRect(-18, -3, 14, 2);
        ctx.fillRect(-14, 3, 10, 2);
        ctx.fillStyle = "#0b0612";
        ctx.fillRect(-4, -8, 16, 16);
        ctx.fillStyle = pr.color;
        ctx.fillRect(-2, -6, 12, 12);
        ctx.fillStyle = pr.accent || "#fff099";
        ctx.fillRect(6, -5, 4, 3);
        ctx.fillRect(6, -1, 4, 3);
        ctx.fillRect(6, 3, 4, 3);
      } else if (pr.kind === "ankh") {
        // Огненный египетский Анкх Crossfire Hurricane!
        ctx.fillStyle = "#ff5514";
        ctx.beginPath(); ctx.arc(0, -6, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffae24";
        ctx.fillRect(-11, 0, 22, 5);
        ctx.fillRect(-3, 0, 6, 14);
        ctx.fillStyle = "#2b0d08";
        ctx.beginPath(); ctx.arc(0, -6, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff4a8";
        ctx.fillRect(-2, 1, 4, 9);
      } else if (pr.kind === "fire_eagle") {
        ctx.fillStyle = "#ff4e14";
        ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(0, -10); ctx.lineTo(14, 0); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffdd66"; ctx.fillRect(6, -2, 6, 3);
      } else if (pr.kind === "fire_wall") {
        ctx.fillStyle = "#d92b14"; ctx.fillRect(-12, -38, 24, 84);
        ctx.fillStyle = "#ff8524"; ctx.fillRect(-8, -28, 16, 70);
        ctx.fillStyle = "#fff099"; ctx.fillRect(-4, -12, 8, 50);
      } else if (pr.kind === "emerald") {
        // Гранёный кристалл Изумрудного Всплеска
        ctx.fillStyle = "#082919";
        ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(0, -6); ctx.lineTo(-10, 0); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#36e381";
        ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(0, -4); ctx.lineTo(-8, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#e8fff5"; ctx.fillRect(-2, -2, 5, 2);
      } else if (pr.kind === "rapier") {
        // Сверкающая рапира Silver Chariot
        ctx.fillStyle = "#b5d6ff"; ctx.fillRect(-16, -2, 22, 4);
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-10, -1, 24, 2);
        ctx.fillStyle = "#f5c74c"; ctx.fillRect(-16, -5, 3, 10);
      } else if (pr.kind === "knife") {
        // Стальной нож DIO
        ctx.fillStyle = "#2b2430"; ctx.fillRect(-10, -2, 6, 4);
        ctx.fillStyle = "#cfdcf0";
        ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(12, 0); ctx.lineTo(-4, 3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffffff"; ctx.fillRect(-3, -1, 10, 1);
      } else if (pr.kind === "scale") {
        ctx.fillStyle = "#48d1ff";
        ctx.beginPath(); ctx.arc(0, 0, 7, -1.1, 1.1); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
      } else if (pr.kind === "sand_wave") {
        // Изогнутая волна песка The Fool
        ctx.fillStyle = "#b58238";
        ctx.beginPath(); ctx.moveTo(-20, 20); ctx.quadraticCurveTo(0, -28, 22, -6); ctx.lineTo(16, 20); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#ffd980";
        ctx.beginPath(); ctx.moveTo(-12, 16); ctx.quadraticCurveTo(0, -18, 16, -4); ctx.lineTo(10, 16); ctx.closePath(); ctx.fill();
      } else if (pr.kind === "sand_bomb") {
        ctx.fillStyle = "#a37032"; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffe099"; ctx.fillRect(-2, -3, 4, 4);
      } else if (pr.kind === "hamon_wave") {
        ctx.strokeStyle = "#ffe04d"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(-4, 0, 16, -1.2, 1.2); ctx.stroke();
        ctx.strokeStyle = "#5eeeff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(2, 0, 11, -1.1, 1.1); ctx.stroke();
      } else if (pr.kind === "trap") {
        ctx.strokeStyle = "#36e381"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = "#e8fff2"; ctx.fillRect(-2, -2, 4, 4);
      }
      ctx.restore();
    }

    function drawEffect(ctx, ef) {
      const a = Math.max(0, ef.life / ef.maxLife);
      ctx.save();
      ctx.globalAlpha = ef.kind === "road_roller" ? 1 : a;

      if (ef.kind === "hitburst") {
        ctx.strokeStyle = ef.color; ctx.lineWidth = 2.5;
        for (let i = 0; i < 6; i++) {
          const ang = (i * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(ef.x, ef.y);
          ctx.lineTo(ef.x + Math.cos(ang) * ef.size * (1.2 - a * 0.5), ef.y + Math.sin(ang) * ef.size * (1.2 - a * 0.5));
          ctx.stroke();
        }
      } else if (ef.kind === "star_finger") {
        ctx.fillStyle = "#59ffdb";
        ctx.fillRect(ef.x, ef.y - 4, ef.dir * ef.len, 8);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(ef.x, ef.y - 2, ef.dir * ef.len, 4);
        ctx.fillStyle = "#ffe666";
        ctx.fillRect(ef.x + ef.dir * ef.len - 6, ef.y - 8, 12, 16);
      } else if (ef.kind === "stingy_eyes") {
        ctx.fillStyle = "#ff475a";
        ctx.fillRect(ef.x, ef.y - 3, ef.dir * ef.len, 6);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(ef.x, ef.y - 1, ef.dir * ef.len, 2);
      } else if (ef.kind === "vine_whip") {
        ctx.strokeStyle = ef.color; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(ef.x, ef.y);
        for (let s = 1; s <= 5; s++) ctx.lineTo(ef.x + (ef.dir * ef.len * s) / 5, ef.y + (s % 2 === 0 ? -10 : 10));
        ctx.stroke();
        ctx.strokeStyle = "#ffe866"; ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (ef.kind === "sand_fountain") {
        ctx.fillStyle = "#b88236"; ctx.fillRect(ef.x - 16, ef.y - 105 * a, 32, 105 * a);
        ctx.fillStyle = "#ffd980"; ctx.fillRect(ef.x - 9, ef.y - 96 * a, 18, 96 * a);
      } else if (ef.kind === "sandstorm") {
        ctx.fillStyle = "rgba(235,190,104,0.68)";
        for (let r = 0; r < 5; r++) {
          ctx.fillRect(ef.x - 18 - r * 12, ef.y - r * 24 - 16, 36 + r * 24, 16);
        }
      } else if (ef.kind === "road_roller") {
        // Пиксельный дорожный каток DIO!
        const rx = Math.round(ef.x - 44), ry = Math.round(ef.y - 26);
        ctx.fillStyle = "#170e1c"; ctx.fillRect(rx - 2, ry - 2, 92, 54);
        ctx.fillStyle = "#f2bc24"; ctx.fillRect(rx, ry, 88, 30);
        ctx.fillStyle = "#ffec7d"; ctx.fillRect(rx + 4, ry + 3, 80, 7);
        ctx.fillStyle = "#2b2833"; ctx.fillRect(rx + 8, ry + 26, 26, 24); ctx.fillRect(rx + 54, ry + 26, 26, 24);
        ctx.fillStyle = "#7a8599"; ctx.fillRect(rx + 14, ry + 32, 14, 12); ctx.fillRect(rx + 60, ry + 32, 14, 12);
        ctx.fillStyle = "#c7352b"; ctx.fillRect(rx + 36, ry + 6, 16, 16);
      }
      ctx.restore();
    }

    function drawFighter(ctx, f) {
      const sprites = charSprites[f.id] || charSprites.jotaro;
      const dirArr = f.facing > 0 ? sprites.battleRight || sprites.right : sprites.battleLeft || sprites.left;
      const pose = f.attack ? (f.attack.pose || 2) : Math.abs(f.vx) > 10 ? 1 : 0;
      const bodyImg = dirArr[Math.min(pose, dirArr.length - 1)];
      const sx = Math.round(f.x);
      const sy = Math.round(f.y);

      // Контрастная тень под полноростовым бойцом
      ctx.fillStyle = "rgba(8, 5, 16, 0.56)";
      ctx.beginPath(); ctx.ellipse(sx, STAGE.groundY + 3, 32, 7, 0, 0, Math.PI * 2); ctx.fill();

      // Крупный Стенд за спиной (~120px ростом!)
      if (f.standOn && f.standGauge > 0) {
        const stObj = standSprites[f.standId];
        const standImg = stObj ? (f.facing > 0 ? stObj.right : stObj.left) : (f.facing > 0 ? sprites.standRight : sprites.standLeft);
        if (standImg) {
          const lunge = f.attack ? f.facing * 36 : -f.facing * 30;
          const floatY = Math.round(Math.sin(f.anim * 6) * 5);
          ctx.globalAlpha = f.attack ? 0.96 : 0.82;
          ctx.drawImage(standImg, sx + lunge - 41, sy - 118 + floatY, 82, 120);
          ctx.globalAlpha = 1;
        }
      }

      // Крупный полноростовой боец (~114px, почти половина экрана!)
      ctx.drawImage(bodyImg, sx - 39, sy - 112, 78, 114);

      if (f.armorOff) {
        ctx.strokeStyle = "rgba(255,232,128,0.55)"; ctx.lineWidth = 2;
        ctx.strokeRect(sx - 38, sy - 110, 76, 110);
      }
      if (f.guard) {
        ctx.strokeStyle = "#8ee8ff"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(sx + f.facing * 32, sy - 100); ctx.lineTo(sx + f.facing * 32, sy - 8); ctx.stroke();
      }
      if (f.attack && f.attack.timer > f.attack.duration * 0.35 && f.attack.kind !== "special" && f.attack.kind !== "super") {
        // Пиксельная дуга удара рукой/ногой (не квадрат!)
        ctx.strokeStyle = "#fff4cf"; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(sx + f.facing * 26, sy - 58, 28, f.facing > 0 ? -0.9 : 2.2, f.facing > 0 ? 0.9 : 4.0);
        ctx.stroke();
      }
    }

    function drawHftfHud(ctx) {
      const p1Port = (charSprites[p1.id] && charSprites[p1.id].battlePortrait) || charSprites.jotaro.portrait;
      const p2Port = (charSprites[p2.id] && charSprites[p2.id].battlePortrait) || charSprites.avdol.portrait;

      ctx.fillStyle = "#160c1f"; ctx.fillRect(8, 8, 40, 40); ctx.fillRect(432, 8, 40, 40);
      ctx.drawImage(p1Port, 10, 10, 36, 36); ctx.drawImage(p2Port, 434, 10, 36, 36);
      ctx.strokeStyle = "#f5c74c"; ctx.lineWidth = 2; ctx.strokeRect(9, 9, 38, 38); ctx.strokeRect(433, 9, 38, 38);

      const barW = 166;
      const p1W = Math.round((p1.hp / p1.maxHp) * barW);
      const p1T = Math.round((p1.hpTrail / p1.maxHp) * barW);
      const p2W = Math.round((p2.hp / p2.maxHp) * barW);
      const p2T = Math.round((p2.hpTrail / p2.maxHp) * barW);

      ctx.fillStyle = "#161029"; ctx.fillRect(50, 14, barW + 4, 14); ctx.fillRect(260, 14, barW + 4, 14);
      ctx.fillStyle = "#d93b4b"; ctx.fillRect(52 + (barW - p1T), 16, p1T, 10); ctx.fillRect(262, 16, p2T, 10);
      ctx.fillStyle = "#c794eb"; ctx.fillRect(52 + (barW - p1W), 16, p1W, 10); ctx.fillRect(262, 16, p2W, 10);
      ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(52 + (barW - p1W), 16, p1W, 3); ctx.fillRect(262, 16, p2W, 3);
      ctx.strokeStyle = "#f5c74c"; ctx.lineWidth = 1.5; ctx.strokeRect(51, 15, barW + 2, 12); ctx.strokeRect(261, 15, barW + 2, 12);

      const sBarW = 112;
      ctx.fillStyle = "#101726"; ctx.fillRect(104, 31, sBarW + 2, 8); ctx.fillRect(260, 31, sBarW + 2, 8);
      const s1W = Math.round((p1.standGauge / 100) * sBarW);
      const s2W = Math.round((p2.standGauge / 100) * sBarW);
      ctx.fillStyle = "#66d2ff"; ctx.fillRect(105 + (sBarW - s1W), 32, s1W, 6); ctx.fillRect(261, 32, s2W, 6);
      ctx.strokeStyle = "#e6b84c"; ctx.lineWidth = 1; ctx.strokeRect(104.5, 31.5, sBarW + 1, 7); ctx.strokeRect(260.5, 31.5, sBarW + 1, 7);

      if (roundsToWin > 1) {
        for (let r = 0; r < roundsToWin; r++) {
          ctx.fillStyle = r < winsP1 ? "#ff3838" : "#1c1221"; ctx.fillRect(52 + r * 14, 32, 10, 8); ctx.strokeStyle = "#f5c74c"; ctx.strokeRect(52 + r * 14, 32, 10, 8);
          ctx.fillStyle = r < winsP2 ? "#ff3838" : "#1c1221"; ctx.fillRect(418 - r * 14, 32, 10, 8); ctx.strokeStyle = "#f5c74c"; ctx.strokeRect(418 - r * 14, 32, 10, 8);
        }
      }

      ctx.fillStyle = "#f5c74c";
      ctx.beginPath(); ctx.arc(233, 19, 10, 0, Math.PI * 2); ctx.arc(247, 19, 10, 0, Math.PI * 2);
      ctx.moveTo(223, 21); ctx.lineTo(240, 39); ctx.lineTo(257, 21); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#160d24"; ctx.beginPath(); ctx.arc(240, 22, 10.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 9px 'Press Start 2P', monospace"; ctx.fillStyle = "#8ef2ff"; ctx.textAlign = "center";
      ctx.fillText(String(Math.ceil(timer)).padStart(2, "0"), 240, 26);

      ctx.font = "bold 7px 'Pixelify Sans', monospace"; ctx.textAlign = "left"; ctx.fillStyle = "#fff1c7";
      ctx.fillText(p1.name + " · " + p1.standName, 52, 49);
      if (p1.standOn) { ctx.fillStyle = "#ffe666"; ctx.fillText("STAND", 104, 59); }
      ctx.textAlign = "right"; ctx.fillStyle = "#fff1c7";
      ctx.fillText(cfg.enemyName || p2.name, 428, 49);
      if (p2.standOn) { ctx.fillStyle = "#ffe666"; ctx.fillText("STAND", 374, 59); }

      if (p1.combo >= 2) {
        ctx.textAlign = "left"; ctx.font = "bold 9px 'Press Start 2P', monospace"; ctx.fillStyle = "#ffdf66";
        ctx.fillText("DAMAGE  " + lastHitDmgP1 + " (" + p1.combo + ")", 124, 78);
        ctx.fillText("TOTAL   " + totalDmgP1, 124, 92);
      }

      const by = STAGE.h - 32;
      drawSuperBadge(ctx, 14, by, p1.meter, true);
      drawSuperBadge(ctx, STAGE.w - 142, by, p2.meter, false);
    }

    function drawSuperBadge(ctx, x, y, meter, isLeft) {
      const stock = meter >= 100 ? "MAX" : String(Math.floor(meter / 50));
      const pct = meter >= 100 ? 1 : (meter % 50) / 50;
      const bx = isLeft ? x : x + 98;
      const gx = isLeft ? x + 32 : x;
      ctx.fillStyle = "#4d1273"; ctx.fillRect(bx, y - 6, 30, 18);
      ctx.strokeStyle = "#f5c74c"; ctx.lineWidth = 2; ctx.strokeRect(bx, y - 6, 30, 18);
      ctx.font = stock === "MAX" ? "bold 7px 'Press Start 2P', monospace" : "bold 10px 'Press Start 2P', monospace";
      ctx.fillStyle = stock === "MAX" ? "#ffe65c" : "#80e8ff"; ctx.textAlign = "center";
      ctx.fillText(stock, bx + 15, y + 6);
      ctx.fillStyle = "#170e1c"; ctx.fillRect(gx, y + 2, 96, 8);
      const fw = Math.round(94 * pct);
      ctx.fillStyle = meter >= 50 ? "#ffbd38" : "#c73c46";
      ctx.fillRect(gx + 1 + (isLeft ? 0 : 94 - fw), y + 3, fw, 6);
      ctx.strokeStyle = "#f5c74c"; ctx.lineWidth = 1.5; ctx.strokeRect(gx, y + 2, 96, 8);
    }

    function render(canvas) {
      if (!active) return;
      const ctx = canvas.getContext("2d");
      const cw = canvas.width, ch = canvas.height;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#0b0610"; ctx.fillRect(0, 0, cw, ch);
      const scale = Math.min(cw / STAGE.w, ch / STAGE.h);
      const ox = Math.floor((cw - STAGE.w * scale) / 2);
      const oy = Math.floor((ch - STAGE.h * scale) / 2);
      const shx = shake > 0 ? Math.round((Math.random() - 0.5) * shake) : 0;
      const shy = shake > 0 ? Math.round((Math.random() - 0.5) * shake) : 0;

      ctx.save(); ctx.translate(ox + shx, oy + shy); ctx.scale(scale, scale);
      ctx.drawImage(getArenaCanvas(cfg.arena), 0, 0);

      if (timeStopTimer > 0) {
        ctx.fillStyle = "rgba(84, 38, 148, 0.36)"; ctx.fillRect(0, 0, STAGE.w, STAGE.h);
        ctx.strokeStyle = "#ffdf66"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(240, 140, 88, 0, Math.PI * 2); ctx.stroke();
        const ang = timeStopTimer * 4.5;
        ctx.beginPath(); ctx.moveTo(240, 140); ctx.lineTo(240 + Math.cos(ang) * 72, 140 + Math.sin(ang) * 72); ctx.stroke();
      }

      drawFighter(ctx, p2);
      drawFighter(ctx, p1);

      for (const pr of projectiles) drawProjectile(ctx, pr);
      for (const ef of effects) drawEffect(ctx, ef);
      for (const pt of particles) { ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.fillStyle = pt.color; ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size); }
      ctx.globalAlpha = 1;

      drawHftfHud(ctx);

      ctx.textAlign = "center"; ctx.font = "bold 9px 'Pixelify Sans', monospace";
      for (const fl of floating) { ctx.fillStyle = "#000"; ctx.fillText(fl.text, Math.round(fl.x) + 1, Math.round(fl.y) + 1); ctx.fillStyle = fl.color; ctx.fillText(fl.text, Math.round(fl.x), Math.round(fl.y)); }

      if (cutIn) {
        ctx.fillStyle = "rgba(12, 6, 22, 0.88)"; ctx.fillRect(0, 74, STAGE.w, 66);
        ctx.fillStyle = cutIn.color; ctx.fillRect(0, 74, STAGE.w, 3); ctx.fillRect(0, 137, STAGE.w, 3);
        const port = (charSprites[cutIn.id] && charSprites[cutIn.id].battlePortrait) || charSprites.jotaro.portrait;
        const px = cutIn.side < 0 ? 22 : STAGE.w - 86;
        ctx.drawImage(port, px, 75, 64, 64);
        ctx.textAlign = cutIn.side < 0 ? "left" : "right";
        const tx = cutIn.side < 0 ? 102 : STAGE.w - 102;
        ctx.font = "bold 10px 'Press Start 2P', monospace"; ctx.fillStyle = "#ffe66d"; ctx.fillText(cutIn.name.toUpperCase(), tx, 100);
        ctx.font = "bold 10px 'Press Start 2P', monospace"; ctx.fillStyle = "#ffffff"; ctx.fillText(cutIn.move, tx, 122);
      } else if (flashTimer > 0 && flashBanner) {
        ctx.fillStyle = "rgba(14, 7, 18, 0.84)"; ctx.fillRect(0, 108, STAGE.w, 36);
        ctx.fillStyle = "#f5c74c"; ctx.fillRect(0, 108, STAGE.w, 2); ctx.fillRect(0, 142, STAGE.w, 2);
        ctx.font = "bold 11px 'Press Start 2P', monospace"; ctx.fillStyle = "#ffe66d"; ctx.textAlign = "center"; ctx.fillText(flashBanner, 240, 130);
      }

      ctx.fillStyle = "rgba(10, 5, 14, 0.88)"; ctx.fillRect(0, STAGE.h - 16, STAGE.w, 16);
      ctx.font = "bold 6.5px 'Pixelify Sans', monospace"; ctx.fillStyle = "#ffeec9"; ctx.textAlign = "center";
      ctx.fillText("A/D ход · W прыжок · S блок · J удар · K тяж. · L скилл1 · Q скилл2 · U супер · T ульт · V стенд · Esc выход", 240, STAGE.h - 5);
      ctx.restore();
    }

    return { isActive: () => active, start, stop, update, render };
  }

  window.BW.Battle = { create: createBattleSystem };
})();
