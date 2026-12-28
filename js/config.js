export const CONFIG = {
  W: 640, H: 360, TILE: 32,
  SAVE_KEY: "jojo_echoes_of_fate_save_v1",
  GROUND_Y: 304, STAGE_LEFT: 36, STAGE_RIGHT: 604,
};

export const SKILL_TREE_DATA = {
  attack: {
    name: "Атака",
    skills: [
      { id: "atk_phys", name: "Железный кулак", max: 5, cost: 1, desc: "+8% к физическому урону", fmt: v => `+${v*8}% урон` },
      { id: "atk_light", name: "Скорость серии", max: 5, cost: 1, desc: "+10% урона быстрых ударов (J)", fmt: v => `+${v*10}% быстр.` },
      { id: "atk_heavy", name: "Сокрушитель", max: 5, cost: 1, desc: "+12% урона тяжёлых атак (K)", fmt: v => `+${v*12}% тяж.` },
      { id: "atk_combo", name: "Ритм комбо", max: 5, cost: 1, desc: "Меньше штраф масштабирования в комбо", fmt: v => `+${v*5}% комбо` },
    ]
  },
  defense: {
    name: "Защита",
    skills: [
      { id: "def_hp", name: "Воля крестоносца", max: 5, cost: 1, desc: "+25 макс. HP за уровень", fmt: v => `+${v*25} HP` },
      { id: "def_res", name: "Закалка тела", max: 5, cost: 1, desc: "-4% входящего урона за уровень", fmt: v => `-${v*4}% урон` },
      { id: "def_blk", name: "Несокрушимый блок", max: 5, cost: 1, desc: "+3% поглощения блоком (L)", fmt: v => `+${v*3}% блок` },
      { id: "def_spc", name: "Стойкость духа", max: 5, cost: 1, desc: "-6% урона от вражеских спецприёмов", fmt: v => `-${v*6}% спец.` },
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
  { id: "tokyo_amber", name: "Странник Токио", desc: "Тёмный плащ с янтарной цепью и золотыми деталями.", pal: { C:"#241914", c:"#160e0b", H:"#1e1410", h:"#473328", A:"#f5b942", W:"#e87a24", B:"#1b100b" } },
  { id: "crimson_crusader", name: "Алый Крестоносец", desc: "Багровый сюртук с кремовой подкладкой.", pal: { C:"#9c2a21", c:"#661812", H:"#211511", h:"#4a3026", A:"#f5b942", W:"#f7e6c4", B:"#2b160e" } },
  { id: "golden_dawn", name: "Золотой Рассвет", desc: "Кремовый мундир с оранжевыми отворотами.", pal: { C:"#d9b98b", c:"#9c7b52", H:"#2b1810", h:"#613a26", A:"#e87a24", W:"#cf3d2e", B:"#3a1e11" } },
  { id: "scorpion_trophy", name: "Трофей Скорпиона", desc: "Награда за победу над Вэйном на крыше склада.", pal: { C:"#4a2312", c:"#261007", H:"#c76b1e", h:"#f5b942", A:"#cf3d2e", W:"#f7e6c4", B:"#140905" } },
];

export const AURAS = [
  { id: "amber_flame", name: "Янтарное пламя", color1: "#e87a24", color2: "#f5b942", desc: "Горячие искры и золотой контур." },
  { id: "gold_sparks", name: "Золотой каскад", color1: "#f5b942", color2: "#f7e6c4", desc: "Светящиеся звёздные частицы." },
  { id: "crimson_wind", name: "Алый вихрь", color1: "#cf3d2e", color2: "#e87a24", desc: "Агрессивные красные всполохи духа." },
];

export const STAND_INFO = [
  { id: "star_platinum_weak", name: "Star Platinum (Ослабленный)", unlocked: true, desc: "Начальный стенд. Сильные ближние удары, но без остановки времени." },
  { id: "star_platinum_tw", name: "Star Platinum: The World", unlocked: false, desc: "СЕКРЕТ: откроется позже по сюжету Part 3 после победы над Дио." },
];
