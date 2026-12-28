(function () {
  "use strict";

  const SAVE_KEY = "bizarre_world_save_v3";
  const LEGACY_SAVE_KEY = "bizarre_world_save_v2";

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) return JSON.parse(raw);
      const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
      if (legacy) return JSON.parse(legacy);
      return {};
    } catch (_e) {
      return {};
    }
  }

  function persistSave(data) {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch (_e) {}
  }

  function showError(msg) {
    const el = document.getElementById("error-overlay");
    if (el) {
      el.textContent = msg;
      el.classList.remove("hidden");
    }
  }

  function boot() {
    try {
      const C = window.BW.Config;
      const canvas = document.getElementById("game-canvas");
      const hudPortrait = document.getElementById("hud-portrait");
      const hudName = document.getElementById("hud-player-name");
      const hudSub = document.getElementById("hud-room-sub");
      const hudStandSub = document.getElementById("hud-stand-sub");
      const hudStatus = document.getElementById("hud-lobby-status");
      const hudCoins = document.getElementById("hud-coins");
      const btnSettings = document.getElementById("btn-settings");

      const chatPanel = document.getElementById("chat-panel");
      const chatToggle = document.getElementById("chat-toggle");
      const chatLog = document.getElementById("chat-log");
      const chatForm = document.getElementById("chat-form");
      const chatInput = document.getElementById("chat-input");

      const modalOverlay = document.getElementById("modal-overlay");
      const modalTitle = document.getElementById("modal-title");
      const modalBody = document.getElementById("modal-body");
      const modalCloseBtn = document.getElementById("modal-close-btn");

      const settingsOverlay = document.getElementById("settings-overlay");
      const settingsCloseBtn = document.getElementById("settings-close-btn");
      const settingsMusicToggle = document.getElementById("settings-music-toggle");
      const settingsMusicVol = document.getElementById("settings-music-vol");
      const settingsMusicVolVal = document.getElementById("settings-music-vol-val");
      const settingsSfxVol = document.getElementById("settings-sfx-vol");
      const settingsSfxVolVal = document.getElementById("settings-sfx-vol-val");
      const settingsTrackPrev = document.getElementById("settings-track-prev");
      const settingsTrackNext = document.getElementById("settings-track-next");
      const settingsTrackTitle = document.getElementById("settings-track-title");
      const settingsTrackList = document.getElementById("settings-track-list");
      const settingsResetSave = document.getElementById("settings-reset-save");

      const save = loadSave();
      let selectedChar = C.CHARACTER_META[save.charId] ? save.charId : "jotaro";
      const standMetaMap = C.STAND_META || {};
      const fallbackStand =
        (C.CHARACTER_META[selectedChar] && C.CHARACTER_META[selectedChar].defaultStand) || "star_platinum";
      let selectedStand = standMetaMap[save.standId]
        ? save.standId
        : (standMetaMap[fallbackStand] ? fallbackStand : Object.keys(standMetaMap)[0] || "star_platinum");
      let coins = Number.isFinite(save.coins) ? save.coins : 200;
      const upgrades = Object.assign({ hp: 0, power: 0, speed: 0, meter: 0 }, save.upgrades || {});
      const skills = Object.assign({}, save.skills || {});
      const completedEps = new Set(save.completedEps || []);
      const routeFlags = Object.assign({}, save.routeFlags || {});
      let selectedArena = save.arena || "mansion";

      // Один раз строим спрайты и переиспользуем кэшированные Стенды (без двойной сборки!)
      const charSprites = window.BW.CharacterSprites.build();
      const standSprites = window.BW.CharacterSprites.getStands();
      const envSprites = window.BW.EnvSprites.build();
      const audio = window.BW.Audio.create();
      const network = window.BW.Network.create(C.NETWORK_URL);
      const input = window.BW.Input.create();
      const renderer = window.BW.Renderer.create(canvas, envSprites, charSprites);
      const battle = window.BW.Battle.create(charSprites, audio, standSprites);

      try {
        if (Number.isFinite(save.musicVol)) audio.setMusicVolume(save.musicVol);
        if (Number.isFinite(save.sfxVol)) audio.setSfxVolume(save.sfxVol);
        if (typeof save.musicMuted === "boolean") audio.setMuted(save.musicMuted);
        if (Number.isFinite(save.trackIdx)) audio.setTrack(save.trackIdx, false);
      } catch (_e) {}

      const dialogue = window.BW.Dialogue.create(function (key) {
        if (charSprites[key]) return charSprites[key].battlePortrait || charSprites[key].portrait;
        if (standSprites[key]) return standSprites[key].portrait;
        if (envSprites.icons[key]) return envSprites.icons[key];
        return null;
      }, audio);

      const player = window.BW.Player.create();
      player.spriteKey = selectedChar;
      const lobbyNpcs = window.BW.Npcs.createLobbyNpcs();
      let storyNpcs = [];
      let currentScene = "lobby";
      let activeMap = window.BW.LobbyMap.LOBBY;
      let camera = window.BW.Camera.create(activeMap.width, activeMap.height);
      let bgDirty = true;

      function saveNow() {
        persistSave({
          charId: selectedChar,
          standId: selectedStand,
          coins,
          upgrades,
          skills,
          completedEps: Array.from(completedEps),
          routeFlags,
          arena: selectedArena,
          musicVol: audio.getMusicVolume(),
          sfxVol: audio.getSfxVolume(),
          musicMuted: audio.isMuted(),
          trackIdx: audio.getTrackIndex(),
        });
      }

      function isInputFocused() {
        const el = document.activeElement;
        return el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
      }

      function getBattleBonuses(extra) {
        return {
          bonusHp: (extra && extra.bonusHp ? extra.bonusHp : 0) + (upgrades.hp || 0) * 14,
          bonusDamage: (extra && extra.bonusDamage ? extra.bonusDamage : 0) + (upgrades.power || 0) * 2,
          bonusSpeed: (upgrades.speed || 0) * 10,
          meterGainMult: 1 + (upgrades.meter || 0) * 0.2,
          startMeter: (extra && extra.startMeter ? extra.startMeter : 30) + (skills.stand_surge || 0) * 10,
          skills: Object.assign({}, skills),
        };
      }

      let lastStatusText = "";
      function updateHud() {
        const meta = C.CHARACTER_META[selectedChar];
        const standMeta = C.STAND_META[selectedStand] || C.STAND_META.star_platinum;
        const ctx = hudPortrait.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, 32, 32);
        ctx.drawImage(charSprites[selectedChar].portrait, 0, 0, 32, 32);
        hudName.textContent = meta.name;
        hudSub.textContent =
          currentScene === "personal_room" ? meta.roomTheme.label :
          currentScene === "story_scene" ? (activeMap.theme ? activeMap.theme.label : "Сюжет") :
          currentScene === "battle" ? "Арена · HFTF Поединок" : "Зал Заката · Лобби";
        if (hudStandSub) hudStandSub.textContent = "Стенд: " + standMeta.name;
        if (hudCoins) hudCoins.textContent = "★ " + coins;

        const stText = network.getStatusText();
        if (stText !== lastStatusText) {
          lastStatusText = stText;
          hudStatus.textContent = "";
          const dot = document.createElement("span");
          dot.className = "status-dot" + (network.isConnected() ? " online" : "");
          dot.setAttribute("aria-hidden", "true");
          hudStatus.appendChild(dot);
          hudStatus.appendChild(document.createTextNode(stText));
        }
      }

      function appendChat(msg) {
        const row = document.createElement("div");
        row.className = "chat-msg" + (msg.system ? " chat-msg--system" : "");
        if (msg.system) row.textContent = "* " + msg.text;
        else {
          const name = document.createElement("span");
          name.className = "chat-msg__name";
          name.textContent = msg.name + ": ";
          row.appendChild(name);
          row.appendChild(document.createTextNode(msg.text));
        }
        chatLog.appendChild(row);
        chatLog.scrollTop = chatLog.scrollHeight;
      }

      network.onChat(appendChat);
      network.onPlayerCount(updateHud);
      network.connect();
      appendChat({ system: true, text: "Локальный режим. Онлайн (до 12 игроков): запустите server/server.js." });

      chatToggle.addEventListener("click", function () {
        chatPanel.classList.toggle("collapsed");
        chatToggle.textContent = chatPanel.classList.contains("collapsed") ? "+" : "−";
      });
      chatForm.addEventListener("submit", function (e) {
        e.preventDefault();
        audio.unlock();
        if (chatInput.value.trim()) network.sendChat(chatInput.value);
        chatInput.value = "";
        chatInput.blur();
      });

      // ================= НЕУБИВАЕМЫЕ НАСТРОЙКИ (КНОПКА + [P]) =================
      function syncSettingsUi() {
        try {
          const mv = Math.round(audio.getMusicVolume() * 100);
          const sv = Math.round(audio.getSfxVolume() * 100);
          if (settingsMusicToggle) settingsMusicToggle.textContent = audio.isMuted() ? "♪ ВЫКЛ" : "♪ ВКЛ";
          if (settingsMusicVol) settingsMusicVol.value = String(mv);
          if (settingsMusicVolVal) settingsMusicVolVal.textContent = mv + "%";
          if (settingsSfxVol) settingsSfxVol.value = String(sv);
          if (settingsSfxVolVal) settingsSfxVolVal.textContent = sv + "%";
          const ti = audio.getTrackInfo();
          if (settingsTrackTitle) settingsTrackTitle.textContent = ti.title + " · " + ti.section + " (" + ti.bpm + " BPM)";

          if (settingsTrackList) {
            settingsTrackList.innerHTML = "";
            const activeIdx = audio.getTrackIndex();
            for (const tr of audio.getTracks()) {
              const btn = document.createElement("button");
              btn.type = "button";
              btn.className = "track-item" + (tr.index === activeIdx ? " active" : "");
              const left = document.createElement("span");
              left.textContent = (tr.index + 1) + ". " + tr.title;
              const right = document.createElement("span");
              right.textContent = tr.bpm + " BPM";
              btn.appendChild(left);
              btn.appendChild(right);
              btn.addEventListener("click", function () {
                audio.setTrack(tr.index, true);
                audio.playSfx("select");
                saveNow();
                syncSettingsUi();
              });
              settingsTrackList.appendChild(btn);
            }
          }
        } catch (_e) {}
      }

      function openSettings(e) {
        if (e && e.stopPropagation) e.stopPropagation();
        if (!settingsOverlay) return;
        // Сначала всегда показываем окно, потом трогаем Web Audio
        settingsOverlay.classList.remove("hidden");
        bgDirty = true;
        try { audio.unlock(); } catch (_err) {}
        syncSettingsUi();
        try { audio.playSfx("select"); } catch (_err) {}
      }
      function closeSettings() {
        if (settingsOverlay) settingsOverlay.classList.add("hidden");
        bgDirty = true;
      }

      if (btnSettings) btnSettings.addEventListener("click", openSettings);
      if (settingsCloseBtn) settingsCloseBtn.addEventListener("click", closeSettings);
      if (settingsOverlay) settingsOverlay.addEventListener("click", function (e) { if (e.target === settingsOverlay) closeSettings(); });
      if (settingsMusicToggle) settingsMusicToggle.addEventListener("click", function () { try { audio.toggleMute(); } catch (_e) {} saveNow(); syncSettingsUi(); });
      if (settingsMusicVol) settingsMusicVol.addEventListener("input", function () {
        try { audio.unlock(); audio.setMusicVolume(Number(settingsMusicVol.value) / 100); } catch (_e) {}
        if (settingsMusicVolVal) settingsMusicVolVal.textContent = settingsMusicVol.value + "%";
        saveNow();
      });
      if (settingsSfxVol) settingsSfxVol.addEventListener("input", function () {
        try { audio.unlock(); audio.setSfxVolume(Number(settingsSfxVol.value) / 100); } catch (_e) {}
        if (settingsSfxVolVal) settingsSfxVolVal.textContent = settingsSfxVol.value + "%";
        saveNow();
      });
      if (settingsTrackPrev) settingsTrackPrev.addEventListener("click", function () { try { audio.prevTrack(); } catch (_e) {} saveNow(); syncSettingsUi(); });
      if (settingsTrackNext) settingsTrackNext.addEventListener("click", function () { try { audio.nextTrack(); } catch (_e) {} saveNow(); syncSettingsUi(); });
      if (settingsResetSave) settingsResetSave.addEventListener("click", function () {
        if (!window.confirm("Сбросить весь прогресс, монеты, прокачку и скиллы?")) return;
        try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(LEGACY_SAVE_KEY); } catch (_e) {}
        selectedChar = "jotaro"; selectedStand = "star_platinum"; coins = 200;
        Object.assign(upgrades, { hp: 0, power: 0, speed: 0, meter: 0 });
        for (const k of Object.keys(skills)) delete skills[k];
        completedEps.clear();
        for (const k of Object.keys(routeFlags)) delete routeFlags[k];
        player.spriteKey = selectedChar;
        closeSettings();
        enterLobby();
        appendChat({ system: true, text: "Сохранение сброшено. Начальный баланс: 200 ★." });
      });

      window.addEventListener("pointerdown", function () { try { audio.unlock(); } catch (_e) {} }, { once: true });
      window.addEventListener("keydown", function (e) {
        try { audio.unlock(); } catch (_err) {}
        if (!isInputFocused() && e.code === "KeyP" && !e.repeat) {
          if (settingsOverlay && settingsOverlay.classList.contains("hidden")) openSettings();
          else closeSettings();
          return;
        }
        if (dialogue.isOpen() && !isInputFocused()) {
          if (e.code === "ArrowUp" || e.code === "KeyW") dialogue.moveChoice(-1);
          if (e.code === "ArrowDown" || e.code === "KeyS") dialogue.moveChoice(1);
          if (dialogue.hasChoices() && e.code.startsWith("Digit")) {
            const num = Number(e.code.replace("Digit", ""));
            if (num >= 1 && num <= 9) dialogue.selectChoice(num - 1);
          }
        }
      });

      function openModal(title, builder) {
        modalTitle.textContent = title;
        modalBody.innerHTML = "";
        builder(modalBody);
        modalOverlay.classList.remove("hidden");
        bgDirty = true;
        try { audio.playSfx("select"); } catch (_e) {}
      }
      function closeModal() {
        modalOverlay.classList.add("hidden");
        bgDirty = true;
      }
      modalCloseBtn.addEventListener("click", closeModal);
      modalOverlay.addEventListener("click", function (e) { if (e.target === modalOverlay) closeModal(); });

      function makeCardInfo(titleText, subText, statsText) {
        const info = document.createElement("div");
        const title = document.createElement("div");
        title.className = "picker-card__name";
        title.textContent = titleText;
        const sub = document.createElement("div");
        sub.className = "picker-card__sub";
        sub.textContent = subText;
        info.appendChild(title);
        info.appendChild(sub);
        if (statsText) {
          const st = document.createElement("div");
          st.className = "picker-card__stats";
          st.textContent = statsText;
          info.appendChild(st);
        }
        return info;
      }

      // ================= ЗЕРКАЛО (ПЕРСОНАЖ / СТЕНД / ПРИЁМЫ) БЕЗ ЛАГОВ И ТЕЛЕПОРТА =================
      function openCharacterPicker(initialTab) {
        let activeTab = initialTab || "char";
        openModal("ЗЕРКАЛО · ПЕРСОНАЖ, СТЕНД И ПРИЁМЫ", function (body) {
          function drawContent() {
            body.innerHTML = "";
            const tabs = document.createElement("div");
            tabs.className = "picker-tabs";
            [["char", "Персонаж"], ["stand", "Стенд"], ["moves", "Приёмы"]].forEach(function (pair) {
              const t = document.createElement("button");
              t.type = "button";
              t.className = "picker-tab" + (activeTab === pair[0] ? " active" : "");
              t.textContent = pair[1];
              t.addEventListener("click", function () {
                activeTab = pair[0];
                try { audio.playSfx("select"); } catch (_e) {}
                drawContent();
              });
              tabs.appendChild(t);
            });
            body.appendChild(tabs);

            if (activeTab === "moves") {
              const sm = C.STAND_META[selectedStand] || C.STAND_META.star_platinum;
              const mg = document.createElement("div");
              mg.className = "movelist-grid";
              for (const mv of sm.movelist || []) {
                const mc = document.createElement("div");
                mc.className = "movelist-card";
                const top = document.createElement("div");
                top.className = "movelist-card__top";
                const nm = document.createElement("span");
                nm.className = "movelist-card__name";
                nm.textContent = mv.name;
                const key = document.createElement("span");
                key.className = "movelist-card__key";
                key.textContent = mv.key;
                top.appendChild(nm); top.appendChild(key);
                const desc = document.createElement("div");
                desc.className = "movelist-card__desc";
                desc.textContent = mv.desc;
                mc.appendChild(top); mc.appendChild(desc);
                mg.appendChild(mc);
              }
              body.appendChild(mg);
            } else {
              const grid = document.createElement("div");
              grid.className = "picker-grid";
              if (activeTab === "char") {
                for (const id of C.CHARACTER_ORDER) {
                  const meta = C.CHARACTER_META[id];
                  const card = document.createElement("button");
                  card.type = "button";
                  card.className = "picker-card" + (id === selectedChar ? " active" : "");
                  const c = document.createElement("canvas");
                  c.width = 48; c.height = 48;
                  const cctx = c.getContext("2d"); cctx.imageSmoothingEnabled = false;
                  const port = charSprites[id] && (charSprites[id].battlePortrait || charSprites[id].portrait);
                  if (port) cctx.drawImage(port, 0, 0, 48, 48);
                  card.appendChild(c);
                  card.appendChild(makeCardInfo(meta.name, meta.standName + " · " + meta.role, "HP " + meta.stats.hp + " · ATK " + meta.stats.power + " · SPD " + meta.stats.speed));
                  card.addEventListener("click", function () {
                    selectedChar = id;
                    selectedStand =
                      (C.STAND_META && C.STAND_META[meta.defaultStand])
                        ? meta.defaultStand
                        : (selectedStand || "star_platinum");
                    player.spriteKey = id;
                    // БЕЗ телепорта и camera.resize() — просто мгновенно обновляем стиль комнаты!
                    if (currentScene === "personal_room") activeMap = window.BW.LobbyMap.buildPersonalRoom(selectedChar);
                    bgDirty = true;
                    saveNow();
                    try { audio.playSfx("confirm"); } catch (_e) {}
                    updateHud();
                    drawContent();
                  });
                  grid.appendChild(card);
                }
              } else {
                for (const sid of C.STAND_ORDER) {
                  const sm = C.STAND_META[sid];
                  const card = document.createElement("button");
                  card.type = "button";
                  card.className = "picker-card" + (sid === selectedStand ? " active" : "");
                  const c = document.createElement("canvas");
                  c.width = 48; c.height = 48;
                  const cctx = c.getContext("2d"); cctx.imageSmoothingEnabled = false;
                  const spr = standSprites[sid] && standSprites[sid].portrait;
                  if (spr) cctx.drawImage(spr, 0, 0, 48, 48);
                  card.appendChild(c);
                  card.appendChild(makeCardInfo(sm.name, sm.role, "Спец: " + sm.special1 + " · " + sm.special2));
                  card.addEventListener("click", function () {
                    selectedStand = sid;
                    saveNow();
                    try { audio.playSfx("stand_on"); } catch (_e) {}
                    updateHud();
                    drawContent();
                  });
                  grid.appendChild(card);
                }
              }
              body.appendChild(grid);
            }

            const sum = document.createElement("div");
            sum.className = "picker-summary-bar";
            const cm = C.CHARACTER_META[selectedChar] || C.CHARACTER_META.jotaro;
            const sm =
              (C.STAND_META && (C.STAND_META[selectedStand] || C.STAND_META[cm.defaultStand] || C.STAND_META.star_platinum)) ||
              { name: cm.standName || "Star Platinum" };
            sum.appendChild(document.createTextNode("Выбрано: " + cm.name + "  +  " + sm.name));
            const doneBtn = document.createElement("button");
            doneBtn.type = "button";
            doneBtn.className = "pixel-btn pixel-btn--xs";
            doneBtn.textContent = "Готово";
            doneBtn.addEventListener("click", closeModal);
            sum.appendChild(doneBtn);
            body.appendChild(sum);
          }
          drawContent();
        });
      }

      // ================= КРОВАТЬ: ПРОКАЧКА И СКИЛЛЫ =================
      function openUpgradesModal(initialTab) {
        let activeTab = initialTab || "stats";
        openModal("КРОВАТЬ · ПРОКАЧКА И МАГАЗИН СКИЛЛОВ", function (body) {
          function drawContent() {
            body.innerHTML = "";
            const tabs = document.createElement("div");
            tabs.className = "picker-tabs";
            [["stats", "Прокачка героя"], ["skills", "Скиллы (покупка / ап)"]].forEach(function (pair) {
              const t = document.createElement("button");
              t.type = "button";
              t.className = "picker-tab" + (activeTab === pair[0] ? " active" : "");
              t.textContent = pair[1];
              t.addEventListener("click", function () { activeTab = pair[0]; audio.playSfx("select"); drawContent(); });
              tabs.appendChild(t);
            });
            const coinBadge = document.createElement("span");
            coinBadge.className = "coins-banner";
            coinBadge.textContent = "Баланс: ★ " + coins;
            tabs.appendChild(coinBadge);
            body.appendChild(tabs);

            const grid = document.createElement("div");
            grid.className = "upgrade-grid";
            const list = activeTab === "stats" ? C.UPGRADES : C.SKILLS;
            for (const item of list) {
              const isStat = activeTab === "stats";
              const lvl = isStat ? (upgrades[item.id] || 0) : (skills[item.id] || 0);
              const owned = lvl > 0;
              const maxed = lvl >= item.maxLevel;
              const cost = isStat
                ? item.baseCost + lvl * item.costStep
                : (owned ? item.upgradeBase + (lvl - 1) * item.upgradeStep : item.cost);

              const card = document.createElement("div");
              card.className = "upgrade-card" + (!isStat && owned ? " equipped" : "");
              const top = document.createElement("div"); top.className = "upgrade-card__top";
              const nm = document.createElement("span"); nm.className = "upgrade-card__name"; nm.textContent = item.name;
              const tag = document.createElement("span"); tag.className = "upgrade-card__tag";
              tag.textContent = isStat ? "УР. " + lvl + "/" + item.maxLevel : (owned ? "УР. " + lvl : item.keyHint);
              top.appendChild(nm); top.appendChild(tag);

              const desc = document.createElement("div"); desc.className = "upgrade-card__desc"; desc.textContent = item.desc;
              const pips = document.createElement("div"); pips.className = "upgrade-pips";
              for (let i = 0; i < item.maxLevel; i++) {
                const p = document.createElement("span");
                p.className = "upgrade-pip" + (i < lvl ? " filled" : "");
                pips.appendChild(p);
              }
              const actions = document.createElement("div"); actions.className = "upgrade-card__actions";
              const info = document.createElement("span"); info.style.fontSize = "12px"; info.style.color = isStat ? "#dec8a0" : "#b98cff";
              info.textContent = isStat ? "Бонус: +" + lvl * item.perLevel : item.keyHint;
              const btn = document.createElement("button"); btn.type = "button"; btn.className = "pixel-btn pixel-btn--xs";
              btn.disabled = maxed || coins < cost;
              btn.textContent = maxed ? "МАКС." : isStat || owned ? "Улучшить · ★ " + cost : "Купить · ★ " + cost;
              btn.addEventListener("click", function () {
                if (maxed || coins < cost) { audio.playSfx("error"); return; }
                coins -= cost;
                if (isStat) upgrades[item.id] = lvl + 1;
                else skills[item.id] = lvl + 1;
                saveNow(); updateHud();
                audio.playSfx(isStat || owned ? "upgrade" : "buy");
                drawContent();
              });
              actions.appendChild(info); actions.appendChild(btn);
              card.appendChild(top); card.appendChild(desc); card.appendChild(pips); card.appendChild(actions);
              grid.appendChild(card);
            }
            body.appendChild(grid);
          }
          drawContent();
        });
      }

      // ================= АРЕНА HFTF (10 АРЕН И ВСЕ 7 БОЙЦОВ) =================
      function openArenaPicker() {
        openModal("АРЕНА HFTF · ВЫБЕРИ АРЕНУ И ПРОТИВНИКА", function (body) {
          const arenaRow = document.createElement("div");
          arenaRow.className = "picker-tabs";
          for (const ar of C.ARENA_LIST) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "picker-tab" + (ar.id === selectedArena ? " active" : "");
            btn.textContent = ar.name;
            btn.addEventListener("click", function () {
              selectedArena = ar.id; saveNow(); audio.playSfx("select"); openArenaPicker();
            });
            arenaRow.appendChild(btn);
          }
          body.appendChild(arenaRow);

          const grid = document.createElement("div");
          grid.className = "picker-grid";
          for (const id of C.CHARACTER_ORDER) {
            const meta = C.CHARACTER_META[id];
            const card = document.createElement("button");
            card.type = "button"; card.className = "picker-card";
            const c = document.createElement("canvas"); c.width = 48; c.height = 48;
            const cctx = c.getContext("2d"); cctx.imageSmoothingEnabled = false;
            const port = charSprites[id] && (charSprites[id].battlePortrait || charSprites[id].portrait);
            if (port) cctx.drawImage(port, 0, 0, 48, 48);
            card.appendChild(c);
            card.appendChild(makeCardInfo("vs " + meta.shortName, meta.standName + " · до 2 побед", "Награда: +70 ★"));
            card.addEventListener("click", function () {
              closeModal();
              startBattle(
                Object.assign({
                  arena: selectedArena, playerId: selectedChar, standId: selectedStand,
                  enemyId: id, enemyStandId: meta.defaultStand, enemyName: meta.name,
                  roundsToWin: 2, banner: "ДУЭЛЬ!",
                }, getBattleBonuses()),
                function (res) {
                  if (res === "win") { coins += 70; appendChat({ system: true, text: "Победа на арене! +70 ★." }); }
                  else if (res === "lose") { coins += 20; appendChat({ system: true, text: "Бой завершён. +20 ★." }); }
                  saveNow(); enterLobby();
                }
              );
            });
            grid.appendChild(card);
          }
          body.appendChild(grid);
        });
      }

      // ================= СЮЖЕТ (ВСЕ 10 СЕРИЙ) =================
      function openStoryPicker() {
        openModal("СЮЖЕТ · ЧАСТЬ 3 (СЕРИИ 1–10)", function (body) {
          const grid = document.createElement("div");
          grid.className = "picker-grid";
          for (const ep of window.BW.Story.EPISODES) {
            const done = completedEps.has(ep.id);
            const card = document.createElement("button");
            card.type = "button";
            card.className = "picker-card" + (done ? " active" : "");
            card.appendChild(makeCardInfo("Серия " + ep.num + ": " + ep.title, ep.subtitle + (done ? " · ★ ПРОЙДЕНО" : ""), "Награда: +" + ep.coinReward + " ★"));
            card.addEventListener("click", function () { closeModal(); playEpisode(ep); });
            grid.appendChild(card);
          }
          body.appendChild(grid);
        });
      }

      function playDialogueSequence(seq, afterAll, onCancel) {
        if (!seq || !seq.length) { if (afterAll) afterAll(); return; }
        let i = 0;
        function step() {
          if (i >= seq.length) { if (afterAll) afterAll(); return; }
          const item = seq[i++];
          dialogue.open({ speaker: item.speaker, role: item.role || "", portraitKey: item.portrait, voicePitch: item.pitch, voiceWave: item.wave, lines: item.lines, onClose: step, onCancel });
        }
        step();
      }

      function runStoryQuestions(questions, bonusAcc, afterAll, onCancel) {
        let qIdx = 0;
        function askNext() {
          if (qIdx >= questions.length) { if (afterAll) afterAll(bonusAcc); return; }
          const q = questions[qIdx++];
          dialogue.open({
            speaker: q.speaker, role: q.role || "", portraitKey: q.portrait,
            voicePitch: q.pitch, voiceWave: q.wave, lines: q.lines, onCancel,
            choices: q.choices.map(function (ch) {
              return {
                label: ch.label, hint: ch.hint,
                onSelect: function () {
                  bonusAcc.bonusDamage += ch.bonusDamage || 0;
                  bonusAcc.bonusHp += ch.bonusHp || 0;
                  bonusAcc.startMeter += ch.startMeter || 0;
                  if (ch.route) bonusAcc.lastRoute = ch.route;
                  playDialogueSequence(ch.reply, askNext, onCancel);
                },
              };
            }),
          });
        }
        askNext();
      }

      function enterStoryScene(ep) {
        currentScene = "story_scene";
        activeMap = window.BW.LobbyMap.buildStoryMap(ep.id);
        camera = window.BW.Camera.create(activeMap.width, activeMap.height);
        camera.resize(canvas);
        const sp = ep.playerSpawn || { x: 256, y: 134, facing: "down" };
        player.x = sp.x; player.y = sp.y; player.facing = sp.facing || "down"; player.moving = false;
        storyNpcs = (ep.sceneChars || []).map(function (sc, idx) {
          return { id: sc.id, name: sc.name, spriteKey: sc.spriteKey, x: sc.x, y: sc.y, facing: sc.facing || "up", defaultFacing: sc.facing || "up", phase: idx * 1.2, showName: true };
        });
        camera.snapTo(player.x, player.y);
        chatPanel.classList.add("hidden");
        audio.setMusicMode("story");
        bgDirty = true;
        updateHud();
      }

      function playEpisode(ep) {
        enterStoryScene(ep);
        const cancelToLobby = function () { chatPanel.classList.remove("hidden"); enterLobby(); };
        const bonusAcc = { bonusDamage: 0, bonusHp: 0, startMeter: 0, lastRoute: "calm" };
        playDialogueSequence(ep.intro, function () {
          runStoryQuestions(ep.questions || [], bonusAcc, function (acc) {
            if (acc.lastRoute) routeFlags[ep.id] = acc.lastRoute;
            playDialogueSequence(ep.preBattle || [], function () {
              startBattle(
                Object.assign({
                  arena: ep.arena, playerId: selectedChar, standId: selectedStand,
                  enemyId: ep.enemyId, enemyHp: ep.enemyHp, enemyName: ep.enemyName,
                  roundsToWin: 1, banner: "СЕРИЯ " + ep.num + ": В БОЙ!",
                }, getBattleBonuses({ bonusHp: acc.bonusHp, bonusDamage: acc.bonusDamage, startMeter: acc.startMeter })),
                function (result) {
                  if (result === "win") {
                    completedEps.add(ep.id);
                    coins += ep.coinReward || 120;
                    saveNow();
                    const nextEp = window.BW.Story.getNextEpisode(ep.id);
                    enterLobby();
                    const winChoices = [];
                    if (nextEp) winChoices.push({ label: "Далее: Серия " + nextEp.num + " «" + nextEp.title + "»", hint: "Продолжить сюжет по аниме", onSelect: function () { playEpisode(nextEp); } });
                    winChoices.push({ label: "Вернуться в лобби", hint: "Баланс: ★ " + coins, onSelect: function () {} });
                    dialogue.open({ speaker: "Победа! (+" + ep.coinReward + " ★)", role: "Серия " + ep.num, portraitKey: selectedChar, lines: ep.outro.win, choices: winChoices });
                  } else if (result === "lose") {
                    coins += 20; saveNow(); enterLobby();
                    dialogue.open({
                      speaker: "Поражение (+20 ★)", role: "Серия " + ep.num, portraitKey: "door_story", lines: ep.outro.lose,
                      choices: [
                        { label: "Повторить серию " + ep.num, hint: "Снова в бой!", onSelect: function () { playEpisode(ep); } },
                        { label: "Вернуться в лобби", hint: "Подкачаться у кровати", onSelect: function () {} },
                      ],
                    });
                  } else enterLobby();
                }
              );
            }, cancelToLobby);
          }, cancelToLobby);
        }, cancelToLobby);
      }

      function startBattle(opts, done) {
        currentScene = "battle";
        chatPanel.classList.add("hidden");
        updateHud();
        battle.start(opts, function (res) { chatPanel.classList.remove("hidden"); if (done) done(res); });
      }

      function enterLobby() {
        currentScene = "lobby"; storyNpcs = [];
        activeMap = window.BW.LobbyMap.LOBBY;
        camera = window.BW.Camera.create(activeMap.width, activeMap.height);
        camera.resize(canvas);
        player.x = C.PLAYER.SPAWN_X; player.y = C.PLAYER.SPAWN_Y; player.facing = "up";
        camera.snapTo(player.x, player.y);
        chatPanel.classList.remove("hidden");
        audio.setMusicMode("lobby");
        try { audio.playSfx("door"); } catch (_e) {}
        bgDirty = true;
        updateHud();
      }

      function enterPersonalRoom() {
        currentScene = "personal_room"; storyNpcs = [];
        activeMap = window.BW.LobbyMap.buildPersonalRoom(selectedChar);
        camera = window.BW.Camera.create(activeMap.width, activeMap.height);
        camera.resize(canvas);
        player.x = 256; player.y = 286; player.facing = "up";
        camera.snapTo(player.x, player.y);
        try { audio.playSfx("door"); } catch (_e) {}
        bgDirty = true;
        updateHud();
      }

      const particles = [];
      let pTimer = 0;
      for (let i = 0; i < 16; i++) {
        particles.push({ kind: "mote", x: 60 + Math.random() * 620, y: 80 + Math.random() * 340, vx: (Math.random() - 0.5) * 6, vy: -4 - Math.random() * 5, life: Math.random() * 5, maxLife: 5 + Math.random() * 3, size: Math.random() > 0.6 ? 2 : 1, color: "#ffe494", alpha: 0.4 });
      }
      function spawnDust(x, y) {
        if (particles.length < 36) particles.push({ kind: "dust", x, y, vx: (Math.random() - 0.5) * 14, vy: -7, life: 0, maxLife: 0.32, size: 2, color: "#ebd2a8", alpha: 0.65 });
        audio.playSfx("step");
      }

      function updateParticles(dt) {
        pTimer += dt;
        if (pTimer >= 0.12) {
          pTimer = 0;
          if (currentScene === "lobby" && particles.length < 36) {
            const side = Math.random() > 0.5 ? 1 : -1;
            particles.push({ kind: "water", x: 384 + side * 4, y: 220, vx: side * 18, vy: -24, gravity: 78, life: 0, maxLife: 0.5, size: 1, color: "#c9f2ee", alpha: 0.85 });
          } else if (currentScene === "story_scene" && activeMap.storyKind === "fire_cell" && particles.length < 32) {
            particles.push({ kind: "ember", x: 100 + Math.random() * 310, y: 260, vx: (Math.random() - 0.5) * 18, vy: -45, life: 0, maxLife: 0.85, size: 2, color: "#ff9b38", alpha: 0.9 });
          }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i]; p.life += dt;
          if (p.life >= p.maxLife) {
            if (p.kind === "mote") { p.life = 0; p.y = activeMap.height - 40; p.x = 60 + Math.random() * (activeMap.width - 120); }
            else particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.gravity) p.vy += p.gravity * dt;
          p.alpha = p.kind === "mote" ? Math.sin((p.life / p.maxLife) * Math.PI) * 0.5 : (1 - p.life / p.maxLife) * 0.85;
        }
      }

      function findNearest() {
        let best = null, bestDist = Infinity;
        const npcs = currentScene === "lobby" ? lobbyNpcs : [];
        for (const n of npcs) {
          const d = Math.hypot(player.x - n.x, player.y - n.y);
          if (d <= n.interactRadius && d < bestDist) { bestDist = d; best = { type: "npc", entity: n, label: n.name.split(" ")[0], promptX: n.x, promptY: n.y - 36 }; }
        }
        if (currentScene === "lobby") {
          for (const dr of activeMap.doors) {
            const d = Math.hypot(player.x - dr.interactX, player.y - dr.interactY);
            if (d <= 48 && d < bestDist) { bestDist = d; best = { type: "door", entity: dr, label: dr.title, promptX: dr.interactX, promptY: 66 }; }
          }
        }
        for (const obj of activeMap.interactables || []) {
          const d = Math.hypot(player.x - obj.x, player.y - obj.y);
          if (d <= obj.radius && d < bestDist) { bestDist = d; best = { type: "obj", entity: obj, label: obj.title, promptX: obj.x, promptY: obj.promptY || obj.y - 24 }; }
        }
        return best;
      }

      function handleInteract(target) {
        if (!target) return;
        const e = target.entity;
        if (target.type === "npc") {
          e.facing = Math.abs(player.x - e.x) > Math.abs(player.y - e.y) ? (player.x >= e.x ? "right" : "left") : (player.y >= e.y ? "down" : "up");
          const meta = C.CHARACTER_META[e.spriteKey] || { voicePitch: 175, voiceWave: "square" };
          dialogue.open({ speaker: e.name, role: e.role, portraitKey: e.spriteKey, voicePitch: meta.voicePitch, voiceWave: meta.voiceWave, lines: e.getDialogue(e), onClose: function () { e.facing = e.defaultFacing; } });
        } else if (target.type === "door") {
          if (e.action === "story") openStoryPicker();
          else if (e.action === "arena") openArenaPicker();
          else if (e.action === "personal") enterPersonalRoom();
          else dialogue.open({ speaker: e.title, role: e.role, portraitKey: e.icon, lines: e.lines });
        } else if (e.action === "next_track") {
          audio.nextTrack(); saveNow();
          const ti = audio.getTrackInfo();
          appendChat({ system: true, text: "Граммофон: «" + ti.title + "» (" + ti.bpm + " BPM)." });
        } else if (e.action === "pick_char") openCharacterPicker("char");
        else if (e.action === "open_upgrades") openUpgradesModal("stats");
        else if (e.action === "exit_lobby") enterLobby();
        else dialogue.open({ speaker: e.title, role: e.role, portraitKey: e.icon, lines: e.lines });
      }

      function onResize() {
        camera.resize(canvas);
        camera.snapTo(player.x, player.y);
        bgDirty = true;
      }
      onResize();
      updateHud();
      window.addEventListener("resize", onResize);

      let lastTime = performance.now(), elapsed = 0, hudTick = 0;

      function loop(now) {
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now; elapsed += dt; hudTick += dt;
        network.tickTimers(dt);

        const settingsOpen = settingsOverlay && !settingsOverlay.classList.contains("hidden");
        const modalOpen = !modalOverlay.classList.contains("hidden");

        if (hudTick > 0.8 && !settingsOpen && !modalOpen) { hudTick = 0; updateHud(); }

        if (currentScene === "battle") {
          if (settingsOpen) {
            if (input.consumeClose()) closeSettings();
            requestAnimationFrame(loop); return;
          }
          battle.update(dt);
          battle.render(canvas);
          requestAnimationFrame(loop); return;
        }

        // Пауза 60 FPS перерисовки мира, когда открыто зеркало / настройки / кровать (убирает лаги!)
        if (settingsOpen || modalOpen) {
          if (input.consumeClose()) { if (settingsOpen) closeSettings(); else closeModal(); }
          input.consumeInteract();
          player.moving = false;
          if (bgDirty) {
            bgDirty = false;
            renderer.render({
              map: activeMap, isPersonal: currentScene === "personal_room", camera: camera.state,
              player, npcs: currentScene === "lobby" ? lobbyNpcs : storyNpcs,
              remotes: currentScene === "lobby" ? network.getRemotePlayers("lobby") : [],
              particles, nearestInteract: null, time: elapsed, dialogueOpen: true,
            });
          }
          requestAnimationFrame(loop); return;
        }

        if (isInputFocused()) { input.consumeInteract(); input.consumeClose(); player.moving = false; }
        else if (dialogue.isOpen()) {
          if (input.consumeClose()) dialogue.close();
          else if (input.consumeInteract()) dialogue.advance();
          dialogue.update(dt); player.moving = false;
        } else {
          input.consumeClose();
          const colliders = (activeMap.props || []).map(function (p) { return p.collider; }).filter(Boolean);
          const activeNpcs = currentScene === "lobby" ? lobbyNpcs : storyNpcs;
          for (const n of activeNpcs) colliders.push({ x: n.x - 6, y: n.y - 4, w: 12, h: 7 });
          window.BW.Player.update(player, dt, input.getMoveVector(), colliders, activeMap.bounds, spawnDust);
          const nearest = findNearest();
          if (input.consumeInteract() && nearest) handleInteract(nearest);
          if (currentScene !== "story_scene") {
            network.sendState({
              name: C.CHARACTER_META[selectedChar].shortName, charId: selectedChar,
              room: currentScene === "personal_room" ? "room_" + selectedChar : "lobby",
              x: Math.round(player.x), y: Math.round(player.y), facing: player.facing, moving: player.moving,
            });
          }
          camera.update(dt, player.x, player.y);
          updateParticles(dt);
          renderer.render({
            map: activeMap, isPersonal: currentScene === "personal_room", camera: camera.state,
            player, npcs: activeNpcs, remotes: currentScene === "lobby" ? network.getRemotePlayers("lobby") : [],
            particles, nearestInteract: nearest, time: elapsed, dialogueOpen: false,
          });
          requestAnimationFrame(loop); return;
        }

        camera.update(dt, player.x, player.y);
        updateParticles(dt);
        renderer.render({
          map: activeMap, isPersonal: currentScene === "personal_room", camera: camera.state,
          player, npcs: currentScene === "lobby" ? lobbyNpcs : storyNpcs,
          remotes: currentScene === "lobby" ? network.getRemotePlayers("lobby") : [],
          particles, nearestInteract: null, time: elapsed, dialogueOpen: true,
        });
        requestAnimationFrame(loop);
      }

      window.BW.getDebugState = function () {
        return { scene: currentScene, charId: selectedChar, standId: selectedStand, coins, upgrades, skills, completedEps: Array.from(completedEps), routeFlags, online: network.isConnected() };
      };
      requestAnimationFrame(loop);
    } catch (err) {
      console.error(err);
      showError("Ошибка запуска BIZARRE WORLD: " + err.message);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();