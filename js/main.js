(function () {
  "use strict";

  const SAVE_KEY = "bizarre_world_save_v2";
  function loadSave() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"); } catch (_e) { return {}; }
  }
  function persistSave(data) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (_e) {}
  }

  function showError(msg) {
    const el = document.getElementById("error-overlay");
    if (el) { el.textContent = msg; el.classList.remove("hidden"); }
  }

  function boot() {
    try {
      const C = window.BW.Config;
      const canvas = document.getElementById("game-canvas");
      const hudPortrait = document.getElementById("hud-portrait");
      const hudName = document.getElementById("hud-player-name");
      const hudSub = document.getElementById("hud-room-sub");
      const hudStatus = document.getElementById("hud-lobby-status");
      const hudMusic = document.getElementById("hud-music-title");
      const btnMusic = document.getElementById("btn-music");
      const btnTrack = document.getElementById("btn-track");
      const chatPanel = document.getElementById("chat-panel");
      const chatToggle = document.getElementById("chat-toggle");
      const chatLog = document.getElementById("chat-log");
      const chatForm = document.getElementById("chat-form");
      const chatInput = document.getElementById("chat-input");
      const modalOverlay = document.getElementById("modal-overlay");
      const modalTitle = document.getElementById("modal-title");
      const modalBody = document.getElementById("modal-body");
      const modalCloseBtn = document.getElementById("modal-close-btn");

      const save = loadSave();
      let selectedChar = C.CHARACTER_META[save.charId] ? save.charId : "jotaro";
      const completedEps = new Set(save.completedEps || []);
      const routeFlags = save.routeFlags || {};

      const charSprites = window.BW.CharacterSprites.build();
      const envSprites = window.BW.EnvSprites.build();
      const audio = window.BW.Audio.create();
      const network = window.BW.Network.create(C.NETWORK_URL);
      const input = window.BW.Input.create();
      const renderer = window.BW.Renderer.create(canvas, envSprites, charSprites);
      const battle = window.BW.Battle.create(charSprites, audio);

      const dialogue = window.BW.Dialogue.create(function (key) {
        if (charSprites[key]) return charSprites[key].portrait;
        if (envSprites.icons[key]) return envSprites.icons[key];
        return null;
      }, audio);

      const player = window.BW.Player.create();
      player.spriteKey = selectedChar;
      const lobbyNpcs = window.BW.Npcs.createLobbyNpcs();
      let currentScene = "lobby"; // "lobby" | "personal_room" | "battle"
      let activeMap = window.BW.LobbyMap.LOBBY;
      let camera = window.BW.Camera.create(activeMap.width, activeMap.height);

      function isInputFocused() {
        const el = document.activeElement;
        return el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
      }

      function updateHud() {
        const meta = C.CHARACTER_META[selectedChar];
        const ctx = hudPortrait.getContext("2d");
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, 32, 32);
        ctx.drawImage(charSprites[selectedChar].portrait, 0, 0, 32, 32);
        hudName.textContent = meta.name;
        hudSub.textContent = currentScene === "personal_room"
          ? meta.roomTheme.label
          : currentScene === "battle" ? "Арена · HFTF Поединок" : "Зал Заката · Лобби";

        hudStatus.textContent = "";
        const dot = document.createElement("span");
        dot.className = "status-dot" + (network.isConnected() ? " online" : "");
        dot.setAttribute("aria-hidden", "true");
        hudStatus.appendChild(dot);
        hudStatus.appendChild(document.createTextNode(network.getStatusText()));

        const ti = audio.getTrackInfo();
        hudMusic.textContent = ti.title + " · " + ti.section;
        btnMusic.textContent = audio.isMuted() ? "♪ ВЫКЛ" : "♪ ВКЛ";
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
        text: "Локальный режим активен. Чтобы включить онлайн на 12 игроков, запустите server/server.js.",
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
      btnMusic.addEventListener("click", function () { audio.toggleMute(); updateHud(); });
      btnTrack.addEventListener("click", function () { audio.nextTrack(); updateHud(); });

      window.addEventListener("pointerdown", function () { audio.unlock(); }, { once: true });
      window.addEventListener("keydown", function (e) {
        audio.unlock();
        if (dialogue.isOpen() && !isInputFocused()) {
          if (e.code === "ArrowUp" || e.code === "KeyW") dialogue.moveChoice(-1);
          if (e.code === "ArrowDown" || e.code === "KeyS") dialogue.moveChoice(1);
        }
      });

      function openModal(title, builder) {
        modalTitle.textContent = title;
        modalBody.innerHTML = "";
        builder(modalBody);
        modalOverlay.classList.remove("hidden");
        audio.playSfx("select");
      }
      function closeModal() { modalOverlay.classList.add("hidden"); }
      modalCloseBtn.addEventListener("click", closeModal);
      modalOverlay.addEventListener("click", function (e) {
        if (e.target === modalOverlay) closeModal();
      });

      function makeCardInfo(titleText, subText) {
        const info = document.createElement("div");
        const title = document.createElement("div");
        title.className = "picker-card__name";
        title.textContent = titleText;
        const sub = document.createElement("div");
        sub.className = "picker-card__sub";
        sub.textContent = subText;
        info.appendChild(title);
        info.appendChild(sub);
        return info;
      }

      function openCharacterPicker() {
        openModal("ВЫБОР ГЕРОЯ (ЧАСТЬ 3)", function (body) {
          const grid = document.createElement("div");
          grid.className = "picker-grid";
          for (const id of C.CHARACTER_ORDER) {
            const meta = C.CHARACTER_META[id];
            const card = document.createElement("button");
            card.type = "button";
            card.className = "picker-card" + (id === selectedChar ? " active" : "");
            const c = document.createElement("canvas");
            c.width = 32;
            c.height = 32;
            const cctx = c.getContext("2d");
            cctx.imageSmoothingEnabled = false;
            cctx.drawImage(charSprites[id].portrait, 0, 0);
            card.appendChild(c);
            card.appendChild(makeCardInfo(meta.name, meta.standName + " · " + meta.role));
            card.addEventListener("click", function () {
              selectedChar = id;
              player.spriteKey = id;
              persistSave({ charId: selectedChar, completedEps: Array.from(completedEps), routeFlags: routeFlags });
              audio.playSfx("confirm");
              if (currentScene === "personal_room") enterPersonalRoom();
              closeModal();
              updateHud();
            });
            grid.appendChild(card);
          }
          body.appendChild(grid);
        });
      }

      function openArenaPicker() {
        openModal("АРЕНА HFTF · ВЫБЕРИ ПРОТИВНИКА", function (body) {
          const grid = document.createElement("div");
          grid.className = "picker-grid";
          for (const id of C.CHARACTER_ORDER) {
            const meta = C.CHARACTER_META[id];
            const card = document.createElement("button");
            card.type = "button";
            card.className = "picker-card";
            const c = document.createElement("canvas");
            c.width = 32;
            c.height = 32;
            const cctx = c.getContext("2d");
            cctx.imageSmoothingEnabled = false;
            cctx.drawImage(charSprites[id].portrait, 0, 0);
            card.appendChild(c);
            card.appendChild(makeCardInfo("vs " + meta.shortName, meta.standName));
            card.addEventListener("click", function () {
              closeModal();
              startBattle(
                { arena: "lobby_pvp", playerId: selectedChar, enemyId: id, enemyName: meta.name, banner: "ДУЭЛЬ!" },
                function () { enterLobby(); }
              );
            });
            grid.appendChild(card);
          }
          body.appendChild(grid);
        });
      }

      function openStoryPicker() {
        openModal("СЮЖЕТ · ЧАСТЬ 3 (СЕРИИ 1–5)", function (body) {
          const grid = document.createElement("div");
          grid.className = "picker-grid";
          for (const ep of window.BW.Story.EPISODES) {
            const done = completedEps.has(ep.id);
            const card = document.createElement("button");
            card.type = "button";
            card.className = "picker-card" + (done ? " active" : "");
            card.appendChild(
              makeCardInfo(
                "Серия " + ep.num + ": " + ep.title,
                ep.subtitle + (done ? " · ★ ПРОЙДЕНО" : "")
              )
            );
            card.addEventListener("click", function () {
              closeModal();
              playEpisode(ep);
            });
            grid.appendChild(card);
          }
          body.appendChild(grid);
        });
      }

      function playDialogueSequence(seq, afterAll) {
        let i = 0;
        function step() {
          if (i >= seq.length) {
            if (afterAll) afterAll();
            return;
          }
          const item = seq[i++];
          dialogue.open({
            speaker: item.speaker,
            role: item.role || "",
            portraitKey: item.portrait,
            voicePitch: item.pitch,
            voiceWave: item.wave,
            lines: item.lines,
            onClose: step,
          });
        }
        step();
      }

      function playEpisode(ep) {
        audio.setMusicMode("story");
        updateHud();
        playDialogueSequence(ep.intro, function () {
          dialogue.open({
            speaker: ep.branch.speaker,
            role: ep.branch.role,
            portraitKey: ep.branch.portrait,
            voicePitch: ep.branch.pitch,
            voiceWave: ep.branch.wave,
            lines: ep.branch.lines,
            choices: ep.branch.choices.map(function (ch) {
              return {
                label: ch.label,
                hint: ch.hint,
                onSelect: function () {
                  routeFlags[ep.id] = ch.route;
                  playDialogueSequence(ch.reply, function () {
                    startBattle({
                      arena: ep.arena,
                      playerId: selectedChar,
                      enemyId: ep.enemyId,
                      enemyHp: ep.enemyHp,
                      enemyName: ep.enemyName,
                      bonusDamage: ch.bonusDamage || 0,
                      bonusHp: ch.bonusHp || 0,
                      startMeter: ch.startMeter || 25,
                      banner: "СЕРИЯ " + ep.num + ": В БОЙ!",
                    }, function (result) {
                      if (result === "win") {
                        completedEps.add(ep.id);
                        persistSave({
                          charId: selectedChar,
                          completedEps: Array.from(completedEps),
                          routeFlags: routeFlags,
                        });
                      }
                      enterLobby();
                      dialogue.open({
                        speaker: result === "win" ? "Победа!" : "Поражение",
                        role: "Серия " + ep.num,
                        portraitKey: result === "win" ? selectedChar : "door_story",
                        lines: result === "win" ? ep.outro.win : ep.outro.lose,
                      });
                    });
                  });
                },
              };
            }),
          });
        });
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
        activeMap = window.BW.LobbyMap.LOBBY;
        camera = window.BW.Camera.create(activeMap.width, activeMap.height);
        camera.resize(canvas);
        player.x = C.PLAYER.SPAWN_X;
        player.y = C.PLAYER.SPAWN_Y;
        player.facing = "up";
        camera.snapTo(player.x, player.y);
        audio.setMusicMode("lobby");
        audio.playSfx("door");
        updateHud();
      }

      function enterPersonalRoom() {
        currentScene = "personal_room";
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
        particles.push({ kind: "dust", x: x, y: y, vx: (Math.random() - 0.5) * 14, vy: -7, life: 0, maxLife: 0.32, size: 2, color: "#ebd2a8", alpha: 0.65 });
        audio.playSfx("step");
      }

      function updateParticles(dt) {
        pTimer += dt;
        if (pTimer >= 0.09) {
          pTimer = 0;
          if (currentScene === "lobby") {
            const side = Math.random() > 0.5 ? 1 : -1;
            particles.push({ kind: "water", x: 384 + side * 4, y: 220, vx: side * 18, vy: -24, gravity: 78, life: 0, maxLife: 0.55, size: 1, color: "#c9f2ee", alpha: 0.85 });
            particles.push({ kind: "ember", x: 48 + (Math.random() - 0.5) * 10, y: 214, vx: (Math.random() - 0.5) * 8, vy: -22, life: 0, maxLife: 0.6, size: 1, color: "#ffab38", alpha: 0.9 });
          }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            if (p.kind === "mote") { p.life = 0; p.y = 390; p.x = 60 + Math.random() * (activeMap.width - 120); }
            else particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.gravity) p.vy += p.gravity * dt;
          p.alpha = p.kind === "mote" ? Math.sin((p.life / p.maxLife) * Math.PI) * 0.5 : (1 - p.life / p.maxLife) * 0.85;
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
        for (const obj of activeMap.interactables) {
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
            speaker: e.name,
            role: e.role,
            portraitKey: e.spriteKey,
            voicePitch: meta.voicePitch,
            voiceWave: meta.voiceWave,
            lines: e.getDialogue(e),
            onClose: function () { e.facing = e.defaultFacing; },
          });
        } else if (target.type === "door") {
          if (e.action === "story") openStoryPicker();
          else if (e.action === "arena") openArenaPicker();
          else if (e.action === "personal") enterPersonalRoom();
          else dialogue.open({ speaker: e.title, role: e.role, portraitKey: e.icon, lines: e.lines });
        } else if (e.action === "next_track") {
          audio.nextTrack();
          updateHud();
          const ti = audio.getTrackInfo();
          appendChat({ system: true, text: "Граммофон переключён: «" + ti.title + "» (" + ti.section + ")." });
        } else if (e.action === "pick_char") {
          openCharacterPicker();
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

        const modalOpen = !modalOverlay.classList.contains("hidden");
        if (modalOpen) {
          if (input.consumeClose()) closeModal();
          input.consumeInteract();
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
          const colliders = activeMap.props.map(function (p) { return p.collider; }).filter(Boolean);
          if (currentScene === "lobby") {
            for (const n of lobbyNpcs) colliders.push({ x: n.x - 6, y: n.y - 4, w: 12, h: 7 });
          }
          window.BW.Player.update(player, dt, input.getMoveVector(), colliders, activeMap.bounds, spawnDust);
          const nearest = findNearest();
          if (input.consumeInteract() && nearest) handleInteract(nearest);
          network.sendState({
            name: C.CHARACTER_META[selectedChar].shortName,
            charId: selectedChar,
            room: currentScene === "personal_room" ? "room_" + selectedChar : "lobby",
            x: Math.round(player.x),
            y: Math.round(player.y),
            facing: player.facing,
            moving: player.moving,
          });
          camera.update(dt, player.x, player.y);
          updateParticles(dt);
          renderer.render({
            map: activeMap,
            isPersonal: currentScene === "personal_room",
            camera: camera.state,
            player: player,
            npcs: currentScene === "lobby" ? lobbyNpcs : [],
            remotes: currentScene === "lobby" ? network.getRemotePlayers("lobby") : [],
            particles: particles,
            nearestInteract: nearest,
            time: elapsed,
            dialogueOpen: false,
          });
          requestAnimationFrame(loop);
          return;
        }

        camera.update(dt, player.x, player.y);
        updateParticles(dt);
        renderer.render({
          map: activeMap,
          isPersonal: currentScene === "personal_room",
          camera: camera.state,
          player: player,
          npcs: currentScene === "lobby" ? lobbyNpcs : [],
          remotes: currentScene === "lobby" ? network.getRemotePlayers("lobby") : [],
          particles: particles,
          nearestInteract: null,
          time: elapsed,
          dialogueOpen: true,
        });
        requestAnimationFrame(loop);
      }

      window.BW.getDebugState = function () {
        return {
          scene: currentScene,
          charId: selectedChar,
          completedEps: Array.from(completedEps),
          routeFlags: routeFlags,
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