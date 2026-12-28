import { CONFIG } from "./config.js";
import { SaveManager } from "./save.js";
import { Sound } from "./audio.js";
import { SpriteEngine } from "./sprites.js";
import { WorldData } from "./world.js";
import { Dialogue } from "./dialogue.js";
import { FightingEngine } from "./combat.js";
import { ExplorationEngine } from "./exploration.js";
import { UI } from "./ui.js";
import { Input } from "./input.js";

export const Game = {
  state: null, running: false, canvas: null, ctx: null, lastTime: 0, menuEmbers: [], isHeld: () => false,

  init() {
    this.canvas = document.getElementById("game-canvas");
    this.ctx = this.canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;

    const app = {
      getState: () => this.state,
      toast: msg => UI.toast(msg),
      refreshHUD: () => UI.refreshHUD(ExplorationEngine.currentMapId),
      setControlsHint: m => UI.updateControlsHint(m),
      hasModalOpen: () => UI.hasModalOpen(),
      openSkills: () => UI.openSkills(),
      openWardrobe: () => UI.openWardrobe(),
      openJournal: () => UI.openJournal(),
      recordDecision: (t, c, txt) => this.recordDecision(t, c, txt),
      grantRewards: (xp, sp, m, id) => this.grantRewards(xp, sp, m, id),
      startFight: (id, mods) => this.startFight(id, mods),
      onFightExit: won => {
        FightingEngine.active = false;
        if (!won && ExplorationEngine.currentMapId.startsWith("story_")) {
          if (this.state.story.avdolPassed) ExplorationEngine.loadMap("story_courtyard", 140, 250);
          else ExplorationEngine.loadMap("story_cell", 144, 340);
        } else {
          Sound.playMusic(WorldData.maps[ExplorationEngine.currentMapId].music);
        }
        UI.updateControlsHint("explore");
        UI.refreshHUD(ExplorationEngine.currentMapId);
      }
    };

    SaveManager.bind(() => this.state, msg => UI.toast(msg));
    Sound.onSettingsChange = () => {
      if (!this.state) return;
      this.state.audio = { music: Math.round(Sound.musicVol * 100), sfx: Math.round(Sound.sfxVol * 100), muted: Sound.muted };
      SaveManager.save(this.state);
    };

    SpriteEngine.init();
    UI.init(app);
    Dialogue.init(app);
    ExplorationEngine.init(app);
    FightingEngine.init(app);

    this.isHeld = Input.init({
      onKeyDown: (code, isHeld) => {
        if (code === "Escape") {
          if (Dialogue.active) Dialogue.close();
          else if (UI.hasModalOpen()) UI.closeAllModals();
          else if (this.running) UI.openPause();
          return;
        }
        if (Dialogue.active) {
          if (code === "Digit1") Dialogue.chooseByIndex(0);
          else if (code === "Digit2") Dialogue.chooseByIndex(1);
          else if (code === "Digit3") Dialogue.chooseByIndex(2);
          else if (code === "KeyE" || code === "Enter") Dialogue.chooseByIndex(0);
          return;
        }
        if (!this.running) return;
        if (FightingEngine.active) FightingEngine.handleKeyDown(code, isHeld);
        else if (!UI.hasModalOpen()) {
          if (code === "KeyE") ExplorationEngine.interact();
          else if (code === "KeyP") { ExplorationEngine.player.poseTimer = 1.1; Sound.playSFX("stand"); UI.toast("Поза Странника!"); }
          else if (code === "Tab") UI.openJournal();
        }
      }
    });

    for (let i = 0; i < 36; i++) {
      this.menuEmbers.push({ x: Math.random() * CONFIG.W, y: Math.random() * CONFIG.H, vy: 14 + Math.random() * 28, size: Math.random() > 0.65 ? 3 : 2, alpha: 0.25 + Math.random() * 0.65 });
    }
    this.refreshContinueButton();
    this.lastTime = performance.now();
    requestAnimationFrame(ts => this.loop(ts));
  },

  refreshContinueButton() {
    const saved = SaveManager.load(), btn = document.getElementById("btn-continue");
    if (saved) {
      btn.disabled = false; btn.textContent = `ПРОДОЛЖИТЬ (${saved.name} • Ур.${saved.level})`;
      Sound.musicVol = (saved.audio?.music ?? 50) / 100; Sound.sfxVol = (saved.audio?.sfx ?? 70) / 100; Sound.muted = !!saved.audio?.muted;
      document.getElementById("vol-mus").value = Math.round(Sound.musicVol * 100);
      document.getElementById("vol-sfx").value = Math.round(Sound.sfxVol * 100);
      document.getElementById("vol-mus-lbl").textContent = Math.round(Sound.musicVol * 100) + "%";
      document.getElementById("vol-sfx-lbl").textContent = Math.round(Sound.sfxVol * 100) + "%";
      document.getElementById("hud-mute-btn").textContent = "Звук: " + (Sound.muted ? "ВЫКЛ" : "ВКЛ");
    } else {
      btn.disabled = true; btn.textContent = "ПРОДОЛЖИТЬ (нет сохранения)";
    }
  },

  continueGame() {
    const saved = SaveManager.load(); if (!saved) return UI.toast("Сохранение не найдено.");
    Sound.init(); Sound.playSFX("click"); this.state = saved; this.enterWorld();
  },

  startNewGame() {
    const name = (document.getElementById("new-player-name").value || "").trim().slice(0, 14) || "Джотаро";
    Sound.init(); Sound.playSFX("stand");
    this.state = SaveManager.createDefault(name);
    this.state.audio = { music: Math.round(Sound.musicVol * 100), sfx: Math.round(Sound.sfxVol * 100), muted: Sound.muted };
    SaveManager.save(this.state);
    this.enterWorld(); UI.toast(`Добро пожаловать в Лобби, ${name}!`);
  },

  enterWorld() {
    document.getElementById("menu-overlay").classList.remove("active");
    document.getElementById("hud-bar").classList.add("active");
    UI.closeAllModals(); Dialogue.close(); FightingEngine.abort();
    const mapId = WorldData.maps[this.state.currentMap] ? this.state.currentMap : "lobby";
    const sx = Number.isFinite(this.state.spawnX) ? this.state.spawnX : 416;
    const sy = Number.isFinite(this.state.spawnY) ? this.state.spawnY : 368;
    this.running = true; ExplorationEngine.loadMap(mapId, sx, sy);
    UI.updateControlsHint("explore"); UI.refreshHUD(mapId);
  },

  manualSave() {
    if (!this.state) return;
    this.state.spawnX = Math.round(ExplorationEngine.player.x);
    this.state.spawnY = Math.round(ExplorationEngine.player.y);
    const ok = SaveManager.save(this.state); Sound.playSFX("skill"); UI.closeAllModals();
    UI.toast(ok ? "Прогресс сохранён в браузере!" : "Ошибка сохранения.");
  },

  wipeSave() {
    if (!confirm("Удалить локальное сохранение и начать заново?")) return;
    SaveManager.clear(); this.state = null; this.refreshContinueButton(); Sound.playSFX("click");
    UI.toast("Локальное сохранение очищено.");
  },

  teleportToLobby() {
    Sound.playSFX("door"); UI.closeAllModals(); Dialogue.close(); FightingEngine.abort();
    ExplorationEngine.transitionToMap("lobby", 416, 368); UI.updateControlsHint("explore");
  },

  returnToMainMenu() {
    if (this.state) {
      this.state.spawnX = Math.round(ExplorationEngine.player.x);
      this.state.spawnY = Math.round(ExplorationEngine.player.y);
      SaveManager.save(this.state);
    }
    this.running = false; FightingEngine.abort(); Dialogue.close(); UI.closeAllModals(); Sound.playMusic("none");
    document.getElementById("hud-bar").classList.remove("active");
    UI.updateControlsHint("none"); UI.toggleSubPanel("menu-main-panel");
    document.getElementById("menu-overlay").classList.add("active"); this.refreshContinueButton();
  },

  recordDecision(tag, cat, text) {
    if (!this.state) return;
    this.state.journal.push({ tag, cat, text }); SaveManager.save(this.state);
  },

  grantRewards(xp, sp, mastery, enemyId) {
    const s = this.state; s.xp += xp; s.skillPoints += sp; s.standMastery += mastery;
    while (s.xp >= s.xpNext) {
      s.xp -= s.xpNext; s.level += 1; s.xpNext = Math.round(s.xpNext * 1.35);
      s.skillPoints += 1; s.hp = SaveManager.computeStats(s).maxHp;
      UI.toast(`УРОВЕНЬ ${s.level}! +1 Очко навыков`);
    }
    if (enemyId === "avdol_test" && !s.story.avdolPassed) {
      s.story.avdolPassed = true;
      this.recordDecision("Победа над Magician's Red", "Сюжет", "Вы обуздали Star Platinum в бою с Абдулом. Путь во двор школы открыт.");
    }
    if (enemyId === "kakyoin_boss" && !s.story.kakyoinCleared) {
      s.story.kakyoinCleared = true; s.arrowShards += 1;
      if (!s.unlockedCostumes.includes("emerald_honor")) s.unlockedCostumes.push("emerald_honor");
      this.recordDecision(
        "Спасение Какёина",
        "Судьбоносное",
        s.story.kakyoinMercy
          ? "Бутон плоти аккуратно извлечён! Какёин присоединился к крестоносцам. Открыт костюм «Знак Рыцаря»."
          : "Какёин освобождён от бутона плоти! Получен Осколок Стрелы и костюм «Знак Рыцаря»."
      );
    }
    SaveManager.save(s); UI.refreshHUD(ExplorationEngine.currentMapId);
  },

  startFight(enemyId, mods = {}) {
    UI.closeAllModals(); Dialogue.close(); FightingEngine.start(enemyId, mods);
  },

  renderMenuBackdrop(dt) {
    const ctx = this.ctx, g = ctx.createLinearGradient(0, 0, 0, CONFIG.H);
    g.addColorStop(0, "#140905"); g.addColorStop(0.6, "#36180c"); g.addColorStop(1, "#6b2b12");
    ctx.fillStyle = g; ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
    ctx.fillStyle = "rgba(245,185,66,0.16)"; ctx.beginPath(); ctx.arc(CONFIG.W / 2, 195, 92, 0, Math.PI * 2); ctx.fill();
    this.menuEmbers.forEach(e => {
      e.y -= e.vy * dt; if (e.y < -8) { e.y = CONFIG.H + 8; e.x = Math.random() * CONFIG.W; }
      ctx.fillStyle = `rgba(245,185,66,${e.alpha})`; ctx.fillRect(Math.round(e.x), Math.round(e.y), e.size, e.size);
    });
  },

  loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTime) / 1000));
    this.lastTime = ts; this.ctx.imageSmoothingEnabled = false;
    if (!this.running) this.renderMenuBackdrop(dt);
    else if (FightingEngine.active) { FightingEngine.update(dt, this.isHeld); FightingEngine.render(this.ctx); }
    else { ExplorationEngine.update(dt, this.isHeld); ExplorationEngine.render(this.ctx); }
    requestAnimationFrame(next => this.loop(next));
  }
};

Object.assign(window, { Game, UI, Sound, SaveManager });
window.addEventListener("DOMContentLoaded", () => Game.init());
