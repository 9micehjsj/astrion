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
      { x: 66, y: 20 }, { x: 328, y: 20 }, { x: 428, y: 20 }, { x: 690, y: 20 },
    ],
    wallDecor: [
      { kind: "grandWindow", x: 352, y: 0, w: 64, h: 64 },
      { kind: "sunsetPainting", x: 180, y: 12, w: 48, h: 30 },
      { kind: "bulletinBoard", x: 540, y: 10, w: 48, h: 36 },
    ],
    doors: [
      { id: "door_story", variant: "story", label: "СЮЖЕТ", action: "story", x: 92, y: 4, w: 56, h: 60, interactX: 120, interactY: 70, title: "Сюжет · Серии 1–10" },
      {
        id: "door_roguelike", variant: "roguelike", label: "РОГАЛИК", action: "closed",
        x: 234, y: 4, w: 56, h: 60, interactX: 262, interactY: 70, title: "Проход Рогалика",
        role: "В разработке", icon: "door_roguelike",
        lines: ["Процедурный режим рогалика запланирован на следующий этап.", "Сейчас доступны: 10 сюжетных серий Части 3, арена HFTF, личная комната (зеркало + приёмы + прокачка у кровати)."],
      },
      { id: "door_pvp", variant: "pvp", label: "БОЙ / PvP", action: "arena", x: 478, y: 4, w: 56, h: 60, interactX: 506, interactY: 70, title: "Арена (HFTF)" },
      { id: "door_personal", variant: "personal", label: "КОМНАТА", action: "personal", x: 620, y: 4, w: 56, h: 60, interactX: 648, interactY: 70, title: "Личная Комната" },
    ],
    interactables: [
      { id: "obj_fountain", title: "Центральный Фонтан", role: "Зал Заката", icon: "fountain", x: 384, y: 256, radius: 74, promptY: 202, lines: ["Тёплые блики скользят по воде под сводами Зала Заката.", "Впереди 10 серий пути в Каир — вплоть до Особняка DIO!"] },
      { id: "obj_board", title: "Доска объявлений", role: "Сводка лобби", icon: "board", x: 564, y: 68, radius: 48, promptY: 58, lines: ["«В личной комнате: зеркало — герой, Стенд и список всех приёмов!»", "«У кровати — прокачка героя и покупка/улучшение скиллов.»", "«Кнопка ⚙ НАСТРОЙКИ (или клавиша P) — громкость и треки.»"] },
      { id: "obj_gramophone", title: "Граммофон", role: "Смена музыки", icon: "gramophone", x: 708, y: 214, radius: 52, promptY: 184, action: "next_track" },
      { id: "obj_display", title: "Витрина реликвий", role: "Музей зала", icon: "display", x: 503, y: 396, radius: 52, promptY: 374, lines: ["Под стеклом покоятся Каменная Маска и древняя Золотая Стрела."] },
      { id: "obj_bar", title: "Чайный бар", role: "Отдых", icon: "fountain", x: 243, y: 390, radius: 54, promptY: 368, lines: ["Горячий чай и эспрессо между боями на арене!"] },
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
      { x: 52, y: 214, radius: 96, color: "255, 132, 42", alpha: 0.28 },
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
        { id: "pr_mirror", title: "Зеркало (Герой / Стенд / Приёмы)", role: "Смена бойца", icon: "mirror", x: 303, y: 92, radius: 58, promptY: 56, action: "pick_char" },
        { id: "pr_bed", title: "Кровать (Прокачка и Скиллы)", role: "Магазин", icon: "door_personal", x: 77, y: 128, radius: 58, promptY: 96, action: "open_upgrades" },
        { id: "pr_gramo", title: "Граммофон", role: "Сменить трек", icon: "gramophone", x: 410, y: 282, radius: 50, promptY: 256, action: "next_track" },
        { id: "pr_exit", title: "В лобби", role: "Выход", icon: "door_story", x: 256, y: 310, radius: 48, promptY: 292, action: "exit_lobby" },
      ],
      lights: [
        { x: 256, y: 140, radius: 130, color: t.glowColor, alpha: 0.2 },
        { x: 66, y: 224, radius: 68, color: t.glowColor, alpha: 0.22 },
        { x: 438, y: 220, radius: 68, color: t.glowColor, alpha: 0.22 },
      ],
    };
  }

  function buildStoryMap(epId) {
    if (epId === "ep1" || epId === "ep2") {
      const burning = epId === "ep2";
      return {
        width: 512, height: 352, isStory: true, storyKind: burning ? "fire_cell" : "jail",
        theme: { label: burning ? "Пылающая камера" : "Токийская тюрьма · Камера №4", wallMain: burning ? "#4a2420" : "#2f3342", wallTrim: burning ? "#7a3921" : "#4a5063", floorA: burning ? "#472c2a" : "#414554", floorB: burning ? "#3b2321" : "#353947" },
        bounds: { minX: 100, maxX: 412, minY: 74, maxY: 160 },
        bars: { y: 168, xStart: 92, xEnd: 420 },
        carpets: [], doors: [], interactables: [],
        props: [
          { id: "cell_bed", type: "bed", anchorX: 142, anchorY: 118, drawOffsetX: -30, drawOffsetY: -44, collider: { x: 112, y: 80, w: 58, h: 36 }, shadow: { cx: 142, cy: 116, rx: 28, ry: 6 } },
          { id: "cell_desk", type: "marineDesk", anchorX: 374, anchorY: 112, drawOffsetX: -18, drawOffsetY: -30, collider: { x: 356, y: 90, w: 36, h: 22 }, shadow: { cx: 374, cy: 110, rx: 18, ry: 5 } },
          { id: "cell_lamp_l", type: "lantern", anchorX: 72, anchorY: 248, drawOffsetX: -9, drawOffsetY: -31, collider: null, shadow: { cx: 72, cy: 247, rx: 9, ry: 4 } },
          { id: "cell_lamp_r", type: "lantern", anchorX: 440, anchorY: 248, drawOffsetX: -9, drawOffsetY: -31, collider: null, shadow: { cx: 440, cy: 247, rx: 9, ry: 4 } },
          { id: "cell_bench", type: "bench", anchorX: 120, anchorY: 286, drawOffsetX: -28, drawOffsetY: -26, collider: null, shadow: { cx: 120, cy: 284, rx: 28, ry: 6 } },
          { id: "cell_plant", type: "candelabra", anchorX: 400, anchorY: 280, drawOffsetX: -18, drawOffsetY: -30, collider: null, shadow: { cx: 400, cy: 278, rx: 16, ry: 5 } },
        ],
        lights: burning
          ? [{ x: 256, y: 210, radius: 180, color: "255, 110, 32", alpha: 0.34 }]
          : [{ x: 256, y: 132, radius: 115, color: "170, 200, 255", alpha: 0.2 }, { x: 72, y: 226, radius: 85, color: "255, 178, 72", alpha: 0.24 }, { x: 440, y: 226, radius: 85, color: "255, 178, 72", alpha: 0.24 }],
      };
    }
    if (epId === "ep3") {
      return {
        width: 512, height: 352, isStory: true, storyKind: "courtyard",
        theme: { label: "Школьный двор Токио", wallMain: "#c46d3d", wallTrim: "#87472a", floorA: "#b5916b", floorB: "#a6805a" },
        bounds: { minX: 48, maxX: 464, minY: 96, maxY: 296 }, carpets: [], doors: [], interactables: [],
        props: [
          { id: "cy_p1", type: "plant", variant: 0, anchorX: 88, anchorY: 112, drawOffsetX: -12, drawOffsetY: -29, collider: null, shadow: { cx: 88, cy: 111, rx: 10, ry: 4 } },
          { id: "cy_p2", type: "plant", variant: 1, anchorX: 424, anchorY: 112, drawOffsetX: -12, drawOffsetY: -29, collider: null, shadow: { cx: 424, cy: 111, rx: 10, ry: 4 } },
          { id: "cy_b1", type: "bench", anchorX: 112, anchorY: 266, drawOffsetX: -28, drawOffsetY: -26, collider: null, shadow: { cx: 112, cy: 264, rx: 28, ry: 6 } },
          { id: "cy_b2", type: "bench", anchorX: 400, anchorY: 266, drawOffsetX: -28, drawOffsetY: -26, collider: null, shadow: { cx: 400, cy: 264, rx: 28, ry: 6 } },
        ],
        lights: [{ x: 256, y: 120, radius: 190, color: "255, 196, 110", alpha: 0.25 }],
      };
    }
    if (epId === "ep4") {
      return {
        width: 512, height: 352, isStory: true, storyKind: "plane",
        theme: { label: "Ночной рейс в Каир", wallMain: "#242240", wallTrim: "#464270", floorA: "#2b2942", floorB: "#232138" },
        bounds: { minX: 60, maxX: 452, minY: 108, maxY: 288 },
        carpets: [{ x: 222, y: 68, w: 68, h: 248, style: "runner" }], doors: [], interactables: [],
        props: [
          { id: "pl_s1", type: "sofa", anchorX: 114, anchorY: 158, drawOffsetX: -34, drawOffsetY: -36, collider: null, shadow: { cx: 114, cy: 156, rx: 32, ry: 6 } },
          { id: "pl_s2", type: "sofa", anchorX: 398, anchorY: 158, drawOffsetX: -34, drawOffsetY: -36, collider: null, shadow: { cx: 398, cy: 156, rx: 32, ry: 6 } },
          { id: "pl_s3", type: "sofa", anchorX: 114, anchorY: 244, drawOffsetX: -34, drawOffsetY: -36, collider: null, shadow: { cx: 114, cy: 242, rx: 32, ry: 6 } },
          { id: "pl_s4", type: "sofa", anchorX: 398, anchorY: 244, drawOffsetX: -34, drawOffsetY: -36, collider: null, shadow: { cx: 398, cy: 242, rx: 32, ry: 6 } },
        ],
        lights: [{ x: 256, y: 120, radius: 130, color: "160, 175, 255", alpha: 0.22 }],
      };
    }
    if (epId === "ep5") {
      return {
        width: 512, height: 352, isStory: true, storyKind: "terrace",
        theme: { label: "Огненная терраса Гонконга", wallMain: "#8c2b26", wallTrim: "#d97c30", floorA: "#6e3e33", floorB: "#5c3329" },
        bounds: { minX: 48, maxX: 464, minY: 100, maxY: 294 },
        carpets: [{ x: 186, y: 164, w: 140, h: 90, style: "custom", main: "#7d1c22", trim: "#f5c654" }], doors: [], interactables: [],
        props: [
          { id: "tr_l1", type: "candelabra", anchorX: 98, anchorY: 146, drawOffsetX: -18, drawOffsetY: -30, collider: null, shadow: { cx: 98, cy: 144, rx: 16, ry: 5 } },
          { id: "tr_l2", type: "candelabra", anchorX: 414, anchorY: 146, drawOffsetX: -18, drawOffsetY: -30, collider: null, shadow: { cx: 414, cy: 144, rx: 16, ry: 5 } },
        ],
        lights: [{ x: 256, y: 130, radius: 170, color: "255, 130, 56", alpha: 0.28 }],
      };
    }
    if (epId === "ep6" || epId === "ep7") {
      const ghost = epId === "ep7";
      return {
        width: 512, height: 352, isStory: true, storyKind: "ship",
        theme: {
          label: ghost ? "Корабль-призрак Strength" : "Палуба в Индийском океане",
          wallMain: ghost ? "#232a36" : "#1c4a75", wallTrim: ghost ? "#5c687d" : "#785334",
          floorA: ghost ? "#3d4654" : "#805532", floorB: ghost ? "#313845" : "#6e4627",
        },
        bounds: { minX: 48, maxX: 464, minY: 100, maxY: 294 }, carpets: [], doors: [], interactables: [],
        props: [
          { id: "sh_l1", type: "lantern", anchorX: 96, anchorY: 146, drawOffsetX: -9, drawOffsetY: -31, collider: null, shadow: { cx: 96, cy: 145, rx: 9, ry: 4 } },
          { id: "sh_l2", type: "lantern", anchorX: 416, anchorY: 146, drawOffsetX: -9, drawOffsetY: -31, collider: null, shadow: { cx: 416, cy: 145, rx: 9, ry: 4 } },
          { id: "sh_g", type: "globeStand", anchorX: 96, anchorY: 258, drawOffsetX: -12, drawOffsetY: -29, collider: null, shadow: { cx: 96, cy: 256, rx: 11, ry: 5 } },
        ],
        lights: [{ x: 256, y: 120, radius: 170, color: ghost ? "170, 200, 240" : "130, 210, 255", alpha: 0.24 }],
      };
    }
    if (epId === "ep8") {
      return {
        width: 512, height: 352, isStory: true, storyKind: "hotel",
        theme: { label: "Отель Сингапура · Номер", wallMain: "#4d2738", wallTrim: "#d9b059", floorA: "#522f2b", floorB: "#422421" },
        bounds: { minX: 48, maxX: 464, minY: 100, maxY: 294 },
        carpets: [{ x: 160, y: 148, w: 192, h: 120, style: "custom", main: "#8a2232", trim: "#f5c654" }], doors: [], interactables: [],
        props: [
          { id: "ht_b", type: "bed", anchorX: 92, anchorY: 136, drawOffsetX: -30, drawOffsetY: -44, collider: null, shadow: { cx: 92, cy: 134, rx: 28, ry: 6 } },
          { id: "ht_m", type: "mirror", anchorX: 256, anchorY: 96, drawOffsetX: -18, drawOffsetY: -44, collider: null, shadow: { cx: 256, cy: 94, rx: 16, ry: 5 } },
          { id: "ht_l", type: "teaLamp", anchorX: 416, anchorY: 142, drawOffsetX: -10, drawOffsetY: -24, collider: null, shadow: { cx: 416, cy: 140, rx: 10, ry: 4 } },
        ],
        lights: [{ x: 256, y: 140, radius: 150, color: "255, 190, 110", alpha: 0.22 }],
      };
    }
    if (epId === "ep9") {
      return {
        width: 512, height: 352, isStory: true, storyKind: "cablecar",
        theme: { label: "Канатная дорога Сингапура", wallMain: "#2b2f59", wallTrim: "#f5c654", floorA: "#424159", floorB: "#36354a" },
        bounds: { minX: 96, maxX: 416, minY: 104, maxY: 274 }, carpets: [], doors: [], interactables: [],
        props: [
          { id: "cc_b1", type: "bench", anchorX: 130, anchorY: 148, drawOffsetX: -28, drawOffsetY: -26, collider: null, shadow: { cx: 130, cy: 146, rx: 28, ry: 6 } },
          { id: "cc_b2", type: "bench", anchorX: 382, anchorY: 148, drawOffsetX: -28, drawOffsetY: -26, collider: null, shadow: { cx: 382, cy: 146, rx: 28, ry: 6 } },
        ],
        lights: [{ x: 256, y: 120, radius: 160, color: "255, 220, 100", alpha: 0.24 }],
      };
    }
    // Серия 10: Особняк DIO в Каире
    return {
      width: 512, height: 352, isStory: true, storyKind: "mansion_story",
      theme: { label: "Каир · Особняк DIO", wallMain: "#2b1330", wallTrim: "#f5c74c", floorA: "#2a203b", floorB: "#20172e" },
      bounds: { minX: 48, maxX: 464, minY: 100, maxY: 294 },
      carpets: [{ x: 210, y: 68, w: 92, h: 248, style: "runner" }], doors: [], interactables: [],
      props: [
        { id: "mn_c1", type: "candelabra", anchorX: 120, anchorY: 148, drawOffsetX: -18, drawOffsetY: -30, collider: null, shadow: { cx: 120, cy: 146, rx: 16, ry: 5 } },
        { id: "mn_c2", type: "candelabra", anchorX: 392, anchorY: 148, drawOffsetX: -18, drawOffsetY: -30, collider: null, shadow: { cx: 392, cy: 146, rx: 16, ry: 5 } },
        { id: "mn_d", type: "displayCase", anchorX: 256, anchorY: 112, drawOffsetX: -24, drawOffsetY: -34, collider: null, shadow: { cx: 256, cy: 110, rx: 24, ry: 6 } },
      ],
      lights: [
        { x: 120, y: 126, radius: 92, color: "255, 190, 68", alpha: 0.3 },
        { x: 392, y: 126, radius: 92, color: "255, 190, 68", alpha: 0.3 },
        { x: 256, y: 200, radius: 130, color: "170, 96, 255", alpha: 0.18 },
      ],
    };
  }

  window.BW.LobbyMap = { LOBBY, buildPersonalRoom, buildStoryMap };
})();