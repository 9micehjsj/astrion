export const ENEMIES = {
  training_dummy: { id:"training_dummy", name:"Спарринг-ученик", actor:"trainer", stand:"star_platinum", isBoss:false, hp:145, atkDmg:9, heavyDmg:15, aiAggro:0.45, xp:45, sp:0, mastery:12, arena:"dojo" },
  training_hard: { id:"training_hard", name:"Ученик (Мастер)", actor:"trainer", stand:"star_platinum", isBoss:false, hp:190, atkDmg:12, heavyDmg:19, aiAggro:0.72, xp:75, sp:0, mastery:20, arena:"dojo" },
  avdol_test: { id:"avdol_test", name:"Мохаммед Абдул", actor:"avdol", stand:"magicians_red", projectile:"fire", isBoss:false, hp:210, atkDmg:13, heavyDmg:21, aiAggro:0.65, xp:115, sp:1, mastery:28, arena:"cell" },
  kakyoin_boss: { id:"kakyoin_boss", name:"Нориаки Какёин", actor:"kakyoin", stand:"hierophant_green", projectile:"emerald", isBoss:true, hp:315, atkDmg:15, heavyDmg:24, aiAggro:0.78, xp:220, sp:2, mastery:48, arena:"courtyard" },
};

export const WorldData = {
  maps: {
    lobby: {
      id: "lobby", name: "ГЛАВНОЕ ЛОББИ", music: "lobby", floor: "lobbyFloor", cols: 26, rows: 17,
      lights: [
        { x: 416, y: 272, r: 160, color: "rgba(245,185,66,0.24)" },
        { x: 168, y: 110, r: 105, color: "rgba(232,122,36,0.18)" },
        { x: 416, y: 105, r: 115, color: "rgba(245,185,66,0.24)" },
        { x: 664, y: 110, r: 105, color: "rgba(232,122,36,0.18)" },
      ],
      rugs: [{ x: 248, y: 168, w: 336, h: 204, c1: "#8f2a1d", c2: "#f5b942" }],
      doors: [
        { id:"door_room", x:144, y:48, w:48, h:36, label:"Личная комната", target:"personal_room", tx:256, ty:320 },
        { id:"door_story", x:392, y:48, w:48, h:36, label:"Сюжет: Part 3 (Токио)", target:"story_cell", tx:144, ty:340 },
        { id:"door_train", x:640, y:48, w:48, h:36, label:"Тренировочный зал", target:"training_room", tx:288, ty:310 },
      ],
      props: [
        { type:"fountain", x:368, y:224, w:96, h:80, solid:true },
        { type:"sofa", x:136, y:228, w:68, h:40, solid:true }, { type:"sofa", x:628, y:228, w:68, h:40, solid:true },
        { type:"table", x:148, y:292, w:44, h:32, solid:true }, { type:"table", x:640, y:292, w:44, h:32, solid:true },
        { type:"plant", x:72, y:80, w:32, h:36, solid:true }, { type:"plant", x:728, y:80, w:32, h:36, solid:true },
        { type:"plant", x:72, y:436, w:32, h:36, solid:true }, { type:"plant", x:728, y:436, w:32, h:36, solid:true },
      ],
      npcs: [
        { id:"npc_joseph", actor:"joseph", name:"Джозеф Джостар", role:"Фонд Спидвагона", x:304, y:186, dlg:"joseph_lobby" },
        { id:"npc_arena", actor:"trainer", name:"Мастер Кай", role:"Инструктор дуэлей", x:528, y:186, dlg:"kai_lobby" },
      ]
    },

    personal_room: {
      id: "personal_room", name: "ЛИЧНАЯ КОМНАТА", music: "lobby", floor: "roomFloor", cols: 16, rows: 13,
      lights: [{ x:130, y:140, r:125, color:"rgba(245,185,66,0.24)" }, { x:380, y:140, r:115, color:"rgba(232,122,36,0.18)" }],
      rugs: [{ x:152, y:168, w:208, h:132, c1:"#9c4414", c2:"#f5b942" }],
      doors: [{ id:"door_back_lobby", x:232, y:368, w:48, h:24, label:"Выйти в Лобби", target:"lobby", tx:168, ty:120 }],
      props: [
        { type:"bed", x:84, y:92, w:68, h:88, solid:true, interact:"bed", label:"Кровать (Сон и Навыки)" },
        { type:"wardrobe", x:350, y:84, w:68, h:56, solid:true, interact:"wardrobe", label:"Гардероб и Стенд" },
        { type:"desk", x:222, y:92, w:68, h:40, solid:true, interact:"journal", label:"Журнал Судьбы" },
        { type:"plant", x:430, y:92, w:32, h:36, solid:true },
      ],
      npcs: []
    },

    training_room: {
      id: "training_room", name: "ТРЕНИРОВОЧНЫЙ ЗАЛ", music: "story", floor: "dojoFloor", cols: 18, rows: 13,
      lights: [{ x:288, y:190, r:175, color:"rgba(245,185,66,0.24)" }],
      rugs: [{ x:160, y:128, w:256, h:144, c1:"#7d2c1b", c2:"#f5b942" }],
      doors: [{ id:"door_train_lobby", x:264, y:368, w:48, h:24, label:"Вернуться в Лобби", target:"lobby", tx:664, ty:120 }],
      props: [{ type:"plant", x:64, y:84, w:32, h:36, solid:true }, { type:"plant", x:480, y:84, w:32, h:36, solid:true }],
      npcs: [{ id:"npc_sparring", actor:"trainer", name:"Спарринг-ученик", role:"Тренировка", x:288, y:168, dlg:"training_duel" }]
    },

    story_cell: {
      id: "story_cell", name: "PART 3: УЧАСТОК ТОКИО (ИЗОЛЯТОР)", music: "story", floor: "cellFloor", cols: 22, rows: 14,
      lights: [{ x:160, y:180, r:140, color:"rgba(232,122,36,0.22)" }, { x:420, y:210, r:150, color:"rgba(245,185,66,0.22)" }],
      rugs: [],
      doors: [
        { id:"door_cell_lobby", x:120, y:400, w:48, h:24, label:"Назад в Лобби", target:"lobby", tx:416, ty:120 },
        { id:"door_to_courtyard", x:660, y:192, w:28, h:64, label:"Во двор школы Токио →", target:"story_courtyard", tx:76, ty:232, reqFlag:"avdolPassed" },
      ],
      props: [
        { type:"bars", x:76, y:96, w:64, h:44, solid:true }, { type:"bars", x:140, y:96, w:64, h:44, solid:true },
        { type:"table", x:112, y:164, w:44, h:32, solid:true },
        { type:"chest", id:"cell_chest", x:560, y:92, w:36, h:32, solid:true, interact:"cell_chest", label:"Вещевой ящик участка" },
      ],
      npcs: [
        { id:"npc_joseph_cell", actor:"joseph", name:"Джозеф Джостар", role:"Дед Джотаро", x:264, y:176, dlg:"joseph_cell" },
        { id:"npc_avdol", actor:"avdol", name:"Мохаммед Абдул", role:"Предсказатель из Каира", x:410, y:216, dlg:"avdol_cell", enemyId:"avdol_test" },
      ]
    },

    story_courtyard: {
      id: "story_courtyard", name: "PART 3: ШКОЛЬНЫЙ ДВОР НА ЗАКАТЕ", music: "story", floor: "stoneFloor", cols: 24, rows: 15, sakura: true,
      lights: [{ x:160, y:220, r:140, color:"rgba(232,122,36,0.26)" }, { x:480, y:200, r:160, color:"rgba(245,185,66,0.25)" }],
      rugs: [],
      doors: [
        { id:"door_back_cell", x:24, y:200, w:28, h:64, label:"← В участок Токио", target:"story_cell", tx:616, ty:224 },
        { id:"door_to_mansion", x:360, y:48, w:48, h:36, label:"В Особняк Куджо ↑", target:"story_mansion", tx:320, ty:340, reqFlag:"kakyoinCleared" },
      ],
      props: [
        { type:"brazier", x:140, y:196, w:32, h:36, solid:true, interact:"heal_save", label:"Каменный фонарь (Лечение)" },
        { type:"plant", x:220, y:92, w:32, h:36, solid:true }, { type:"plant", x:520, y:92, w:32, h:36, solid:true },
        { type:"table", x:584, y:320, w:44, h:32, solid:true },
      ],
      npcs: [
        { id:"npc_kakyoin", actor:"kakyoin", name:"Нориаки Какёин", role:"Переведённый ученик", x:448, y:214, dlg:"kakyoin_courtyard", enemyId:"kakyoin_boss" },
      ]
    },

    story_mansion: {
      id: "story_mansion", name: "PART 3: ОСОБНЯК КУДЖО (СБОРЫ)", music: "lobby", floor: "lobbyFloor", cols: 20, rows: 13,
      lights: [{ x:320, y:180, r:190, color:"rgba(245,185,66,0.28)" }],
      rugs: [{ x:176, y:128, w:288, h:160, c1:"#8f2a1d", c2:"#f5b942" }],
      doors: [
        { id:"door_mansion_back", x:296, y:368, w:48, h:24, label:"Во двор школы", target:"story_courtyard", tx:384, ty:112 },
        { id:"door_mansion_lobby", x:564, y:184, w:28, h:64, label:"Вернуться в Лобби →", target:"lobby", tx:416, ty:120 },
      ],
      props: [
        { type:"sofa", x:112, y:136, w:68, h:40, solid:true },
        { type:"table", x:296, y:184, w:44, h:32, solid:true },
        { type:"chest", id:"mansion_chest", x:476, y:92, w:36, h:32, solid:true, interact:"mansion_chest", label:"Ларец семьи Куджо" },
      ],
      npcs: [
        { id:"npc_joseph_man", actor:"joseph", name:"Джозеф Джостар", role:"Старший крестоносец", x:220, y:156, dlg:"joseph_mansion" },
        { id:"npc_kakyoin_ally", actor:"kakyoin", name:"Нориаки Какёин", role:"Союзник", x:412, y:156, dlg:"kakyoin_ally" },
      ]
    }
  }
};
