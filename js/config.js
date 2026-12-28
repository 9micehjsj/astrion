(function () {
  "use strict";

  window.BW = window.BW || {};

  window.BW.Config = {
    TILE_SIZE: 32,
    MAP_COLS: 24,
    MAP_ROWS: 16,
    get WORLD_W() {
      return this.TILE_SIZE * this.MAP_COLS; // 768
    },
    get WORLD_H() {
      return this.TILE_SIZE * this.MAP_ROWS; // 512
    },

    LOBBY_NAME: "Зал Заката",
    MAX_LOBBY_PLAYERS: 12,
    MAX_STORY_PARTY: 6,

    PLAYER: {
      SPAWN_X: 384,
      SPAWN_Y: 396,
      SPEED: 112,
      HALF_W: 7,
      HALF_H: 4,
      INTERACT_RANGE: 54,
    },

    CAMERA: {
      SMOOTH: 10,
      TARGET_VIEW_W: 420,
      TARGET_VIEW_H: 260,
      MIN_ZOOM: 1,
      MAX_ZOOM: 3,
    },

    DIALOGUE: {
      CHARS_PER_SEC: 44,
    },

    PALETTE: {
      outline: "#1c1110",
      espresso: "#261510",
      walnut: "#432518",
      woodMid: "#6c3c22",
      woodLight: "#94572f",
      woodHighlight: "#b8743e",
      amberDark: "#9c4b14",
      amber: "#d97a20",
      orange: "#ee8829",
      goldDark: "#a66c14",
      gold: "#e8b43c",
      goldBright: "#ffe184",
      crimsonDark: "#691c22",
      crimson: "#a82d35",
      crimsonLight: "#d44b48",
      creamDark: "#b89b72",
      creamMid: "#dec499",
      cream: "#f8e7c5",
      creamBright: "#fff5e0",
      waterDeep: "#2c6473",
      waterMid: "#4d919c",
      waterLight: "#87c4c4",
      leafDark: "#314d24",
      leafMid: "#4f7a31",
      leafLight: "#7fa642",
      leafWarm: "#b5c452",
    },
  };
})();