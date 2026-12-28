(function () {
  "use strict";
  window.BW=window.BW||{};
  const EPISODES=[
    {id:"ep1",num:1,title:"Человек, одержимый злым духом",subtitle:"Токийская тюрьма",arena:"jail",enemyId:"avdol",enemyHp:78,enemyName:"Мухаммед Абдул (испытание)",intro:[
      {speaker:"Рассказчик",role:"Серия 1 · Камера",portrait:"door_story",pitch:185,wave:"triangle",lines:["* Токио. 1987 год. Полумрак полицейской камеры.","* Джотаро Куджо заперся добровольно: он уверяет, что его преследует «злой дух»."]},
      {speaker:"Джозеф Джостар",role:"Дед",portrait:"joseph",pitch:175,wave:"sawtooth",lines:["Джотаро! Выходи из этой клетки! То, что ты видишь — не проклятие, а твой собственный Стенд!"]},
      {speaker:"Холли Куджо",role:"Мама",portrait:"holly",pitch:265,wave:"sine",lines:["Пожалуйста, милый, послушай дедушку... Я так за тебя переживаю!"]}
    ],branch:{speaker:"Выбор судьбы",role:"Развилка · Серия 1",portrait:"jotaro",pitch:135,wave:"square",lines:["* Как Джотаро ответит на слова Джозефа и Абдула?"],choices:[
      {label:"Дерзко испытать «духа» (Путь Ярости)",hint:"Флаг: +Решимость · жёсткий бой против Абдула (+2 к урону)",route:"bold",reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Ярэ ярэ дазэ... Если вы так уверены — покажите, на что способен этот ваш огонь."]}],bonusDamage:2},
      {label:"Спокойно выслушать и проверить себя (Путь Разума)",hint:"Флаг: +Спокойствие · +30 заряда Стенда на старте боя",route:"calm",reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["...Хорошо. Вытащите меня, если докажете, что я не схожу с ума."]}],startMeter:30},
      {label:"Защитить маму от лишнего волнения (Путь Сердца)",hint:"Флаг: +Милосердие · +20 HP на бой",route:"mercy",reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Эй, старик... не пугай маму. Давай решим всё прямо сейчас."]}],bonusHp:20}
    ]},outro:{win:["* Ты одолел испытание Абдула и впервые осознал силу Star Platinum!","* Путь открыт — пора выйти из тюремной камеры."],lose:["* Абдул остановил поединок, видя, что дух Джотаро ещё бунтует. Попробуй снова!"]}},
    {id:"ep2",num:2,title:"Кто станет судьёй?!",subtitle:"Огонь в камере",arena:"fire_cell",enemyId:"avdol",enemyHp:100,enemyName:"Мухаммед Абдул · Magician's Red",intro:[
      {speaker:"Мухаммед Абдул",role:"Magician's Red",portrait:"avdol",pitch:150,wave:"triangle",lines:["Если не хочешь выйти добром — моё пламя заставит тебя показать истинный лик Стенда!"]},
      {speaker:"Джозеф Джостар",role:"Свидетель",portrait:"joseph",pitch:175,wave:"sawtooth",lines:["Осторожно, Джотаро! Его Crossfire Hurricane плавит даже стальные решётки!"]}
    ],branch:{speaker:"Выбор судьбы",role:"Развилка · Серия 2",portrait:"jotaro",pitch:135,wave:"square",lines:["* Стена пламени надвигается на камеру. Твой план?"],choices:[
      {label:"Прорвать огонь напролом!",hint:"+4 к силе атаки в этом бою",route:"bold",bonusDamage:4,reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Сейчас Star Platinum покажет, кто здесь настоящий судья!"]}]},
      {label:"Выждать момент в блоке (S) и ударить",hint:"+35 заряда Стенда на старте",route:"calm",startMeter:35,reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Нужно лишь дождаться, пока он раскроется."]}]}
    ]},outro:{win:["* Джотаро схватил пулю вплотную — и Абдул признал победу!","* «Он быстрый, точный и невероятно сильный... имя ему — Star Platinum!»"],lose:["* Жар Magician's Red оказался слишком силён. Не забывай про блок (S) и прыжок (W)!"]}},
    {id:"ep3",num:3,title:"Проклятие Дио",subtitle:"Школьный двор",arena:"courtyard",enemyId:"kakyoin",enemyHp:108,enemyName:"Нориаки Какёин · Hierophant Green",intro:[
      {speaker:"Рассказчик",role:"Серия 3 · Токио",portrait:"door_story",pitch:185,wave:"triangle",lines:["* На следующий день загадочный ученик нападает в школьном дворе.","* В его глазах — холодное отражение чужой воли."]},
      {speaker:"Нориаки Какёин",role:"Под влиянием DIO",portrait:"kakyoin",pitch:210,wave:"sine",lines:["Никто не смеет стоять на пути лорда DIO... Изумрудный Всплеск решит всё!"]}
    ],branch:{speaker:"Выбор судьбы",role:"Развилка · Серия 3",portrait:"jotaro",pitch:135,wave:"square",lines:["* Ты замечаешь странный пульсирующий нарост на лбу Какёина..."],choices:[
      {label:"Спасти его и вытащить росток плоти (Милосердие)",hint:"Путь Дружбы · +30 HP",route:"mercy",bonusHp:30,reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Он не сам по себе... Я вытащу эту дрянь силой Star Platinum!"]}]},
      {label:"Обезвредить жёсткой серией ударов (Ярость)",hint:"Путь Силы · +3 к урону",route:"bold",bonusDamage:3,reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Сначала вырублю, а потом будем разбираться!"]}]}
    ]},outro:{win:["* Росток плоти удалён! Какёин приходит в себя и клянётся помочь спасти Холли.","* Проклятие DIO раскрыто — у отряда всего 50 дней!"],lose:["* Изумрудный Всплеск прижал тебя к стене. Попробуй перепрыгивать снаряды (W)!"]}},
    {id:"ep4",num:4,title:"Серая Башня",subtitle:"Ночной рейс в Каир",arena:"plane",enemyId:"tower_boss",enemyHp:112,enemyName:"Tower of Gray",intro:[
      {speaker:"Рассказчик",role:"Серия 4 · Самолёт",portrait:"door_story",pitch:185,wave:"triangle",lines:["* По пути в Египет в салоне самолёта раздаётся леденящее жужжание.","* Tower of Gray движется быстрее пули!"]},
      {speaker:"Нориаки Какёин",role:"Соратник",portrait:"kakyoin",pitch:210,wave:"sine",lines:["Джотаро, доверься чутью! Если мы промахнёмся, он разнесёт весь салон!"]}
    ],branch:{speaker:"Выбор судьбы",role:"Развилка · Серия 4",portrait:"jotaro",pitch:135,wave:"square",lines:["* Как вы поймаете самого быстрого жука?"],choices:[
      {label:"Тактика Какёина — заманить в ловушку",hint:"+50 заряда Стенда на старте",route:"calm",startMeter:50,reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Логично. Какёин, прикрывай — я добью!"]}]},
      {label:"Рывок наперерез",hint:"+5 к урону в этом бою",route:"bold",bonusDamage:5,reply:[{speaker:"Джотаро Куджо",portrait:"jotaro",lines:["Некогда тянуть. ОРА!"]}]}
    ]},outro:{win:["* Tower of Gray повержен! Но двигатели повреждены — впереди экстренная посадка в Гонконге!"],lose:["* Слишком быстрая атака! Попробуй вовремя ставить блок (S) и отвечать спецударом (L)."]}},
    {id:"ep5",num:5,title:"Серебряная Колесница",subtitle:"Огненная терраса Гонконга",arena:"terrace",enemyId:"polnareff",enemyHp:122,enemyName:"Польнарефф · Silver Chariot",intro:[
      {speaker:"Ж. П. Польнарефф",role:"Silver Chariot",portrait:"polnareff",pitch:225,wave:"square",lines:["Браво, друзья! Но дальше вы не пройдёте — клинок Silver Chariot жаждет честной дуэли!"]},
      {speaker:"Мухаммед Абдул",role:"Соратник",portrait:"avdol",pitch:150,wave:"triangle",lines:["Я возьму этот бой на себя... но выбор за тобой, боец!"]}
    ],branch:{speaker:"Выбор судьбы",role:"Финальная развилка · Серия 5",portrait:"jotaro",pitch:135,wave:"square",lines:["* Перед решающей схваткой первых пяти серий — какой настрой выберешь?"],choices:[
      {label:"Честная дуэль со взаимным уважением",hint:"+25 HP и +30 заряда Стенда",route:"mercy",bonusHp:25,startMeter:30,reply:[{speaker:"Ж. П. Польнарефф",portrait:"polnareff",lines:["Вот это дух рыцаря! Покажем же лучшее фехтование!"]}]},
      {label:"Провокация в духе Джозефа!",hint:"+6 к урону — жёсткий напор",route:"bold",bonusDamage:6,reply:[{speaker:"Ж. П. Польнарефф",portrait:"polnareff",lines:["Ах ты дерзкий! За это получишь шквал выпадов!"]}]}
    ]},outro:{win:["* Silver Chariot побеждён, а росток плоти снят! Польнарефф присоединяется к отряду!","* Первые 5 серий Части 3 пройдены! Спасибо за игру в BIZARRE WORLD!"],lose:["* Рапира Silver Chariot оказалась быстрее. Выучи тайминг прыжка и суперприёма (U/B)!"]}}
  ];
  window.BW.Story={EPISODES,getEpisodeById:id=>EPISODES.find(e=>e.id===id)||EPISODES[0]};
})();