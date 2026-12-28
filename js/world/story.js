(function () {
  "use strict";

  window.BW = window.BW || {};

  const EPISODES = [
    {
      id: "ep1", num: 1, title: "Человек, одержимый злым духом", subtitle: "Токийская тюрьма",
      arena: "jail", enemyId: "avdol", enemyHp: 88, enemyName: "Мухаммед Абдул · Magician's Red", coinReward: 120,
      playerSpawn: { x: 256, y: 134, facing: "down" },
      sceneChars: [
        { id: "sc_joseph", spriteKey: "joseph", name: "Джозеф", x: 204, y: 214, facing: "up" },
        { id: "sc_holly", spriteKey: "holly", name: "Холли", x: 256, y: 222, facing: "up" },
        { id: "sc_avdol", spriteKey: "avdol", name: "Абдул", x: 308, y: 214, facing: "up" },
      ],
      intro: [{
        speaker: "Рассказчик", role: "Серия 1 · Камера №4", portrait: "door_story", pitch: 170, wave: "triangle",
        lines: [
          "* Токио, 1987 год. Полицейский участок. Ты находишься в запертой камере.",
          "* Джотаро заперся здесь сам — он уверяет, что его преследует «злой дух».",
          "* За стальными решётками стоят дед Джозеф, мама Холли и незнакомец в красном плаще.",
        ],
      }],
      questions: [
        {
          speaker: "Джозеф Джостар", role: "Вопрос 1 / 3 · Дед", portrait: "joseph", pitch: 175, wave: "sawtooth",
          lines: ["Джотаро! Почему ты сидишь в этой клетке?! Выходи немедленно — это не проклятие, а твой Стенд!"],
          choices: [
            { label: "«Меня преследует злой дух. Отойдите от решётки.»", hint: "Путь Спокойствия · +18 заряда Стенда на старте", route: "calm", startMeter: 18, reply: [{ speaker: "Джозеф Джостар", portrait: "joseph", pitch: 175, wave: "sawtooth", lines: ["Хо-хо! Этот «дух» — воплощение твоей боевой энергии! Присмотрись к нему!"] }] },
            { label: "«Заткнись, старик. Мне здесь спокойнее.»", hint: "Путь Ярости · +2 к урону в бою", route: "bold", bonusDamage: 2, reply: [{ speaker: "Джозеф Джостар", portrait: "joseph", pitch: 175, wave: "sawtooth", lines: ["Вот упрямец! Точь-в-точь как я в молодости! Абдул, придётся показать ему силой!"] }] },
            { label: "«Я не хочу никому причинить вред.»", hint: "Путь Сердца · +15 HP на бой", route: "mercy", bonusHp: 15, reply: [{ speaker: "Джозеф Джостар", portrait: "joseph", pitch: 175, wave: "sawtooth", lines: ["Ты хороший парень, Джотаро. Но прятаться в камере — не выход!"] }] },
          ],
        },
        {
          speaker: "Холли Куджо", role: "Вопрос 2 / 3 · Мама", portrait: "holly", pitch: 265, wave: "sine",
          lines: ["Милый, пожалуйста, пойдём домой... Почему ты смотришь на всех так сердито?"],
          choices: [
            { label: "«Не бойся, мама. Я сам разберусь.»", hint: "Путь Сердца · +15 HP на бой", route: "mercy", bonusHp: 15, reply: [{ speaker: "Холли Куджо", portrait: "holly", pitch: 265, wave: "sine", lines: ["Спасибо, милый... Я всегда знала, что у тебя доброе сердце!"] }] },
            { label: "«Ты слишком добрая, мама. Не подходи близко.»", hint: "Путь Ярости · +2 к урону в бою", route: "bold", bonusDamage: 2, reply: [{ speaker: "Холли Куджо", portrait: "holly", pitch: 265, wave: "sine", lines: ["Ой, ну что ты! Послушай дедушку и мистера Абдула!"] }] },
            { label: "«Я выйду, как только пойму, что это за сила.»", hint: "Путь Разума · +16 заряда Стенда", route: "calm", startMeter: 16, reply: [{ speaker: "Холли Куджо", portrait: "holly", pitch: 265, wave: "sine", lines: ["Хорошо, Джотаро... Я буду ждать снаружи!"] }] },
          ],
        },
        {
          speaker: "Мухаммед Абдул", role: "Вопрос 3 / 3 · Испытание", portrait: "avdol", pitch: 150, wave: "triangle",
          lines: ["Если ты не выйдешь добровольно, моё пламя Magician's Red вытащит тебя из камеры! Ты готов сражаться?"],
          choices: [
            { label: "«Ярэ ярэ дазэ... Покажи свой огонь.»", hint: "Каноничный вызов · +2 к урону и старт боя с Абдулом", route: "bold", bonusDamage: 2, reply: [{ speaker: "Мухаммед Абдул", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Смелые слова! Magician's Red — выходи! Вытащим его из камеры!"] }] },
            { label: "«Испытай моего «злого духа», если не боишься.»", hint: "+20 заряда Стенда и старт боя с Абдулом", route: "calm", startMeter: 20, reply: [{ speaker: "Мухаммед Абдул", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Именно этого я и ждал! Покажи истинную мощь своего Стенда!"] }] },
            { label: "«Я не проиграю в собственной камере.»", hint: "+20 HP и старт боя с Абдулом", route: "mercy", bonusHp: 20, reply: [{ speaker: "Мухаммед Абдул", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Принимаю вызов! Клянусь честью, я выведу тебя наружу!"] }] },
          ],
        },
      ],
      preBattle: [{ speaker: "Мухаммед Абдул", role: "Magician's Red", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Камера превращается в арену пламени! ПОРА СРАЖАТЬСЯ!"] }],
      outro: {
        win: ["* Пламя Magician's Red рассыпается искрами! Star Platinum впервые проявляет полную мощь!", "* Награда: +120 ★ (трать монеты у кровати в личной комнате!).", "* Впереди — Серия 2: «Кто станет судьёй?!»"],
        lose: ["* Абдул остановил удар в последний миг, видя, что твой Стенд ещё не привык к бою.", "* Попробуй ещё раз — помни про блок [S] и спецудар [L/C]!"],
      },
    },
    {
      id: "ep2", num: 2, title: "Кто станет судьёй?!", subtitle: "Огонь в камере",
      arena: "fire_cell", enemyId: "avdol", enemyHp: 108, enemyName: "Мухаммед Абдул · Полная мощь", coinReward: 150,
      playerSpawn: { x: 256, y: 134, facing: "down" },
      sceneChars: [
        { id: "sc_joseph", spriteKey: "joseph", name: "Джозеф", x: 204, y: 214, facing: "up" },
        { id: "sc_avdol", spriteKey: "avdol", name: "Абдул", x: 300, y: 214, facing: "up" },
      ],
      intro: [{ speaker: "Мухаммед Абдул", role: "Серия 2 · Пылающая камера", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Огонь Crossfire Hurricane заполняет камеру! Ты остановишь его или выйдешь наружу?!"] }],
      questions: [
        {
          speaker: "Джозеф Джостар", role: "Вопрос 1 / 2 · Выбор тактики", portrait: "joseph", pitch: 175, wave: "sawtooth",
          lines: ["Его пламя плавит железо! Как поступишь, Джотаро?!"],
          choices: [
            { label: "«Прорву стену огня кулаками!»", hint: "+4 к урону", route: "bold", bonusDamage: 4, reply: [{ speaker: "Джотаро Куджо", portrait: "jotaro", pitch: 135, wave: "square", lines: ["Star Platinum покажет, кто здесь судья!"] }] },
            { label: "«Заблокирую волну [S] и контратакую!»", hint: "+35 заряда Стенда", route: "calm", startMeter: 35, reply: [{ speaker: "Джотаро Куджо", portrait: "jotaro", pitch: 135, wave: "square", lines: ["Нужен всего один точный момент."] }] },
            { label: "«Отведу жар от деда и разнесу решётку!»", hint: "+25 HP", route: "mercy", bonusHp: 25, reply: [{ speaker: "Джотаро Куджо", portrait: "jotaro", pitch: 135, wave: "square", lines: ["Отойди дальше, старик."] }] },
          ],
        },
        {
          speaker: "Мухаммед Абдул", role: "Вопрос 2 / 2 · Решимость", portrait: "avdol", pitch: 150, wave: "triangle",
          lines: ["Каким будет имя Стенда, который осмелился бросить вызов огню?!"],
          choices: [
            { label: "«Звёздная Платина — Star Platinum!»", hint: "+2 к урону и +20 заряда", route: "bold", bonusDamage: 2, startMeter: 20, reply: [{ speaker: "Мухаммед Абдул", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Magnificent! Идеальное имя! В БОЙ!"] }] },
            { label: "«Узнаешь, когда поймаешь мой удар!»", hint: "+20 HP", route: "mercy", bonusHp: 20, reply: [{ speaker: "Мухаммед Абдул", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Тогда докажи это в пламени!"] }] },
          ],
        },
      ],
      preBattle: [{ speaker: "Рассказчик", role: "Канон Part 3", portrait: "door_story", pitch: 175, wave: "triangle", lines: ["* Абдул признаёт пробуждение Star Platinum — решающая схватка в камере!"] }],
      outro: {
        win: ["* Стальные решётки разнесены в щепки — Джотаро выходит на свободу с именем «Star Platinum»!", "* Награда: +150 ★. Дальше по аниме — Серия 3: Нориаки Какёин в школьном дворе!"],
        lose: ["* Пламя Magician's Red оказалось жарче. Используй блок [S] и прыжок [W]!"],
      },
    },
    {
      id: "ep3", num: 3, title: "Проклятие Дио", subtitle: "Школьный двор",
      arena: "courtyard", enemyId: "kakyoin", enemyHp: 112, enemyName: "Нориаки Какёин · Hierophant Green", coinReward: 180,
      playerSpawn: { x: 188, y: 208, facing: "right" },
      sceneChars: [{ id: "sc_kakyoin", spriteKey: "kakyoin", name: "Какёин", x: 326, y: 208, facing: "left" }],
      intro: [{ speaker: "Нориаки Какёин", role: "Серия 3 · Под влиянием DIO", portrait: "kakyoin", pitch: 210, wave: "sine", lines: ["Лорд DIO приказал уничтожить линию Джостаров... Готовься к Изумрудному Всплеску!"] }],
      questions: [
        {
          speaker: "Джотаро Куджо", role: "Вопрос 1 / 2 · Нарост на лбу", portrait: "jotaro", pitch: 135, wave: "square",
          lines: ["* На лбу Какёина пульсирует странный росток плоти... Что скажешь ему?"],
          choices: [
            { label: "«Ты не сам по себе — я вытащу эту дрянь!»", hint: "Путь Дружбы · +30 HP", route: "mercy", bonusHp: 30, reply: [{ speaker: "Нориаки Какёин", portrait: "kakyoin", pitch: 210, wave: "sine", lines: ["Что?.. Нет, я верен лорду DIO!"] }] },
            { label: "«Сначала вырублю, потом разберёмся!»", hint: "Путь Ярости · +4 к урону", route: "bold", bonusDamage: 4, reply: [{ speaker: "Нориаки Какёин", portrait: "kakyoin", pitch: 210, wave: "sine", lines: ["Попробуй пробить мой барьер изумрудов!"] }] },
            { label: "«Никто не уклоняется от Изумрудного Всплеска? Проверим.»", hint: "Путь Разума · +35 заряда Стенда", route: "calm", startMeter: 35, reply: [{ speaker: "Нориаки Какёин", portrait: "kakyoin", pitch: 210, wave: "sine", lines: ["Невозможная дерзость! Увидим!"] }] },
          ],
        },
        {
          speaker: "Нориаки Какёин", role: "Вопрос 2 / 2 · Финал спора", portrait: "kakyoin", pitch: 210, wave: "sine",
          lines: ["Кто здесь настоящий злодей — решает только победитель! Ты веришь в судьбу?"],
          choices: [
            { label: "«Судьёй здесь будет мой Стенд!»", hint: "+2 к урону", route: "bold", bonusDamage: 2, reply: [{ speaker: "Нориаки Какёин", portrait: "kakyoin", pitch: 210, wave: "sine", lines: ["Тогда прими Emerald Splash!"] }] },
            { label: "«Я спасу тебя от DIO.»", hint: "+15 HP", route: "mercy", bonusHp: 15, reply: [{ speaker: "Нориаки Какёин", portrait: "kakyoin", pitch: 210, wave: "sine", lines: ["...Хватит слов! Защищайся!"] }] },
          ],
        },
      ],
      preBattle: [],
      outro: {
        win: ["* Росток плоти удалён! Какёин приходит в себя и присоединяется к походу в Каир!", "* Награда: +180 ★. Дальше — Серия 4: Tower of Gray на ночном рейсе!"],
        lose: ["* Изумрудный Всплеск оказался плотнее. Перепрыгивай снаряды на [W]!"],
      },
    },
    {
      id: "ep4", num: 4, title: "Серая Башня", subtitle: "Ночной рейс в Каир",
      arena: "plane", enemyId: "tower_boss", enemyHp: 120, enemyName: "Tower of Gray", coinReward: 210,
      playerSpawn: { x: 256, y: 204, facing: "up" },
      sceneChars: [
        { id: "sc_joseph", spriteKey: "joseph", name: "Джозеф", x: 186, y: 156, facing: "right" },
        { id: "sc_avdol", spriteKey: "avdol", name: "Абдул", x: 326, y: 156, facing: "left" },
        { id: "sc_kakyoin", spriteKey: "kakyoin", name: "Какёин", x: 256, y: 132, facing: "down" },
      ],
      intro: [{ speaker: "Рассказчик", role: "Серия 4 · Самолёт", portrait: "door_story", pitch: 175, wave: "triangle", lines: ["* В салоне ночного рейса в Каир раздаётся жуткое жужжание! Tower of Gray быстрее пули!"] }],
      questions: [{
        speaker: "Нориаки Какёин", role: "Вопрос 1 / 2 · План перехвата", portrait: "kakyoin", pitch: 210, wave: "sine",
        lines: ["Огонь Абдула разнесёт обшивку самолёта! Как поймаем этого жука?"],
        choices: [
          { label: "«Заманим его в ловушку изумрудами!»", hint: "+45 заряда Стенда на старте", route: "calm", startMeter: 45, reply: [{ speaker: "Нориаки Какёин", portrait: "kakyoin", pitch: 210, wave: "sine", lines: ["Отлично, я прикрою — бей!"] }] },
          { label: "«Перехвачу на скорости Star Platinum!»", hint: "+5 к урону", route: "bold", bonusDamage: 5, reply: [{ speaker: "Джозеф Джостар", portrait: "joseph", pitch: 175, wave: "sawtooth", lines: ["Осторожно, парень, не пробей иллюминатор!"] }] },
          { label: "«Защитим пассажиров и зажмём в проходе!»", hint: "+25 HP", route: "mercy", bonusHp: 25, reply: [{ speaker: "Мухаммед Абдул", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Благородный выбор! Он летит сюда!"] }] },
        ],
      }],
      preBattle: [{ speaker: "Tower of Gray", role: "Враг DIO", portrait: "tower_boss", pitch: 280, wave: "sawtooth", lines: ["Вжжжж... Я проткну вас быстрее, чем вы моргнёте!"] }],
      outro: {
        win: ["* Tower of Gray разгромлен! Самолёт идёт на экстренную посадку в Гонконге!", "* Награда: +210 ★. Впереди — Серия 5: Польнарефф и Silver Chariot!"],
        lose: ["* Tower of Gray слишком быстр — встречай его блоком [S] и бей тяжелым [K/X]!"],
      },
    },
    {
      id: "ep5", num: 5, title: "Серебряная Колесница", subtitle: "Огненная терраса Гонконга",
      arena: "terrace", enemyId: "polnareff", enemyHp: 132, enemyName: "Польнарефф · Silver Chariot", coinReward: 260,
      playerSpawn: { x: 184, y: 208, facing: "right" },
      sceneChars: [
        { id: "sc_avdol", spriteKey: "avdol", name: "Абдул", x: 136, y: 208, facing: "right" },
        { id: "sc_polnareff", spriteKey: "polnareff", name: "Польнарефф", x: 330, y: 208, facing: "left" },
      ],
      intro: [{ speaker: "Ж. П. Польнарефф", role: "Серия 5 · Silver Chariot", portrait: "polnareff", pitch: 225, wave: "square", lines: ["Бонжур, месье! Мой Silver Chariot жаждет благородной дуэли на этой террасе!"] }],
      questions: [{
        speaker: "Ж. П. Польнарефф", role: "Вопрос 1 / 2 · Условия дуэли", portrait: "polnareff", pitch: 225, wave: "square",
        lines: ["Вы готовы сражаться честно, лицом к лицу с самой быстрой рапирой Франции?"],
        choices: [
          { label: "«Честная дуэль. Без грязных трюков.»", hint: "+25 HP и +30 заряда Стенда", route: "mercy", bonusHp: 25, startMeter: 30, reply: [{ speaker: "Ж. П. Польнарефф", portrait: "polnareff", pitch: 225, wave: "square", lines: ["Браво! Вот дух настоящего рыцаря!"] }] },
          { label: "«Причёска забавная, француз. Защищайся!»", hint: "+6 к урону (провокация)", route: "bold", bonusDamage: 6, reply: [{ speaker: "Ж. П. Польнарефф", portrait: "polnareff", pitch: 225, wave: "square", lines: ["Ох, дерзкий! За это получишь шквал выпадов!"] }] },
          { label: "«Выйду сам — Абдул прикроет с фланга.»", hint: "+40 заряда Стенда", route: "calm", startMeter: 40, reply: [{ speaker: "Мухаммед Абдул", portrait: "avdol", pitch: 150, wave: "triangle", lines: ["Надеюсь на тебя! Берегись скорости клинка!"] }] },
        ],
      }],
      preBattle: [],
      outro: {
        win: ["* Росток плоти снят — Польнарефф клянётся идти вместе до самого Каира!", "* Награда: +260 ★. Первые 5 серий Части 3 полностью пройдены!"],
        lose: ["* Рапира Silver Chariot прорвала оборону. Используй прыжок [W], ульт [U/B] и прокачку у кровати!"],
      },
    },
  ];

  window.BW.Story = {
    EPISODES,
    getEpisodeById: (id) => EPISODES.find((e) => e.id === id) || EPISODES[0],
    getNextEpisode: (id) => {
      const idx = EPISODES.findIndex((e) => e.id === id);
      return idx >= 0 && idx + 1 < EPISODES.length ? EPISODES[idx + 1] : null;
    },
  };
})();