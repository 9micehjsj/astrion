(function () {
  "use strict";

  window.BW = window.BW || {};
  const C = window.BW.Config;

  function createDialogueSystem(portraitProvider, audio) {
    const overlay = document.getElementById("dialogue-overlay");
    const portraitCanvas = document.getElementById("dialogue-portrait");
    const portraitCtx = portraitCanvas.getContext("2d");
    const speakerEl = document.getElementById("dialogue-speaker");
    const roleEl = document.getElementById("dialogue-role");
    const textEl = document.getElementById("dialogue-text");
    const choicesEl = document.getElementById("dialogue-choices");
    const counterEl = document.getElementById("dialogue-counter");
    const nextBtn = document.getElementById("dialogue-next-btn");
    const closeBtn = document.getElementById("dialogue-close-btn");
    const controlsBar = document.getElementById("controls-bar");

    let active = false;
    let lines = [];
    let index = 0;
    let charProgress = 0;
    let lastBlipChar = 0;
    let voicePitch = 175;
    let voiceWave = "square";
    let choices = [];
    let selectedChoice = 0;
    let onCloseCallback = null;
    let onCancelCallback = null;

    function paintPortrait(canvasOrNull) {
      portraitCtx.imageSmoothingEnabled = false;
      portraitCtx.clearRect(0, 0, portraitCanvas.width, portraitCanvas.height);
      if (canvasOrNull) portraitCtx.drawImage(canvasOrNull, 0, 0, portraitCanvas.width, portraitCanvas.height);
    }

    function renderChoices(show) {
      if (!choicesEl) return;
      if (!show || !choices.length) {
        choicesEl.classList.add("hidden");
        return;
      }
      choicesEl.innerHTML = "";
      choices.forEach(function (ch, idx) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "choice-btn" + (idx === selectedChoice ? " selected" : "");
        btn.appendChild(document.createTextNode("[" + (idx + 1) + "] " + ch.label));
        if (ch.hint) {
          const small = document.createElement("small");
          small.textContent = ch.hint;
          btn.appendChild(small);
        }
        btn.addEventListener("mouseenter", function () {
          if (selectedChoice !== idx) {
            selectedChoice = idx;
            updateChoiceHighlight();
            if (audio) audio.playSfx("select");
          }
        });
        btn.addEventListener("click", function (e) {
          e.stopPropagation();
          selectChoice(idx);
        });
        choicesEl.appendChild(btn);
      });
      choicesEl.classList.remove("hidden");
    }

    function updateChoiceHighlight() {
      if (!choicesEl) return;
      choicesEl.querySelectorAll(".choice-btn").forEach(function (btn, idx) {
        btn.classList.toggle("selected", idx === selectedChoice);
      });
    }

    function isLastLineDone() {
      const fullLine = lines[index] || "";
      return index >= lines.length - 1 && Math.floor(charProgress) >= fullLine.length;
    }

    function updateTextView() {
      const fullLine = lines[index] || "";
      const visibleCount = Math.min(fullLine.length, Math.floor(charProgress));
      textEl.textContent = fullLine.slice(0, visibleCount);
      counterEl.textContent = (index + 1) + " / " + lines.length;
      const isLast = index >= lines.length - 1;
      const doneTyping = visibleCount >= fullLine.length;
      const showingChoices = isLast && doneTyping && choices.length > 0;
      if (showingChoices) {
        nextBtn.textContent = "Выбрать [E]";
        renderChoices(true);
      } else {
        renderChoices(false);
        if (!doneTyping) nextBtn.textContent = "Пропустить [E]";
        else if (isLast) nextBtn.textContent = "Готово [E]";
        else nextBtn.textContent = "Далее [E] ▼";
      }
    }

    function open(payload) {
      active = true;
      lines = payload.lines && payload.lines.length ? payload.lines : ["..."];
      index = 0;
      charProgress = 0;
      lastBlipChar = 0;
      voicePitch = payload.voicePitch || 175;
      voiceWave = payload.voiceWave || "square";
      choices = Array.isArray(payload.choices) ? payload.choices : [];
      selectedChoice = 0;
      onCloseCallback = payload.onClose || null;
      onCancelCallback = payload.onCancel || null;
      speakerEl.textContent = payload.speaker || "";
      roleEl.textContent = payload.role || "";
      roleEl.classList.toggle("hidden", !payload.role);
      paintPortrait(portraitProvider(payload.portraitKey));
      overlay.classList.remove("hidden");
      if (controlsBar) controlsBar.classList.add("dimmed");
      updateTextView();
    }

    function finishHide() {
      active = false;
      choices = [];
      selectedChoice = 0;
      if (choicesEl) {
        choicesEl.classList.add("hidden");
        choicesEl.innerHTML = "";
      }
      overlay.classList.add("hidden");
      if (controlsBar) controlsBar.classList.remove("dimmed");
    }

    function close() {
      if (!active) return;
      const cancelCb = onCancelCallback;
      const closeCb = onCloseCallback;
      onCancelCallback = null;
      onCloseCallback = null;
      finishHide();
      if (cancelCb) cancelCb();
      else if (closeCb && choices.length === 0) closeCb();
    }

    function moveChoice(delta) {
      if (!active || !choices.length || !isLastLineDone()) return;
      selectedChoice = (selectedChoice + delta + choices.length) % choices.length;
      updateChoiceHighlight();
      if (audio) audio.playSfx("select");
    }

    function selectChoice(idx) {
      if (!active || !choices.length || !isLastLineDone()) return;
      const ch = choices[idx];
      if (!ch) return;
      const cb = ch.onSelect;
      onCancelCallback = null;
      onCloseCallback = null;
      if (audio) audio.playSfx("confirm");
      finishHide();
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
        lastBlipChar = 0;
        if (audio) audio.playSfx("select");
        updateTextView();
        return;
      }
      if (choices.length > 0) {
        selectChoice(selectedChoice);
        return;
      }
      const cb = onCloseCallback;
      onCancelCallback = null;
      onCloseCallback = null;
      finishHide();
      if (cb) cb();
    }

    function update(dt) {
      if (!active) return;
      const fullLine = lines[index] || "";
      if (Math.floor(charProgress) < fullLine.length) {
        charProgress += dt * C.DIALOGUE.CHARS_PER_SEC;
        const count = Math.min(fullLine.length, Math.floor(charProgress));
        if (count - lastBlipChar >= 3) {
          lastBlipChar = count;
          const ch = fullLine[count - 1];
          if (audio && ch && ch !== " " && ch !== "*") audio.playVoiceBlip(voicePitch, voiceWave);
        }
        updateTextView();
      }
    }

    nextBtn.addEventListener("click", function (e) { e.stopPropagation(); advance(); });
    closeBtn.addEventListener("click", function (e) { e.stopPropagation(); close(); });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay && choices.length === 0) close();
    });

    return {
      isOpen: () => active,
      hasChoices: () => choices.length > 0 && isLastLineDone(),
      open, close, advance, moveChoice, selectChoice, update,
    };
  }

  window.BW.Dialogue = { create: createDialogueSystem };
})();