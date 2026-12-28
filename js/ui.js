import { SKILL_TREE_DATA, COSTUMES, AURAS, STAND_INFO } from "./config.js";
import { SaveManager } from "./save.js";
import { Sound } from "./audio.js";
import { SpriteEngine } from "./sprites.js";
import { WorldData } from "./world.js";

const byId = id => document.getElementById(id);

export const UI = {
  activeSkillBranch: "attack",
  activeWardrobeTab: "costumes",
  toastTimer: null,
  _app: null,

  init(app) { this._app = app; },
  toast(msg) {
    const el = byId("toast-msg");
    if (!el) return;
    el.textContent = String(msg ?? "");
    el.classList.add("active");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove("active"), 2600);
  },
  toggleSubPanel(id) {
    Sound.playSFX("click");
    ["menu-main-panel", "menu-newgame-panel", "menu-controls-panel", "menu-audio-panel"].forEach(p => {
      const el = byId(p);
      if (el) el.classList.toggle("hidden", p !== id);
    });
  },
  showNewGamePrompt() { this.toggleSubPanel("menu-newgame-panel"); },
  hasModalOpen() {
    return ["skills-overlay", "wardrobe-overlay", "journal-overlay", "pause-overlay"]
      .some(id => byId(id)?.classList.contains("active"));
  },
  openModal(id) { document.activeElement?.blur?.(); byId(id)?.classList.add("active"); },
  closeModal(id) { Sound.playSFX("click"); byId(id)?.classList.remove("active"); document.activeElement?.blur?.(); },
  closeAllModals() {
    ["skills-overlay", "wardrobe-overlay", "journal-overlay", "pause-overlay"].forEach(id => byId(id)?.classList.remove("active"));
    document.activeElement?.blur?.();
  },
  refreshHUD(mapId) {
    const s = this._app?.getState();
    if (!s) return;
    const st = SaveManager.computeStats(s);
    s.hp = Math.min(Number(s.hp) || 0, st.maxHp);
    if (byId("hud-name")) byId("hud-name").textContent = s.name;
    if (byId("hud-lvl")) byId("hud-lvl").textContent = `УР.${s.level} (${s.xp}/${s.xpNext})`;
    if (byId("hud-hp-txt")) byId("hud-hp-txt").textContent = `HP: ${Math.ceil(s.hp)}/${st.maxHp}`;
    if (byId("hud-hp-bar")) byId("hud-hp-bar").style.width = `${Math.max(0, Math.min(100, (s.hp / st.maxHp) * 100))}%`;
    if (byId("hud-sp-txt")) byId("hud-sp-txt").textContent = `Очки: ${s.skillPoints}`;
    if (byId("hud-loc")) byId("hud-loc").textContent = WorldData.maps[mapId]?.name || "ЛОББИ";
    if (byId("hud-quest")) byId("hud-quest").textContent = !s.story?.avdolPassed
      ? "Part 3: Встретьте Джозефа и Абдула в участке Токио"
      : (!s.story?.kakyoinCleared
        ? "Part 3: Остановите Какёина во дворе школы"
        : `Завязка Part 3 пройдена! Осколков Стрелы: ${s.arrowShards || 0}`);
  },
  updateControlsHint(mode) {
    const h = byId("controls-hint");
    if (!h) return;
    if (mode === "combat") { h.textContent = "A/D Ход • W Прыжок • J Удар • K Тяж. • L Блок/Parry • Space Рывок • U Стенд • I/O/P Приёмы • 1 Чай • H Хитбоксы"; h.classList.add("active"); }
    else if (mode === "explore") { h.textContent = "WASD Движение • E Взаимодействие • P Поза • Tab Журнал • Esc Меню"; h.classList.add("active"); }
    else h.classList.remove("active");
  },
  selectSkillBranch(branch, btn) {
    if (!SKILL_TREE_DATA[branch]) return;
    Sound.playSFX("click"); this.activeSkillBranch = branch;
    document.querySelectorAll("#skill-tabs .tab-btn").forEach(b => b.classList.remove("active"));
    btn?.classList.add("active"); this.renderSkills();
  },
  openSkills() { this.openModal("skills-overlay"); this.renderSkills(); },
  renderSkills() {
    const s = this._app?.getState(), branch = SKILL_TREE_DATA[this.activeSkillBranch];
    if (!s || !branch || !byId("skills-grid")) return;
    if (byId("sk-points")) byId("sk-points").textContent = s.skillPoints;
    const grid = byId("skills-grid"); grid.replaceChildren();
    branch.skills.forEach(sk => {
      const cur = s.skills[sk.id] || 0, maxed = cur >= sk.max;
      const card = document.createElement("div");
      card.className = "skill-card" + (maxed ? " maxed" : "");
      const title = document.createElement("strong"); title.className = "c-gold"; title.textContent = sk.name;
      const level = document.createElement("span"); level.className = "c-orange"; level.textContent = `Ур. ${cur}/${sk.max}`;
      const row = document.createElement("div"); row.className = "hud-row"; row.append(title, level);
      const desc = document.createElement("p"); desc.style.cssText = "font-size:12px;margin-top:4px;"; desc.textContent = sk.desc;
      const bonus = document.createElement("p"); bonus.style.cssText = "font-size:11px;color:var(--green-ok);margin-top:3px;"; bonus.textContent = `Бонус: ${sk.fmt(cur)}`;
      const button = document.createElement("button"); button.className = "btn btn-sm";
      button.disabled = maxed || s.skillPoints < sk.cost;
      button.textContent = maxed ? "МАКСИМУМ" : `УЛУЧШИТЬ (${sk.cost} оч.)`;
      button.onclick = () => {
        const current = s.skills[sk.id] || 0;
        if (current >= sk.max || s.skillPoints < sk.cost) return;
        s.skillPoints -= sk.cost; s.skills[sk.id] = current + 1;
        s.hp = SaveManager.computeStats(s).maxHp; SaveManager.save(s);
        Sound.playSFX("skill"); this.renderSkills(); this._app.refreshHUD();
      };
      card.append(row, desc, bonus, button); grid.appendChild(card);
    });
    const st = SaveManager.computeStats(s);
    if (byId("skills-summary")) byId("skills-summary").textContent =
      `Макс. HP: ${st.maxHp} • Быстр.: ${st.lightDmg} • Тяж.: ${st.heavyDmg} • Блок: ${Math.round(st.blockAbsorb * 100)}% • Энергия: ${st.maxEnergy} • КД: ${Math.round(st.cooldownMult * 100)}% • Скорость: ${Math.round(st.moveSpeedMult * 100)}%`;
  },
  resetSkills() {
    const s = this._app?.getState(); if (!s) return;
    let refund = 0;
    for (const k of Object.keys(s.skills)) { refund += s.skills[k] || 0; s.skills[k] = 0; }
    s.skillPoints += refund; s.hp = SaveManager.computeStats(s).maxHp; SaveManager.save(s);
    Sound.playSFX("click"); this.renderSkills(); this._app.refreshHUD();
    this.toast(`Навыки сброшены (+${refund} очков)`);
  },
  openWardrobe() { this.openModal("wardrobe-overlay"); this.renderWardrobe(); },
  selectWardrobeTab(tab, btn) {
    if (!["costumes", "auras", "stands"].includes(tab)) return;
    Sound.playSFX("click"); this.activeWardrobeTab = tab;
    btn?.parentElement?.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn?.classList.add("active"); this.renderWardrobe();
  },
  renderWardrobe() {
    const s = this._app?.getState(), list = byId("wardrobe-items");
    if (!s || !list) return;
    list.replaceChildren();
    const pCanvas = byId("wardrobe-preview"), pctx = pCanvas?.getContext("2d");
    if (pctx) {
      pctx.imageSmoothingEnabled = false; pctx.clearRect(0, 0, pCanvas.width, pCanvas.height);
      const aura = AURAS.find(a => a.id === s.aura) || AURAS[0];
      pctx.fillStyle = aura.color1 + "55"; pctx.beginPath(); pctx.arc(48, 52, 34, 0, Math.PI * 2); pctx.fill();
      const stand = SpriteEngine.stands?.player?.idleR;
      if (stand) pctx.drawImage(stand, 4, 8, 54, 48);
      const costume = SpriteEngine.costumes?.[s.costume]?.ft?.idle;
      if (costume) pctx.drawImage(costume, 26, 22, 66, 62);
    }
    if (byId("wardrobe-stand-badge")) byId("wardrobe-stand-badge").textContent = `Star Platinum (Мастерство: ${s.standMastery || 0})`;
    if (byId("wardrobe-stand-desc")) byId("wardrobe-stand-desc").textContent = s.arrowShards > 0
      ? `Осколки Стрелы: ${s.arrowShards}. Стенд укреплён силой судьбы!`
      : "Начальная ослабленная форма. Побеждайте в боях для роста мастерства.";
    const addCard = (title, description, status, selected, action, locked = false) => {
      const card = document.createElement("div");
      card.className = "item-card" + (selected ? " selected" : "") + (locked ? " locked" : "");
      const strong = document.createElement("strong"); strong.className = "c-gold"; strong.textContent = title;
      const desc = document.createElement("span"); desc.style.fontSize = "11px"; desc.textContent = description;
      const state = document.createElement("span"); state.style.cssText = "font-size:10px;color:var(--green-ok)"; state.textContent = status;
      card.append(strong, desc, state);
      if (action && !locked) card.addEventListener("click", action);
      list.appendChild(card);
    };
    if (this.activeWardrobeTab === "costumes") {
      COSTUMES.forEach(c => {
        const unlocked = (s.unlockedCostumes || []).includes(c.id);
        addCard(c.name, c.desc, s.costume === c.id ? "● ЭКИПИРОВАНО" : unlocked ? "Нажмите, чтобы надеть" : "Закрыто (победите босса)", s.costume === c.id,
          unlocked ? () => { s.costume = c.id; SaveManager.save(s); Sound.playSFX("click"); this.renderWardrobe(); } : null, !unlocked);
      });
    } else if (this.activeWardrobeTab === "auras") {
      AURAS.forEach(a => addCard(a.name, a.desc, s.aura === a.id ? "● АКТИВНО" : "Выбрать эффект", s.aura === a.id,
        () => { s.aura = a.id; SaveManager.save(s); Sound.playSFX("click"); this.renderWardrobe(); }));
    } else {
      STAND_INFO.forEach(st => addCard(st.name, st.desc, st.unlocked ? "Активный стенд" : "Условие: сюжет Part 3 + DIO", st.unlocked, null, !st.unlocked));
    }
  },
  openJournal() {
    const s = this._app?.getState(), je = byId("journal-entries");
    if (!s || !je) return;
    je.replaceChildren();
    (s.journal || []).slice().reverse().forEach(it => {
      const d = document.createElement("div");
      d.style.cssText = "background:#26140c;border:1px solid var(--border-warm);padding:7px;";
      const head = document.createElement("div"); head.className = "hud-row";
      const title = document.createElement("strong"); title.className = "c-gold"; title.textContent = it.tag || "";
      const category = document.createElement("span"); category.className = "c-orange"; category.style.fontSize = "10px"; category.textContent = it.cat || "";
      const body = document.createElement("div"); body.style.marginTop = "3px"; body.textContent = it.text || "";
      head.append(title, category); d.append(head, body); je.appendChild(d);
    });
    const st = SaveManager.computeStats(s), inventory = byId("inventory-list");
    if (inventory) inventory.textContent =
      `Травяной чай: ${s.inventory?.tea || 0} шт. • Осколки Стрелы: ${s.arrowShards || 0} • Star Platinum: мастерство ${s.standMastery || 0} • Побед: ${s.stats?.wins || 0} • Поражений: ${s.stats?.losses || 0} • Макс. комбо: ${s.stats?.maxCombo || 0} • HP: ${st.maxHp} • Быстр.: ${st.lightDmg} • Тяж.: ${st.heavyDmg}`;
    this.openModal("journal-overlay");
  },
  openPause() { Sound.playSFX("click"); this.openModal("pause-overlay"); }
};
