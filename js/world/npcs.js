(function () {
  "use strict";

  window.BW = window.BW || {};

  function createLobbyNpcs() {
    return [
      {
        id: "npc_joseph", name: "Джозеф Джостар", role: "Путешественник", spriteKey: "joseph",
        x: 266, y: 256, defaultFacing: "right", facing: "right", phase: 0.2, interactRadius: 56, talked: false,
        getDialogue(self) {
          if (!self.talked) {
            self.talked = true;
            return [
              "Ого! Добро пожаловать в обновлённый «Зал Заката»! Камин горит, чай пахнет — настоящая красота!",
              "Загляни в дверь «КОМНАТА» справа — там твоё личное пространство. У зеркала можно сменить героя из 3-й части!",
            ];
          }
          return ["А когда захочешь по-настоящему размяться — заходи в «СЮЖЕТ» или на «БОЙ / PvP»!"];
        },
      },
      {
        id: "npc_avdol", name: "Мухаммед Абдул", role: "Предсказатель", spriteKey: "avdol",
        x: 162, y: 252, defaultFacing: "right", facing: "right", phase: 1.7, interactRadius: 56, emitsEmbers: true, talked: false,
        getDialogue(self) {
          if (!self.talked) {
            self.talked = true;
            return [
              "Пламя камина сегодня греет душу. Говорят, в лобби скоро соберётся до двенадцати воинов.",
              "Если хочешь услышать историю с самого начала — выбери серию 1 «Тюрьма» за алыми вратами Сюжета.",
            ];
          }
          return ["Помни: в бою клавиша V включает и выключает Стенд. Используй это с умом!"];
        },
      },
      {
        id: "npc_kakyoin", name: "Нориаки Какёин", role: "Соратник", spriteKey: "kakyoin",
        x: 604, y: 252, defaultFacing: "left", facing: "left", phase: 3.1, interactRadius: 56, talked: false,
        getDialogue(self) {
          if (!self.talked) {
            self.talked = true;
            return [
              "Вишню на столе я приберёг как раз к твоему возвращению. А справа стоит граммофон — можешь переключать пластинки.",
              "Каждая серия сюжета позволяет сделать свой выбор в духе Undertale — проявишь ли ты милосердие или жёсткость?",
            ];
          }
          return ["Изумрудный Всплеск на арене срабатывает на L или C. Попробуй!"];
        },
      },
      {
        id: "npc_polnareff", name: "Ж. П. Польнарефф", role: "Фехтовальщик", spriteKey: "polnareff",
        x: 220, y: 138, defaultFacing: "down", facing: "down", phase: 2.3, interactRadius: 56, talked: false,
        getDialogue(self) {
          if (!self.talked) {
            self.talked = true;
            return [
              "Бонжур! Посмотри, какую причёску и какое лобби мы отгрохали! Настоящий шарм!",
              "Хочешь испытать мою Серебряную Колесницу? Заходи в 5-ю серию или вызывай меня на арену PvP!",
            ];
          }
          return ["Если что — моя личная комната полна рапир. Проверь, переключившись на меня у зеркала!"];
        },
      },
      {
        id: "npc_keeper", name: "Р. Э. О. Спидвагон", role: "Смотритель лобби", spriteKey: "speedwagon",
        x: 472, y: 128, defaultFacing: "down", facing: "down", phase: 4.4, interactRadius: 58, talked: false,
        getDialogue(self) {
          if (!self.talked) {
            self.talked = true;
            return [
              "Счастлив видеть вас! «Зал Заката» готов принимать игроков по сети (до 12 человек).",
              "А ещё в каждой личной комнате интерьер полностью подстраивается под выбранного персонажа из 3-й части!",
            ];
          }
          return ["Сюжет Части 3 (серии 1–5) и арена 2D-файтинга открыты прямо на северной стене!"];
        },
      },
    ];
  }

  window.BW.Npcs = { createLobbyNpcs };
})();