export const CONFIG = {
  W: 640, H: 360, TILE: 32,
  SAVE_KEY: "jojo_echoes_of_fate_save_v2",
  GROUND_Y: 304, STAGE_LEFT: 44, STAGE_RIGHT: 596,
};

export const SKILL_TREE_DATA = {
  attack: {
    name: "Атака",
    skills: [
      { id: "atk_phys", name: "Железный кулак", max: 5, cost: 1, desc: "+8% к физическому урону", fmt: v => `+${v*8}% урон` },
      { id: "atk_light", name: "Скорость серии", max: 5, cost: 1, desc: "+10% урона быстрых ударов (J)", fmt: v => `+${v*10}% быстр.` },
      { id: "atk_heavy", name: "Сокрушитель", max: 5, cost: 1, desc: "+12% урона тяжёлых атак (K)", fmt: v => `+${v*12}% тяж.` },
      { id: "atk_combo", name: "Ритм комбо", max: 5, cost: 1, desc: "Меньше штраф урона в длинных комбо", fmt: v => `+${v*5}% комбо` },
    ]
  },
  defense: {
    name: "Защита",
    skills: [
      { id: "def_hp", name: "Воля крестоносца", max: 5, cost: 1, desc: "+25 макс. HP за уровень", fmt: v => `+${v*25} HP` },
      { id: "def_res", name: "Закалка тела", max: 5, cost: 1, desc: "-4% входящего урона за уровень", fmt: v => `-${v*4}% урон` },
      { id: "def_blk", name: "Несокрушимый блок", max: 5, cost: 1, desc: "+3% поглощения блоком (L)", fmt: v => `+${v*3}% блок` },
      { id: "def_spc", name: "Стойкость духа", max: 5, cost: 1, desc: "-6% урона от атак стендов и снарядов", fmt: v => `-${v*6}% спец.` },
    ]
  },
  stand: {
    name: "Стенд",
    skills: [
      { id: "std_dmg", name: "Мощь Star Platinum", max: 5, cost: 1, desc: "+10% урона способностей стенда", fmt: v => `+${v*10}% стенд` },
      { id: "std_cdr", name: "Реакция призыва", max: 5, cost: 1, desc: "-7% перезарядки приёмов", fmt: v => `-${v*7}% КД` },
      { id: "std_nrg", name: "Резерв энергии", max: 5, cost: 1, desc: "+15 макс. энергии и быстрее набор", fmt: v => `+${v*15} EN` },
      { id: "std_spc", name: "Ярость Ора", max: 5, cost: 1, desc: "+12% к силе Шквала, Пролома и Ульта", fmt: v => `+${v*12}% ульт.` },
    ]
  },
  agility: {
    name: "Ловкость",
    skills: [
      { id: "agl_spd", name: "Стремительный шаг", max: 5, cost: 1, desc: "+6% скорости движения", fmt: v => `+${v*6}% скор.` },
      { id: "agl_rec", name: "Лёгкое дыхание", max: 5, cost: 1, desc: "-8% КД рывка уклонения", fmt: v => `-${v*8}% КД рывка` },
      { id: "agl_dod", name: "Теневой уклон", max: 5, cost: 1, desc: "+25мс неуязвимости при рывке", fmt: v => `+${v*25}мс i-frame` },
      { id: "agl_mob", name: "Боевой темп", max: 5, cost: 1, desc: "Быстрее восстановление после ударов", fmt: v => `+${v*5}% темп` },
    ]
  }
};

export const COSTUMES = [
  { id: "jotaro_classic", name: "Угольный гакуран (Part 3)", desc: "Классический длинный плащ с золотой цепью и рваной фуражкой.", pal: { C:"#1e1918", c:"#120d0c", H:"#1b1514", h:"#423532", A:"#f5b942", W:"#e87a24", B:"#17100e", T:"#1a1413" } },
  { id: "crimson_star", name: "Багровый Крестоносец", desc: "Тёплый алый сюртук с кремовой рубашкой и бронзовой цепью.", pal: { C:"#8c241b", c:"#59140e", H:"#1f1512", h:"#4a322b", A:"#f5b942", W:"#f7e6c4", B:"#2b140d", T:"#3d1610" } },
  { id: "cairo_sand", name: "Пески Каира", desc: "Кремово-золотой дорожный плащ для долгого похода на юг.", pal: { C:"#d4b07f", c:"#967549", H:"#2b1a12", h:"#5c3b2a", A:"#e87a24", W:"#cf3d2e", B:"#3b2013", T:"#8a5b32" } },
  { id: "emerald_honor", name: "Знак Рыцаря (Награда)", desc: "Открывается за спасение Какёина и прохождение завязки Part 3.", pal: { C:"#254d38", c:"#163022", H:"#1a1310", h:"#3d302a", A:"#f5b942", W:"#e87a24", B:"#14241b", T:"#1d3b2b" } },
];

export const AURAS = [
  { id: "amber_flame", name: "Янтарное пламя", color1: "#e87a24", color2: "#f5b942", desc: "Горячие искры и золотой контур духа." },
  { id: "gold_sparks", name: "Золотой каскад", color1: "#f5b942", color2: "#f7e6c4", desc: "Звёздные частицы вокруг стенда." },
  { id: "crimson_wind", name: "Алый вихрь", color1: "#cf3d2e", color2: "#e87a24", desc: "Яростное багровое сияние." },
];

export const STAND_INFO = [
  { id: "star_platinum_weak", name: "Star Platinum (Начальный)", unlocked: true, desc: "Сильный ближний стенд со Шквалом и Проломом. Остановка времени пока спит." },
  { id: "star_platinum_tw", name: "Star Platinum: The World", unlocked: false, desc: "СЕКРЕТ: откроется только в финале Part 3 после встречи и победы над ДИО." },
];
