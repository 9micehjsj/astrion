import { Sound } from "./audio.js";

export const Input = {
  held: new Set(),
  init(handlers = {}) {
    const isHeld = (...codes) => codes.some(code => this.held.has(code));
    const onKeyDown = event => {
      if (event.target?.matches?.("input, textarea, select, [contenteditable='true']")) return;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(event.code)) event.preventDefault();
      Sound.init();
      if (event.repeat || this.held.has(event.code)) return;
      this.held.add(event.code);
      handlers.onKeyDown?.(event.code, isHeld, event);
    };
    const onKeyUp = event => this.held.delete(event.code);
    const onBlur = () => this.held.clear();
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    this._cleanup?.();
    this._cleanup = () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      this.held.clear();
    };
    return isHeld;
  },
  destroy() { this._cleanup?.(); this._cleanup = null; }
};
