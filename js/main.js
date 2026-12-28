(function () {
  "use strict";

  function showError(message) {
    const el = document.getElementById("error-overlay");
    if (el) { el.textContent = message; el.classList.remove("hidden"); }
  }

  function boot() {
    try {
      const canvas = document.getElementById("game-canvas");
      const hudPortraitCanvas = document.getElementById("hud-portrait");
      const C = window.BW.Config;
      const map = window.BW.LobbyMap;
      const charSprites = window.BW.CharacterSprites.build();
      const envSprites = window.BW.EnvSprites.build();

      const hudCtx = hudPortraitCanvas.getContext("2d");
      hudCtx.imageSmoothingEnabled = false;
      hudCtx.drawImage(charSprites.jotaro.portrait, 0, 0, 32, 32);

      const player = window.BW.Player.create();
      const npcs = window.BW.Npcs.createLobbyNpcs();
      const input = window.BW.Input.create();
      const camera = window.BW.Camera.create(C.WORLD_W, C.WORLD_H);
      const renderer = window.BW.Renderer.create(canvas, envSprites, charSprites, map);
      const dialogue = window.BW.Dialogue.create((key) => {
        if (charSprites[key]) return charSprites[key].portrait;
        if (envSprites.icons[key]) return envSprites.icons[key];
        return null;
      });

      const particles = [];
      let ambientSpawnTimer = 0;
      for (let i = 0; i < 24; i++) {
        particles.push({
          kind: "mote", x: 80 + Math.random() * 608, y: 80 + Math.random() * 340,
          vx: (Math.random() - 0.5) * 6, vy: -4 - Math.random() * 5,
          life: Math.random() * 5, maxLife: 5 + Math.random() * 3,
          size: Math.random() > 0.6 ? 2 : 1,
          color: Math.random() > 0.4 ? "#ffe494" : "#ffbe5c", alpha: 0.4,
        });
      }

      function spawnDust(x, y) {
        particles.push({
          kind: "dust", x: x + (Math.random() - 0.5) * 6, y,
          vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 6,
          life: 0, maxLife: 0.36, size: 2, color: "#ebd2a8", alpha: 0.65,
        });
      }

      function updateParticles(dt) {
        ambientSpawnTimer += dt;
        if (ambientSpawnTimer >= 0.08) {
          ambientSpawnTimer = 0;
          const side = Math.random() > 0.5 ? 1 : -1;
          particles.push({
            kind: "water", x: 384 + side * (2 + Math.random() * 6), y: 220,
            vx: side * (12 + Math.random() * 14), vy: -18 - Math.random() * 14,
            gravity: 78, life: 0, maxLife: 0.58, size: 1,
            color: Math.random() > 0.35 ? "#c9f2ee" : "#fff5db", alpha: 0.85,
          });
          const avdol = npcs.find((n) => n.emitsEmbers);
          if (avdol && Math.random() > 0.45) {
            particles.push({
              kind: "ember", x: avdol.x + (Math.random() - 0.5) * 10 + 7, y: avdol.y - 12,
              vx: (Math.random() - 0.5) * 10, vy: -16 - Math.random() * 10,
              life: 0, maxLife: 0.65, size: 1,
              color: Math.random() > 0.5 ? "#ff9f33" : "#fff09c", alpha: 0.9,
            });
          }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            if (p.kind === "mote") {
              p.x = 80 + Math.random() * 608; p.y = 390 + Math.random() * 35; p.life = 0;
            } else particles.splice(i, 1);
            continue;
          }
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.gravity) p.vy += p.gravity * dt;
          p.alpha = p.kind === "mote"
            ? Math.sin((p.life / p.maxLife) * Math.PI) * 0.55
            : (1 - p.life / p.maxLife) * 0.85;
        }
      }

      const staticColliders = map.PROPS.map((p) => p.collider).filter(Boolean);
      function getAllColliders() {
        const list = staticColliders.slice();
        for (const npc of npcs) list.push({ x: npc.x - 6, y: npc.y - 4, w: 12, h: 7 });
        return list;
      }

      function faceTarget(source, tx, ty) {
        const dx = tx - source.x, dy = ty - source.y;
        if (Math.abs(dx) > Math.abs(dy)) source.facing = dx >= 0 ? "right" : "left";
        else source.facing = dy >= 0 ? "down" : "up";
      }

      function findNearestInteractable() {
        let best = null, bestDist = Infinity;
        for (const npc of npcs) {
          const d = Math.hypot(player.x - npc.x, player.y - npc.y);
          if (d <= npc.interactRadius && d < bestDist) {
            bestDist = d;
            best = { type: "npc", entity: npc, label: npc.name.split(" ")[0], promptX: npc.x, promptY: npc.y - 36 };
          }
        }
        for (const door of map.DOORS) {
          const d = Math.hypot(player.x - door.interactX, player.y - door.interactY);
          if (d <= 48 && d < bestDist) {
            bestDist = d;
            best = { type: "door", entity: door, label: door.title, promptX: door.interactX, promptY: 66 };
          }
        }
        for (const obj of map.INTERACTABLE_OBJECTS) {
          const d = Math.hypot(player.x - obj.x, player.y - obj.y);
          if (d <= obj.radius && d < bestDist) {
            bestDist = d;
            best = { type: "object", entity: obj, label: obj.title, promptX: obj.x, promptY: obj.id === "obj_fountain" ? 202 : 58 };
          }
        }
        return best;
      }

      function triggerInteract(target) {
        if (!target) return;
        if (target.type === "npc") {
          const npc = target.entity;
          faceTarget(npc, player.x, player.y);
          dialogue.open({
            speaker: npc.name, role: npc.role, portraitKey: npc.spriteKey,
            lines: npc.getDialogue(npc),
            onClose() { npc.facing = npc.defaultFacing; },
          });
        } else {
          const obj = target.entity;
          dialogue.open({ speaker: obj.title, role: obj.role, portraitKey: obj.icon, lines: obj.lines });
        }
      }

      function onResize() { camera.resize(canvas); camera.snapTo(player.x, player.y); }
      onResize();
      window.addEventListener("resize", onResize);

      let lastTime = performance.now(), elapsed = 0;
      function loop(now) {
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now; elapsed += dt;

        if (dialogue.isOpen()) {
          if (input.consumeClose()) dialogue.close();
          else if (input.consumeInteract()) dialogue.advance();
          dialogue.update(dt);
          player.moving = false;
        } else {
          input.consumeClose();
          const move = input.getMoveVector();
          window.BW.Player.update(player, dt, move, getAllColliders(), map.PLAYABLE_BOUNDS, spawnDust);
          const nearest = findNearestInteractable();
          if (input.consumeInteract() && nearest) triggerInteract(nearest);
          camera.update(dt, player.x, player.y);
          updateParticles(dt);
          renderer.render({
            camera: camera.state, player, npcs, particles, nearestInteract: nearest,
            time: elapsed, dialogueOpen: false,
          });
          requestAnimationFrame(loop);
          return;
        }

        camera.update(dt, player.x, player.y);
        updateParticles(dt);
        renderer.render({
          camera: camera.state, player, npcs, particles, nearestInteract: null,
          time: elapsed, dialogueOpen: true,
        });
        requestAnimationFrame(loop);
      }

      window.BW.getDebugState = () => ({
        player: { x: Math.round(player.x), y: Math.round(player.y), facing: player.facing },
        npcs: npcs.map((n) => ({ id: n.id, x: n.x, y: n.y, talked: n.talked })),
        dialogueOpen: dialogue.isOpen(),
      });
      requestAnimationFrame(loop);
    } catch (err) {
      console.error(err);
      showError(`Ошибка запуска BIZARRE WORLD: ${err.message}`);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();