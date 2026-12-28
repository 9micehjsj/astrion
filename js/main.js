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
      let selectedStand =
        C.STAND_META[save.standId] ? save.standId : C.CHARACTER_META[selectedChar].defaultStand;
      let coins = Number.isFinite(save.coins) ? save.coins : 200;
      const upgrades = Object.assign({ hp: 0, power: 0, speed: 0, meter: 0 }, save.upgrades || {});
      const skills = Object.assign({}, save.skills || {});
      const completedEps = new Set(save.completedEps || []);
      const routeFlags = Object.assign({}, save.routeFlags || {});
      let selectedArena = save.arena || "mansion";

      const charSprites = window.BW.CharacterSprites.build();
      const standSprites = window.BW.CharacterSprites.buildStands();
      const envSprites = window.BW.EnvSprites.build();
      const audio = window.BW.Audio.create();
      const network = window.BW.Network.create(C.NETWORK_URL);
      const input = window.BW.Input.create();
      const renderer = window.BW.Renderer.create(canvas, envSprites, charSprites);
      const battle = window.BW.Battle.create(charSprites, audio, standSprites);

      if (Number.isFinite(save.musicVol)) audio.setMusicVolume(save.musicVol);
      if (Number.isFinite(save.sfxVol)) audio.setSfxVolume(save.sfxVol);
      if (typeof save.musicMuted === "boolean") audio.setMuted(save.musicMuted);
      if (Number.isFinite(save.trackIdx)) audio.setTrack(save.trackIdx);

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
        const hpLvl = upgrades.hp || 0;
        const powLvl = upgrades.power || 0;
        const spdLvl = upgrades.speed || 0;
        const mtrLvl = upgrades.meter || 0;
        return {
          bonusHp: (extra && extra.bonusHp ? extra.bonusHp : 0) + hpLvl * 14,
          bonusDamage: (extra && extra.bonusDamage ? extra.bonusDamage : 0) + powLvl * 2,
          bonusSpeed: spdLvl * 10,
          meterGainMult: 1 + mtrLvl * 0.2,
          startMeter: (extra && extra.startMeter ? extra.startMeter : 28) + (skills.stand_surge || 0) * 10,
          skills: Object.assign({}, skills),
        };
      }

      function updateHud() {
        const meta = C.CHARACTER_META[selectedChar];
        const standMeta = C.STAND_META[selectedStand] || C.STAND_META.star_platinum;
        const ctx = hudPortrait.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, 32, 32);
        ctx.drawImage(charSprites[selectedChar].portrait, 0, 0, 32, 32);
        hudName.textContent = meta.name;
        hudSub.textContent =
          currentScene === "personal_room"
            ? meta.roomTheme.label
            : currentScene === "story_scene"
              ? (activeMap.theme ? activeMap.theme.label : "Сюжет")
              : currentScene === "battle"
                ? "Арена · HFTF Поединок"
                : "Зал Заката · Лобби";
        if (hudStandSub) hudStandSub.textContent = "Стенд: " + standMeta.name;
        if (hudCoins) hudCoins.textContent = "★ " + coins;

        hudStatus.textContent = "";
        const dot = document.createElement("span");
        dot.className = "status-dot" + (network.isConnected() ? " online" : "");
        dot.setAttribute("aria-hidden", "true");
        hudStatus.appendChild(dot);
        hudStatus.appendChild(document.createTextNode(network.getStatusText()));
      }

      function appendChat(msg) {
        const row = document.createElement("div");
        row.className = "chat-msg" + (msg.system ? " chat-msg--system" : "");
        if (msg.system) {
          row.textContent = "* " + msg.text;
        } else {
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
      appendChat({
        system: true,
        text: "Локальный режим активен. Онлайн (до 12 игроков): запустите server/server.js.",
      });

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

      function syncSettingsUi() {
        const mv = Math.round(audio.getMusicVolume() * 100);
        const sv = Math.round(audio.getSfxVolume() * 100);
        settingsMusicToggle.textContent = audio.isMuted() ? "♪ ВЫКЛ" : "♪ ВКЛ";
        settingsMusicVol.value = String(mv);
        settingsMusicVolVal.textContent = mv + "%";
        settingsSfxVol.value = String(sv);
        settingsSfxVolVal.textContent = sv + "%";
        const ti = audio.getTrackInfo();
        settingsTrackTitle.textContent = ti.title + " · " + ti.section + " (" + ti.bpm + " BPM)";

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
            audio.setTrack(tr.index);
            audio.playSfx("select");
            saveNow();
            syncSettingsUi();
          });
          settingsTrackList.appendChild(btn);
        }
      }

      function openSettings() {
        audio.unlock();
        syncSettingsUi();
        settingsOverlay.classList.remove("hidden");
        audio.playSfx("select");
      }
      function closeSettings() {
        settingsOverlay.classList.add("hidden");
      }

      btnSettings.addEventListener("click", openSettings);
      settingsCloseBtn.addEventListener("click", closeSettings);
      settingsOverlay.addEventListener("click", function (e) {
        if (e.target === settingsOverlay) closeSettings();
      });
      settingsMusicToggle.addEventListener("click", function () {
        audio.toggleMute();
        saveNow();
        syncSettingsUi();
      });
      settingsMusicVol.addEventListener("input", function () {
        audio.unlock();
        audio.setMusicVolume(Number(settingsMusicVol.value) / 100);
        settingsMusicVolVal.textContent = settingsMusicVol.value + "%";
        saveNow();
      });
      settingsSfxVol.addEventListener("input", function () {
        audio.unlock();
        audio.setSfxVolume(Number(settingsSfxVol.value) / 100);
        settingsSfxVolVal.textContent = settingsSfxVol.value + "%";
        saveNow();
      });
      settingsTrackPrev.addEventListener("click", function () {
        audio.prevTrack();
        saveNow();
        syncSettingsUi();
      });
      settingsTrackNext.addEventListener("click", function () {
        audio.nextTrack();
        saveNow();
        syncSettingsUi();
      });
      settingsResetSave.addEventListener("click", function () {
        if (!window.confirm("Сбросить весь прогресс, монеты, прокачку и скиллы?")) return;
        try {
          localStorage.removeItem(SAVE_KEY);
          localStorage.removeItem(LEGACY_SAVE_KEY);
        } catch (_e) {}
        selectedChar = "jotaro";
        selectedStand = "star_platinum";
        coins = 200;
        Object.assign(upgrades, { hp: 0, power: 0, speed: 0, meter: 0 });
        for (const k of Object.keys(skills)) delete skills[k];
        completedEps.clear();
        for (const k of Object.keys(routeFlags)) delete routeFlags[k];
        player.spriteKey = selectedChar;
        closeSettings();
        enterLobby();
        appendChat({ system: true, text: "Сохранение сброшено. Начальный баланс: 200 ★." });
      });

      window.addEventListener("pointerdown", function () { audio.unlock(); }, { once: true });
      window.addEventListener("keydown", function (e) {
        audio.unlock();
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
        audio.playSfx("select");
      }
      function closeModal() {
        modalOverlay.classList.add("hidden");
      }
      modalCloseBtn.addEventListener("click", closeModal);
      modalOverlay.addEventListener("click", function (e) {
        if (e.target === modalOverlay) closeModal();
      });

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

      function openCharacterPicker(initialTab) {
        let activeTab = initialTab || "char";
        openModal("ЗЕРКАЛО · ВЫБОР ПЕРСОНАЖА И СТЕНДА", function (body) {
          function drawContent() {
            body.innerHTML = "";
            const tabs = document.createElement("div");
            tabs.className = "picker-tabs";

            const tabChar = document.createElement("button");
            tabChar.type = "button";
            tabChar.className = "picker-tab" + (activeTab === "char" ? " active" : "");
            tabChar.textContent = "Персонаж";
            tabChar.addEventListener("click", function () {
              activeTab = "char";
              audio.playSfx("select");
              drawContent();
            });

            const tabStand = document.createElement("button");
            tabStand.type = "button";
            tabStand.className = "picker-tab" + (activeTab === "stand" ? " active" : "");
            tabStand.textContent = "Стенд";
            tabStand.addEventListener("click", function () {
              activeTab = "stand";
              audio.playSfx("select");
              drawContent();
            });

            tabs.appendChild(tabChar);
            tabs.appendChild(tabStand);
            body.appendChild(tabs);

            const grid = document.createElement("div");
            grid.className = "picker-grid";

            if (activeTab === "char") {
              for (const id of C.CHARACTER_ORDER) {
                const meta = C.CHARACTER_META[id];
                const card = document.createElement("button");
                card.type = "button";
                card.className = "picker-card" + (id === selectedChar ? " active" : "");
                const c = document.createElement("canvas");
                c.width = 48;
                c.height = 48;
                const cctx = c.getContext("2d");
                cctx.imageSmoothingEnabled = false;
                const port = charSprites[id] && (charSprites[id].battlePortrait || charSprites[id].portrait);
                if (port) cctx.drawImage(port, 0, 0, 48, 48);
                card.appendChild(c);
                card.appendChild(makeCardInfo(meta.name, meta.standName + " · " + meta.role,
                  "HP " + meta.stats.hp + " · ATK " + meta.stats.power + " · SPD " + meta.stats.speed));
                card.addEventListener("click", function () {
                  selectedChar = id;
                  selectedStand = meta.defaultStand;
                  player.spriteKey = id;
                  saveNow();
                  audio.playSfx("confirm");
                  if (currentScene === "personal_room") enterPersonalRoom();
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
                c.width = 48;
                c.height = 48;
                const cctx = c.getContext("2d");
                cctx.imageSmoothingEnabled = false;
                const spr = standSprites[sid] && standSprites[sid].portrait;
                if (spr) cctx.drawImage(spr, 0, 0, 48, 48);
                card.appendChild(c);
                card.appendChild(makeCardInfo(sm.name, sm.role, "Спец: " + sm.specialName + " · Ульт: " + sm.superName));
                card.addEventListener("click", function () {
                  selectedStand = sid;
                  saveNow();
                  audio.playSfx("stand_on");
                  updateHud();
                  drawContent();
                });
                grid.appendChild(card);
              }
            }
            body.appendChild(grid);

            const sum = document.createElement("div");
            sum.className = "picker-summary-bar";
            const cm = C.CHARACTER_META[selectedChar];
            const sm = C.STAND_META[selectedStand];
            sum.appendChild(document.createTextNode("Сейчас выбрано: " + cm.name + "  +  " + sm.name));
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

      function openUpgradesModal(initialTab) {
        let activeTab = initialTab || "stats";
        openModal("КРОВАТЬ · ПРОКАЧКА И МАГАЗИН СКИЛЛОВ", function (body) {
          function drawContent() {
            body.innerHTML = "";
            const tabs = document.createElement("div");
            tabs.className = "picker-tabs";

            const tabStats = document.createElement("button");
            tabStats.type = "button";
            tabStats.className = "picker-tab" + (activeTab === "stats" ? " active" : "");
            tabStats.textContent = "Прокачка героя";
            tabStats.addEventListener("click", function () {
              activeTab = "stats";
              audio.playSfx("select");
              drawContent();
            });

            const tabSkills = document.createElement("button");
            tabSkills.type = "button";
            tabSkills.className = "picker-tab" + (activeTab === "skills" ? " active" : "");
            tabSkills.textContent = "Скиллы (покупка / ап)";
            tabSkills.addEventListener("click", function () {
              activeTab = "skills";
              audio.playSfx("select");
              drawContent();
            });

            const coinBadge = document.createElement("span");
            coinBadge.className = "coins-banner";
            coinBadge.textContent = "Баланс: ★ " + coins;
            tabs.appendChild(tabStats);
            tabs.appendChild(tabSkills);
            tabs.appendChild(coinBadge);
            body.appendChild(tabs);

            const grid = document.createElement("div");
            grid.className = "upgrade-grid";

            if (activeTab === "stats") {
              for (const up of C.UPGRADES) {
                const lvl = upgrades[up.id] || 0;
                const maxed = lvl >= up.maxLevel;
                const cost = up.baseCost + lvl * up.costStep;
                const card = document.createElement("div");
                card.className = "upgrade-card";

                const top = document.createElement("div");
                top.className = "upgrade-card__top";
                const nm = document.createElement("span");
                nm.className = "upgrade-card__name";
                nm.textContent = up.name;
                const tag = document.createElement("span");
                tag.className = "upgrade-card__tag";
                tag.textContent = "УР. " + lvl + "/" + up.maxLevel;
                top.appendChild(nm);
                top.appendChild(tag);

                const desc = document.createElement("div");
                desc.className = "upgrade-card__desc";
                desc.textContent = up.desc;
                const pips = document.createElement("div");
                pips.className = "upgrade-pips";
                for (let i = 0; i < up.maxLevel; i++) {
                  const p = document.createElement("span");
                  p.className = "upgrade-pip" + (i < lvl ? " filled" : "");
                  pips.appendChild(p);
                }

                const actions = document.createElement("div");
                actions.className = "upgrade-card__actions";
                const info = document.createElement("span");
                info.style.fontSize = "13px";
                info.style.color = "#dec8a0";
                info.textContent = "Бонус: +" + lvl * up.perLevel;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "pixel-btn pixel-btn--xs";
                btn.disabled = maxed || coins < cost;
                btn.textContent = maxed ? "МАКС." : "Улучшить · ★ " + cost;
                btn.addEventListener("click", function () {
                  if (maxed || coins < cost) { audio.playSfx("error"); return; }
                  coins -= cost;
                  upgrades[up.id] = lvl + 1;
                  saveNow();
                  updateHud();
                  audio.playSfx("upgrade");
                  drawContent();
                });
                actions.appendChild(info);
                actions.appendChild(btn);
                card.appendChild(top);
                card.appendChild(desc);
                card.appendChild(pips);
                card.appendChild(actions);
                grid.appendChild(card);
              }
            } else {
              for (const sk of C.SKILLS) {
                const lvl = skills[sk.id] || 0;
                const owned = lvl > 0;
                const maxed = lvl >= sk.maxLevel;
                const cost = owned ? sk.upgradeBase + (lvl - 1) * sk.upgradeStep : sk.cost;
                const card = document.createElement("div");
                card.className = "upgrade-card" + (owned ? " equipped" : "");
                const top = document.createElement("div");
                top.className = "upgrade-card__top";
                const nm = document.createElement("span");
                nm.className = "upgrade-card__name";
                nm.textContent = sk.name;
                const tag = document.createElement("span");
                tag.className = "upgrade-card__tag";
                tag.textContent = owned ? "АКТИВЕН · УР." + lvl : sk.keyHint;
                top.appendChild(nm);
                top.appendChild(tag);
                const desc = document.createElement("div");
                desc.className = "upgrade-card__desc";
                desc.textContent = sk.desc;
                const pips = document.createElement("div");
                pips.className = "upgrade-pips";
                for (let i = 0; i < sk.maxLevel; i++) {
                  const p = document.createElement("span");
                  p.className = "upgrade-pip" + (i < lvl ? " filled" : "");
                  pips.appendChild(p);
                }
                const actions = document.createElement("div");
                actions.className = "upgrade-card__actions";
                const slotTxt = document.createElement("span");
                slotTxt.style.fontSize = "12px";
                slotTxt.style.color = "#b98cff";
                slotTxt.textContent = sk.keyHint;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "pixel-btn pixel-btn--xs";
                btn.disabled = maxed || coins < cost;
                btn.textContent = maxed ? "МАКС." : owned ? "Прокачать · ★ " + cost : "Купить · ★ " + cost;
                btn.addEventListener("click", function () {
                  if (maxed || coins < cost) { audio.playSfx("error"); return; }
                  coins -= cost;
                  skills[sk.id] = lvl + 1;
                  saveNow();
                  updateHud();
                  audio.playSfx(owned ? "upgrade" : "buy");
                  drawContent();
                });
                actions.appendChild(slotTxt);
                actions.appendChild(btn);
                card.appendChild(top);
                card.appendChild(desc);
                card.appendChild(pips);
                card.appendChild(actions);
                grid.appendChild(card);
              }
            }
            body.appendChild(grid);
          }
          drawContent();
        });
      }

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
              selectedArena = ar.id;
              saveNow();
              audio.playSfx("select");
              openArenaPicker();
            });
            arenaRow.appendChild(btn);
          }
          body.appendChild(arenaRow);

          const grid = document.createElement("div");
          grid.className = "picker-grid";
          for (const id of C.CHARACTER_ORDER) {
            const meta = C.CHARACTER_META[id];
            const card = document.createElement("button");
            card.type = "button";
            card.className = "picker-card";
            const c = document.createElement("canvas");
            c.width = 48;
            c.height = 48;
            const cctx = c.getContext("2d");
            cctx.imageSmoothingEnabled = false;
            const port = charSprites[id] && (charSprites[id].battlePortrait || charSprites[id].portrait);
            if (port) cctx.drawImage(port, 0, 0, 48, 48);
            card.appendChild(c);
            card.appendChild(makeCardInfo("vs " + meta.shortName, meta.standName + " · Бой до 2 побед", "Награда: +60 ★"));
            card.addEventListener("click", function () {
              closeModal();
              const bonus = getBattleBonuses();
              startBattle(Object.assign({
                arena: selectedArena,
                playerId: selectedChar,
                standId: selectedStand,
                enemyId: id,
                enemyStandId: meta.defaultStand,
                enemyName: meta.name,
                roundsToWin: 2,
                banner: "ДУЭЛЬ!",
              }, bonus), function (result) {
                if (result === "win") {
                  coins += 60;
                  appendChat({ system: true, text: "Победа на арене! Награда: +60 ★." });
                } else if (result === "lose") {
                  coins += 15;
                  appendChat({ system: true, text: "Бой завершён. Утешительная награда: +15 ★." });
                }
                saveNow();
                enterLobby();
              });
            });
            grid.appendChild(card);
          }
          body.appendChild(grid);
        });
      }

      function openStoryPicker() {
        openModal("СЮЖЕТ · ЧАСТЬ 3 (КАНОН АНИМЕ)", function (body) {
          const grid = document.createElement("div");
          grid.className = "picker-grid";
          for (const ep of window.BW.Story.EPISODES) {
            const done = completedEps.has(ep.id);
            const card = document.createElement("button");
            card.type = "button";
            card.className = "picker-card" + (done ? " active" : "");
            card.appendChild(makeCardInfo("Серия " + ep.num + ": " + ep.title,
              ep.subtitle + (done ? " · ★ ПРОЙДЕНО" : ""), "Награда: +" + ep.coinReward + " ★"));
            card.addEventListener("click", function () {
              closeModal();
              playEpisode(ep);
            });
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
          dialogue.open({
            speaker: item.speaker, role: item.role || "", portraitKey: item.portrait,
            voicePitch: item.pitch, voiceWave: item.wave, lines: item.lines,
            onClose: step, onCancel: onCancel,
          });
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
            voicePitch: q.pitch, voiceWave: q.wave, lines: q.lines, onCancel: onCancel,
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
        player.x = sp.x;
        player.y = sp.y;
        player.facing = sp.facing || "down";
        player.moving = false;
        storyNpcs = (ep.sceneChars || []).map(function (sc, idx) {
          return {
            id: sc.id, name: sc.name, spriteKey: sc.spriteKey, x: sc.x, y: sc.y,
            facing: sc.facing || "up", defaultFacing: sc.facing || "up",
            phase: idx * 1.2, showName: true,
          };
        });
        camera.snapTo(player.x, player.y);
        chatPanel.classList.add("hidden");
        audio.setMusicMode("story");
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
              const totalBonus = getBattleBonuses({
                bonusHp: acc.bonusHp, bonusDamage: acc.bonusDamage, startMeter: acc.startMeter,
              });
              startBattle(Object.assign({
                arena: ep.arena, playerId: selectedChar, standId: selectedStand,
                enemyId: ep.enemyId, enemyHp: ep.enemyHp, enemyName: ep.enemyName,
                roundsToWin: 1, banner: "СЕРИЯ " + ep.num + ": В БОЙ!",
              }, totalBonus), function (result) {
                if (result === "win") {
                  completedEps.add(ep.id);
                  coins += ep.coinReward || 100;
                  saveNow();
                  const nextEp = window.BW.Story.getNextEpisode(ep.id);
                  enterLobby();
                  const winChoices = [];
                  if (nextEp) winChoices.push({
                    label: "Далее: Серия " + nextEp.num + " «" + nextEp.title + "»",
                    hint: "Продолжить сюжет по аниме",
                    onSelect: function () { playEpisode(nextEp); },
                  });
                  winChoices.push({
                    label: "Вернуться в лобби «Зал Заката»",
                    hint: "Можно зайти в комнату к кровати и потратить ★ " + coins,
                    onSelect: function () {},
                  });
                  dialogue.open({
                    speaker: "Победа! (+" + ep.coinReward + " ★)", role: "Серия " + ep.num,
                    portraitKey: selectedChar, lines: ep.outro.win, choices: winChoices,
                  });
                } else if (result === "lose") {
                  coins += 20;
                  saveNow();
                  enterLobby();
                  dialogue.open({
                    speaker: "Поражение (+20 ★)", role: "Серия " + ep.num,
                    portraitKey: "door_story", lines: ep.outro.lose,
                    choices: [
                      { label: "Повторить серию " + ep.num, hint: "Снова в бой!", onSelect: function () { playEpisode(ep); } },
                      { label: "Вернуться в лобби", hint: "Подкачаться у кровати в личной комнате", onSelect: function () {} },
                    ],
                  });
                } else { enterLobby(); }
              });
            }, cancelToLobby);
          }, cancelToLobby);
        }, cancelToLobby);
      }

      function startBattle(opts, done) {
        currentScene = "battle";
        chatPanel.classList.add("hidden");
        updateHud();
        battle.start(opts, function (res) {
          chatPanel.classList.remove("hidden");
          if (done) done(res);
        });
      }

      function enterLobby() {
        currentScene = "lobby";
        storyNpcs = [];
        activeMap = window.BW.LobbyMap.LOBBY;
        camera = window.BW.Camera.create(activeMap.width, activeMap.height);
        camera.resize(canvas);
        player.x = C.PLAYER.SPAWN_X;
        player.y = C.PLAYER.SPAWN_Y;
        player.facing = "up";
        camera.snapTo(player.x, player.y);
        chatPanel.classList.remove("hidden");
        audio.setMusicMode("lobby");
        audio.playSfx("door");
        updateHud();
      }

      function enterPersonalRoom() {
        currentScene = "personal_room";
        storyNpcs = [];
        activeMap = window.BW.LobbyMap.buildPersonalRoom(selectedChar);
        camera = window.BW.Camera.create(activeMap.width, activeMap.height);
        camera.resize(canvas);
        player.x = 256;
        player.y = 286;
        player.facing = "up";
        camera.snapTo(player.x, player.y);
        audio.playSfx("door");
        updateHud();
      }

      const particles = [];
      let pTimer = 0;
      for (let i = 0; i < 20; i++) {
        particles.push({
          kind: "mote", x: 60 + Math.random() * 620, y: 80 + Math.random() * 340,
          vx: (Math.random() - 0.5) * 6, vy: -4 - Math.random() * 5,
          life: Math.random() * 5, maxLife: 5 + Math.random() * 3,
          size: Math.random() > 0.6 ? 2 : 1, color: "#ffe494", alpha: 0.4,
        });
      }
      function spawnDust(x, y) {
        particles.push({
          kind: "dust", x, y, vx: (Math.random() - 0.5) * 14, vy: -7,
          life: 0, maxLife: 0.32, size: 2, color: "#ebd2a8", alpha: 0.65,
        });
        audio.playSfx("step");
      }

      function updateParticles(dt) {
        pTimer += dt;
        if (pTimer >= 0.09) {
          pTimer = 0;
          if (currentScene === "lobby") {
            const side = Math.random() > 0.5 ? 1 : -1;
            particles.push({
              kind: "water", x: 384 + side * 4, y: 220, vx: side * 18, vy: -24,
              gravity: 78, life: 0, maxLife: 0.55, size: 1, color: "#c9f2ee", alpha: 0.85,
            });
            particles.push({
              kind: "ember", x: 48 + (Math.random() - 0.5) * 10, y: 214,
              vx: (Math.random() - 0.5) * 8, vy: -22, life: 0, maxLife: 0.6,
              size: 1, color: "#ffab38", alpha: 0.9,
            });
          } else if (currentScene === "story_scene" && activeMap.storyKind === "fire_cell") {
            particles.push({
              kind: "ember", x: 100 + Math.random() * 310, y: 260,
              vx: (Math.random() - 0.5) * 18, vy: -45, life: 0, maxLife: 0.9,
              size: 2, color: "#ff9b38", alpha: 0.9,
            });
          }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            if (p.kind === "mote") {
              p.life = 0;
              p.y = activeMap.height - 40;
              p.x = 60 + Math.random() * (activeMap.width - 120);
            } else { particles.splice(i, 1); }
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.gravity) p.vy += p.gravity * dt;
          p.alpha = p.kind === "mote"
            ? Math.sin((p.life / p.maxLife) * Math.PI) * 0.5
            : (1 - p.life / p.maxLife) * 0.85;
        }
      }

      function findNearest() {
        let best = null;
        let bestDist = Infinity;
        const npcs = currentScene === "lobby" ? lobbyNpcs : [];
        for (const n of npcs) {
          const d = Math.hypot(player.x - n.x, player.y - n.y);
          if (d <= n.interactRadius && d < bestDist) {
            bestDist = d;
            best = { type: "npc", entity: n, label: n.name.split(" ")[0], promptX: n.x, promptY: n.y - 36 };
          }
        }
        if (currentScene === "lobby") {
          for (const dr of activeMap.doors) {
            const d = Math.hypot(player.x - dr.interactX, player.y - dr.interactY);
            if (d <= 48 && d < bestDist) {
              bestDist = d;
              best = { type: "door", entity: dr, label: dr.title, promptX: dr.interactX, promptY: 66 };
            }
          }
        }
        for (const obj of activeMap.interactables || []) {
          const d = Math.hypot(player.x - obj.x, player.y - obj.y);
          if (d <= obj.radius && d < bestDist) {
            bestDist = d;
            best = { type: "obj", entity: obj, label: obj.title, promptX: obj.x, promptY: obj.promptY || obj.y - 24 };
          }
        }
        return best;
      }

      function handleInteract(target) {
        if (!target) return;
        const e = target.entity;
        if (target.type === "npc") {
          e.facing = Math.abs(player.x - e.x) > Math.abs(player.y - e.y)
            ? (player.x >= e.x ? "right" : "left")
            : (player.y >= e.y ? "down" : "up");
          const meta = C.CHARACTER_META[e.spriteKey] || { voicePitch: 175, voiceWave: "square" };
          dialogue.open({
            speaker: e.name, role: e.role, portraitKey: e.spriteKey,
            voicePitch: meta.voicePitch, voiceWave: meta.voiceWave,
            lines: e.getDialogue(e), onClose: function () { e.facing = e.defaultFacing; },
          });
        } else if (target.type === "door") {
          if (e.action === "story") openStoryPicker();
          else if (e.action === "arena") openArenaPicker();
          else if (e.action === "personal") enterPersonalRoom();
          else dialogue.open({ speaker: e.title, role: e.role, portraitKey: e.icon, lines: e.lines });
        } else if (e.action === "next_track") {
          audio.nextTrack();
          saveNow();
          const ti = audio.getTrackInfo();
          appendChat({ system: true, text: "Граммофон переключён: «" + ti.title + "» (" + ti.bpm + " BPM). Все настройки звука — в ⚙ НАСТРОЙКИ." });
        } else if (e.action === "pick_char") {
          openCharacterPicker("char");
        } else if (e.action === "open_upgrades") {
          openUpgradesModal("stats");
        } else if (e.action === "exit_lobby") {
          enterLobby();
        } else {
          dialogue.open({ speaker: e.title, role: e.role, portraitKey: e.icon, lines: e.lines });
        }
      }

      function onResize() {
        camera.resize(canvas);
        camera.snapTo(player.x, player.y);
      }
      onResize();
      updateHud();
      window.addEventListener("resize", onResize);

      let lastTime = performance.now();
      let elapsed = 0;
      let hudTick = 0;
      function loop(now) {
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        elapsed += dt;
        hudTick += dt;
        network.tickTimers(dt);
        if (hudTick > 0.6) { hudTick = 0; updateHud(); }

        if (currentScene === "battle") {
          battle.update(dt);
          battle.render(canvas);
          requestAnimationFrame(loop);
          return;
        }

        const settingsOpen = !settingsOverlay.classList.contains("hidden");
        const modalOpen = !modalOverlay.classList.contains("hidden");
        if (settingsOpen) {
          if (input.consumeClose()) closeSettings();
          input.consumeInteract();
          player.moving = false;
        } else if (modalOpen) {
          if (input.consumeClose()) closeModal();
          input.consumeInteract();
          player.moving = false;
        } else if (isInputFocused()) {
          input.consumeInteract();
          input.consumeClose();
          player.moving = false;
        } else if (dialogue.isOpen()) {
          if (input.consumeClose()) dialogue.close();
          else if (input.consumeInteract()) dialogue.advance();
          dialogue.update(dt);
          player.moving = false;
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
              name: C.CHARACTER_META[selectedChar].shortName,
              charId: selectedChar,
              room: currentScene === "personal_room" ? "room_" + selectedChar : "lobby",
              x: Math.round(player.x), y: Math.round(player.y),
              facing: player.facing, moving: player.moving,
            });
          }
          camera.update(dt, player.x, player.y);
          updateParticles(dt);
          renderer.render({
            map: activeMap, isPersonal: currentScene === "personal_room",
            camera: camera.state, player, npcs: activeNpcs,
            remotes: currentScene === "lobby" ? network.getRemotePlayers("lobby") : [],
            particles, nearestInteract: nearest, time: elapsed, dialogueOpen: false,
          });
          requestAnimationFrame(loop);
          return;
        }

        camera.update(dt, player.x, player.y);
        updateParticles(dt);
        renderer.render({
          map: activeMap, isPersonal: currentScene === "personal_room",
          camera: camera.state,
          player,
          npcs: currentScene === "lobby" ? lobbyNpcs : storyNpcs,
          remotes: currentScene === "lobby" ? network.getRemotePlayers("lobby") : [],
          particles, nearestInteract: null, time: elapsed, dialogueOpen: true,
        });
        requestAnimationFrame(loop);
      }

      window.BW.getDebugState = function () {
        return {
          scene: currentScene, charId: selectedChar, standId: selectedStand, coins,
          upgrades, skills, completedEps: Array.from(completedEps), routeFlags,
          online: network.isConnected(),
        };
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