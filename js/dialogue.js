import { SpriteEngine } from "./sprites.js";
import { Sound } from "./audio.js";
import { SaveManager } from "./save.js";

const buildDialogues = (app, dlg) => ({
  joseph_lobby: {
    speaker: "Джозеф Джостар", role: "Наставник", actor: "joseph",
    text: () => \`Рад видеть тебя, \${app.getState().name}! В Личной комнате слева можешь поспать на кровати (открывает Древо навыков) и заглянуть в Гардероб. Центральная дверь ведёт к началу пути в Токио.\`,
    choices: [
      { text: "Почему сила моего стенда ограничена?", action: () => dlg.say("Джозеф Джостар", "Наставник", "joseph", "Твой Star Platinum только пробудился: пользуйся призывом [U], Шквалом [I] и Проломом [O]. Его истинный предел откроется лишь на пути к ДИО в Египте!") },
      { text: "Я готов выдвигаться.", action: () => dlg.close() }
    ]
  },

  kai_lobby: {
    speaker: "Мастер Кай", role: "Инструктор дуэлей", actor: "trainer",
    text: () => "В правой двери — Тренировочный зал. Нажимай Блок [L] прямо в момент вражеского удара, чтобы провести Контратаку (Parry), а чужой блок ломай тяжёлым ударом [K] или Проломом [O].",
    choices: [{ text: "Запомню.", action: () => dlg.close() }]
  },

  training_duel: {
    speaker: "Спарринг-ученик", role: "Тренировочный зал", actor: "trainer",
    text: () => "Хочешь отработать серию [J-J-J], отмену в [K] и приёмы стенда в 2D-бою?",
    choices: [
      { text: "Спарринг (Обычный)", action: () => { dlg.close(); app.startFight("training_dummy"); } },
      { text: "Спарринг (Сложный)", action: () => { dlg.close(); app.startFight("training_hard"); } },
      { text: "Позже.", action: () => dlg.close() }
    ]
  },

  joseph_cell: {
    speaker: "Джозеф Джостар", role: "Участок Токио", actor: "joseph",
    text: () => app.getState().story.avdolPassed
      ? "Отлично! Теперь ты умеешь сдерживать Star Platinum. Выдвигайся на восток во двор школы — кто-то уже следит за нами."
      : "Хватит сидеть в изоляторе и называть это «злым духом»! То, что принесло тебе вещи в камеру — твой Стенд. Поговори с Абдулом: он поможет тебе взять его под контроль.",
    choices: [{ text: "Понял. Поговорю с Абдулом.", action: () => dlg.close() }]
  },

  avdol_cell: {
    speaker: "Мохаммед Абдул", role: "Хранитель Magician's Red", actor: "avdol",
    text: () => app.getState().story.avdolPassed
      ? "Твой Star Platinum силён и точен. Проход во двор школы открыт! Если хочешь потренироваться против моего огня ещё раз — я готов."
      : "Чтобы выбраться наружу и не навредить людям, ты должен обуздать свой стенд в честной дуэли. Мой «Magician's Red» проверит тебя на прочность!",
    choices: () => app.getState().story.avdolPassed
      ? [{ text: "Повторная дуэль с Абдулом", action: () => { dlg.close(); app.startFight("avdol_test"); } }, { text: "Идти дальше", action: () => dlg.close() }]
      : [
        { text: "Принять испытание Абдула!", action: () => {
          app.recordDecision("Испытание в участке", "Обычное", "Вы вступили в тренировочную дуэль с Мохаммедом Абдулом, чтобы обуздать Star Platinum.");
          dlg.close(); app.startFight("avdol_test");
        }},
        { text: "Осмотреться перед боем", action: () => dlg.close() }
      ]
  },

  kakyoin_courtyard: {
    speaker: "Нориаки Какёин", role: "Школьный двор", actor: "kakyoin",
    text: () => app.getState().story.kakyoinCleared
      ? "Я больше не под властью бутона плоти... Можем провести дружеский спарринг, либо заходи в Особняк Куджо на севере."
      : "Значит, слухи о твоём стенде не врали. Но по приказу моего господина этот вечер станет для тебя последним. Встречай «Hierophant Green»!",
    choices: () => {
      if (app.getState().story.kakyoinCleared) {
        return [{ text: "Дружеская дуэль с Какёином", action: () => { dlg.close(); app.startFight("kakyoin_boss"); } }, { text: "Назад", action: () => dlg.close() }];
      }
      return [
        { text: "«С тебя слетит эта спесь. Покажи своего стенда!»", action: () => {
          app.recordDecision("Засада во дворе", "Важное", "Вы приняли вызов Какёина в лоб (+10% урона в начале боя).");
          dlg.close(); app.startFight("kakyoin_boss", { bonusDmgMult: 1.1 });
        }},
        { text: "«С ним что-то не так... Постараюсь остановить его осторожно!»", action: () => {
          app.recordDecision("Проницательный взгляд", "Судьбоносное", "Вы заметили странное влияние на разум противника (+25 стартовой энергии стенда).");
          app.getState().story.kakyoinMercy = true; SaveManager.save(app.getState());
          dlg.close(); app.startFight("kakyoin_boss", { bonusEnergy: 25 });
        }},
      ];
    }
  },

  joseph_mansion: {
    speaker: "Джозеф Джостар", role: "Особняк Куджо", actor: "joseph",
    text: () => "Тень ДИО пробудила древнее проклятие в нашей семье, и у нас есть лишь 50 дней, чтобы добраться до Каира. В следующей главе мы отправляемся в путь!",
    choices: [{ text: "Мы найдём ДИО и спасём Холли.", action: () => dlg.close() }]
  },

  kakyoin_ally: {
    speaker: "Нориаки Какёин", role: "Союзник", actor: "kakyoin",
    text: () => "Ты рискнул своей жизнью, чтобы извлечь бутон плоти из моего лба. Я и Hierophant Green отправимся с вами в Египет — в долгу я не останусь.",
    choices: [{ text: "Добро пожаловать в команду, Какёин.", action: () => dlg.close() }]
  }
});

export const Dialogue = {
  active: false, currentChoices: [], _defs: null,

  init(app) { this._defs = buildDialogues(app, this); },

  open(dlgId) {
    const def = this._defs?.[dlgId];
    if (!def) return;
    const text = typeof def.text === "function" ? def.text() : def.text;
    const choices = typeof def.choices === "function" ? def.choices() : def.choices;
    this.say(def.speaker, def.role, def.actor, text, choices);
  },

  say(speaker, role, actorKey, text, choices = [{ text: "Продолжить", action: () => this.close() }]) {
    const speakerEl = document.getElementById("dlg-speaker");
    const roleEl = document.getElementById("dlg-role");
    const textEl = document.getElementById("dlg-text");
    const portrait = document.getElementById("dialogue-portrait");
    const choicesBox = document.getElementById("dlg-choices");
    const overlay = document.getElementById("dialogue-overlay");
    if (!speakerEl || !roleEl || !textEl || !portrait || !choicesBox || !overlay) return;

    this.active = true;
    this.currentChoices = Array.isArray(choices) ? choices : [];
    Sound.playSFX("click");
    speakerEl.textContent = speaker ?? "";
    roleEl.textContent = role ?? "";
    textEl.textContent = text ?? "";

    const pctx = portrait.getContext?.("2d");
    if (pctx) {
      pctx.imageSmoothingEnabled = false;
      pctx.fillStyle = "#1a0e08";
      pctx.fillRect(0, 0, portrait.width || 40, portrait.height || 40);
      const spr = SpriteEngine.actors[actorKey]?.td;
      if (spr) pctx.drawImage(spr, 2, 2, 24, 22, 4, 4, 32, 30);
    }

    choicesBox.innerHTML = "";
    this.currentChoices.forEach((ch, idx) => {
      const b = document.createElement("button");
      b.className = "choice-btn";
      b.textContent = \`[\${idx + 1}] \${ch.text}\`;
      b.onclick = () => {
        if (!this.active || !this.currentChoices[idx]) return;
        Sound.playSFX("click");
        document.activeElement?.blur?.();
        ch.action?.();
      };
      choicesBox.appendChild(b);
    });
    overlay.classList.add("active");
  },

  chooseByIndex(idx) {
    const choice = this.active ? this.currentChoices[idx] : null;
    if (!choice) return;
    Sound.playSFX("click");
    document.activeElement?.blur?.();
    choice.action?.();
  },

  close() {
    this.active = false;
    this.currentChoices = [];
    document.getElementById("dialogue-overlay")?.classList.remove("active");
    document.activeElement?.blur?.();
  }
};
