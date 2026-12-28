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

const byId = id => document.getElementById(id);

export const Game = {
  state: null, running: false, canvas: null, ctx: null, lastTime: 0, menuEmbers: [], isHeld: () => false, _raf: 0,

  init() {
    this.canvas = byId("game-canvas");
    if (!this.canvas) throw new Error("Не найден canvas #game-canvas");
    this.ctx = this.canvas.getContext("2d");
    if (!this.ctx) throw new Error("Canvas 2D недоступен");
    this.ctx.imageSmoothingEnabled = false;

    const app = {
      getState: () => this.state,
      toast: msg => UI.toast(msg),
      refreshHUD: () => UI.refreshHUD(ExplorationEngine.currentMapId),
      setControlsHint: mode => UI.updateControlsHint(mode),
      hasModalOpen: () => UI.hasModalOpen(),
      openSkills: () => UI.openSkills(),
      openWardrobe: () => UI.openWardrobe(),
      openJournal: () => UI.openJournal(),
      recordDecision: (tag, category, text) => this.recordDecision(tag, category, text),
      grantRewards: (xp, points, mastery, enemyId) => this.grantRewards(xp, points, mastery, enemyId),
      startFight: (id, mods) => this.startFight(id, mods),
      onFightExit: won => {
        FightingEngine.active = false;
        const mapId = ExplorationEngine.currentMapId;
        if (!won && mapId?.startsWith("story_")) {
          if (this.state?.story?.avdolPassed) ExplorationEngine.loadMap("story_courtyard", 140, 250);
          else ExplorationEngine.loadMap("story_cell", 144, 340);
        } else Sound.playMusic(WorldData.maps[mapId]?.music || "none");
        UI.updateControlsHint("explore");
        UI.refreshHUD(mapId);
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
        if (!this.running || UI.hasModalOpen()) return;
        if (FightingEngine.active) FightingEngine.handleKeyDown(code, isHeld);
        else {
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
    this._raf = requestAnimationFrame(ts => this.loop(ts));
  },

  refreshContinueButton() {
    const saved = SaveManager.load(), btn = byId("btn-continue");
    if (btn) {
      btn.disabled = !saved;
      btn.textContent = saved ? `ПРОДОЛЖИТЬ (${saved.name} • Ур.${saved.level})` : "ПРОДОЛЖИТЬ (нет сохранения)";
    }
    if (saved) {
      Sound.musicVol = (saved.audio?.music ?? 50) / 100;
      Sound.sfxVol = (saved.audio?.sfx ?? 70) / 100;
      Sound.muted = !!saved.audio?.muted;
      if (byId("vol-mus")) byId("vol-mus").value = Math.round(Sound.musicVol * 100);
      if (byId("vol-sfx")) byId("vol-sfx").value = Math.round(Sound.sfxVol * 100);
      if (byId("vol-mus-lbl")) byId("vol-mus-lbl").textContent = Math.round(Sound.musicVol * 100) + "%";
      if (byId("vol-sfx-lbl")) byId("vol-sfx-lbl").textContent = Math.round(Sound.sfxVol * 100) + "%";
      if (byId("hud-mute-btn")) byId("hud-mute-btn").textContent = "Звук: " + (Sound.muted ? "ВЫКЛ" : "ВКЛ");
    }
  },
  continueGame() {
    const saved = SaveManager.load(); if (!saved) return UI.toast("Сохранение не найдено.");
    Sound.init(); Sound.playSFX("click"); this.state = saved; this.enterWorld();
  },
  startNewGame() {
    const input = byId("new-player-name");
    const name = (input?.value || "").trim().slice(0, 14) || "Джотаро";
    Sound.init(); Sound.playSFX("stand");
    this.state = SaveManager.createDefault(name);
    this.state.audio = { music: Math.round(Sound.musicVol * 100), sfx: Math.round(Sound.sfxVol * 100), muted: Sound.muted };
    SaveManager.save(this.state);
    this.enterWorld(); UI.toast(`Добро пожаловать в Лобби, ${name}!`);
  },
  enterWorld() {
    byId("menu-overlay")?.classList.remove("active");
    byId("hud-bar")?.classList.add("active");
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
    byId("hud-bar")?.classList.remove("active");
    UI.updateControlsHint("none"); UI.toggleSubPanel("menu-main-panel");
    byId("menu-overlay")?.classList.add("active"); this.refreshContinueButton();
  },
  recordDecision(tag, category, text) {
    if (!this.state) return;
    this.state.journal ||= [];
    this.state.journal.push({ tag, cat: category, text }); SaveManager.save(this.state);
  },
  grantRewards(xp, points, mastery, enemyId) {
    const s = this.state; if (!s) return;
    s.xp += xp; s.skillPoints += points; s.standMastery += mastery;
    while (s.xp >= s.xpNext) {
      s.xp -= s.xpNext; s.level += 1; s.xpNext = Math.round(s.xpNext * 1.35);
      s.skillPoints += 1; s.hp = SaveManager.computeStats(s).maxHp;
      UI.toast(`УРОВЕНЬ ${s.level}! +1 Очко навыков`);
    }
    if (enemyId === "avdol_test" && !s.story.avdolPassed) {
      s.story.avdolPassed = true;
      this.recordDecision("Испытание Абдула", "Сюжет", "Ты обуздал Star Platinum. Проход во двор школы Токио открыт.");
    }
    if (enemyId === "kakyoin_boss" && !s.story.kakyoinCleared) {
      s.story.kakyoinCleared = true;
      s.arrowShards = (s.arrowShards || 0) + 1;
      s.unlockedCostumes ||= [];
      if (!s.unlockedCostumes.includes("emerald_honor")) s.unlockedCostumes.push("emerald_honor");
      this.recordDecision(
        "Какёин освобождён",
        "Судьбоносное",
        s.story.kakyoinMercy
          ? "Бутон плоти аккуратно извлечён! Какёин присоединился к крестоносцам. Открыт костюм «Знак Рыцаря»."
          : "Какёин освобождён от бутона плоти! Получен Осколок Стрелы и костюм «Знак Рыцаря»."
      );
    }
    if (enemyId === "syndicate_brawler" && !s.story.alleyCleared) {
      s.story.alleyCleared = true;
      this.recordDecision("Переулок Синдиката", "Сюжет", "Боец «Алый Коготь» повержен. Дверь на Крышу открыта.");
    }
    if (enemyId === "boss_wayne" && !s.story.bossDefeated) {
      s.story.bossDefeated = true; s.arrowShards += 1;
      if (!s.unlockedCostumes.includes("emerald_honor")) s.unlockedCostumes.push("emerald_honor");
      this.recordDecision("Победа над Вэйном", "Судьбоносное", "Босс повержен! Получен Осколок Стрелы и костюм «Знак Рыцаря».");
    }
    SaveManager.save(s); UI.refreshHUD(ExplorationEngine.currentMapId);
  },
  startFight(enemyId, mods = {}) {
    UI.closeAllModals(); Dialogue.close(); FightingEngine.start(enemyId, mods);
  },
  renderMenuBackdrop(dt) {
    const ctx = this.ctx, gradient = ctx.createLinearGradient(0, 0, 0, CONFIG.H);
    gradient.addColorStop(0, "#140905"); gradient.addColorStop(0.6, "#36180c"); gradient.addColorStop(1, "#6b2b12");
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, CONFIG.W, CONFIG.H);
    ctx.fillStyle = "rgba(245,185,66,0.16)"; ctx.beginPath(); ctx.arc(CONFIG.W / 2, 195, 92, 0, Math.PI * 2); ctx.fill();
    this.menuEmbers.forEach(ember => {
      ember.y -= ember.vy * dt;
      if (ember.y < -8) { ember.y = CONFIG.H + 8; ember.x = Math.random() * CONFIG.W; }
      ctx.fillStyle = `rgba(245,185,66,${ember.alpha})`; ctx.fillRect(Math.round(ember.x), Math.round(ember.y), ember.size, ember.size);
    });
  },
  loop(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTime) / 1000));
    this.lastTime = ts; this.ctx.imageSmoothingEnabled = false;
    if (!this.running) this.renderMenuBackdrop(dt);
    else if (FightingEngine.active) { FightingEngine.update(dt, this.isHeld); FightingEngine.render(this.ctx); }
    else { ExplorationEngine.update(dt, this.isHeld); ExplorationEngine.render(this.ctx); }
    this._raf = requestAnimationFrame(next => this.loop(next));
  }
};

Object.assign(window, { Game, UI, Sound, SaveManager });
if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", () => Game.init(), { once: true });
else Game.init();
