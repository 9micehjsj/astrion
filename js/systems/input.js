(function () {
  "use strict";

  window.BW = window.BW || {};

  function createInput() {
    const held = new Set();
    let interactQueued = false;
    let closeQueued = false;

    const BLOCKED_CODES = new Set([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Space",
    ]);

    function onKeyDown(event) {
      const code = event.code;
      if (BLOCKED_CODES.has(code)) {
        event.preventDefault();
      }
      if (!event.repeat) {
        if (code === "KeyE" || code === "Space" || code === "Enter") {
          interactQueued = true;
        }
        if (code === "Escape") {
          closeQueued = true;
        }
      }
      held.add(code);
    }

    function onKeyUp(event) {
      held.delete(event.code);
    }

    function onBlur() {
      held.clear();
    }

    window.addEventListener("keydown", onKeyDown, { passive: false });
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return {
      getMoveVector() {
        let x = 0;
        let y = 0;
        if (held.has("KeyW") || held.has("ArrowUp")) y -= 1;
        if (held.has("KeyS") || held.has("ArrowDown")) y += 1;
        if (held.has("KeyA") || held.has("ArrowLeft")) x -= 1;
        if (held.has("KeyD") || held.has("ArrowRight")) x += 1;
        return { x, y };
      },
      consumeInteract() {
        const fired = interactQueued;
        interactQueued = false;
        return fired;
      },
      consumeClose() {
        const fired = closeQueued;
        closeQueued = false;
        return fired;
      },
      destroy() {
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("blur", onBlur);
      },
    };
  }

  window.BW.Input = {
    create: createInput,
  };
})();
