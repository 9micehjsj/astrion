(function () {
  "use strict";

  window.BW = window.BW || {};

  const LOBBY = {
    width: 768,
    height: 512,
    bounds: { minX: 32, maxX: 736, minY: 68, maxY: 446 },
    carpets: [
      { x: 344, y: 64, w: 80, h: 384, style: "runner" },
      { x: 64, y: 158, w: 128, h: 112, style: "lounge" },
      { x: 576, y: 158, w: 128, h: 112, style: "lounge" },
      { x: 320, y: 392, w: 128, h: 52, style: "welcome" },
    ],
    wallPillars: [32, 156, 300, 450, 594, 718],
    wallSconces: [
      { x: 66, y: 20 },
      { x: 328, y: 20 },
      { x: 428, y: 20 },
      { x: 690, y: 20 },
    ],
    wallDecor: [
      { kind: "grandWindow", x: 352, y: 0, w: 64, h: 64 },
      { kind: "sunsetPainting", x: 180, y: 12, w: 48, h: 30 },
      { kind: "bulletinBoard", x: 540, y: 10, w: 48, h: 36 },
    ],
    doors: [
      {
        id: "door_story", variant: "story", label: "СЮЖЕТ", action: "story",
        x: 92, y: 4, w: 56, h: 60, interactX: 120, interactY: 70, title: "Сюжет · Часть 3",
      },
      {
        id: "door_roguelike", variant: "roguelike", label: "РОГАЛИК", action: "closed",
        x: 234, y: 4, w: 56, h: 60, interactX: 262, interactY: 70, title: "Проход Рогалика",
        role: "В разработке", icon: "door_roguelike",
        lines: [
          "Процедурные комнаты рогалика с торговцами и случайными боссами запланированы на следующий этап.",
          "Сейчас полностью работают: лобби, личная комната, 5 серий Части 3 с развилками и 2D-файтинг!",
        ],
      },
      {
        id: "door_pvp", variant: "pvp", label: "БОЙ / PvP", action: "arena",
        x: 478, y: 4, w: 56, h: 60, interactX: 506, interactY: 70, title: "Арена (HFTF)",
      },
      {
        id: "door_personal", variant: "personal", label: "КОМНАТА", action: "personal",
        x: 620, y: 4, w: 56, h: 60, interactX: 648, interactY: 70, title: "Личная Комната",
      },
    ],
    interactables: [
      {
        id: "obj_fountain", title: "Центральный Фонтан", role: "Зал Заката", icon: "fountain",
        x: 384, y: 256, radius: 74, promptY: 202,
        lines: [
          "Тёплые блики скользят по воде под сводами Зала Заката.",
          "Говорят, каждый, кто бросит сюда монетку, найдёт верных спутников на пути в Каир.",
        ],
      },
      {
        id: "obj_board", title: "Доска объявлений", role: "Сводка лобби", icon: "board",
        x: 564, y: 68, radius: 48, promptY: 58,
        lines: [
          "«Зал Заката вмещает до 12 игроков (локальный сервер: node server/server.js).»",
          "«Дверь КОМНАТА ведёт в твою личную комнату — у зеркала можно сменить героя из 3-й части!»",
          "«Дверь СЮЖЕТ открывает первые 5 серий Части 3, начиная с тюрьмы в Токио.»",
        ],
      },
      {
        id: "obj_gramophone", title: "Граммофон", role: "Смена музыки", icon: "gramophone",
        x: 708, y: 214, radius: 52, promptY: 184, action: "next_track",
      },
      {
        id: "obj_display", title: "Витрина реликвий", role: "Музей зала", icon: "display",
        x: 503, y: 396, radius: 52, promptY: 374,
        lines: [
          "Под стеклом покоятся Каменная Маска и древняя Золотая Стрела.",
          "На табличке выведено: «Судьба сама находит тех, кто готов шагнуть навстречу приключению.»",
        ],
      },
      {
        id: "obj_bar", title: "Чайный бар", role: "Отдых", icon: "fountain",
        x: 243, y: 390, radius: 54, promptY: 368,
        lines: [
          "Аромат свежего чёрного чая и горячего эспрессо заполняет весь юго-западный угол.",
          "Отличное место перевести дух между поединками на арене!",
        ],
      },
    ],
    props: [
      { id: "fountain", type: "fountain", anchorX: 384, anchorY: 274, drawOffsetX: -58, drawOffsetY: -68, collider: { x: 332, y: 218, w: 104, h: 48 }, shadow: { cx: 384, cy: 264, rx: 58, ry: 22 } },
      { id: "shelf_nw", type: "bookshelf", anchorX: 60, anchorY: 118, drawOffsetX: -27, drawOffsetY: -50, collider: { x: 36, y: 92, w: 48, h: 24 }, shadow: { cx: 60, cy: 114, rx: 28, ry: 7 } },
      { id: "shelf_ne", type: "bookshelf", anchorX: 708, anchorY: 118, drawOffsetX: -27, drawOffsetY: -50, collider: { x: 684, y: 92, w: 48, h: 24 }, shadow: { cx: 708, cy: 114, rx: 28, ry: 7 } },
      { id: "sofa_west", type: "sofa", anchorX: 110, anchorY: 194, drawOffsetX: -34, drawOffsetY: -36, collider: { x: 78, y: 170, w: 64, h: 22 }, shadow: { cx: 110, cy: 192, rx: 35, ry: 8 } },
      { id: "table_west", type: "teaTable", anchorX: 110, anchorY: 238, drawOffsetX: -16, drawOffsetY: -24, collider: { x: 96, y: 220, w: 28, h: 16 }, shadow: { cx: 110, cy: 236, rx: 16, ry: 6 } },
      { id: "bench_sw", type: "bench", anchorX: 110, anchorY: 378, drawOffsetX: -28, drawOffsetY: -26, collider: { x: 84, y: 360, w: 52, h: 16 }, shadow: { cx: 110, cy: 376, rx: 28, ry: 6 } },
      { id: "ottoman_sw", type: "ottoman", anchorX: 166, anchorY: 374, drawOffsetX: -9, drawOffsetY: -15, collider: { x: 158, y: 363, w: 16, h: 11 }, shadow: { cx: 166, cy: 373, rx: 9, ry: 4 } },
      { id: "sofa_east", type: "sofa", anchorX: 658, anchorY: 194, drawOffsetX: -34, drawOffsetY: -36, collider: { x: 626, y: 170, w: 64, h: 22 }, shadow: { cx: 658, cy: 192, rx: 35, ry: 8 } },
      { id: "table_east", type: "cherryTable", anchorX: 658, anchorY: 238, drawOffsetX: -16, drawOffsetY: -24, collider: { x: 644, y: 220, w: 28, h: 16 }, shadow: { cx: 658, cy: 236, rx: 16, ry: 6 } },
      { id: "bench_se", type: "bench", anchorX: 658, anchorY: 378, drawOffsetX: -28, drawOffsetY: -26, collider: { x: 632, y: 360, w: 52, h: 16 }, shadow: { cx: 658, cy: 376, rx: 28, ry: 6 } },
      { id: "ottoman_se", type: "ottoman", anchorX: 602, anchorY: 374, drawOffsetX: -9, drawOffsetY: -15, collider: { x: 594, y: 363, w: 16, h: 11 }, shadow: { cx: 602, cy: 373, rx: 9, ry: 4 } },
      { id: "lectern", type: "lectern", anchorX: 436, anchorY: 132, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 426, y: 116, w: 20, h: 14 }, shadow: { cx: 436, cy: 130, rx: 12, ry: 5 } },
      { id: "lantern_nw", type: "lantern", anchorX: 304, anchorY: 174, drawOffsetX: -9, drawOffsetY: -31, collider: { x: 297, y: 162, w: 14, h: 12 }, shadow: { cx: 304, cy: 173, rx: 9, ry: 4 } },
      { id: "lantern_ne", type: "lantern", anchorX: 464, anchorY: 174, drawOffsetX: -9, drawOffsetY: -31, collider: { x: 457, y: 162, w: 14, h: 12 }, shadow: { cx: 464, cy: 173, rx: 9, ry: 4 } },
      { id: "lantern_sw", type: "lantern", anchorX: 304, anchorY: 332, drawOffsetX: -9, drawOffsetY: -31, collider: { x: 297, y: 320, w: 14, h: 12 }, shadow: { cx: 304, cy: 331, rx: 9, ry: 4 } },
      { id: "lantern_se", type: "lantern", anchorX: 464, anchorY: 332, drawOffsetX: -9, drawOffsetY: -31, collider: { x: 457, y: 320, w: 14, h: 12 }, shadow: { cx: 464, cy: 331, rx: 9, ry: 4 } },
      { id: "plant_nm_l", type: "plant", variant: 0, anchorX: 314, anchorY: 92, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 305, y: 80, w: 18, h: 12 }, shadow: { cx: 314, cy: 91, rx: 10, ry: 4 } },
      { id: "plant_nm_r", type: "plant", variant: 1, anchorX: 454, anchorY: 92, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 445, y: 80, w: 18, h: 12 }, shadow: { cx: 454, cy: 91, rx: 10, ry: 4 } },
      { id: "plant_w_mid", type: "plant", variant: 1, anchorX: 48, anchorY: 318, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 39, y: 306, w: 18, h: 12 }, shadow: { cx: 48, cy: 317, rx: 10, ry: 4 } },
      { id: "plant_e_mid", type: "plant", variant: 0, anchorX: 720, anchorY: 318, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 711, y: 306, w: 18, h: 12 }, shadow: { cx: 720, cy: 317, rx: 10, ry: 4 } },
      { id: "plant_sw_c", type: "plant", variant: 0, anchorX: 50, anchorY: 434, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 41, y: 422, w: 18, h: 12 }, shadow: { cx: 50, cy: 433, rx: 10, ry: 4 } },
      { id: "plant_se_c", type: "plant", variant: 1, anchorX: 718, anchorY: 434, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 709, y: 422, w: 18, h: 12 }, shadow: { cx: 718, cy: 433, rx: 10, ry: 4 } },
      // Новый уютный интерьер v2
      { id: "fireplace_w", type: "fireplace", anchorX: 48, anchorY: 234, drawOffsetX: -16, drawOffsetY: -50, collider: { x: 34, y: 188, w: 28, h: 46 }, shadow: { cx: 48, cy: 234, rx: 16, ry: 6 } },
      { id: "bar_counter", type: "barCounter", anchorX: 243, anchorY: 416, drawOffsetX: -44, drawOffsetY: -34, collider: { x: 200, y: 392, w: 86, h: 24 }, shadow: { cx: 243, cy: 414, rx: 45, ry: 7 } },
      { id: "stool_b1", type: "barStool", anchorX: 221, anchorY: 384, drawOffsetX: -8, drawOffsetY: -16, collider: { x: 214, y: 374, w: 14, h: 10 }, shadow: { cx: 221, cy: 383, rx: 7, ry: 3 } },
      { id: "stool_b2", type: "barStool", anchorX: 255, anchorY: 384, drawOffsetX: -8, drawOffsetY: -16, collider: { x: 248, y: 374, w: 14, h: 10 }, shadow: { cx: 255, cy: 383, rx: 7, ry: 3 } },
      { id: "gramophone", type: "gramophone", anchorX: 708, anchorY: 218, drawOffsetX: -13, drawOffsetY: -31, collider: { x: 696, y: 198, w: 24, h: 20 }, shadow: { cx: 708, cy: 217, rx: 12, ry: 5 } },
      { id: "display_case", type: "displayCase", anchorX: 503, anchorY: 416, drawOffsetX: -24, drawOffsetY: -34, collider: { x: 480, y: 392, w: 46, h: 24 }, shadow: { cx: 503, cy: 414, rx: 24, ry: 6 } },
      { id: "globe_stand", type: "globeStand", anchorX: 561, anchorY: 414, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 550, y: 396, w: 22, h: 18 }, shadow: { cx: 561, cy: 412, rx: 11, ry: 5 } },
      { id: "coat_rack_w", type: "coatRack", anchorX: 50, anchorY: 148, drawOffsetX: -9, drawOffsetY: -34, collider: { x: 42, y: 136, w: 16, h: 12 }, shadow: { cx: 50, cy: 147, rx: 9, ry: 4 } },
      { id: "coat_rack_e", type: "coatRack", anchorX: 718, anchorY: 148, drawOffsetX: -9, drawOffsetY: -34, collider: { x: 710, y: 136, w: 16, h: 12 }, shadow: { cx: 718, cy: 147, rx: 9, ry: 4 } },
      { id: "tea_lamp_s1", type: "teaLamp", anchorX: 121, anchorY: 418, drawOffsetX: -10, drawOffsetY: -24, collider: { x: 112, y: 404, w: 18, h: 14 }, shadow: { cx: 121, cy: 417, rx: 10, ry: 4 } },
      { id: "tea_lamp_s2", type: "teaLamp", anchorX: 647, anchorY: 418, drawOffsetX: -10, drawOffsetY: -24, collider: { x: 638, y: 404, w: 18, h: 14 }, shadow: { cx: 647, cy: 417, rx: 10, ry: 4 } },
    ],
    lights: [
      { x: 52, y: 214, radius: 96, color: "255, 132, 42", alpha: 0.28 }, // камин!
      { x: 304, y: 150, radius: 74, color: "255, 178, 72", alpha: 0.22 },
      { x: 464, y: 150, radius: 74, color: "255, 178, 72", alpha: 0.22 },
      { x: 304, y: 308, radius: 74, color: "255, 178, 72", alpha: 0.22 },
      { x: 464, y: 308, radius: 74, color: "255, 178, 72", alpha: 0.22 },
      { x: 121, y: 400, radius: 52, color: "255, 200, 96", alpha: 0.2 },
      { x: 647, y: 400, radius: 52, color: "255, 200, 96", alpha: 0.2 },
      { x: 72, y: 26, radius: 56, color: "255, 160, 56", alpha: 0.2 },
      { x: 334, y: 26, radius: 54, color: "255, 160, 56", alpha: 0.2 },
      { x: 434, y: 26, radius: 54, color: "255, 160, 56", alpha: 0.2 },
      { x: 696, y: 26, radius: 56, color: "255, 160, 56", alpha: 0.2 },
    ],
    isStoneTile(col, row) {
      return col >= 8 && col <= 15 && row >= 5 && row <= 10;
    },
  };

  // Личная комната генерируется индивидуально под выбранного героя Части 3!
  function buildPersonalRoom(charId) {
    const meta = window.BW.Config.CHARACTER_META[charId] || window.BW.Config.CHARACTER_META.jotaro;
    const t = meta.roomTheme;
    return {
      width: 512,
      height: 352,
      theme: t,
      bounds: { minX: 32, maxX: 480, minY: 68, maxY: 316 },
      carpets: [
        { x: 156, y: 156, w: 200, h: 108, style: "custom", main: t.rugMain, trim: t.rugTrim },
        { x: 214, y: 278, w: 84, h: 36, style: "custom", main: t.rugMain, trim: t.rugTrim },
      ],
      props: [
        { id: "bed", type: "bed", anchorX: 77, anchorY: 132, drawOffsetX: -30, drawOffsetY: -44, collider: { x: 48, y: 92, w: 58, h: 40 }, shadow: { cx: 77, cy: 130, rx: 30, ry: 7 } },
        { id: "wardrobe", type: "wardrobe", anchorX: 197, anchorY: 98, drawOffsetX: -22, drawOffsetY: -48, collider: { x: 176, y: 76, w: 42, h: 22 }, shadow: { cx: 197, cy: 97, rx: 22, ry: 6 } },
        { id: "mirror", type: "mirror", anchorX: 303, anchorY: 90, drawOffsetX: -18, drawOffsetY: -44, collider: { x: 286, y: 74, w: 34, h: 16 }, shadow: { cx: 303, cy: 89, rx: 16, ry: 5 } },
        { id: "desk", type: "desk", anchorX: 418, anchorY: 110, drawOffsetX: -33, drawOffsetY: -34, collider: { x: 386, y: 86, w: 64, h: 24 }, shadow: { cx: 418, cy: 108, rx: 33, ry: 6 } },
        { id: "sofa_pr", type: "sofa", anchorX: 240, anchorY: 210, drawOffsetX: -34, drawOffsetY: -36, collider: { x: 206, y: 188, w: 68, h: 22 }, shadow: { cx: 240, cy: 208, rx: 35, ry: 8 } },
        { id: "table_pr", type: "teaTable", anchorX: 240, anchorY: 240, drawOffsetX: -16, drawOffsetY: -24, collider: { x: 224, y: 224, w: 32, h: 16 }, shadow: { cx: 240, cy: 238, rx: 16, ry: 6 } },
        { id: "theme_left", type: t.leftProp, anchorX: 66, anchorY: 242, drawOffsetX: -18, drawOffsetY: -30, collider: { x: 48, y: 218, w: 36, h: 24 }, shadow: { cx: 66, cy: 240, rx: 18, ry: 6 } },
        { id: "theme_right", type: t.rightProp, anchorX: 438, anchorY: 236, drawOffsetX: -18, drawOffsetY: -30, collider: { x: 420, y: 212, w: 36, h: 24 }, shadow: { cx: 438, cy: 234, rx: 18, ry: 6 } },
        { id: "gramo_pr", type: "gramophone", anchorX: 410, anchorY: 288, drawOffsetX: -13, drawOffsetY: -31, collider: { x: 398, y: 270, w: 24, h: 18 }, shadow: { cx: 410, cy: 287, rx: 12, ry: 5 } },
        { id: "plant_pr1", type: "plant", variant: 0, anchorX: 51, anchorY: 288, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 42, y: 276, w: 18, h: 12 }, shadow: { cx: 51, cy: 287, rx: 10, ry: 4 } },
        { id: "plant_pr2", type: "plant", variant: 1, anchorX: 461, anchorY: 288, drawOffsetX: -12, drawOffsetY: -29, collider: { x: 452, y: 276, w: 18, h: 12 }, shadow: { cx: 461, cy: 287, rx: 10, ry: 4 } },
      ],
      interactables: [
        { id: "pr_mirror", title: "Зеркало (Герой)", role: "Сменить персонажа", icon: "mirror", x: 303, y: 92, radius: 54, promptY: 56, action: "pick_char" },
        { id: "pr_gramo", title: "Граммофон", role: "Сменить трек", icon: "gramophone", x: 410, y: 282, radius: 50, promptY: 256, action: "next_track" },
        {
          id: "pr_bed", title: "Кровать", role: t.label, icon: "door_personal",
          x: 77, y: 128, radius: 52, promptY: 96,
          lines: [
            `Твоя комната оформлена в стиле «${t.label}».`,
            "Подойди к золотому зеркалу, чтобы выбрать любого героя из 3-й части — интерьер перестроится мгновенно!",
          ],
        },
        { id: "pr_exit", title: "В лобби", role: "Выход", icon: "door_story", x: 256, y: 310, radius: 48, promptY: 292, action: "exit_lobby" },
      ],
      lights: [
        { x: 256, y: 140, radius: 130, color: t.glowColor, alpha: 0.2 },
        { x: 66, y: 224, radius: 68, color: t.glowColor, alpha: 0.22 },
        { x: 438, y: 220, radius: 68, color: t.glowColor, alpha: 0.22 },
      ],
    };
  }

  window.BW.LobbyMap = {
    LOBBY,
    buildPersonalRoom,
  };
})();