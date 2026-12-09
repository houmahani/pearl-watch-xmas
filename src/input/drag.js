import { GRID, WORLD } from "../config/grid.js";
import { screenToWorldX, screenToWorldY } from "../world/screenMapping.js";

export const pointer = { down: false, screen: null };
export function screenToCell(clientX, clientY) {
  const worldX = screenToWorldX(clientX);
  const worldY = screenToWorldY(clientY);
  return {
    x: (worldX + WORLD.width / 2) / WORLD.width * GRID.width,
    y: (WORLD.bottom + WORLD.height - worldY) / WORLD.height * GRID.height,
  };
}
addEventListener("pointerdown", (event) => {
  if (event.target.closest(".lil-gui, #controls")) return;
  pointer.down = true; pointer.screen = { x: event.clientX, y: event.clientY };
});
addEventListener("pointermove", (event) => { pointer.screen = { x: event.clientX, y: event.clientY }; });
addEventListener("pointerup", () => { pointer.down = false; });
addEventListener("pointercancel", () => { pointer.down = false; });
