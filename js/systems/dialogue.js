(function () {
  "use strict";

  window.BW = window.BW || {};
  const C = window.BW.Config;

  function createDialogueSystem(portraitProvider) {
    const overlay = document.getElementById("dialogue-overlay");
    const portraitCanvas = document.getElementById("dialogue-portrait");
    const portraitCtx = portraitCanvas.getContext("2d");
    const speakerEl = document.getElementById("dialogue-speaker");
    const roleEl = document.getElementById("dialogue-role");
    const textEl = document.getElementById("dialogue-text");
    const counterEl = document.getElementById("dialogue-counter");
    const nextBtn = document.getElementById("dialogue-next-btn");
    const closeBtn = document.getElementById("dialogue-close-btn");
    const controlsBar = document.getElementById("controls-bar");

    let active = false;
    let lines = [];
    let index = 0;
    let charProgress = 0;
    let onCloseCallback = null;

    function paintPortrait(canvasOrNull) {
      portraitCtx.imageSmoothingEnabled = false;
      portraitCtx.clearRect(0, 0, portraitCanvas.width, portraitCanvas.height);
      if (canvasOrNull) {
        portraitCtx.drawImage(canvasOrNull, 0, 0, 32, 32);
      }
    }

    function updateTextView() {
      const fullLine = lines[index] || "";
      const visibleCount = Math.min(fullLine.length, Math.floor(charProgress));
      textEl.textContent = fullLine.slice(0, visibleCount);
      counterEl.textContent = `${index + 1} / ${lines.length}`;
      const isLast = index >= lines.length - 1;
      const doneTyping = visibleCount >= fullLine.length;
      if (!doneTyping) {
        nextBtn.textContent = "Пропустить [E]";
      } else if (isLast) {
        nextBtn.textContent = "Готово [E]";
      } else {
        nextBtn.textContent = "Далее [E] ▼";
      }
    }

    function open(payload) {
      active = true;
      lines = payload.lines && payload.lines.length ? payload.lines : ["..."];
      index = 0;
      charProgress = 0;
      onCloseCallback = payload.onClose || null;

      speakerEl.textContent = payload.speaker || "";
      roleEl.textContent = payload.role || "";
      roleEl.classList.toggle("hidden", !payload.role);
      paintPortrait(portraitProvider(payload.portraitKey));

      overlay.classList.remove("hidden");
      if (controlsBar) controlsBar.classList.add("dimmed");
      updateTextView();
    }

    function close() {
      if (!active) return;
      active = false;
      overlay.classList.add("hidden");
      if (controlsBar) controlsBar.classList.remove("dimmed");
      const cb = onCloseCallback;
      onCloseCallback = null;
      if (cb) cb();
    }

    function advance() {
      if (!active) return;
      const fullLine = lines[index] || "";
      if (Math.floor(charProgress) < fullLine.length) {
        charProgress = fullLine.length;
        updateTextView();
        return;
      }
      if (index < lines.length - 1) {
        index += 1;
        charProgress = 0;
        updateTextView();
        return;
      }
      close();
    }

    function update(dt) {
      if (!active) return;
      const fullLine = lines[index] || "";
      if (Math.floor(charProgress) < fullLine.length) {
        charProgress += dt * C.DIALOGUE.CHARS_PER_SEC;
        updateTextView();
      }
    }

    nextBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      advance();
    });
    closeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      close();
    });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        close();
      }
    });

    return {
      isOpen: () => active,
      open,
      close,
      advance,
      update,
    };
  }

  window.BW.Dialogue = {
    create: createDialogueSystem,
  };
})();
