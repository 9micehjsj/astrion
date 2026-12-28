import { SKILL_TREE_DATA, COSTUMES, AURAS, STAND_INFO } from "./config.js";
import { SaveManager } from "./save.js";
import { Sound } from "./audio.js";
import { SpriteEngine } from "./sprites.js";
import { WorldData } from "./world.js";

export const UI = {
  activeSkillBranch: "attack",
  activeWardrobeTab: "costumes",
  toastTimer: null,
  _app: null,

  init(app) { this._app = app; },

  toast(msg) {
    const el = document.getElementById("toast-msg");
    el.textContent = msg; el.classList.add("active");
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove("active"), 2600);
  },

  toggleSubPanel(id) {
    Sound.playSFX("click");
    ["menu-main-panel", "menu-newgame-panel", "menu-controls-panel", "menu-audio-panel"].forEach(p => {
      document.getElementById(p).classList.toggle("hidden", p !== id);
    });
  },

  showNewGamePrompt() { this.toggleSubPanel("menu-newgame-panel"); },

  hasModalOpen() {
    return ["skills-overlay", "wardrobe-overlay", "journal-overlay", "pause-overlay"]
      .some(id => document.getElementById(id).classList.contains("active"));
  },

  openModal(id) { document.activeElement?.blur?.(); document.getElementById(id).classList.add("active"); },
  closeModal(id) { Sound.playSFX("click"); document.getElementById(id).classList.remove("active"); document.activeElement?.blur?.(); },
  closeAllModals() {
    ["skills-overlay", "wardrobe-overlay", "journal-overlay", "pause-overlay"].forEach(id => document.getElementById(id).classList.remove("active"));
    document.activeElement?.blur?.();
  },

  refreshHUD(mapId) {
    const s = this._app.getState(); if (!s) return;
    const st = SaveManager.computeStats(s);
    s.hp = Math.min(s.hp, st.maxHp);
    document.getElementById("hud-name").textContent = s.name;
    document.getElementById("hud-lvl").textContent = `УР.${s.level} (${s.xp}/${s.xpNext})`;
    document.getElementById("hud-hp-txt").textContent = `HP: ${Math.ceil(s.hp)}/${st.maxHp}`;
    document.getElementById("hud-hp-bar").style.width = `${Math.max(0, Math.min(100, (s.hp / st.maxHp) * 100))}%`;
    document.getElementById("hud-sp-txt").textContent = `Очки: ${s.skillPoints}`;
    document.getElementById("hud-loc").textContent = WorldData.maps[mapId]?.name || "ЛОББИ";
    document.getElementById("hud-quest").textContent = !s.story.avdolPassed
      ? "Part 3: Встретьте Джозефа и Абдула в участке Токио"
      : (!s.story.kakyoinCleared ? "Part 3: Остановите Какёина во дворе школы" : `Завязка Part 3 пройдена! Осколков Стрелы: ${s.arrowShards}`);
  },

  updateControlsHint(mode) {
    const h = document.getElementById("controls-hint");
    if (mode === "combat") { h.textContent = "A/D Ход • W Прыжок • J Удар • K Тяж. • L Блок/Parry • Space Рывок • U Стенд • I/O/P Приёмы • 1 Чай • H Хитбоксы"; h.classList.add("active"); }
    else if (mode === "explore") { h.textContent = "WASD Движение • E Взаимодействие • P Поза • Tab Журнал • Esc Меню"; h.classList.add("active"); }
    else h.classList.remove("active");
  },

  selectSkillBranch(branch, btn) {
    Sound.playSFX("click"); this.activeSkillBranch = branch;
    document.querySelectorAll("#skill-tabs .tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active"); this.renderSkills();
  },

  openSkills() { this.openModal("skills-overlay"); this.renderSkills(); },

  renderSkills() {
    const s = this._app.getState(), branch = SKILL_TREE_DATA[this.activeSkillBranch];
    document.getElementById("sk-points").textContent = s.skillPoints;
    const grid = document.getElementById("skills-grid"); grid.innerHTML = "";
    branch.skills.forEach(sk => {
      const cur = s.skills[sk.id] || 0, maxed = cur >= sk.max;
      const card = document.createElement("div");
      card.className = "skill-card" + (maxed ? " maxed" : "");
      card.innerHTML = `
        <div>
          <div class="hud-row"><strong class="c-gold">${sk.name}</strong><span class="c-orange">Ур. ${cur}/${sk.max}</span></div>
          <p style="font-size:12px;margin-top:4px;">${sk.desc}</p>
          <p style="font-size:11px;color:var(--green-ok);margin-top:3px;">Бонус: ${sk.fmt(cur)}</p>
        </div>
        <button class="btn btn-sm" ${maxed || s.skillPoints < sk.cost ? "disabled" : ""}>${maxed ? "МАКСИМУМ" : `УЛУЧШИТЬ (${sk.cost} оч.)`}</button>`;
      card.querySelector("button").onclick = () => {
        if (cur < sk.max && s.skillPoints >= sk.cost) {
          s.skillPoints -= sk.cost; s.skills[sk.id] = cur + 1;
          s.hp = SaveManager.computeStats(s).maxHp; SaveManager.save(s);
          Sound.playSFX("skill"); this.renderSkills(); this._app.refreshHUD();
        }
      };
      grid.appendChild(card);
    });
    const st = SaveManager.computeStats(s);
    document.getElementById("skills-summary").innerHTML = `
      <span>Макс. HP: <b>${st.maxHp}</b></span><span>Быстр.: <b>${st.lightDmg}</b></span>
      <span>Тяж.: <b>${st.heavyDmg}</b></span><span>Блок: <b>${Math.round(st.blockAbsorb * 100)}%</b></span>
      <span>Энергия: <b>${st.maxEnergy}</b></span><span>КД приёмов: <b>${Math.round(st.cooldownMult * 100)}%</b></span>
      <span>Скорость: <b>${Math.round(st.moveSpeedMult * 100)}%</b></span>`;
  },

  resetSkills() {
    const s = this._app.getState(); let ref = 0;
    for (const k of Object.keys(s.skills)) { ref += s.skills[k]; s.skills[k] = 0; }
    s.skillPoints += ref; s.hp = SaveManager.computeStats(s).maxHp; SaveManager.save(s);
    Sound.playSFX("click"); this.renderSkills(); this._app.refreshHUD();
    this.toast(`Навыки сброшены (+${ref} очков)`);
  },

  openWardrobe() { this.openModal("wardrobe-overlay"); this.renderWardrobe(); },
  selectWardrobeTab(tab, btn) {
    Sound.playSFX("click"); this.activeWardrobeTab = tab;
    btn.parentElement.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active"); this.renderWardrobe();
  },

  renderWardrobe() {
    const s = this._app.getState(), list = document.getElementById("wardrobe-items");
    list.innerHTML = "";
    const pCanvas = document.getElementById("wardrobe-preview"), pctx = pCanvas.getContext("2d");
    pctx.imageSmoothingEnabled = false; pctx.clearRect(0, 0, 96, 96);
    const aura = AURAS.find(a => a.id === s.aura) || AURAS[0];
    pctx.fillStyle = aura.color1 + "55"; pctx.beginPath(); pctx.arc(48, 52, 36, 0, Math.PI * 2); pctx.fill();
    pctx.drawImage(SpriteEngine.stands.star_platinum.idleR, 0, 4, 62, 74);
    const spr = SpriteEngine.costumes[s.costume]?.ft.idle;
    if (spr) pctx.drawImage(spr, 26, 16, 66, 80);

    document.getElementById("wardrobe-stand-badge").textContent = `Star Platinum (Мастерство: ${s.standMastery})`;
    document.getElementById("wardrobe-stand-desc").textContent = s.arrowShards > 0
      ? `Осколки Стрелы: ${s.arrowShards}. Стенд укреплён силой судьбы!`
      : "Начальная форма. Побеждайте в боях для роста мастерства.";

    if (this.activeWardrobeTab === "costumes") {
      COSTUMES.forEach(c => {
        const unl = s.unlockedCostumes.includes(c.id), card = document.createElement("div");
        card.className = "item-card" + (s.costume === c.id ? " selected" : "") + (!unl ? " locked" : "");
        card.innerHTML = `<strong class="c-gold">${c.name}</strong><span style="font-size:11px;">${c.desc}</span><span style="font-size:10px;color:${unl ? "var(--green-ok)" : "var(--crimson)"}">${s.costume === c.id ? "● ЭКИПИРОВАНО" : (unl ? "Нажмите, чтобы надеть" : "Закрыто (Спасите Какёина)")}</span>`;
        if (unl) card.onclick = () => { s.costume = c.id; SaveManager.save(s); Sound.playSFX("click"); this.renderWardrobe(); };
        list.appendChild(card);
      });
    } else if (this.activeWardrobeTab === "auras") {
      AURAS.forEach(a => {
        const card = document.createElement("div");
        card.className = "item-card" + (s.aura === a.id ? " selected" : "");
        card.innerHTML = `<strong style="color:${a.color2}">${a.name}</strong><span style="font-size:11px;">${a.desc}</span><span style="font-size:10px;color:var(--gold)">${s.aura === a.id ? "● АКТИВНО" : "Выбрать эффект"}</span>`;
        card.onclick = () => { s.aura = a.id; SaveManager.save(s); Sound.playSFX("click"); this.renderWardrobe(); };
        list.appendChild(card);
      });
    } else {
      STAND_INFO.forEach(st => {
        const card = document.createElement("div");
        card.className = "item-card" + (st.unlocked ? " selected" : " locked");
        card.innerHTML = `<strong class="c-gold">${st.name}</strong><span style="font-size:11px;">${st.desc}</span><span style="font-size:10px;color:${st.unlocked ? "var(--green-ok)" : "var(--orange)"}">${st.unlocked ? "Активный стенд" : "Условие: Сюжет Part 3 + ДИО"}</span>`;
        list.appendChild(card);
      });
    }
  },

  openJournal() {
    const s = this._app.getState(), je = document.getElementById("journal-entries");
    je.innerHTML = "";
    s.journal.slice().reverse().forEach(it => {
      const d = document.createElement("div");
      d.style.cssText = "background:#26140c;border:1px solid var(--border-warm);padding:7px;";
      d.innerHTML = `<div class="hud-row"><strong class="c-gold">${it.tag}</strong><span class="c-orange" style="font-size:10px;">${it.cat}</span></div><div style="margin-top:3px;">${it.text}</div>`;
      je.appendChild(d);
    });
    const st = SaveManager.computeStats(s);
    document.getElementById("inventory-list").innerHTML = `
      <div style="background:#26140c;border:1px solid var(--border-warm);padding:8px;"><b class="c-gold">Травяной чай:</b> ${s.inventory.tea || 0} шт.<div class="hint-muted">Клавиша [1] в бою: лечит 35% HP</div></div>
      <div style="background:#26140c;border:1px solid var(--border-warm);padding:8px;"><b class="c-gold">Осколки Стрелы:</b> ${s.arrowShards} шт.<div class="hint-muted">Добываются для будущей системы стендов</div></div>
      <div style="background:#26140c;border:1px solid var(--border-warm);padding:8px;"><b class="c-gold">Star Platinum (Нач.)</b><div>Мастерство: ${s.standMastery} • Бонус урона: +${Math.floor(s.standMastery / 50) * 5}%</div></div>
      <div style="background:#26140c;border:1px solid var(--border-warm);padding:8px;"><b class="c-gold">Статистика</b><div>Побед: ${s.stats.wins} • Поражений: ${s.stats.losses} • Макс. комбо: ${s.stats.maxCombo}<br/>HP: ${st.maxHp} • Быстр.: ${st.lightDmg} • Тяж.: ${st.heavyDmg} • Блок: ${Math.round(st.blockAbsorb * 100)}%</div></div>`;
    this.openModal("journal-overlay");
  },

  openPause() { Sound.playSFX("click"); this.openModal("pause-overlay"); }
};
