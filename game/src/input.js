// Lantern Cove — one button does almost everything, on every device.
//
// Mouse down / touch / Space are the same "context button": hold to charge
// a cast, tap to strike, hold-and-release to fight a fish. Arrow keys (or
// A/D) shift the aim, 1/2/3 buy tackle, L opens the logbook, B the shop,
// M mutes, R restarts the day.
(function () {
  'use strict';
  const LC = (window.LanternCove = window.LanternCove || {});

function createInput(canvas, stage) {
  const input = {
    held: false,
    pressedEdge: false,
    releasedEdge: false,
    aim: 0,
    keys: new Set(),
    pointer: { x: 0, y: 0, down: false },
    // One-shot commands for main.js to drain each frame.
    commands: [],
  };

  function toStage(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / stage.width, rect.height / stage.height);
    const offsetX = (rect.width - stage.width * scale) / 2;
    const offsetY = (rect.height - stage.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - offsetX) / scale,
      y: (event.clientY - rect.top - offsetY) / scale,
    };
  }

  function press() {
    if (!input.held) input.pressedEdge = true;
    input.held = true;
  }

  function release() {
    if (input.held) input.releasedEdge = true;
    input.held = false;
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    canvas.setPointerCapture?.(event.pointerId);
    const point = toStage(event);
    input.pointer = { ...point, down: true };
    input.commands.push({ type: 'tap', x: point.x, y: point.y });
    press();
  });
  canvas.addEventListener('pointermove', (event) => {
    const point = toStage(event);
    input.pointer.x = point.x;
    input.pointer.y = point.y;
  });
  const endPointer = (event) => {
    event.preventDefault();
    input.pointer.down = false;
    release();
  };
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
    if (event.repeat) return;
    input.keys.add(key);
    if (key === ' ' || key === 'enter') press();
    if (key === '1') input.commands.push({ type: 'buy', track: 'rod' });
    if (key === '2') input.commands.push({ type: 'buy', track: 'bait' });
    if (key === '3') input.commands.push({ type: 'buy', track: 'line' });
    if (key === 'l') input.commands.push({ type: 'toggle-logbook' });
    if (key === 'b') input.commands.push({ type: 'toggle-shop' });
    if (key === 'm') input.commands.push({ type: 'mute' });
    if (key === 'r') input.commands.push({ type: 'restart' });
    if (key === 'escape') input.commands.push({ type: 'close-panels' });
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    input.keys.delete(key);
    if (key === ' ' || key === 'enter') release();
  });
  window.addEventListener('blur', () => {
    input.keys.clear();
    release();
  });

  // Called once per frame by main.js: hands over this frame's edges.
  input.frame = function frame() {
    const left = input.keys.has('arrowleft') || input.keys.has('a');
    const right = input.keys.has('arrowright') || input.keys.has('d');
    const snapshot = {
      held: input.held,
      pressed: input.pressedEdge,
      released: input.releasedEdge,
      aim: (right ? 1 : 0) - (left ? 1 : 0),
    };
    input.pressedEdge = false;
    input.releasedEdge = false;
    return snapshot;
  };

  input.drainCommands = function drainCommands() {
    const commands = input.commands;
    input.commands = [];
    return commands;
  };

  return input;
}

  Object.assign(LC, { createInput });
})();
