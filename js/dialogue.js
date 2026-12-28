import { SpriteEngine } from "./sprites.js";
import { Sound } from "./audio.js";
import { SaveManager } from "./save.js";

const buildDialogues = (app, dlg) => ({
  joseph_lobby: {
    speaker: "Стратег Джозеф", role: "Наставник Лобби", actor: "joseph",
    text: () => `Приветствую, ${app.getState().name}! Зайди в Личную комнату слева — поспи на кровати для прокачки навыков или проверь Гардероб. Центральная дверь ведёт в Part 3.`,
    choices: [
      { text: "Как работает стенд Star Platinum?", action: () => dlg.say("Стратег Джозеф", "Наставник", "joseph", "Сейчас твой стенд ослаблен: призывай на [U], бей Шквалом [I] и Проломом [O]. Остановка времени откроется позже после встречи с Дио!") },
      { text: "Спасибо, отправляюсь в путь.", action: () => dlg.close() }
    ]
  },
  kai_lobby: {
    speaker: "Мастер Кай", role: "Инструктор дуэлей", actor: "trainer",
    text: () => "Справа — Тренировочный зал. Жми Блок [L] перед ударом врага для Контратаки (Parry) и пробивай чужой блок тяжелым ударом [K]!",
    choices: [{ text: "Понятно, пригодится в бою.", action: () => dlg.close() }]
  },
  training_duel: {
    speaker: "Алый Ученик", role: "Спарринг-партнёр", actor: "trainer",
    text: () => "Готов отточить комбо и реакцию в 2D-режиме?",
    choices: [
      { text: "Начать спарринг (Обычный)", action: () => { dlg.close(); app.startFight("training_dummy"); } },
      { text: "Начать спарринг (Мастер-режим)", action: () => { dlg.close(); app.startFight("training_hard"); } },
      { text: "Пока не готов.", action: () => dlg.close() }
    ]
  },
  kenji_story: {
    speaker: "Дозорный Кенджи", role: "Страж квартала", actor: "kenji",
    text: () => app.getState().story.bossDefeated
      ? "Ты одолел Вэйна! Дорога к тайне стрелы и следующим главам Part 3 открыта."
      : "Люди Синдиката перекрыли переулок на востоке. Поговори со свидетелем у южного угла.",
    choices: [{ text: "Я разберусь.", action: () => { const s = app.getState(); s.story.kenjiTalked = true; SaveManager.save(s); dlg.close(); } }]
  },
  informant_story: {
    speaker: "Таинственный Информатор", role: "Свидетель", actor: "informant",
    text: () => app.getState().story.informantChoice
      ? "Я сказал всё, что знал. Остерегайся Вэйна на крыше склада."
      : "Тс-с! Люди Вэйна рыщут по переулку. Зачем ты здесь под вечер?",
    choices: () => {
      const s = app.getState();
      if (s.story.informantChoice) return [{ text: "Удачи.", action: () => dlg.close() }];
      return [
        { text: "Ищу следы засады. Говори, кто впереди.", action: () => {
          app.recordDecision("Допрос информатора", "Обычное", "Вы прямо потребовали сведения о засаде.");
          s.story.informantChoice = "direct"; SaveManager.save(s);
          dlg.say("Информатор", "Свидетель", "informant", "В переулке стоит «Алый Коготь». Лови его блоком [L] на контратаке!");
        }},
        { text: "Держи монеты и отойди в безопасное место.", action: () => {
          app.recordDecision("Помощь свидетелю", "Важное", "Вы позаботились о жителе и получили Травяной чай.");
          s.story.informantChoice = "kind"; s.inventory.tea = (s.inventory.tea || 0) + 1; SaveManager.save(s); app.refreshHUD();
          dlg.say("Информатор", "Свидетель", "informant", "Благодарю! Возьми Травяной чай ([1] в бою). Я оставил сундук на севере площади открытым.");
        }},
        { text: "А ты не из Синдиката? Отдавай содержимое тайника!", action: () => {
          app.recordDecision("Дерзкая проверка", "Судьбоносное", "Вы прижали информатора и получили доступ к тайнику, потеряв его доверие.");
          s.story.informantChoice = "bold"; SaveManager.save(s);
          dlg.say("Информатор", "Свидетель", "informant", "Грх!.. Бери всё из сундука на севере, только не трогай меня!");
        }}
      ];
    }
  },
  alley_brawler: {
    speaker: "Боец «Алый Коготь»", role: "Агент Синдиката", actor: "brawler",
    text: () => app.getState().story.alleyCleared
      ? "Твой стенд слишком быстр... Проход на крышу открыт."
      : "Стой! Никто не пройдёт на крышу склада живым!",
    choices: () => app.getState().story.alleyCleared
      ? [{ text: "Повторный бой", action: () => { dlg.close(); app.startFight("syndicate_brawler"); } }, { text: "Пройти дальше", action: () => dlg.close() }]
      : [{ text: "Вступить в бой!", action: () => { dlg.close(); app.startFight("syndicate_brawler"); } }, { text: "Отступить", action: () => dlg.close() }]
  },
  boss_wayne: {
    speaker: "Вэйн «Железный Скорпион»", role: "Главарь засады", actor: "boss",
    text: () => app.getState().story.bossDefeated
      ? "Ты достоин Осколка Стрелы. Хочешь снова испытать мой Crimson Sting?"
      : "Значит, это ты разметал моих людей? Мой «Crimson Sting» разорвёт тебя на этом закате!",
    choices: () => {
      if (app.getState().story.bossDefeated) {
        return [{ text: "Повторная битва с Боссом", action: () => { dlg.close(); app.startFight("boss_wayne"); } }, { text: "Вернуться", action: () => dlg.close() }];
      }
      return [
        { text: "«Твоей злобе конец. Star Platinum!»", action: () => {
          app.recordDecision("Стойка перед Вэйном", "Важное", "Вы приняли вызов уверенно (+20 стартовой энергии).");
          dlg.close(); app.startFight("boss_wayne", { bonusEnergy: 20 });
        }},
        { text: "«Посмотрим, выдержит ли твой стенд мой натиск!»", action: () => {
          app.recordDecision("Яростный натиск", "Важное", "Вы бросились в атаку первым (+10% урона).");
          dlg.close(); app.startFight("boss_wayne", { bonusDmgMult: 1.1 });
        }}
      ];
    }
  }
});

export const Dialogue = {
  active: false, currentChoices: [], _defs: null, _app: null, _choiceLock: false,

  init(app) { this._app = app; this._defs = buildDialogues(app, this); },

  open(dlgId) {
    const def = this._defs?.[dlgId];
    if (!def) return;
    const text = typeof def.text === "function" ? def.text() : def.text;
    const choices = typeof def.choices === "function" ? def.choices() : def.choices;
    this.say(def.speaker, def.role, def.actor, text, choices);
  },

  say(speaker, role, actorKey, text, choices = [{ text: "Продолжить", action: () => this.close() }]) {
    const ids = ["dlg-speaker", "dlg-role", "dlg-text", "dlg-choices", "dialogue-overlay"];
    const nodes = Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));
    if (ids.some(id => !nodes[id])) return;
    this.active = true; this._choiceLock = false;
    this.currentChoices = Array.isArray(choices) ? choices : [];
    Sound.playSFX("click");
    nodes["dlg-speaker"].textContent = speaker ?? "";
    nodes["dlg-role"].textContent = role ?? "";
    nodes["dlg-text"].textContent = text ?? "";
    const pCanvas = document.getElementById("dialogue-portrait");
    const pctx = pCanvas?.getContext?.("2d");
    if (pctx) {
      pctx.imageSmoothingEnabled = false;
      pctx.fillStyle = "#1a0e08"; pctx.fillRect(0, 0, pCanvas.width, pCanvas.height);
      const spr = SpriteEngine.actors?.[actorKey]?.td;
      if (spr) pctx.drawImage(spr, 0, 0, 16, 14, 4, 4, 32, 28);
    }
    const chBox = nodes["dlg-choices"];
    chBox.replaceChildren();
    this.currentChoices.forEach((ch, idx) => {
      const b = document.createElement("button");
      b.className = "choice-btn";
      b.textContent = `[${idx + 1}] ${ch.text}`;
      b.addEventListener("click", () => this.chooseByIndex(idx), { once: true });
      chBox.appendChild(b);
    });
    nodes["dialogue-overlay"].classList.add("active");
  },

  chooseByIndex(idx) {
    if (!this.active || this._choiceLock || !this.currentChoices[idx]) return;
    this._choiceLock = true;
    const action = this.currentChoices[idx].action;
    Sound.playSFX("click");
    document.activeElement?.blur?.();
    try { action?.(); } catch (error) { console.error("Dialogue choice failed:", error); this._choiceLock = false; }
  },

  close() {
    this.active = false; this._choiceLock = false; this.currentChoices = [];
    document.getElementById("dialogue-overlay")?.classList.remove("active");
    document.getElementById("dlg-choices")?.replaceChildren();
    document.activeElement?.blur?.();
  }
};
