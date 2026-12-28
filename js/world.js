export const ENEMIES = {
  training_dummy: { id:"training_dummy", name:"Алый Ученик", actor:"trainer", isBoss:false, hp:140, atkDmg:9, heavyDmg:15, aiAggro:0.45, xp:45, sp:0, mastery:12, arena:"dojo" },
  training_hard: { id:"training_hard", name:"Ученик (Мастер)", actor:"trainer", isBoss:false, hp:185, atkDmg:12, heavyDmg:19, aiAggro:0.72, xp:75, sp:0, mastery:20, arena:"dojo" },
  syndicate_brawler: { id:"syndicate_brawler", name:"Боец «Алый Коготь»", actor:"brawler", isBoss:false, hp:195, atkDmg:12, heavyDmg:20, aiAggro:0.62, xp:100, sp:1, mastery:25, arena:"alley" },
  boss_wayne: { id:"boss_wayne", name:"Вэйн «Железный Скорпион»", actor:"boss", isBoss:true, hp:310, atkDmg:15, heavyDmg:25, aiAggro:0.80, xp:200, sp:2, mastery:45, arena:"rooftop" },
};

export const WorldData = {
  maps: {
    lobby: {
      id: "lobby", name: "ГЛАВНОЕ ЛОББИ", music: "lobby", floor: "lobbyFloor", cols: 26, rows: 17,
      lights: [{ x:416,y:272,r:150,color:"rgba(245,185,66,0.22)" }, { x:416,y:100,r:105,color:"rgba(245,185,66,0.24)" }],
      rugs: [{ x:256, y:176, w:320, h:192, c1:"#8f2a1d", c2:"#e87a24" }],
      doors: [
        { id:"door_room", x:144, y:48, w:48, h:36, label:"Личная комната", target:"personal_room", tx:256, ty:320 },
        { id:"door_story", x:392, y:48, w:48, h:36, label:"Сюжет: Part 3", target:"story_courtyard", tx:160, ty:380 },
        { id:"door_train", x:640, y:48, w:48, h:36, label:"Тренировочный зал", target:"training_room", tx:288, ty:310 },
      ],
      props: [
        { type:"fountain", x:368, y:224, w:96, h:80, solid:true },
        { type:"sofa", x:144, y:230, w:64, h:36, solid:true }, { type:"sofa", x:624, y:230, w:64, h:36, solid:true },
        { type:"table", x:160, y:290, w:40, h:28, solid:true }, { type:"table", x:632, y:290, w:40, h:28, solid:true },
        { type:"plant", x:72, y:80, w:28, h:28, solid:true }, { type:"plant", x:732, y:80, w:28, h:28, solid:true },
        { type:"plant", x:72, y:440, w:28, h:28, solid:true }, { type:"plant", x:732, y:440, w:28, h:28, solid:true },
      ],
      npcs: [
        { id:"npc_joseph", actor:"joseph", name:"Стратег Джозеф", role:"Наставник Лобби", x:310, y:184, dlg:"joseph_lobby" },
        { id:"npc_arena", actor:"trainer", name:"Мастер Кай", role:"Инструктор дуэлей", x:520, y:184, dlg:"kai_lobby" },
      ]
    },
    personal_room: {
      id: "personal_room", name: "ЛИЧНАЯ КОМНАТА", music: "lobby", floor: "roomFloor", cols: 16, rows: 13,
      lights: [{ x:140,y:140,r:120,color:"rgba(245,185,66,0.22)" }, { x:380,y:140,r:110,color:"rgba(232,122,36,0.18)" }],
      rugs: [{ x:160, y:160, w:192, h:128, c1:"#9c4414", c2:"#f5b942" }],
      doors: [{ id:"door_back_lobby", x:232, y:368, w:48, h:24, label:"Выйти в Лобби", target:"lobby", tx:168, ty:116 }],
      props: [
        { type:"bed", x:88, y:96, w:64, h:84, solid:true, interact:"bed", label:"Кровать (Навыки и Сон)" },
        { type:"wardrobe", x:352, y:80, w:64, h:54, solid:true, interact:"wardrobe", label:"Гардероб и Стенд" },
        { type:"desk", x:224, y:96, w:64, h:40, solid:true, interact:"journal", label:"Журнал Судьбы" },
        { type:"plant", x:428, y:96, w:28, h:28, solid:true },
      ],
      npcs: []
    },
    training_room: {
      id: "training_room", name: "ТРЕНИРОВОЧНЫЙ ЗАЛ", music: "story", floor: "dojoFloor", cols: 18, rows: 13,
      lights: [{ x:288,y:190,r:170,color:"rgba(245,185,66,0.22)" }],
      rugs: [{ x:160, y:128, w:256, h:144, c1:"#7d2c1b", c2:"#f5b942" }],
      doors: [{ id:"door_train_lobby", x:264, y:368, w:48, h:24, label:"Вернуться в Лобби", target:"lobby", tx:664, ty:116 }],
      props: [{ type:"plant", x:64, y:84, w:28, h:28, solid:true }, { type:"plant", x:484, y:84, w:28, h:28, solid:true }],
      npcs: [{ id:"npc_sparring", actor:"trainer", name:"Алый Ученик", role:"Спарринг-партнёр", x:288, y:168, dlg:"training_duel" }]
    },
    story_courtyard: {
      id: "story_courtyard", name: "PART 3: ПЛОЩАДЬ ФОНАРЕЙ", music: "story", floor: "stoneFloor", cols: 24, rows: 15,
      lights: [{ x:160,y:220,r:130,color:"rgba(232,122,36,0.26)" }, { x:560,y:200,r:130,color:"rgba(245,185,66,0.22)" }],
      rugs: [],
      doors: [
        { id:"door_story_lobby", x:136, y:432, w:48, h:24, label:"Назад в Лобби", target:"lobby", tx:416, ty:116 },
        { id:"door_to_alley", x:720, y:200, w:28, h:64, label:"В переулок Синдиката →", target:"story_alley", tx:80, ty:224 },
      ],
      props: [
        { type:"brazier", x:144, y:196, w:32, h:32, solid:true, interact:"heal_save", label:"Контрольный огонь (Лечение)" },
        { type:"table", x:380, y:130, w:44, h:28, solid:true }, { type:"plant", x:64, y:80, w:28, h:28, solid:true },
        { type:"chest", id:"secret_chest", x:620, y:88, w:32, h:28, solid:true, interact:"secret_chest", label:"Тайник Информатора" },
      ],
      npcs: [
        { id:"npc_kenji", actor:"kenji", name:"Дозорный Кенджи", role:"Страж квартала", x:260, y:170, dlg:"kenji_story" },
        { id:"npc_informant", actor:"informant", name:"Таинственный Информатор", role:"Свидетель", x:510, y:260, dlg:"informant_story" },
      ]
    },
    story_alley: {
      id: "story_alley", name: "PART 3: ПЕРЕУЛОК СИНДИКАТА", music: "story", floor: "stoneFloor", cols: 22, rows: 14,
      lights: [{ x:350,y:210,r:140,color:"rgba(207,61,46,0.22)" }],
      rugs: [],
      doors: [
        { id:"door_alley_back", x:24, y:192, w:28, h:64, label:"← Площадь Фонарей", target:"story_courtyard", tx:676, ty:232 },
        { id:"door_to_rooftop", x:328, y:48, w:48, h:32, label:"На Крышу Склада ↑", target:"story_rooftop", tx:320, ty:380, reqFlag:"alleyCleared" },
      ],
      props: [
        { type:"table", x:180, y:110, w:40, h:28, solid:true }, { type:"table", x:470, y:310, w:40, h:28, solid:true },
        { type:"chest", id:"alley_chest", x:600, y:92, w:32, h:28, solid:true, interact:"alley_chest", label:"Сундук припасов" },
      ],
      npcs: [{ id:"npc_brawler", actor:"brawler", name:"Боец «Алый Коготь»", role:"Агент Синдиката", x:352, y:204, dlg:"alley_brawler", enemyId:"syndicate_brawler" }]
    },
    story_rooftop: {
      id: "story_rooftop", name: "PART 3: КРЫША СКЛАДА (БОСС)", music: "story", floor: "stoneFloor", cols: 20, rows: 14,
      lights: [{ x:320,y:170,r:190,color:"rgba(245,185,66,0.25)" }],
      rugs: [{ x:192, y:128, w:256, h:160, c1:"#6b2318", c2:"#e87a24" }],
      doors: [{ id:"door_roof_back", x:296, y:400, w:48, h:24, label:"Спуститься в переулок", target:"story_alley", tx:352, ty:108 }],
      props: [{ type:"brazier", x:140, y:330, w:32, h:32, solid:true, interact:"heal_save", label:"Фонарь перед боем" }],
      npcs: [{ id:"npc_boss", actor:"boss", name:"Вэйн «Железный Скорпион»", role:"Главарь засады", x:320, y:164, dlg:"boss_wayne", enemyId:"boss_wayne" }]
    }
  }
};