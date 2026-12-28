(function () {
  "use strict";

  window.BW = window.BW || {};
  const C = window.BW.Config;

  function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function createPlayer() {
    return {
      id: "player_jotaro",
      name: "Джотаро Куджо",
      spriteKey: "jotaro",
      x: C.PLAYER.SPAWN_X,
      y: C.PLAYER.SPAWN_Y,
      facing: "up",
      moving: false,
      animTime: 0,
      stepTimer: 0,
    };
  }

  function buildPlayerBox(x, y) {
    return {
      x: x - C.PLAYER.HALF_W,
      y: y - C.PLAYER.HALF_H,
      w: C.PLAYER.HALF_W * 2,
      h: C.PLAYER.HALF_H * 2,
    };
  }

  function updatePlayer(player, dt, moveVec, colliders, bounds, spawnDust) {
    const len = Math.hypot(moveVec.x, moveVec.y);
    if (len < 0.01) {
      player.moving = false;
      player.animTime += dt;
      player.stepTimer = 0;
      return;
    }

    const dx = (moveVec.x / len) * C.PLAYER.SPEED * dt;
    const dy = (moveVec.y / len) * C.PLAYER.SPEED * dt;

    if (Math.abs(moveVec.x) > Math.abs(moveVec.y)) {
      player.facing = moveVec.x > 0 ? "right" : "left";
    } else {
      player.facing = moveVec.y > 0 ? "down" : "up";
    }

    // Раздельное скольжение по X и Y, чтобы не цепляться за углы мебели
    let nextX = Math.max(
      bounds.minX + C.PLAYER.HALF_W,
      Math.min(bounds.maxX - C.PLAYER.HALF_W, player.x + dx)
    );
    const boxX = buildPlayerBox(nextX, player.y);
    if (colliders.some((c) => rectsOverlap(boxX, c))) {
      nextX = player.x;
    }
    player.x = nextX;

    let nextY = Math.max(
      bounds.minY + C.PLAYER.HALF_H,
      Math.min(bounds.maxY - C.PLAYER.HALF_H, player.y + dy)
    );
    const boxY = buildPlayerBox(player.x, nextY);
    if (colliders.some((c) => rectsOverlap(boxY, c))) {
      nextY = player.y;
    }
    player.y = nextY;

    player.moving = true;
    player.animTime += dt;
    player.stepTimer += dt;
    if (player.stepTimer >= 0.23) {
      player.stepTimer = 0;
      if (spawnDust) {
        spawnDust(player.x, player.y - 1);
      }
    }
  }

  function getWalkFrame(entity) {
    if (!entity.moving) return 0;
    const cycle = [0, 1, 0, 2];
    const idx = Math.floor(entity.animTime * 7.5) % cycle.length;
    return cycle[idx];
  }

  window.BW.Player = {
    create: createPlayer,
    update: updatePlayer,
    getWalkFrame,
  };
})();
