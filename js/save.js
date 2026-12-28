import { CONFIG } from "./config.js";

const LEGACY_SAVE_KEYS = ["jojo_echoes_of_fate_save_v1"];

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function safeObject(value) {
  return isRecord(value) ? value : {};
}

export const SaveManager = {
  _toast: null,
  _getState: null,

  bind(getStateFn, toastFn) {
    this._getState = typeof getStateFn === "function" ? getStateFn : null;
    this._toast = typeof toastFn === "function" ? toastFn : null;
  },

  createDefault(name = "Джотаро") {
    return {
      version: 2, name: name || "Джотаро",
      level: 1, xp: 0, xpNext: 100, skillPoints: 2,
      skills: {
        atk_phys: 0, atk_light: 0, atk_heavy: 0, atk_combo: 0,
        def_hp: 0, def_res: 0, def_blk: 0, def_spc: 0,
        std_dmg: 0, std_cdr: 0, std_nrg: 0, std_spc: 0,
        agl_spd: 0, agl_rec: 0, agl_dod: 0, agl_mob: 0,
      },
      costume: "jotaro_classic",
      unlockedCostumes: ["jotaro_classic", "crimson_star", "cairo_sand"],
      aura: "amber_flame", standId: "star_platinum_weak",
      standMastery: 0, arrowShards: 0, inventory: { tea: 2 },
      hp: 150, currentMap: "lobby", spawnX: 416, spawnY: 368,
      story: {
        avdolPassed: false,
        cellChest: false,
        kakyoinChoice: null,
        kakyoinCleared: false,
        mansionChest: false,
      },
      journal: [
        { tag: "Part 3: Начало", cat: "Пролог", text: "Вокруг вас пробудился таинственный дух. Пора встретиться с Джозефом и Абдулом в участке Токио." }
      ],
      stats: { wins: 0, losses: 0, maxCombo: 0 },
      audio: { music: 50, sfx: 70, muted: false },
    };
  },

  _normalizeSave(p) {
    if (!isRecord(p)) return null;

    const def = this.createDefault(p.name);
    const normalized = {
      ...def,
      ...p,
      version: 2,
      skills: { ...def.skills, ...safeObject(p.skills) },
      inventory: { ...def.inventory, ...safeObject(p.inventory) },
      story: { ...def.story, ...safeObject(p.story) },
      stats: { ...def.stats, ...safeObject(p.stats) },
      audio: { ...def.audio, ...safeObject(p.audio) },
      unlockedCostumes: Array.isArray(p.unlockedCostumes)
        ? [...new Set(p.unlockedCostumes.filter(id => typeof id === "string"))]
        : [...def.unlockedCostumes],
      journal: Array.isArray(p.journal) ? p.journal : def.journal,
    };

    // Keep existing saves compatible with the costume IDs used before v2.
    const costumeMigration = {
      tokyo_amber: "jotaro_classic",
      crimson_crusader: "crimson_star",
      golden_dawn: "cairo_sand",
      scorpion_trophy: "emerald_honor",
    };
    normalized.costume = costumeMigration[normalized.costume] || normalized.costume;
    normalized.unlockedCostumes = normalized.unlockedCostumes.map(
      id => costumeMigration[id] || id
    );
    if (!normalized.unlockedCostumes.includes(normalized.costume)) {
      normalized.unlockedCostumes.push(normalized.costume);
    }

    return normalized;
  },

  load() {
    try {
      if (typeof localStorage === "undefined") return null;

      let raw = localStorage.getItem(CONFIG.SAVE_KEY);
      let isLegacy = false;

      if (!raw) {
        for (const key of LEGACY_SAVE_KEYS) {
          raw = localStorage.getItem(key);
          if (raw) {
            isLegacy = true;
            break;
          }
        }
      }

      if (!raw) return null;

      const parsed = JSON.parse(raw);
      const normalized = this._normalizeSave(parsed);
      if (!normalized) return null;

      // Write the migrated save first; remove the old key only after success.
      if (isLegacy && this.save(normalized)) {
        for (const key of LEGACY_SAVE_KEYS) {
          try { localStorage.removeItem(key); } catch {}
        }
      }

      return normalized;
    } catch {
      return null;
    }
  },

  save(data) {
    try {
      if (typeof localStorage === "undefined" || !isRecord(data)) return false;
      const normalized = this._normalizeSave(data);
      if (!normalized) return false;
      localStorage.setItem(CONFIG.SAVE_KEY, JSON.stringify(normalized));
      return true;
    } catch {
      return false;
    }
  },

  clear() {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.removeItem(CONFIG.SAVE_KEY);
      for (const key of LEGACY_SAVE_KEYS) localStorage.removeItem(key);
    } catch {}
  },

  exportToClipboard() {
    const data = (this._getState && this._getState()) || this.load();
    if (!data) {
      this._toast?.("Нет данных для экспорта");
      return;
    }

    const json = JSON.stringify(data, null, 2);
    const fallbackCopy = () => {
      if (typeof prompt === "function") prompt("Скопируйте JSON сохранения:", json);
      else this._toast?.("Не удалось открыть окно копирования");
    };

    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(json)
        .then(() => this._toast?.("JSON сохранения скопирован!"))
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  },

  computeStats(s) {
    const state = safeObject(s);
    const sk = safeObject(state.skills);
    const level = Number.isFinite(Number(state.level)) ? Math.max(1, Number(state.level)) : 1;
    const mastery = Number.isFinite(Number(state.standMastery)) ? Math.max(0, Number(state.standMastery)) : 0;
    const skill = key => {
      const value = Number(sk[key]);
      return Number.isFinite(value) ? Math.max(0, Math.min(5, value)) : 0;
    };

    const maxHp = 150 + (level - 1) * 12 + skill("def_hp") * 25;
    const physMult = 1 + skill("atk_phys") * 0.08 + (level - 1) * 0.03;
    return {
      maxHp,
      lightDmg: Math.round(11 * physMult * (1 + skill("atk_light") * 0.10)),
      heavyDmg: Math.round(21 * physMult * (1 + skill("atk_heavy") * 0.12)),
      comboFloor: Math.min(0.85, 0.55 + skill("atk_combo") * 0.05),
      dmgTakenMult: Math.max(0.65, 1 - skill("def_res") * 0.04),
      blockAbsorb: Math.min(0.92, 0.72 + skill("def_blk") * 0.03),
      specTakenMult: Math.max(0.60, 1 - skill("def_spc") * 0.06),
      standMult: (1 + skill("std_dmg") * 0.10) * (1 + Math.floor(mastery / 50) * 0.05),
      cooldownMult: Math.max(0.55, 1 - skill("std_cdr") * 0.07),
      maxEnergy: 100 + skill("std_nrg") * 15,
      energyGainMult: 1 + skill("std_nrg") * 0.08,
      specMult: 1 + skill("std_spc") * 0.12,
      moveSpeedMult: 1 + skill("agl_spd") * 0.06,
      dodgeCooldown: Math.max(0.38, 0.85 * (1 - skill("agl_rec") * 0.08)),
      dodgeIFrames: 0.22 + skill("agl_dod") * 0.025,
      recoveryMult: Math.max(0.70, 1 - skill("agl_mob") * 0.05),
    };
  }
};
