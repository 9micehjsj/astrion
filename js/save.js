import { CONFIG } from "./config.js";

export const SaveManager = {
  _toast: null,
  _getState: null,

  bind(getStateFn, toastFn) {
    this._getState = getStateFn;
    this._toast = toastFn;
  },

  createDefault(name = "Джотаро") {
    return {
      version: 1, name: name || "Джотаро",
      level: 1, xp: 0, xpNext: 100, skillPoints: 2,
      skills: {
        atk_phys: 0, atk_light: 0, atk_heavy: 0, atk_combo: 0,
        def_hp: 0, def_res: 0, def_blk: 0, def_spc: 0,
        std_dmg: 0, std_cdr: 0, std_nrg: 0, std_spc: 0,
        agl_spd: 0, agl_rec: 0, agl_dod: 0, agl_mob: 0,
      },
      costume: "tokyo_amber",
      unlockedCostumes: ["tokyo_amber", "crimson_crusader", "golden_dawn"],
      aura: "amber_flame", standId: "star_platinum_weak",
      standMastery: 0, arrowShards: 0, inventory: { tea: 2 },
      hp: 150, currentMap: "lobby", spawnX: 416, spawnY: 368,
      story: { kenjiTalked: false, informantChoice: null, secretChest: false, alleyCleared: false, alleyChest: false, bossDefeated: false },
      journal: [{ tag: "Пролог", cat: "Старт", text: "Прибытие в Убежище. Ослабленный Star Platinum отзывается на зов судьбы." }],
      stats: { wins: 0, losses: 0, maxCombo: 0 },
      audio: { music: 50, sfx: 70, muted: false },
    };
  },

  load() {
    try {
      const raw = localStorage.getItem(CONFIG.SAVE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw);
      if (!p || typeof p !== "object") return null;
      const def = this.createDefault(p.name);
      return {
        ...def, ...p,
        skills: { ...def.skills, ...(p.skills || {}) },
        inventory: { ...def.inventory, ...(p.inventory || {}) },
        story: { ...def.story, ...(p.story || {}) },
        stats: { ...def.stats, ...(p.stats || {}) },
        audio: { ...def.audio, ...(p.audio || {}) },
      };
    } catch { return null; }
  },

  save(data) {
    try { localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(data)); return true; }
    catch { return false; }
  },

  clear() {
    try { localStorage.removeItem(CONFIG.SAVE_KEY); } catch {}
  },

  exportToClipboard() {
    const data = (this._getState && this._getState()) || this.load();
    if (!data) { this._toast?.("Нет данных для экспорта"); return; }
    const json = JSON.stringify(data, null, 2);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(json).then(() => this._toast?.("JSON сохранения скопирован!"));
    } else {
      prompt("Скопируйте JSON сохранения:", json);
    }
  },

  computeStats(s) {
    const sk = s.skills;
    const maxHp = 150 + (s.level - 1) * 12 + sk.def_hp * 25;
    const physMult = 1 + sk.atk_phys * 0.08 + (s.level - 1) * 0.03;
    return {
      maxHp,
      lightDmg: Math.round(11 * physMult * (1 + sk.atk_light * 0.10)),
      heavyDmg: Math.round(21 * physMult * (1 + sk.atk_heavy * 0.12)),
      comboFloor: Math.min(0.85, 0.55 + sk.atk_combo * 0.05),
      dmgTakenMult: Math.max(0.65, 1 - sk.def_res * 0.04),
      blockAbsorb: Math.min(0.92, 0.72 + sk.def_blk * 0.03),
      specTakenMult: Math.max(0.60, 1 - sk.def_spc * 0.06),
      standMult: (1 + sk.std_dmg * 0.10) * (1 + Math.floor(s.standMastery / 50) * 0.05),
      cooldownMult: Math.max(0.55, 1 - sk.std_cdr * 0.07),
      maxEnergy: 100 + sk.std_nrg * 15,
      energyGainMult: 1 + sk.std_nrg * 0.08,
      specMult: 1 + sk.std_spc * 0.12,
      moveSpeedMult: 1 + sk.agl_spd * 0.06,
      dodgeCooldown: Math.max(0.38, 0.85 * (1 - sk.agl_rec * 0.08)),
      dodgeIFrames: 0.22 + sk.agl_dod * 0.025,
      recoveryMult: Math.max(0.70, 1 - sk.agl_mob * 0.05),
    };
  }
};
