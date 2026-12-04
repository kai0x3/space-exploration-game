// input.js — keyboard and mouse for the Reach.
// One job: turn presses and clicks into game commands, once each, never twice.

export const ACTION_FLY = 1;
export const ACTION_SURVEY = 2;
export const ACTION_MINE = 4;
export const ACTION_SCAN = 8;
export const ACTION_UPGRADES = 16;
export const ACTION_CONFIRM = 32;
export const ACTION_RESTART = 64;
export const ACTION_HELP = 128;
export const ACTION_SELL = 256;

const KEYS = {
  KeyF: ACTION_FLY,
  KeyS: ACTION_SURVEY,
  KeyM: ACTION_MINE,
  Space: ACTION_SCAN,
  KeyU: ACTION_UPGRADES,
  Enter: ACTION_CONFIRM,
  KeyR: ACTION_RESTART,
  KeyH: ACTION_HELP,
  KeyB: ACTION_SELL,
};

export function createInput(canvas) {
  let actions = 0;
  let click = null; // {x, y} in canvas coordinates, consumed once
  let hover = { x: -1, y: -1 };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
  }

  window.addEventListener('keydown', (event) => {
    const action = KEYS[event.code];
    if (action === undefined) return;
    if (!event.repeat) actions |= action;
    event.preventDefault();
  });
  canvas.addEventListener('pointerdown', (event) => {
    click = toCanvas(event);
    actions |= ACTION_CONFIRM;
  });
  canvas.addEventListener('pointermove', (event) => {
    hover = toCanvas(event);
  });
  window.addEventListener('blur', () => {
    click = null;
    hover = { x: -1, y: -1 };
  });

  return {
    /** The one-shot actions pressed since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** The last click position, or null; reading it consumes it. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    /** Where the pointer is right now, in canvas coordinates. */
    hover() {
      return hover;
    },
  };
}
